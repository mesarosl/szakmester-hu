/**
 * Guarded category-only dispatcher release for WerkBijOns.
 *
 * Prepare a private, read-only plan:
 *   node scripts/src/ftp-publish-werkbijons-category-routes.mjs --prepare
 * Validate one:
 *   node scripts/src/ftp-publish-werkbijons-category-routes.mjs --validate-only /tmp/.../manifest.json
 * Publish only after the final Dutch catalogue/build has been reviewed:
 *   node scripts/src/ftp-publish-werkbijons-category-routes.mjs --publish /tmp/.../manifest.json
 */
import { Client } from "basic-ftp";
import { createHash, randomBytes } from "node:crypto";
import { chmod, mkdir, mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routes as staticEntryRoutes } from "../../artifacts/werkbijons/scripts/route-manifest.mjs";

const SITE_ROOT = "/werkbijons.eu/public_html";
const PUBLIC_ORIGIN = "https://www.werkbijons.eu";
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(PROJECT_ROOT, "artifacts/werkbijons/dist/public");
const REVIEWED_BASELINE = "/tmp/werkbijons-category-reviewed-baseline-staged.json";
const LIVE_ROOT_INDEX_SHA256 = "3715ab3601df6cb4e25af00597ad5e683f7127354ab35d7bdb4a032b21061a03";
const REVIEWED_OLD_SHARED_METADATA = {
  description: "WerkBijOns is een Nederlands platform in voorbereiding. De vakcategorieën worden gelokaliseerd en beoordeeld; aanbod en registratie zijn nog niet beschikbaar.",
  ogDescription: "WerkBijOns is een Nederlands platform in voorbereiding. De vakcategorieën worden gelokaliseerd en beoordeeld; aanbod en registratie zijn nog niet beschikbaar.",
  twitterDescription: "WerkBijOns is in voorbereiding. Categorieën worden beoordeeld; aanbod en registratie zijn nog niet beschikbaar.",
};
const SHARED_METADATA_FIELDS = [
  { key: "description", attribute: "name", name: "description" },
  { key: "ogDescription", attribute: "property", name: "og:description" },
  { key: "twitterDescription", attribute: "name", name: "twitter:description" },
];
const REVIEWED_ASSET_SHA256 = {
  "/assets/index-Oe6_e8jn.js": "53af5ed43381d1eeed15b5ec94241e318ea1d58f04e3a59eab5a541664a9c070",
  "/assets/index-borSZdep.css": "786f24505fe2c1272a5b16b72dfc272242c2807c7054fdeecd8af10b20f23a52",
};
const CATEGORY_CATALOG_REMOTE = "data/category-catalog.nl.json";
const CATEGORY_DISPATCHER_REMOTE = "categorieen/index.php";
const CATEGORY_RULES_REMOTE = ".htaccess";
const ROOT_INDEX_REMOTE = "index.html";
const EXPECTED_STATIC_ENTRY_ROUTES = [
  "categorieen", "vakmensen", "klussenmarkt", "werkzoekenden",
  "tips", "over-ons", "contact", "advertenties", "webshop",
  "inloggen", "registratie", "tarieven", "privacy",
  "voorwaarden", "cookiebeleid", "impressum",
  "registratie/vakman", "registratie/werkzoekende", "registratie/opdrachtgever",
  "advertenties/contact", "advertenties/communityregels", "tips/wielen-wisselen",
];
const EXPECTED_CATEGORY_RULES = [
  "RewriteEngine On",
  "RewriteRule ^categorieen/index\\.php$ - [L]",
  "RewriteRule ^categorieen/?$ /categorieen/index.php [L]",
  "RewriteRule ^categorieen/([^/]+)/?$ /categorieen/index.php [L]",
  "RewriteRule ^categorieen/([^/]+)/([^/]+)/?$ /categorieen/index.php [L]",
].join("\n") + "\n";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

class PublicRouteHttp500 extends Error {
  constructor(url) {
    super(`Public route probe returned HTTP 500: ${url}`);
    this.name = "PublicRouteHttp500";
  }
}

function underTmp(target) {
  const relative = path.relative("/tmp", target);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function decodeUtf8(bytes, description) {
  const text = bytes.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(bytes)) fail(`${description} is not valid UTF-8`);
  return text;
}

function staticEntryTargetRemotes() {
  if (staticEntryRoutes.length !== EXPECTED_STATIC_ENTRY_ROUTES.length ||
      staticEntryRoutes.some((route, index) => route !== EXPECTED_STATIC_ENTRY_ROUTES[index])) {
    fail("WerkBijOns static entry route manifest differs from the reviewed 22-entry allowlist");
  }
  return staticEntryRoutes.map((route) => `${route}/index.html`);
}

async function writePrivate(file, bytes) {
  await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  await writeFile(file, bytes, { flag: "wx", mode: 0o600 });
  await chmod(file, 0o600);
}

async function verifyPrivateFile(file, expectedSha256, description) {
  const fileStats = await stat(file);
  if ((fileStats.mode & 0o077) !== 0) fail(`${description} is not private`);
  const bytes = await readFile(file);
  if (sha256(bytes) !== expectedSha256) fail(`${description} SHA-256 mismatch`);
  return bytes;
}

function validateReviewedBaseline(baseline) {
  if (!baseline || typeof baseline !== "object" || Array.isArray(baseline) ||
      Object.keys(baseline).length !== 1 || !baseline.werkbijons ||
      !baseline.werkbijons.assets || typeof baseline.werkbijons.assets !== "object") {
    fail("Reviewed WerkBijOns baseline has an unexpected shape");
  }
  const assets = baseline.werkbijons.assets;
  const expectedPaths = Object.keys(REVIEWED_ASSET_SHA256).sort();
  if (Object.keys(assets).sort().join("\n") !== expectedPaths.join("\n")) {
    fail("Reviewed WerkBijOns baseline has unexpected asset paths");
  }
  for (const [remote, expectedSha256] of Object.entries(REVIEWED_ASSET_SHA256)) {
    if (assets[remote] !== expectedSha256) {
      fail(`Reviewed source baseline mismatch for ${remote}`);
    }
  }
  return assets;
}

async function loadReviewedBaseline() {
  const bytes = await readFile(REVIEWED_BASELINE);
  return {
    assets: validateReviewedBaseline(JSON.parse(decodeUtf8(bytes, "Reviewed asset baseline"))),
    sha256: sha256(bytes),
  };
}

function validSlug(value) {
  return typeof value === "string" && value.trim() !== "" &&
    value.trim() !== "." && value.trim() !== ".." &&
    !/[\/\\\u0000-\u001f\u007f]/u.test(value) && value === value.trim();
}

function slugKey(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("nl");
}

function validateRouteProbe(probe) {
  if (!probe || typeof probe !== "object" ||
      !validSlug(probe.parentSlug) || !validSlug(probe.childSlug) ||
      !validSlug(probe.parentCanonical) || !validSlug(probe.childCanonical)) {
    fail("Category route probe is missing canonical parent/child slugs");
  }
  return probe;
}

