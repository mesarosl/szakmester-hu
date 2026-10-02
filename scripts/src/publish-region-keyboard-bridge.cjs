/* Versioned, additive accessibility script; no controllers or admin storage overwritten. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ftp = require("../node_modules/basic-ftp");
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
async function run() {
  const project = path.resolve(__dirname, "../..");
  const input = await fs.readFile(path.join(project, "artifacts/szakmester/src/components/home/hungaryData.ts"), "utf8");
  const stripped = require("node:module").stripTypeScriptTypes(input).replace(/export /g, "");
  const regions = new Function(`${stripped}; return COUNTY_PATHS.map(({name,d})=>({name,d}));`)();
  if (regions.length < 19 || regions.some(region => !region.name || !region.d)) throw Error("Incomplete region geometry");
  const template = await fs.readFile(path.join(__dirname, "region-keyboard-live.template.js"), "utf8");
  const bytes = Buffer.from(template.replace("/* REGION_GEOMETRY_JSON */[]", JSON.stringify(regions)));
  const remoteScript = `assets/region-keyboard-${hash(bytes).slice(0, 16)}.js`;
  const backup = await fs.mkdtemp("/tmp/region-keyboard-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(30000);
  let serial = 0;
  async function read(remote) {
    const local = path.join(backup, `read-${serial++}`);
    await client.downloadTo(local, remote);
    return fs.readFile(local);
  }
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const site of ["szakmester", "fachmeister", "mojmajstor", "werkbijons"]) {
      const root = `/${site}.${site === "szakmester" ? "hu" : "eu"}/public_html`;
      const original = await read(`${root}/index.html`);
      const html = original.toString("utf8");
      if (!html.includes("</body>")) throw Error(`No reviewed body boundary: ${site}`);
      const marker = `data-region-keyboard-bridge="${hash(bytes).slice(0, 16)}"`;
      if (html.includes(marker)) { console.log(`${site}: bridge already present`); continue; }
      // Keep the one-main-JS/one-CSS release contract. The bounded inline bridge
      // is preserved by future byte-guarded entry updates, not another entry bundle.
      const oldTags = html.match(/<script defer src="\/assets\/region-keyboard-[a-f0-9]{16}\.js"><\/script>\n?/g) || [];
      if (oldTags.length > 1 || html.includes("data-region-keyboard-bridge=")) throw Error("Unexpected existing bridge");
      const publicEntry = await fetch(`https://www.${site}.${site === "szakmester" ? "hu" : "eu"}/`);
      if (publicEntry.headers.get("content-security-policy")) throw Error("Inline bridge needs explicit CSP review");
      let base = html;
      for (const old of oldTags) base = base.replace(old, "");
      const payload = Buffer.from(base.replace("</body>", `<script ${marker}>${bytes.toString("utf8")}</script>\n</body>`));
      const asset = `${root}/${remoteScript}`;
      await client.ensureDir(`${root}/assets`);
      const entries = await client.list(`${root}/assets`);
      if (entries.some(entry => entry.name === path.posix.basename(asset))) {
        if (hash(await read(asset)) !== hash(bytes)) throw Error("Versioned bridge collision");
      } else {
        const local = path.join(backup, `script-${site}`);
        await fs.writeFile(local, bytes, { mode: 0o600 });
        await client.uploadFrom(local, asset);
        if (hash(await read(asset)) !== hash(bytes)) throw Error("Bridge readback failed");
      }
      const before = path.join(backup, `${site}-index-before.html`);
      await fs.writeFile(before, original, { mode: 0o600 });
      const local = path.join(backup, `${site}-index-next.html`);
      await fs.writeFile(local, payload, { mode: 0o600 });
      const staged = `${root}/.keyboard-${crypto.randomUUID()}`;
      await client.uploadFrom(local, staged);
      if (hash(await read(staged)) !== hash(payload)) throw Error("Staged entry mismatch");
      if (hash(await read(`${root}/index.html`)) !== hash(original)) throw Error(`Live entry changed: ${site}`);
      await client.rename(staged, `${root}/index.html`);
      if (hash(await read(`${root}/index.html`)) !== hash(payload)) throw Error(`Entry readback failed: ${site}`);
      console.log(`${site}: additive keyboard bridge verified`);
    }
  } finally { client.close(); }
}
if (require.main === module) run().catch(error => { console.error(error.message); process.exitCode = 1; });