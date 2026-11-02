"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process"),vm=require("node:vm"),assert=require("node:assert/strict");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/hu-owner-audit",root="/szakmester.hu/public_html";
async function main(){
 const js=await fs.readFile("artifacts/szakmester/public/js/master-new-advertisers.js","utf8");
 const body=js.slice(js.indexOf("  function style() {")+21,js.indexOf("\n  function present("));
 const fnBody=body.slice(0,body.lastIndexOf("}"));
 for(const nonce of ["test-policy-nonce",null]){
  let added;
  const doc={getElementById:()=>null,querySelector:()=>nonce?{content:nonce}:null,createElement:()=>({}),head:{appendChild:n=>added=n}};
  vm.runInNewContext("(function(){"+fnBody+"})()",{document:doc});
  assert.ok(added?.textContent);assert.equal(added.nonce,nonce||undefined);
 }
 const previous=JSON.parse(await fs.readFile("generated-artifacts/hu-live-launch/receipt.json"));
 if((await fetch("https://www.szakmester.hu/"+previous.backup+"/manifest.json")).status!==403)throw Error("Protected backup guard failed");
 const c=await connect(),backup=previous.backup+"/owner-csp-"+Date.now(),changes=[];
 try{
  for(const file of ["js/master-new-advertisers.js","registration.php"]){
   const before=await read(c,root+"/"+file);if(!before)throw Error("Live file missing");
   const local=await fs.readFile("artifacts/szakmester/public/"+file);
   let expected=before.toString();
   if(file.endsWith(".js")){
    const anchor='    var node = document.createElement("style");';
    if(expected.includes("if (registrationNonce) node.nonce"))throw Error("Nonce fix already present");
    expected=expected.replace(anchor,anchor+'\n    var registrationNonce = document.querySelector(\'meta[name="registration-style-nonce"]\');\n    if (registrationNonce) node.nonce = registrationNonce.content;');
   }else expected=expected.replace('master-new-advertisers.js?v=b7c24f540718','master-new-advertisers.js?v=registration-csp-20261102');
   if(!local.equals(Buffer.from(expected)))throw Error("Unrelated live/local difference: "+file);
   execFileSync(file.endsWith(".php")?"php":"node",file.endsWith(".php")?["-l","artifacts/szakmester/public/"+file]:["--check","artifacts/szakmester/public/"+file],{stdio:"pipe"});
   await c.ensureDir(root+"/"+backup+"/"+(file.includes("/")?"js":""));
   await c.uploadFrom(Readable.from(before),root+"/"+backup+"/"+file);
   if(sha(await read(c,root+"/"+backup+"/"+file))!==sha(before))throw Error("Backup verification failed");
   const stage=root+"/"+file+".owner-csp-stage";
   await c.uploadFrom(Readable.from(local),stage);
   if(sha(await read(c,stage))!==sha(local))throw Error("Stage verification failed");
   await c.rename(stage,root+"/"+file);
   if(sha(await read(c,root+"/"+file))!==sha(local))throw Error("Published file verification failed");
   changes.push({file,before:sha(before),after:sha(local)});
   await fs.writeFile(out+"/csp-release.json",JSON.stringify({at:new Date().toISOString(),backup,changes,nonceContractChecks:2},null,2),{mode:0o600});
  }
 }finally{c.close();}
 const response=await fetch("https://www.szakmester.hu/registration.php?country=hu&role=megrendelo"),html=await response.text();
 assert.ok(response.headers.get("content-security-policy").includes("script-src 'self'"));
 assert.ok(!response.headers.get("content-security-policy").includes("unsafe-inline"));
 assert.ok(html.includes("master-new-advertisers.js?v=registration-csp-20261102"));
 const delivered=await(await fetch("https://www.szakmester.hu/js/master-new-advertisers.js?v=registration-csp-20261102")).text();
 assert.equal(delivered,js);
 console.log(JSON.stringify({liveFiles:changes.length,nonceContractChecks:2,productionSourceVerified:true,cspNotRelaxed:true}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
