const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Readable } = require("node:stream");
const { connect, download } = require("../src/official-country-mirror.cjs");
const baseline = "/tmp/registration-baseline/szakmester.hu";
const publicDir = path.resolve("artifacts/szakmester/public");
const root = "/szakmester.hu/public_html";
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const activate = process.argv.includes("--activate");
const out = "/tmp/registration-release";
function replaceOnce(text, old, next) {
  if (text.split(old).length !== 2) throw Error("Release anchor not unique");
  return text.replace(old, next);
}
async function main() {
  const files = new Map();
  const sources = ["php/master-onboarding.php","php/master-onboarding-core.php","php/master-registration-core.php",
    "php/worker-account-core.php","php/master-suite-core.php","php/master-ads-eligibility.php",
    "admin/master-registration-controller.php","admin/master-registration-panel.php"];
  for (const file of sources) files.set(file, await fs.readFile(path.join(publicDir,file)));
  let admin = await fs.readFile(path.join(baseline,"admin/index.php"),"utf8");
  admin = replaceOnce(admin,"$tabPerms = [","$tabPerms = [\n    'master-registration' => 'admin_only',");
  const nav = `    <a href="?tab=master-ads" class="<?= $tab==='master-ads'?'active':'' ?>">`;
  admin = replaceOnce(admin,nav,`    <?php if (isAdmin()): ?><a href="?tab=master-registration" class="<?= $tab==='master-registration'?'active':'' ?>">Mesterregisztrációk és csomagok</a><?php endif; ?>\n` + nav);
  const view = "elseif ($tab === 'master-ads' && canDo('jobs')):";
  admin = replaceOnce(admin,view,`elseif ($tab === 'master-registration' && isAdmin()):\n  require __DIR__ . '/master-registration-controller.php';\n  require __DIR__ . '/master-registration-panel.php';\n?>\n<?php\n` + view);
  files.set("admin/index.php",Buffer.from(admin));
  const js = await fs.readFile(path.join(publicDir,"js/master-onboarding-form-v1.js"));
  const css = await fs.readFile(path.join(publicDir,"css/master-onboarding-form-v1.css"));
  const jsName = `js/master-onboarding-${sha(js).slice(0,16)}.js`;
  const cssName = `css/master-onboarding-${sha(css).slice(0,16)}.css`;
  files.set(jsName,js); files.set(cssName,css);
  files.set("js/master-onboarding-form-v1.js",js); files.set("css/master-onboarding-form-v1.css",css);
  let bootstrap = await fs.readFile(path.join(baseline,"js/master-onboarding-bootstrap-1771b8704e35723e.js"),"utf8");
  if (bootstrap.split("css/master-onboarding-349189013b6105c4.css").length !== 3) throw Error("Unexpected stylesheet bootstrap");
  bootstrap = bootstrap.replaceAll("css/master-onboarding-349189013b6105c4.css",cssName);
  bootstrap = replaceOnce(bootstrap,"js/master-onboarding-2e5ad35149119522.js",jsName);
  const bootstrapName = `js/master-onboarding-bootstrap-${sha(bootstrap).slice(0,16)}.js`;
  files.set(bootstrapName,Buffer.from(bootstrap));
  let html = await fs.readFile(path.join(baseline,"index.html"),"utf8");
  html = replaceOnce(html,'data-master-onboarding-bootstrap="1771b8704e35723e" src="/js/master-onboarding-bootstrap-1771b8704e35723e.js"',
    `data-master-onboarding-bootstrap="${sha(bootstrap).slice(0,16)}" src="/${bootstrapName}"`);
  files.set("index.html",Buffer.from(html));
  await fs.mkdir(out,{recursive:true,mode:0o700});
  for (const [file,bytes] of files) {
    await fs.mkdir(path.dirname(path.join(out,file)),{recursive:true,mode:0o700});
    await fs.writeFile(path.join(out,file),bytes,{mode:0o600});
  }
  if (!activate) { console.log("Staged "+files.size+" reviewed files. No live changes."); return; }
  const client = await connect();
  try {
    // First check EVERY reviewed existing baseline, before the first upload.
    for (const file of ["index.html","admin/index.php","php/master-onboarding.php","php/master-onboarding-core.php",
      "php/worker-account-core.php","php/master-suite-core.php","php/master-ads-eligibility.php"]) {
      const remote = await download(client,root+"/"+file);
      if (sha(remote) !== sha(await fs.readFile(path.join(baseline,file)))) throw Error("Live baseline changed: "+file);
    }
    for (const file of ["php/master-registration-core.php","admin/master-registration-controller.php","admin/master-registration-panel.php"]) {
      const listing = await client.list(root+"/"+path.posix.dirname(file));
      if (listing.some(entry => entry.name === path.posix.basename(file))) throw Error("New registration target unexpectedly exists: "+file);
    }
    // Dependencies first; entrypoint last. Private stores/configuration are never upload targets.
    for (const [file,bytes] of files) {
      const target = root+"/"+file, temporary = target+".registration-"+crypto.randomBytes(6).toString("hex");
      await client.uploadFrom(Readable.from(bytes),temporary);
      if (sha(await download(client,temporary)) !== sha(bytes)) throw Error("Readback failed: "+file);
      await client.rename(temporary,target);
      console.log("Verified: "+file);
    }
    console.log("Hungarian registration release complete; other country sites unchanged.");
  } finally { client.close(); }
}
main().catch(error => { console.error(error.message); process.exit(1); });
