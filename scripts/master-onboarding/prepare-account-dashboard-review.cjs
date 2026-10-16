"use strict";
// Copies the existing real form into a separate layout review; never changes live account code.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const sharp = require("../node_modules/sharp");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const root = "generated-artifacts/master-account-preview-v2";
const sandbox = "artifacts/mockup-sandbox/public/reviews/master-account";
const release = ["js/account-dashboard-review.js", "js/account-print-review-bridge.js", "js/imported-door-account.js", "css/account-dashboard-review.css", "images/szakmester-logo.png", "images/qr-demo.svg", "fiok-attekintes.html"];
const remote = "/szakmester.hu/public_html/latvanytervek/mester-fiok-zene-20261015";

async function prepare() {
  let html = await fs.readFile(root + "/fiok.html", "utf8");
  const preparedPrint = await fs.readFile(root + "/print/latvanyterv.html", "utf8");
  const qrData = preparedPrint.match(/window\.doorQrData=(\{.*?\});<\/script>/)?.[1];
  if (!qrData) throw Error("Prepared door QR matrix is missing");
  const doorBrandLogo = "data:image/png;base64," + (await fs.readFile(root + "/images/szakmester-logo.png")).toString("base64");
  html = html.replace(/<title>[^<]*<\/title>/, "<title>Belépés utáni mesterfiók – teljes oldalelrendezés</title>")
    .replace("</head>", `<link rel="stylesheet" href="./css/account-dashboard-review.css"><link rel="stylesheet" href="./print/imported-door-templates.css?v=master-colors"><script>window.doorQrData=${qrData};window.SzakmesterDoorBrandLogo=${JSON.stringify(doorBrandLogo)};</script></head>`)
    .replace("</body>", '<script src="./js/account-dashboard-review.js"></script><script src="./js/account-print-review-bridge.js"></script><script src="./print/pdf-lib.min.js"></script><script src="./print/door-qr-core.js"></script><script src="./print/imported-master-data.js"></script><script src="./print/imported-door-colors.js"></script><script src="./print/imported-door-templates.js?v=master-colors-no-arrow"></script><script src="./print/imported-door-tools.js?v=master-colors"></script><script src="./js/imported-door-account.js"></script></body>');
  html = html.replace('    <header class="review-bar">', '    <details class="review-tools"><summary>Bemutató beállításai · mintaadatok, nincs valódi mentés</summary><header class="review-bar">')
    .replace('    </header>\n    <div id="account-preview">', '    </header></details>\n    <div id="account-preview">');
  await fs.writeFile(root + "/fiok-attekintes.html", html);
  for (const ext of ["js", "css"]) {
    await fs.copyFile(`scripts/master-onboarding/account-dashboard-review.${ext}`, `${root}/${ext}/account-dashboard-review.${ext}`);
  }
  await fs.copyFile("scripts/master-onboarding/account-print-review-bridge.js", root + "/js/account-print-review-bridge.js");
  await fs.copyFile("scripts/master-onboarding/imported-door-account.js", root + "/js/imported-door-account.js");
  await sharp("artifacts/szakmester/public/assets/logos/szakmester_light.png").trim().resize({ width: 450 }).png().toFile(root + "/images/szakmester-logo.png");
  const qrPoster = await fs.readFile(root + "/print/nyitvatartas.svg", "utf8");
  const qrGroup = qrPoster.match(/<g transform="translate\(638 182\)[\s\S]*?<\/g>/)?.[0];
  if (!qrGroup) throw Error("Actual demo QR matrix is missing");
  await fs.writeFile(root + "/images/qr-demo.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="638 182 274 274">${qrGroup}</svg>`);
  // Extraction baseline uses the original actual custom-element source and its styles.
  await fs.mkdir(sandbox, { recursive: true });
  for (const folder of ["js", "css", "data", "images"]) {
    await fs.cp(root + "/" + folder, sandbox + "/" + folder, { recursive: true });
  }
  await fs.copyFile(root + "/fiok.html", sandbox + "/fiok.html");
  await fs.copyFile(root + "/fiok-attekintes.html", sandbox + "/fiok-attekintes.html");
  await fs.mkdir(sandbox + "/print", { recursive: true });
  await fs.copyFile(root + "/print/latvanyterv.html", sandbox + "/print/latvanyterv.html");
  for (const file of ["imported-master-data.js", "imported-door-colors.js", "door-qr-core.js", "imported-door-templates.js", "imported-door-templates.css", "imported-door-tools.js", "pdf-lib.min.js"]) {
    await fs.copyFile(root + "/print/" + file, sandbox + "/print/" + file);
  }
  const catalog = JSON.parse(await fs.readFile("scripts/master-onboarding/review-music-catalog.json", "utf8"));
  await fs.writeFile(sandbox + "/js/music-catalog.js", "window.accountMusicCatalog=" + JSON.stringify(catalog.map(({prompt, ...track}) => ({
    ...track, file: "https://www.szakmester.hu/latvanytervek/mester-fiok-zene-20261015/" + track.file
  }))).replace(/</g, "\\u003c") + ";");
  console.log("Prepared independent full-account review and extracted current baseline");
}
async function upload() {
  let client = await connect();
  try {
    for (const file of release) {
      const bytes = await fs.readFile(root + "/" + file), target = remote + "/" + file;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const previous = await read(client, target);
          if (!previous || sha(previous) !== sha(bytes)) {
            await client.ensureDir(path.posix.dirname(target));
            await client.uploadFrom(Readable.from(bytes), target);
          }
          if (sha(await read(client, target)) !== sha(bytes)) throw Error("Review checksum mismatch");
          console.log("Verified " + file);
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          client.close(); client = await connect();
        }
      }
    }
  } finally { client.close(); }
  console.log("https://www.szakmester.hu/latvanytervek/mester-fiok-zene-20261015/fiok-attekintes.html");
}
(async () => { await prepare(); if (process.argv.includes("--upload")) await upload(); })()
  .catch(error => { console.error(error.message); process.exitCode = 1; });
