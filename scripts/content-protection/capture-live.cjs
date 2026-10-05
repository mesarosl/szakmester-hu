const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const net = require("node:net");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const markets = require("./markets.cjs");
const digest = value => crypto.createHash("sha256").update(value).digest("hex");

async function capture() {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), "content-protection-live-"));
  await fs.chmod(folder, 0o700);
  const client = new ftp.Client(30000);
  const report = { folder, sites: [] };
  let outgoingIp = "";
  try {
    outgoingIp = (await (await fetch("https://api.ipify.org", { signal: AbortSignal.timeout(8000) })).text()).trim();
    if (!net.isIP(outgoingIp)) outgoingIp = "";
  } catch (_) {}
  const read = async remote => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
    return Buffer.concat(chunks);
  };
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
      password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const [site, domain] of Object.entries(markets)) {
      const base = "/" + domain + "/public_html";
      const local = path.join(folder, site);
      await fs.mkdir(local, { mode: 0o700 });
      await client.cd(base);
      const items = await client.list(base);
      const row = { site, domain, files: {}, rootEntries: items.map(item => item.name), probe: null };
      for (const name of ["index.php", "index.html", ".htaccess"]) {
        if (!items.some(item => item.name === name && item.isFile)) { row.files[name] = null; continue; }
        const bytes = await read(base + "/" + name);
        await fs.writeFile(path.join(local, name), bytes, { mode: 0o600 });
        row.files[name] = { hash: digest(bytes), bytes: bytes.length };
      }
      for (const file of await fs.readdir(path.join(__dirname, "module"))) {
        const bytes = await read(base + "/php/content-protection/" + file);
        await fs.mkdir(path.join(local, "module"), { recursive: true, mode: 0o700 });
        await fs.writeFile(path.join(local, "module", file), bytes, { mode: 0o600 });
        row.files["module/" + file] = { hash: digest(bytes), bytes: bytes.length };
      }
      if (site !== "mastrolavoro") {
        const salt = crypto.randomBytes(24).toString("hex");
        const name = "cp-check-" + crypto.randomBytes(16).toString("hex") + ".php";
        const destination = base + "/php/" + name;
        const localProbe = path.join(local, "probe.php");
        const code = Buffer.from(`<?php
declare(strict_types=1);
if(time()>${Math.floor(Date.now()/1000)+180}){http_response_code(404);exit;}
header('Content-Type: application/json');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
$ip=(string)($_SERVER['REMOTE_ADDR']??'');
$root=dirname(__DIR__,2).'/private-data/content-protection';
require_once __DIR__.'/content-protection/RateLimiter.php';
$ready=false;
try{$limiter=new \\Szakmester\\Security\\RateLimiter($root,10,1,60,(string)$_SERVER['DOCUMENT_ROOT']);$limiter->check($ip);$ready=true;}catch(Throwable){}
echo json_encode(['fingerprint'=>hash_hmac('sha256',$ip,'${salt}'),
'publicIp'=>filter_var($ip,FILTER_VALIDATE_IP,FILTER_FLAG_NO_PRIV_RANGE|FILTER_FLAG_NO_RES_RANGE)!==false,
'storeReady'=>$ready,'php'=>PHP_VERSION,'sqlite'=>extension_loaded('pdo_sqlite'),
'forwardedPresent'=>isset($_SERVER['HTTP_X_FORWARDED_FOR']),'realIpPresent'=>isset($_SERVER['HTTP_X_REAL_IP'])]);
`);
        await fs.writeFile(localProbe, code, { mode: 0o600 });
        try {
          await client.uploadFrom(localProbe, destination);
          if (digest(await read(destination)) !== digest(code)) throw new Error("Probe byte mismatch");
          const url = "https://www." + domain + "/php/" + name;
          const first = await (await fetch(url, { signal: AbortSignal.timeout(12000) })).json();
          const second = await (await fetch(url, { headers: { "X-Forwarded-For": "192.0.2.222", "X-Real-IP": "192.0.2.222" },
            signal: AbortSignal.timeout(12000) })).json();
          row.probe = {
            publicIp: first.publicIp, senderMatches: outgoingIp !== "" && first.fingerprint === crypto.createHmac("sha256", salt).update(outgoingIp).digest("hex"),
            spoofIgnored: first.fingerprint === second.fingerprint, storeReady: first.storeReady,
            php: first.php, sqlite: first.sqlite, forwardedPresent: first.forwardedPresent, realIpPresent: first.realIpPresent,
          };
        } finally {
          await client.remove(destination);
          await fs.unlink(localProbe);
        }
      }
      report.sites.push(row);
      console.log(JSON.stringify({ site, entry: row.files["index.php"] ? "PHP" : row.files["index.html"] ? "HTML" : "none",
        rootDirectories: items.filter(item => item.isDirectory).map(item => item.name).slice(0,16),
        htaccess: !!row.files[".htaccess"], probe: row.probe }));
    }
    await fs.writeFile(path.join(folder, "manifest.json"), JSON.stringify(report, null, 2), { mode: 0o600 });
    console.log("Private baseline: " + folder);
  } finally { client.close(); }
}
capture().catch(() => { console.error("Live capture failed; no routing or entry pages changed."); process.exitCode = 1; });
