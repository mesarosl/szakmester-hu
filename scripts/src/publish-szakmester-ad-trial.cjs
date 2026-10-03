/* Narrow prototype release: preserve live PHP and all protected admin data. */
const fs = require("node:fs/promises");
const crypto = require("node:crypto");
const { Readable, Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const root = "/szakmester.hu/public_html/";
const baselineDir = "/tmp/szakmester-ad-trial-baseline";
const apply = process.argv.includes("--apply");
const replacements = [
  ['<link rel="stylesheet" href="/css/banner-studio.css?v=1"></head>',
   '<link rel="stylesheet" href="/css/banner-studio.css?v=1"><link rel="stylesheet" href="/css/ad-slider-trial.css?v=1"></head>'],
  ['<script defer src="/js/banner-studio-text.js?v=1"></script><script defer src="/js/banner-studio-live.js?v=1"></script></body>',
   '<script defer src="/js/banner-studio-text.js?v=1"></script><script defer src="/js/ad-slider-trial.js?v=1"></script><script defer src="/js/banner-studio-live.js?v=trial-1"></script></body>'],
];
async function main() {
  const hashes = JSON.parse(await fs.readFile(baselineDir + "/hashes.json", "utf8"));
  const originalPhp = await fs.readFile(baselineDir + "/index.php");
  if (sha(originalPhp) !== hashes["index.php"]) throw Error("Invalid reviewed PHP baseline");
  let php = originalPhp.toString("utf8");
  for (const [before, after] of replacements) {
    if (php.split(before).length !== 2) throw Error("Live banner injection anchor is not unique");
    php = php.replace(before, after);
  }
  await fs.writeFile(baselineDir + "/index-trial.php", php);
  const files = [
    { remote: "js/ad-slider-trial.js", bytes: await fs.readFile("artifacts/szakmester/public/js/ad-slider-trial.js") },
    { remote: "css/ad-slider-trial.css", bytes: await fs.readFile("artifacts/szakmester/public/css/ad-slider-trial.css") },
    { remote: "js/banner-studio-live.js", bytes: await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js") },
    { remote: "index.php", bytes: Buffer.from(php) },
  ];
  if (!apply) { console.log("Prepared four-target release; only two live PHP asset injections change."); return; }
  const client = new ftp.Client(45000);
  const read = async remote => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(b, _, done) { chunks.push(b); done(); } }), root + remote);
    return Buffer.concat(chunks);
  };
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const file of files) {
      const list = await client.list(root + file.remote.split("/").slice(0, -1).join("/"));
      const exists = list.some(entry => entry.name === file.remote.split("/").pop());
      if (!hashes[file.remote] && exists) throw Error("New target is already occupied: " + file.remote);
      if (hashes[file.remote] && (!exists || sha(await read(file.remote)) !== hashes[file.remote])) throw Error("Live baseline changed: " + file.remote);
    }
    for (const file of files) {
      file.stage = file.remote + ".adtrial.tmp";
      await client.uploadFrom(Readable.from([file.bytes]), root + file.stage);
      if (sha(await read(file.stage)) !== sha(file.bytes)) throw Error("Staged readback failed");
    }
    for (const file of files) {
      if (hashes[file.remote] && sha(await read(file.remote)) !== hashes[file.remote]) throw Error("Concurrent live change: " + file.remote);
      await client.rename(root + file.stage, root + file.remote);
      if (sha(await read(file.remote)) !== sha(file.bytes)) throw Error("Published readback failed");
    }
    console.log("Four verified code files published; admin records and existing frontend bundle untouched.");
  } finally { client.close(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });