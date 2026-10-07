/* Additive HU release only. Never rebuild/replace an existing frontend bundle. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { connect, download } = require("./official-country-mirror.cjs");
const remoteRoot = "/szakmester.hu/public_html";
const localRoot = path.resolve("artifacts/szakmester/public");
const baseline = "/tmp/job-seeker-toolkit-baseline";
const hash = b => crypto.createHash("sha256").update(b).digest("hex");
const marker = "data-job-seeker-toolkit=\"v1\"";
const tag = '<link rel="stylesheet" href="/css/job-seeker-toolkit-v1.css" data-job-seeker-toolkit-style="v1">\n<script defer src="/js/job-seeker-toolkit-v1.js" data-job-seeker-toolkit="v1"></script>\n';
async function readExisting(client, name) {
  try { return await download(client, `${remoteRoot}/${name}`); }
  catch (e) { if (e.code === 550) return null; throw e; }
}
async function capture() {
  const client = await connect();
  try {
    await fs.mkdir(baseline, { recursive: true, mode: 0o700 });
    const records = {};
    for (const name of ["index.html", "munkat-keresok/index.html", "index.php", ".htaccess"]) {
      const bytes = await readExisting(client, name);
      records[name] = bytes ? { sha256: hash(bytes), bytes: bytes.length } : { absent: true };
      if (bytes) {
        await fs.mkdir(path.dirname(path.join(baseline, name)), { recursive: true });
        await fs.writeFile(path.join(baseline, name), bytes, { mode: 0o600 });
      }
    }
    if (records["index.html"].absent) throw Error("Reviewed existing HU index.html required");
    await fs.writeFile(path.join(baseline, "manifest.json"), JSON.stringify(records, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ captured: Object.keys(records), noLiveWrites: true }));
  } finally { client.close(); }
}
async function publish() {
  const records = JSON.parse(await fs.readFile(path.join(baseline, "manifest.json"), "utf8"));
  const manifest = JSON.parse(await fs.readFile(path.join(localRoot, "job-seeker-resources/manifest.json"), "utf8"));
  if (manifest.cv.length !== 10 || manifest.letters.length !== 5) throw Error("Exactly 10 CV and 5 letter samples required");
  const files = [
    "js/job-seeker-toolkit-v1.js", "css/job-seeker-toolkit-v1.css",
    ...((await fs.readdir(path.join(localRoot, "job-seeker-resources")))
      .filter(name => /^(?:manifest\.json|(?:oneletrajz|motivacios-level)-\d{2}\.(?:pdf|png))$/.test(name))
      .map(name => `job-seeker-resources/${name}`)),
  ];
  if (files.length !== 33) throw Error("All 15 PDFs, 15 previews, manifest, JS and CSS required");
  const client = await connect();
  try {
    // Refuse any entry/routing drift; this release changes no PHP or application data.
    for (const [name, record] of Object.entries(records)) {
      const bytes = await readExisting(client, name);
      if (record.absent ? bytes !== null : !bytes || hash(bytes) !== record.sha256) throw Error("Live baseline changed: " + name);
    }
    // Existing assets must be identical; never silently overwrite another release.
    for (const name of files) {
      const bytes = await fs.readFile(path.join(localRoot, name));
      const old = await readExisting(client, name);
      if (old && hash(old) !== hash(bytes)) throw Error("Unexpected existing toolkit asset: " + name);
      if (!old) {
        await client.ensureDir(path.posix.dirname(`${remoteRoot}/${name}`));
        await client.uploadFrom(path.join(localRoot, name), `${remoteRoot}/${name}`);
      }
      if (hash(await download(client, `${remoteRoot}/${name}`)) !== hash(bytes)) throw Error("Asset readback mismatch: " + name);
    }
    const entries = [];
    for (const name of ["munkat-keresok/index.html", "index.html"]) {
      if (records[name].absent) continue;
      const original = await fs.readFile(path.join(baseline, name));
      let html = original.toString("utf8");
      if (!html.includes("</body>")) throw Error("Existing HTML body required: " + name);
      if (!html.includes(marker)) html = html.replace("</body>", tag + "</body>");
      const replacement = Buffer.from(html);
      const current = await download(client, `${remoteRoot}/${name}`);
      if (hash(current) !== records[name].sha256) throw Error("Entry changed before activation: " + name);
      const staged = `${remoteRoot}/${name}.job-seeker-staged`;
      const temp = path.join(baseline, name + ".patched");
      await fs.writeFile(temp, replacement);
      await client.uploadFrom(temp, staged);
      if (hash(await download(client, staged)) !== hash(replacement)) throw Error("Staged entry mismatch");
      await client.rename(staged, `${remoteRoot}/${name}`);
      if (hash(await download(client, `${remoteRoot}/${name}`)) !== hash(replacement)) throw Error("Published entry mismatch");
      entries.push({ name, before: records[name].sha256, after: hash(replacement) });
    }
    for (const name of ["index.php", ".htaccess"]) {
      const bytes = await readExisting(client, name), record = records[name];
      if (record.absent ? bytes !== null : !bytes || hash(bytes) !== record.sha256) throw Error("Protected dispatcher changed: " + name);
    }
    await fs.mkdir("artifacts/szakmester/review", { recursive: true });
    await fs.writeFile("artifacts/szakmester/review/job-seeker-toolkit-release.json",
      JSON.stringify({ releasedAt: new Date().toISOString(), assets: files.length, entries, privateDataModified: false }, null, 2) + "\n");
    console.log(JSON.stringify({ published: entries.map(x => x.name), verifiedAssets: files.length, protectedDispatchersUnchanged: true }));
  } finally { client.close(); }
}
if (require.main === module) {
  const operation = process.argv[2];
  if (!["capture", "publish"].includes(operation)) throw Error("Use capture or publish");
  (operation === "capture" ? capture() : publish()).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { capture, publish };
