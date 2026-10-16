"use strict";
// Targeted release: preserve live HTML and all protected data; compare every existing file before replacement.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "/szakmester.hu/public_html";
const out = "generated-artifacts/premium-live";
const local = "artifacts/szakmester/public";
const version = "premium-live-20261017-b";
async function build() {
  const js = (await Promise.all(["ad-detail.js", "public.js", "premium-detail.js"].map(name => fs.readFile("scripts/hu-public-repair/" + name)))).map(String).join("\n");
  const css = (await Promise.all(["public.css", "ad-detail.css", "premium-detail.css"].map(name => fs.readFile("scripts/hu-public-repair/" + name)))).map(String).join("\n");
  await fs.writeFile(local + "/js/hu-public-repair.js", js);
  await fs.writeFile(local + "/css/hu-public-repair.css", css);
  return ["php/hu-ad-profile-core.php", "php/public-member-registrations.php", "php/hu-public-masters.php", "css/hu-public-repair.css", "js/hu-public-repair.js"];
}
function htmlVersion(html) {
  const updated = html.replace(/((?:src|href)=["'](?:\.\/|\/)?(?:js|css)\/hu-public-repair\.(?:js|css)\?v=)[^"']+/g, "$1" + version);
  if (!updated.includes("hu-public-repair.js?v=" + version) || !updated.includes("hu-public-repair.css?v=" + version)) throw Error("Live HTML missing expected public-ad asset entries");
  return updated;
}
(async () => {
  const names = await build();
  if (!process.argv.includes("--upload")) { console.log("Built native live premium assets. No upload."); return; }
  const ftp = await connect();
  try {
    const lastRelease = await fs.readFile(out + "/release.json", "utf8").then(JSON.parse).catch(() => ({ files: [] }));
    const ownVersions = new Map(lastRelease.files.map(file => [file.name, file.after]));
    const entries = [];
    // Root powers home and the main hash-routed search. Update other existing public entry documents too.
    async function visit(directory, depth) {
      if (depth > 4) return;
      for (const item of await ftp.list(root + (directory ? "/" + directory : ""))) {
        const name = directory ? directory + "/" + item.name : item.name;
        if (item.isFile && item.name === "index.html") entries.push(name);
        else if (item.isDirectory && !/^(?:admin|admin-panel|php|services|data|assets|images|uploads|videos|vendor|latvanytervek|\.|_)/.test(item.name)) await visit(name, depth + 1);
      }
    }
    const knownEntries = lastRelease.files.map(file => file.name).filter(name => /(?:^|\/)index\.html$/.test(name));
    if (knownEntries.length && !process.argv.includes("--rescan-entries")) entries.push(...knownEntries);
    else await visit("", 0);
    const changes = [];
    for (const name of names) {
      const remote = await read(ftp, root + "/" + name);
      if (!remote) throw Error("Expected live file missing: " + name);
      await fs.mkdir(path.dirname(out + "/baseline/" + name), { recursive: true });
      const baselinePath = out + "/baseline/" + name;
      const prior = await fs.readFile(baselinePath).catch(() => null);
      if (prior && sha(prior) !== sha(remote) && ownVersions.get(name) !== sha(remote)) throw Error("Concurrent live change detected: " + name);
      if (!prior) await fs.writeFile(baselinePath, remote);
      const after = await fs.readFile(local + "/" + name);
      if (sha(after) !== sha(remote)) changes.push({ name, before: remote, after });
    }
    for (const name of entries) {
      const remote = await read(ftp, root + "/" + name);
      const html = remote.toString("utf8");
      if (!html.includes("hu-public-repair.js")) continue;
      const after = Buffer.from(htmlVersion(html));
      if (sha(after) === sha(remote)) continue;
      await fs.mkdir(path.dirname(out + "/baseline/" + name), { recursive: true });
      const baselinePath = out + "/baseline/" + name;
      const prior = await fs.readFile(baselinePath).catch(() => null);
      if (name === "index.html" && prior && sha(prior) !== sha(remote) && ownVersions.get(name) !== sha(remote)) throw Error("Concurrent main HTML change");
      if (!prior) await fs.writeFile(baselinePath, remote);
      changes.push({ name, before: remote, after });
    }
    // All baselines are checked before the first write. Put backend + assets before versioned entry pages.
    for (const item of changes) {
      const now = await read(ftp, root + "/" + item.name);
      if (sha(now) !== sha(item.before)) throw Error("Concurrent change immediately before upload: " + item.name);
      await ftp.uploadFrom(Readable.from(item.after), root + "/" + item.name + ".premium-stage");
      await ftp.rename(root + "/" + item.name + ".premium-stage", root + "/" + item.name);
      const uploaded = await read(ftp, root + "/" + item.name);
      if (sha(uploaded) !== sha(item.after)) throw Error("Upload digest mismatch: " + item.name);
      console.log("VERIFIED", item.name);
    }
    const revisions = new Map(lastRelease.files.map(file => [file.name, file]));
    changes.forEach(item => revisions.set(item.name, { name: item.name, before: sha(item.before), after: sha(item.after) }));
    await fs.writeFile(out + "/release.json", JSON.stringify({ version, files: Array.from(revisions.values()) }, null, 2));
    console.log("Released native premium dialog; changed files:", changes.length);
  } finally { ftp.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
