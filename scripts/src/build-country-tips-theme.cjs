const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ROOT = path.resolve(__dirname, "../..");
const SITES = {
  szakmester: "szakmester.hu", fachmeister: "fachmeister.eu", mojmajstor: "mojmajstor.eu",
  werkbijons: "werkbijons.eu", masterbun: "masterbun.ro", dobrymistrz: "dobrymistrz.pl", mastrolavoro: "mastrolavoro.it",
};
const hash = content => crypto.createHash("sha256").update(content).digest("hex").slice(0, 12);
const standalone = { masterbun: ["sfaturi", "ro"], dobrymistrz: ["porady", "pl"], mastrolavoro: ["consigli", "it"] };
const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
async function build() {
  const css = await fs.readFile(path.join(ROOT, "scripts/templates/tips-paper-theme.css"));
  const js = Buffer.concat([
    await fs.readFile(path.join(ROOT, "scripts/templates/tips-paper-theme.js")),
    Buffer.from("\n"),
    await fs.readFile(path.join(ROOT, "scripts/templates/tips-home-notes.js")),
  ]);
  const refs = { css: `css/tips-paper-theme-${hash(css)}.css`, js: `js/tips-paper-theme-${hash(js)}.js` };
  const template = await fs.readFile(path.join(ROOT, "scripts/templates/tips-home-notes.js"), "utf8");
  let copy;
  require("node:vm").runInNewContext(template.slice(0, template.indexOf("  const source =")) + "capture(copy);})();",
    { capture: data => { copy = data; } });
  for (const [site, domain] of Object.entries(SITES)) {
    const publicDir = path.join(ROOT, "artifacts", site, "public");
    for (const [type, bytes] of [["css", css], ["js", js]]) {
      await fs.mkdir(path.dirname(path.join(publicDir, refs[type])), { recursive: true });
      await fs.writeFile(path.join(publicDir, refs[type]), bytes);
    }
    const pages = [];
    if (standalone[site]) {
      const [route, locale] = standalone[site], data = copy[locale];
      const cards = data[2].map((note, i) => `<article data-tips-paper-card="true" class="tips-home-note"><span class="tips-home-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><p class="tips-home-category">${escape(note[0])}</p><h3>${escape(note[1])}</h3><p class="tips-home-excerpt">${escape(note[2])}</p></article>`).join("\n");
      const document = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(data[0])} | ${domain}</title><meta name="description" content="${escape(data[1])}"><meta name="robots" content="index, follow"><link rel="canonical" href="https://www.${domain}/${route}/"><link rel="stylesheet" href="../${refs.css}"><style>body{margin:0;background:#f8fafc;color:#0f1f4a;font-family:system-ui,sans-serif}header,main,footer{max-width:1200px;margin:auto;padding:24px}a{color:inherit}header>a{font-size:24px;font-weight:800}h1{font-size:32px}footer{border-top:1px solid #e2e8f0}</style></head><body data-tips-short-guide-page="true"><aside style="padding:12px 18px;background:#fff8e9;text-align:center">${escape(require("../crawler-access/policy.cjs").text[site])}</aside><header><a href="../">${domain}</a></header><main><h1>${escape(data[0])}</h1><p>${escape(data[1])}</p><section class="country-home-notes-section" data-tips-short-guide="true"><div data-country-tip-notes="true" data-notes-route="/${route}" data-tips-paper-grid="true" lang="${locale}">${cards}</div></section></main><footer><a href="../">${domain}</a></footer><script defer src="../${refs.js}"></script></body></html>\n`;
      const filename = `${route}/index.html`;
      await fs.mkdir(path.join(publicDir, route), {recursive:true});
      await fs.writeFile(path.join(publicDir, filename), document);
      pages.push({ file: filename, sha256: crypto.createHash("sha256").update(document).digest("hex"), route: `/${route}/` });
      const sitemap = path.join(publicDir, "sitemap.xml");
      const xml = await fs.readFile(sitemap, "utf8");
      const url = `https://www.${domain}/${route}/`;
      if (!xml.includes(`<loc>${url}</loc>`)) await fs.writeFile(sitemap, xml.replace("</urlset>", `  <url><loc>${url}</loc></url>\n</urlset>`));
    }
    await fs.writeFile(path.join(publicDir, "tips-paper-theme-manifest.json"), JSON.stringify({ domain, ...refs, pages }, null, 2));
    const loader = `/* Scoped tips theme, resolved relative to the owning artifact. */\n(()=>{const s=document.currentScript;if(!s)return;const base=new URL("../",s.src);const css=document.createElement("link");css.rel="stylesheet";css.href=new URL(${JSON.stringify(refs.css)},base);document.head.append(css);const js=document.createElement("script");js.src=new URL(${JSON.stringify(refs.js)},base);js.defer=true;document.body.append(js)})();\n`;
    await fs.writeFile(path.join(publicDir, "js/tips-paper-theme-loader.js"), loader);
    const entry = path.join(ROOT, "artifacts", site, "index.html");
    let html = await fs.readFile(entry, "utf8");
    if (!html.includes("tips-paper-theme-loader.js")) html = html.replace("</head>", '<script defer src="%BASE_URL%js/tips-paper-theme-loader.js"></script>\n</head>');
    await fs.writeFile(entry, html);
    await fs.writeFile(path.join(ROOT, "artifacts", site, "TIPS_SHORT_GUIDE.md"),
      `# ${domain} – főoldali rövid tippek a külön Tippek és trükkök részben\n\nA meglévő hat jóváhagyott főoldali tanács címe és rövid leírása a helyi nyelvű tipplista-oldalon is látható. Nem új admincikkek és nem helyettesítik a közzétett cikkeket. A részletes cikkoldal, adminadatok, menük és jelentkezési szünet változatlanok.\n\n`+
      (site==="mastrolavoro"?"Helyben előkészítve, DNS/belépőoldal hiányában nincs éles aktiválás.\n":"Loopia-éles átvezetés: csak saját tips-stílus/script tagek, tartalomhashes közös assetek; román/lengyel külön, nyilvános információs tipplap, piactér-aktiválás nélkül.\n"));
  }
  console.log(JSON.stringify(refs));
}
if (require.main === module) build().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { SITES, ROOT, build };