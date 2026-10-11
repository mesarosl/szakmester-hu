/* Prepare hash-guarded visual-only releases for the three country sites. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "../..");
const SITES = ["fachmeister", "mojmajstor", "werkbijons"];
const WERKBIJONS_STATIC_ROUTES = [
  "categorieen", "vakmensen", "klussenmarkt", "werkzoekenden",
  "tips", "over-ons", "contact", "advertenties", "webshop",
  "inloggen", "registratie", "tarieven", "privacy",
  "voorwaarden", "cookiebeleid", "impressum",
  "registratie/vakman", "registratie/werkzoekende", "registratie/opdrachtgever",
  "advertenties/contact", "advertenties/communityregels", "tips/wielen-wisselen",
];
const ENTRY_ATTRIBUTE = /\b(src|href)\s*=\s*(["'])([^"']+)\2/gi;
const DEPENDENCY_REFERENCE = /(?:["'(])((?:\/)?(?:images|fonts|flags)\/[\w./@+-]+\.(?:png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot))(?:[?#][^"'()\s]*)?["')]/gi;
const ASSET_EXTENSIONS = new Set([
  ".js", ".mjs", ".css", ".png", ".jpg", ".jpeg", ".webp", ".svg",
  ".gif", ".avif", ".apng", ".bmp", ".tif", ".tiff", ".ico",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
]);
const MEDIA_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".avif", ".apng",
  ".bmp", ".tif", ".tiff", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".eot",
]);
const MEDIA_ROOTS = ["assets", "images", "flags", "fonts"];
const MEDIA_INVENTORY_ROOTS = [
  "assets/** media", "images/**", "flags/**", "fonts/**", "root-level media",
];
const PROTECTED_CHECKS = {
  fachmeister: ["index.php", ".htaccess", "php/country-category-seo.php"],
  mojmajstor: ["index.php", ".htaccess", "php/country-category-seo.php"],
  werkbijons: [".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"],
};
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

function underTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function parseEntryAssets(html, description) {
  const found = { js: [], css: [] };
  // Public country entries also include the approved shared presentation
  // scripts/styles. Those must remain byte-for-byte unchanged during a bundle
  // promotion; they are not the React entry bundle.
  for (const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
   for (const match of tag[0].matchAll(ENTRY_ATTRIBUTE)) {
    const reference = match[3];
    const pathname = reference.split(/[?#]/, 1)[0];
    const extension = path.posix.extname(pathname).slice(1).toLowerCase();
    if (!["js", "css"].includes(extension)) continue;
    if (/^\/(?:js|css|mirror\/js|mirror\/css)\/[\w.-]+\.(?:js|css)$/.test(pathname) ||
        /^\/php\/(?:content-protection\/content-protection\.(?:js|css)|category-extension\/(?:glyphs|catalogue)\.js)$/.test(pathname)) {
      continue;
    }
    if (!/^\/assets\/[\w.-]+\.(?:js|css)$/i.test(reference)) {
      fail(`Unreviewed JavaScript/CSS entry reference in ${description}: ${reference}`);
    }
    if (/^<link\b/i.test(tag[0]) && /\brel\s*=\s*(["'])modulepreload\1/i.test(tag[0]) && extension === "js") {
      continue;
    }
    if ((extension === "js" && match[1].toLowerCase() !== "src") ||
        (extension === "css" && match[1].toLowerCase() !== "href")) {
      fail(`JavaScript/CSS entry reference uses wrong HTML attribute in ${description}`);
    }
    found[extension].push(reference);
   }
  }
  for (const type of ["js", "css"]) {
    if (found[type].length !== 1) fail(`Expected exactly one ${type.toUpperCase()} entry reference in ${description}`);
  }
  return { js: found.js[0], css: found.css[0] };
}

function replaceEntryAssets(html, oldAssets, newAssets, description) {
  const references = parseEntryAssets(html, description);
  let output = html;
  for (const type of ["js", "css"]) {
    if (references[type] !== oldAssets[type]) {
      fail(`${description} does not match the exact reviewed ${type.toUpperCase()} baseline`);
    }
    const escaped = oldAssets[type].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(
      `(\\b${type === "js" ? "src" : "href"}\\s*=\\s*)(["'])${escaped}\\2`,
      "gi",
    );
    let count = 0;
    output = output.replace(pattern, (_match, prefix, quote) => {
      count++;
      return `${prefix}${quote}${newAssets[type]}${quote}`;
    });
    if (count !== 1) fail(`Could not uniquely replace ${type.toUpperCase()} reference in ${description}`);
  }
  const updated = parseEntryAssets(output, `updated ${description}`);
  if (updated.js !== newAssets.js || updated.css !== newAssets.css) {
    fail(`Updated entry references do not match the new bundle in ${description}`);
  }
  return output;
}

function assertWboControllerReadsRootEntry(snapshotDir) {
  const controllerPath = path.join(snapshotDir, "werkbijons/categorieen/index.php");
  const source = require("node:fs").readFileSync(controllerPath, "utf8");
  if (!/dirname\s*\(\s*__DIR__\s*\)\s*\.\s*['"]\/index\.html['"]/.test(source) ||
      !/file_get_contents\s*\(\s*\$entryPath\s*\)/.test(source)) {
    fail("WerkBijOns live category controller is not verified to consume root index.html");
  }
}

function sourceBuild(site) {
  if (site === "werkbijons") {
    return {
      directory: path.join(ROOT, "artifacts/werkbijons/dist/public"),
      entry: "index.html",
      remotes: [
        "index.html",
        ...WERKBIJONS_STATIC_ROUTES.map((route) => `${route}/index.html`),
      ],
    };
  }
  return {
    directory: path.join(ROOT, "artifacts", site, "dist-static"),
    entry: "index.static.html",
    remotes: ["index.html"],
  };
}

async function getBuildAssets(site, specification, newRefs) {
  const assetDirectory = path.join(specification.directory, "assets");
  const targets = new Map();
  async function walk(directory) {
    let children;
    try {
      children = await fs.readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") fail(`Missing built asset directory for ${site}`);
      throw error;
    }
    for (const child of children) {
      const local = path.join(directory, child.name);
      if (child.isSymbolicLink()) fail(`Symlink in release asset output: ${local}`);
      if (child.isDirectory()) {
        await walk(local);
        continue;
      }
      if (!child.isFile() || child.name.endsWith(".map")) continue;
      const relative = path.relative(specification.directory, local).split(path.sep).join("/");
      if (!relative.startsWith("assets/") || !ASSET_EXTENSIONS.has(path.extname(relative).toLowerCase())) {
        continue;
      }
      targets.set(relative, local);
    }
  }
  await walk(assetDirectory);

  const pending = [...targets.values()];
  for (let index = 0; index < pending.length; index++) {
    if (![".js", ".mjs", ".css"].includes(path.extname(pending[index]).toLowerCase())) continue;
    const bytes = await fs.readFile(pending[index]);
    for (const match of bytes.toString("utf8").matchAll(DEPENDENCY_REFERENCE)) {
      const remote = match[1].replace(/^\/+/, "").split(/[?#]/, 1)[0];
      if (remote.split("/").includes("..")) fail(`Unsafe built asset dependency: ${remote}`);
      if (newRefs.has(remote)) continue;
      const local = path.join(specification.directory, ...remote.split("/"));
      let stat;
      try {
        stat = await fs.stat(local);
      } catch (error) {
        if (error.code === "ENOENT") fail(`Built asset dependency is missing: ${site}/${remote}`);
        throw error;
      }
      if (!stat.isFile()) fail(`Built asset dependency is not a file: ${site}/${remote}`);
      newRefs.set(remote, local);
      pending.push(local);
    }
  }
  return targets;
}

async function collectCompleteMediaInventory(site, specification, assetTargets) {
  const inventory = new Map();
  for (const [remote, local] of assetTargets) {
    if (MEDIA_EXTENSIONS.has(path.extname(remote).toLowerCase())) inventory.set(remote, local);
  }
  async function walk(directory, prefix = "") {
    let children;
    try {
      children = await fs.readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const child of children) {
      const local = path.join(directory, child.name);
      const remote = prefix ? `${prefix}/${child.name}` : child.name;
      if (child.isSymbolicLink()) fail(`Symlink in visual media output: ${site}/${remote}`);
      if (child.isDirectory()) {
        await walk(local, remote);
        continue;
      }
      if (!child.isFile() || !MEDIA_EXTENSIONS.has(path.extname(child.name).toLowerCase())) continue;
      const first = remote.split("/")[0];
      if (remote.includes("/") && !MEDIA_ROOTS.includes(first)) {
        fail(`Media asset is outside the reviewed visual inventory roots: ${site}/${remote}`);
      }
      if (MEDIA_ROOTS.includes(first) || !remote.includes("/")) inventory.set(remote, local);
    }
  }
  await walk(specification.directory);
  return inventory;
}

function visualTargetAllowed(site, remote) {
  if (remote === "index.html") return true;
  if (site === "werkbijons" && WERKBIJONS_STATIC_ROUTES.some((route) => remote === `${route}/index.html`)) {
    return true;
  }
  if (/^(?:assets|images|fonts|flags)\/[\w./-]+\.(?:js|mjs|css|png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot)$/.test(remote)) {
    return true;
  }
  return !remote.includes("/") && MEDIA_EXTENSIONS.has(path.extname(remote).toLowerCase()) &&
    /^[\w.-]+\.(?:png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot)$/i.test(remote);
}

async function stageMediaInventory(snapshotDir, site, inventory, records, outputSiteDir) {
  const files = [];
  const targets = [];
  for (const [remote, source] of [...inventory].sort(([a], [b]) => a.localeCompare(b))) {
    if (!visualTargetAllowed(site, remote) || !MEDIA_EXTENSIONS.has(path.extname(remote).toLowerCase())) {
      fail(`Unsupported media inventory path: ${site}/${remote}`);
    }
    const bytes = await fs.readFile(source);
    const digest = sha256(bytes);
    const local = path.join(outputSiteDir, ...remote.split("/"));
    await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    await fs.copyFile(source, local, require("node:fs").constants.COPYFILE_EXCL);
    await fs.chmod(local, 0o600);
    let mode = "new";
    let expectedSha256;
    const baseline = records.find((record) => record.remote === remote && record.exists && record.sha256);
    if (baseline) await readVerifiedSnapshot(snapshotDir, site, baseline);
    if (remote.startsWith("assets/")) {
      mode = "versioned";
    } else if (baseline && baseline.sha256 !== digest) {
      mode = "replace";
      expectedSha256 = baseline.sha256;
    }
    files.push({ remote, sha256: digest });
    targets.push({ local, remote, mode, ...(expectedSha256 ? { expectedSha256 } : {}) });
  }
  return { files, targets };
}

function baselineRecords(baseline, site) {
  const records = baseline[site];
  if (!Array.isArray(records)) fail(`Snapshot is missing ${site} records`);
  return records;
}

async function readVerifiedSnapshot(snapshotDir, site, record) {
  if (!record || typeof record.remote !== "string" || record.remote.startsWith("/") ||
      record.remote.split("/").includes("..") || !record.exists ||
      !/^[a-f0-9]{64}$/.test(record.sha256 || "")) {
    fail(`Snapshot record is not a verified file: ${site}/${record.remote}`);
  }
  const bytes = await fs.readFile(path.join(snapshotDir, site, ...record.remote.split("/")));
  if (sha256(bytes) !== record.sha256 || bytes.length !== record.bytes) {
    fail(`Snapshot bytes do not match their recorded digest: ${site}/${record.remote}`);
  }
  return bytes;
}

async function prepareSite(snapshotDir, outputDir, baseline, site) {
  const records = baselineRecords(baseline, site);
  const specification = sourceBuild(site);
  const entryPath = path.join(specification.directory, specification.entry);
  const generated = await fs.readFile(entryPath, "utf8");
  const newAssets = parseEntryAssets(generated, `${site} final built entry`);
  const newAssetBytes = {};
  for (const type of ["js", "css"]) {
    const remote = newAssets[type].slice(1);
    if (!remote.startsWith("assets/")) fail(`Unsupported built bundle location: ${site}/${remote}`);
    newAssetBytes[remote] = await fs.readFile(path.join(specification.directory, remote));
  }

  const oldAssetRecords = new Map(records
    .filter((record) => record.exists && record.sha256 && /^assets\/.+\.(?:js|css|mjs)$/.test(record.remote))
    .map((record) => [record.remote, record]));
  const entryRecords = records.filter((record) =>
    record.exists && specification.remotes.includes(record.remote) &&
    (site !== "werkbijons" || record.role === "html-entry") &&
    (site === "werkbijons" || record.remote === "index.html"));
  if (!entryRecords.some((record) => record.remote === "index.html")) {
    fail(`Snapshot has no live root entry for ${site}`);
  }
  if (site === "werkbijons") {
    assertWboControllerReadsRootEntry(snapshotDir);
  }
  const protectedChecks = [];
  for (const remote of PROTECTED_CHECKS[site]) {
    const record = records.find((candidate) => candidate.remote === remote && candidate.exists);
    if (!record?.sha256) fail(`Snapshot is missing a protected live baseline: ${site}/${remote}`);
    await readVerifiedSnapshot(snapshotDir, site, record);
    protectedChecks.push({ remote, expectedSha256: record.sha256 });
  }

  const oldAssets = {};
  for (const type of ["js", "css"]) {
    const references = [];
    for (const record of entryRecords) {
      const entry = (await readVerifiedSnapshot(snapshotDir, site, record)).toString("utf8");
      references.push(parseEntryAssets(entry, `${site}/${record.remote}`));
    }
    if (!references.length || references.some((reference) => reference[type] !== references[0][type])) {
      fail(`Live ${site} entries do not share one exact ${type.toUpperCase()} baseline`);
    }
    oldAssets[type] = references[0][type];
    const oldRecord = oldAssetRecords.get(oldAssets[type].slice(1));
    if (!oldRecord) fail(`Snapshot is missing linked live ${type.toUpperCase()} bytes for ${site}`);
    const oldBytes = await readVerifiedSnapshot(snapshotDir, site, oldRecord);
    if (oldBytes.length === 0) fail(`Linked live ${type.toUpperCase()} asset is empty for ${site}`);
  }

  const payloads = [];
  const outputSiteDir = path.join(outputDir, site);
  await fs.mkdir(outputSiteDir, { recursive: true, mode: 0o700 });
  for (const [remote, bytes] of Object.entries(newAssetBytes)) {
    const local = path.join(outputSiteDir, ...remote.split("/"));
    await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    await fs.writeFile(local, bytes, { flag: "wx", mode: 0o600 });
    payloads.push({ local, remote, mode: "versioned" });
  }

  const dependencyTargets = await getBuildAssets(site, specification, new Map());
  for (const [remote, source] of dependencyTargets) {
    if (Object.hasOwn(newAssetBytes, remote)) continue;
    if (MEDIA_EXTENSIONS.has(path.extname(remote).toLowerCase())) continue;
    const local = path.join(outputSiteDir, ...remote.split("/"));
    await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    await fs.copyFile(source, local, require("node:fs").constants.COPYFILE_EXCL);
    await fs.chmod(local, 0o600);
    payloads.push({ local, remote, mode: "versioned" });
  }
  const mediaInventory = await collectCompleteMediaInventory(site, specification, dependencyTargets);
  const reviewedMedia = baseline.mediaInventories?.[site];
  if (!reviewedMedia?.complete ||
      reviewedMedia.roots?.join("\n") !== MEDIA_INVENTORY_ROOTS.join("\n") ||
      !Array.isArray(reviewedMedia.files)) {
    fail(`Snapshot lacks a complete reviewed local-media inventory for ${site}; refresh the FTPS snapshot`);
  }
  const reviewedMediaPaths = new Set();
  for (const item of reviewedMedia.files) {
    if (!item || typeof item.remote !== "string" || reviewedMediaPaths.has(item.remote) ||
        typeof item.exists !== "boolean" ||
        (item.exists && !/^[a-f0-9]{64}$/.test(item.sha256 || "")) ||
        (!item.exists && item.sha256 !== undefined)) {
      fail(`Malformed reviewed visual media inventory for ${site}`);
    }
    reviewedMediaPaths.add(item.remote);
    const record = records.find((candidate) => candidate.remote === item.remote);
    if (!record || record.exists !== item.exists || record.sha256 !== item.sha256) {
      fail(`Snapshot visual media inventory disagrees with file records: ${site}/${item.remote}`);
    }
    if (record.exists) await readVerifiedSnapshot(snapshotDir, site, record);
  }
  for (const remote of mediaInventory.keys()) {
    if (!remote.startsWith("assets/") && !reviewedMediaPaths.has(remote)) {
      fail(`New public media is absent from the FTPS snapshot inventory: ${site}/${remote}; refresh the snapshot`);
    }
  }
  const stagedMedia = await stageMediaInventory(
    snapshotDir, site, mediaInventory, records, outputSiteDir,
  );
  payloads.push(...stagedMedia.targets);

  const replacementCounts = new Map();
  for (const record of entryRecords) {
    const originalBytes = await readVerifiedSnapshot(snapshotDir, site, record);
    const original = originalBytes.toString("utf8");
    const updated = replaceEntryAssets(original, oldAssets, newAssets, `${site}/${record.remote}`);
    const bytes = Buffer.from(updated, "utf8");
    if (bytes.equals(originalBytes)) continue;
    const local = path.join(outputSiteDir, ...record.remote.split("/"));
    await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    await fs.writeFile(local, bytes, { flag: "wx", mode: 0o600 });
    payloads.push({
      local,
      remote: record.remote,
      mode: "replace",
      expectedSha256: record.sha256,
      entry: true,
    });
    replacementCounts.set(record.remote, true);
  }
  if (!payloads.some((item) => item.remote.endsWith(".js") || item.remote.endsWith(".css"))) {
    fail(`No explicit bundle targets were prepared for ${site}`);
  }
  if (!replacementCounts.size) fail(`Final ${site} build does not update any live entry references`);
  if (site === "werkbijons" && payloads.some((item) =>
    /^(?:\.htaccess|admin\/|data\/|php\/|categorieen\/index\.php$)/.test(item.remote))) {
    fail("WerkBijOns visual manifest includes a protected controller or data target");
  }
  const manifestPath = path.join(outputDir, `${site}.json`);
  await fs.writeFile(
    manifestPath,
    `${JSON.stringify({
      profile: "visual-only",
      site,
      protectedChecks,
      entryScope: entryRecords.map((record) => record.remote),
      mediaInventory: {
        complete: true,
        roots: MEDIA_INVENTORY_ROOTS,
        files: stagedMedia.files,
      },
      files: payloads,
    }, null, 2)}\n`,
    { flag: "wx", mode: 0o600 },
  );
  return { site, manifestPath, targets: payloads.length, entries: replacementCounts.size };
}

async function build(snapshotDir, outputDir) {
  if (!snapshotDir || !path.isAbsolute(snapshotDir) || !underTmp(snapshotDir)) {
    fail("Absolute snapshot directory under /tmp required");
  }
  if (!outputDir || !path.isAbsolute(outputDir) || !underTmp(outputDir)) {
    fail("Absolute output directory under /tmp required");
  }
  const baseline = JSON.parse(await fs.readFile(path.join(snapshotDir, "baseline.json"), "utf8"));
  if (baseline.version !== 3) fail("Unsupported snapshot version; take a fresh all-site FTPS snapshot with complete media inventory");
  await fs.mkdir(outputDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outputDir, 0o700);
  const prepared = [];
  for (const site of SITES) prepared.push(await prepareSite(snapshotDir, outputDir, baseline, site));
  for (const result of prepared) {
    console.log(`Prepared ${result.site}: ${result.targets} explicit visual targets, ${result.entries} entry HTMLs`);
    console.log(`  manifest: ${result.manifestPath}`);
  }
  return prepared;
}

module.exports = {
  build,
  parseEntryAssets,
  replaceEntryAssets,
  collectCompleteMediaInventory,
  allowedStaticRoutes: WERKBIJONS_STATIC_ROUTES,
};
if (require.main === module) build(process.argv[2], process.argv[3]).catch((error) => {
  console.error(`Country visual release preparation failed: ${error.message}`);
  process.exitCode = 1;
});