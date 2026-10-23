"use strict";
// HU-only, guarded release from the actual live source. Never deploys a local build.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect: baseConnect, read, sha } = require("../daily-tips/remote.cjs");
const { enterPassiveModeIPv4 } = require("../node_modules/basic-ftp");
const { ROOT, OUT, eligible } = require("./live-source-inventory.cjs");
const { repairPhp, repairHtml, repairHtaccess, OLD_PAUSE_NOTICE, CURRENT_REGISTRATION_NOTICE } = require("./live-entry-repair.cjs");
const WORK = `${OUT}/release`;
const reportDir = "generated-artifacts/hu-live-source-repair";
const changed = ["index.php", "index.html", ".htaccess"];
async function connect() {
  const c = await baseConnect();
  if (process.argv.includes("--pasv")) c.prepareTransfer = enterPassiveModeIPv4;
  return c;
}
const json = async p => JSON.parse(await fs.readFile(p, "utf8"));
const save = async (p, bytes) => {
  await fs.mkdir(path.dirname(p), { recursive: true, mode: 0o700 });
  await fs.writeFile(p, bytes, { mode: 0o600 });
};
async function upload(c, file, bytes) {
  await c.uploadFrom(Readable.from(bytes), file);
  const actual = await freshRead(file);
  if (!actual || sha(actual) !== sha(bytes)) throw new Error("Upload readback mismatch");
}
async function freshRead(file) {
  const reader = await connect();
  try { return await read(reader, file); } finally { reader.close(); }
}
async function prepare() {
  const audit = await json(`${OUT}/reference-report.json`);
  if (audit.dynamicWarnings.length || audit.deletionPerformed) throw new Error("Unreviewed inventory");
  const discovered = audit.unreferencedCandidates;
  if (discovered.length !== 182 || discovered.some(e => !eligible(e.file))) throw new Error("Candidate list changed");
  const retain = process.argv.filter(a => a.startsWith("--retain-unreadable=")).map(a => a.slice("--retain-unreadable=".length));
  if (retain.some(file => !discovered.some(e => e.file === file) || !/^(assets|js)\//.test(file))) {
    throw new Error("Unreviewed retention request");
  }
  const targets = discovered.filter(e => !retain.includes(e.file));
  const retired = targets.filter(e => !e.file.includes("/")).map(e => e.file);
  const originals = {};
  for (const file of changed) {
    originals[file] = await fs.readFile(`${OUT}/source/${file}`);
    await save(`${WORK}/backup/${file}`, originals[file]);
  }
  const replacements = {
    "index.php": repairPhp(originals["index.php"].toString()),
    "index.html": repairHtml(originals["index.html"].toString()),
    ".htaccess": repairHtaccess(originals[".htaccess"].toString(), retired),
  };
  const manifest = {
    scope: "szakmester.hu only", createdAt: new Date().toISOString(),
    entries: changed.map(file => ({ file, before: sha(originals[file]), after: sha(Buffer.from(replacements[file])) })),
    removed: [], retained: audit.retained.map(e => e.file),
    deferred: retain.map(file => ({ file, reason: "FTPS backup transfer could not be verified; do not delete" })),
    protected: ["all user/admin data", "all databases", "all images", "sister websites", "all referenced live code"],
  };
  for (const file of changed) await save(`${WORK}/next/${file}`, replacements[file]);
  execFileSync("php", ["-l", `${WORK}/next/index.php`], { stdio: ["ignore", "ignore", "pipe"] });
  // The only live HTML changes must be removal of the two invalid measurement tags.
  const scriptNames = html => [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)/gi)]
    .map(m => m[1]).filter(s => !s.includes("G-XXXXXXXXXX"));
  if (JSON.stringify(scriptNames(originals["index.html"].toString())) !== JSON.stringify(scriptNames(replacements["index.html"]))) {
    throw new Error("Active script list changed");
  }
  let cursor = 0;
  async function worker() {
    let c = await connect(), n = 0;
    try {
      while (cursor < targets.length) {
        const target = targets[cursor++];
        let cached;
        try { cached = await fs.readFile(`${WORK}/backup/${target.file}`); } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
        // Completed local backups can be reused after a transfer interruption.
        // Their SHA is checked against the live file again before any deletion.
        if (cached?.length === target.bytes) {
          manifest.removed.push({ ...target, sha256: sha(cached) });
          continue;
        }
        if (++n % 30 === 0) { c.close(); c = await connect(); }
        const b = await read(c, `${ROOT}/${target.file}`);
        if (!b || b.length !== target.bytes) throw new Error("Candidate changed during preparation");
        await save(`${WORK}/backup/${target.file}`, b);
        manifest.removed.push({ ...target, sha256: sha(b) });
      }
    } finally { c.close(); }
  }
  await Promise.all([worker(), worker(), worker()]);
  manifest.removed.sort((a, b) => a.file.localeCompare(b.file));
  await save(`${WORK}/backup/cleanup-manifest.json`, JSON.stringify(manifest, null, 2));
  execFileSync("tar", ["-czf", `${WORK}/backup.tar.gz`, "-C", `${WORK}/backup`, "."]);
  manifest.archiveSha256 = sha(await fs.readFile(`${WORK}/backup.tar.gz`));
  await save(`${WORK}/manifest.json`, JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify({ prepared: true, removedFiles: manifest.removed.length,
    removedBytes: manifest.removed.reduce((n, e) => n + e.bytes, 0),
    archiveBytes: (await fs.stat(`${WORK}/backup.tar.gz`)).size, deferred: manifest.deferred, remoteWrites: false }));
}
async function apply() {
  const manifest = await json(`${WORK}/manifest.json`);
  const archive = await fs.readFile(`${WORK}/backup.tar.gz`);
  if (sha(archive) !== manifest.archiveSha256) throw new Error("Archive changed");
  let c = await connect();
  const state = { scope: manifest.scope, at: new Date().toISOString(), backupVerified: false, changed: [], removed: [], deferred: manifest.deferred, complete: false };
  const record = async () => save(`${reportDir}/release.json`, JSON.stringify(state, null, 2));
  try {
    state.phase = "verify-live-entries";
    await record();
    // Fail rather than overwriting a parallel live change.
    for (const entry of manifest.entries) {
      const b = await read(c, `${ROOT}/${entry.file}`);
      if (!b || sha(b) !== entry.before) throw new Error("Live entry changed since audit");
    }
    // Re-list every source folder, checking source additions, deletions and sizes.
    // Mutable/private directories were excluded by the inventory from the start.
    const audit = await json(`${OUT}/reference-report.json`);
    const grouped = new Map();
    for (const entry of audit.sourceFiles) {
      const folder = path.posix.dirname(entry.file);
      if (!grouped.has(folder)) grouped.set(folder, []);
      grouped.get(folder).push(entry);
    }
    let checked = 0;
    console.log("Verifying source folders:", grouped.size);
    for (const [folder, entries] of grouped) {
      state.phase = "verify-source-folder:" + folder;
      await record();
      const rows = await c.list(`${ROOT}${folder === "." ? "" : "/" + folder}`);
      for (const entry of entries) {
        const remote = rows.find(e => e.name === path.posix.basename(entry.file));
        if (!remote?.isFile || remote.size !== entry.bytes) throw new Error("Live dependency changed");
      }
      if (++checked % 20 === 0) {
        console.log("Verified source folders:", checked);
        c.close();
        c = await connect();
      }
    }
    // Private backup is outside public_html: no new downloadable backup endpoint.
    const run = manifest.createdAt.replace(/[^0-9]/g, "").slice(0, 14);
    const backupDir = `/szakmester.hu/private-data/maintenance-backups/hu-source-${run}`;
    await c.ensureDir(backupDir);
    // Keep transfers bounded: this hosting connection can stall on a large
    // archive readback even when small PASV transfers succeed.
    const parts = [];
    const partSize = 1024 * 1024;
    for (let offset = 0; offset < archive.length; offset += partSize) {
      const bytes = archive.subarray(offset, Math.min(offset + partSize, archive.length));
      const name = `source-backup.part-${String(parts.length).padStart(3, "0")}`;
      state.phase = "backup-part:" + parts.length;
      await record();
      const existing = await freshRead(`${backupDir}/${name}`);
      if (!existing || sha(existing) !== sha(bytes)) await upload(c, `${backupDir}/${name}`, bytes);
      parts.push({ file: name, bytes: bytes.length, sha256: sha(bytes) });
      if (parts.length % 5 === 0) console.log("Verified private backup parts:", parts.length);
    }
    const restoreManifest = Buffer.from(JSON.stringify({
      format: "ordered-tar-gzip-parts", archiveBytes: archive.length,
      archiveSha256: manifest.archiveSha256, parts,
      restore: "Concatenate parts in the listed order, verify archiveSha256, then extract the tar.gz.",
    }, null, 2));
    await upload(c, `${backupDir}/restore-manifest.json`, restoreManifest);
    // Remove only this release's failed, unverified monolithic upload.
    try { await c.remove(`${backupDir}/source-backup.tar.gz`); } catch (e) {
      if (e.code !== 550) throw e;
    }
    state.backupVerified = true;
    state.backupDirectory = backupDir;
    state.archiveSha256 = manifest.archiveSha256;
    await record();
    c.close();
    c = await connect();
    // Rewrite compatibility is installed before removing the old entry files.
    for (const file of [".htaccess", "index.php", "index.html"]) {
      state.phase = "publish:" + file;
      const entry = manifest.entries.find(e => e.file === file);
      const current = await freshRead(`${ROOT}/${file}`);
      if (!current || sha(current) !== entry.before) throw new Error("Concurrent entry change");
      const next = await fs.readFile(`${WORK}/next/${file}`);
      const stage = `${ROOT}/.${file.replace(/^\./, "")}.hu-source-stage`;
      await upload(c, stage, next);
      await c.rename(stage, `${ROOT}/${file}`);
      if (sha(await freshRead(`${ROOT}/${file}`)) !== entry.after) throw new Error("Published entry mismatch");
      state.changed.push({ file, sha256: entry.after });
      await record();
    }
    let removedBytes = 0;
    c.close();
    c = await connect();
    let pruneCount = 0;
    for (const target of manifest.removed) {
      if (pruneCount++ && pruneCount % 15 === 0) {
        c.close();
        c = await connect();
      }
      state.phase = "prune:" + target.file;
      const current = await read(c, `${ROOT}/${target.file}`);
      if (!current || sha(current) !== target.sha256) throw new Error("Candidate changed before deletion");
      await c.remove(`${ROOT}/${target.file}`);
      if (await read(c, `${ROOT}/${target.file}`)) throw new Error("Deletion did not persist");
      removedBytes += target.bytes;
      state.removed.push({ file: target.file, bytes: target.bytes });
      await record();
    }
    // Retained entry dependencies must still exist after pruning.
    c.close();
    c = await connect();
    for (const file of manifest.retained) if (!(await read(c, `${ROOT}/${file}`))) throw new Error("Retained dependency missing");
    state.complete = true;
    state.phase = "ftps-verified";
    state.removedBytes = removedBytes;
    await record();
    console.log(JSON.stringify({ complete: true, backupVerified: true, changed: state.changed.map(e => e.file),
      removed: state.removed.length, removedBytes }));
  } catch (e) {
    state.error = e.code || e.message;
    await record();
    throw e;
  } finally { c.close(); }
}
async function bounded(items, concurrency, action) {
  let cursor = 0, failure;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (!failure && cursor < items.length) {
      const item = items[cursor++];
      try { await action(item); } catch (e) { failure ||= e; }
    }
  }));
  if (failure) throw failure;
}
async function resumePrune() {
  const state = await json(`${reportDir}/release.json`);
  const manifest = await json(`${WORK}/manifest.json`);
  if (state.complete) return;
  if (!state.backupVerified || state.changed.length !== 3 || state.archiveSha256 !== manifest.archiveSha256) {
    throw new Error("No verified installed release to resume");
  }
  let journal = Promise.resolve();
  const saveState = () => {
    journal = journal.then(async () => {
      await save(`${reportDir}/release.next.json`, JSON.stringify(state, null, 2));
      await fs.rename(`${reportDir}/release.next.json`, `${reportDir}/release.json`);
    });
    return journal;
  };
  for (const entry of state.changed) {
    const bytes = await freshRead(`${ROOT}/${entry.file}`);
    if (!bytes || sha(bytes) !== entry.sha256) throw new Error("Installed entry changed; do not resume");
  }
  const restoreBytes = await freshRead(`${state.backupDirectory}/restore-manifest.json`);
  const restore = restoreBytes && JSON.parse(restoreBytes.toString());
  if (restore?.archiveSha256 !== manifest.archiveSha256) throw new Error("Private restore manifest changed");
  const removed = new Set(state.removed.map(e => e.file));
  if (removed.size !== state.removed.length || [...removed].some(file => !manifest.removed.some(e => e.file === file))) {
    throw new Error("Unexpected deletion journal");
  }
  try {
    delete state.error;
    await bounded(manifest.removed.filter(e => !removed.has(e.file)), 3, async target => {
      state.phase = "resume-prune:" + target.file;
      await saveState();
      // Independent one-transfer connections, bounded to three concurrently.
      const c = await connect();
      try {
        const bytes = await read(c, `${ROOT}/${target.file}`);
        if (bytes) {
          if (sha(bytes) !== target.sha256) throw new Error("Pending candidate changed");
          await c.remove(`${ROOT}/${target.file}`);
          if (await read(c, `${ROOT}/${target.file}`)) throw new Error("Deletion did not persist");
        } else {
          const rows = await c.list(`${ROOT}/${path.posix.dirname(target.file)}`);
          if (rows.some(e => e.name === path.posix.basename(target.file))) throw new Error("Candidate exists but is unreadable");
          (state.reconciledAbsent ||= []).push(target.file);
        }
        state.removed.push({ file: target.file, bytes: target.bytes });
        await saveState();
        if (state.removed.length % 10 === 0) console.log("Resumed deletions verified:", state.removed.length);
      } catch (e) {
        e.cleanupFile = target.file;
        throw e;
      } finally {
        c.close();
      }
    });
    const audit = await json(`${OUT}/reference-report.json`);
    await bounded(manifest.retained, 3, async file => {
      const expected = audit.sourceFiles.find(e => e.file === file);
      const bytes = await freshRead(`${ROOT}/${file}`);
      if (!bytes || !expected || sha(bytes) !== expected.sha256) throw new Error("Retained dependency changed");
    });
    state.complete = true;
    state.phase = "ftps-verified";
    state.removedBytes = state.removed.reduce((n, e) => n + e.bytes, 0);
    delete state.error;
    await saveState();
    console.log(JSON.stringify({ complete: true, removed: state.removed.length, removedBytes: state.removedBytes,
      retainedDependenciesHashVerified: manifest.retained.length }));
  } catch (e) {
    state.error = e.code || e.message;
    state.errorFile = e.cleanupFile || null;
    await saveState();
    throw e;
  }
}
async function retainContact() {
  const state = await json(`${reportDir}/release.json`);
  if (!state.complete || !state.backupVerified) throw new Error("Finish the guarded release first");
  const entry = state.changed.find(e => e.file === "index.php");
  const original = await fs.readFile(`${OUT}/source/index.php`, "utf8");
  const next = Buffer.from(repairPhp(original));
  const current = await freshRead(`${ROOT}/index.php`);
  if (!current || sha(current) !== entry.sha256) throw new Error("Live dispatcher changed");
  if (sha(current) === sha(next)) return;
  const phone = "<p>Telefon: +36 30 654 7123</p>";
  if (next.toString().replace(phone, "") !== current.toString().replace(OLD_PAUSE_NOTICE, CURRENT_REGISTRATION_NOTICE)) {
    throw new Error("Unrelated dispatcher difference");
  }
  execFileSync("php", ["-l"], { input: next, stdio: ["pipe", "ignore", "pipe"] });
  const c = await connect();
  try {
    await upload(c, `${state.backupDirectory}/index.before-contact-preservation.php`, current);
    const stage = `${ROOT}/.index.php.contact-stage`;
    await upload(c, stage, next);
    await c.rename(stage, `${ROOT}/index.php`);
    if (sha(await freshRead(`${ROOT}/index.php`)) !== sha(next)) throw new Error("Final dispatcher verification failed");
    entry.sha256 = sha(next);
    state.finalizations = ["retained existing telephone in the operational error fallback",
      "matched the no-script registration notice to the existing public information strip"];
    await save(`${reportDir}/release.json`, JSON.stringify(state, null, 2));
    console.log("Existing fallback contact and current registration notice verified.");
  } finally { c.close(); }
}
const mode = process.argv[2];
(mode === "prepare" ? prepare() : mode === "apply" ? apply() : mode === "resume-prune" ? resumePrune() : mode === "retain-contact" ? retainContact() : Promise.reject(new Error("Use prepare, apply, resume-prune or retain-contact")))
  .catch(e => { console.error("Source cleanup stopped:", e.code || e.message); process.exitCode = 1; });
