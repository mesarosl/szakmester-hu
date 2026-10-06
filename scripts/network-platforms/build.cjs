const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const flags = {};
for (const code of ["hu","at","de","nl","hr","rs","si","ba","me","mk","ro","pl","it","al","gr","be","no","sk","es","pt","dk","bg","tr"]) {
  const svg = fs.readFileSync(path.join(root, `artifacts/werkbijons/public/flags/${code}.svg`), "utf8");
  if (!svg.includes("<svg") || !svg.includes('xmlns="http://www.w3.org/2000/svg"')) throw Error("Invalid flag: " + code);
  flags[code] = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}
const css = fs.readFileSync(path.join(__dirname, "footer-layout.css"), "utf8");
const source = "window.NetworkPartnerFlags=" + JSON.stringify(flags) + ";\n" +
  `(()=>{if(!document.querySelector('[data-network-footer-style]')){const s=document.createElement('style');s.dataset.networkFooterStyle='true';s.textContent=${JSON.stringify(css)};document.head.append(s)}})();\n` +
  fs.readFileSync(path.join(__dirname, "footer-layout.js"), "utf8");
for (const site of ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"]) {
  const dir = path.join(root, `artifacts/${site}/public/js`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "network-partner-flags.js"), source);
}
console.log("Built a common 13-country footer and self-contained voting flags for seven country families.");