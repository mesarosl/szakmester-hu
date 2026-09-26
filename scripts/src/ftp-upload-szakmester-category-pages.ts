/**
 * Targeted Loopia update: category descriptions, category search and the static entry.
 * Intentionally never uploads data/ or admin-data/ (the live catalogue is authoritative).
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

const root = path.resolve(import.meta.dirname, "../..");
const publicDir = path.join(root, "artifacts/szakmester/public");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const index = path.join(dist, "index.static.html");
const host = process.env.FTP_HOST;
const user = process.env.FTP_USER;
const password = process.env.FTP_PASSWORD;
const remoteDir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";

if (!host || !user || !password) throw new Error("FTP connection is not configured");
const html = fs.readFileSync(index, "utf8");
const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
if (!assets.some((file) => file.endsWith(".js")) || !assets.some((file) => file.endsWith(".css"))) {
  throw new Error("Static entry does not reference a JavaScript and CSS bundle");
}

const fileHash = (p: string) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const client = new ftp.Client(30_000);
const backupDir = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-category-deploy-"));
const oldIndex = path.join(backupDir, "index.html");
const oldAdmin = path.join(backupDir, "admin.php");
client.ftp.verbose = false;

try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  await client.downloadTo(oldIndex, "index.html");
  await client.downloadTo(oldAdmin, "admin/index.php");

  const files: Array<[string, string]> = [
    [path.join(publicDir, "php/category-pages.php"), "php/category-pages.php"],
    // The current static bundle also reads news.php on the homepage.
    [path.join(publicDir, "php/news.php"), "php/news.php"],
    [path.join(publicDir, "admin/index.php"), "admin/index.php"],
    ...assets.map((file): [string, string] => [path.join(dist, file), file]),
    [index, "index.html"],
  ];
  try {
    for (const [local, remote] of files) {
      if (!fs.existsSync(local)) throw new Error(`Missing build file: ${remote}`);
      await client.uploadFrom(local, remote);
      const readback = path.join(backupDir, path.basename(remote) + ".readback");
      await client.downloadTo(readback, remote);
      if (fileHash(local) !== fileHash(readback)) throw new Error(`Upload verification failed: ${remote}`);
      console.log(`Verified: ${remote}`);
    }
  } catch (error) {
    console.error("Upload incomplete; restoring the previous entry and admin handler");
    await client.uploadFrom(oldIndex, "index.html");
    await client.uploadFrom(oldAdmin, "admin/index.php");
    throw error;
  }
  console.log("Targeted upload complete; live data/ and admin-data/ were not touched.");
} finally {
  client.close();
}