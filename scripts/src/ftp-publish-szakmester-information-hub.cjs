/* Guarded one-file guide update plus a cache-version-only live index.html edit. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");

const ROOT = "/szakmester.hu/public_html";
const LIVE_JS_REMOTE = "js/information-hub-live-v1.js";
const LIVE_ENTRY_REMOTE = "index.html";
const SOURCE_JS = path.resolve(__dirname, "../../artifacts/szakmester/public/js/information-hub-live-v1.js");
const OLD_LIVE_JS_SHA256 = "23d9bde55a5b811023b180158164db573cbb621ebe00bef2ee6719995e1f546a";
const PREVIOUS_PUBLISHED_PLAN = "/tmp/szak-guide-release-LJhJin/manifest.json";
const PREVIOUS_LIVE_JS_SHA256 = "4621faae50edd8496eb998c7719fccc7dc03df93f6d003ad67722848fcea1334";
const PREVIOUS_CACHE_REFERENCE_OLD = "information-hub-live-v1.js?v=7";
const PREVIOUS_CACHE_REFERENCE_NEW = "information-hub-live-v1.js?v=8";
const CACHE_REFERENCE_OLD = "information-hub-live-v1.js?v=8";
const CACHE_REFERENCE_NEW = "information-hub-live-v1.js?v=9";

const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = (message) => { throw new Error(message); };

function countOccurrences(text, needle) {
  return text.split(needle).length - 1;
}

function decodeUtf8(bytes, description) {
  const text = bytes.toString("utf8");
  if (!Buffer.from(text, "utf8").equals(bytes)) fail(`${description} is not valid UTF-8`);
  return text;
}

function isUnderTmp(target) {
  const relative = path.relative("/tmp", target);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function writePrivate(file, bytes) {
  await fs.writeFile(file, bytes, { flag: "wx", mode: 0o600 });
  await fs.chmod(file, 0o600);
}

async function verifyPrivateFile(file, expectedSha256, description) {
  const stats = await fs.stat(file);
  if ((stats.mode & 0o077) !== 0) fail(`${description} is not private`);
  const bytes = await fs.readFile(file);
  if (digest(bytes) !== expectedSha256) fail(`${description} SHA-256 mismatch`);
  return bytes;
}

async function validatePriorPublishedPayload() {
  const manifestPath = PREVIOUS_PUBLISHED_PLAN;
  const directory = path.dirname(manifestPath);
  const manifestStats = await fs.stat(manifestPath);
  const directoryStats = await fs.stat(directory);
  if ((manifestStats.mode & 0o077) !== 0 || (directoryStats.mode & 0o077) !== 0) {
    fail("Previous Szak publication plan and payload directory must be private");
  }
  const previous = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (previous.version !== 1 || previous.site !== "szakmester" || previous.root !== ROOT ||
      previous.expectedLiveJsSha256 !== PREVIOUS_LIVE_JS_SHA256 ||
      previous.cacheReference?.from !== PREVIOUS_CACHE_REFERENCE_OLD ||
      previous.cacheReference?.to !== PREVIOUS_CACHE_REFERENCE_NEW ||
      !Array.isArray(previous.targets) || previous.targets.length !== 2) {
    fail("Previous Szak publication plan does not match the reviewed v7-to-v8 release");
  }
  const [js, entry] = previous.targets;
  if (js.remote !== LIVE_JS_REMOTE || js.mode !== "replace" ||
      js.expectedSha256 !== PREVIOUS_LIVE_JS_SHA256 ||
      path.resolve(js.local) !== path.join(directory, "new-js") ||
      js.sha256 !== OLD_LIVE_JS_SHA256 ||
      entry.remote !== LIVE_ENTRY_REMOTE || entry.mode !== "replace" || entry.entry !== true ||
      path.resolve(entry.local) !== path.join(directory, "new-index.html") ||
      entry.expectedSha256 !== previous.expectedLiveEntrySha256) {
    fail("Previous Szak plan has unexpected targets or staged versions");
  }

  const previousOldJs = await verifyPrivateFile(
    path.join(directory, "old-js.baseline"),
    PREVIOUS_LIVE_JS_SHA256,
    "Previous live JS backup",
  );
  const publishedJs = await verifyPrivateFile(js.local, OLD_LIVE_JS_SHA256, "Previously staged JS");
  if (!previousOldJs.length) fail("Previous live JS baseline is empty");

  const previousOldEntryPath = path.join(directory, "old-index.html.baseline");
  const previousOldEntry = await verifyPrivateFile(
    previousOldEntryPath,
    previous.expectedLiveEntrySha256,
    "Previous live index.html backup",
  );
  const publishedEntry = await verifyPrivateFile(entry.local, entry.sha256, "Previously staged index.html");
  const oldText = decodeUtf8(previousOldEntry, "Previous root index.html baseline");
  const newText = decodeUtf8(publishedEntry, "Previously staged root index.html");
  if (countOccurrences(oldText, PREVIOUS_CACHE_REFERENCE_OLD) !== 1 ||
      countOccurrences(newText, PREVIOUS_CACHE_REFERENCE_NEW) !== 1 ||
      countOccurrences(newText, PREVIOUS_CACHE_REFERENCE_OLD) !== 0 ||
      !Buffer.from(newText.replace(PREVIOUS_CACHE_REFERENCE_NEW, PREVIOUS_CACHE_REFERENCE_OLD), "utf8").equals(previousOldEntry)) {
    fail("Previous staged index.html is not the exact reversible v7-to-v8 payload");
  }
  return { publishedJs, publishedEntry, jsSha256: digest(publishedJs), entrySha256: digest(publishedEntry) };
}

async function validatePlan(manifestPath) {
  const absoluteManifest = path.resolve(manifestPath);
  if (!path.isAbsolute(manifestPath) || !isUnderTmp(absoluteManifest) ||
      path.basename(absoluteManifest) !== "manifest.json") {
    fail("Plan must be an absolute /tmp/.../manifest.json path");
  }
  const directory = path.dirname(absoluteManifest);
  const manifestStats = await fs.stat(absoluteManifest);
  const directoryStats = await fs.stat(directory);
  if ((manifestStats.mode & 0o077) !== 0 || (directoryStats.mode & 0o077) !== 0) {
    fail("Plan manifest and backup directory must be private");
  }
  const plan = JSON.parse(await fs.readFile(absoluteManifest, "utf8"));
  if (plan.version !== 1 || plan.site !== "szakmester" || plan.root !== ROOT ||
      plan.cacheReference?.from !== CACHE_REFERENCE_OLD ||
      plan.cacheReference?.to !== CACHE_REFERENCE_NEW ||
      plan.expectedLiveJsSha256 !== OLD_LIVE_JS_SHA256 ||
      !/^[a-f0-9]{64}$/.test(plan.expectedLiveEntrySha256 || "")) {
    fail("Plan does not match the reviewed Szakmester publication scope");
  }

  const expectedPaths = {
    oldJs: path.join(directory, "old-js.baseline"),
    oldEntry: path.join(directory, "old-index.html.baseline"),
    newJs: path.join(directory, "new-js"),
    newEntry: path.join(directory, "new-index.html"),
  };
  if (!plan.backups || path.resolve(plan.backups.js || "") !== expectedPaths.oldJs ||
      path.resolve(plan.backups.indexHtml || "") !== expectedPaths.oldEntry ||
      !Array.isArray(plan.targets) || plan.targets.length !== 2) {
    fail("Plan has unexpected local backup or target paths");
  }

  const [jsTarget, entryTarget] = plan.targets;
  if (jsTarget.remote !== LIVE_JS_REMOTE || jsTarget.local !== expectedPaths.newJs ||
      jsTarget.expectedSha256 !== OLD_LIVE_JS_SHA256 || jsTarget.mode !== "replace" ||
      entryTarget.remote !== LIVE_ENTRY_REMOTE || entryTarget.local !== expectedPaths.newEntry ||
      entryTarget.expectedSha256 !== plan.expectedLiveEntrySha256 || entryTarget.mode !== "replace" ||
      entryTarget.entry !== true) {
    fail("Plan target list is outside the exact two-file publication scope");
  }
  if (!/^[a-f0-9]{64}$/.test(jsTarget.sha256 || "") ||
      !/^[a-f0-9]{64}$/.test(entryTarget.sha256 || "")) {
    fail("Plan target is missing a valid SHA-256");
  }

  const oldJs = await verifyPrivateFile(expectedPaths.oldJs, OLD_LIVE_JS_SHA256, "Live JS backup");
  const oldEntry = await verifyPrivateFile(expectedPaths.oldEntry, plan.expectedLiveEntrySha256, "Live HTML backup");
  const newJs = await verifyPrivateFile(expectedPaths.newJs, jsTarget.sha256, "Prepared JS");
  const newEntry = await verifyPrivateFile(expectedPaths.newEntry, entryTarget.sha256, "Prepared HTML");
  if (digest(newJs) === OLD_LIVE_JS_SHA256) fail("Prepared JS is identical to the reviewed old live file");

  const oldEntryText = decodeUtf8(oldEntry, "Live root index.html backup");
  const newEntryText = decodeUtf8(newEntry, "Prepared root index.html");
  if (countOccurrences(oldEntryText, CACHE_REFERENCE_OLD) !== 1 ||
      countOccurrences(newEntryText, CACHE_REFERENCE_NEW) !== 1 ||
      countOccurrences(newEntryText, CACHE_REFERENCE_OLD) !== 0 ||
      !Buffer.from(newEntryText.replace(CACHE_REFERENCE_NEW, CACHE_REFERENCE_OLD), "utf8").equals(oldEntry)) {
    fail("Prepared index.html is not a reversible, single cache-version-only edit");
  }
  return { absoluteManifest, directory, plan, oldJs, oldEntry, newJs, newEntry };
}

async function prepare() {
  const environment = process.env;
  if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) {
    fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");
  }
  const priorPayload = await validatePriorPublishedPayload();

  const directory = await fs.mkdtemp("/tmp/szak-guide-release-");
  await fs.chmod(directory, 0o700);
  const paths = {
    oldJs: path.join(directory, "old-js.baseline"),
    oldEntry: path.join(directory, "old-index.html.baseline"),
    newJs: path.join(directory, "new-js"),
    newEntry: path.join(directory, "new-index.html"),
  };
  const client = new ftp.Client(30000);
  try {
    await client.access({
      host: environment.FTP_HOST,
      user: environment.FTP_USER,
      password: environment.FTP_PASSWORD,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });
    await client.downloadTo(paths.oldJs, `${ROOT}/${LIVE_JS_REMOTE}`);
    await client.downloadTo(paths.oldEntry, `${ROOT}/${LIVE_ENTRY_REMOTE}`);
    await fs.chmod(paths.oldJs, 0o600);
    await fs.chmod(paths.oldEntry, 0o600);
    const oldJs = await fs.readFile(paths.oldJs);
    const oldEntry = await fs.readFile(paths.oldEntry);
    if (!oldJs.equals(priorPayload.publishedJs)) {
      fail("Live information-hub JS differs from the previous verified staged payload; no plan created");
    }
    if (!oldEntry.equals(priorPayload.publishedEntry)) {
      fail("Live root index.html differs from the previous verified staged payload; no plan created");
    }

    const sourceJs = await fs.readFile(SOURCE_JS);
    if (digest(sourceJs) === OLD_LIVE_JS_SHA256) fail("Local information-hub JS has no reviewed fix delta");
    const liveEntryText = decodeUtf8(oldEntry, "Fresh live root index.html");
    if (countOccurrences(liveEntryText, CACHE_REFERENCE_OLD) !== 1 ||
        countOccurrences(liveEntryText, CACHE_REFERENCE_NEW) !== 0) {
      fail("Fresh live root index.html must contain exactly one v=8 reference and no v=9 reference");
    }
    const updatedEntry = Buffer.from(
      liveEntryText.replace(CACHE_REFERENCE_OLD, CACHE_REFERENCE_NEW),
      "utf8",
    );
    const updatedEntryText = decodeUtf8(updatedEntry, "Prepared live root index.html");
    if (countOccurrences(updatedEntryText, CACHE_REFERENCE_NEW) !== 1 ||
        countOccurrences(updatedEntryText, CACHE_REFERENCE_OLD) !== 0 ||
        !Buffer.from(updatedEntryText.replace(CACHE_REFERENCE_NEW, CACHE_REFERENCE_OLD), "utf8").equals(oldEntry)) {
      fail("Root index.html update is not a reversible single cache-version change");
    }

    await writePrivate(paths.newJs, sourceJs);
    await writePrivate(paths.newEntry, updatedEntry);
    const plan = {
      version: 1,
      site: "szakmester",
      root: ROOT,
      expectedLiveJsSha256: OLD_LIVE_JS_SHA256,
      expectedLiveEntrySha256: digest(oldEntry),
      cacheReference: { from: CACHE_REFERENCE_OLD, to: CACHE_REFERENCE_NEW },
      backups: { js: paths.oldJs, indexHtml: paths.oldEntry },
      targets: [
        {
          remote: LIVE_JS_REMOTE,
          local: paths.newJs,
          mode: "replace",
          expectedSha256: OLD_LIVE_JS_SHA256,
          sha256: digest(sourceJs),
        },
        {
          remote: LIVE_ENTRY_REMOTE,
          local: paths.newEntry,
          mode: "replace",
          expectedSha256: digest(oldEntry),
          sha256: digest(updatedEntry),
          entry: true,
        },
      ],
    };
    const manifestPath = path.join(directory, "manifest.json");
    await writePrivate(manifestPath, Buffer.from(`${JSON.stringify(plan, null, 2)}\n`, "utf8"));
    await validatePlan(manifestPath);
    console.log(`Prepared and locally validated read-only Szak guide plan: ${manifestPath}`);
    console.log(`  JS: ${LIVE_JS_REMOTE}; expected live SHA-256 ${OLD_LIVE_JS_SHA256}; prepared SHA-256 ${digest(sourceJs)}`);
    console.log(`  HTML: ${LIVE_ENTRY_REMOTE}; fresh live SHA-256 guard ${digest(oldEntry)}; one reversible v=8 -> v=9 change`);
    console.log("  Targets are limited to the guide JS and root index.html; no publication performed.");
  } finally {
    client.close();
  }
}

async function download(client, remote, localPath) {
  await client.downloadTo(localPath, remote);
  return fs.readFile(localPath);
}

async function uploadAndVerify(client, localPath, bytes, remote) {
  await client.uploadFrom(localPath, remote);
  const checkPath = path.join(path.dirname(localPath), `readback-${path.basename(remote).replace(/[^\w.-]/g, "_")}`);
  const readback = await download(client, remote, checkPath);
  if (digest(readback) !== digest(bytes)) fail(`Readback mismatch: ${remote}`);
}

async function publish(manifestPath) {
  const validated = await validatePlan(manifestPath);
  const { directory, plan, oldJs, oldEntry, newJs, newEntry } = validated;
  const environment = process.env;
  if (!environment.FTP_HOST || !environment.FTP_USER || !environment.FTP_PASSWORD) {
    fail("FTP configuration is unavailable (FTP_HOST, FTP_USER, FTP_PASSWORD required)");
  }

  const client = new ftp.Client(30000);
  const staged = [];
  const changed = [];
  const targets = [
    { remote: LIVE_JS_REMOTE, local: plan.targets[0].local, before: oldJs, next: newJs, expected: OLD_LIVE_JS_SHA256 },
    { remote: LIVE_ENTRY_REMOTE, local: plan.targets[1].local, before: oldEntry, next: newEntry, expected: plan.expectedLiveEntrySha256 },
  ];
  try {
    await client.access({
      host: environment.FTP_HOST,
      user: environment.FTP_USER,
      password: environment.FTP_PASSWORD,
      secure: true,
      secureOptions: { rejectUnauthorized: true },
    });

    // Freshly confirm both live baselines before staging any target.
    for (const target of targets) {
      const currentPath = path.join(directory, `publish-current-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
      const current = await download(client, `${ROOT}/${target.remote}`, currentPath);
      if (digest(current) !== target.expected) fail(`Live baseline changed: ${target.remote}`);
    }

    for (const target of targets) {
      const remote = `${ROOT}/${target.remote}`;
      const directoryRemote = path.posix.dirname(remote);
      const stage = `${directoryRemote}/.guide-release-${crypto.randomBytes(12).toString("hex")}-${path.posix.basename(remote)}`;
      staged.push(stage);
      await client.uploadFrom(target.local, stage);

      const stagedPath = path.join(directory, `staged-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
      const stagedBytes = await download(client, stage, stagedPath);
      if (digest(stagedBytes) !== digest(target.next)) fail(`Staged readback mismatch: ${target.remote}`);

      const currentPath = path.join(directory, `precommit-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
      const current = await download(client, remote, currentPath);
      if (digest(current) !== target.expected) fail(`Target changed during staging: ${target.remote}`);

      changed.push(target);
      await client.rename(stage, remote);
      const publishedPath = path.join(directory, `published-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
      const published = await download(client, remote, publishedPath);
      if (digest(published) !== digest(target.next)) fail(`Published readback mismatch: ${target.remote}`);
      console.log(`Published and readback-verified ${target.remote}`);
    }
    console.log(`Szak guide publication complete; private baselines retained in ${directory}`);
  } catch (error) {
    for (const target of changed.reverse()) {
      try {
        const remote = `${ROOT}/${target.remote}`;
        const currentPath = path.join(directory, `rollback-check-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
        const current = await download(client, remote, currentPath);
        if (digest(current) === digest(target.before)) continue;
        if (digest(current) !== digest(target.next)) fail("Rollback target changed externally");

        const restorePath = path.join(directory, `restore-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
        await writePrivate(restorePath, target.before);
        const restoreStage = `${path.posix.dirname(remote)}/.guide-restore-${crypto.randomBytes(12).toString("hex")}-${path.posix.basename(remote)}`;
        staged.push(restoreStage);
        await client.uploadFrom(restorePath, restoreStage);
        const restoreCheckPath = path.join(directory, `restore-check-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
        const stagedRestore = await download(client, restoreStage, restoreCheckPath);
        if (digest(stagedRestore) !== digest(target.before)) fail("Restore staging mismatch");
        await client.rename(restoreStage, remote);
        const restoredPath = path.join(directory, `restored-${path.basename(target.remote).replace(/[^\w.-]/g, "_")}`);
        const restored = await download(client, remote, restoredPath);
        if (digest(restored) !== digest(target.before)) fail("Restored target readback mismatch");
        console.error(`Restored ${target.remote}`);
      } catch {
        console.error(`RESTORATION REQUIRED: ${target.remote}; private baseline is in ${directory}`);
      }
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
  if (command === "--validate-prior" && !manifestPath) {
    const prior = await validatePriorPublishedPayload();
    console.log(`Verified prior staged/published JS payload: ${prior.jsSha256}`);
    console.log(`Verified prior staged/published root index.html payload: ${prior.entrySha256}`);
    return;
  }
  if (command === "--prepare" && !manifestPath) return prepare();
  if (command === "--validate-only" && manifestPath) {
    const { plan } = await validatePlan(manifestPath);
    console.log(`Validated read-only Szak guide plan: ${manifestPath}`);
    console.log(`  expected live JS SHA-256: ${plan.expectedLiveJsSha256}`);
    console.log(`  expected live root index.html SHA-256: ${plan.expectedLiveEntrySha256}`);
    return;
  }
  if (command === "--publish" && manifestPath) return publish(manifestPath);
  fail("Usage: ftp-publish-szakmester-information-hub.cjs --validate-prior | --prepare | --validate-only /tmp/.../manifest.json | --publish /tmp/.../manifest.json");
}

module.exports = { prepare, publish, validatePlan, validatePriorPublishedPayload };
if (require.main === module) {
  runCli().catch((error) => {
    console.error(`Szak guide release failed: ${error.message}`);
    process.exitCode = 1;
  });
}