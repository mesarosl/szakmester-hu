"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../daily-tips/remote.cjs");
function block(s,n){
 let a=s.indexOf("  function "+n+"(");if(a<0)a=s.indexOf("  async function "+n+"(");
 const b=s.indexOf("\n  function ",a+1);if(a<0||b<a)throw Error("Function boundary "+n);
 return{a,b,text:s.slice(a,b)};
}
(async()=>{
 const c=await connect(),root="/szakmester.hu/public_html",dir=await fs.mkdtemp("/tmp/hu-job-ad-resilience-"),entries=[];
 await fs.chmod(dir,0o700);
 try{
  const source=await fs.readFile("artifacts/szakmester/public/js/banner-studio-live.js","utf8"),name="js/banner-studio-live.js",before=await read(c,root+"/"+name);
  if(!before)throw Error("Missing live renderer");
  let text=before.toString();
  const expected={scan:"1a8c3189672d770683edd48d3d94297fd28956d4a29684622449520448f3aaf9",fetchBanners:"ccd150343f8ae8767c64db27125c792cc5d345f73bef77c1c1964762bf650924"};
  for(const fn of Object.keys(expected)){
   const old=block(text,fn),next=block(source,fn);
   if(old.text!==next.text&&sha(Buffer.from(old.text))!==expected[fn])throw Error("Unreviewed live change: "+fn);
   text=text.slice(0,old.a)+next.text+text.slice(old.b);
  }
  const after=Buffer.from(text),version=sha(after).slice(0,12);
  execFileSync("node",["--check"],{input:after});entries.push({name,before,after});
  const sliderName="js/ad-slider-trial.js",sliderBefore=await read(c,root+"/"+sliderName);
  if(!sliderBefore)throw Error("Missing live slider");
  const anchor="    activeInstances.add(root);",cleanup='    root.addEventListener("sza-trial-dispose", destroy, { once: true });';
  let sliderText=sliderBefore.toString();
  if(!sliderText.includes(cleanup)){
   if(sliderText.split(anchor).length!==2)throw Error("Slider cleanup boundary changed");
   sliderText=sliderText.replace(anchor,cleanup+"\n"+anchor);
  }
  const sliderAfter=Buffer.from(sliderText),sliderVersion=sha(sliderAfter).slice(0,12);
  execFileSync("node",["--check"],{input:sliderAfter});entries.push({name:sliderName,before:sliderBefore,after:sliderAfter});
  for(const name of ["index.html","index.static.html"]){
   const before=await read(c,root+"/"+name);if(!before)continue;
   const after=Buffer.from(before.toString()
    .replace(/banner-studio-live\.js(?:\?[^"'<> \t\r\n]*)?/g,"banner-studio-live.js?v=hu-job-placement-"+version)
    .replace(/ad-slider-trial\.js(?:\?[^"'<> \t\r\n]*)?/g,"ad-slider-trial.js?v=hu-job-placement-"+sliderVersion));
   entries.push({name,before,after});
  }
  const guards=new Map();
  for(const name of["data/jobs-munkaborze.json","data/categories.json","admin/index.php"])guards.set(name,sha(await read(c,root+"/"+name)));
  for(const e of entries)await fs.writeFile(dir+"/"+e.name.replaceAll("/","_"),e.before,{mode:0o600});
  if(!process.argv.includes("--activate")){console.log("Prepared guarded release: "+dir);return;}
  for(const e of entries){
   if(e.before.equals(e.after))continue;
   if(!(await read(c,root+"/"+e.name))?.equals(e.before))throw Error("Concurrent change "+e.name);
   const stage=root+"/"+e.name+".resilience-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(!(await read(c,stage))?.equals(e.after))throw Error("Stage mismatch");
    await c.rename(stage,root+"/"+e.name);
    if(!(await read(c,root+"/"+e.name))?.equals(e.after))throw Error("Readback mismatch");
    console.log("Verified live: "+e.name);
   }finally{await c.remove(stage,true).catch(()=>{});}
  }
  for(const[name,hash]of guards)if(sha(await read(c,root+"/"+name))!==hash)throw Error("Protected data changed: "+name);
  const html=await(await fetch("https://www.szakmester.hu/?ad-resilience="+Date.now(),{cache:"no-store"})).text();
  if(!html.includes("banner-studio-live.js?v=hu-job-placement-"+version))throw Error("Actual entry still serves old version");
  if(!html.includes("ad-slider-trial.js?v=hu-job-placement-"+sliderVersion))throw Error("Actual entry still serves old slider");
  const live=Buffer.from(await(await fetch("https://www.szakmester.hu/js/banner-studio-live.js?v=hu-job-placement-"+version,{cache:"no-store"})).arrayBuffer());
  if(!live.equals(after))throw Error("HTTPS renderer differs");
  await fs.writeFile(dir+"/receipt.json",JSON.stringify({version,files:entries.map(e=>({name:e.name,hash:sha(e.after)})),protectedDataUnchanged:true},null,2),{mode:0o600});
  console.log("PASS fresh PHP entry and HTTPS asset; protected job/category/admin data unchanged. "+dir+"/receipt.json");
 }finally{c.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
