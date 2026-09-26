/** Upload only versioned frontend bundles and the HTML entry after the icon release. */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const htmlFile = path.join(dist, "index.static.html");
const html = fs.readFileSync(htmlFile, "utf8");
const bundles = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
if (bundles.length !== 2 || !html.includes("__SZ_TITLE__")) throw Error("Unexpected static build");
const hash = (data: Buffer) => createHash("sha256").update(data).digest("hex");
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw Error("FTP access not configured");
const remoteDir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "szakmeister-icons-header-"));
const client = new ftp.Client(30_000);
client.ftp.verbose = false;
const oldEntry = path.join(temp, "old-index.html");
try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  await client.downloadTo(oldEntry, "index.html");
  const oldHtml = fs.readFileSync(oldEntry, "utf8");
  if (!oldHtml.includes("/assets/index.static-B2p_s-3l.js")) {
    throw Error("Live entry is not the reviewed previous icon release");
  }
  const catsFile = path.join(temp, "categories.json");
  const adminFile = path.join(temp, "admin.php");
  await client.downloadTo(catsFile, "data/categories.json");
  await client.downloadTo(adminFile, "admin/index.php");
  const cats = JSON.parse(fs.readFileSync(catsFile, "utf8")) as Array<{ isActive: boolean; icon: string; id: number }>;
  if (cats.filter((cat) => cat.isActive && cat.icon === `icons/categories/${cat.id}.svg`).length !== 149 ||
    hash(fs.readFileSync(adminFile)) !== hash(fs.readFileSync(path.join(root, "artifacts/szakmester/public/admin/index.php")))) {
    throw Error("Live icon catalogue or admin changed; stopping");
  }
  if (process.argv.includes("--check")) {
    console.log("Verified previous live icon release; frontend-only update ready.");
  } else {
    let changedEntry = false;
    try {
      for (const bundle of bundles) {
        const local = path.join(dist, bundle);
        const exists = await client.size(bundle).then(() => true).catch(() => false);
        if (exists) {
          const existing = path.join(temp, path.basename(bundle));
          await client.downloadTo(existing, bundle);
          if (hash(fs.readFileSync(local)) !== hash(fs.readFileSync(existing))) throw Error("Versioned asset collision");
          continue;
        }
        await client.uploadFrom(local, bundle);
        const readback = path.join(temp, "read-" + path.basename(bundle));
        await client.downloadTo(readback, bundle);
        if (hash(fs.readFileSync(local)) !== hash(fs.readFileSync(readback))) throw Error("Bundle readback mismatch");
      }
      const latestEntry = path.join(temp, "latest-index.html");
      await client.downloadTo(latestEntry, "index.html");
      if (hash(fs.readFileSync(latestEntry)) !== hash(fs.readFileSync(oldEntry))) {
        throw Error("Live entry changed during upload; not replacing it");
      }
      await client.uploadFrom(htmlFile, "index.html");
      changedEntry = true;
      const readback = path.join(temp, "read-index.html");
      await client.downloadTo(readback, "index.html");
      if (hash(fs.readFileSync(readback)) !== hash(fs.readFileSync(htmlFile))) throw Error("Entry readback mismatch");
      console.log("Verified frontend-only upload; live catalogue and admin untouched.");
    } catch (error) {
      if (changedEntry) await client.uploadFrom(oldEntry, "index.html");
      throw error;
    }
  }
} finally {
  client.close();
  fs.rmSync(temp, { recursive: true, force: true });
}