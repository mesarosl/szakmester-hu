/* Read-only FTPS snapshot of public entry points and their asset baselines. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const SITES = ["fachmeister", "mojmajstor", "werkbijons"];
const PROJECT_ROOT = path.resolve(__dirname, "../..");
const MEDIA_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".avif", ".apng", ".bmp",
  ".tif", ".tiff", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".eot",
]);
const MEDIA_INVENTORY_ROOTS = [
  "assets/** media", "images/**", "flags/**", "fonts/**", "root-level media",
];
function underTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
const WERKBIJONS_STATIC_ROUTES = [
  "categorieen", "vakmensen", "klussenmarkt", "werkzoekenden",
  "tips", "over-ons", "contact", "advertenties", "webshop",
  "inloggen", "registratie", "tarieven", "privacy",
  "voorwaarden", "cookiebeleid", "impressum",
  "registratie/vakman", "registratie/werkzoekende", "registratie/opdrachtgever",
  "advertenties/contact", "advertenties/communityregels", "tips/wielen-wisselen",
];
const ENTRY_ASSET = /(?:src|href)\s*=\s*(["'])(\/assets\/[\w.-]+\.(?:js|css))\1/gi;
const DEPENDENCY_REFERENCE = /(?:["'(])((?:\/)?(?:assets|images|fonts|flags)\/[\w./@+-]+\.(?:js|mjs|css|png|jpe?g|webp|svg|gif|avif|apng|bmp|tiff?|ico|woff2?|ttf|otf|eot))(?:[?#][^"'()\s]*)?["')]/gi;

function dependencyRemotes(bytes) {
  const remotes = new Set();
  for (const match of bytes.toString("utf8").matchAll(DEPENDENCY_REFERENCE)) {
    const remote = match[1].replace(/^\/+/, "").split(/[?#]/, 1)[0];
    if (remote.split("/").includes("..")) {
      throw new Error(`Unsafe asset dependency in live bundle: ${remote}`);
    }
    remotes.add(remote);
  }
  return [...remotes];
}

async function remoteExists(client, root, remote, listings) {
  const parts = remote.split("/");
  let directory = root;
  for (let index = 0; index < parts.length; index++) {
    if (!listings.has(directory)) listings.set(directory, await client.list(directory));
    const entry = listings.get(directory).find((candidate) => candidate.name === parts[index]);
    if (!entry) return false;
    if (index < parts.length - 1) {
      if (!entry.isDirectory) return false;
      directory = `${directory}/${parts[index]}`;
    } else if (entry.isDirectory) {
      return false;
    }
  }
  return true;
}

async function downloadRecord(client, root, outDir, site, remote, role, listings, required = true) {
  const exists = await remoteExists(client, root, remote, listings);
  const record = { remote, role, exists };
  if (!exists) {
    if (required) throw new Error(`Required live target is missing: ${site}.eu/${remote}`);
    return record;
  }
  const local = path.join(outDir, site, ...remote.split("/"));
  await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
  await client.downloadTo(local, `${root}/${remote}`);
  await fs.chmod(local, 0o600);
  const bytes = await fs.readFile(local);
  record.sha256 = sha256(bytes);
  record.bytes = bytes.length;
  return record;
}

async function scanLocalMediaInventory(publicRoot) {
  const remotes = new Set();
  async function walk(localDirectory, remoteDirectory) {
    let entries;
    try {
      entries = await fs.readdir(localDirectory, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const entry of entries) {
      const local = path.join(localDirectory, entry.name);
      const remote = `${remoteDirectory}/${entry.name}`;
      if (entry.isSymbolicLink()) {
        throw new Error(`Symlink in local visual source inventory: ${local}`);
      }
      if (entry.isDirectory()) {
        await walk(local, remote);
      } else if (entry.isFile() && MEDIA_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        remotes.add(remote);
      }
    }
  }

  for (const directory of ["assets", "images", "flags", "fonts"]) {
    await walk(path.join(publicRoot, directory), directory);
  }
  for (const entry of await fs.readdir(publicRoot, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) {
      throw new Error(`Symlink in local visual source inventory: ${path.join(publicRoot, entry.name)}`);
    }
    if (entry.isFile() && MEDIA_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      remotes.add(entry.name);
    }
  }
  return [...remotes].sort();
}

async function localMediaInventory(site) {
  const publicRoot = path.join(PROJECT_ROOT, "artifacts", site, "public");
  return scanLocalMediaInventory(publicRoot);
}

async function snapshot(outDir = process.argv[2], targetSites = SITES) {
  if (!outDir || !path.isAbsolute(outDir) || !underTmp(outDir)) {
    throw new Error("Absolute snapshot directory under /tmp required");
  }
  if (!Array.isArray(targetSites) || !targetSites.length ||
      targetSites.some((site) => !SITES.includes(site)) ||
      new Set(targetSites).size !== targetSites.length) {
    throw new Error("Invalid snapshot site scope");
  }
  await fs.mkdir(outDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outDir, 0o700);
  const client = new ftp.Client(30000);
  const results = {};
  const mediaInventories = {};
  try {
    await client.access({
      host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    for (const site of targetSites) {
      const root = `/${site}.eu/public_html`;
      const listings = new Map();
      const records = [];
      if (site !== "werkbijons") {
        const files = ["index.html", "index.php", ".htaccess", "php/country-category-seo.php"];
        for (let index = 0; index < files.length; index++) {
          const remote = files[index];
          const record = await downloadRecord(client, root, outDir, site, remote, "protected-live-baseline", listings);
          records.push(record);
          if (!remote.endsWith(".php") && !remote.endsWith(".htaccess")) {
            const bytes = await fs.readFile(path.join(outDir, site, remote));
            const dependencies = remote === "index.html"
              ? [...dependencyRemotes(bytes), ...[...bytes.toString("utf8").matchAll(ENTRY_ASSET)].map((match) => match[2].slice(1))]
              : dependencyRemotes(bytes);
            for (const dependency of dependencies) {
              if (!files.includes(dependency)) files.push(dependency);
            }
          }
        }
      } else {
        const entryRemotes = [
          "index.html",
          ...WERKBIJONS_STATIC_ROUTES.map((route) => `${route}/index.html`),
        ];
        const entries = [];
        for (const remote of entryRemotes) {
          const record = await downloadRecord(
            client, root, outDir, site, remote, "html-entry", listings, remote === "index.html",
          );
          records.push(record);
          entries.push(record);
        }
        // These files are read-only evidence for the dynamic category path. They are
        // deliberately never included in a visual release manifest.
        for (const remote of [".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"]) {
          records.push(await downloadRecord(
            client, root, outDir, site, remote, "protected-controller-or-catalog",
            listings, true,
          ));
        }
        const assetRemotes = new Set();
        for (const entry of entries) {
          if (!entry.exists) continue;
          const bytes = await fs.readFile(path.join(outDir, site, entry.remote));
          for (const match of bytes.toString("utf8").matchAll(ENTRY_ASSET)) {
            assetRemotes.add(match[2].slice(1));
          }
        }
        const queue = [...assetRemotes];
        for (let index = 0; index < queue.length; index++) {
          const remote = queue[index];
          if (!records.some((record) => record.remote === remote)) {
            records.push(await downloadRecord(
              client, root, outDir, site, remote,
              /\.(?:js|mjs|css)$/.test(remote) ? "entry-bundle" : "entry-asset",
              listings,
            ));
          }
          const local = path.join(outDir, site, remote);
          const bytes = await fs.readFile(local);
          for (const dependency of dependencyRemotes(bytes)) {
            if (!assetRemotes.has(dependency)) {
              assetRemotes.add(dependency);
              queue.push(dependency);
            }
          }
        }
      }
      const recorded = new Set(records.map((record) => record.remote));
      const localMediaRemotes = await localMediaInventory(site);
      for (const remote of localMediaRemotes) {
        if (recorded.has(remote)) continue;
        records.push(await downloadRecord(
          client, root, outDir, site, remote, "media-inventory", listings, false,
        ));
        recorded.add(remote);
      }
      mediaInventories[site] = {
        complete: true,
        roots: MEDIA_INVENTORY_ROOTS,
        files: localMediaRemotes.map((remote) => {
          const record = records.find((candidate) => candidate.remote === remote);
          if (!record) throw new Error(`Incomplete visual media snapshot: ${site}/${remote}`);
          return {
            remote,
            exists: record.exists,
            ...(record.sha256 ? { sha256: record.sha256 } : {}),
          };
        }),
      };
      results[site] = records;
      console.log(`${site}: ${records.map((record) =>
        `${record.remote} ${record.exists ? record.sha256 : "MISSING"}`
      ).join("\n")}`);
    }
    await fs.writeFile(
      path.join(outDir, "baseline.json"),
      JSON.stringify({ version: 3, mediaInventories, ...results }, null, 2) + "\n",
      { mode: 0o600 },
    );
    return results;
  } finally { client.close(); }
}

/* Fast refresh of entry/protected/current-bundle evidence while reusing a reviewed
 * complete v3 media inventory. This performs read-only FTPS downloads only. */
