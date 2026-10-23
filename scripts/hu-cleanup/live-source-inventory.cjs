"use strict";
// Read-only live source discovery. Never uploads a helper or inspects SQL/user records.
const fs = require("node:fs/promises");
const path = require("node:path");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const ROOT = "/szakmester.hu/public_html";
const OUT = "/tmp/szakmester-live-cleanup";
const skip = /^(?:admin-data(?:-|$)|private-data$|data(?:-|$)|uploads$|media$|images$|fonts$|flags$|icons$|vendor$|node_modules$|\.git$|\.well-known$)/;
const privateName = /(?:^|\/)(?:\.env[^/]*|(?:config|credentials|secrets?|smtp|database|connection)(?:[.-][^/]*)?\.(?:php|json))$/i;
function eligible(name) {
  return /^assets\/index[.-][\w.-]+\.(?:js|css)$/.test(name)
    || /^js\/(?:tips-paper-theme|tyre-guide|daily-tips|network-partner-flags|master-video-(?:bootstrap|registration)|master-onboarding(?:-bootstrap)?|international-seo)-[a-f0-9]{12,16}\.js$/.test(name)
    || /^index\.php\.ad-stage-[a-f0-9]+\.php$/.test(name)
    || name === "test.php"
    || name === "index.static.html";
}

async function main() {
  await fs.mkdir(`${OUT}/source`, { recursive: true, mode: 0o700 });
  const listingClient = await connect();
  const entries = [], skipped = [];
  async function walk(folder, depth = 0) {
    if (depth > 9) throw new Error("Unreviewed source depth");
    for (const e of await listingClient.list(`${ROOT}${folder ? "/" + folder : ""}`)) {
      const rel = folder ? `${folder}/${e.name}` : e.name;
      if (e.isDirectory) {
        if (skip.test(e.name)) { skipped.push(rel); continue; }
        await walk(rel, depth + 1);
      } else if (e.isFile) entries.push({ file: rel, bytes: e.size });
      else skipped.push(rel);
    }
  }
  try { await walk(""); } finally { listingClient.close(); }
  await fs.writeFile(`${OUT}/complete-source-inventory.json`, JSON.stringify({ entries, skipped }), { mode: 0o600 });
  const roots = entries.filter(e => !eligible(e.file) && !privateName.test(e.file)
    && (/\.(?:php|html?|js|mjs|css|json|xml)$/i.test(e.file) || path.posix.basename(e.file) === ".htaccess")
    && e.bytes < 8 * 1024 * 1024);
  let cursor = 0;
  const source = new Map();
  async function worker() {
    let c = await connect();
    let count = 0;
    try {
      while (cursor < roots.length) {
        const entry = roots[cursor++];
        if (++count % 35 === 0) { c.close(); c = await connect(); }
        const b = await read(c, `${ROOT}/${entry.file}`);
        if (!b || b.length !== entry.bytes) throw new Error("Concurrent source change");
        const local = `${OUT}/source/${entry.file}`;
        await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
        await fs.writeFile(local, b, { mode: 0o600 });
        source.set(entry.file, b);
      }
    } finally { c.close(); }
  }
  await Promise.all([worker(), worker(), worker()]);
  const candidates = entries.filter(e => eligible(e.file));
  const visited = new Set();
  const referenced = new Map();
  // Root all non-versioned public/admin/service code conservatively, even when
  // not loaded on the homepage. Versioned dependencies are traversed transitively.
  async function resolve(file, bytes) {
    if (visited.has(file)) return;
    visited.add(file);
    const text = bytes.toString("utf8");
    for (const target of candidates) {
      if (target.file === file) continue;
      const base = path.posix.basename(target.file);
      const hash = base.match(/-([a-f0-9]{12,16})\.(?:js|css)$/)?.[1];
      if (!text.includes(base) && !(hash && text.includes(hash) && text.includes(base.split(hash)[0]))) continue;
      if (!referenced.has(target.file)) referenced.set(target.file, []);
      referenced.get(target.file).push(file);
      if (visited.has(target.file)) continue;
      const c = await connect();
      let b;
      try { b = await read(c, `${ROOT}/${target.file}`); } finally { c.close(); }
      if (!b) throw new Error("Referenced source missing");
      const local = `${OUT}/source/${target.file}`;
      await fs.mkdir(path.dirname(local), { recursive: true, mode: 0o700 });
      await fs.writeFile(local, b, { mode: 0o600 });
      source.set(target.file, b);
      await resolve(target.file, b);
    }
  }
  // Keep the live HTML as a root, despite other legacy HTML being candidates.
  for (const [file, bytes] of [...source]) await resolve(file, bytes);
  const dynamicWarnings = [...source].filter(([, b]) =>
    /\b(?:glob|scandir|DirectoryIterator)\s*\([^)]*(?:assets|\/js|\/css)/i.test(b.toString()))
    .map(([file]) => file);
  const result = {
    scope: "szakmester.hu live code only", at: new Date().toISOString(),
    sourceFiles: [...source].map(([file, b]) => ({ file, bytes: b.length, sha256: sha(b) })),
    skipped, dynamicWarnings,
    retained: candidates.filter(e => referenced.has(e.file)).map(e => ({ ...e, referencedBy: referenced.get(e.file) })),
    unreferencedCandidates: candidates.filter(e => !referenced.has(e.file)),
    deletionPerformed: false,
  };
  await fs.writeFile(`${OUT}/reference-report.json`, JSON.stringify(result, null, 2), { mode: 0o600 });
  console.log(JSON.stringify({
    filesListed: entries.length, sourcesRead: source.size, dynamicWarnings,
    retainedVersioned: result.retained.length,
    candidates: result.unreferencedCandidates.length,
    candidateBytes: result.unreferencedCandidates.reduce((n, e) => n + e.bytes, 0),
    specialCandidates: result.unreferencedCandidates.filter(e => !/^(assets|js)\//.test(e.file)),
  }));
}

if (require.main === module) main().catch(e => {
  console.error("Live source inventory stopped:", e.code || e.message);
  process.exitCode = 1;
});
module.exports = { eligible, ROOT, OUT };
