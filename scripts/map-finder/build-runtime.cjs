/* Layout-only bundle: never regenerate country catalogues, geometry or PHP controllers. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const read = name => fs.readFileSync(path.join(__dirname, name), "utf8");
const source = ["core.js", "view.js", "controller.js"].map(read).join("\n");
const payload = "/* Unified map search; preserves country ownership and all existing navigation. */\n" +
  "(function(){var s=document.createElement('style');s.dataset.networkMapFinder='true';s.textContent=" +
  JSON.stringify(read("view.css")) + ";document.head.appendChild(s);})();\n" + source;
for (const site of ["szakmester", "fachmeister", "mojmajstor", "werkbijons", "masterbun", "dobrymistrz"]) {
  fs.writeFileSync(path.join(root, "artifacts", site, "public/js/map-finder.js"), payload);
}
console.log("Built shared layout runtime only; catalogue/geometry/PHP files unchanged.");