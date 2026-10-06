const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("../node_modules/sharp");
const { SITES, ROOT } = require("./build-country-tips-theme.cjs");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
async function build() {
  const source = path.join(ROOT, "scripts/templates/tyre-guide");
  const copy = JSON.parse(await fs.readFile(path.join(source, "copy.json"), "utf8"));
  const files = [];
  for (const name of ["season", "repair", "damage"]) {
    const svg = await fs.readFile(path.join(source, name + ".svg"));
    const bytes = await sharp(svg).png().toBuffer();
    files.push({ file: `media/tyre-guide-${name}-${sha(bytes).slice(0,12)}.png`, bytes });
  }
  const css = await fs.readFile(path.join(source, "guide.css"));
  const js = Buffer.from((await fs.readFile(path.join(source, "guide.js"), "utf8"))
    .replace("/*__COPY__*/ {}", JSON.stringify(copy))
    .replace("/*__IMAGES__*/ []", JSON.stringify(files.map(f => f.file))));
  const refs = { images: files.map(f => f.file), css: `css/tyre-guide-${sha(css).slice(0,12)}.css`, js: `js/tyre-guide-${sha(js).slice(0,12)}.js` };
  files.push({file: refs.css, bytes: css}, {file: refs.js, bytes: js});
  const loader = `(()=>{const root=new URL("../",document.currentScript.src);const css=document.createElement("link");css.rel="stylesheet";css.href=new URL(${JSON.stringify(refs.css)},root);document.head.append(css);const js=document.createElement("script");js.src=new URL(${JSON.stringify(refs.js)},root);document.body.append(js)})();\n`;
  for (const [site, domain] of Object.entries(SITES)) {
    const dir = path.join(ROOT, "artifacts", site, "public");
    for (const file of files) {
      await fs.mkdir(path.dirname(path.join(dir, file.file)), {recursive: true});
      await fs.writeFile(path.join(dir, file.file), file.bytes);
    }
    await fs.writeFile(path.join(dir, "js/tyre-guide-loader.js"), loader);
    await fs.writeFile(path.join(dir, "tyre-guide-manifest.json"), JSON.stringify(refs, null, 2));
    await fs.writeFile(path.join(ROOT, "artifacts", site, "TYRE-GUIDE.md"),
      `# ${domain} – képes gumis útmutató\n\nHozzáadó, helyi nyelvű tájékoztató a külön Tippek és trükkök listán. Három saját szemléltető ábra: téli–nyári mintázat, sérülés helye, kopás/repedés/dudor. Adatok: irányadó 7 °C, nyári/téli 3/4 mm biztonsági ajánlás (nem jogi minimum), DOT gyártási hét, EU A–E nedves tapadás. Az országos jogszabályok eltérése és a szakember általi vizsgálat szükségessége külön jelzett. A régi tippek, menük, adminjogok és indulási szünet megmaradnak. Nem cikkgenerátor és nem automatikus publikálás.\n\nForrások: Continental szezonális abroncsok és javítás; Michelin abroncskor; Európai Bizottság abroncscímke. Képek: saját, szöveg nélküli sematikus rajzok, nem gyártói abroncsminősítés vagy mérési eredmény.\n\nÉles kiadás: új tartalomhashes képek/JS/CSS és pontosan hozzáadó belépőhivatkozások, friss FTPS-baseline és visszaolvasás mellett. Az olasz oldal csak helyben előkészített, DNS-korlát miatt nincs aktiválva.\n`);
  }
  console.log(JSON.stringify(refs));
  return refs;
}
if (require.main === module) build().catch(e => { console.error(e); process.exitCode=1; });
module.exports = {build, sha};
