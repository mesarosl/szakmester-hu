/* Prepare strict JS/CSS-plus-root-entry country bundles from live release baselines. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {
  parseEntryAssets,
  replaceEntryAssets,
} = require("./country-parity-release-manifest.cjs");
const { dependencyRemotes } = require("./country-release-baseline.cjs");

const ROOT = path.resolve(__dirname, "../..");
const SITES = ["fachmeister", "mojmajstor", "werkbijons"];
const PROTECTED = {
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

async function verifiedRecord(snapshotDir, site, record) {
  if (!record?.exists || !/^[a-f0-9]{64}$/.test(record.sha256 || "")) {
    fail(`Incomplete live baseline record: ${site}/${record?.remote}`);
  }
  const bytes = await fs.readFile(path.join(snapshotDir, site, ...record.remote.split("/")));
  if (bytes.length !== record.bytes || sha256(bytes) !== record.sha256) {
    fail(`Snapshot bytes do not match SHA-256: ${site}/${record.remote}`);
  }
  return bytes;
}

async function build(snapshotDir, outputDir) {
  if (!snapshotDir || !path.isAbsolute(snapshotDir) || !underTmp(snapshotDir) ||
      !outputDir || !path.isAbsolute(outputDir) || !underTmp(outputDir)) {
    fail("Absolute snapshot and output directories under /tmp are required");
  }
  const baseline = JSON.parse(await fs.readFile(path.join(snapshotDir, "baseline.json"), "utf8"));
  if (baseline.version !== 3) fail("A complete version-3 baseline is required");
  for (const site of SITES) {
    const media = baseline.mediaInventories?.[site];
    if (!media?.complete || !Array.isArray(media.files)) {
      fail(`Fresh complete v3 media inventory is missing: ${site}`);
    }
  }
  await fs.mkdir(outputDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outputDir, 0o700);
  const results = [];
  for (const site of SITES) {
    const records = baseline[site];
    if (!Array.isArray(records)) fail(`Missing complete snapshot records: ${site}`);
    const liveRecord = records.find((record) => record.remote === "index.html");
    const liveBytes = await verifiedRecord(snapshotDir, site, liveRecord);
    const liveHtml = liveBytes.toString("utf8");
    const oldAssets = parseEntryAssets(liveHtml, `${site} refreshed live index.html`);
    const baselineChecks = [];
    for (const type of ["js", "css"]) {
      const remote = oldAssets[type].replace(/^\/+/, "");
      const record = records.find((candidate) => candidate.remote === remote);
      await verifiedRecord(snapshotDir, site, record);
      baselineChecks.push({ remote, expectedSha256: record.sha256 });
    }
    const sourceDir = site === "werkbijons"
      ? path.join(ROOT, "artifacts/werkbijons/dist/public")
      : path.join(ROOT, "artifacts", site, "dist-static");
    const sourceEntry = site === "werkbijons" ? "index.html" : "index.static.html";
    const builtHtml = await fs.readFile(path.join(sourceDir, sourceEntry), "utf8");
    const newAssets = parseEntryAssets(builtHtml, `${site} final built entry`);
    const siteDir = path.join(outputDir, site);
    const payloadDir = path.join(siteDir, "assets");
    await fs.mkdir(payloadDir, { recursive: true, mode: 0o700 });
    const entries = [];
    for (const type of ["js", "css"]) {
      const remote = newAssets[type].slice(1);
      if (!/^assets\/[\w.-]+\.(?:js|css)$/.test(remote) ||
          !new RegExp(`-${"[A-Za-z0-9_-]{7,}"}\\.${type}$`).test(path.posix.basename(remote))) {
        fail(`Built ${type.toUpperCase()} asset is not an explicit versioned bundle: ${site}/${remote}`);
      }
      const source = path.join(sourceDir, ...remote.split("/"));
      const bytes = await fs.readFile(source);
      const local = path.join(payloadDir, path.posix.basename(remote));
      await fs.writeFile(local, bytes, { flag: "wx", mode: 0o600 });
      entries.push({ local, remote, mode: "versioned" });
      for (const dependency of dependencyRemotes(bytes)) {
        const dependencyRecord = records.find((record) => record.remote === dependency);
        if (!dependencyRecord?.exists) {
          fail(`New bundle has an unreviewed dependency requiring a wider release: ${site}/${dependency}`);
        }
        const liveDependency = await verifiedRecord(snapshotDir, site, dependencyRecord);
        const buildDependency = await fs.readFile(path.join(sourceDir, ...dependency.split("/")));
        if (!liveDependency.equals(buildDependency)) {
          fail(`New bundle changes a non-JS/CSS dependency outside this release scope: ${site}/${dependency}`);
        }
      }
    }
    const changed = oldAssets.js !== newAssets.js || oldAssets.css !== newAssets.css;
    if (!changed) {
      for (const target of entries) {
        const record = records.find((item) => item.remote === target.remote);
        if (!record?.exists || !(await verifiedRecord(snapshotDir, site, record))
          .equals(await fs.readFile(target.local))) {
          fail(`Unchanged live filenames do not match built bundle bytes: ${site}/${target.remote}`);
        }
      }
      const entryLocal = path.join(siteDir, "index.html");
      await fs.writeFile(entryLocal, liveBytes, { flag: "wx", mode: 0o600 });
      entries.push({
        local: entryLocal, remote: "index.html", mode: "replace",
        expectedSha256: liveRecord.sha256, entry: true,
      });
      const protectedChecks = [];
      for (const remote of PROTECTED[site]) {
        const record = records.find((candidate) => candidate.remote === remote);
        await verifiedRecord(snapshotDir, site, record);
        protectedChecks.push({ remote, expectedSha256: record.sha256 });
      }
      const manifestPath = path.join(outputDir, `${site}.json`);
      await fs.writeFile(manifestPath, `${JSON.stringify({
        profile: "country-bundles-only",
        site,
        entryBaseline: {
          local: path.join(snapshotDir, site, "index.html"),
          expectedSha256: liveRecord.sha256,
        },
        baselineChecks,
        protectedChecks,
        entryScope: ["index.html"],
        files: entries,
      }, null, 2)}\n`, { flag: "wx", mode: 0o600 });
      results.push({
        site, status: "already-live-identical", manifestPath, entrySha256: liveRecord.sha256,
        assetReferences: newAssets,
        files: entries.map(({ remote, mode }) => ({ remote, mode })),
      });
      continue;
    }
    const updatedHtml = replaceEntryAssets(liveHtml, oldAssets, newAssets, `${site}/index.html`);
    const updatedBytes = Buffer.from(updatedHtml, "utf8");
    if (updatedBytes.equals(liveBytes)) fail(`Root entry was not changed: ${site}`);
    const entryLocal = path.join(siteDir, "index.html");
    await fs.writeFile(entryLocal, updatedBytes, { flag: "wx", mode: 0o600 });
    entries.push({
      local: entryLocal, remote: "index.html", mode: "replace",
      expectedSha256: liveRecord.sha256, entry: true,
    });
    const protectedChecks = [];
    for (const remote of PROTECTED[site]) {
      const record = records.find((candidate) => candidate.remote === remote);
      await verifiedRecord(snapshotDir, site, record);
      protectedChecks.push({ remote, expectedSha256: record.sha256 });
    }
    const manifestPath = path.join(outputDir, `${site}.json`);
    await fs.writeFile(manifestPath, `${JSON.stringify({
      profile: "country-bundles-only",
      site,
      entryBaseline: {
        local: path.join(snapshotDir, site, "index.html"),
        expectedSha256: liveRecord.sha256,
      },
      baselineChecks,
      protectedChecks,
      entryScope: ["index.html"],
      files: entries,
    }, null, 2)}\n`, { flag: "wx", mode: 0o600 });
    results.push({
      site, status: "prepared", manifestPath, entrySha256: liveRecord.sha256,
      files: entries.map(({ remote, mode }) => ({ remote, mode })),
    });
  }
  const resultPath = path.join(outputDir, "preparation.json");
  await fs.writeFile(resultPath, `${JSON.stringify({ version: 1, results }, null, 2)}\n`, {
    flag: "wx", mode: 0o600,
  });
  return results;
}

module.exports = { build, verifiedRecord, underTmp };
if (require.main === module) build(process.argv[2], process.argv[3]).then((results) => {
  for (const result of results) console.log(`${result.site}: ${result.status}${result.manifestPath ? ` ${result.manifestPath}` : ""}`);
}).catch((error) => {
  console.error(`Country bundle-only preparation failed: ${error.message}`);
  process.exitCode = 1;
});