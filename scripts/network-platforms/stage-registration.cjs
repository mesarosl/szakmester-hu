/* Generates only this feature's new public assets, never private data or Italy. */
"use strict";
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(__dirname,"../..");
const files=["registration-loader.js","registration-context.js","registration-gate-copy.js","registration-copy.js",
  "registration-page.js","registration-integration.js","registration-page.css","country-surface-parity.css"];
for(const site of ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz"]) {
  for(const file of files) {
    const target=path.join(root,"artifacts",site,"public",file.endsWith(".css")?"css":"js",file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(__dirname,file),target);
  }
}
// Production aliases use the live root HTML. Preview aliases instead navigate
// through Vite's artifact entry, retaining its base path and React preamble.
const registry={exports:{}};
require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"registration-context.js"),"utf8"),
  {module:registry,URLSearchParams,globalThis:{}});
for(const [site,definition] of Object.entries(registry.exports.families)) {
  for(const [,prefix,locale] of definition.markets) {
    const role=registry.exports.roles[locale]||registry.exports.roles.south;
    for(const slug of ["",...role.slice(1)]) {
      const route=prefix+"/"+role[0]+(slug?"/"+slug:"");
      const folder=path.join(root,"artifacts",site,"public",route.replace(/^\//,""));
      fs.mkdirSync(folder,{recursive:true});
      fs.writeFileSync(path.join(folder,"index.html"),`<!doctype html><html><meta charset="utf-8"><title>Registration preview</title><script>location.replace(${JSON.stringify("/"+site+"/")}+location.search+${JSON.stringify("#"+route)});</script><body><a href="${"/"+site+"/#"+route}">Registration preview</a></body></html>`);
    }
  }
}
console.log("Staged registration assets for six existing domain families; Italy excluded.");
