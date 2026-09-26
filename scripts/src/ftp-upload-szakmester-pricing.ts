/**
 * Targeted upload for Szakmester frontend and PHP admin changes.
 * Never upload data exports or admin-data: they may contain live admin edits.
 */
import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";

const host = process.env.FTP_HOST;
const user = process.env.FTP_USER;
const password = process.env.FTP_PASSWORD;
const dir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const dist = path.resolve(import.meta.dirname, "../../artifacts/szakmester/dist-static");

if (!host || !user || !password) throw new Error("FTP connection is not configured.");
const html = path.join(dist, "index.static.html");
const files = [
  ["admin/index.php", "admin/index.php"],
  ["php/pricing.php", "php/pricing.php"],
  ["php/recommend-master.php", "php/recommend-master.php"],
  ["php/news.php", "php/news.php"],
  ["php/track.php", "php/track.php"],
  ["data/pricing-default.json", "data/pricing-default.json"],
  ["data/news-default.json", "data/news-default.json"],
] as const;
if (!fs.existsSync(html) || !fs.existsSync(path.join(dist, "assets"))) {
  throw new Error("Build the static Szakmester site first.");
}
for (const [source] of files) {
  if (!fs.existsSync(path.join(dist, source))) throw new Error(`Missing build file: ${source}`);
}
const client = new ftp.Client();
client.ftp.verbose = false;
try {
  await client.access({ host, user, password, secure: false });
  await client.ensureDir(dir);
  await client.cd(dir);
  await client.ensureDir("assets");
  await client.cd(dir);
  await client.uploadFromDir(path.join(dist, "assets"), "assets");
  for (const [source, target] of files) {
    await client.ensureDir(path.posix.dirname(target));
    await client.cd(dir);
    await client.uploadFrom(path.join(dist, source), target);
  }
  await client.uploadFrom(html, "index.html");
  console.log("Szakmester frontend és PHP admin célzott feltöltése kész.");
} finally {
  client.close();
}