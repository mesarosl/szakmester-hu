/* Static, reviewed main-portal artwork only; never copy live banners or uploads. */
const fs=require("node:fs/promises");
const path=require("node:path");
const source=path.resolve(__dirname,"../../artifacts/szakmester/public");
const targets=["dobrymistrz","masterbun"];
const staticImageDirectories=new Set(["master-guide","information-hub","paid-launch","category-extension"]);
async function copyStatic(sourceDir,targetDir,prefix="") {
  await fs.mkdir(targetDir,{recursive:true});
  let count=0;
  for(const entry of await fs.readdir(sourceDir,{withFileTypes:true})) {
    if(entry.isDirectory() && (prefix || staticImageDirectories.has(entry.name)))
      count+=await copyStatic(path.join(sourceDir,entry.name),path.join(targetDir,entry.name),prefix+entry.name+"/");
    else if(entry.isFile() && /\.(?:png|jpe?g|webp|svg|gif|avif|woff2?|ttf|otf)$/i.test(entry.name)) {
      if(/(?:banners|uploads|_private)/i.test(prefix)) throw Error("Mutable artwork refused");
      await fs.copyFile(path.join(sourceDir,entry.name),path.join(targetDir,entry.name));count++;
    }
  }
  return count;
}
async function run() {
  for(const target of targets) {
    const root=path.resolve(__dirname,`../../artifacts/${target}/public`);
    const count=await copyStatic(path.join(source,"images"),path.join(root,"images"));
    console.log(JSON.stringify({target,staticImages:count}));
  }
}
module.exports={copyStatic,staticImageDirectories};
if(require.main===module)run().catch(error=>{console.error(error.message);process.exitCode=1;});
