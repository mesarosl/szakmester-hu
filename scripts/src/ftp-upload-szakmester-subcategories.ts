/** Targeted Szakmester upload: category/specialty code and versioned assets only; never upload data/*.json or admin-data. */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP access is not configured");

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const entry = path.join(dist, "index.static.html");
const html = fs.readFileSync(entry, "utf8");
const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map(m => m[1]);
if (assets.length !== 2 || !html.includes("__SZ_TITLE__")) throw new Error("Unexpected static entry");

const sha = (buffer: Buffer) => createHash("sha256").update(buffer).digest("hex");
const digest = (file: string) => sha(fs.readFileSync(file));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "szakmester-subcategories-"));
const client = new ftp.Client(30_000);
const added: string[] = [];
function matchesRecentBaseline(file: string, remote: string): boolean {
  const source = `artifacts/szakmester/public/${file}`;
  const revisions = execFileSync("git", ["rev-list", "-n", "3", "HEAD", "--", source], { cwd: root, encoding: "utf8" })
    .trim().split("\n").filter(Boolean);
  return revisions.some(revision =>
    sha(execFileSync("git", ["show", `${revision}:${source}`], { cwd: root })) === digest(remote));
}
const checkOnly = process.argv.includes("--check");
let adminChanged = false;
let submitChanged = false;
let entryChanged = false;

try {
  await client.access({ host, user, password, secure: false });
  await client.cd("/szakmester.hu/public_html/");
  const previousAdmin = path.join(tmp, "previous-admin.php");
  const previousSubmit = path.join(tmp, "previous-submit.php");
  const previousEntry = path.join(tmp, "previous-index.html");
  await client.downloadTo(previousAdmin, "admin/index.php");
  await client.downloadTo(previousSubmit, "php/submit.php");
  await client.downloadTo(previousEntry, "index.html");
  if (!matchesRecentBaseline("admin/index.php", previousAdmin) && digest(previousAdmin) !== digest(path.join(dist, "admin/index.php"))) {
    const inspect = path.join(os.tmpdir(), "szakmester-live-admin-inspect.php");
    fs.copyFileSync(previousAdmin, inspect);
    fs.chmodSync(inspect, 0o600);
    console.log(`Private live admin snapshot: ${inspect}`);
    throw new Error("Live admin differs from local baseline. Merge its changes before uploading.");
  }
  if (!matchesRecentBaseline("php/submit.php", previousSubmit) && digest(previousSubmit) !== digest(path.join(dist, "php/submit.php"))) {
    throw new Error("Live registration handler differs from local baseline. Merge its changes before uploading.");
  }
  const oldHtml = fs.readFileSync(previousEntry, "utf8");
  if (!oldHtml.includes("/assets/index.static-") || !oldHtml.includes("__SZ_TITLE__")) {
    throw new Error("Unexpected live entry. No files uploaded.");
  }

  const files = [
    ...assets,
    "php/subcategories.php",
    "php/master-specialties.php",
    "php/submit.php",
    "admin/index.php",
    "index.html",
  ];
  for (const remote of files) {
    const local = path.join(dist, remote === "index.html" ? "index.static.html" : remote);
    if (!fs.existsSync(local)) throw new Error(`Missing build file: ${remote}`);
  }
  if (checkOnly) {
    console.log("Live PHP and entry are compatible; targeted upload is ready.");
  } else {
    try {
      for (const remote of files) {
        const local = path.join(dist, remote === "index.html" ? "index.static.html" : remote);
        const existing = path.join(tmp, `previous-${path.basename(remote)}`);
        const exists = await client.size(remote).then(() => true).catch(() => false);
        if (exists && remote !== "admin/index.php" && remote !== "php/submit.php" && remote !== "index.html") {
          await client.downloadTo(existing, remote);
          if (digest(existing) === digest(local)) { console.log(`Already verified ${remote}`); continue; }
          throw new Error(`Remote file differs: ${remote}`);
        }
        if (!exists) added.push(remote);
        await client.uploadFrom(local, remote);
        if (remote === "admin/index.php") adminChanged = true;
        if (remote === "php/submit.php") submitChanged = true;
        if (remote === "index.html") entryChanged = true;
        const check = path.join(tmp, `checked-${path.basename(remote)}`);
        await client.downloadTo(check, remote);
        if (digest(check) !== digest(local)) throw new Error(`Readback failed: ${remote}`);
        console.log(`Verified ${remote}`);
      }
    } catch (error) {
      if (entryChanged) await client.uploadFrom(previousEntry, "index.html");
      if (adminChanged) await client.uploadFrom(previousAdmin, "admin/index.php");
      if (submitChanged) await client.uploadFrom(previousSubmit, "php/submit.php");
      for (const remote of added.reverse()) await client.remove(remote);
      throw error;
    }
    console.log("Targeted upload complete; live catalogue and protected data untouched.");
  }
} finally {
  client.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}