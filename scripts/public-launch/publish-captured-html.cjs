/* Existing static documents only: parallel FTPS with reviewed capture and drift checks. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable, Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { publicEntry } = require("../crawler-access/policy.cjs");
const { html } = require("./transform.cjs");
const markets = require("../content-protection/markets.cjs");
const languages = { szakmester: "hu", fachmeister: "de", mojmajstor: "hr", werkbijons: "nl", masterbun: "ro", dobrymistrz: "pl", mastrolavoro: "it" };
const folder = ".local/releases/public-code-gate";
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
async function connect() {
  const client = new ftp.Client(60000);
  await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
    secure: true, secureOptions: { rejectUnauthorized: true } });
  return client;
}
async function read(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(data, _, next) { chunks.push(Buffer.from(data)); next(); } }), remote);
  return Buffer.concat(chunks);
}
async function run() {
  const sites = process.argv.filter(arg => arg.startsWith("--site=")).map(arg => arg.slice(7));
  if (!sites.length || sites.some(site => !markets[site])) throw Error("Select reviewed sites");
  const previous = JSON.parse(await fs.readFile(path.join(folder, "receipt.json"), "utf8"));
  const plans = [];
  for (const site of sites) {
    const domain = markets[site], baseline = path.join(folder, "baseline", domain);
    for (const name of await fs.readdir(baseline, { recursive: true })) {
      if (!(publicEntry(name) || name === "index.php")) continue;
      const source = await fs.readFile(path.join(baseline, name));
      if (!/<\/head>/i.test(source.toString())) throw Error("Unrecognized captured HTML");
      const old = previous.find(item => item.domain === domain && item.file === name);
      plans.push({ domain, name, locale: languages[site], expected: old ? old.after : sha(source) });
    }
  }
  const protectedFiles = [".htaccess", "php/admin.php", "php/admin-controller.php", "data/masters.json", "data/workers.json", "data/categories.json"];
  const control = await connect();
  const protectedBefore = [];
  async function optional(remote) { try { return sha(await read(control, remote)); } catch (error) { if (error.code === 550) return null; throw error; } }
  try {
    for (const site of sites) for (const file of protectedFiles) {
      const remote = "/" + markets[site] + "/public_html/" + file;
      protectedBefore.push({ remote, hash: await optional(remote) });
    }
    let cursor = 0, completed = 0;
    const evidence = [];
    await Promise.all(Array.from({ length: Math.min(4, plans.length) }, async () => {
      const client = await connect();
      try {
        while (cursor < plans.length) {
          const item = plans[cursor++], remote = "/" + item.domain + "/public_html/" + item.name;
          const before = await read(client, remote);
          if (sha(before) !== item.expected) throw Error("Live drift: " + item.domain + "/" + item.name);
          const lang = before.toString().match(/<html\b[^>]*lang=["']([^"']+)["']/i);
          const after = Buffer.from(html(before.toString(), lang ? lang[1] : item.locale));
          if (!after.equals(before)) {
            const stagedPath = remote + ".public-code-gate.tmp";
            await client.uploadFrom(Readable.from(after), stagedPath);
            if (!(await read(client, stagedPath)).equals(after)) throw Error("Stage mismatch");
            await client.rename(stagedPath, remote);
            if (!(await read(client, remote)).equals(after)) throw Error("Readback mismatch");
          }
          evidence.push({ domain: item.domain, file: item.name, after: sha(after) });
          completed++;
          if (completed % 100 === 0) console.log(completed + "/" + plans.length + " existing public documents verified");
        }
      } finally { client.close(); }
    }));
    for (const item of protectedBefore) if (await optional(item.remote) !== item.hash) throw Error("Protected data changed");
    const latest = JSON.parse(await fs.readFile(path.join(folder, "receipt.json"), "utf8"));
    const kept = latest.filter(old => !evidence.some(item => item.domain === old.domain && item.file === old.file));
    await fs.writeFile(path.join(folder, "receipt.json"), JSON.stringify([...kept, ...evidence], null, 2));
    console.log(plans.length + " captured public documents published; private data unchanged");
  } finally { control.close(); }
}
run().catch(error => {
  console.error(/password|token|credential|login incorrect/i.test(error.message) ? "FTPS connection failed" : error.message);
  process.exitCode = 1;
});
