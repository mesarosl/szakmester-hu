const fs=require("node:fs/promises"),crypto=require("node:crypto"),{Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
(async()=>{
  const c=await connect(),root="/szakmester.hu/public_html",file="php/public-category-reference.php";
  try{
    const before=await download(c,root+"/data/categories.json"),bytes=await fs.readFile(__dirname+"/public-category-reference.php");
    await c.uploadFrom(Readable.from(bytes),root+"/"+file+".stage");
    if(sha(await download(c,root+"/"+file+".stage"))!==sha(bytes))throw Error("Stage mismatch");
    await c.rename(root+"/"+file+".stage",root+"/"+file);
    if(sha(await download(c,root+"/data/categories.json"))!==sha(before))throw Error("Central data changed");
    const r=await fetch("https://www.szakmester.hu/"+file);
    const text=await r.text();
    if(!r.ok||!text.startsWith("window.SzakmesterPublicCategoryReference=["))throw Error("Public reference unavailable");
    console.log("Central read-only category reference verified; protected export unchanged.");
  }finally{c.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
