"use strict";
const fs = require("node:fs/promises"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const { Readable, Writable } = require("node:stream");
const { randomBytes } = require("node:crypto");
const { connect, sha } = require("../daily-tips/remote.cjs");
const ROOT = "/szakmester.hu/public_html";
const LOCAL = "artifacts/szakmester/public";
const ORIGIN = "https://www.szakmester.hu";
const OUT = "generated-artifacts/php-header-privacy/php-release";
const routes = ["/", "/index.php", "/sos-mentoszolgalat.php", "/premium-shop/index.php",
  "/registration.php?country=hu&role=master", "/admin/", "/php/platform-heart.php",
  "/php/sos.php", "/sitemap.xml", "/js/section-review.js"];
function ensure(ok, message) { if (!ok) throw Error(message); }
async function read(client, filename) {
  const chunks = [];
  try {
    await client.downloadTo(new Writable({ write(chunk, encoding, done) { chunks.push(Buffer.from(chunk)); done(); } }), filename);
    return Buffer.concat(chunks);
  } catch (error) { if (error.code === 550) return null; throw error; }
}
async function probe(route, method = "GET", origin = ORIGIN) {
  const response = await fetch(origin + route, { method, redirect: "manual", signal: AbortSignal.timeout(45000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  return { path: route, method, status: response.status, powered: response.headers.get("x-powered-by"),
    cache: response.headers.get("cache-control"), type: response.headers.get("content-type"),
    location: response.headers.get("location"), nosniff: response.headers.get("x-content-type-options"),
    hash: sha(bytes), bytes: bytes.length };
}
async function writeLocal(filename, bytes) {
  await fs.mkdir(path.dirname(filename), { recursive: true, mode: 0o700 });
  await fs.writeFile(filename, bytes, { mode: 0o600 });
}
async function put(client, filename, bytes, expected) {
  // Executable PHP staging, never publicly downloadable raw source.
  const stage = filename + ".header-" + randomBytes(12).toString("hex") + ".php";
  let promoted = false;
  try {
    await client.uploadFrom(Readable.from([bytes]), stage);
    ensure(sha(await read(client, stage)) === sha(bytes), "Stage readback mismatch: " + filename);
    const current = await read(client, filename);
    ensure(current && sha(current) === expected, "Concurrent live change: " + filename);
    await client.rename(stage, filename);
    promoted = true;
    ensure(sha(await read(client, filename)) === sha(bytes), "Live readback mismatch: " + filename);
  } finally { if (!promoted) await client.remove(stage, true).catch(() => {}); }
}
async function inventory(client) {
  const queue = [""], result = [];
  while (queue.length) {
    const dir = queue.shift();
    for (const entry of await client.list(ROOT + (dir ? "/" + dir : ""))) {
      const name = dir ? dir + "/" + entry.name : entry.name;
      if (entry.isDirectory) {
        // No mutable/private business data, media, dependencies or legacy examples.
        if (!/^(?:admin-data|data|media|images|assets|uploads|latvanytervek|index\.htm)(?:\/|$)/.test(name)
          && !/(?:^|\/)(?:vendor|node_modules|\.git)(?:\/|$)/.test(name)) queue.push(name);
      } else if (entry.isFile && /\.php$/i.test(name) && !/\.(?:tmp|stage|backup|bak|header-)/i.test(name)) {
        result.push({ path: name });
      }
    }
  }
  return result.sort((a,b) => a.path.localeCompare(b.path, "en"));
}
async function eachWorker(entries, operation) {
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    let client = await connect(), used = 0;
    try {
      while (next < entries.length) {
        const entry = entries[next++];
        if (used++ >= 25) { client.close(); client = await connect(); used = 0; }
        await operation(client, entry);
      }
    } finally { client.close(); }
  }));
}
async function main() {
  const apply = process.argv.includes("--apply");
  ensure(apply || process.argv.includes("--prepare"), "Use --prepare or --apply");
  if (!apply) {
    const client = await connect();
    let entries;
    try { entries = await inventory(client); } finally { client.close(); }
    const baseline = await Promise.all(routes.map(route => probe(route)));
    let prepared = 0;
    await eachWorker(entries, async (c, e) => {
      const captured = process.argv.includes("--reuse-capture")
        ? await fs.readFile(OUT + "/before/" + e.path).catch(() => null) : null;
      const original = captured || await read(c, ROOT + "/" + e.path);
      ensure(original, "Missing live PHP: " + e.path);
      await writeLocal(OUT + "/before/" + e.path, original);
      let candidate;
      try {
        candidate = execFileSync("php", ["scripts/security/php-header-privacy.php"],
          { input: original, maxBuffer: 8 * 1024 * 1024 });
      } catch (error) {
        if (e.path === "php/reminder.php") {
          e.excluded = "Pre-existing PHP parse error; do not activate or repair an unrelated mail-sending endpoint.";
          e.before = sha(original);
          console.log("Unchanged pre-existing invalid endpoint:", e.path);
          return;
        }
        throw Error("PHP preparation failed for " + e.path + ": " + String(error.stderr || error.message));
      }
      e.before = sha(original); e.after = sha(candidate);
      await writeLocal(OUT + "/before/" + e.path, original);
      await writeLocal(OUT + "/after/" + e.path, candidate);
      const local = await fs.readFile(LOCAL + "/" + e.path).catch(() => null);
      e.localBefore = local ? sha(local) : null;
      if (local) {
        const patchedLocal = execFileSync("php", ["scripts/security/php-header-privacy.php"],
          { input: local, maxBuffer: 8 * 1024 * 1024 });
        await writeLocal(OUT + "/local/" + e.path, patchedLocal);
      }
      if (++prepared % 40 === 0) console.log("Prepared and syntax-checked:", prepared, "/", entries.length);
    });
    await writeLocal(OUT + "/manifest.json", JSON.stringify({ entries, baseline }, null, 2));
    console.log("Prepared", entries.filter(e => !e.excluded).length, "PHP files;", entries.filter(e => e.excluded).length, "pre-existing invalid endpoint unchanged; no production file changed.");
    return;
  }
  const manifest = JSON.parse(await fs.readFile(OUT + "/manifest.json", "utf8"));
  const { entries, baseline } = manifest;
  let done = 0;
  // Per-file journals survive interruptions; an entry can only be its captured
  // original or exact prepared replacement, never an unreviewed third version.
  await eachWorker(entries.filter(e => !e.excluded), async (c, e) => {
    const journal = await fs.readFile(OUT + "/committed/" + e.path + ".json", "utf8").catch(() => null);
    if (journal) {
      const saved = JSON.parse(journal);
      ensure(saved.before === e.before && saved.after === e.after, "Invalid completion journal");
      done++;
      return;
    }
    const current = await read(c, ROOT + "/" + e.path);
    ensure(current, "Live file missing: " + e.path);
    if (sha(current) !== e.after) {
      ensure(sha(current) === e.before, "Concurrent live change: " + e.path);
      const candidate = await fs.readFile(OUT + "/after/" + e.path);
      ensure(sha(candidate) === e.after, "Invalid prepared candidate");
      await put(c, ROOT + "/" + e.path, candidate, e.before);
    }
    if (e.localBefore) {
      const local = await fs.readFile(LOCAL + "/" + e.path);
      const patched = await fs.readFile(OUT + "/local/" + e.path);
      ensure(sha(local) === e.localBefore || sha(local) === sha(patched), "Concurrent local change: " + e.path);
      await fs.writeFile(LOCAL + "/" + e.path, patched);
    }
    await writeLocal(OUT + "/committed/" + e.path + ".json", JSON.stringify({ before: e.before, after: e.after }));
    if (++done % 30 === 0) console.log("Published and byte-verified:", done, "/", entries.length);
  });
  const after = await Promise.all(routes.map(route => probe(route)));
  for (let i = 0; i < after.length; i++) {
    const a = after[i], b = baseline[i];
    ensure(a.powered === null, "PHP header remains: " + a.path);
    for (const key of ["status", "type", "cache", "location", "nosniff"])
      ensure(a[key] === b[key], "Unexpected " + key + " change: " + a.path);
  }
  const extra = await Promise.all([
    probe("/", "HEAD"), probe("/sos-mentoszolgalat.php", "HEAD"),
    probe("/", "GET", "https://szakmester.hu"), probe("/php/platform-heart.php", "GET", "https://szakmester.hu"),
  ]);
  // The apex redirect is generated by the web server, not PHP. Record it as-is.
  ensure(extra.filter(x => x.status === 200).every(x => x.powered === null), "Extra PHP response check failed");
  const receipt = { at: new Date().toISOString(), site: ORIGIN, files: done,
    checked: [...after, ...extra], phpIniChanged: false, htaccessChanged: false, businessDataChanged: false };
  await writeLocal(OUT + "/receipt.json", JSON.stringify(receipt, null, 2));
  console.log(JSON.stringify(receipt, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
