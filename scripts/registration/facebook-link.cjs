// Update only the owner's Hungarian Facebook setting; preserve all live data.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),path=require("node:path");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const url="https://www.facebook.com/SzakMesterOnline/";
const root="/szakmester.hu/public_html";
const files=["data/site-settings.json","admin-data/site-config.json"];
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
  const client=await connect();
  try {
    const entries=[];
    for(const file of files) {
      const before=await download(client,root+"/"+file);
      const config=JSON.parse(before);
      if(!config || Array.isArray(config) || typeof config!=="object") throw Error("Invalid settings: "+file);
      config.facebook=url;
      const after=Buffer.from(JSON.stringify(config,null,2)+"\n");
      entries.push({file,before,after});
      const saved="/tmp/szakmester-facebook-link/"+file;
      await fs.mkdir(path.dirname(saved),{recursive:true,mode:0o700});
      await fs.writeFile(saved,before,{mode:0o600});
    }
    if(!process.argv.includes("--activate")){console.log("Prepared Facebook-only updates; live settings unchanged.");return;}
    for(const entry of entries)
      if(hash(await download(client,root+"/"+entry.file))!==hash(entry.before)) throw Error("Settings changed concurrently: "+entry.file);
    for(const {file,after} of entries) {
      const target=root+"/"+file,temp=target+".facebook-"+crypto.randomBytes(6).toString("hex");
      await client.uploadFrom(Readable.from(after),temp);
      if(hash(await download(client,temp))!==hash(after)) throw Error("Readback failed: "+file);
      await client.rename(temp,target);
      console.log("Facebook URL verified: "+file);
    }
  } finally {client.close();}
})().catch(e=>{console.error(e.message);process.exit(1)});
