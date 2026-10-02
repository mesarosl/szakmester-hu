const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { run, readManifest, ROOT, PROTECTED } = require("./hu-footer-targeted-release.cjs");

const sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const env = { FTP_HOST: "synthetic.invalid", FTP_USER: "test-user", FTP_PASSWORD: "test-password" };
const live = (remote) => `${ROOT}/${remote}`;

async function fixture() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "hu-footer-release-test-"));
  const before = Buffer.from('<meta name="compat" content="preserve">\n<link rel="stylesheet" href="/assets/old.css"><script src="/assets/old.js"></script>\n');
  const js = Buffer.from("window.footer = 'new';");
  const css = Buffer.from(".footer{display:block}");
  const entry = Buffer.from(before.toString().replace("/assets/old.css", "/assets/new.css")
    .replace("/assets/old.js", "/assets/new.js"));
  async function put(name, bytes) {
    const target = path.join(dir, name);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, bytes);
    return target;
  }
  const baselinePath = await put("baseline/index.html", before);
  const jsPath = await put("new.js", js);
  const cssPath = await put("new.css", css);
  const entryPath = await put("entry.html", entry);
  const files = [
    { local: jsPath, remote: "assets/new.js", mode: "versioned" },
    { local: cssPath, remote: "assets/new.css", mode: "versioned" },
    { local: entryPath, remote: "index.html", mode: "replace", expectedSha256: sha(before), entry: true },
  ];
  const checks = PROTECTED.map((remote) => ({
    remote, expectedSha256: sha(Buffer.from(`protected:${remote}`)),
  }));
  const manifest = {
    profile: "hu-footer-only", site: "szakmester", root: ROOT,
    entryBaseline: { local: baselinePath, expectedSha256: sha(before) },
    baselineChecks: [
      { remote: "assets/old.js", expectedSha256: sha(Buffer.from("live:assets/old.js")) },
      { remote: "assets/old.css", expectedSha256: sha(Buffer.from("live:assets/old.css")) },
    ],
    protectedChecks: checks, files,
  };
  const manifestPath = path.join(dir, "manifest.json");
  await fs.writeFile(manifestPath, JSON.stringify(manifest));
  return { dir, before, js, css, entry, manifestPath, manifest, async cleanup() {
    await fs.rm(dir, { recursive: true, force: true });
  } };
}

function mockFTP(extra = {}) {
  const files = new Map();
  const directories = new Set(["/"]);
  const calls = { access: [], uploads: [], renames: [], removes: [], closes: 0 };
  function mkdir(p) {
    let current = path.posix.resolve(p);
    while (!directories.has(current)) {
      directories.add(current);
      current = path.posix.dirname(current);
    }
  }
  for (const check of PROTECTED) {
    mkdir(path.posix.dirname(live(check)));
    files.set(live(check), Buffer.from(`protected:${check}`));
  }
  for (const remote of ["assets/old.js", "assets/old.css"]) {
    mkdir(path.posix.dirname(live(remote)));
    files.set(live(remote), Buffer.from(`live:${remote}`));
  }
  files.set(live("index.html"), Buffer.from(extra.entry || '<meta name="compat" content="preserve">\n<link rel="stylesheet" href="/assets/old.css"><script src="/assets/old.js"></script>\n'));
  const client = {
    async access(value) { calls.access.push(value); },
    async list(dir) {
      const prefix = dir === "/" ? "/" : `${dir}/`;
      const records = new Map();
      for (const child of directories) {
        if (!child.startsWith(prefix) || child === dir) continue;
        const name = child.slice(prefix.length);
        if (name && !name.includes("/")) records.set(name, { name, isDirectory: true });
      }
      for (const remote of files.keys()) {
        if (!remote.startsWith(prefix)) continue;
        const name = remote.slice(prefix.length);
        if (name && !name.includes("/")) records.set(name, { name, isDirectory: false });
      }
      return [...records.values()];
    },
    async downloadTo(local, remote) {
      if (!files.has(remote)) throw new Error(`missing ${remote}`);
      await fs.writeFile(local, files.get(remote));
    },
    async uploadFrom(local, remote) {
      calls.uploads.push(remote);
      if (extra.driftOnUpload) files.set(live(".htaccess"), Buffer.from("drift"));
      mkdir(path.posix.dirname(remote));
      files.set(remote, await fs.readFile(local));
    },
    async rename(from, to) {
      calls.renames.push({ from, to });
      files.set(to, files.get(from));
      files.delete(from);
    },
    async remove(remote) { calls.removes.push(remote); files.delete(remote); },
    async ensureDir(dir) { mkdir(dir); },
    close() { calls.closes++; },
  };
  return { client, calls, files };
}

