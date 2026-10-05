const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const ROOT = path.resolve(__dirname, "../..");
const SITES = {
  szakmester: "szakmester.hu", fachmeister: "fachmeister.eu", mojmajstor: "mojmajstor.eu",
  werkbijons: "werkbijons.eu", masterbun: "masterbun.ro", dobrymistrz: "dobrymistrz.pl", mastrolavoro: "mastrolavoro.it",
};
const hash = content => crypto.createHash("sha256").update(content).digest("hex").slice(0, 12);
async function build() {
  const css = await fs.readFile(path.join(ROOT, "scripts/templates/tips-paper-theme.css"));
  const js = Buffer.concat([
    await fs.readFile(path.join(ROOT, "scripts/templates/tips-paper-theme.js")),
    Buffer.from("\n"),
    await fs.readFile(path.join(ROOT, "scripts/templates/tips-home-notes.js")),
  ]);
  const refs = { css: `css/tips-paper-theme-${hash(css)}.css`, js: `js/tips-paper-theme-${hash(js)}.js` };
  for (const [site, domain] of Object.entries(SITES)) {
    const publicDir = path.join(ROOT, "artifacts", site, "public");
    for (const [type, bytes] of [["css", css], ["js", js]]) {
      await fs.mkdir(path.dirname(path.join(publicDir, refs[type])), { recursive: true });
      await fs.writeFile(path.join(publicDir, refs[type]), bytes);
    }
    await fs.writeFile(path.join(publicDir, "tips-paper-theme-manifest.json"), JSON.stringify({ domain, ...refs }, null, 2));
    const loader = `/* Scoped tips theme, resolved relative to the owning artifact. */\n(()=>{const s=document.currentScript;if(!s)return;const base=new URL("../",s.src);const css=document.createElement("link");css.rel="stylesheet";css.href=new URL(${JSON.stringify(refs.css)},base);document.head.append(css);const js=document.createElement("script");js.src=new URL(${JSON.stringify(refs.js)},base);js.defer=true;document.body.append(js)})();\n`;
    await fs.writeFile(path.join(publicDir, "js/tips-paper-theme-loader.js"), loader);
  }
  console.log(JSON.stringify(refs));
}
if (require.main === module) build().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { SITES, ROOT, build };