const fs=require("node:fs"),path=require("node:path");
const sites=["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"];
for(const site of sites){
  const target=path.join("artifacts",site,"public");
  for(const file of ["admin-network.js","admin-network.css"]){
    const folder=file.endsWith(".css")?"css":"js";
    fs.mkdirSync(path.join(target,folder),{recursive:true});
    fs.copyFileSync(path.join("scripts/admin-parity",file),path.join(target,folder,file));
  }
  const dictionaries="scripts/admin-parity/locales";
  if(fs.existsSync(dictionaries)){
    const dir=path.join(target,"js/admin-i18n");fs.mkdirSync(dir,{recursive:true});
    for(const file of fs.readdirSync(dictionaries).filter(x=>x.endsWith(".json")))fs.copyFileSync(path.join(dictionaries,file),path.join(dir,file));
  }
}
console.log("Common shell and dictionaries prepared for all seven products. No owner data copied.");