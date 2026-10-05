/* Byte-guarded public-footer-only release. Controllers and owner stores are untouched. */
const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");
const { Writable } = require("node:stream");
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const sites = { werkbijons: "werkbijons.eu", szakmester: "szakmester.hu", fachmeister: "fachmeister.eu",
  mojmajstor: "mojmajstor.eu", masterbun: "masterbun.ro", dobrymistrz: "dobrymistrz.pl", mastrolavoro: "mastrolavoro.it" };
const strip = html => html.replace(/<script\b[^>]*(?:data-network-partner-flags|data-network-footer-loader)=["'][^"']*["'][^>]*>[\s\S]*?<\/script>\n?/g, "");
async function publish(site, { prepareOnly = false } = {}) {
  if (!sites[site] || (prepareOnly && site !== "mastrolavoro")) throw Error("Invalid footer release target.");
  const root = path.resolve(__dirname, "../.."), domain = sites[site], remote = `/${domain}/public_html`;
  const backup = await fs.mkdtemp("/tmp/network-footer-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000);
  const read = async name => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(Buffer.from(chunk)); done(); } }), remote + "/" + name);
    return Buffer.concat(chunks);
  };
  async function upload(bytes, name) {
    const file = path.join(backup, crypto.randomUUID());
    await fs.writeFile(file, bytes, { mode: 0o600 });
    const stageName = name + ".stage-" + crypto.randomUUID(), stage = remote + "/" + stageName;
    await client.uploadFrom(file, stage);
    if (sha(await read(stageName)) !== sha(bytes)) throw Error("Stage readback differs.");
    await client.rename(stage, remote + "/" + name);
    if (sha(await read(name)) !== sha(bytes)) throw Error("Published readback differs.");
  }
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true } });
    const source = await fs.readFile(path.join(root, `artifacts/${site}/public/js/network-partner-flags.js`));
    const hash = sha(source).slice(0, 16), asset = `js/network-partner-flags-${hash}.js`;
    const entries = [], listing = await client.list(remote), protectedFiles = [];
    for (const name of ["index.php", ".htaccess"]) if (listing.some(f => f.name === name)) protectedFiles.push({ name, hash: sha(await read(name)) });
    if (!prepareOnly) {
      async function collect(dir, depth = 0) {
        if (depth > 6) throw Error("Unexpected public HTML nesting.");
        for (const file of await client.list(remote + (dir ? "/" + dir : ""))) {
          const name = (dir ? dir + "/" : "") + file.name;
          if (file.isDirectory && !file.name.startsWith(".") &&
            !["assets", "data", "admin-data", "php", "js", "css", "uploads", "images", "flags", "admin", "backups"].includes(file.name)) await collect(name, depth + 1);
          else if (file.isFile && /\.html$/i.test(file.name)) {
            const before = await read(name), html = before.toString("utf8");
            if (!html.includes("</body>") || !(/<script\b[^>]*type=["']module["']/.test(html) || /<footer\b/.test(html))) continue;
            const clean = strip(html);
            const after = Buffer.from(clean.replace("</body>", `<script defer data-network-partner-flags="${hash}" src="/${asset}"></script>\n</body>`));
            if (strip(after.toString()) !== clean) throw Error("Change beyond owned footer tag.");
            entries.push({ name, before, after });
          }
        }
      }
      await collect("");
      if (!entries.some(e => e.name === "index.html")) throw Error("No recognized public root shell.");
    }
    await client.ensureDir(remote + "/js");
    if ((await client.list(remote + "/js")).some(f => f.name === path.basename(asset))) {
      if (sha(await read(asset)) !== sha(source)) throw Error("Immutable asset collision.");
    } else await upload(source, asset);
    if (!prepareOnly) {
      let verified = false;
      for (const origin of [`https://www.${domain}`, `https://${domain}`]) {
        try {
          const r = await fetch(`${origin}/${asset}`, { signal: AbortSignal.timeout(20000), cache: "no-store" });
          if (r.ok && sha(Buffer.from(await r.arrayBuffer())) === sha(source)) { verified = true; break; }
        } catch {}
      }
      if (!verified) throw Error("Public footer asset mismatch.");
      for (const entry of entries) if (sha(await read(entry.name)) !== sha(entry.before)) throw Error("Concurrent HTML update.");
      for (const entry of entries) {
        if (sha(await read(entry.name)) !== sha(entry.before)) throw Error("Concurrent HTML update.");
        await fs.writeFile(path.join(backup, "before-" + sha(Buffer.from(entry.name)).slice(0, 12) + ".html"), entry.before, { mode: 0o600 });
        if (sha(entry.after) !== sha(entry.before)) await upload(entry.after, entry.name);
      }
    }
    for (const p of protectedFiles) if (sha(await read(p.name)) !== p.hash) throw Error("Protected controller changed.");
    const receipt = { site, hash, asset, prepareOnly, entries: entries.map(e => ({ name: e.name, before: sha(e.before), after: sha(e.after) })), protectedFiles };
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify(receipt, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ site, preparedOnly: prepareOnly, entries: entries.length, protectedUnchanged: protectedFiles.length, asset, backup }));
  } finally { client.close(); }
}
if (require.main === module) publish(process.argv[2], { prepareOnly: process.argv.includes("--prepare-only") }).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { publish, strip };
