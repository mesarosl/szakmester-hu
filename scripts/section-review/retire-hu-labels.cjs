"use strict";
// Retire only visible HU labels. Patch current live files, never stale local copies.
const fs=require("node:fs/promises"),path=require("node:path");
const {Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {randomUUID}=require("node:crypto");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const version="hu-labels-off-20261102";
const guard='    // HU: numbering is retired; retain the metadata required by existing layouts.\n    if(sectionsOnly())return;\n';
const templates=[
  "index.php","index.html","regisztracio/index.html",
  "advertiser-language-profile.php","munkakereso-jelentkezes.php",
  "advertiser-details.php","registration.php","munka-feladas.php",
  "mester-adatlap-feladas.php","teszteredmenyek.php",
  "php/master-suite-market-view.php","php/live-catalog-bootstrap.php",
  "php/platform-ad-page-shell.php","sos-mentoszolgalat.php","js/platform-shell-v1.js"
];
function retire(source){
  const anchor="  function draw(){\n";
  if(!source.includes("function sectionsOnly()")||source.split(anchor).length!==2)throw Error("Unexpected review runtime");
  if(source.includes(anchor+guard))return source;
  return source.replace(anchor,anchor+guard);
}
function refresh(source){
  return source.replace(/section-review\.js\?(?:v|live-csp)=[a-zA-Z0-9_-]+/g,"section-review.js?v="+version);
}
function syntax(name,bytes){
  if(name.endsWith(".php"))execFileSync("php",["-l"],{input:bytes,stdio:["pipe","pipe","pipe"]});
  if(name.endsWith(".js"))execFileSync("node",["--check"],{input:bytes,stdio:["pipe","pipe","pipe"]});
}
async function run(){
  if(process.argv.length!==2)throw Error("No alternative market or release arguments allowed");
  const root="/szakmester.hu/public_html",out="generated-artifacts/hu-review-number-removal";
  const c=await connect(),prepared=[],receipt=[];
  try{
    for(const name of ["js/section-review.js",...templates]){
      const before=await read(c,root+"/"+name);
      if(!before){if(name==="js/section-review.js"||name==="index.php")throw Error("Missing required live file");continue;}
      const source=before.toString(),text=name==="js/section-review.js"?retire(source):refresh(source);
      const after=Buffer.from(text);if(after.equals(before))continue;
      syntax(name,after);
      prepared.push({name,before,after});
    }
    // Prepare and validate the entire narrowly scoped release before the first upload.
    for(const f of prepared){
      const backup=out+"/before/"+f.name;await fs.mkdir(path.dirname(backup),{recursive:true});
      await fs.writeFile(backup,f.before);
    }
    for(const f of prepared){
      const live=await read(c,root+"/"+f.name);
      if(!live||sha(live)!==sha(f.before))throw Error("Concurrent live change; refusing overwrite");
      // Preserve the PHP suffix so a staging URL cannot disclose PHP source.
      const stage=root+"/"+path.posix.dirname(f.name)+"/.hu-label-stage-"+randomUUID()+path.extname(f.name);
      try{
        await c.uploadFrom(Readable.from(f.after),stage);
        if(sha(await read(c,stage))!==sha(f.after))throw Error("Stage verification failed");
        await c.rename(stage,root+"/"+f.name);
        if(sha(await read(c,root+"/"+f.name))!==sha(f.after))throw Error("Live readback failed");
      }finally{await c.remove(stage).catch(()=>{});}
      receipt.push({file:f.name,before:sha(f.before),after:sha(f.after)});
    }
    await fs.mkdir(out,{recursive:true});
    await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),scope:"HU visible review labels only; preserve layout, content and other markets",version,files:receipt},null,2));
    console.log(JSON.stringify({ok:true,market:"szakmester.hu",filesUpdated:receipt.length,files:receipt.map(r=>r.file),version}));
  }finally{c.close();}
}
if(require.main===module)run().catch(e=>{console.error("HU label release failed: "+e.message);process.exitCode=1;});
module.exports={retire,refresh,version};
