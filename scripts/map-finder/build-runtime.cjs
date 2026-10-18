/* Layout-only bundle: never regenerate country catalogues, geometry or PHP controllers. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const read = name => fs.readFileSync(path.join(__dirname, name), "utf8");
async function run() {
const taxonomy = await require("./subcategories.cjs")();
const source = taxonomy + ["core.js", "view.js", "masters-controls.js", "hu-activity.js", "controller.js"].map(read).join("\n");
const payload = "/* Unified map search; preserves country ownership and all existing navigation. */\n" +
  "(function(){var s=document.createElement('style');s.dataset.networkMapFinder='true';s.textContent=" +
  JSON.stringify(read("view.css") + "\n" + read("hu-activity.css")) + ";document.head.appendChild(s);})();\n" + source;
const requested=process.argv.slice(2);
const sites=["szakmester", "fachmeister", "mojmajstor", "werkbijons", "masterbun", "dobrymistrz", "mastrolavoro"];
if(requested.some(site=>!sites.includes(site)))throw Error("Invalid map runtime target");
for (const site of sites.filter(site=>!requested.length||requested.includes(site))) {
  const file=path.join(root, "artifacts", site, "public/js/map-finder.js");
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,payload);
}
console.log("Built shared layout runtime for all six country bundles; catalogue/geometry/PHP files unchanged.");
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });