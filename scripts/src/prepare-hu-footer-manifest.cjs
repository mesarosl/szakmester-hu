/* Stage only the built Hungarian JS/CSS pair and a byte-preserving root index replacement. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {
  ROOT: HU_ROOT, PROTECTED, entryReferences, linkedLocalScriptPaths, rewriteBundleReferences,
} = require("./hu-footer-targeted-release.cjs");
const { dependencyRemotes } = require("./country-release-baseline.cjs");

const PROJECT_ROOT = path.resolve(__dirname, "../..");
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };
function underTmp(target) {
  const relative = path.relative("/tmp", path.resolve(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function verifiedSnapshotFile(snapshotDir, record) {
  if (!record?.remote || !record.sha256 || !Number.isInteger(record.bytes)) {
    fail(`Malformed Hungarian snapshot record: ${record?.remote}`);
  }
  const local = path.join(snapshotDir, ...record.remote.split("/"));
  const bytes = await fs.readFile(local);
  if (bytes.length !== record.bytes || sha256(bytes) !== record.sha256) {
    fail(`Hungarian snapshot bytes fail SHA-256: ${record.remote}`);
  }
  return bytes;
}

async function prepare(snapshotDir, outputDir, projectRoot = PROJECT_ROOT) {
  if (!snapshotDir || !path.isAbsolute(snapshotDir) || !underTmp(snapshotDir) ||
      !outputDir || !path.isAbsolute(outputDir) || !underTmp(outputDir)) {
    fail("Absolute Hungarian snapshot and output directories under /tmp are required");
  }
  const baseline = JSON.parse(await fs.readFile(path.join(snapshotDir, "baseline.json"), "utf8"));
  if (baseline.version !== 1 || baseline.site !== "szakmester" || baseline.root !== HU_ROOT) {
    fail("A fresh version-1 Hungarian FTPS baseline is required");
  }
  const records = new Map();
  for (const record of baseline.files) {
    if (records.has(record.remote)) fail(`Duplicate Hungarian baseline record: ${record.remote}`);
    await verifiedSnapshotFile(snapshotDir, record);
    records.set(record.remote, record);
  }
  for (const remote of PROTECTED) {
    const record = records.get(remote);
    if (!record || !baseline.protectedChecks.some((item) =>
      item.remote === remote && item.expectedSha256 === record.sha256)) {
      fail(`Fresh Hungarian protected baseline is missing: ${remote}`);
    }
  }
  const liveRecord = records.get("index.html");
  const liveBytes = await verifiedSnapshotFile(snapshotDir, liveRecord);
  const liveHtml = liveBytes.toString("utf8");
  const oldRefs = entryReferences(liveHtml, "fresh Hungarian live index.html");
  const localScriptPaths = linkedLocalScriptPaths(liveHtml);
  if (localScriptPaths.length !== baseline.baselineChecks.length ||
      localScriptPaths.some((remote) => !baseline.baselineChecks.some((check) =>
        check.remote === remote && check.expectedSha256 === records.get(remote)?.sha256))) {
    fail("Fresh Hungarian linked JS/CSS SHA scope does not match the root entry");
  }
  for (const remote of localScriptPaths) {
    if (!records.has(remote)) fail(`Linked Hungarian script lacks a baseline record: ${remote}`);
  }

  const buildDir = path.join(projectRoot, "artifacts/szakmester/dist-static");
  const builtHtml = await fs.readFile(path.join(buildDir, "index.static.html"), "utf8");
  const newRefs = entryReferences(builtHtml, "Hungarian dist-static/index.static.html");
  await fs.mkdir(outputDir, { recursive: true, mode: 0o700 });
  await fs.chmod(outputDir, 0o700);
  const assetDir = path.join(outputDir, "assets");
  await fs.mkdir(assetDir, { recursive: true, mode: 0o700 });
  const files = [];
  for (const type of ["js", "css"]) {
    const remote = newRefs[type].slice(1);
    const expectedName = type === "js"
      ? /^assets\/index\.static-[A-Za-z0-9_-]{7,}\.js$/
      : /^assets\/index-[A-Za-z0-9_-]{7,}\.css$/;
    if (!expectedName.test(remote) || remote === oldRefs[type].slice(1)) {
      fail(`Hungarian ${type.toUpperCase()} target is not a new versioned asset: ${remote}`);
    }
    const bytes = await fs.readFile(path.join(buildDir, ...remote.split("/")));
    for (const dependency of dependencyRemotes(bytes)) {
      const record = records.get(dependency);
      if (!record) fail(`New Hungarian bundle dependency is absent from the live baseline: ${dependency}`);
      const liveDependency = await verifiedSnapshotFile(snapshotDir, record);
      const buildDependency = await fs.readFile(path.join(buildDir, ...dependency.split("/")));
      if (!liveDependency.equals(buildDependency)) {
        fail(`New Hungarian bundle requires an out-of-scope dependency update: ${dependency}`);
      }
    }
    const local = path.join(outputDir, ...remote.split("/"));
    await fs.writeFile(local, bytes, { flag: "wx", mode: 0o600 });
    files.push({ local, remote, mode: "versioned" });
  }
  const entryLocal = path.join(outputDir, "index.html");
  const entryBytes = Buffer.from(rewriteBundleReferences(liveHtml, newRefs, "index.html"));
  await fs.writeFile(entryLocal, entryBytes, { flag: "wx", mode: 0o600 });
  files.push({
    local: entryLocal,
    remote: "index.html",
    mode: "replace",
    expectedSha256: liveRecord.sha256,
    entry: true,
  });
  const manifest = {
    profile: "hu-footer-only",
    site: "szakmester",
    root: HU_ROOT,
    entryBaseline: {
      local: path.join(snapshotDir, "index.html"),
      expectedSha256: liveRecord.sha256,
    },
    baselineChecks: baseline.baselineChecks,
    protectedChecks: baseline.protectedChecks,
    files,
  };
  const manifestPath = path.join(outputDir, "manifest.json");
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, {
    flag: "wx",
    mode: 0o600,
  });
  return { manifestPath, targets: files.map((item) => item.remote) };
}

module.exports = { prepare, verifiedSnapshotFile, underTmp };
if (require.main === module) prepare(process.argv[2], process.argv[3]).then((result) => {
  console.log(`Prepared ${result.targets.join(", ")}: ${result.manifestPath}`);
}).catch((error) => {
  console.error(`Hungarian footer manifest preparation failed: ${error.message}`);
  process.exitCode = 1;
});