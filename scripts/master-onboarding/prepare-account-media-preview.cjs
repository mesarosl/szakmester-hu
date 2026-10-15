"use strict";
// Review-only release. Never writes a production account, profile or application.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const sharp = require("../node_modules/sharp");
const QRCode = require("../../node_modules/.pnpm/qrcode-terminal@0.11.0/node_modules/qrcode-terminal/vendor/QRCode");
const QRLevel = require("../../node_modules/.pnpm/qrcode-terminal@0.11.0/node_modules/qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel");

const output = "generated-artifacts/master-account-preview-v2";
const folder = "mester-fiok-zene-20261015";
const remote = "/szakmester.hu/public_html/latvanytervek/" + folder;
const sampleUrl = "https://www.szakmester.hu/latvanytervek/mester-megjelenes-20261015/adatlap.html";
const escape = value => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

function qrSvg(x, y, size) {
  const qr = new QRCode(-1, QRLevel.H);
  qr.addData(sampleUrl); qr.make();
  const n = qr.getModuleCount(), unit = size / (n + 8);
  const squares = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (qr.isDark(r, c)) squares.push(`M${c + 4},${r + 4}h1v1h-1z`);
  }
  return `<g transform="translate(${x} ${y}) scale(${unit})"><rect width="${n + 8}" height="${n + 8}" fill="white"/><path d="${squares.join("")}" fill="#142b22"/></g>`;
}

function printSvg(title, subtitle, kind) {
  const hours = kind === "nyitvatartas"
    ? `<text x="60" y="235" font-size="27" font-weight="700">NYITVATARTÁS · MINTA</text>
       <text x="60" y="288" font-size="24">Hétfő–Péntek: 08:00–17:00</text>
       <text x="60" y="329" font-size="24">Szombat–Vasárnap: zárva</text>`
    : `<text x="60" y="248" font-size="${["huzni", "tolni"].includes(kind) ? 72 : 38}" font-weight="800">${escape(title)}</text>
       <text x="60" y="303" font-size="23">${escape(subtitle)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240mm" height="160mm" viewBox="0 0 960 640">
    <rect width="960" height="640" fill="#fffdf5"/><rect x="12" y="12" width="936" height="616" fill="none" stroke="#315a43" stroke-width="12"/>
    <g fill="#244a36" font-family="Arial,sans-serif"><rect x="40" y="40" width="880" height="96" fill="#244a36"/>
    <text x="62" y="104" font-size="54" font-weight="900" fill="white">SZAKMESTER<tspan baseline-shift="super" font-size="19">®</tspan></text>
    <text x="62" y="176" font-size="22" font-weight="700">Minta Víz- és Fűtésszerelés</text>${hours}
    <text x="60" y="414" font-size="25" font-weight="700">Nézze meg a hirdetésünket!</text>
    <text x="60" y="455" font-size="21">A QR-kód a kitalált bemutató adatlapra vezet.</text>
    <text x="60" y="548" font-size="17">MINTA · Nem valódi vállalkozás vagy jóváhagyott mesterkód.</text>
    <text x="60" y="581" font-size="17">szakmester.hu · A márkajelzés a nyomtatvány része.</text></g>
    ${qrSvg(638, 182, 274)}</svg>`;
}

