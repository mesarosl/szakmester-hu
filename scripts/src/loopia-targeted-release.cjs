/* Explicit file-list releases only. Never upload admin/editor storage recursively. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

async function run(manifestPath = process.argv[2], options = {}) {
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (!["fachmeister", "mojmajstor"].includes(manifest.site)) fail("Unsupported release site");
  const root = `/${manifest.site}.eu/public_html`;
  if (!Array.isArray(manifest.files) || !manifest.files.length) fail("Empty file manifest");
  const seen = new Set();
  for (const item of manifest.files) {
    if (!item.remote || item.remote.startsWith("/") || item.remote.split("/").includes("..")) fail("Unsafe remote path");
    if (seen.has(item.remote)) fail("Duplicate remote path");
    seen.add(item.remote);
    if (/(^|\/)admin-data[^/]*(\/|$)/.test(item.remote) || (item.remote.startsWith("admin/") && item.remote !== "admin/index.php")) fail("Protected admin storage is not a release target");
    if (!/^(assets\/[\w.-]+\.(js|css)|images\/[\w.-]+|php\/[\w./-]+\.php|php\/country-category-seo-manifest\.json|data\/country-[\w.-]+\.json|country-[\w.-]+\.xml|admin\/index\.php|index\.(html|php)|site\.webmanifest)$/.test(item.remote)) fail("Target is outside the code/publication allowlist");
    if (item.remote === "admin/index.php" && item.mode !== "replace") fail("Admin entry requires a checked replacement baseline");
    if (!["new", "versioned", "replace"].includes(item.mode)) fail("Invalid release mode");
    if (item.mode === "replace" && !/^[a-f0-9]{64}$/.test(item.expectedSha256 || "")) fail("Replacement requires a verified baseline hash");
    item.bytes = await fs.readFile(path.resolve(item.local));
    item.hash = digest(item.bytes);
  }
  if (options.validateOnly || process.argv.includes("--validate-only")) {
    console.log(`Validated ${manifest.files.length} explicit file targets for ${manifest.site}`);
    return;
  }
  const environment = options.environment || process.env;
  if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) fail("FTP configuration is unavailable");
  const backupDir = await fs.mkdtemp(`/tmp/${manifest.site}-release-backup-`);
  const client = options.client || new ftp.Client(30000);
  const directories = new Map();
  const changed = [];
  const staged = [];
  async function listing(dir) {
    if (!directories.has(dir)) directories.set(dir, await client.list(dir));
    return directories.get(dir);
  }
  async function exists(relative) {
    const parts = relative.split("/");
    let dir = root;
    for (let i = 0; i < parts.length; i++) {
      const entry = (await listing(dir)).find((record) => record.name === parts[i]);
      if (!entry) return false;
      if (i < parts.length - 1 && !entry.isDirectory) fail("Remote parent is not a directory");
      dir += `/${parts[i]}`;
    }
    return true;
  }
  try {
    await client.access({
      host: environment.FTP_HOST, user: environment.FTP_USER,
      password: environment.FTP_PASSWORD, secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    // Read and validate every existing target before writing anything.
    for (const item of manifest.files) {
      item.exists = await exists(item.remote);
      if (!item.exists) {
        if (item.mode === "replace") fail(`Missing replacement baseline: ${item.remote}`);
        continue;
      }
      const before = path.join(backupDir, `${manifest.files.indexOf(item)}.before`);
      await client.downloadTo(before, `${root}/${item.remote}`);
      item.before = before;
      const oldHash = digest(await fs.readFile(before));
      if (oldHash === item.hash) { item.skip = true; continue; }
      if (item.mode !== "replace") fail(`Existing-file collision: ${item.remote}`);
      if (oldHash !== item.expectedSha256) fail(`Live baseline changed: ${item.remote}`);
    }
    const ordered = [...manifest.files].sort((a, b) => (a.entry ? 1 : 0) - (b.entry ? 1 : 0));
    for (const item of ordered) {
      if (item.skip) continue;
      const remote = `${root}/${item.remote}`;
      const directory = path.posix.dirname(remote);
      await client.ensureDir(directory);
      const staging = `${directory}/.release-${crypto.randomBytes(12).toString("hex")}-${path.posix.basename(remote)}`;
      staged.push(staging);
      await client.uploadFrom(path.resolve(item.local), staging);
      const check = path.join(backupDir, "readback");
      await client.downloadTo(check, staging);
      if (digest(await fs.readFile(check)) !== item.hash) fail(`Staged readback mismatch: ${item.remote}`);
      // Recheck immediately before the atomic rename, not before a long upload.
      if (item.exists) {
        const current = path.join(backupDir, "current-check");
        await client.downloadTo(current, remote);
        if (digest(await fs.readFile(current)) !== item.expectedSha256) fail(`Target changed during staging: ${item.remote}`);
      }
      if (!item.exists && (await client.list(directory)).some((entry) => entry.name === path.posix.basename(remote))) {
        const current = path.join(backupDir, "new-file-check");
        await client.downloadTo(current, remote);
        if (digest(await fs.readFile(current)) !== item.hash) fail(`New target appeared during staging: ${item.remote}`);
        continue;
      }
      // Track before rename: a lost FTP response can occur after the server committed.
      changed.push(item);
      await client.rename(staging, remote);
      await client.downloadTo(check, remote);
      if (digest(await fs.readFile(check)) !== item.hash) fail(`Readback mismatch: ${item.remote}`);
      console.log(`Verified ${item.remote}`);
    }
    console.log(`Release complete: ${manifest.site}; backups: ${backupDir}`);
  } catch (error) {
    console.error(`Release failed: ${error.message}`);
    // Keep harmless versioned assets, but remove newly introduced fixed-name code.
    for (const item of changed.reverse()) {
      if (!item.before && item.mode === "versioned") continue;
      try {
        const remote = `${root}/${item.remote}`;
        if (!(await client.list(path.posix.dirname(remote))).some((entry) => entry.name === path.posix.basename(remote))) continue;
        const current = path.join(backupDir, "rollback-check");
        await client.downloadTo(current, remote);
        const currentHash = digest(await fs.readFile(current));
        if (item.before && currentHash === item.expectedSha256) continue;
        if (currentHash !== item.hash) fail("Rollback target changed externally");
        if (!item.before) {
          await client.remove(remote);
          console.error(`Removed new code ${item.remote}`);
          continue;
        }
        const restoreStage = `${path.posix.dirname(remote)}/.restore-${crypto.randomBytes(12).toString("hex")}-${path.posix.basename(remote)}`;
        staged.push(restoreStage);
        await client.uploadFrom(item.before, restoreStage);
        await client.downloadTo(current, restoreStage);
        if (digest(await fs.readFile(current)) !== item.expectedSha256) fail("Restore staging mismatch");
        await client.rename(restoreStage, remote);
        console.error(`Restored ${item.remote}`);
      } catch {
        console.error(`RESTORATION REQUIRED: ${item.remote}; backup is in ${backupDir}`);
      }
    }
    throw error;
  } finally {
    for (const remote of staged) await client.remove(remote).catch(() => {});
    client.close();
  }
}

module.exports = { run };
if (require.main === module) {
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}