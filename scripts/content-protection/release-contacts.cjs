// Public-only, guarded update of existing protection assets/inline blocks.
// Does not create a site, enable backend protection, export data or alter permissions.
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { connect, download } = require("../src/official-country-mirror.cjs");
const { frontendHtml } = require("./integration.cjs");
const markets = require("./markets.cjs");
const hash = value => crypto.createHash("sha256").update(value).digest("hex");
async function run() {
  if (!process.argv.includes("--live")) throw Error("Explicit --live required");
  const backup = await fs.mkdtemp("/tmp/contact-exceptions-");
  await fs.chmod(backup, 0o700);
  const css = await fs.readFile(path.join(__dirname, "module/content-protection.css"));
  const js = await fs.readFile(path.join(__dirname, "module/content-protection.js"));
  const receipt = [];
  for (const [site, host] of Object.entries(markets)) {
    const c = await connect(), root = "/" + host + "/public_html/";
    const changes = [];
    async function optional(file) {
      try { return await download(c, root + file); }
      catch (error) { if (error.code === 550) return null; throw error; }
    }
    async function install(file, before, bytes) {
      if (before?.equals(bytes)) return;
      if (!/^(?:php\/content-protection\/content-protection\.(?:js|css)|(?:[a-z]+\/)?index\.(?:html|php))$/.test(file)) throw Error("Not public allowlist");
      const privateFile = path.join(backup, host, file);
      await fs.mkdir(path.dirname(privateFile), { recursive: true, mode: 0o700 });
      if (before) await fs.writeFile(privateFile, before, { mode: 0o600 });
      if (file.endsWith(".php")) {
        await fs.writeFile(backup + "/lint.php", bytes, { mode: 0o600 });
        execFileSync("php", ["-l", backup + "/lint.php"], { stdio: "ignore" });
      }
      const stage = root + file.replace(/(\.[^.]+)$/, ".contact-stage$1");
      try {
        await c.uploadFrom(Readable.from(bytes), stage);
        if (hash(await download(c, stage)) !== hash(bytes)) throw Error("Staged bytes differ");
        const current = await optional(file);
        if ((current ? hash(current) : null) !== (before ? hash(before) : null)) throw Error("Concurrent public edit");
        await c.rename(stage, root + file);
        if (hash(await download(c, root + file)) !== hash(bytes)) throw Error("Installed bytes differ");
        changes.push(file);
      } finally { await c.remove(stage).catch(() => {}); }
    }
    try {
      for (const [file, bytes] of [["content-protection.css", css], ["content-protection.js", js]]) {
        const target = "php/content-protection/" + file;
        const before = await optional(target);
        if (!before) throw Error("Expected existing protection asset missing: " + host);
        await install(target, before, bytes);
      }
      const landing = { fachmeister: "berufe", mojmajstor: "zanati", masterbun: "categorii", dobrymistrz: "kategorie", werkbijons: "categorieen" }[site];
      const entries = ["index.html", "index.php"];
      if (landing) entries.push(landing + "/index.html", landing + "/index.php");
      let activeEntries = 0;
      for (const file of entries) {
        const before = await optional(file);
        if (!before) continue;
        const html = before.toString();
        if (!html.includes('data-content-protection="true"')) continue;
        activeEntries++;
        let updated = html;
        if (html.includes('<script data-content-protection="true" data-enabled="true">')) {
          updated = frontendHtml(html, css.toString(), js.toString());
        } else {
          updated = html.replace(/(content-protection\.(?:js|css))(?:\?[^"'<> ]*)?/g, "$1?v=contact-exceptions-1");
        }
        await install(file, before, Buffer.from(updated));
      }
      receipt.push({ host, changes, activeEntries, publicOnly: true, newActivation: false });
      console.log(host + ": public contact exception updated; " + activeEntries + " existing frontend entries; no permission/data changes.");
    } finally { c.close(); }
  }
  const directory = ".local/releases/contact-exceptions-" + Date.now();
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(directory + "/receipt.json", JSON.stringify(receipt, null, 2));
  console.log("Receipt: " + directory + "/receipt.json");
}
run().catch(error => {
  console.error(/password|cookie|token|login/i.test(error.message) ? "Contact release failed; private details suppressed." : error.message);
  process.exitCode = 1;
});