function validateCatalog(catalog) {
  if (!catalog || typeof catalog !== "object" || Array.isArray(catalog) ||
      !Array.isArray(catalog.groups) || !Array.isArray(catalog.parents) ||
      !Array.isArray(catalog.children) || catalog.parents.length === 0 ||
      catalog.children.length === 0) {
    fail("Final Dutch public category catalogue is missing or has an invalid route schema");
  }

  const parentIds = new Set();
  const canonicalParentSlugs = new Set();
  for (const parent of catalog.parents) {
    if (!parent || typeof parent !== "object" || typeof parent.id !== "string" || !parent.id ||
        typeof parent.name !== "string" || !parent.name ||
        !validSlug(parent.urlSlug) || !validSlug(parent.sourceSlug)) {
      fail("Final category catalogue contains a parent without required route metadata");
    }
    if (parentIds.has(parent.id)) fail(`Duplicate parent id in final category catalogue: ${parent.id}`);
    const key = slugKey(parent.urlSlug);
    if (canonicalParentSlugs.has(key)) fail(`Duplicate canonical parent URL slug: ${parent.urlSlug}`);
    parentIds.add(parent.id);
    canonicalParentSlugs.add(key);
  }

  const canonicalChildSlugs = new Set();
  const childIds = new Set();
  for (const child of catalog.children) {
    if (!child || typeof child !== "object" || typeof child.id !== "string" || !child.id ||
        typeof child.parentId !== "string" || !parentIds.has(child.parentId) ||
        typeof child.name !== "string" || !child.name ||
        !validSlug(child.urlSlug) || !validSlug(child.sourceSlug) || childIds.has(child.id)) {
      fail("Final category catalogue contains a child without required route metadata");
    }
    const key = `${child.parentId}\n${slugKey(child.urlSlug)}`;
    if (canonicalChildSlugs.has(key)) fail(`Duplicate canonical child URL slug: ${child.urlSlug}`);
    canonicalChildSlugs.add(key);
    childIds.add(child.id);
  }

  const parent = catalog.parents.find((candidate) =>
    catalog.children.some((child) => child.parentId === candidate.id));
  if (!parent) fail("Final category catalogue has no parent/child pair for the deep-route probe");
  const child = catalog.children.find((candidate) => candidate.parentId === parent.id);
  const probe = validateRouteProbe({
    parentSlug: parent.urlSlug,
    childSlug: child.urlSlug,
    parentCanonical: parent.urlSlug,
    childCanonical: child.urlSlug,
  });
  return { catalog, probe };
}

