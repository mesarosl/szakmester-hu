const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const flags = {};
for (const code of ["hu","at","de","nl","hr","rs","si","ba","me","mk","ro","pl","it","al","gr","be","no","sk"]) {
  const svg = fs.readFileSync(path.join(root, `artifacts/werkbijons/public/flags/${code}.svg`), "utf8");
  if (!svg.includes("<svg") || !svg.includes('xmlns="http://www.w3.org/2000/svg"')) throw Error("Invalid flag: " + code);
  flags[code] = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}
const source = "window.NetworkPartnerFlags=" + JSON.stringify(flags) + ";\n" + fs.readFileSync(path.join(__dirname, "runtime.js"), "utf8");
for (const site of ["szakmester","fachmeister","mojmajstor","werkbijons"]) {
  fs.writeFileSync(path.join(root, `artifacts/${site}/public/js/network-partner-flags.js`), source);
}
console.log("Built self-contained real SVG partner flags for four country families.");