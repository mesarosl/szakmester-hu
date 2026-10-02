/* Narrow FTPS release: public Dutch assets/entries only; never admin or catalogue data. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");
const root = "/werkbijons.eu/public_html";
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const fail = message => { throw new Error(message); };
const protectedPaths = [".htaccess", "categorieen/index.php", "data/category-catalog.nl.json"];

async function run(snapshotDir, options = {}) {
  if (!snapshotDir?.startsWith("/tmp/")) fail("Private reviewed baseline required");
  const baseline = JSON.parse(await fs.readFile(path.join(snapshotDir, "baseline.json")));
  if (baseline.version !== 3 || !Array.isArray(baseline.werkbijons)) fail("Invalid reviewed baseline");
  const project = path.resolve(__dirname, "../..");
  const dist = path.join(project, "artifacts/werkbijons/dist/public");
  const { routes } = await import(path.join(project, "artifacts/werkbijons/scripts/route-manifest.mjs"));
  const beforeEntries = baseline.werkbijons.filter(record => record.role === "html-entry");
  const bundleRecords = baseline.werkbijons.filter(record => record.role === "entry-bundle");
  const before = await fs.readFile(path.join(snapshotDir, "werkbijons/index.html"), "utf8");
  const after = await fs.readFile(path.join(dist, "index.html"), "utf8");
  const assetRefs = html => [...html.matchAll(/(?:src|href)=["'](\/assets\/[\w.-]+\.(?:js|css))["']/g)].map(match => match[1]);
  const oldRefs = assetRefs(before);
  const newRefs = assetRefs(after);
  if (oldRefs.length !== 2 || newRefs.length !== 2) fail("Expected one JS/CSS entry pair");
  for (const old of oldRefs) {
    const record = bundleRecords.find(item => item.remote === old.slice(1));
    const reviewed = path.join("/tmp/werkbijons-reviewed-source/artifacts/werkbijons/dist/public", old.slice(1));
    if (!record || hash(await fs.readFile(reviewed)) !== record.sha256) fail("Source does not reproduce reviewed live bundle");
  }
  const stagedEntry = original => {
    let output = original;
    for (const old of oldRefs) {
      const next = newRefs.find(ref => path.extname(ref) === path.extname(old));
      if (!next || !output.includes(old)) fail("Unreviewed entry asset reference");
      output = output.replace(old, next);
    }
    return Buffer.from(output);
  };
  const changes = [];
  for (const record of beforeEntries) {
    changes.push({ remote: record.remote, expected: record.sha256,
      bytes: stagedEntry(await fs.readFile(path.join(snapshotDir, "werkbijons", record.remote), "utf8")) });
  }
  for (const route of routes) {
    const remote = `${route}/index.html`;
    if (!beforeEntries.some(record => record.remote === remote)) {
      changes.push({ remote, expected: null, bytes: await fs.readFile(path.join(dist, remote)) });
    }
  }
  for (const name of await fs.readdir(path.join(dist, "assets"))) {
    if (!/^[\w.-]+\.(?:js|css|svg|png|jpe?g|webp|woff2?)$/.test(name)) fail("Unsupported compiled asset");
    const remote = `assets/${name}`;
    const record = baseline.werkbijons.find(item => item.remote === remote);
    const bytes = await fs.readFile(path.join(dist, remote));
    if (!record || hash(bytes) !== record.sha256) changes.push({ remote, expected: record?.sha256 ?? null, bytes });
  }
  for (const remote of ["robots.txt", "sitemap.xml"]) {
    const response = await fetch(`https://www.werkbijons.eu/${remote}`, { cache: "no-store" });
    if (response.status !== 200 && response.status !== 404) fail(`Unexpected ${remote} status`);
    changes.push({ remote, expected: response.ok ? hash(Buffer.from(await response.arrayBuffer())) : null,
      bytes: await fs.readFile(path.join(dist, remote)) });
  }
  const allowed = new Set(["index.html", "robots.txt", "sitemap.xml", ...routes.map(route => `${route}/index.html`)]);
  for (const item of changes) {
    if (!allowed.has(item.remote) && !/^assets\/[\w.-]+\.(?:js|css|svg|png|jpe?g|webp|woff2?)$/.test(item.remote)) fail("Outside release scope");
    item.hash = hash(item.bytes);
  }
  const backup = await fs.mkdtemp("/tmp/werkbijons-audit-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(30000);
  const changed = [];
  let serial = 0;
  async function read(remote, missingAllowed = false) {
    const file = path.join(backup, `read-${serial++}`);
    try {
      await client.downloadTo(file, `${root}/${remote}`);
      return await fs.readFile(file);
    } catch (error) {
      if (missingAllowed && error.code === 550) return null;
      throw error;
    }
  }
  async function checkProtected() {
    for (const remote of protectedPaths) {
      const expected = baseline.werkbijons.find(record => record.remote === remote);
      if (!expected || hash(await read(remote)) !== expected.sha256) fail(`Protected live baseline changed: ${remote}`);
    }
  }
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    await checkProtected();
    for (const item of changes) {
      item.original = await read(item.remote, item.expected === null);
      const actual = item.original ? hash(item.original) : null;
      if (actual === item.hash) { item.skip = true; continue; }
      if (actual !== item.expected) fail(`Unreviewed live change: ${item.remote}`);
    }
    if (options.validateOnly) {
      console.log(`Validated ${changes.length} explicit Dutch public targets; no writes`);
      return;
    }
    changes.sort((a, b) => Number(a.remote.endsWith(".html")) - Number(b.remote.endsWith(".html")));
    for (const item of changes) {
      if (item.skip) continue;
      if (item.remote.endsWith(".html")) await checkProtected();
      const justBefore = await read(item.remote, item.original === null);
      if ((justBefore ? hash(justBefore) : null) !== (item.original ? hash(item.original) : null)) {
        fail(`Live target changed after validation: ${item.remote}`);
      }
      const directory = path.posix.dirname(`${root}/${item.remote}`);
      await client.ensureDir(directory);
      const file = path.join(backup, `payload-${serial++}`);
      await fs.writeFile(file, item.bytes, { mode: 0o600 });
      const temporary = `${directory}/.release-${crypto.randomUUID()}`;
      await client.uploadFrom(file, temporary);
      await client.rename(temporary, `${root}/${item.remote}`);
      changed.push(item);
      if (hash(await read(item.remote)) !== item.hash) fail(`Readback mismatch: ${item.remote}`);
    }
    await checkProtected();
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify({
      site: "werkbijons", files: changes.map(({ remote, hash, skip }) => ({ remote, sha256: hash, skippedIdentical: !!skip })),
    }, null, 2), { mode: 0o600 });
    console.log(`Dutch repair release verified: ${changed.length} written, protected files unchanged`);
  } catch (error) {
    for (const item of changed.reverse()) {
      if (hash(await read(item.remote)) !== item.hash) continue;
      if (item.original) {
        const file = path.join(backup, `restore-${serial++}`);
        await fs.writeFile(file, item.original, { mode: 0o600 });
        await client.uploadFrom(file, `${root}/${item.remote}`);
      } else await client.remove(`${root}/${item.remote}`);
    }
    throw error;
  } finally { client.close(); }
}
module.exports = { run };
if (require.main === module) run(process.argv[2], { validateOnly: process.argv.includes("--validate-only") })
  .catch(error => { console.error(error.message); process.exitCode = 1; });