function parseAssetReferences(html, description) {
  const references = [];
  const attributePattern = /\b(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  const versionedAssetPattern = /^\/assets\/index-[A-Za-z0-9_-]+\.(?:js|css)$/i;
  for (const match of html.matchAll(attributePattern)) {
    const reference = match[2] ?? match[3] ?? match[4] ?? "";
    const pathname = reference.split(/[?#]/, 1)[0];
    const extension = path.posix.extname(pathname).slice(1).toLowerCase();
    if (!["js", "css"].includes(extension)) continue;
    if (!versionedAssetPattern.test(reference)) {
      fail(`Unreviewed JavaScript or CSS asset reference in ${description}: ${reference}`);
    }
    const type = extension;
    if ((type === "js" && match[1].toLowerCase() !== "src") ||
        (type === "css" && match[1].toLowerCase() !== "href")) {
      fail(`Asset reference uses the wrong HTML attribute in ${description}`);
    }
    references.push({ type, remote: reference });
  }
  const byType = { js: [], css: [] };
  for (const reference of references) byType[reference.type].push(reference.remote);
  for (const type of ["js", "css"]) {
    if (byType[type].length !== 1) fail(`Expected exactly one versioned ${type.toUpperCase()} reference in ${description}`);
  }
  return { js: byType.js[0], css: byType.css[0] };
}

function replaceAssetReferences(html, oldAssets, newAssets, description) {
  const existing = parseAssetReferences(html, description);
  for (const type of ["js", "css"]) {
    if (existing[type] !== oldAssets[type]) {
      fail(`${description} does not use the exact reviewed ${type.toUpperCase()} asset`);
    }
  }

  let updated = html;
  for (const type of ["js", "css"]) {
    const attribute = type === "js" ? "src" : "href";
    const escapedRemote = oldAssets[type].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const referencePattern = new RegExp(
      `(\\b${attribute}\\s*=\\s*)(?:"${escapedRemote}"|'${escapedRemote}')`,
      "gi",
    );
    let replacements = 0;
    updated = updated.replace(referencePattern, (match, prefix) => {
      replacements += 1;
      const quote = match[prefix.length];
      return `${prefix}${quote}${newAssets[type]}${quote}`;
    });
    if (replacements !== 1) {
      fail(`Expected exactly one reviewed ${type.toUpperCase()} reference to replace in ${description}`);
    }
  }

  const updatedAssets = parseAssetReferences(updated, `updated ${description}`);
  if (updatedAssets.js !== newAssets.js || updatedAssets.css !== newAssets.css) {
    fail(`Updated assets do not match the final root bundle in ${description}`);
  }
  return updated;
}

function metadataTagPattern(field) {
  const escapedName = field.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    `<meta\\b(?=[^>]*\\b${field.attribute}\\s*=\\s*(["'])${escapedName}\\1)[^>]*>`,
    "gi",
  );
}

function readSharedMetadata(html, description) {
  const metadata = {};
  for (const field of SHARED_METADATA_FIELDS) {
    const tags = [...html.matchAll(metadataTagPattern(field))];
    if (tags.length !== 1) {
      fail(`Expected exactly one ${field.name} metadata tag in ${description}`);
    }
    const contentMatches = [...tags[0][0].matchAll(/\bcontent\s*=\s*(["'])([^"']*)\1/gi)];
    if (contentMatches.length !== 1) {
      fail(`Expected exactly one content attribute on ${field.name} metadata in ${description}`);
    }
    metadata[field.key] = contentMatches[0][2];
  }
  return metadata;
}

function assertOldSharedMetadata(metadata, description) {
  for (const field of SHARED_METADATA_FIELDS) {
    if (metadata[field.key] !== REVIEWED_OLD_SHARED_METADATA[field.key]) {
      fail(`${description} does not contain the exact source-reviewed old ${field.name} value`);
    }
  }
}

function validateNewSharedMetadata(metadata, description) {
  for (const field of SHARED_METADATA_FIELDS) {
    const value = metadata?.[field.key];
    if (typeof value !== "string" || value.trim() === "" ||
        value === REVIEWED_OLD_SHARED_METADATA[field.key]) {
      fail(`${description} does not contain a changed, non-empty ${field.name} value`);
    }
  }
  return metadata;
}

function replaceSharedMetadata(html, oldMetadata, newMetadata, description) {
  const existing = readSharedMetadata(html, description);
  for (const field of SHARED_METADATA_FIELDS) {
    if (existing[field.key] !== oldMetadata[field.key]) {
      fail(`${description} does not use the exact reviewed old ${field.name} value`);
    }
    if (typeof newMetadata?.[field.key] !== "string" ||
        newMetadata[field.key] === oldMetadata[field.key]) {
      fail(`New ${field.name} value is missing or unchanged for ${description}`);
    }
  }

  let updated = html;
  for (const field of SHARED_METADATA_FIELDS) {
    const pattern = metadataTagPattern(field);
    let replacements = 0;
    updated = updated.replace(pattern, (tag) => {
      replacements += 1;
      const contentPattern = /(\bcontent\s*=\s*)(["'])([^"']*)\2/gi;
      const contentMatches = [...tag.matchAll(contentPattern)];
      if (contentMatches.length !== 1 || contentMatches[0][3] !== oldMetadata[field.key]) {
        fail(`Cannot safely replace the exact old ${field.name} content in ${description}`);
      }
      return tag.replace(
        contentPattern,
        (_match, prefix, quote) => `${prefix}${quote}${newMetadata[field.key]}${quote}`,
      );
    });
    if (replacements !== 1) {
      fail(`Expected exactly one reviewed ${field.name} content value to replace in ${description}`);
    }
  }

  const updatedMetadata = readSharedMetadata(updated, `updated ${description}`);
  for (const field of SHARED_METADATA_FIELDS) {
    if (updatedMetadata[field.key] !== newMetadata[field.key]) {
      fail(`Updated ${field.name} value does not match the reviewed root build in ${description}`);
    }
  }
  return updated;
}

function replaceReviewedEntry(html, oldAssets, newAssets, oldMetadata, newMetadata, description) {
  return replaceSharedMetadata(
    replaceAssetReferences(html, oldAssets, newAssets, description),
    oldMetadata,
    newMetadata,
    description,
  );
}

function validateRootNoindex(html, description) {
  if (!/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']noindex(?:,\s*follow)?["'])[^>]*>/i.test(html)) {
    fail(`${description} is missing the existing noindex directive`);
  }
}

async function loadBuildPayloads(reviewedAssets) {
  const indexPath = path.join(DIST, "index.html");
  const indexBytes = await readFile(indexPath);
  const indexText = decodeUtf8(indexBytes, "Prepared root index.html");
  validateRootNoindex(indexText, "Prepared root index.html");
  const assets = parseAssetReferences(indexText, "prepared root index.html");
  const sharedMetadata = validateNewSharedMetadata(
    readSharedMetadata(indexText, "prepared root index.html"),
    "Prepared root index.html",
  );
  const old = {
    js: Object.keys(reviewedAssets).find((remote) => remote.endsWith(".js")),
    css: Object.keys(reviewedAssets).find((remote) => remote.endsWith(".css")),
  };
  if (!old.js || !old.css) fail("Reviewed baseline is missing an asset type");
  const newAssets = { js: assets.js, css: assets.css };
  if (newAssets.js === old.js && newAssets.css === old.css) {
    fail("Final WerkBijOns build does not contain a reviewed category-route JS fix");
  }

  const localAssets = new Map();
  const newTargets = [];
  for (const type of ["js", "css"]) {
    const remote = newAssets[type];
    const local = path.join(DIST, remote.slice(1));
    const bytes = await readFile(local);
    const currentRemote = old[type];
    if (remote === currentRemote) {
      if (sha256(bytes) !== reviewedAssets[old[type]]) {
        fail(`Existing versioned asset path was reused with different bytes: ${remote}`);
      }
      localAssets.set(remote, { bytes, mode: "reuse" });
    } else {
      localAssets.set(remote, { bytes, mode: "new" });
      newTargets.push({ remote: remote.slice(1), bytes });
    }
  }

  const catalogPath = path.join(DIST, "data/category-catalog.nl.json");
  const catalogBytes = await readFile(catalogPath);
  const { catalog, probe } = validateCatalog(JSON.parse(decodeUtf8(catalogBytes, "Public category catalogue")));
  const dispatcherPath = path.join(DIST, CATEGORY_DISPATCHER_REMOTE);
  const dispatcherBytes = await readFile(dispatcherPath);
  const expectedDispatcherSource = await readFile(path.join(PROJECT_ROOT, "artifacts/werkbijons/public/categorieen/index.php"));
  if (!dispatcherBytes.equals(expectedDispatcherSource)) {
    fail("Built category dispatcher differs from its reviewed public source");
  }
  const rulesPath = path.join(DIST, CATEGORY_RULES_REMOTE);
  const rulesBytes = await readFile(rulesPath);
  const expectedRulesSource = await readFile(path.join(PROJECT_ROOT, "artifacts/werkbijons/public/.htaccess"));
  if (!rulesBytes.equals(expectedRulesSource) || rulesBytes.toString("utf8") !== EXPECTED_CATEGORY_RULES) {
    fail("Built category rewrite rules differ from the exact category-only rules");
  }

  return {
    indexBytes,
    indexText,
    indexSha256: sha256(indexBytes),
    newAssets,
    sharedMetadata,
    localAssets,
    newAssetTargets: newTargets,
    catalogBytes,
    catalog,
    probe,
    dispatcherBytes,
    rulesBytes,
  };
}

async function listRelativeDirectory(client, relativeDirectory = "") {
  await client.cd(SITE_ROOT);
  let entries = await client.list();
  if (!relativeDirectory || relativeDirectory === ".") return entries;
  for (const segment of relativeDirectory.split("/")) {
    if (!segment || segment === "." || segment === "..") fail(`Unsafe remote directory: ${relativeDirectory}`);
    const entry = entries.find((candidate) => candidate.name === segment);
    if (!entry) return null;
    if (!entry.isDirectory) fail(`Remote path component is not a directory: ${relativeDirectory}`);
    await client.cd(segment);
    entries = await client.list();
  }
  return entries;
}

async function inspectRemoteTarget(client, relative) {
  const parent = path.posix.dirname(relative) === "." ? "" : path.posix.dirname(relative);
  const entries = await listRelativeDirectory(client, parent);
  if (!entries) return { exists: false, parentMissing: true };
  const name = path.posix.basename(relative);
  const entry = entries.find((candidate) => candidate.name === name);
  return { exists: !!entry, parentMissing: false, entry };
}

async function downloadRemote(client, relative, local) {
  const remotePath = relative.startsWith(`${SITE_ROOT}/`)
    ? relative
    : `${SITE_ROOT}/${relative.replace(/^\/+/, "")}`;
  await client.downloadTo(local, remotePath);
  await chmod(local, 0o600);
  return readFile(local);
}

async function loadPriorLiveBytes(client, outputDirectory) {
  const liveIndexPath = path.join(outputDirectory, "backups/live-index.html");
  const liveIndexBytes = await downloadRemote(client, ROOT_INDEX_REMOTE, liveIndexPath);
  if (sha256(liveIndexBytes) !== LIVE_ROOT_INDEX_SHA256) {
    fail("Live root index.html differs from the source-reviewed baseline; no plan created");
  }
  const liveIndexText = decodeUtf8(liveIndexBytes, "Live root index.html");
  validateRootNoindex(liveIndexText, "Live root index.html");
  const oldSharedMetadata = readSharedMetadata(liveIndexText, "live root index.html");
  assertOldSharedMetadata(oldSharedMetadata, "Live root index.html");
  const oldAssets = parseAssetReferences(liveIndexText, "live root index.html");
  const reviewedPaths = {
    js: Object.keys(REVIEWED_ASSET_SHA256).find((remote) => remote.endsWith(".js")),
    css: Object.keys(REVIEWED_ASSET_SHA256).find((remote) => remote.endsWith(".css")),
  };
  if (oldAssets.js !== reviewedPaths.js || oldAssets.css !== reviewedPaths.css) {
    fail("Live root index asset names differ from the source-reviewed baseline; no plan created");
  }

  const oldAssetBytes = {};
  for (const type of ["js", "css"]) {
    const remote = reviewedPaths[type];
    const localPath = path.join(outputDirectory, `backups/${type}-baseline${path.posix.extname(remote)}`);
    const bytes = await downloadRemote(client, remote.slice(1), localPath);
    if (sha256(bytes) !== REVIEWED_ASSET_SHA256[remote]) {
      fail(`Current live asset differs from source-reviewed staged bytes: ${remote}`);
    }
    oldAssetBytes[type] = bytes;
  }
  return { liveIndexBytes, liveIndexText, reviewedPaths, oldSharedMetadata, oldAssetBytes };
}

async function loadStaticEntryPayloads(
  client,
  outputDirectory,
  reviewedPaths,
  oldSharedMetadata,
  newAssets,
  newSharedMetadata,
) {
  const targets = [];
  const backups = [];
  for (const remote of staticEntryTargetRemotes()) {
    const state = await inspectRemoteTarget(client, remote);
    if (!state.exists || state.entry.isDirectory) {
      fail(`Existing static entry is missing or not a file: ${remote}`);
    }

    const local = path.join(outputDirectory, "backups/static-entries", ...remote.split("/"));
    await mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
    const originalBytes = await downloadRemote(client, remote, local);
    const originalText = decodeUtf8(originalBytes, `Live static entry ${remote}`);
    const updatedText = replaceReviewedEntry(
      originalText,
      reviewedPaths,
      newAssets,
      oldSharedMetadata,
      newSharedMetadata,
      `live static entry ${remote}`,
    );
    const updatedBytes = Buffer.from(updatedText, "utf8");
    if (updatedBytes.equals(originalBytes)) {
      fail(`Static entry did not receive a changed reviewed bundle reference: ${remote}`);
    }

    const originalSha256 = sha256(originalBytes);
    backups.push({ remote, local, sha256: originalSha256 });
    targets.push({ remote, bytes: updatedBytes, expectedSha256: originalSha256 });
  }
  return { targets, backups };
}

async function checkExpectedMissingTargets(client, targets, allowMissingDataDirectory = true) {
  let dataDirectoryMissing = false;
  for (const target of targets) {
    const result = await inspectRemoteTarget(client, target.remote);
    if (result.parentMissing) {
      if (target.remote === CATEGORY_CATALOG_REMOTE && allowMissingDataDirectory) {
        dataDirectoryMissing = true;
        continue;
      }
      fail(`Remote parent directory is missing for ${target.remote}`);
    }
    if (result.exists) fail(`Expected new remote target to be absent: ${target.remote}`);
  }
  return { dataDirectoryMissing };
}

async function prepare() {
  const reviewed = await loadReviewedBaseline();
  const build = await loadBuildPayloads(reviewed.assets);
  if (build.indexSha256 === LIVE_ROOT_INDEX_SHA256) {
    fail("Prepared root entry has no asset-reference update; no plan created");
  }

  const outputDirectory = await mkdtemp("/tmp/werkbijons-category-routes-");
  await chmod(outputDirectory, 0o700);
  await mkdir(path.join(outputDirectory, "backups"), { mode: 0o700 });
  const client = new Client(30_000);
  client.ftp.verbose = false;
  try {
    const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
    if (!host || !user || !password) fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");
    await client.access({
      host,
      user,
      password,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });

    const rootEntries = await listRelativeDirectory(client);
    const rootIndex = rootEntries.find((entry) => entry.name === ROOT_INDEX_REMOTE);
    if (!rootIndex || rootIndex.isDirectory) fail("Missing existing root index.html; refusing to prepare");
    const prior = await loadPriorLiveBytes(client, outputDirectory);
    const expectedRootText = replaceReviewedEntry(
      prior.liveIndexText,
      prior.reviewedPaths,
      build.newAssets,
      prior.oldSharedMetadata,
      build.sharedMetadata,
      "reviewed live root index.html",
    );
    if (expectedRootText !== build.indexText) {
      fail("Prepared root index differs from the reviewed baseline beyond the two assets and three approved status metadata values");
    }
    const staticEntryUpdates = await loadStaticEntryPayloads(
      client,
      outputDirectory,
      prior.reviewedPaths,
      prior.oldSharedMetadata,
      build.newAssets,
      build.sharedMetadata,
    );

    const routeDirectory = await listRelativeDirectory(client, "categorieen");
    if (!routeDirectory) fail("Existing /categorieen directory is missing; refusing to prepare");
    const routeIndex = routeDirectory.find((entry) => entry.name === "index.html");
    if (!routeIndex || routeIndex.isDirectory) {
      fail("Existing static /categorieen/index.html is missing; refusing to prepare a route-only dispatcher");
    }

    const localEntries = [
      ...build.newAssetTargets.map(({ remote, bytes }) => ({ remote, bytes })),
      { remote: CATEGORY_CATALOG_REMOTE, bytes: build.catalogBytes },
      { remote: CATEGORY_DISPATCHER_REMOTE, bytes: build.dispatcherBytes },
      { remote: CATEGORY_RULES_REMOTE, bytes: build.rulesBytes },
    ];
    await checkExpectedMissingTargets(client, localEntries);

    const payloads = [];
    const writePayload = async (remote, bytes, mode, expectedSha256) => {
      const local = path.join(outputDirectory, "payload", ...remote.split("/"));
      await writePrivate(local, bytes);
      payloads.push({ remote, local, mode, sha256: sha256(bytes), ...(expectedSha256 ? { expectedSha256 } : {}) });
    };

    await writePayload(ROOT_INDEX_REMOTE, build.indexBytes, "replace", LIVE_ROOT_INDEX_SHA256);
    for (const item of staticEntryUpdates.targets) {
      await writePayload(item.remote, item.bytes, "replace", item.expectedSha256);
    }
    for (const item of localEntries) await writePayload(item.remote, item.bytes, "new");

    const oldAssetBackups = {};
    for (const type of ["js", "css"]) {
      const local = path.join(outputDirectory, `backups/${type}-baseline${path.posix.extname(prior.reviewedPaths[type])}`);
      oldAssetBackups[type] = {
        remote: prior.reviewedPaths[type],
        local,
        sha256: REVIEWED_ASSET_SHA256[prior.reviewedPaths[type]],
      };
    }

    const newTargetRefs = {
      js: build.newAssets.js,
      css: build.newAssets.css,
    };
    const plan = {
      version: 1,
      site: "werkbijons-category-routes",
      root: SITE_ROOT,
      publicOrigin: PUBLIC_ORIGIN,
      reviewedBaselinePath: REVIEWED_BASELINE,
      reviewedBaselineSha256: reviewed.sha256,
      expectedLiveRootIndexSha256: LIVE_ROOT_INDEX_SHA256,
      liveAssetBackups: oldAssetBackups,
      assets: Object.fromEntries(["js", "css"].map((type) => [type, {
        remote: newTargetRefs[type],
        mode: build.localAssets.get(newTargetRefs[type]).mode,
        sha256: sha256(build.localAssets.get(newTargetRefs[type]).bytes),
      }])),
      probe: {
        parentSlug: build.probe.parentSlug,
        childSlug: build.probe.childSlug,
        parentCanonical: build.probe.parentCanonical,
        childCanonical: build.probe.childCanonical,
      },
      expectedMissing: localEntries.map((item) => item.remote).sort(),
      targets: payloads,
      backups: {
        rootIndex: path.join(outputDirectory, "backups/live-index.html"),
        staticEntries: staticEntryUpdates.backups,
      },
    };

    const manifestPath = path.join(outputDirectory, "manifest.json");
    await writePrivate(manifestPath, Buffer.from(`${JSON.stringify(plan, null, 2)}\n`, "utf8"));
    await validatePlan(manifestPath);
    console.log(`Prepared private, read-only WerkBijOns category route plan: ${manifestPath}`);
    console.log(`  exact live root index SHA-256 guard: ${LIVE_ROOT_INDEX_SHA256}`);
    console.log(`  reviewed root baseline SHA-256 verified; root and ${staticEntryUpdates.targets.length} static entries change only the two assets and three approved status metadata content values.`);
    console.log(`  publication targets: ${payloads.length} total (${staticEntryUpdates.targets.length + 1} existing HTML replacements; ${localEntries.length} new files).`);
    console.log("  New files are limited to changed hash assets, public category JSON, category dispatcher and category-only .htaccess.");
    console.log(`  probe route: /categorieen/${encodeURIComponent(build.probe.parentSlug)}/${encodeURIComponent(build.probe.childSlug)}/`);
    console.log("  No upload or publication performed.");
  } finally {
    client.close();
  }
}

async function validatePlan(manifestPath) {
  const absoluteManifest = path.resolve(manifestPath);
  if (!path.isAbsolute(manifestPath) || !underTmp(absoluteManifest) ||
      path.basename(absoluteManifest) !== "manifest.json") {
    fail("Plan must be an absolute /tmp/.../manifest.json path");
  }
  const directory = path.dirname(absoluteManifest);
  const manifestStats = await stat(absoluteManifest);
  const directoryStats = await stat(directory);
  if ((manifestStats.mode & 0o077) !== 0 || (directoryStats.mode & 0o077) !== 0) {
    fail("Plan manifest and payload directory must be private");
  }
  const manifestBytes = await readFile(absoluteManifest);
  const plan = JSON.parse(decodeUtf8(manifestBytes, "Plan manifest"));
  if (plan.version !== 1 || plan.site !== "werkbijons-category-routes" ||
      plan.root !== SITE_ROOT || plan.publicOrigin !== PUBLIC_ORIGIN ||
      plan.reviewedBaselinePath !== REVIEWED_BASELINE ||
      plan.expectedLiveRootIndexSha256 !== LIVE_ROOT_INDEX_SHA256 ||
      !/^[a-f0-9]{64}$/.test(plan.reviewedBaselineSha256 || "") ||
      !Array.isArray(plan.targets) || !Array.isArray(plan.expectedMissing) ||
      !plan.backups || path.resolve(plan.backups.rootIndex || "") !== path.join(directory, "backups/live-index.html")) {
    fail("Plan does not match the guarded WerkBijOns category-only publication scope");
  }

  const reviewed = await loadReviewedBaseline();
  if (reviewed.sha256 !== plan.reviewedBaselineSha256) fail("Reviewed asset baseline changed after plan preparation");
  const oldIndex = await verifyPrivateFile(
    plan.backups.rootIndex,
    LIVE_ROOT_INDEX_SHA256,
    "Live root index backup",
  );
  const oldIndexText = decodeUtf8(oldIndex, "Live root index backup");
  const oldRefs = parseAssetReferences(oldIndexText, "Live root index backup");
  validateRootNoindex(oldIndexText, "Live root index backup");
  const oldSharedMetadata = readSharedMetadata(oldIndexText, "Live root index backup");
  assertOldSharedMetadata(oldSharedMetadata, "Live root index backup");

  if (!plan.liveAssetBackups || !plan.assets ||
      !/^[a-f0-9]{64}$/.test(plan.assets.js?.sha256 || "") ||
      !/^[a-f0-9]{64}$/.test(plan.assets.css?.sha256 || "")) {
    fail("Plan is missing verified asset baselines or staged asset digests");
  }
  for (const type of ["js", "css"]) {
    const reviewedRemote = Object.keys(REVIEWED_ASSET_SHA256).find((remote) => remote.endsWith(`.${type}`));
    const backup = plan.liveAssetBackups[type];
    if (!backup || backup.remote !== reviewedRemote ||
        backup.sha256 !== REVIEWED_ASSET_SHA256[reviewedRemote] ||
        oldRefs[type] !== reviewedRemote ||
        path.resolve(backup.local || "") !== path.join(directory, `backups/${type}-baseline${path.posix.extname(reviewedRemote)}`)) {
      fail(`Plan has an unexpected source-reviewed ${type.toUpperCase()} baseline`);
    }
    await verifyPrivateFile(backup.local, backup.sha256, `Reviewed live ${type.toUpperCase()} backup`);
  }

  const payloadEntries = [];
  const targetByRemote = new Map();
  for (const target of plan.targets) {
    if (!target || typeof target.remote !== "string" || target.remote.startsWith("/") ||
        target.remote.split("/").some((segment) => !segment || segment === "." || segment === "..") ||
        targetByRemote.has(target.remote) ||
        !["new", "replace"].includes(target.mode) ||
        !/^[a-f0-9]{64}$/.test(target.sha256 || "")) {
      fail("Plan contains an invalid or duplicate target");
    }
    const expectedLocal = path.join(directory, "payload", ...target.remote.split("/"));
    if (path.resolve(target.local || "") !== expectedLocal) fail(`Unexpected local target path: ${target.remote}`);
    const bytes = await verifyPrivateFile(target.local, target.sha256, `Prepared target ${target.remote}`);
    targetByRemote.set(target.remote, target);
    payloadEntries.push({ target, bytes });
  }

  const rootTarget = targetByRemote.get(ROOT_INDEX_REMOTE);
  const catalogTarget = targetByRemote.get(CATEGORY_CATALOG_REMOTE);
  const dispatcherTarget = targetByRemote.get(CATEGORY_DISPATCHER_REMOTE);
  const rulesTarget = targetByRemote.get(CATEGORY_RULES_REMOTE);
  if (!rootTarget || rootTarget.mode !== "replace" ||
      rootTarget.expectedSha256 !== LIVE_ROOT_INDEX_SHA256 ||
      !catalogTarget || catalogTarget.mode !== "new" ||
      !dispatcherTarget || dispatcherTarget.mode !== "new" ||
      !rulesTarget || rulesTarget.mode !== "new") {
    fail("Plan is missing an exact required category-route target");
  }
  const stagedIndexText = decodeUtf8(rootTarget ? (await readFile(rootTarget.local)) : Buffer.alloc(0), "Prepared root index.html");
  validateRootNoindex(stagedIndexText, "Prepared root index.html");
  const stagedRefs = parseAssetReferences(stagedIndexText, "prepared root index.html");
  const stagedSharedMetadata = validateNewSharedMetadata(
    readSharedMetadata(stagedIndexText, "prepared root index.html"),
    "Prepared root index.html",
  );
  const expectedAssets = { js: stagedRefs.js, css: stagedRefs.css };
  for (const type of ["js", "css"]) {
    if (plan.assets[type].remote !== expectedAssets[type]) {
      fail(`Staged index ${type.toUpperCase()} reference does not match its validated asset plan`);
    }
    const assetTarget = targetByRemote.get(plan.assets[type].remote.slice(1));
    if (plan.assets[type].mode === "new") {
      if (!assetTarget || assetTarget.mode !== "new" ||
          assetTarget.sha256 !== plan.assets[type].sha256) {
        fail(`Plan is missing new ${type.toUpperCase()} asset payload`);
      }
    } else if (plan.assets[type].mode === "reuse") {
      if (assetTarget || plan.assets[type].remote !== plan.liveAssetBackups[type].remote ||
          plan.assets[type].sha256 !== plan.liveAssetBackups[type].sha256) {
        fail(`Plan has an invalid reused ${type.toUpperCase()} asset`);
      }
    } else {
      fail(`Unsupported ${type.toUpperCase()} asset plan mode`);
    }
  }

  if (replaceReviewedEntry(
    oldIndexText,
    oldRefs,
    expectedAssets,
    oldSharedMetadata,
    stagedSharedMetadata,
    "prepared root index.html",
  ) !== stagedIndexText) {
    fail("Prepared root index differs from the reviewed baseline beyond the two assets and three approved status metadata values");
  }

  const staticRemotes = staticEntryTargetRemotes();
  if (!Array.isArray(plan.backups.staticEntries) ||
      plan.backups.staticEntries.length !== staticRemotes.length) {
    fail("Plan is missing private backups for the exact static entry allowlist");
  }
  const originalBytesByRemote = new Map([[ROOT_INDEX_REMOTE, oldIndex]]);
  for (const [index, remote] of staticRemotes.entries()) {
    const backup = plan.backups.staticEntries[index];
    const target = targetByRemote.get(remote);
    const expectedBackupPath = path.join(directory, "backups/static-entries", ...remote.split("/"));
    if (!backup || backup.remote !== remote ||
        path.resolve(backup.local || "") !== expectedBackupPath ||
        !/^[a-f0-9]{64}$/.test(backup.sha256 || "") ||
        !target || target.mode !== "replace" ||
        target.expectedSha256 !== backup.sha256 ||
        !/^[a-f0-9]{64}$/.test(target.expectedSha256 || "")) {
      fail(`Plan is missing an exact original backup and replacement for ${remote}`);
    }
    const originalBytes = await verifyPrivateFile(backup.local, backup.sha256, `Original static entry backup ${remote}`);
    const originalText = decodeUtf8(originalBytes, `Original static entry backup ${remote}`);
    const originalRefs = parseAssetReferences(originalText, `original static entry backup ${remote}`);
    if (originalRefs.js !== oldRefs.js || originalRefs.css !== oldRefs.css) {
      fail(`Original static entry does not use the exact reviewed asset pair: ${remote}`);
    }
    const originalMetadata = readSharedMetadata(originalText, `original static entry backup ${remote}`);
    assertOldSharedMetadata(originalMetadata, `Original static entry backup ${remote}`);
    const expectedUpdatedBytes = Buffer.from(
      replaceReviewedEntry(
        originalText,
        oldRefs,
        expectedAssets,
        oldSharedMetadata,
        stagedSharedMetadata,
        `original static entry backup ${remote}`,
      ),
      "utf8",
    );
    const payloadBytes = await readFile(target.local);
    if (!payloadBytes.equals(expectedUpdatedBytes)) {
      fail(`Prepared static entry changes content beyond the two assets and three approved metadata values: ${remote}`);
    }
    originalBytesByRemote.set(remote, originalBytes);
  }

  const catalogBytes = await readFile(catalogTarget.local);
  const { catalog, probe } = validateCatalog(JSON.parse(decodeUtf8(catalogBytes, "Prepared category catalogue")));
  if (plan.probe?.parentSlug !== probe.parentSlug ||
      plan.probe?.childSlug !== probe.childSlug ||
      plan.probe?.parentCanonical !== probe.parentCanonical ||
      plan.probe?.childCanonical !== probe.childCanonical) {
    fail("Plan deep-route probe does not match the prepared final catalogue");
  }

  const expectedNewTargets = [
    CATEGORY_CATALOG_REMOTE,
    CATEGORY_DISPATCHER_REMOTE,
    CATEGORY_RULES_REMOTE,
    ...["js", "css"].filter((type) => plan.assets[type].mode === "new")
      .map((type) => plan.assets[type].remote.slice(1)),
  ].sort();
  if (plan.expectedMissing.slice().sort().join("\n") !== expectedNewTargets.join("\n")) {
    fail("Plan expected-missing list is outside the exact new-file allowlist");
  }
  const expectedAllTargets = ["index.html", ...expectedNewTargets].sort();
  expectedAllTargets.push(...staticRemotes);
  expectedAllTargets.sort();
  if ([...targetByRemote.keys()].sort().join("\n") !== expectedAllTargets.join("\n")) {
    fail("Plan target list is outside the exact category-route allowlist");
  }
  const actualNewTargets = [...targetByRemote.values()].filter((target) => target.mode === "new").map((target) => target.remote).sort();
  if (actualNewTargets.join("\n") !== expectedNewTargets.join("\n")) {
    fail("Plan new-file targets are outside the exact category-route allowlist");
  }
  if (!rulesTarget || !(await readFile(rulesTarget.local)).equals(Buffer.from(EXPECTED_CATEGORY_RULES))) {
    fail("Plan rewrite payload is not the exact category-only route rule");
  }
  const expectedDispatcher = await readFile(path.join(PROJECT_ROOT, "artifacts/werkbijons/public/categorieen/index.php"));
  if (!(await readFile(dispatcherTarget.local)).equals(expectedDispatcher)) {
    fail("Prepared category dispatcher differs from its local reviewed source");
  }
  return {
    directory, plan, oldIndex, oldIndexText, payloadEntries, targetByRemote,
    probe, catalog, originalBytesByRemote,
  };
}

function encodePathSegment(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}

function categoryPaths(probe) {
  validateRouteProbe(probe);
  return {
    index: "/categorieen/",
    parent: `/categorieen/${encodePathSegment(probe.parentSlug)}/`,
    child: `/categorieen/${encodePathSegment(probe.parentSlug)}/${encodePathSegment(probe.childSlug)}/`,
    parentCanonical: `${PUBLIC_ORIGIN}/categorieen/${encodePathSegment(probe.parentCanonical)}/`,
    childCanonical: `${PUBLIC_ORIGIN}/categorieen/${encodePathSegment(probe.parentCanonical)}/${encodePathSegment(probe.childCanonical)}/`,
  };
}

function unknownRoute(catalog) {
  const keys = new Set();
  for (const parent of catalog.parents) {
    keys.add(slugKey(parent.urlSlug));
    if (parent.sourceSlug) keys.add(slugKey(parent.sourceSlug));
  }
  let slug = "__werkbijons-route-probe-onbekend__";
  while (keys.has(slugKey(slug))) slug += "x";
  return `/categorieen/${slug}/${slug}/`;
}

async function publicGet(pathname) {
  const url = `${PUBLIC_ORIGIN}${pathname}`;
  const response = await fetch(url, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  const body = await response.text();
  if (response.status === 500) throw new PublicRouteHttp500(url);
  return {
    url,
    status: response.status,
    contentType: response.headers.get("content-type") || "",
    body,
    location: response.headers.get("location") || "",
  };
}

function requireNoindexHtml(result, description) {
  if (!result.contentType.toLowerCase().startsWith("text/html") ||
      !/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["']noindex(?:,\s*follow)?["'])[^>]*>/i.test(result.body)) {
    fail(`${description} is missing HTML/noindex metadata`);
  }
}

async function probeDispatcherBeforeRules(probe) {
  validateRouteProbe(probe);
  const result = await publicGet("/categorieen/index.php");
  if (result.status !== 200) fail(`Public PHP dispatcher probe failed before rewrite installation: HTTP ${result.status}`);
  requireNoindexHtml(result, "Pre-rewrite category PHP probe");
  const canonical = `${PUBLIC_ORIGIN}/categorieen/`;
  if (!result.body.includes(`href="${canonical}"`)) {
    fail("Public PHP dispatcher probe did not return the canonical category entry");
  }
  if (!probe.parentSlug || !probe.childSlug) fail("No verified deep-route probe is available");
}

async function verifyRouteStatus(pathname, expectedStatus, description) {
  const result = await publicGet(pathname);
  if (result.status !== expectedStatus) {
    fail(`${description} returned HTTP ${result.status}; expected ${expectedStatus}${result.location ? ` (${result.location})` : ""}`);
  }
  return result;
}

async function verifyPostRewriteRoutes(probe, catalog) {
  const paths = categoryPaths(probe);
  const home = await verifyRouteStatus("/", 200, "Canonical homepage");
  const registration = await verifyRouteStatus("/registratie/vakman/", 200, "Paused registration control route");
  const about = await verifyRouteStatus("/over-ons/", 200, "Existing about control route");
  requireNoindexHtml(home, "Canonical homepage");
  requireNoindexHtml(registration, "Paused registration control route");
  requireNoindexHtml(about, "Existing about control route");

  for (const [name, pathname, canonical] of [
    ["category index", paths.index, `${PUBLIC_ORIGIN}/categorieen/`],
    ["known parent category", paths.parent, `${PUBLIC_ORIGIN}/categorieen/${encodePathSegment(probe.parentCanonical)}/`],
    ["known child category", paths.child, paths.childCanonical],
  ]) {
    const result = await verifyRouteStatus(pathname, 200, name);
    requireNoindexHtml(result, name);
    if (!result.body.includes(`href="${canonical}"`)) fail(`${name} response has the wrong canonical URL`);
  }

  const unknown = await verifyRouteStatus(unknownRoute(catalog), 404, "Unknown category");
  requireNoindexHtml(unknown, "Unknown category 404");
  console.log("Public routing probes passed: home, paused registration, about, category index/parent/child, and unknown category 404.");
}

async function hashRemote(client, remote, localPath) {
  const bytes = await downloadRemote(client, remote, localPath);
  return { bytes, sha256: sha256(bytes) };
}

async function assertLiveBaselines(client, validated) {
  const { directory, plan } = validated;
  const currentIndexPath = path.join(directory, "publish-current-index.html");
  const currentIndex = await hashRemote(client, ROOT_INDEX_REMOTE, currentIndexPath);
  if (currentIndex.sha256 !== plan.expectedLiveRootIndexSha256) fail("Live root index changed after plan preparation");
  for (const type of ["js", "css"]) {
    const baseline = plan.liveAssetBackups[type];
    const local = path.join(directory, `publish-current-${type}${path.posix.extname(baseline.remote)}`);
    const current = await hashRemote(client, baseline.remote.slice(1), local);
    if (current.sha256 !== baseline.sha256) fail(`Live source-reviewed ${type.toUpperCase()} baseline changed`);
  }
  for (const [index, target] of [...validated.targetByRemote.values()]
    .filter((candidate) => candidate.mode === "replace" && candidate.remote !== ROOT_INDEX_REMOTE)
    .entries()) {
    const live = await inspectRemoteTarget(client, target.remote);
    if (!live.exists || live.entry.isDirectory) {
      fail(`Existing static entry is missing or not a file: ${target.remote}`);
    }
    const current = await hashRemote(
      client,
      target.remote,
      path.join(directory, `publish-current-static-${index}.html`),
    );
    if (current.sha256 !== target.expectedSha256) {
      fail(`Live static entry changed after plan preparation: ${target.remote}`);
    }
  }
  const newTargets = [...validated.targetByRemote.values()].filter((target) => target.mode === "new");
  await checkExpectedMissingTargets(client, newTargets);
}

async function stageAndCommit(client, directory, target, changed, staged) {
  const remote = `${SITE_ROOT}/${target.remote}`;
  const parent = path.posix.dirname(remote);
  const basename = path.posix.basename(remote);
  const stage = path.posix.join(parent, `.wbo-category-stage-${randomBytes(10).toString("hex")}-${basename}`);
  staged.push(stage);
  if (target.remote.startsWith("data/")) {
    const dataEntries = await listRelativeDirectory(client, "data");
    if (!dataEntries) await client.ensureDir(`${SITE_ROOT}/data`);
  }
  await client.uploadFrom(target.local, stage);
  const stagedPath = path.join(directory, `staged-${target.remote.replace(/[^\w.-]/g, "_")}`);
  const stagedBytes = await downloadRemote(client, stage, stagedPath);
  if (sha256(stagedBytes) !== target.sha256) fail(`Remote stage readback mismatch: ${target.remote}`);

  const live = await inspectRemoteTarget(client, target.remote);
  if (target.mode === "replace") {
    if (!live.exists || live.entry.isDirectory) fail(`Replacement target is missing or a directory: ${target.remote}`);
    const currentPath = path.join(directory, `precommit-${target.remote.replace(/[^\w.-]/g, "_")}`);
    const current = await hashRemote(client, target.remote, currentPath);
    if (current.sha256 !== target.expectedSha256) fail(`Target changed during staging: ${target.remote}`);
  } else if (live.exists) {
    fail(`New target appeared during staging: ${target.remote}`);
  }

  changed.push(target);
  await client.rename(stage, remote);
  const publishedPath = path.join(directory, `published-${target.remote.replace(/[^\w.-]/g, "_")}`);
  const published = await hashRemote(client, target.remote, publishedPath);
  if (published.sha256 !== target.sha256) fail(`Published readback mismatch: ${target.remote}`);
  console.log(`Staged and readback-verified ${target.remote}`);
}

async function restoreTarget(client, directory, target, originalBytes) {
  const remote = `${SITE_ROOT}/${target.remote}`;
  const checkPath = path.join(directory, `rollback-check-${target.remote.replace(/[^\w.-]/g, "_")}`);
  const state = await inspectRemoteTarget(client, target.remote);
  if (!state.exists) {
    if (target.mode === "new") return;
    fail(`Replacement target disappeared during rollback: ${target.remote}`);
  }
  const current = await hashRemote(client, target.remote, checkPath);
  if (target.mode === "new") {
    if (current.sha256 !== target.sha256) fail(`New target changed externally; refusing removal: ${target.remote}`);
    await client.remove(remote);
    console.error(`Removed newly installed ${target.remote}`);
    return;
  }
  if (current.sha256 === target.expectedSha256) return;
  if (current.sha256 !== target.sha256) fail(`Replacement target changed externally; refusing restoration: ${target.remote}`);
  if (!Buffer.isBuffer(originalBytes) || sha256(originalBytes) !== target.expectedSha256) {
    fail(`Private original backup is unavailable or invalid for ${target.remote}`);
  }

  const restorePath = path.join(directory, `restore-${target.remote.replace(/[^\w.-]/g, "_")}`);
  await writePrivate(restorePath, originalBytes);
  const parent = path.posix.dirname(remote);
  const basename = path.posix.basename(remote);
  const stage = path.posix.join(parent, `.wbo-category-restore-${randomBytes(10).toString("hex")}-${basename}`);
  try {
    await client.uploadFrom(restorePath, stage);
    const restoreReadbackPath = path.join(directory, `restore-staged-${target.remote.replace(/[^\w.-]/g, "_")}`);
    const stagedRestore = await downloadRemote(client, stage, restoreReadbackPath);
    if (sha256(stagedRestore) !== target.expectedSha256) fail(`Entry restore staging mismatch: ${target.remote}`);
    await client.rename(stage, remote);
    const restored = await hashRemote(
      client,
      target.remote,
      path.join(directory, `restored-${target.remote.replace(/[^\w.-]/g, "_")}`),
    );
    if (restored.sha256 !== target.expectedSha256) fail(`Entry restoration readback mismatch: ${target.remote}`);
    console.error(`Restored the private original entry baseline: ${target.remote}`);
  } finally {
    await client.remove(stage).catch(() => {});
  }
}

async function removeNewRoutingRule(client, directory, rulesTarget) {
  const state = await inspectRemoteTarget(client, CATEGORY_RULES_REMOTE);
  if (!state.exists) return;
  const checkPath = path.join(directory, "rollback-check-routing-rules");
  const current = await hashRemote(client, CATEGORY_RULES_REMOTE, checkPath);
  if (current.sha256 !== rulesTarget.sha256) {
    fail("Root .htaccess changed externally; refusing to remove an unreviewed routing file");
  }
  await client.remove(`${SITE_ROOT}/${CATEGORY_RULES_REMOTE}`);
  const after = await inspectRemoteTarget(client, CATEGORY_RULES_REMOTE);
  if (after.exists) fail("New category routing rule could not be removed");
}

async function rollbackAll(client, directory, changed, originalBytesByRemote) {
  for (const target of changed.slice().reverse()) {
    try {
      await restoreTarget(client, directory, target, originalBytesByRemote.get(target.remote));
    } catch (error) {
      console.error(`RESTORATION REQUIRED: ${target.remote}; private plan and baseline are in ${directory}; ${error.message}`);
    }
  }
}

async function publish(manifestPath) {
  const validated = await validatePlan(manifestPath);
  const { directory, targetByRemote, probe, catalog } = validated;
  const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
  if (!host || !user || !password) fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");

  const client = new Client(30_000);
  client.ftp.verbose = false;
  const changed = [];
  const staged = [];
  let routingInstalled = false;
  let http500AfterRewrite = false;
  let routingRemovalFailed = false;
  const staticRemoteSet = new Set(staticEntryTargetRemotes());
  const nonRuleTargets = [...targetByRemote.values()]
    .filter((target) => target.remote !== CATEGORY_RULES_REMOTE)
    .sort((left, right) => {
      const priority = (target) => target.remote === ROOT_INDEX_REMOTE ? 4 :
        staticRemoteSet.has(target.remote) ? 3 :
        target.remote === CATEGORY_DISPATCHER_REMOTE ? 2 :
        target.remote === CATEGORY_CATALOG_REMOTE ? 1 : 0;
      return priority(left) - priority(right);
    });
  const rulesTarget = targetByRemote.get(CATEGORY_RULES_REMOTE);

  try {
    await client.access({
      host,
      user,
      password,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    await assertLiveBaselines(client, validated);

    for (const target of nonRuleTargets) {
      await stageAndCommit(client, directory, target, changed, staged);
    }

    await probeDispatcherBeforeRules(probe);

    const rulesState = await inspectRemoteTarget(client, CATEGORY_RULES_REMOTE);
    if (rulesState.exists) fail("Root .htaccess appeared before category rewrite installation");
    routingInstalled = true;
    await stageAndCommit(client, directory, rulesTarget, changed, staged);

    try {
      await verifyPostRewriteRoutes(probe, catalog);
    } catch (error) {
      if (error instanceof PublicRouteHttp500) {
        http500AfterRewrite = true;
        try {
          await removeNewRoutingRule(client, directory, rulesTarget);
          routingInstalled = false;
          console.error("HTTP 500 after rewrite installation: removed only the new category .htaccess; all other targets were left unchanged for review.");
        } catch (rollbackError) {
          routingRemovalFailed = true;
          console.error(`HTTP 500; ROUTING RESTORATION REQUIRED: ${CATEGORY_RULES_REMOTE}; ${rollbackError.message}`);
        }
        throw error;
      }
      throw error;
    }

    console.log(`WerkBijOns category route release complete; private backups retained in ${directory}`);
  } catch (error) {
    if (routingInstalled) {
      try {
        await removeNewRoutingRule(client, directory, rulesTarget);
        routingInstalled = false;
      } catch (routingError) {
        routingRemovalFailed = true;
        console.error(`ROUTING RESTORATION REQUIRED: ${CATEGORY_RULES_REMOTE}; ${routingError.message}`);
      }
    }
    if (!http500AfterRewrite && !routingRemovalFailed) {
      await rollbackAll(
        client,
        directory,
        changed.filter((target) => target.remote !== CATEGORY_RULES_REMOTE),
        validated.originalBytesByRemote,
      );
    }
    throw error;
  } finally {
    for (const remote of staged) await client.remove(remote).catch(() => {});
    client.close();
  }
}

async function runCli() {
  const [command, manifestPath, ...extra] = process.argv.slice(2);
  if (extra.length) fail("Unexpected arguments");
  if (command === "--prepare" && !manifestPath) return prepare();
  if (command === "--validate-only" && manifestPath) {
    const { plan } = await validatePlan(manifestPath);
    console.log(`Validated read-only WerkBijOns category route plan: ${manifestPath}`);
    console.log(`  reviewed root index SHA-256 guard: ${plan.expectedLiveRootIndexSha256}`);
    console.log(`  source-reviewed legacy JS/CSS baselines: ${Object.values(plan.liveAssetBackups).map((item) => item.sha256).join(", ")}`);
    console.log("  No FTP connection or publication performed.");
    return;
  }
  if (command === "--publish" && manifestPath) return publish(manifestPath);
  fail("Usage: ftp-publish-werkbijons-category-routes.mjs --prepare | --validate-only /tmp/.../manifest.json | --publish /tmp/.../manifest.json");
}

export {
  categoryPaths,
  parseAssetReferences,
  prepare,
  publish,
  replaceAssetReferences,
  replaceReviewedEntry,
  staticEntryTargetRemotes,
  validateCatalog,
  validatePlan,
  validateRouteProbe,
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().catch((error) => {
    console.error(`WerkBijOns category route release failed: ${error.message}`);
    process.exitCode = 1;
  });
}