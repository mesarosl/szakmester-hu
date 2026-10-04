const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const approvedStyle = path.join(__dirname, "package-approved.css");
if (process.argv.includes("--adopt-preview")) fs.copyFileSync(path.join(root, "artifacts/mockup-sandbox/src/components/mockups/szakmester-packages/_modern.css"), approvedStyle);
const combined = '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");\n' +
  fs.readFileSync(path.join(__dirname, "package-panels.css"), "utf8") + "\n" +
  fs.readFileSync(approvedStyle, "utf8") + "\n" +
  fs.readFileSync(path.join(__dirname, "package-native.css"), "utf8");
fs.writeFileSync(path.join(__dirname, "package-modern.css"), combined);
for (const site of ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"]) {
  const dir = path.join(root,"artifacts",site), pub = path.join(dir,"public");
  for (const [source, target] of [["package-panels.js","js/package-panels.js"],["package-modern.js","js/package-modern.js"],["package-modern.css","css/package-modern.css"]]) {
    fs.mkdirSync(path.dirname(path.join(pub,target)),{recursive:true});
    fs.copyFileSync(path.join(__dirname,source),path.join(pub,target));
  }
  const network = path.join(pub,"js/network-ad-slider.js");
  if (fs.existsSync(network)) fs.writeFileSync(network, fs.readFileSync(network,"utf8").replace(/package-panels\.js\?v=[a-zA-Z0-9.-]+/g,"package-panels.js?v=modern-5"));
  for (const rel of ["index.html","index.static.html","public/index.html","public/index.php"]) {
    const file = path.join(dir,rel);
    if (fs.existsSync(file)) fs.writeFileSync(file,fs.readFileSync(file,"utf8").replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=package-modern-5"));
  }
  fs.writeFileSync(path.join(dir,"PACKAGE-DESIGN-NOTES.md"),"# Jóváhagyott csomagmegjelenés\n\nA tulajdonos a modernebb, sötétkék–narancssárga, szögletes előnézetet választotta. A közös megjelenés a meglévő csomagkártyákra épül; helyi tartalom, ár, link és csomagfeltétel változatlan. A részletek továbbra is oldalon belüli felugró ablakban jelennek meg. A regisztráció szünete megmarad. Csomagokat nem mutató előkészítő oldalon nem jön létre új csomagkínálat.\n\nAz eltérő német kártyaszerkezet, a holland tájékoztató és a balkáni országok árjegyzék-tájékoztatói is a közös megjelenést használják. A kártyák száma a meglévő tartalmat követi. A tájékoztató nem válik csomagajánlattá; minden közzétételi és indulási korlátozás marad.\n\n"+(site==="mastrolavoro"?"Olasz oldalon helyben előkészítve; élesítés csak az elérhető tárhelyre történhet.\n":"Élesítéskor csak a közös megjelenítő kód és stílus változhat; admin által kezelt adatfájl nem tölthető fel.\n"));
}
console.log("Approved package design copied to seven sites; no content stores or registration state changed.");