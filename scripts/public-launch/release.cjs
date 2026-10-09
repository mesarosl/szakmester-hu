/* Targeted Loopia release: public HTML, isolated assets, and early account gates only. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable, Readable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const transform = require("./transform.cjs");
const { publicEntry } = require("../crawler-access/policy.cjs");
const markets = require("../content-protection/markets.cjs");
const locales = { szakmester: "hu", fachmeister: "de", mojmajstor: "hr", werkbijons: "nl", masterbun: "ro", dobrymistrz: "pl", mastrolavoro: "it" };
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const releaseDir = ".local/releases/public-code-gate";
async function run() {
  const capture = process.argv.includes("--capture");
  const isolatedAssets = process.argv.includes("--isolated-assets");
  const client = new ftp.Client(60000);
  const previous = await fs.readFile(path.join(releaseDir, "receipt.json"), "utf8").then(JSON.parse, () => []);
  const evidence = [];
  const read = async remote => {
    const chunks = [];
    try {
      await client.downloadTo(new Writable({ write(bytes, _, done) { chunks.push(Buffer.from(bytes)); done(); } }), remote);
      return Buffer.concat(chunks);
    } catch (error) { if (error.code === 550) return null; throw error; }
  };
  async function walk(root, prefix = "", depth = 0) {
    if (depth > 9) throw Error("Unexpected public entry depth");
    const result = [];
    for (const item of await client.list(root + (prefix ? "/" + prefix : ""))) {
      const name = prefix ? prefix + "/" + item.name : item.name;
      if (item.isDirectory) {
        if (/(?:^|\/)(?:php|api|admin[^/]*|moderator[^/]*|data[^/]*|assets|images|flags|icons|js|css|uploads|private[^/]*|node_modules|preview|review|backup|account|auth|\.)(?:\/|$)/i.test(name)
          || /(?:^|\/)\d+(?:\/|$)/.test(name)) continue;
        result.push(...await walk(root, name, depth + 1));
      } else if (publicEntry(name) || (!prefix && item.name === "index.php")) result.push(name);
    }
    return result;
  }
  try {
    if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) throw Error("Existing FTPS setup required");
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true } });
    const selectedSites = process.argv.filter(value => value.startsWith("--site=")).map(value => value.slice(7));
    if (selectedSites.some(site => !locales[site])) throw Error("Unknown release site");
    for (const [site, lang] of Object.entries(locales).filter(([site]) => !selectedSites.length || selectedSites.includes(site))) {
      const domain = markets[site], root = "/" + domain + "/public_html";
      const entries = process.argv.includes("--root-only")
        ? (await client.list(root)).filter(item => !item.isDirectory && ["index.html", "index.php"].includes(item.name)).map(item => item.name)
        : await walk(root);
      if (!entries.length) { console.log(domain + ": no existing public site; kept staged"); continue; }
      const protectedFiles = [".htaccess", "php/admin.php", "php/admin-controller.php", "data/masters.json", "data/workers.json", "data/categories.json"];
      const protectedBefore = new Map();
      for (const name of protectedFiles) protectedBefore.set(name, await read(root + "/" + name));
      const plans = [];
      for (const name of ["php/registration-access-gate.php", "php/registration-access.php", "php/registration-page-gate.php", "php/registration-access-copy.json", "js/public-launch-v1.js", "css/public-launch-v1.css"]) {
        plans.push({ name, bytes: await fs.readFile(path.join("artifacts", site, "public", name)) });
      }
      if (!isolatedAssets) {
      for (const name of ["php/worker-account.php", "php/master-onboarding.php", "php/submit.php"]) {
        const source = await read(root + "/" + name);
        if (source) plans.push({ name, bytes: Buffer.from(transform.accountGate(source.toString())) });
      }
      for (const name of ["munkakereso-jelentkezes.php", "account-jelentkezes.php"]) {
        const source = await read(root + "/" + name);
        if (source) plans.push({ name, bytes: Buffer.from(transform.registrationPageGate(source.toString())) });
      }
      for (const name of entries) {
        const source = await read(root + "/" + name);
        if (!source || !/<\/head>/i.test(source.toString())) throw Error("Unrecognized public entry " + domain + "/" + name);
        // Preserve the site's actual active script and language selection.
        const htmlLang = source.toString().match(/<html\b[^>]*lang=["']([^"']+)["']/i);
        plans.push({ name, bytes: Buffer.from(transform.html(source.toString(), htmlLang ? htmlLang[1] : lang)) });
      }
      }
      for (const item of plans) {
        const remote = root + "/" + item.name, baselineFile = path.join(releaseDir, "baseline", domain, item.name);
        const before = await read(remote);
        if (capture) {
          await fs.mkdir(path.dirname(baselineFile), { recursive: true });
          await fs.writeFile(baselineFile + (before ? "" : ".absent"), before || "absent\n");
          continue;
        }
        const baseline = await fs.readFile(baselineFile).catch(() => null);
        const absent = await fs.access(baselineFile + ".absent").then(() => true, () => false);
        if (!baseline && !absent) throw Error("Missing reviewed baseline: " + domain + "/" + item.name);
        const last = previous.find(entry => entry.domain === domain && entry.file === item.name);
        const expected = last ? last.after : baseline ? sha(baseline) : null;
        if ((before ? sha(before) : null) !== expected) throw Error("Live drift: " + domain + "/" + item.name);
        // Stage and verify first; promotion does not rewrite protected live records.
        if (!before || !before.equals(item.bytes)) {
          await client.ensureDir(path.posix.dirname(remote));
          const stage = remote + ".public-code-gate.tmp";
          await client.uploadFrom(Readable.from(item.bytes), stage);
          const staged = await read(stage);
          if (!staged || !staged.equals(item.bytes)) throw Error("Stage mismatch");
          await client.rename(stage, remote);
        }
        const uploaded = await read(remote);
        if (!uploaded || !uploaded.equals(item.bytes)) throw Error("Readback mismatch");
        evidence.push({ domain, file: item.name, after: sha(item.bytes) });
      }
      for (const [file, before] of protectedBefore) {
        const after = await read(root + "/" + file);
        if ((before ? sha(before) : null) !== (after ? sha(after) : null)) throw Error("Protected data changed: " + domain + "/" + file);
      }
      console.log(domain + ": " + (capture ? "baseline captured" : "public HTML + server gates verified") + "; " + entries.length + " entries; protected data unchanged");
    }
  } finally {
    client.close();
    if (!capture) {
      await fs.mkdir(releaseDir, { recursive: true });
      // Merge a fresh receipt so releases for different countries cannot drop
      // one another's evidence while running independently.
      const latest = await fs.readFile(path.join(releaseDir, "receipt.json"), "utf8").then(JSON.parse, () => []);
      const untouched = latest.filter(old => !evidence.some(item => item.domain === old.domain && item.file === old.file));
      await fs.writeFile(path.join(releaseDir, "receipt.json"), JSON.stringify([...untouched, ...evidence], null, 2));
    }
  }
}
run().catch(error => {
  if (!/(?:password|token|credential|login incorrect)/i.test(error.message)) console.error(error.message);
  else console.error("Existing FTPS connection failed; credentials were not displayed.");
  process.exitCode = 1;
});