test("accepts only private, rooted, exact asset/entry scope and requires SHA guards", async (t) => {
  await t.test("valid offline manifest", async () => {
    const f = await fixture();
    try {
      await run(f.manifestPath, { validateOnly: true });
    } finally { await f.cleanup(); }
  });
  for (const mutate of [
    (m) => { m.root = "/szakmester.eu/public_html"; },
    (m) => { m.files[0].remote = "data/private.json"; },
    (m) => { m.files[0].remote = "../assets/new.js"; },
    (m) => { m.files[0].local = path.resolve("package.json"); },
    (m) => { m.files[2].expectedSha256 = "bad"; },
    (m) => { m.protectedChecks.pop(); },
  ]) {
    const f = await fixture();
    try {
      mutate(f.manifest);
      await fs.writeFile(f.manifestPath, JSON.stringify(f.manifest));
      await assert.rejects(readManifest(f.manifestPath));
    } finally { await f.cleanup(); }
  }
});

test("entry accepts only exact asset-reference substitutions, preserving every other byte", async () => {
  const f = await fixture();
  try {
    f.manifest.files[2].local = await (async () => {
      const changed = Buffer.from(f.entry.toString().replace('name="compat"', 'name="changed"'));
      const p = path.join(f.dir, "entry-mutated.html");
      await fs.writeFile(p, changed);
      return p;
    })();
    await fs.writeFile(f.manifestPath, JSON.stringify(f.manifest));
    await assert.rejects(readManifest(f.manifestPath), /changes bytes beyond/);
  } finally { await f.cleanup(); }
});

test("FTPS publishes versioned assets before root entry at .hu root and aborts protected drift", async (t) => {
  await t.test("entry last", async () => {
    const f = await fixture();
    const remote = mockFTP();
    try {
      await run(f.manifestPath, { client: remote.client, environment: env });
      assert.deepEqual(remote.calls.renames.map((r) => r.to), [
        live("assets/new.js"), live("assets/new.css"), live("index.html"),
      ]);
      assert.ok(remote.calls.renames.every(({ to }) => to.startsWith("/szakmester.hu/public_html/")));
      assert.deepEqual(remote.files.get(live("index.html")), f.entry);
      assert.equal(remote.calls.access[0].secure, true);
    } finally { await f.cleanup(); }
  });
  await t.test("protected drift blocks writes", async () => {
    const f = await fixture();
    const remote = mockFTP();
    remote.files.set(live(".htaccess"), Buffer.from("changed"));
    try {
      await assert.rejects(run(f.manifestPath, { client: remote.client, environment: env }), /Protected live file drift/);
      assert.equal(remote.calls.uploads.length, 0);
      assert.equal(remote.calls.renames.length, 0);
    } finally { await f.cleanup(); }
  });
  await t.test("linked old-bundle drift blocks writes", async () => {
    const f = await fixture();
    const remote = mockFTP();
    remote.files.set(live("assets/old.css"), Buffer.from("changed legacy CSS"));
    try {
      await assert.rejects(
        run(f.manifestPath, { client: remote.client, environment: env }),
        /Linked live baseline changed/,
      );
      assert.equal(remote.calls.uploads.length, 0);
      assert.equal(remote.calls.renames.length, 0);
    } finally { await f.cleanup(); }
  });
});