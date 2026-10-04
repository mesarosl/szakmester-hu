const fs=require("node:fs"),path=require("node:path");
const sites=["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz","mastrolavoro"];
for(const site of sites){
  const dir=path.resolve("artifacts",site),pub=path.join(dir,"public");
  for(const [target,source] of [
    ["js/community-forms.js","scripts/home-community/community-forms.js"],
    ["css/community-forms.css","scripts/home-community/community-forms.css"],
    ["php/community-store.php","scripts/home-community/community-store.php"],
    ["php/community-suggestions.php","scripts/home-community/community-suggestions.php"],
    ["admin/community-admin.php","scripts/home-community/community-admin.php"],
    ["js/network-ad-slider.js","scripts/ad-slider/network-ad-slider.js"],
    ["images/community-recommend.jpg","artifacts/szakmester/public/images/hero-carpenter.jpg"],
    ["images/community-category.jpg","artifacts/szakmester/public/images/hero-jobseeker.jpg"]
  ]) {fs.mkdirSync(path.dirname(path.join(pub,target)),{recursive:true});fs.copyFileSync(source,path.join(pub,target));}
  const adminFiles=[path.join(pub,"admin/index.php")];
  for(const entry of fs.readdirSync(path.join(pub,"admin"),{withFileTypes:true}))
    if(entry.isDirectory())adminFiles.push(path.join(pub,"admin",entry.name,"index.php"));
  for(const file of adminFiles){
    if(!fs.existsSync(file))continue;
    let text=fs.readFileSync(file,"utf8");
    const marker="<?php if (!empty($catSuggestions)): ?>";
    if(text.includes(marker)&&!text.includes("community-admin.php")){
      const include=path.dirname(file)===path.join(pub,"admin")?"__DIR__ . '/community-admin.php'":"dirname(__DIR__) . '/community-admin.php'";
      text=text.replace(marker,`<?php require ${include}; ?>\n\n${marker}`);
      fs.writeFileSync(file,text);
    }
  }
  const bump=file=>{
    if(!fs.existsSync(file))return;
    const text=fs.readFileSync(file,"utf8"),next=text.replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=community-2");
    if(next!==text)fs.writeFileSync(file,next);
  };
  for(const file of [path.join(dir,"index.html"),path.join(pub,"index.html"),path.join(pub,"index.php")])bump(file);
}
console.log("Community UI/PHP/images synchronized to seven artifacts; existing admin content preserved.");