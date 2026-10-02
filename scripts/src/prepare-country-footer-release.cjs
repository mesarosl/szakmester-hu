/* Prepare, but never publish, the two root-site footer releases. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const ftp = require("../node_modules/basic-ftp");

const ROOT = path.resolve(__dirname, "../..");
const SITES = ["fachmeister", "mojmajstor"];
const ASSET_REFERENCE = /\b(?:src|href)\s*=\s*(["'])(\/assets\/[\w.-]+\.(?:js|css))\1/gi;
const REVIEWED_ASSET_PATTERNS = {
  fachmeister: {
    js: /^\/assets\/index\.static-[A-Za-z0-9_-]{7,}\.js$/,
    css: /^\/assets\/index-[A-Za-z0-9_-]{7,}\.css$/,
  },
  mojmajstor: {
    js: /^\/assets\/index\.static-[A-Za-z0-9_-]{7,}\.js$/,
    css: /^\/assets\/index-[A-Za-z0-9_-]{7,}\.css$/,
  },
};
const PREVIOUS_RELEASE_DIR = "/tmp/country-footer-release-0WZV00";
const PREVIOUS_RELEASE_MANIFESTS = {
  fachmeister: path.join(PREVIOUS_RELEASE_DIR, "fachmeister/manifest.json"),
  mojmajstor: "/tmp/country-footer-release-ev6HMr/mojmajstor/manifest.json",
};
const PREVIOUS_RELEASE_ASSETS = {
  fachmeister: ["assets/index.static-DWNAEGar.js", "assets/index-CjvNnG66.css"],
  mojmajstor: ["assets/index.static-DzikWSDY.js", "assets/index-Cz9Mt_sB.css"],
};

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

function parseAssetReferences(html, description) {
  const references = [];
  for (const match of html.matchAll(ASSET_REFERENCE)) {
    references.push(match[2].slice(1));
  }
  const unique = [...new Set(references)];
  if (unique.length !== references.length) {
    fail(`Duplicate JS/CSS reference in ${description}`);
  }
  return unique;
}

function oneReferencePerType(references, description) {
  const byType = { js: [], css: [] };
  for (const remote of references) {
    const type = path.posix.extname(remote).slice(1);
    if (!byType[type]) fail(`Unsupported asset reference in ${description}: ${remote}`);
    byType[type].push(remote);
  }
  for (const type of ["js", "css"]) {
    if (byType[type].length !== 1) {
      fail(`Expected exactly one ${type.toUpperCase()} asset reference in ${description}`);
    }
  }
  return { js: byType.js[0], css: byType.css[0] };
}

function readGitHeadAsset(site, remote) {
  const repoPath = `artifacts/${site}/dist-static/${remote}`;
  try {
    return execFileSync("git", ["show", `HEAD:${repoPath}`], {
      cwd: ROOT,
      encoding: "buffer",
      maxBuffer: 128 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    fail(`Baseline asset is not available in git HEAD: ${repoPath}`);
  }
}

function validateReviewedBaseline(baseline) {
  if (!baseline || typeof baseline !== "object" || Array.isArray(baseline)) {
    fail("Reviewed baseline must be a JSON object");
  }
  for (const site of SITES) {
    const assets = baseline[site]?.assets;
    if (!assets || typeof assets !== "object" || Array.isArray(assets)) {
      fail(`Reviewed baseline is missing ${site}.assets`);
    }
    const assetPaths = Object.keys(assets);
    const patterns = REVIEWED_ASSET_PATTERNS[site];
    const typeCounts = { js: 0, css: 0 };
    for (const assetPath of assetPaths) {
      const type = Object.keys(patterns).find((candidate) => patterns[candidate].test(assetPath));
      if (!type) {
        fail(`Reviewed baseline ${site}.assets contains an unsupported versioned asset path: ${assetPath}`);
      }
      typeCounts[type]++;
    }
    if (assetPaths.length !== 2 || typeCounts.js !== 1 || typeCounts.css !== 1) {
      fail(`Reviewed baseline ${site}.assets must contain exactly one versioned JS and one versioned CSS path`);
    }
    for (const assetPath of assetPaths) {
      if (!/^[a-f0-9]{64}$/.test(assets[assetPath] || "")) {
        fail(`Reviewed baseline has no valid SHA-256 for ${site}${assetPath}`);
      }
    }
  }
  return baseline;
}

async function loadPreviousStagedAssets(site) {
  const manifestPath = PREVIOUS_RELEASE_MANIFESTS[site];
  const siteDir = path.dirname(manifestPath);
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (manifest.site !== site || !Array.isArray(manifest.files)) {
    fail(`Invalid previous staged release manifest for ${site}`);
  }
  const expectedAssets = PREVIOUS_RELEASE_ASSETS[site];
  const allowedRemotes = [...expectedAssets, "index.html"];
  const stagedWebManifest = manifest.files.find((item) => item.remote === "site.webmanifest");
  if (stagedWebManifest) allowedRemotes.push("site.webmanifest");
  if (manifest.files.length !== allowedRemotes.length ||
      allowedRemotes.some((remote) => !manifest.files.some((item) => item.remote === remote))) {
    fail(`Previous staged manifest has an unexpected target scope for ${site}`);
  }

  const assets = {};
  for (const remote of expectedAssets) {
    const item = manifest.files.find((candidate) => candidate.remote === remote);
    const expectedLocal = path.join(siteDir, remote);
    if (item.mode !== "versioned" || path.resolve(item.local) !== expectedLocal) {
      fail(`Previous staged asset target does not match the immutable payload: ${site}/${remote}`);
    }
    assets[remote] = await fs.readFile(expectedLocal);
  }

  const entry = manifest.files.find((item) => item.remote === "index.html");
  const stagedIndexPath = path.join(siteDir, "index.html");
  if (entry.mode !== "replace" || entry.entry !== true ||
      !/^[a-f0-9]{64}$/.test(entry.expectedSha256 || "") ||
      path.resolve(entry.local) !== stagedIndexPath) {
    fail(`Previous staged entry target is not guarded for ${site}`);
  }
  const stagedIndex = await fs.readFile(stagedIndexPath, "utf8");
  const stagedRefs = parseAssetReferences(stagedIndex, `${site} previous staged index.html`);
  const stagedSet = new Set(expectedAssets.map((remote) => `/${remote}`));
  if (stagedRefs.length !== 2 || stagedRefs.some((remote) => !stagedSet.has(`/${remote}`))) {
    fail(`Previous staged index references do not match the staged asset pair for ${site}`);
  }

  if (stagedWebManifest) {
    if (site !== "mojmajstor") fail("Previous Fachmeister staging manifest contains an unexpected site.webmanifest");
    const expectedLocal = path.join(siteDir, "site.webmanifest");
    if (stagedWebManifest.mode !== "new" || path.resolve(stagedWebManifest.local) !== expectedLocal) {
      fail("Previous MojMajstor site.webmanifest staging target is unexpected");
    }
    await fs.access(expectedLocal);
  }
  return { assets, stagedSet };
}

async function refreshReviewedBaseline(outputPath) {
  if (!outputPath || !path.isAbsolute(outputPath) || !isUnderTmp(path.resolve(outputPath))) {
    fail("Refreshed reviewed baseline output must be an absolute path under /tmp");
  }

  const stagedBySite = {};
  for (const site of SITES) {
    stagedBySite[site] = await loadPreviousStagedAssets(site);
  }

  const outputDir = await fs.mkdtemp("/tmp/country-footer-baseline-check-");
  const client = new ftp.Client(30000);
  const reviewed = {};
  try {
    const environment = process.env;
    if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) {
      fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");
    }
    await client.access({
      host: environment.FTP_HOST,
      user: environment.FTP_USER,
      password: environment.FTP_PASSWORD,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });

    for (const site of SITES) {
      const root = `/${site}.eu/public_html`;
      const entries = await client.list(root);
      const indexEntry = entries.find((entry) => entry.name === "index.html");
      if (!indexEntry || indexEntry.isDirectory) fail(`Missing root index.html for ${site}.eu`);

      const localIndex = path.join(outputDir, `${site}-live-index.html`);
      await client.downloadTo(localIndex, `${root}/index.html`);
      const liveIndexBytes = await fs.readFile(localIndex);
      const liveRefs = parseAssetReferences(liveIndexBytes.toString("utf8"), `${site}.eu live index.html`);
      const liveSet = new Set(liveRefs.map((remote) => `/${remote}`));
      const stagedSet = stagedBySite[site].stagedSet;
      if (liveSet.size !== stagedSet.size || [...stagedSet].some((remote) => !liveSet.has(remote))) {
        fail(`Live root index asset filenames do not match the previous verified staging payload for ${site}.eu`);
      }

      const assets = {};
      for (const remote of PREVIOUS_RELEASE_ASSETS[site]) {
        const localStagedBytes = stagedBySite[site].assets[remote];
        const localRemotePath = path.join(outputDir, `${site}-${path.posix.basename(remote)}`);
        await client.downloadTo(localRemotePath, `${root}/${remote}`);
        const liveBytes = await fs.readFile(localRemotePath);
        if (!liveBytes.equals(localStagedBytes)) {
          fail(`Current live asset differs byte-for-byte from verified staged payload: ${site}.eu/${remote}`);
        }
        assets[`/${remote}`] = sha256(localStagedBytes);
        console.log(`Verified current live ${site}.eu/${remote}: ${assets[`/${remote}`]}`);
      }
      reviewed[site] = { assets };
      console.log(`Current ${site}.eu root index SHA-256: ${sha256(liveIndexBytes)}`);
    }

    validateReviewedBaseline(reviewed);
    await fs.writeFile(outputPath, `${JSON.stringify(reviewed, null, 2)}\n`, { flag: "wx" });
    console.log(`Saved reviewed asset digest mapping: ${outputPath}`);
  } finally {
    client.close();
  }
}

function isUnderTmp(target) {
  const relative = path.relative("/tmp", target);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function prepare(reviewedBaselinePath = process.argv[2], targetSites = SITES) {
  const environment = process.env;
  if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) {
    fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");
  }
  if (!Array.isArray(targetSites) || !targetSites.length ||
      targetSites.some((site) => !SITES.includes(site)) ||
      new Set(targetSites).size !== targetSites.length) {
    fail("Invalid release site scope");
  }
  let reviewedBaseline;
  if (reviewedBaselinePath) {
    if (!path.isAbsolute(reviewedBaselinePath)) {
      fail("Reviewed baseline path must be absolute");
    }
    reviewedBaseline = validateReviewedBaseline(
      JSON.parse(await fs.readFile(reviewedBaselinePath, "utf8")),
    );
  }

  const outputDir = await fs.mkdtemp("/tmp/country-footer-release-");
  if (!isUnderTmp(outputDir)) fail("Release preparation output must be under /tmp");
  const client = new ftp.Client(30000);

  try {
    await client.access({
      host: environment.FTP_HOST,
      user: environment.FTP_USER,
      password: environment.FTP_PASSWORD,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });

    const preparedSites = [];
    for (const site of targetSites) {
      const siteDir = path.join(outputDir, site);
      const baselineDir = path.join(siteDir, "baseline");
      const stagedAssetsDir = path.join(siteDir, "assets");
      await fs.mkdir(baselineDir, { recursive: true });
      await fs.mkdir(stagedAssetsDir, { recursive: true });

      // Public HTML and assets are rooted directly in public_html, not country subdirectories.
      const remoteRoot = `/${site}.eu/public_html`;
      const rootEntries = await client.list(remoteRoot);
      const liveIndexEntry = rootEntries.find((entry) => entry.name === "index.html");
      if (!liveIndexEntry || liveIndexEntry.isDirectory) {
        fail(`Missing root index.html for ${site}.eu`);
      }

      const liveIndexPath = path.join(baselineDir, "live-index.html");
      await client.downloadTo(liveIndexPath, `${remoteRoot}/index.html`);
      const liveIndexBytes = await fs.readFile(liveIndexPath);
      const liveIndex = liveIndexBytes.toString("utf8");
      if (!Buffer.from(liveIndex, "utf8").equals(liveIndexBytes)) {
        fail(`Live index.html is not valid UTF-8 for ${site}.eu`);
      }
      const liveRefs = parseAssetReferences(liveIndex, `${site}.eu live index.html`);
      const oldAssets = oneReferencePerType(liveRefs, `${site}.eu live index.html`);

      const newIndexPath = path.join(ROOT, "artifacts", site, "dist-static", "index.static.html");
      const newIndex = await fs.readFile(newIndexPath, "utf8");
      const newRefs = parseAssetReferences(newIndex, `${site} dist-static/index.static.html`);
      const newAssets = oneReferencePerType(newRefs, `${site} dist-static/index.static.html`);
      let changedAssetCount = 0;
      for (const type of ["js", "css"]) {
        if (newAssets[type] !== oldAssets[type]) changedAssetCount++;
        const filename = path.posix.basename(newAssets[type]);
        if (!/^.+-[A-Za-z0-9_-]{7,}\.(?:js|css)$/.test(filename)) {
          fail(`New ${type.toUpperCase()} asset is not hash-named: ${newAssets[type]}`);
        }
      }
      if (changedAssetCount === 0) {
        fail(`Both JS and CSS references are unchanged for ${site}.eu`);
      }

      let webManifestToAdd = null;
      if (site === "mojmajstor") {
        const localWebManifestPath = path.join(ROOT, "artifacts", site, "dist-static", "site.webmanifest");
        const webManifestBytes = await fs.readFile(localWebManifestPath);
        let webManifest;
        try {
          webManifest = JSON.parse(webManifestBytes.toString("utf8"));
        } catch {
          fail("MojMajstor dist-static/site.webmanifest is not valid JSON");
        }
        if (!Array.isArray(webManifest.icons) || webManifest.icons.length === 0) {
          fail("MojMajstor site.webmanifest must list its referenced icons");
        }
        const verifiedIconUrls = new Set();
        for (const icon of webManifest.icons) {
          if (typeof icon.src !== "string" || !/^\/[\w.-]+$/.test(icon.src) || icon.src.includes("..")) {
            fail(`Unsupported MojMajstor manifest icon URL: ${icon.src}`);
          }
          if (verifiedIconUrls.has(icon.src)) continue;
          verifiedIconUrls.add(icon.src);
          const iconName = icon.src.slice(1);
          const iconEntry = rootEntries.find((entry) => entry.name === iconName);
          if (!iconEntry || iconEntry.isDirectory) {
            fail(`Manifest icon is missing from the live MojMajstor root: ${icon.src}`);
          }
          const localIconPath = path.join(ROOT, "artifacts", site, "dist-static", iconName);
          const localIconBytes = await fs.readFile(localIconPath);
          const remoteIconPath = path.join(baselineDir, `live-${iconName}`);
          await client.downloadTo(remoteIconPath, `${remoteRoot}/${iconName}`);
          const remoteIconBytes = await fs.readFile(remoteIconPath);
          if (!remoteIconBytes.equals(localIconBytes)) {
            fail(`Live manifest icon differs from its local public asset: mojmajstor.eu${icon.src}`);
          }
        }

        const liveWebManifestEntry = rootEntries.find((entry) => entry.name === "site.webmanifest");
        if (liveWebManifestEntry?.isDirectory) {
          fail("Live MojMajstor site.webmanifest path is a directory");
        }
        if (liveWebManifestEntry) {
          const remoteManifestPath = path.join(baselineDir, "live-site.webmanifest");
          await client.downloadTo(remoteManifestPath, `${remoteRoot}/site.webmanifest`);
          const remoteManifestBytes = await fs.readFile(remoteManifestPath);
          if (!remoteManifestBytes.equals(webManifestBytes)) {
            fail("Live site.webmanifest differs; refusing overwrite without a matching replacement baseline");
          }
        } else {
          webManifestToAdd = webManifestBytes;
        }
      }

      // Verify every asset linked by the live root HTML against its tracked HEAD baseline.
      // No manifest is created until both sites pass these byte-for-byte checks.
      for (const remoteAsset of liveRefs) {
        const localBaseline = path.join(baselineDir, path.posix.basename(remoteAsset));
        await client.downloadTo(localBaseline, `${remoteRoot}/${remoteAsset}`);
        const remoteBytes = await fs.readFile(localBaseline);
        if (reviewedBaseline) {
          const rootedPath = `/${remoteAsset}`;
          const expectedSha256 = reviewedBaseline[site].assets[rootedPath];
          if (!expectedSha256) {
            fail(`Reviewed baseline is missing a signature for ${site}${rootedPath}`);
          }
          if (sha256(remoteBytes) !== expectedSha256) {
            fail(`Live baseline asset differs from reviewed SHA-256: ${site}.eu${rootedPath}`);
          }
        } else {
          const headBytes = readGitHeadAsset(site, remoteAsset);
          if (!remoteBytes.equals(headBytes)) {
            fail(`Live baseline asset differs from git HEAD: ${site}.eu/${remoteAsset}`);
          }
        }
      }

      preparedSites.push({
        site,
        siteDir,
        stagedAssetsDir,
        liveIndex,
        liveIndexBytes,
        liveIndexPath,
        oldAssets,
        newAssets,
        webManifestToAdd,
      });
    }

    for (const record of preparedSites) {
      const { site, siteDir, stagedAssetsDir, liveIndex, liveIndexBytes, oldAssets, newAssets, webManifestToAdd } = record;
      const replacementByOld = new Map([
        [oldAssets.js, newAssets.js],
        [oldAssets.css, newAssets.css],
      ]);
      const replacementCounts = new Map();
      const updatedIndex = liveIndex.replace(ASSET_REFERENCE, (whole, quote, absolutePath) => {
        const oldRemote = absolutePath.slice(1);
        if (!replacementByOld.has(oldRemote)) return whole;
        replacementCounts.set(oldRemote, (replacementCounts.get(oldRemote) || 0) + 1);
        return whole.replace(absolutePath, `/${replacementByOld.get(oldRemote)}`);
      });
      for (const oldRemote of replacementByOld.keys()) {
        if (replacementCounts.get(oldRemote) !== 1) {
          fail(`Could not uniquely replace ${oldRemote} in live ${site}.eu index.html`);
        }
      }
      const updatedIndexBytes = Buffer.from(updatedIndex, "utf8");
      if (updatedIndexBytes.equals(liveIndexBytes)) {
        fail(`Root index.html was not updated for ${site}.eu`);
      }

      const files = [];
      for (const type of ["js", "css"]) {
        const remoteAsset = newAssets[type];
        const sourceAsset = path.join(ROOT, "artifacts", site, "dist-static", remoteAsset);
        const stagedAsset = path.join(stagedAssetsDir, path.posix.basename(remoteAsset));
        const assetBytes = await fs.readFile(sourceAsset);
        await fs.writeFile(stagedAsset, assetBytes, { flag: "wx" });
        files.push({
          remote: remoteAsset,
          local: stagedAsset,
          mode: "versioned",
        });
      }

      if (webManifestToAdd) {
        const stagedWebManifest = path.join(siteDir, "site.webmanifest");
        await fs.writeFile(stagedWebManifest, webManifestToAdd, { flag: "wx" });
        files.push({
          remote: "site.webmanifest",
          local: stagedWebManifest,
          mode: "new",
        });
      }

      const replacementIndexPath = path.join(siteDir, "index.html");
      await fs.writeFile(replacementIndexPath, updatedIndexBytes, { flag: "wx" });
      files.push({
        remote: "index.html",
        local: replacementIndexPath,
        mode: "replace",
        expectedSha256: sha256(liveIndexBytes),
        entry: true,
      });

      const manifestPath = path.join(siteDir, "manifest.json");
      const manifest = { profile: "country-footer", site, files };
      await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });

      console.log(`${site}: prepared explicit release manifest ${manifestPath}`);
      console.log(`  index copy: ${replacementIndexPath}`);
      console.log(`  exact live index SHA-256 guard: ${sha256(liveIndexBytes)}`);
      console.log(`  publisher invocation (not run): node ${path.join(ROOT, "scripts/src/loopia-targeted-release.cjs")} ${manifestPath}`);
    }
    console.log(`Read-only FTPS preparation complete. Output: ${outputDir}`);
  } finally {
    client.close();
  }
}

async function runCli() {
  const args = process.argv.slice(2);
  if (args[0] === "--refresh-reviewed-baseline") {
    if (args.length !== 2) fail("Usage: prepare-country-footer-release.cjs --refresh-reviewed-baseline /tmp/output.json");
    return refreshReviewedBaseline(args[1]);
  }

  let baselinePath;
  let targetSites = SITES;
  let index = 0;
  if (args[index] && args[index] !== "--site") baselinePath = args[index++];
  if (args[index] === "--site") {
    if (!args[index + 1] || args[index + 2]) {
      fail("Usage: prepare-country-footer-release.cjs [reviewed-baseline.json] [--site fachmeister|mojmajstor]");
    }
    targetSites = [args[index + 1]];
    index += 2;
  }
  if (index !== args.length) {
    fail("Usage: prepare-country-footer-release.cjs [reviewed-baseline.json] [--site fachmeister|mojmajstor]");
  }
  return prepare(baselinePath, targetSites);
}

module.exports = { prepare, refreshReviewedBaseline };
if (require.main === module) {
  runCli().catch((error) => {
    console.error(`Country footer release preparation failed: ${error.message}`);
    process.exitCode = 1;
  });
}