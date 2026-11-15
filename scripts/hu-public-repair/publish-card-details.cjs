"use strict";
// Targeted, byte-guarded HU presentation release. Never writes account or ad data.
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",out="generated-artifacts/master-card-details";
const version="card-details-20261115";
async function save(name,data){const file=path.join(out,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,data);}
(async()=>{
  execFileSync(process.execPath,["scripts/hu-public-repair/ad-profile-layout-tests.cjs"],{stdio:"inherit"});
  const files=[];
  for(const name of ["js/ad-profile-layout-v2.js","css/ad-profile-layout-v2.css","index.html","php/live-catalog-bootstrap.php"]){
    const before=await fs.readFile(path.join(out,"before",name));
    let after;
    if(name==="index.html"){
      const source=before.toString();
      assert(source.includes("ad-card-presentation.js?v="));
      after=Buffer.from(source.replace(/ad-card-presentation\.js(?:\?[^"'<> \t\r\n]*)?/g,"ad-card-presentation.js?v="+version));
    }else if(name.endsWith(".php")){
      const source=before.toString(),anchor="    $end=stripos($html,'</head>');";
      assert(source.includes(anchor)&&!source.includes("/* HU_CARD_DETAILS_CACHE */"));
      const local=await fs.readFile("artifacts/szakmester/public/"+name,"utf8");
      const a=local.indexOf("    /* HU_CARD_DETAILS_CACHE */"),b=local.indexOf(anchor,a);
      assert(a>=0&&b>a);
      after=Buffer.from(source.replace(anchor,local.slice(a,b)+anchor));
      execFileSync("php",["-l"],{input:after});
    }else{
      after=await fs.readFile("artifacts/szakmester/public/"+name);
      if(name.endsWith(".js"))execFileSync(process.execPath,["--check"],{input:after});
    }
    await save("after/"+name,after);files.push({name,before,after});
  }
  const c=await connect();
  try{
    for(const file of files)assert((await read(c,root+"/"+file.name))?.equals(file.before),"Concurrent live edit: "+file.name);
    for(const file of files){
      const target=root+"/"+file.name,stage=target+".card-details-stage";
      assert((await read(c,target))?.equals(file.before),"Concurrent live edit: "+file.name);
      assert.equal(await read(c,stage),null,"Unexpected stage exists");
      try{
        await c.uploadFrom(Readable.from(file.after),stage);
        assert((await read(c,stage))?.equals(file.after),"Stage mismatch");
        await c.rename(stage,target);
        assert((await read(c,target))?.equals(file.after),"Readback mismatch");
        console.log("Published",file.name);
      }finally{await c.remove(stage).catch(()=>{});}
    }
  }finally{c.close();}
  const checks=[];
  for(const file of files.filter(f=>!f.name.endsWith(".php"))){
    const response=await fetch("https://www.szakmester.hu/"+file.name+"?v="+version,{signal:AbortSignal.timeout(30000)});
    assert.equal(response.status,200);
    const bytes=Buffer.from(await response.arrayBuffer());
    if(file.name==="index.html")assert(bytes.toString().includes("ad-card-presentation.js?v="+version));
    else assert.equal(sha(bytes),sha(file.after),"HTTPS content mismatch: "+file.name);
    checks.push({name:file.name,https:true,sha:sha(file.after)});
  }
  const homepage=await fetch("https://www.szakmester.hu/?card-details-check=1",{signal:AbortSignal.timeout(30000)});
  assert((await homepage.text()).includes("ad-card-presentation.js?v="+version),"Live output cache version missing");
  await save("release.json",JSON.stringify({version,files:files.map(f=>({name:f.name,before:sha(f.before),after:sha(f.after)})),checks,accountDataUntouched:true},null,2));
  console.log("PASS live HU card details, cache version, full asset hashes; no account or listing writes.");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
