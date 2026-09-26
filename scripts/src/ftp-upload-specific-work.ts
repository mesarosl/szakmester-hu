/** Targeted Loopia upload for work-detail code. Never upload live data or admin-data. */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const site = process.argv[2];
if (site !== "fachmeister" && site !== "mojmajstor") {
  throw new Error("Specify fachmeister or mojmajstor");
}
const checkOnly = process.argv.includes("--check");
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP access is not configured");

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts", site, "dist-static");
const entry = path.join(dist, "index.static.html");
const html = fs.readFileSync(entry, "utf8");
const assets = [...new Set([...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map(match => match[1]))];
if (!assets.length || !assets.some(file => file.endsWith(".js"))) throw new Error("Unexpected static entry");
const phpFiles = site === "fachmeister"
  ? ["php/subcategories.php", "php/submission-config.json", "php/submit.php", "admin/index.php"]
  : ["php/subcategories.php", "php/canonical-categories.json", "php/taxonomy-validation.php", "php/submit.php", "admin/index.php"];
const countries = site === "fachmeister" ? ["de", "at"] : ["hr", "si", "rs", "ba", "me", "mk"];
const adminEntrypoints = countries.map(country => `admin/${country}/index.php`);
const files = [...assets, ...phpFiles, ...adminEntrypoints, "index.html"];
for (const file of [...phpFiles, ...adminEntrypoints]) {
  if (!fs.existsSync(path.join(dist, file))) throw new Error(`Missing required submission/moderation file: ${file}`);
}
const sha = (data: Buffer) => createHash("sha256").update(data).digest("hex");
const digest = (file: string) => sha(fs.readFileSync(file));
const normalizeEntry = (content: string) => content.replace(
  /\/assets\/[^"' ]+\.(?:css|js)/g,
  value => value.endsWith(".css") ? "/assets/__HASH__.css" : "/assets/__HASH__.js",
);
const client = new ftp.Client(30_000);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `${site}-work-upload-`));
const uploaded: Array<{ remote: string; previous?: string }> = [];

function matchesBaseline(remote: string, previous: string): boolean {
  const source = `artifacts/${site}/public/${remote}`;
  const revisions = execFileSync("git", ["rev-list", "-n", "5", "HEAD", "--", source], { cwd: root, encoding: "utf8" })
    .trim().split("\n").filter(Boolean);
  return revisions.some(revision =>
    sha(execFileSync("git", ["show", `${revision}:${source}`], { cwd: root })) === digest(previous));
}

try {
  await client.access({ host, user, password, secure: true });
  await client.cd(`/${site === "fachmeister" ? "fachmeister.eu" : "mojmajstor.eu"}/public_html/`);
  const checked = new Map<string, string | undefined>();
  for (const remote of files) {
    const local = path.join(dist, remote === "index.html" ? "index.static.html" : remote);
    if (!fs.existsSync(local)) throw new Error(`Missing build file: ${remote}`);
    const exists = await client.size(remote).then(() => true).catch(() => false);
    if (!exists) {
      if (remote === "admin/index.php" || remote === "index.html") throw new Error(`Missing expected live file: ${remote}`);
      checked.set(remote, undefined);
      continue;
    }
    const previous = path.join(tmp, `${checked.size}.previous`);
    await client.downloadTo(previous, remote);
    if (digest(previous) !== digest(local)) {
      if (remote.startsWith("assets/")) throw new Error(`Versioned asset collision: ${remote}`);
      if (remote === "index.html") {
        const oldHtml = fs.readFileSync(previous, "utf8");
        if (normalizeEntry(oldHtml) !== normalizeEntry(fs.readFileSync(local, "utf8"))) {
          throw new Error("Live entry has changes beyond versioned assets; merge before replacing it");
        }
      } else if (!matchesBaseline(remote, previous)) {
        const inspect = path.join(os.tmpdir(), `${site}-${path.basename(remote)}-live-inspect`);
        fs.copyFileSync(previous, inspect);
        fs.chmodSync(inspect, 0o600);
        throw new Error(`Live ${remote} differs from reviewed baseline (private snapshot: ${inspect}). Merge first.`);
      }
    }
    checked.set(remote, previous);
  }
  if (checkOnly) {
    console.log(`${site}: ${files.length} targeted files checked; live data directories untouched`);
  } else {
    try {
      for (const remote of files) {
        const local = path.join(dist, remote === "index.html" ? "index.static.html" : remote);
        const previous = checked.get(remote);
        if (previous && digest(previous) === digest(local)) {
          console.log(`Already verified ${remote}`);
          continue;
        }
        const parentDir = path.posix.dirname(remote);
        if (parentDir !== ".") {
          await client.ensureDir(parentDir);
          await client.cd(`/${site === "fachmeister" ? "fachmeister.eu" : "mojmajstor.eu"}/public_html/`);
        }
        uploaded.push({ remote, previous });
        await client.uploadFrom(local, remote);
        const verify = path.join(tmp, `verify-${uploaded.length}`);
        await client.downloadTo(verify, remote);
        if (digest(verify) !== digest(local)) throw new Error(`Readback failed for ${remote}`);
        console.log(`Verified ${remote}`);
      }
    } catch (error) {
      for (const item of uploaded.reverse()) {
        if (item.previous) await client.uploadFrom(item.previous, item.remote);
        else await client.remove(item.remote);
      }
      throw error;
    }
    console.log(`${site}: targeted upload complete; data and admin-data untouched`);
  }
} finally {
  client.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}