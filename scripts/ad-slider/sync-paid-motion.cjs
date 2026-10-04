const fs=require("node:fs"),path=require("node:path");
for(const site of ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"]){
  const dir=path.resolve("artifacts",site),pub=path.join(dir,"public");
  for(const [src,dest] of [["paid-ads.js","js/paid-ads.js"],["paid-ads-motion.css","css/paid-ads-motion.css"],["network-ad-slider.js","js/network-ad-slider.js"]]){
    fs.mkdirSync(path.dirname(path.join(pub,dest)),{recursive:true});
    if(src==="paid-ads-motion.css")fs.writeFileSync(path.join(pub,dest),fs.readFileSync(path.join(__dirname,src),"utf8")+"\n"+fs.readFileSync(path.join(__dirname,"advertising-geometry.css"),"utf8"));
    else fs.copyFileSync(path.join(__dirname,src),path.join(pub,dest));
  }
  for(const name of ["werk-carpenter","moj-painter","master-electrician"]){
    const dest=path.join(pub,"images/paid-launch",name+".jpg");
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.resolve("attached_assets/generated_images","launch-"+name+".jpg"),dest);
  }
  for(const name of ["index.html","public/index.html","public/index.php"]){
    const file=path.join(dir,name);if(!fs.existsSync(file))continue;
    const old=fs.readFileSync(file,"utf8"),next=old.replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=package-modern-5");
    if(old!==next)fs.writeFileSync(file,next);
  }
}
console.log("Launch motion copied to seven sites; no saved ads or admin data changed.");