"use strict";
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { gunzipSync } = require("node:zlib");
const { spawnSync } = require("node:child_process");
const { OUT, ROOTS, connect } = require("./capture-at-copy.cjs");
const { read, sha } = require("../daily-tips/remote.cjs");
const PRIVATE = "/fachmeister.eu/private-data/hu-copy-preview";
const MODULES = [
  ["at-copy-front.php", "at/_hu-copy/front.php"],
  ["at-copy-support.php", "at/_hu-copy/support.php"],
  ["at-copy-runtime.js", "at/_hu-copy/runtime.js"],
];
async function get(file) {
  const c = await connect();
  try { return await read(c, file); } finally { c.close(); }
}
async function put(file, bytes, expected) {
  const c = await connect();
  try {
    const before = await read(c, file);
    if ((before ? sha(before) : null) !== expected) throw new Error("Concurrent change: " + path.basename(file));
    await c.ensureDir(path.posix.dirname(file));
    const stage = file + ".hu-copy-stage";
    await c.uploadFrom(Readable.from(bytes), stage);
    const verified = await get(stage);
    if (!verified || sha(verified) !== sha(bytes)) throw new Error("Upload readback failed");
    await c.rename(stage, file);
  } finally { c.close(); }
  const after = await get(file);
  if (!after || sha(after) !== sha(bytes)) throw new Error("Promotion readback failed");
}
async function baseline() {
  return JSON.parse(await fs.readFile(OUT + "/entry-baseline.json", "utf8"));
}
async function guardEntries(rows, excludeRouting = false) {
  for (const row of rows.filter(r => !(excludeRouting && r.site === "fach" && r.file === ".htaccess"))) {
    const bytes = await get(ROOTS[row.site] + "/" + row.file);
    if ((bytes ? sha(bytes) : null) !== row.sha256) throw new Error("Captured entry changed: " + row.site + "/" + row.file);
  }
}
function routing(original) {
  const marker = "# BEGIN HU UNCHANGED AT COPY";
  if (original.includes(marker)) throw new Error("An AT copy is already active; inspect its receipt");
  const end = "# END MANAGED SECURITY BASELINE\n";
  const split = original.indexOf(end);
  if (split < 0) throw new Error("Do not replace the security baseline");
  const block = [
    marker, "<IfModule mod_rewrite.c>", "RewriteEngine On",
    "RewriteRule ^at/_hu-copy/support[.]php$ - [F,L]",
    "RewriteRule ^at/_hu-copy/(?:front[.]php|runtime[.]js)$ - [L]",
    "RewriteRule ^at(?:/.*)?$ at/_hu-copy/front.php [QSA,L]",
    "</IfModule>", "# END HU UNCHANGED AT COPY", "",
  ].join("\n");
  const position = split + end.length;
  return original.slice(0, position) + block + original.slice(position);
}
async function prepare() {
  const rows = await baseline();
  await guardEntries(rows);
  const owned = [];
  for (const [local, remote] of MODULES) {
    const bytes = await fs.readFile("scripts/hu-cleanup/" + local);
    const command = local.endsWith(".php")
      ? spawnSync("php", ["-l"], { input: bytes }) : spawnSync("node", ["--check"], { input: bytes });
    if (command.status !== 0) throw new Error("Invalid copy module");
    const existing = await get(ROOTS.fach + "/" + remote);
    if (existing && sha(existing) !== sha(bytes)) throw new Error("Unexpected existing copy module");
    if (!existing) await put(ROOTS.fach + "/" + remote, bytes, null);
    owned.push({ file: remote, sha256: sha(bytes) });
  }
  const config = Buffer.from(JSON.stringify({
    sourceHtml: rows.find(r => r.site === "hu" && r.file === "index.html").sha256,
    sourcePhp: rows.find(r => r.site === "hu" && r.file === "index.php").sha256,
  }));
  const configFile = PRIVATE + "/release-config.json";
  const existingConfig = await get(configFile);
  if (existingConfig && !existingConfig.equals(config)) throw new Error("Different private release exists");
  if (!existingConfig) await put(configFile, config, null);
  const htaccess = await fs.readFile(OUT + "/snapshot/fach/.htaccess");
  const backup = PRIVATE + "/backup/root.htaccess";
  const existingBackup = await get(backup);
  if (existingBackup && !existingBackup.equals(htaccess)) throw new Error("Do not replace the original route backup");
  if (!existingBackup) await put(backup, htaccess, null);
  await fs.writeFile(OUT + "/prepared-modules.json", JSON.stringify(owned, null, 2));
  console.log("AT modules staged. Request /at/_hu-copy/front.php?__hu_check=prepare next.");
}
async function validate() {
  const manifestBytes = await get(PRIVATE + "/prepared.json");
  if (!manifestBytes) throw new Error("Run the read-only staged preparation first");
  const manifest = JSON.parse(manifestBytes);
  await fs.writeFile(OUT + "/source-manifest.json", JSON.stringify(manifest, null, 2));
  const archive = await get(PRIVATE + "/source-js-validation.json.gz");
  if (!archive) throw new Error("Missing source syntax archive");
  const scripts = JSON.parse(gunzipSync(archive));
  for (const entry of scripts) {
    if (sha(Buffer.from(entry.code)) !== entry.rewrittenSha256 ||
      manifest.frozen.find(r => r.file === entry.file)?.sha256 !== entry.sourceSha256) {
      throw new Error("Source validation mismatch");
    }
    const result = spawnSync("node", ["--check", "--input-type=module"], {
      input: entry.code, maxBuffer: 4 * 1024 * 1024,
    });
    if (result.status !== 0) throw new Error("Rewritten source syntax failed: " + entry.file);
  }
  const modules = JSON.parse(await fs.readFile(OUT + "/prepared-modules.json", "utf8"));
  for (const module of modules) {
    const bytes = await get(ROOTS.fach + "/" + module.file);
    if (!bytes || sha(bytes) !== module.sha256) throw new Error("Staged module changed");
  }
  await fs.writeFile(OUT + "/validated.json", JSON.stringify({
    sourceManifest: sha(manifestBytes), scripts: scripts.length, modules,
  }, null, 2));
  console.log(JSON.stringify({ validatedScripts: scripts.length, frozenPublicAssets: manifest.frozen.length,
    privatelyBackedUpAtHtml: manifest.oldAtHtml.length, credentialsOrRecordsCopied: false }));
}
async function refresh() {
  const previous = JSON.parse(await fs.readFile(OUT + "/prepared-modules.json", "utf8"));
  const next = [];
  for (const [local, remote] of MODULES) {
    const old = previous.find(r => r.file === remote);
    if (!old) throw new Error("Untracked staged module");
    const bytes = await fs.readFile("scripts/hu-cleanup/" + local);
    if (sha(bytes) !== old.sha256) await put(ROOTS.fach + "/" + remote, bytes, old.sha256);
    next.push({ file: remote, sha256: sha(bytes) });
  }
  await fs.writeFile(OUT + "/prepared-modules.json", JSON.stringify(next, null, 2));
  console.log("Only tracked staged modules refreshed.");
}
async function compiled() {
  const bytes = await fs.readFile(OUT + "/compiled-js.json.gz");
  const file = PRIVATE + "/compiled-js.json.gz";
  const before = await get(file);
  if (before && sha(before) !== sha(bytes)) throw new Error("Do not overwrite a different compiled release");
  if (!before) await put(file, bytes, null);
  console.log("Scope-aware source archive uploaded and verified.");
}
async function promote() {
  const rows = await baseline();
  await guardEntries(rows, true);
  const validation = JSON.parse(await fs.readFile(OUT + "/validated.json", "utf8"));
  const manifestBytes = await get(PRIVATE + "/prepared.json");
  if (sha(manifestBytes) !== validation.sourceManifest) throw new Error("Preparation changed");
  for (const module of validation.modules) {
    const bytes = await get(ROOTS.fach + "/" + module.file);
    if (!bytes || sha(bytes) !== module.sha256) throw new Error("Validated module changed");
  }
  const original = await fs.readFile(OUT + "/snapshot/fach/.htaccess", "utf8");
  const next = Buffer.from(routing(original));
  const currentRouting = await get(ROOTS.fach + "/.htaccess");
  if (!currentRouting || ![sha(Buffer.from(original)), sha(next)].includes(sha(currentRouting))) {
    throw new Error("Unreviewed live routing change");
  }
  const activate = Buffer.from(JSON.stringify({ routing: sha(next), sourceManifest: validation.sourceManifest }));
  const flag = PRIVATE + "/activate.json", existing = await get(flag);
  if (existing && !existing.equals(activate)) throw new Error("Different activation pending");
  if (!existing) await put(flag, activate, null);
  if (sha(currentRouting) !== sha(next)) await put(ROOTS.fach + "/.htaccess", next, sha(Buffer.from(original)));
  await fs.writeFile(OUT + "/release.json", JSON.stringify({
    scope: "AT unchanged Hungarian public copy only; DE and accounts untouched",
    routingBefore: sha(Buffer.from(original)), routingAfter: sha(next),
    sourceManifest: validation.sourceManifest, sourceScripts: validation.scripts,
    publicActivationPending: true,
  }, null, 2));
  console.log("AT routing installed. Request /at/?__hu_check=activate, then finalize.");
}
async function finalize() {
  const activated = await get(PRIVATE + "/activated.json");
  if (!activated) throw new Error("AT activation has not completed");
  await guardEntries(await baseline(), true);
  const release = JSON.parse(await fs.readFile(OUT + "/release.json", "utf8"));
  if (sha(await get(ROOTS.fach + "/.htaccess")) !== release.routingAfter) throw new Error("Routing changed");
  const helper = ROOTS.fach + "/at/hu-copy-status.php";
  const bytes = await get(helper);
  if (bytes) {
    if (sha(bytes) !== sha(await fs.readFile("scripts/hu-cleanup/at-copy-status.php"))) throw new Error("Status helper changed");
    const c = await connect();
    try { await c.remove(helper); } finally { c.close(); }
  }
  release.publicActivationPending = false;
  release.activation = JSON.parse(activated);
  release.protectedEntriesUnchanged = true;
  await fs.writeFile(OUT + "/release.json", JSON.stringify(release, null, 2));
  console.log(JSON.stringify(release));
}
const actions = { prepare, refresh, compiled, validate, promote, finalize };
if (require.main === module) {
  (actions[process.argv[2]] || (() => Promise.reject(new Error("Use prepare, validate, promote or finalize"))))()
    .catch(e => { console.error("AT unchanged-copy release stopped:", e.code || e.message); process.exitCode = 1; });
}
module.exports = { routing };