async function prepare() {
  await fs.mkdir(output, { recursive: true });
  for (const dir of ["css", "js", "data"]) {
    await fs.cp("generated-artifacts/master-account-preview/" + dir, output + "/" + dir, { recursive: true });
  }
  // The current review source has an out-of-scope variable in the hours table.
  // Correct only this disposable copy; do not silently release the full live form.
  const formFile = output + "/js/master-onboarding-form-v1.js";
  const formSource = await fs.readFile(formFile, "utf8");
  await fs.writeFile(formFile, formSource.replace('data-hours-closed="${code}"', 'data-hours-closed="${listing.country}"'));
  let html = await fs.readFile("generated-artifacts/master-account-preview/fiok.html", "utf8");
  html = html.replace("</head>", '<link rel="stylesheet" href="./css/account-media-review.css"></head>')
    .replace('src="./js/master-onboarding-form-v1.js"', 'src="./js/master-onboarding-form-v1.js?review=music-2"')
    .replace("Belépés utáni mesterfiók – elkülönített mintaelőnézet", "Hirdetés, 50 zene és mintavideó – Szakmester mintaelőnézet")
    .replace("MINTAELŐNÉZET – BELÉPÉS UTÁNI MESTERFIÓK", "MINTAELŐNÉZET – HIRDETÉS, 50 ZENE ÉS VIDEÓ")
    .replace('<button id="show-account"', '<a href="#zene">50 zene meghallgatása</a><a href="#videominta">Mintavideó</a><a href="#letoltes">Saját videó</a><a href="#nyomtatas">QR-minták</a><button id="show-account"')
    .replace("</body>", '<script src="./js/music-catalog.js"></script><script src="./js/account-media-review.js"></script></body>');
  await fs.writeFile(output + "/fiok.html", html);
  const bootFile = output + "/js/account-preview-boot.js";
  let boot = await fs.readFile(bootFile, "utf8");
  boot = boot.replace("if (!link) return;", `if (!link) return;
    const destination = new URL(link.href, location.href);
    if (destination.protocol === "blob:" || (destination.origin === location.origin &&
        destination.pathname.startsWith(new URL("./", location.href).pathname))) return;`);
  await fs.writeFile(bootFile, boot);
  for (const extension of ["js", "css"]) {
    await fs.copyFile(`scripts/master-onboarding/account-media-review.${extension}`, `${output}/${extension}/account-media-review.${extension}`);
  }
  const catalog = JSON.parse(await fs.readFile("scripts/master-onboarding/review-music-catalog.json", "utf8"));
  if (catalog.length !== 50 || new Set(catalog.map(row => row.id)).size !== 50) throw Error("Expected exactly 50 unique music tracks");
  for (const track of catalog) {
    if (!/^music\/[a-z]+-[1-5]\.mp3$/.test(track.file)) throw Error("Unsafe track path");
    const stat = await fs.stat(output + "/" + track.file);
    if (stat.size < 40000) throw Error("Missing or empty actual audio: " + track.id);
  }
  await fs.writeFile(output + "/js/music-catalog.js",
    "window.accountMusicCatalog=" + JSON.stringify(catalog.map(({ prompt, ...track }) => track)).replace(/</g, "\\u003c") + ";\n");
  await fs.mkdir(output + "/images", { recursive: true });
  const images = [
    "artifacts/szakmester/public/images/prof-vizszerelo.png",
    "artifacts/szakmester/public/images/category-scenes/szakmester-magyarorszag-haz-es-lakas-mesterei-640.webp",
    "artifacts/szakmester/public/images/prof-villanyszerelo.png",
  ];
  for (let i = 0; i < images.length; i++) {
    await sharp(images[i]).resize(960, 640, { fit: "cover" }).webp({ quality: 82 }).toFile(`${output}/images/reference-${i + 1}.webp`);
  }
  await fs.mkdir(output + "/print", { recursive: true });
  const templates = [
    ["auto", "Mester a közelben", "Autóra és szélvédőre · bemutatóminta"],
    ["kirakat", "Üdvözöljük!", "Kirakatra és üzletbe · bemutatóminta"],
    ["nyitvatartas", "Nyitvatartás", "Üzletünk nyitvatartása · bemutatóminta"],
    ["huzni", "HÚZNI", "Ajtóra ragasztható · bemutatóminta"],
    ["tolni", "TOLNI", "Ajtóra ragasztható · bemutatóminta"],
  ];
  for (const [id, title, subtitle] of templates) {
    const svg = printSvg(title, subtitle, id);
    await fs.writeFile(`${output}/print/${id}.svg`, svg);
    await sharp(Buffer.from(svg)).resize(1800).png().toFile(`${output}/print/${id}.png`);
  }
  await fs.writeFile(output + "/print/index.html", `<!doctype html><html lang="hu"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
    <title>Szakmester – nyomtatható QR-minták</title><style>
    body{font:16px/1.6 system-ui;background:#eef5e8;color:#244a36;margin:24px}
    main{max-width:960px;margin:auto}img{max-width:100%;height:auto}section{break-inside:avoid;margin:32px 0}
    a,button{display:inline-block;padding:10px 16px;border:1px solid #315a43;background:white;color:#244a36;margin:4px;font:inherit}
    @media print{body{margin:0;background:white}.controls,h1,.notice,section h2,section a{display:none}section{break-after:page;margin:0}img{width:100%}}
    </style><main><div class="controls"><a href="../fiok.html#nyomtatas">Vissza a fiókhoz</a>
    <button onclick="window.print()">Nyomtatás / Mentés PDF-ként</button></div><h1>Letölthető QR-nyomtatványok</h1>
    <p class="notice">Mind az öt kitalált bemutatóminta. A QR-kód a bemutató adatlapra vezet, nem valódi mesterhez.
    A logó képi eltávolítása nem észlelhető automatikusan. A minták nem másolásvédettek.</p>
    ${templates.map(([id, title]) => `<section><h2>${escape(title)}</h2><img src="${id}.svg" alt="${escape(title)} QR-minta">
      <a href="${id}.svg" download>Szerkeszthető SVG letöltése</a><a href="${id}.png" download>PNG letöltése</a></section>`).join("")}</main></html>`);
  console.log("Prepared 50 actual audio tracks, isolated account UI and five downloadable branded QR samples.");
}

async function walk(dir, prefix = "") {
  const result = [];
  for (const row of await fs.readdir(dir, { withFileTypes: true })) {
    const name = path.posix.join(prefix, row.name);
    if (row.isDirectory()) result.push(...await walk(path.join(dir, row.name), name));
    else result.push(name);
  }
  return result;
}

async function upload() {
  let client = await connect();
  const from = process.argv.find(arg => arg.startsWith("--from="))?.slice(7);
  const onlyFiles = process.argv.filter(arg => arg.startsWith("--file=")).map(arg => arg.slice(7));
  let resumed = !from;
  try {
    for (const file of await walk(output)) {
      if (onlyFiles.length && !onlyFiles.includes(file)) continue;
      if (file === from) resumed = true;
      if (!resumed) continue;
      const bytes = await fs.readFile(output + "/" + file), target = remote + "/" + file;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const before = await read(client, target);
          if (before && sha(before) === sha(bytes)) break;
          if (before && !process.argv.includes("--replace-preview")) throw Error("Different preview file exists: " + file);
          await client.ensureDir(path.posix.dirname(target));
          await client.uploadFrom(Readable.from(bytes), target);
          if (sha(await read(client, target)) !== sha(bytes)) throw Error("Upload checksum mismatch: " + file);
          console.log("Verified " + file);
          break;
        } catch (error) {
          if (attempt === 2 || /Different preview/.test(error.message)) throw error;
          console.log("Reconnecting for " + file);
          client.close();
          client = await connect();
        }
      }
    }
  } finally { client.close(); }
  console.log("https://www.szakmester.hu/latvanytervek/" + folder + "/fiok.html#zene");
}

(async () => {
  await prepare();
  if (process.argv.includes("--upload")) await upload();
})().catch(error => { console.error(error.message); process.exitCode = 1; });
