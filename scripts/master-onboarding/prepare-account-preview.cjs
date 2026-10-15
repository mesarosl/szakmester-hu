"use strict";
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const folder = "mester-fiok-attekintes-20261015";
const destination = "/szakmester.hu/public_html/latvanytervek/" + folder;
const output = "generated-artifacts/master-account-preview";

(async () => {
  const assets = [
    "js/master-onboarding-form-v1.js", "css/master-onboarding-form-v1.css",
    "js/advertiser-details-v1.js", "css/advertiser-details-v1.css",
    "data/advertiser-details-locales.json",
  ];
  const files = new Map();
  for (const file of assets) files.set(file, await fs.readFile("artifacts/szakmester/public/" + file));
  const categories = JSON.parse(await fs.readFile("artifacts/szakmester/public/data/categories.json", "utf8"));
  const boot = await fs.readFile("scripts/master-onboarding/account-preview-boot.js", "utf8");
  files.set("js/account-preview-boot.js", Buffer.from(boot));
  const guard = `
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input,options={}) => {
      const url=new URL(typeof input==="string"?input:input.url||String(input),location.href);
      const ownDirectory=new URL("./",location.href).pathname;
      if(url.origin===location.origin && url.pathname.startsWith(ownDirectory)
        && url.pathname.endsWith("/data/advertiser-details-locales.json") && (!options.method||options.method==="GET"))
        return originalFetch(url.href,{...options,credentials:"omit"});
      return Promise.reject(new Error("Mintaelőnézet: valódi fiókműveletek letiltva."));
    };
    window.accountPreviewCategories=${JSON.stringify(categories).replace(/</g, "\\u003c")};
  `;
  files.set("fiok.html", Buffer.from(`<!doctype html><html lang="hu"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive">
    <title>Belépés utáni mesterfiók – elkülönített mintaelőnézet</title>
    <style>
      body{margin:0;background:#eef5e8}
      .review-bar{font:15px/1.55 system-ui,sans-serif;background:#fff9dc;color:#24382b;padding:18px 24px;border-bottom:2px solid #a3ad88}
      .review-bar p{margin:5px 0 12px}.review-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .review-bar button,.review-bar a,.review-bar select{font:inherit;color:#203638;background:white;border:1px solid #7b9475;padding:9px 12px;cursor:pointer;border-radius:0;text-decoration:none}
      .review-bar label{font-weight:700}.review-bar #review-message:empty{display:none}
      #review-message{padding:12px;border:1px solid #bc8a3d;background:#fff}
      #fiok{scroll-margin-top:16px}
    </style><script>${guard}</script></head><body>
    <header class="review-bar">
      <strong>MINTAELŐNÉZET – BELÉPÉS UTÁNI MESTERFIÓK</strong>
      <p>A meglévő felület kitalált mintafiókkal. Ez nem valódi belépés, és nem végzi el a mentést, beküldést vagy törlést. Ne írjon be valódi személyes adatot. Az alábbi sárga sáv a bemutató navigációja, nem az éles fiók menüje.</p>
      <div class="review-controls">
        <button id="show-account" type="button">Belépés utáni fiók</button>
        <label>Mintaállapot: <select id="demo-plan"><option value="profi">Jóváhagyott Profi</option><option value="maximalista">Jóváhagyott Maximalista</option><option value="minimalista">Jóváhagyott Minimalista</option><option value="pending">Jóváhagyásra vár</option></select></label>
        <button type="button" data-review-step="1">Privát cégadatok</button>
        <button type="button" data-review-step="2">Csomag</button>
        <button type="button" data-review-step="3">Hirdetés és országok hozzáadása</button>
        <button type="button" data-review-step="3" data-review-part="sos">SOS-adatok az űrlapon</button>
        <button type="button" data-review-step="4">Képek</button>
        <button type="button" data-review-step="5">Áttekintés</button>
        <a href="../mester-megjelenes-20261015/adatlap.html" target="_blank" rel="noopener">Hogyan jelenik meg a hirdetésem az oldalon?</a>
      </div>
      <p id="review-message" role="status"></p>
    </header>
    <div id="account-preview"></div>
    <script src="./js/master-onboarding-form-v1.js"></script>
    <script src="./js/account-preview-boot.js"></script>
    </body></html>`));
  for (const [file, data] of files) {
    await fs.mkdir(output + "/" + file.split("/").slice(0, -1).join("/"), { recursive: true });
    await fs.writeFile(output + "/" + file, data);
  }
  if (!process.argv.includes("--upload")) { console.log("Account-only preview prepared."); return; }
  const client = await connect();
  try {
    for (const [file, bytes] of files) {
      const full = destination + "/" + file;
      const before = await read(client, full);
      if (before && !before.equals(bytes)) throw Error("Existing different preview not overwritten: " + file);
      await client.ensureDir(full.slice(0, full.lastIndexOf("/")));
      await client.uploadFrom(Readable.from(bytes), full);
      if (sha(await read(client, full)) !== sha(bytes)) throw Error("Checksum mismatch: " + file);
    }
  } finally { client.close(); }
  console.log("Verified isolated account preview: https://www.szakmester.hu/latvanytervek/" + folder + "/fiok.html");
})().catch(error => { console.error(error.message); process.exitCode = 1; });
