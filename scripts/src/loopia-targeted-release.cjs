/* Explicit file-list releases only. Never upload admin/editor storage recursively. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };
function underTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
async function readPrivateFile(target, description) {
  const absolute = path.resolve(target);
  if (!underTmp(absolute)) fail(`${description} must be under /tmp`);
  const [real, stat] = await Promise.all([fs.realpath(absolute), fs.lstat(absolute)]);
  if (!underTmp(real) || stat.isSymbolicLink() || !stat.isFile()) {
    fail(`${description} must be a regular non-symlink file in private /tmp storage`);
  }
  return fs.readFile(real);
}
const WERKBIJONS_STATIC_ROUTES = [
  "categorieen", "vakmensen", "klussenmarkt", "werkzoekenden",
  "tips", "over-ons", "contact", "advertenties", "webshop",
  "inloggen", "registratie", "tarieven", "privacy",
  "voorwaarden", "cookiebeleid", "impressum",
  "registratie/vakman", "registratie/werkzoekende", "registratie/opdrachtgever",
  "advertenties/contact", "advertenties/communityregels", "tips/wielen-wisselen",
];
const MEDIA_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".avif", ".apng",
  ".bmp", ".tif", ".tiff", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".eot",
]);
const VISUAL_MEDIA_ROOTS = ["assets/** media", "images/**", "flags/**", "fonts/**", "root-level media"];
const SITES = ["fachmeister", "mojmajstor", "werkbijons"];
const VISUAL_PROTECTED_CHECKS = {
  fachmeister: ["index.php", ".htaccess", "php/country-category-seo.php"],
  mojmajstor: ["index.php", ".htaccess", "php/country-category-seo.php"],
  werkbijons: [".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"],
};

function allowedTarget(site, remote, profile = "visual-only") {
  if (profile === "country-bundles-only" && SITES.includes(site)) {
    return remote === "index.html" ||
      /^assets\/[\w.-]+\.(?:js|css)$/.test(remote);
  }
  if (profile === "visual-only") {
    if (!SITES.includes(site)) return false;
    if (remote === "index.html") return true;
    if (site === "werkbijons" &&
        WERKBIJONS_STATIC_ROUTES.some((route) => remote === `${route}/index.html`)) {
      return true;
    }
    if (!remote.includes("/") && MEDIA_EXTENSIONS.has(path.posix.extname(remote).toLowerCase()) &&
        /^[\w.-]+\.(?:png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot)$/i.test(remote)) {
      return true;
    }
    return /^(?:assets|images|fonts|flags)\/[\w./-]+\.(?:js|mjs|css|png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot)$/.test(remote);
  }
  if (profile === "country-footer" && ["fachmeister", "mojmajstor"].includes(site)) {
    return /^(assets\/[\w./-]+\.(?:js|mjs|css|png|jpe?g|webp|svg|gif|avif|woff2?|ttf|otf)|images\/[\w./-]+|php\/[\w./-]+\.php|php\/country-category-seo-manifest\.json|data\/country-[\w.-]+\.json|country-[\w.-]+\.xml|admin\/index\.php|index\.(?:html|php)|site\.webmanifest)$/.test(remote);
  }
  return false;
}

function validateCountryBundlesManifest(manifest) {
  if (manifest.profile !== "country-bundles-only" || !SITES.includes(manifest.site) ||
      !Array.isArray(manifest.files) || manifest.files.length !== 3) {
    fail("Country bundle release requires its explicit three-target profile and supported site");
  }
  const expectedProtected = VISUAL_PROTECTED_CHECKS[manifest.site];
  if (!Array.isArray(manifest.protectedChecks) ||
      manifest.protectedChecks.length !== expectedProtected.length ||
      [...manifest.protectedChecks.map((item) => item.remote)].sort().join("\n") !==
        [...expectedProtected].sort().join("\n") ||
      manifest.protectedChecks.some((item) => !/^[a-f0-9]{64}$/.test(item.expectedSha256 || ""))) {
    fail("Country bundle release must hash-check the complete protected live-controller scope");
  }
  if (!Array.isArray(manifest.entryScope) ||
      manifest.entryScope.length !== 1 || manifest.entryScope[0] !== "index.html") {
    fail("Country bundle release scope must be exactly the root index.html");
  }
  if (!manifest.entryBaseline || !path.isAbsolute(manifest.entryBaseline.local || "") ||
      !underTmp(manifest.entryBaseline.local) ||
      !/^[a-f0-9]{64}$/.test(manifest.entryBaseline.expectedSha256 || "")) {
    fail("Country bundle release requires a private SHA-guarded live entry baseline");
  }
  if (!Array.isArray(manifest.baselineChecks) || manifest.baselineChecks.length !== 2 ||
      manifest.baselineChecks.some((check) => !check ||
        !/^assets\/[\w.-]+\.(?:js|css)$/.test(check.remote || "") ||
        !/^[a-f0-9]{64}$/.test(check.expectedSha256 || "")) ||
      new Set(manifest.baselineChecks.map((check) => check.remote)).size !== 2) {
    fail("Country bundle release must hash-check both currently linked live bundles");
  }
  const entries = manifest.files.filter((item) => item.remote === "index.html");
  const assets = manifest.files.filter((item) => /^assets\/.+\.(?:js|css)$/.test(item.remote));
  if (entries.length !== 1 || assets.length !== 2 ||
      !assets.some((item) => item.remote.endsWith(".js")) ||
      !assets.some((item) => item.remote.endsWith(".css")) ||
      entries[0].entry !== true || entries[0].mode !== "replace" ||
      !/^[a-f0-9]{64}$/.test(entries[0].expectedSha256 || "") ||
      assets.some((item) => item.entry || item.mode !== "versioned")) {
    fail("Country bundle manifest requires a SHA-guarded root entry and only versioned JS/CSS");
  }
  const references = parseVisualEntryAssetReferences(entries[0].bytes.toString("utf8"), "index.html");
  for (const remote of [...references.js, ...references.css]) {
    if (!assets.some((asset) => asset.remote === remote)) {
      fail(`Country root entry references an absent bundle: ${remote}`);
    }
  }
}

async function validateCountryBundleEntryBaseline(manifest) {
  const entry = manifest.files.find((item) => item.remote === "index.html");
  const baselineBytes = await readPrivateFile(manifest.entryBaseline.local, "Country live entry baseline");
  if (digest(baselineBytes) !== manifest.entryBaseline.expectedSha256 ||
      manifest.entryBaseline.expectedSha256 !== entry.expectedSha256) {
    fail("Country entry baseline bytes do not match the reviewed SHA guard");
  }
  const original = baselineBytes.toString("utf8");
  const candidate = entry.bytes.toString("utf8");
  const oldAssets = parseVisualEntryAssetReferences(original, "reviewed country entry baseline");
  const newAssets = parseVisualEntryAssetReferences(candidate, "candidate country entry");
  let expected = original;
  for (const type of ["js", "css"]) {
    const from = `/${oldAssets[type][0]}`;
    const to = `/${newAssets[type][0]}`;
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(\\b${type === "js" ? "src" : "href"}\\s*=\\s*)(["'])${escaped}\\2`, "gi");
    let count = 0;
    expected = expected.replace(pattern, (_match, prefix, quote) => {
      count++;
      return `${prefix}${quote}${to}${quote}`;
    });
    if (count !== 1) fail(`Could not uniquely replace country ${type.toUpperCase()} reference`);
  }
  const expectedChecks = new Set([...oldAssets.js, ...oldAssets.css]);
  if (expectedChecks.size !== 2 ||
      manifest.baselineChecks.some((check) => !expectedChecks.has(check.remote)) ||
      [...expectedChecks].some((remote) =>
        !manifest.baselineChecks.some((check) => check.remote === remote))) {
    fail("Country linked-bundle SHA checks do not match the reviewed live entry");
  }
  if (expected !== candidate) {
    fail("Country root entry changes bytes beyond the exact JS/CSS references");
  }
}

function parseVisualEntryAssetReferences(html, description) {
  const found = { js: [], css: [] };
  const attributes = /\b(src|href)\s*=\s*(["'])([^"']+)\2/gi;
  for (const match of html.matchAll(attributes)) {
    const reference = match[3];
    const pathname = reference.split(/[?#]/, 1)[0];
    const extension = path.posix.extname(pathname).slice(1).toLowerCase();
    if (!["js", "css"].includes(extension)) continue;
    if (!/^\/assets\/[\w.-]+\.(?:js|css)$/i.test(reference) ||
        (extension === "js" && match[1].toLowerCase() !== "src") ||
        (extension === "css" && match[1].toLowerCase() !== "href")) {
      fail(`Unreviewed visual entry dependency in ${description}`);
    }
    found[extension].push(pathname.slice(1));
  }
  for (const type of ["js", "css"]) {
    if (found[type].length !== 1) fail(`Expected exactly one visual ${type.toUpperCase()} reference in ${description}`);
  }
  return found;
}

function validateVisualOnlyManifest(manifest) {
  if (manifest.profile !== "visual-only") fail("Visual release requires the explicit visual-only profile");
  if (!SITES.includes(manifest.site) || !Array.isArray(manifest.files) || !manifest.files.length) {
    fail("Invalid visual-only release scope");
  }
  const expectedEntries = manifest.site === "werkbijons"
    ? ["index.html", ...WERKBIJONS_STATIC_ROUTES.map((route) => `${route}/index.html`)]
    : ["index.html"];
  if (!Array.isArray(manifest.entryScope) ||
      [...manifest.entryScope].sort().join("\n") !== [...expectedEntries].sort().join("\n")) {
    fail("Visual-only manifest does not declare the complete reviewed entry HTML scope");
  }
  const expectedProtectedChecks = VISUAL_PROTECTED_CHECKS[manifest.site];
  if (!Array.isArray(manifest.protectedChecks) ||
      manifest.protectedChecks.length !== expectedProtectedChecks.length ||
      manifest.protectedChecks.some((check) => !check || typeof check.remote !== "string" ||
        !/^[a-f0-9]{64}$/.test(check.expectedSha256 || "")) ||
      [...manifest.protectedChecks.map((check) => check.remote)].sort().join("\n") !==
        [...expectedProtectedChecks].sort().join("\n")) {
    fail("Visual-only manifest must hash-check the complete protected live-controller scope");
  }

  const entries = manifest.files.filter((item) => item.remote.endsWith(".html"));
  const entryRemotes = entries.map((item) => item.remote);
  if (entryRemotes.length !== expectedEntries.length ||
      [...entryRemotes].sort().join("\n") !== [...expectedEntries].sort().join("\n") ||
      entries.some((item) => !item.entry || item.mode !== "replace" ||
        !/^[a-f0-9]{64}$/.test(item.expectedSha256 || ""))) {
    fail("Visual-only manifest must replace every reviewed entry HTML with a SHA-guarded target");
  }

  const bundleTargets = new Set(manifest.files
    .filter((item) => /^assets\/.+\.(?:js|mjs|css)$/.test(item.remote))
    .map((item) => item.remote));
  const linkedTargets = new Set();
  for (const item of entries) {
    const references = parseVisualEntryAssetReferences(item.bytes.toString("utf8"), item.remote);
    linkedTargets.add(references.js[0]);
    linkedTargets.add(references.css[0]);
  }
  for (const remote of linkedTargets) {
    if (!bundleTargets.has(remote)) fail(`Entry HTML references an asset absent from manifest: ${remote}`);
  }
  if (![...linkedTargets].some((remote) => remote.endsWith(".js")) ||
      ![...linkedTargets].some((remote) => remote.endsWith(".css"))) {
    fail("Visual-only release has no JS/CSS entry bundle pair");
  }

  if (!manifest.mediaInventory || manifest.mediaInventory.complete !== true ||
      !Array.isArray(manifest.mediaInventory.roots) ||
      manifest.mediaInventory.roots.join("\n") !== VISUAL_MEDIA_ROOTS.join("\n") ||
      !Array.isArray(manifest.mediaInventory.files)) {
    fail("Visual-only release requires a complete explicit media inventory");
  }
  const inventoryByRemote = new Map();
  for (const asset of manifest.mediaInventory.files) {
    if (!asset || typeof asset.remote !== "string" ||
        !/^[a-f0-9]{64}$/.test(asset.sha256 || "") || inventoryByRemote.has(asset.remote)) {
      fail("Visual media inventory has a malformed or duplicate file signature");
    }
    inventoryByRemote.set(asset.remote, asset.sha256);
  }
  const mediaTargets = manifest.files.filter((item) => MEDIA_EXTENSIONS.has(
    path.posix.extname(item.remote).toLowerCase(),
  ));
  if (mediaTargets.length !== inventoryByRemote.size) {
    fail("Visual media inventory does not cover every manifest image/font target");
  }
  for (const item of mediaTargets) {
    if (inventoryByRemote.get(item.remote) !== item.hash) {
      fail(`Visual media inventory SHA does not match its payload: ${item.remote}`);
    }
    if (item.mode === "replace" && !/^[a-f0-9]{64}$/.test(item.expectedSha256 || "")) {
      fail(`Media replacement lacks its reviewed live SHA guard: ${item.remote}`);
    }
  }
  if (manifest.files.some((item) => !allowedTarget(manifest.site, item.remote, manifest.profile))) {
    fail("Visual-only manifest contains a non-HTML, non-asset target");
  }
}

async function run(manifestPath = process.argv[2], options = {}) {
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (!["fachmeister", "mojmajstor", "werkbijons"].includes(manifest.site)) fail("Unsupported release site");
  if (!["visual-only", "country-footer", "country-bundles-only"].includes(manifest.profile)) {
    fail("An explicit supported release profile is required");
  }
  const root = `/${manifest.site}.eu/public_html`;
  if (!Array.isArray(manifest.files) || !manifest.files.length) fail("Empty file manifest");
  const seen = new Set();
  for (const item of manifest.files) {
    if (!item.remote || item.remote.startsWith("/") || item.remote.split("/").includes("..")) fail("Unsafe remote path");
    if (seen.has(item.remote)) fail("Duplicate remote path");
    seen.add(item.remote);
    if (/(^|\/)admin-data[^/]*(\/|$)/.test(item.remote) || (item.remote.startsWith("admin/") && item.remote !== "admin/index.php")) fail("Protected admin storage is not a release target");
    if (!allowedTarget(manifest.site, item.remote, manifest.profile)) fail("Target is outside the code/publication allowlist");
    if (manifest.profile === "visual-only" &&
        /^(?:admin|data|php|categorieen)\/(?:admin-data|index\.php|country-category-seo-manifest\.json|category-catalog\.nl\.json|.*\.php)$/.test(item.remote)) {
      fail("WerkBijOns visual releases cannot target controllers, catalogues, or admin data");
    }
    if (item.remote === "admin/index.php" && item.mode !== "replace") fail("Admin entry requires a checked replacement baseline");
    if (!["new", "versioned", "replace"].includes(item.mode)) fail("Invalid release mode");
    if (item.mode === "replace" && !/^[a-f0-9]{64}$/.test(item.expectedSha256 || "")) fail("Replacement requires a verified baseline hash");
    item.bytes = manifest.profile === "country-bundles-only"
      ? await readPrivateFile(item.local, `Country release payload ${item.remote}`)
      : await fs.readFile(path.resolve(item.local));
    item.hash = digest(item.bytes);
  }
  if (manifest.profile === "visual-only") validateVisualOnlyManifest(manifest);
  if (manifest.profile === "country-bundles-only") {
    validateCountryBundlesManifest(manifest);
    await validateCountryBundleEntryBaseline(manifest);
  }
  if (options.validateOnly || process.argv.includes("--validate-only")) {
    console.log(`Validated ${manifest.files.length} explicit ${manifest.profile} targets for ${manifest.site}`);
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
      if (i === parts.length - 1 && entry.isDirectory) fail("Remote target is a directory");
      dir += `/${parts[i]}`;
    }
    return true;
  }
  async function verifyProtectedChecks() {
    for (let index = 0; index < manifest.protectedChecks.length; index++) {
      const check = manifest.protectedChecks[index];
      if (!(await exists(check.remote))) fail(`Protected live baseline is missing: ${check.remote}`);
      const local = path.join(backupDir, `protected-${index}.check`);
      await client.downloadTo(local, `${root}/${check.remote}`);
      if (digest(await fs.readFile(local)) !== check.expectedSha256) {
        fail(`Protected live baseline changed: ${check.remote}`);
      }
    }
  }
  async function verifyCountryBaselineChecks() {
    for (let index = 0; index < manifest.baselineChecks.length; index++) {
      const check = manifest.baselineChecks[index];
      if (!(await exists(check.remote))) fail(`Linked live baseline is missing: ${check.remote}`);
      const local = path.join(backupDir, `linked-${index}.check`);
      await client.downloadTo(local, `${root}/${check.remote}`);
      if (digest(await fs.readFile(local)) !== check.expectedSha256) {
        fail(`Linked live baseline changed: ${check.remote}`);
      }
    }
  }
  try {
    await client.access({
      host: environment.FTP_HOST, user: environment.FTP_USER,
      password: environment.FTP_PASSWORD, secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    if (["visual-only", "country-bundles-only"].includes(manifest.profile)) await verifyProtectedChecks();
    if (manifest.profile === "country-bundles-only") await verifyCountryBaselineChecks();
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
      if (item.entry && ["visual-only", "country-bundles-only"].includes(manifest.profile)) {
        await verifyProtectedChecks();
        if (manifest.profile === "country-bundles-only") await verifyCountryBaselineChecks();
      }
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

module.exports = { run, allowedTarget };
if (require.main === module) {
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}