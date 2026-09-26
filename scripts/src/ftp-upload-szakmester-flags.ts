/** Targeted Loopia update for the sister-platform flags; never upload live data. */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP access is not configured");

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const entry = path.join(dist, "index.static.html");
const html = fs.readFileSync(entry, "utf8");
const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map(m => m[1]);
if (assets.length !== 2 || !html.includes("__SZ_TITLE__")) throw new Error("Unexpected static entry");
const flags = ["hu", "at", "de", "hr", "rs", "si", "ba", "me", "mk"]
  .map(code => `flags/${code}.svg`);
const hash = (file: string) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-flags-"));
const client = new ftp.Client(30_000);
const added: string[] = [];
let entryChanged = false;

try {
  await client.access({ host, user, password, secure: false });
  await client.cd("/szakmester.hu/public_html/");
  const previous = path.join(tmp, "previous-index.html");
  await client.downloadTo(previous, "index.html");
  if (!fs.readFileSync(previous, "utf8").includes("/assets/index.static-") ||
      !fs.readFileSync(previous, "utf8").includes("__SZ_TITLE__")) {
    throw new Error("Unexpected live entry; no files uploaded");
  }

  const existingAssets = new Set((await client.list("assets")).map(item => item.name));
  const existingFlags = new Set((await client.list("flags").catch(() => [])).map(item => item.name));
  await client.ensureDir("flags");
  await client.cd("/szakmester.hu/public_html/");

  try {
    for (const remote of [...flags, ...assets]) {
      const local = path.join(dist, remote);
      if (!fs.existsSync(local)) throw new Error(`Missing ${remote}`);
      const existing = remote.startsWith("flags/") ? existingFlags : existingAssets;
      if (existing.has(path.basename(remote))) {
        const old = path.join(tmp, `existing-${path.basename(remote)}`);
        await client.downloadTo(old, remote);
        if (hash(old) !== hash(local)) throw new Error(`Remote file differs: ${remote}`);
        console.log(`Already verified ${remote}`);
        continue;
      }
      await client.uploadFrom(local, remote);
      added.push(remote);
      const check = path.join(tmp, `verified-${path.basename(remote)}`);
      await client.downloadTo(check, remote);
      if (hash(check) !== hash(local)) throw new Error(`Readback failed: ${remote}`);
      console.log(`Verified ${remote}`);
    }
    await client.uploadFrom(entry, "index.html");
    entryChanged = true;
    const check = path.join(tmp, "verified-index.html");
    await client.downloadTo(check, "index.html");
    if (hash(check) !== hash(entry)) throw new Error("Entry readback failed");
    console.log("Verified index.html; live data untouched.");
  } catch (error) {
    if (entryChanged) await client.uploadFrom(previous, "index.html");
    for (const remote of added.reverse()) await client.remove(remote);
    throw error;
  }
} finally {
  client.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}