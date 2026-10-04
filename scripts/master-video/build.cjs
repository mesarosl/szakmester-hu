const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const sites = ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"];
for (const site of sites) {
  const publicDir = path.join(root, "artifacts", site, "public");
  for (const dir of ["js","css","php"]) fs.mkdirSync(path.join(publicDir,dir),{recursive:true});
  for (const [from,to] of Object.entries({
    "registration.js":"js/master-video-registration.js",
    "registration.css":"css/master-video-registration.css",
    "bootstrap.js":"js/master-video-bootstrap.js",
    "preferences.php":"php/master-video-preferences.php",
    "status.php":"php/master-video-status.php",
    "defaults.json":"js/master-video-defaults.json"
  })) fs.copyFileSync(path.join(__dirname,from),path.join(publicDir,to));
}
console.log("Prepared dormant master-video software for seven country families.");