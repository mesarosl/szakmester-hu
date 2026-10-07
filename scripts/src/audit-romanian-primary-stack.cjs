/* Read-only production audit. Never copies private data or credentials. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const {connect, download} = require("./official-country-mirror.cjs");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const inventory = domain => JSON.parse(require("node:fs").readFileSync(`/tmp/${domain}-infrastructure-inventory.json`));
async function run() {
  const source = inventory("szakmester.hu");
  const target = new Map(inventory("masterbun.ro").map(row => [row.path, row]));
  const client = await connect();
  const manifest = [];
  const stage = "/tmp/romanian-primary-stack";
  try {
    for (const row of source) {
      // Immutable controller/view/assets only. Do not copy auth configuration,
      // protected JSON, SQL credentials, uploads, test endpoints or old stages.
      if (!/^(?:php|api|admin|js|css)\//.test(row.path)) continue;
      if (/^(?:php\/(?:test-mail|track)\.php)$|\.ad-stage-|\/(?:config|bootstrap)\.php$/.test(row.path)) continue;
      if (!/\.(?:php|js|css)$/.test(row.path)) continue;
      const bytes = await download(client, `/szakmester.hu/public_html/${row.path}`);
      const destination = path.join(stage, row.path);
      await fs.mkdir(path.dirname(destination), {recursive:true, mode:0o700});
      await fs.writeFile(destination, bytes, {mode:0o600});
      manifest.push({path:row.path,sourceSha256:sha(bytes),targetSha256:target.get(row.path)?.sha256 ?? null,
        sourceBytes:bytes.length,status:target.has(row.path) ? "existing-review-required" : "missing"});
    }
  } finally { client.close(); }
  await fs.writeFile(path.join(stage,"manifest.json"),JSON.stringify(manifest,null,2),{mode:0o600});
  const report = {
    source:"https://www.szakmester.hu",target:"https://www.masterbun.ro",
    mode:"read-only; production has not been changed",
    missingControllers:manifest.filter(row => row.path.endsWith(".php") && row.status==="missing").map(row => row.path),
    stagedImmutableFiles:manifest.length,
    excluded:"authentication configuration, private records, uploads, old releases, test and tracking endpoints",
  };
  await fs.mkdir(path.resolve(__dirname,"../../artifacts/masterbun/review"),{recursive:true});
  await fs.writeFile(path.resolve(__dirname,"../../artifacts/masterbun/review/production-stack-audit.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report));
}
if (require.main === module) run().catch(error => {console.error(error.message);process.exitCode=1;});
module.exports = {run};
