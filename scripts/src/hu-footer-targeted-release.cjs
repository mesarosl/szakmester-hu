/* Guarded, explicit-file FTPS publisher for the Hungarian footer-only release. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const ROOT = "/szakmester.hu/public_html";
const PROTECTED = [".htaccess", "index.php", "php/pricing.php", "api/content.php"];
const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };
const hashPattern = /^[a-f0-9]{64}$/;
function isUnderTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
async function readPrivateFile(target, description) {
  const absolute = path.resolve(target);
  if (!isUnderTmp(absolute)) fail(`${description} must be under /tmp`);
  const [real, stat] = await Promise.all([fs.realpath(absolute), fs.lstat(absolute)]);
  if (!isUnderTmp(real) || stat.isSymbolicLink() || !stat.isFile()) {
    fail(`${description} must be a regular non-symlink file in private /tmp storage`);
  }
  return fs.readFile(real);
}

function entryReferences(html, description) {
  const found = { js: [], css: [] };
  const attributes = /\b(src|href)\s*=\s*(["'])([^"']+)\2/gi;
  for (const match of html.matchAll(attributes)) {
    const ref = match[3];
    const ext = path.posix.extname(ref.split(/[?#]/, 1)[0]).toLowerCase();
    if (![".js", ".css"].includes(ext)) continue;
    if (!ref.startsWith("/assets/")) continue; // Preserve legacy scripts/stylesheets byte-for-byte.
    if (!/^\/assets\/[\w.-]+\.(?:js|css)$/i.test(ref) ||
        (ext === ".js" && match[1].toLowerCase() !== "src") ||
        (ext === ".css" && match[1].toLowerCase() !== "href")) {
      fail(`Unreviewed JS/CSS entry reference in ${description}`);
    }
    found[ext.slice(1)].push(ref);
  }
  if (found.js.length !== 1 || found.css.length !== 1) {
    fail(`Expected exactly one JS and CSS reference in ${description}`);
  }
  return { js: found.js[0], css: found.css[0] };
}

function linkedLocalScriptPaths(html) {
  const remotes = new Set();
  const attributes = /\b(src|href)\s*=\s*(["'])([^"']+)\2/gi;
  for (const match of html.matchAll(attributes)) {
    const ref = match[3];
    const pathname = ref.split(/[?#]/, 1)[0];
    if (!/\.(?:js|css)$/i.test(pathname) || !pathname.startsWith("/")) continue;
    if (!/^\/(?:assets|js)\/[\w.-]+\.(?:js|css)$/i.test(pathname)) {
      fail(`Unsupported local linked JS/CSS baseline path: ${pathname}`);
    }
    remotes.add(pathname.slice(1));
  }
  return [...remotes].sort();
}

function replaceOnlyAssetReferences(original, candidate, description) {
  const oldRefs = entryReferences(original, `${description} baseline`);
  const newRefs = entryReferences(candidate, description);
  let expected = original;
  for (const type of ["js", "css"]) {
    if (oldRefs[type] === newRefs[type]) fail(`New ${type.toUpperCase()} asset must be versioned`);
    const escaped = oldRefs[type].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(\\b${type === "js" ? "src" : "href"}\\s*=\\s*)(["'])${escaped}\\2`, "gi");
    let count = 0;
    expected = expected.replace(pattern, (_match, prefix, quote) => {
      count++;
      return `${prefix}${quote}${newRefs[type]}${quote}`;
    });
    if (count !== 1) fail(`Could not uniquely replace ${type.toUpperCase()} baseline reference`);
  }
  if (expected !== candidate) {
    fail("Hungarian entry changes bytes beyond the exact JS/CSS references");
  }
  return newRefs;
}

function rewriteBundleReferences(original, newRefs, description) {
  const oldRefs = entryReferences(original, `${description} baseline`);
  let updated = original;
  for (const type of ["js", "css"]) {
    if (!/^\/assets\/[\w.-]+\.(?:js|css)$/i.test(newRefs[type]) ||
        path.posix.extname(newRefs[type]).toLowerCase() !== `.${type}`) {
      fail(`Unsupported versioned ${type.toUpperCase()} reference in ${description}`);
    }
    const escaped = oldRefs[type].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(\\b${type === "js" ? "src" : "href"}\\s*=\\s*)(["'])${escaped}\\2`, "gi");
    let count = 0;
    updated = updated.replace(pattern, (_match, prefix, quote) => {
      count++;
      return `${prefix}${quote}${newRefs[type]}${quote}`;
    });
    if (count !== 1) fail(`Could not uniquely replace the old ${type.toUpperCase()} reference`);
  }
  replaceOnlyAssetReferences(original, updated, description);
  return updated;
}

async function readManifest(manifestPath) {
  if (!manifestPath || !path.isAbsolute(manifestPath) || !isUnderTmp(manifestPath)) {
    fail("Absolute release manifest path under /tmp required");
  }
  const manifest = JSON.parse((await readPrivateFile(manifestPath, "Release manifest")).toString("utf8"));
  if (manifest.profile !== "hu-footer-only" || manifest.site !== "szakmester" ||
      manifest.root !== ROOT) fail("Release must declare the exact Hungarian root and profile");
  if (!Array.isArray(manifest.protectedChecks) ||
      manifest.protectedChecks.length !== PROTECTED.length ||
      PROTECTED.some((remote) => !manifest.protectedChecks.some((check) =>
        check.remote === remote && hashPattern.test(check.expectedSha256 || "")))) {
    fail("Manifest must hash-check every protected Hungarian live file");
  }
  if (!Array.isArray(manifest.files) || manifest.files.length !== 3) {
    fail("Hungarian footer scope must contain exactly two assets and root index.html");
  }
  const seen = new Set();
  for (const item of manifest.files) {
    if (!item || typeof item.remote !== "string" || item.remote.startsWith("/") ||
        item.remote.split("/").includes("..") || seen.has(item.remote)) fail("Unsafe or duplicate remote target");
    seen.add(item.remote);
    const isEntry = item.remote === "index.html";
    const asset = /^assets\/[\w.-]+\.(?:js|css)$/.test(item.remote);
    if ((!isEntry && !asset) || (isEntry && (!item.entry || item.mode !== "replace" ||
        !hashPattern.test(item.expectedSha256 || ""))) ||
        (!isEntry && (item.entry || item.mode !== "versioned"))) {
      fail(`Target is outside the strict Hungarian asset/entry scope: ${item.remote}`);
    }
    if (typeof item.local !== "string" || !path.isAbsolute(item.local) || !isUnderTmp(item.local)) {
      fail("All local release payloads must be private files under /tmp");
    }
    item.bytes = await readPrivateFile(item.local, `Release payload ${item.remote}`);
    item.hash = digest(item.bytes);
  }
  const entry = manifest.files.find((item) => item.remote === "index.html");
  const assets = manifest.files.filter((item) => item.remote.startsWith("assets/"));
  if (!entry || assets.length !== 2 ||
      !assets.some((item) => item.remote.endsWith(".js")) ||
      !assets.some((item) => item.remote.endsWith(".css"))) {
    fail("Manifest requires one root entry and one JS/CSS asset pair");
  }
  if (!manifest.entryBaseline || !path.isAbsolute(manifest.entryBaseline.local || "") ||
      !isUnderTmp(manifest.entryBaseline.local) ||
      !hashPattern.test(manifest.entryBaseline.expectedSha256 || "")) {
    fail("Manifest requires a hash-guarded live entry baseline file");
  }
  const baseline = await readPrivateFile(manifest.entryBaseline.local, "Live entry baseline");
  if (digest(baseline) !== manifest.entryBaseline.expectedSha256 ||
      manifest.entryBaseline.expectedSha256 !== entry.expectedSha256) {
    fail("Local entry baseline does not match the reviewed expected hash");
  }
  const refs = replaceOnlyAssetReferences(baseline.toString("utf8"), entry.bytes.toString("utf8"), "index.html");
  const expectedLinked = linkedLocalScriptPaths(baseline.toString("utf8"));
  if (!Array.isArray(manifest.baselineChecks) ||
      manifest.baselineChecks.length !== expectedLinked.length ||
      expectedLinked.some((remote) => {
        const check = manifest.baselineChecks.find((item) => item.remote === remote);
        return !check || !hashPattern.test(check.expectedSha256 || "");
      }) ||
      manifest.baselineChecks.some((check) => !expectedLinked.includes(check.remote))) {
    fail("Manifest must hash-check all currently linked local JS/CSS files");
  }
  for (const type of ["js", "css"]) {
    if (!assets.some((item) => `/${item.remote}` === refs[type])) {
      fail(`Updated entry references an absent versioned ${type.toUpperCase()} target`);
    }
  }
  return manifest;
}

async function run(manifestPath = process.argv[2], options = {}) {
  const manifest = await readManifest(manifestPath);
  if (options.validateOnly || process.argv.includes("--validate-only")) {
    console.log(`Validated ${manifest.files.length} explicit Hungarian footer targets`);
    return;
  }
  const environment = options.environment || process.env;
  if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) {
    fail("FTPS configuration is unavailable");
  }
  const client = options.client || new ftp.Client(30000);
  const backupDir = await fs.mkdtemp("/tmp/hu-footer-release-");
  await fs.chmod(backupDir, 0o700);
  const staging = [];
  const changed = [];
  const rollbackEntry = path.join(backupDir, "baseline-index.html");
  const remotePath = (remote) => `${ROOT}/${remote}`;
  async function exists(remote) {
    const parts = remote.split("/");
    let directory = ROOT;
    for (let i = 0; i < parts.length; i++) {
      const listing = await client.list(directory);
      const child = listing.find((row) => row.name === parts[i]);
      if (!child) return false;
      if (i < parts.length - 1 && !child.isDirectory) fail("Remote parent is not a directory");
      if (i === parts.length - 1 && child.isDirectory) fail("Remote target is a directory");
      directory += `/${parts[i]}`;
    }
    return true;
  }
  async function download(remote, local) {
    await client.downloadTo(local, remotePath(remote));
    return fs.readFile(local);
  }
  async function verifyProtected() {
    for (let i = 0; i < manifest.protectedChecks.length; i++) {
      const check = manifest.protectedChecks[i];
      if (!(await exists(check.remote))) fail(`Protected live file missing: ${check.remote}`);
      const bytes = await download(check.remote, path.join(backupDir, `protected-${i}`));
      if (digest(bytes) !== check.expectedSha256) fail(`Protected live file drift: ${check.remote}`);
    }
  }
  async function verifyLinkedBaselines() {
    for (let i = 0; i < manifest.baselineChecks.length; i++) {
      const check = manifest.baselineChecks[i];
      if (!(await exists(check.remote))) fail(`Linked live baseline is missing: ${check.remote}`);
      const bytes = await download(check.remote, path.join(backupDir, `linked-${i}`));
      if (digest(bytes) !== check.expectedSha256) fail(`Linked live baseline changed: ${check.remote}`);
    }
  }
  try {
    await client.access({
      host: environment.FTP_HOST, user: environment.FTP_USER,
      password: environment.FTP_PASSWORD, secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    await verifyProtected();
    await verifyLinkedBaselines();
    const entry = manifest.files.find((item) => item.remote === "index.html");
    const currentEntry = await download("index.html", path.join(backupDir, "live-entry"));
    if (digest(currentEntry) !== entry.expectedSha256) fail("Live entry baseline changed");
    const reviewedEntryBytes = await readPrivateFile(manifest.entryBaseline.local, "Live entry baseline");
    if (digest(reviewedEntryBytes) !== entry.expectedSha256 || !currentEntry.equals(reviewedEntryBytes)) {
      fail("Live entry bytes differ from the reviewed local baseline");
    }
    await fs.writeFile(rollbackEntry, reviewedEntryBytes, { mode: 0o600 });
    for (const item of manifest.files.filter((candidate) => candidate !== entry)) {
      if (await exists(item.remote)) fail(`Versioned asset collision: ${item.remote}`);
    }
    for (const item of [...manifest.files].sort((a, b) => Number(Boolean(a.entry)) - Number(Boolean(b.entry)))) {
      await verifyProtected();
      await verifyLinkedBaselines();
      const target = remotePath(item.remote);
      const dir = path.posix.dirname(target);
      await client.ensureDir(dir);
      const temporary = `${dir}/.release-${crypto.randomBytes(12).toString("hex")}-${path.posix.basename(target)}`;
      staging.push(temporary);
      const local = path.join(backupDir, `payload-${changed.length}`);
      await fs.writeFile(local, item.bytes, { mode: 0o600 });
      await client.uploadFrom(local, temporary);
      const check = path.join(backupDir, "readback");
      await client.downloadTo(check, temporary);
      if (digest(await fs.readFile(check)) !== item.hash) fail(`Staged SHA-256 mismatch: ${item.remote}`);
      if (item.entry) {
        const live = await download("index.html", path.join(backupDir, "race-entry"));
        if (digest(live) !== item.expectedSha256) fail("Live entry changed during staging");
      } else if (await exists(item.remote)) fail(`Versioned asset appeared during staging: ${item.remote}`);
      changed.push(item);
      await client.rename(temporary, target);
      await client.downloadTo(check, target);
      if (digest(await fs.readFile(check)) !== item.hash) fail(`Committed SHA-256 mismatch: ${item.remote}`);
    }
    console.log("Hungarian footer-only release completed; preserve backup at " + backupDir);
  } catch (error) {
    for (const item of changed.reverse()) {
      try {
        const target = remotePath(item.remote);
        const current = path.join(backupDir, "rollback-check");
        if (!(await exists(item.remote))) continue;
        const bytes = await download(item.remote, current);
        if (digest(bytes) !== item.hash) continue;
        if (!item.entry) {
          await client.remove(target);
        } else {
          const old = rollbackEntry;
          const restore = `${ROOT}/.restore-${crypto.randomBytes(12).toString("hex")}-index.html`;
          staging.push(restore);
          await client.uploadFrom(old, restore);
          await client.downloadTo(current, restore);
          if (digest(await fs.readFile(current)) !== item.expectedSha256) continue;
          const stillOwned = await download(item.remote, path.join(backupDir, "rollback-race-check"));
          if (digest(stillOwned) !== item.hash) continue;
          await client.rename(restore, target);
        }
      } catch { /* A changed or inaccessible target is left untouched for manual recovery. */ }
    }
    throw error;
  } finally {
    for (const remote of staging) await client.remove(remote).catch(() => {});
    client.close();
  }
}

module.exports = {
  run, readManifest, entryReferences, linkedLocalScriptPaths, rewriteBundleReferences,
  replaceOnlyAssetReferences, ROOT, PROTECTED, isUnderTmp,
  readPrivateFile,
};
if (require.main === module) run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});