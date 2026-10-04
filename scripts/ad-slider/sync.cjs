/* One canonical engine and editor; generated copies are identical across all sister portals. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const layoutPath = path.join(root, "artifacts/szakmester/public/css/ad-slider-trial.css");
const marker = "/* slot-two-layout:";
const existingStyle = fs.readFileSync(layoutPath, "utf8").split(marker)[0].trimEnd();
fs.writeFileSync(layoutPath, existingStyle + "\n\n" + fs.readFileSync(path.join(__dirname, "slot-two-layout.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "workflow-layout.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "../home-packages/package-panels.css"), "utf8") + "\n" + fs.readFileSync(path.join(__dirname, "paid-ads.css"), "utf8"));
for (const site of ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"]) {
  const publicDir = path.join(root,"artifacts",site,"public");
  const sources = [
    ["scripts/home-packages/package-panels.js","js/package-panels.js"],
    ["scripts/home-packages/package-modern.js","js/package-modern.js"],
    ["scripts/home-packages/package-modern.css","css/package-modern.css"],
    ["scripts/ad-slider/paid-ads.js","js/paid-ads.js"],
    ["artifacts/szakmester/public/js/ad-slider-trial.js","js/ad-slider-trial.js"],
    ["artifacts/szakmester/public/css/ad-slider-trial.css","css/ad-slider-trial.css"],
    ["scripts/ad-slider/network-ad-slider.js","js/network-ad-slider.js"],
    ["scripts/ad-slider/ad-slider.php","php/ad-slider.php"],
    ["scripts/ad-slider/ad-slider-admin.php","admin/ad-slider-admin.php"],
    ["scripts/ad-slider/ad-surface.php","php/ad-surface.php"],
    ["scripts/ad-slider/ad-surface-admin.php","admin/ad-surface-admin.php"],
    ["scripts/ad-slider/ad-slider-editor.js","js/ad-slider-editor.js"],
    ["scripts/ad-slider/ad-slider-editor.css","css/ad-slider-editor.css"],
  ].filter(([source,target]) => !process.argv.includes("--packages-only") ||
    ["js/package-panels.js", "js/package-modern.js", "css/package-modern.css", "js/paid-ads.js", "js/network-ad-slider.js", "css/ad-slider-trial.css"].includes(target));
  for (const [source,target] of sources) {
    const from = path.join(root,source), to = path.join(publicDir,target);
    if (from === to) continue;
    fs.mkdirSync(path.dirname(to), {recursive:true});
    fs.copyFileSync(from,to);
  }
}
console.log("Shared ad-slider source assets synchronized; no protected data was copied.");