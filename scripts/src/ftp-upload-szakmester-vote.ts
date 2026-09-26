/**
 * Targeted Loopia release of the Szakmester vote fix.
 * Never upload data/ or admin-data/: those contain the authoritative live tally.
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP connection is not configured");

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const entry = path.join(dist, "index.static.html");
const php = "artifacts/szakmester/public/php/country-vote.php";
const html = fs.readFileSync(entry, "utf8");
const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map(m => m[1]);
if (assets.length !== 2 || !html.includes("__SZ_TITLE__")) throw new Error("Unexpected static entry");

const hash = (file: string) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const backup = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-vote-release-"));
const client = new ftp.Client(30_000);
const completed: Array<{ remote: string; old?: string }> = [];
const remoteDir = "/szakmester.hu/public_html/";

try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  const oldEntry = path.join(backup, "old-index.html");
  const oldPhp = path.join(backup, "old-country-vote.php");
  await client.downloadTo(oldEntry, "index.html");
  await client.downloadTo(oldPhp, "php/country-vote.php");
  if (!fs.readFileSync(oldEntry, "utf8").includes("__SZ_TITLE__") ||
      !fs.readFileSync(oldEntry, "utf8").includes("/assets/index.static-")) {
    throw new Error("Live entry is not the expected static site; nothing uploaded");
  }
  const baseline = execFileSync("git", ["show", `HEAD:${php}`], { cwd: root });
  if (hash(oldPhp) !== createHash("sha256").update(baseline).digest("hex")) {
    throw new Error("Live vote PHP differs from the known baseline; nothing uploaded");
  }
  const assetNames = new Set((await client.list("assets")).map(item => item.name));
  const changes = [
    { local: path.join(root, php), remote: "php/country-vote.php", old: oldPhp },
    ...assets.map(remote => ({ local: path.join(dist, remote), remote, old: undefined })),
    { local: entry, remote: "index.html", old: oldEntry },
  ];
  try {
    for (const change of changes) {
      if (!fs.existsSync(change.local)) throw new Error(`Missing build file: ${change.remote}`);
      if (!change.old && assetNames.has(path.basename(change.remote))) {
        const existing = path.join(backup, `existing-${path.basename(change.remote)}`);
        await client.downloadTo(existing, change.remote);
        if (hash(existing) !== hash(change.local)) throw new Error(`Existing asset differs: ${change.remote}`);
        console.log(`Already verified ${change.remote}`);
        continue;
      }
      await client.uploadFrom(change.local, change.remote);
      completed.push({ remote: change.remote, old: change.old });
      const readback = path.join(backup, `verified-${path.basename(change.remote)}`);
      await client.downloadTo(readback, change.remote);
      if (hash(readback) !== hash(change.local)) throw new Error(`Readback failed: ${change.remote}`);
      console.log(`Verified ${change.remote}`);
    }
  } catch (error) {
    for (const change of completed.reverse()) {
      if (change.old) await client.uploadFrom(change.old, change.remote);
      else await client.remove(change.remote);
    }
    throw error;
  }
  console.log("Vote release complete; live tally and all admin-managed data untouched.");
} finally {
  client.close();
  fs.rmSync(backup, { recursive: true, force: true });
}