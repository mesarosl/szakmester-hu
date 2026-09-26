/**
 * Release only the Szakmester header and its admin editor to Loopia.
 * Never recurse through dist-static: the remote data and admin-data are live.
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP connection not configured");
const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const entry = path.join(dist, "index.static.html");
const html = fs.readFileSync(entry, "utf8");
const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map((match) => match[1]);
if (assets.length !== 2 || !html.includes("__SZ_TITLE__")) throw new Error("Unexpected static entry");

const remoteDir = "/szakmester.hu/public_html/";
const admin = "artifacts/szakmester/public/admin/index.php";
const changes = [
  ...assets.map((remote) => ({ local: path.join(dist, remote), remote, kind: "asset" })),
  { local: path.join(root, admin), remote: "admin/index.php", kind: "protected-code" },
  { local: entry, remote: "index.html", kind: "entry" },
];
const hash = (file: string) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const backupDir = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-header-"));
const client = new ftp.Client(30_000);
const done: Array<{ remote: string; backup?: string }> = [];

try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  const oldEntry = path.join(backupDir, "old-entry.html");
  const oldAdmin = path.join(backupDir, "old-admin.php");
  await client.downloadTo(oldEntry, "index.html");
  await client.downloadTo(oldAdmin, "admin/index.php");
  if (!fs.readFileSync(oldEntry, "utf8").includes("__SZ_TITLE__") ||
      !fs.readFileSync(oldEntry, "utf8").includes("/assets/index.static-")) {
    throw new Error("Live entry is not the expected static build; nothing uploaded");
  }
  const baselineAdmin = execFileSync("git", ["show", `HEAD:${admin}`], { cwd: root });
  const baselineHash = createHash("sha256").update(baselineAdmin).digest("hex");
  if (hash(oldAdmin) !== baselineHash) {
    throw new Error("Live admin changed independently; nothing uploaded");
  }
  const remoteAssets = await client.list("assets");
  const existingAssets = new Set(remoteAssets.map((item) => item.name));
  try {
    for (const change of changes) {
      if (!fs.existsSync(change.local)) throw new Error(`Missing local file: ${change.remote}`);
      if (change.kind === "asset" && existingAssets.has(path.basename(change.remote))) {
        const oldAsset = path.join(backupDir, `existing-${path.basename(change.remote)}`);
        await client.downloadTo(oldAsset, change.remote);
        if (hash(oldAsset) !== hash(change.local)) {
          throw new Error(`Existing asset differs: ${change.remote}`);
        }
        console.log(`Already verified ${change.remote}`);
        continue;
      }
      await client.uploadFrom(change.local, change.remote);
      done.push({
        remote: change.remote,
        backup: change.kind === "entry" ? oldEntry : change.kind === "protected-code" ? oldAdmin : undefined,
      });
      const readback = path.join(backupDir, `verified-${path.basename(change.remote)}`);
      await client.downloadTo(readback, change.remote);
      if (hash(readback) !== hash(change.local)) throw new Error(`Readback failed: ${change.remote}`);
      console.log(`Verified ${change.remote}`);
    }
  } catch (error) {
    for (const change of done.reverse()) {
      if (change.backup) await client.uploadFrom(change.backup, change.remote);
      else await client.remove(change.remote);
    }
    throw error;
  }
  console.log("Header release complete; live data and admin-data untouched.");
} finally {
  client.close();
  fs.rmSync(backupDir, { recursive: true, force: true });
}