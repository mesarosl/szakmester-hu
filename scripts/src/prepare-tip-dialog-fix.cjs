"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{markets}=require("../daily-tips/markets.cjs");
async function run(){
  const out="/tmp/tip-dialog-fix-release";await fs.mkdir(out,{recursive:true,mode:0o700});
  const template=await fs.readFile("scripts/daily-tips/client.js","utf8");
  const js=Buffer.from(template.replace("/*__MARKETS__*/[]",JSON.stringify(markets)).replace("/*__MARKETS__*/ []",JSON.stringify(markets))
    .replace("/*__LABELS__*/{}",await fs.readFile("scripts/daily-tips/labels.json","utf8")).replace("/*__LABELS__*/ {}",await fs.readFile("scripts/daily-tips/labels.json","utf8")));
  if(js.includes("/*__MARKETS__*/")||js.includes("/*__LABELS__*/"))throw Error("TIP_TEMPLATE_NOT_FILLED");
  const css=await fs.readFile("scripts/daily-tips/client.css");
  const jsName="js/daily-tips-"+sha(js).slice(0,12)+".js",cssName="css/daily-tips-"+sha(css).slice(0,12)+".css";
  const manifest=[],domains={},c=await connect();
  try{
    for(const m of [...new Map(markets.map(m=>[m.site,m])).values()]){
      const root="/"+m.domain+"/public_html";domains[m.site]={domain:m.domain};
      async function candidate(remote,bytes){
        const old=await read(c,root+"/"+remote),local=out+"/"+m.site+"/"+remote.replaceAll("/","__");
        await fs.mkdir(path.dirname(local),{recursive:true,mode:0o700});await fs.writeFile(local,bytes,{mode:0o600});
        manifest.push({site:m.site,remote,local,expected:old?sha(old):null,sha:sha(bytes)});
        return old;
      }
      await candidate(jsName,js);await candidate(cssName,css);
      const loader=Buffer.from(`(()=>{const root=new URL("../",document.currentScript.src);const css=document.createElement("link");css.rel="stylesheet";css.href=new URL(${JSON.stringify(cssName)},root);document.head.append(css);const js=document.createElement("script");js.src=new URL(${JSON.stringify(jsName)},root);document.body.append(js)})();\n`);
      await candidate("js/daily-tips-loader.js",loader);
      const entries=new Set(["index.html","index.static.html",m.route.split("/")[0]+"/index.html"]);
      if(m.site==="fachmeister")entries.add("tipps-tricks/index.html");
      if(m.site==="mojmajstor")entries.add("savjeti/index.html");
      let tyreName=null;
      for(const remote of entries){
        const old=await read(c,root+"/"+remote);if(!old)continue;
        let text=old.toString();
        const tyre=text.match(/src="\/(js\/tyre-guide-[a-f0-9]{12}\.js)"/);
        if(tyre&&!tyreName){
          const original=await read(c,root+"/"+tyre[1]);if(!original)throw Error("TYRE_SOURCE_MISSING");
          const revised=Buffer.from(original.toString()
            .replaceAll("Gumik: képes útmutató és fontos adatok","Gumiabroncsok: képes útmutató és fontos adatok")
            .replaceAll("Téli és nyári gumi\"","Téli és nyári gumiabroncs\"")
            .replaceAll("Milyen a nem jó gumi?","Milyen gumiabroncs nem biztonságos?"));
          tyreName="js/tyre-guide-"+sha(revised).slice(0,12)+".js";await candidate(tyreName,revised);
        }
        text=text.replace(/\/js\/daily-tips-[a-f0-9]{12}\.js/g,"/"+jsName)
          .replace(/\/css\/daily-tips-[a-f0-9]{12}\.css/g,"/"+cssName);
        if(tyre&&tyreName)text=text.replaceAll("/"+tyre[1],"/"+tyreName);
        if(text!==old.toString())await candidate(remote,Buffer.from(text));
      }
      if(tyreName){
        const tyreBytes=await fs.readFile(out+"/"+m.site+"/"+tyreName.replaceAll("/","__"));
        const asset="artifacts/"+m.site+"/public/"+tyreName;
        await fs.mkdir(path.dirname(asset),{recursive:true});await fs.writeFile(asset,tyreBytes);
        const localLoader="artifacts/"+m.site+"/public/js/tyre-guide-loader.js";
        const oldLoader=await fs.readFile(localLoader,"utf8");
        await fs.writeFile(localLoader,oldLoader.replace(/js\/tyre-guide-[a-f0-9]{12}\.js/g,tyreName));
      }
      // Preview uses the loader; these are generated runtime assets, not application rewrites.
      for(const [name,bytes]of [[jsName,js],[cssName,css],["js/daily-tips-loader.js",loader]]){
        const dest="artifacts/"+m.site+"/public/"+name;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,bytes);
      }
      console.log("Prepared tip dialogs and terminology:",m.site);
    }
  }finally{c.close()}
  await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
  await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
  console.log("Prepared",manifest.length,"guarded public targets; no categories, profiles, articles or launch flags modified.");
}
if(require.main===module)run().catch(e=>{console.error("Tip fix preparation failed:",e.message);process.exitCode=1});