async function refreshEntryScope(outDir, targetSites = SITES, options = {}) {
  if (!outDir || !path.isAbsolute(outDir) || !underTmp(outDir)) {
    throw new Error("Absolute refresh directory under /tmp required");
  }
  if (!Array.isArray(targetSites) || !targetSites.length ||
      targetSites.some((site) => !SITES.includes(site)) ||
      new Set(targetSites).size !== targetSites.length) {
    throw new Error("Invalid refresh site scope");
  }
  await fs.mkdir(outDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outDir, 0o700);
  const client = options.client || new ftp.Client(30000);
  const results = {};
  try {
    const env = options.environment || process.env;
    await client.access({
      host: env.FTP_HOST, user: env.FTP_USER, password: env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true },
    });
    for (const site of targetSites) {
      const root = `/${site}.eu/public_html`;
      const remotes = site === "werkbijons"
        ? ["index.html", ...WERKBIJONS_STATIC_ROUTES.map((route) => `${route}/index.html`),
          ".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"]
        : ["index.html", "index.php", ".htaccess", "php/country-category-seo.php"];
      const records = [];
      const saved = new Set();
      async function save(remote, role, required = true) {
        if (saved.has(remote)) return records.find((record) => record.remote === remote);
        const local = path.join(outDir, site, ...remote.split("/"));
        await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
        try {
          await client.downloadTo(local, `${root}/${remote}`);
        } catch (error) {
          if (!required) return { remote, role, exists: false };
          throw new Error(`Required live target is missing: ${site}.eu/${remote}: ${error.message}`);
        }
        await fs.chmod(local, 0o600);
        const bytes = await fs.readFile(local);
        const record = { remote, role, exists: true, sha256: sha256(bytes), bytes: bytes.length };
        records.push(record);
        saved.add(remote);
        return record;
      }
      const entryRemotes = site === "werkbijons"
        ? remotes.slice(0, 1 + WERKBIJONS_STATIC_ROUTES.length)
        : ["index.html"];
      for (const remote of entryRemotes) {
        const role = site === "werkbijons" ? "html-entry" : "protected-live-baseline";
        const entry = await save(remote, role, remote === "index.html");
        if (!entry.exists) continue;
        const bytes = await fs.readFile(path.join(outDir, site, ...remote.split("/")));
        for (const match of bytes.toString("utf8").matchAll(ENTRY_ASSET)) {
          await save(match[2].slice(1), "entry-bundle");
        }
      }
      for (const remote of remotes.slice(entryRemotes.length)) {
        await save(remote, site === "werkbijons"
          ? "protected-controller-or-catalog" : "protected-live-baseline");
      }
      results[site] = records;
    }
    await fs.writeFile(
      path.join(outDir, "baseline.json"),
      `${JSON.stringify({ refreshedAt: new Date().toISOString(), ...results }, null, 2)}\n`,
      { mode: 0o600 },
    );
    return results;
  } finally { client.close(); }
}
module.exports = {
  snapshot,
  refreshEntryScope,
  WERKBIJONS_STATIC_ROUTES,
  dependencyRemotes,
  localMediaInventory,
  scanLocalMediaInventory,
};
if (require.main === module) snapshot().catch((error) => {
  console.error(`Read-only release snapshot failed: ${error.message}`);
  process.exitCode = 1;
});