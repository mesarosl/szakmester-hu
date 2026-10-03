/* Refresh reviewed payloads against their existing private original bytes; never bypasses live publish preconditions. */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const file=process.argv[2];
if (!/^\/tmp\/network-ad-release-[\w-]+\/manifest\.json$/.test(file||"")) throw Error("Private manifest required");
const dir=path.dirname(file),manifest=JSON.parse(fs.readFileSync(file)),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
for(const domain of ["szakmester.hu","fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl"]) {
  for(const [src,target] of [
    ["artifacts/szakmester/public/js/ad-slider-trial.js","js/ad-slider-trial.js"],
    ["artifacts/szakmester/public/css/ad-slider-trial.css","css/ad-slider-trial.css"],
    ["scripts/ad-slider/network-ad-slider.js","js/network-ad-slider.js"],
    ["scripts/ad-slider/ad-slider.php","php/ad-slider.php"],
    ["scripts/ad-slider/ad-slider-admin.php","admin/ad-slider-admin.php"],
    ["scripts/ad-slider/ad-slider-editor.js","js/ad-slider-editor.js"],
    ["scripts/ad-slider/ad-slider-editor.css","css/ad-slider-editor.css"]
  ]) {
    const remote="/"+domain+"/public_html/"+target,backup=path.join(dir,"original",domain,target),bytes=fs.readFileSync(src);
    let entry=manifest.files.find(x=>x.remote===remote);
    if(!entry) {
      const original=fs.existsSync(backup)?fs.readFileSync(backup):null;
      if(original&&sha(original)===sha(bytes))continue;
      const payload=path.join(dir,"payload",domain,target);
      fs.mkdirSync(path.dirname(payload),{recursive:true,mode:0o700});
      entry={remote,payload,expected:original?sha(original):null,backup:original?backup:null};
      manifest.files.push(entry);
    }
    fs.writeFileSync(entry.payload,bytes,{mode:0o600});entry.sha256=sha(bytes);
  }
}
for(const entry of manifest.files.filter(x=>x.remote.endsWith("index.html")||x.remote.endsWith("/index.php"))) {
  const content=fs.readFileSync(entry.payload,"utf8").replaceAll("network-ad-slider.js?v=1","network-ad-slider.js?v=2");
  fs.writeFileSync(entry.payload,content,{mode:0o600});entry.sha256=sha(Buffer.from(content));
}
fs.writeFileSync(file,JSON.stringify(manifest,null,2),{mode:0o600});
console.log(JSON.stringify({manifest:file,sha256:sha(fs.readFileSync(file)),targets:manifest.files.length}));