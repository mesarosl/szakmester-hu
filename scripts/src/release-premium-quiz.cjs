/* Guarded UI-only release. Never copy PHP handlers, banks, account/profile data or bundles. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {Writable, Readable} = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const sites = ["szakmester.hu", "fachmeister.eu", "mojmajstor.eu", "masterbun.ro", "dobrymistrz.pl", "werkbijons.eu", "mastrolavoro.it"];
const version = "premium-exam-20261008-final";
const dir = ".local/releases/premium-quiz";
const hash = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
async function get(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({write(b, e, next) {chunks.push(Buffer.from(b));next();}}), remote);
  return Buffer.concat(chunks);
}
async function run() {
  const client = new ftp.Client(60000);
  const evidence = [];
  try {
    if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) throw Error("Existing FTPS configuration required");
    await client.access({host:process.env.FTP_HOST, user:process.env.FTP_USER, password:process.env.FTP_PASSWORD,
      secure:true, secureOptions:{rejectUnauthorized:true}});
    const assets = {};
    for (const f of ["css/job-seeker-tests-v1.css", "js/job-seeker-tests-ui-v1.js"]) {
      assets[f] = await fs.readFile(path.join("artifacts/szakmester/public", f));
    }
    for (const domain of sites) {
      const root = `/${domain}/public_html`;
      const listing = await client.list(root);
      const entries = listing.filter(f => ["index.html","index.php"].includes(f.name)).map(f => f.name);
      if (!entries.length && domain === "szakmester.hu") throw Error(`Missing public entry for ${domain}`);
      const changes = [];
      for (const name of entries) {
        const before = await get(client, `${root}/${name}`);
        const after = Buffer.from(before.toString().replace(
          /((?:js\/job-seeker-tests-ui-v1\.js|css\/job-seeker-tests-v1\.css))(?:\?[^"'<> ]*)?/g, `$1?v=${version}`));
        changes.push({name,before,after});
      }
      // Foreign sources are staged for parity without introducing untranslated test loaders.
      for (const [name, after] of Object.entries(assets)) {
        await client.ensureDir(`${root}/${path.dirname(name)}`);
        const parent = await client.list(`${root}/${path.dirname(name)}`);
        const exists = parent.some(f => f.name === path.basename(name));
        const before = exists ? await get(client, `${root}/${name}`) : null;
        changes.unshift({name,before,after});
      }
      for (const change of changes) {
        const save = path.join(dir,domain,"before",change.name);
        await fs.mkdir(path.dirname(save),{recursive:true});
        if (change.before) await fs.writeFile(save,change.before);
        if (change.before && hash(await get(client, `${root}/${change.name}`)) !== hash(change.before)) {
          throw Error(`Concurrent public-file change: ${domain}/${change.name}`);
        }
        if (!change.before || hash(change.before) !== hash(change.after)) {
          await client.uploadFrom(Readable.from(change.after),`${root}/${change.name}`);
        }
        if (hash(await get(client, `${root}/${change.name}`)) !== hash(change.after)) {
          throw Error(`Readback mismatch: ${domain}/${change.name}`);
        }
        evidence.push({domain,file:change.name,before:change.before?hash(change.before):null,after:hash(change.after),
          entryReferenceUpdated:entries.includes(change.name) && hash(change.before)!==hash(change.after)});
      }
      console.log(`${domain}: UI assets and existing entry references verified${entries.length ? "" : "; no public entry, not activated"}`);
    }
  } finally {
    client.close();
    await fs.mkdir(dir,{recursive:true});
    await fs.writeFile(path.join(dir,"evidence.json"),JSON.stringify(evidence,null,2));
  }
}
run().catch(() => {console.error("UI release failed; inspect saved evidence and preserve live data.");process.exitCode=1;});
