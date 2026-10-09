/* Narrow release: remove ONLY the owned duplicate nav; preserve live HTML byte-for-byte otherwise. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable, Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { stripCrawlNavigation } = require("./transform.cjs");
const { publicEntry } = require("../crawler-access/policy.cjs");
const markets = require("../content-protection/markets.cjs");
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
const protectedFiles = [".htaccess", "php/admin.php", "php/admin-controller.php", "data/masters.json", "data/workers.json", "data/categories.json"];
const release = ".local/releases/remove-duplicate-nav-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");
async function connect() {
  const client = new ftp.Client(60000);
  await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
    secure: true, secureOptions: { rejectUnauthorized: true } });
  return client;
}
async function read(client, name) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(data, _, done) { chunks.push(Buffer.from(data)); done(); } }), name);
  return Buffer.concat(chunks);
}
async function optionalHash(client, name) {
  try { return sha(await read(client, name)); }
  catch (error) { if (error.code === 550) return null; throw error; }
}
async function local() {
  for (const site of Object.keys(markets)) {
    const root = "artifacts/" + site;
    const entries = ["index.html"];
    for (const name of await fs.readdir(root + "/public", { recursive: true })) {
      if (publicEntry(name) || /(?:^|\/)index\.php$/.test(name) && !/(?:^|\/)(admin|moderator|php|data)\//.test(name)) entries.push("public/" + name);
    }
    let changed = 0;
    for (const entry of entries) {
      const file = root + "/" + entry;
      const before = await fs.readFile(file, "utf8");
      const after = stripCrawlNavigation(before);
      if (after !== before) { await fs.writeFile(file, after); changed++; }
    }
    console.log(site + ": local duplicate navigation removed from " + changed + " entries");
  }
}
async function live() {
  const selected = process.argv.filter(arg => arg.startsWith("--site=")).map(arg => arg.slice(7));
  const sites = selected.length ? selected : Object.keys(markets);
  if (sites.some(site => !markets[site])) throw Error("Unknown site");
  const integerArg = (name, fallback) => {
    const value = process.argv.find(arg => arg.startsWith("--" + name + "="));
    const number = value ? Number(value.split("=")[1]) : fallback;
    if (!Number.isSafeInteger(number) || number < 0) throw Error("Invalid range");
    return number;
  };
  const start = integerArg("start", 0), shards = integerArg("shards", 1), shard = integerArg("shard", 0);
  if (shards < 1 || shards > 4 || shard >= shards || (start || shards > 1) && sites.length !== 1) throw Error("Invalid release range");
  const receipt = [];
  let receiptWrite = Promise.resolve();
  await fs.mkdir(release, { recursive: true });
  // Limit concurrency; each site gets one connection and its own fresh baseline.
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(4, sites.length) }, async () => {
    const client = await connect();
    try {
      while (cursor < sites.length) {
        const site = sites[cursor++], domain = markets[site], remoteRoot = "/" + domain + "/public_html/";
        const captured = ".local/releases/public-code-gate/baseline/" + domain;
        const names = new Set(["index.html"]);
        const capturedNames = await fs.readdir(captured, { recursive: true }).catch(error => {
          if (error.code === "ENOENT" && site === "mastrolavoro") {
            console.log(domain + ": no earlier page inventory; checking existing landing entry only");
            return [];
          }
          throw error;
        });
        for (const name of capturedNames) {
          if (publicEntry(name) || name === "index.php") names.add(name);
        }
        const protectedBefore = [];
        for (const file of protectedFiles) protectedBefore.push([file, await optionalHash(client, remoteRoot + file)]);
        let changed = 0, missing = 0;
        const entries = [...names].sort().filter((_, index) => index >= start && (index - start) % shards === shard);
        for (const name of entries) {
          const remote = remoteRoot + name;
          let before;
          try { before = await read(client, remote); }
          catch (error) { if (error.code === 550) { missing++; continue; } throw error; }
          const after = Buffer.from(stripCrawlNavigation(before.toString("utf8")));
          if (before.equals(after)) continue;
          if (!/<\/head>/i.test(before.toString("utf8"))) throw Error("Unrecognized public HTML: " + domain + "/" + name);
          const baseline = path.join(release, "baseline", domain, name);
          await fs.mkdir(path.dirname(baseline), { recursive: true });
          await fs.writeFile(baseline, before);
          if (sha(await read(client, remote)) !== sha(before)) throw Error("Live drift: " + domain + "/" + name);
          const stage = remote.replace(/\.(html|php)$/, ".nav-stage.$1");
          try {
            await client.uploadFrom(Readable.from(after), stage);
            if (sha(await read(client, stage)) !== sha(after)) throw Error("Stage mismatch: " + domain + "/" + name);
            if (sha(await read(client, remote)) !== sha(before)) throw Error("Live drift before promotion: " + domain + "/" + name);
            await client.rename(stage, remote);
            if (sha(await read(client, remote)) !== sha(after)) throw Error("Readback mismatch: " + domain + "/" + name);
          } finally { await client.remove(stage).catch(() => {}); }
          receipt.push({ domain, file: name, before: sha(before), after: sha(after) });
          const snapshot = JSON.stringify(receipt, null, 2);
          receiptWrite = receiptWrite.then(() => fs.writeFile(path.join(release, "receipt.json"), snapshot));
          await receiptWrite;
          changed++;
          if (changed % 40 === 0) console.log(domain + ": " + changed + " corrected entries");
        }
        for (const [file, expected] of protectedBefore) {
          if (await optionalHash(client, remoteRoot + file) !== expected) throw Error("Protected file changed: " + domain + "/" + file);
        }
        console.log(domain + ": COMPLETE; " + changed + " corrected, " + missing + " absent; protected files unchanged");
      }
    } finally { client.close(); }
  }));
  console.log("Receipt: " + release + "/receipt.json");
}
(process.argv.includes("--live") ? live() : local()).catch(error => {
  console.error(/password|credential|token|login/i.test(error.message) ? "FTPS failed; credentials not displayed." : error.message);
  process.exitCode = 1;
});
