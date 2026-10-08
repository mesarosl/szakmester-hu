// Reviewed HU-only worker account/results release; no private/admin data uploads.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {connect,download}=require("./official-country-mirror.cjs");
const root="/szakmester.hu/public_html",privateRoot="/szakmester.hu/private-data";
const source=path.resolve("artifacts/szakmester/public"),baseline="/tmp/worker-quiz-release-baseline";
const files=["php/worker-quiz-core.php","php/worker-quiz.php","php/worker-account.php",
  "teszteredmenyek.php","js/worker-quiz-results-v1.js","css/worker-quiz-results-v1.css",
  "js/job-seeker-quiz-account-v1.js","js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css",
  "js/worker-search-live-v1.js","php/public-workers.php"];
const entries=["index.html","munkat-keresok/index.html","index.php"];
const protectedFiles=[".htaccess","php/worker-account-core.php","php/worker-profile-submit-v1.php",
  "admin-data/approved-workers.json","admin-data/pending-munkas.json","js/job-seeker-tests-engine-v1.js",
  "job-seeker-tests/manifest.json"];
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
async function get(c,name){try{return await download(c,root+"/"+name);}catch(e){if(e.code===550)return null;throw e;}}
async function capture() {
  const c=await connect();try {
    await fs.mkdir(baseline,{recursive:true,mode:0o700});
    const manifest={};
    for(const name of [...files,...entries,...protectedFiles]) {
      const b=await get(c,name);manifest[name]=b?{sha256:sha(b),bytes:b.length}:{absent:true};
      // Only edited public code gets a baseline file. Protected data is hash-checked, never copied.
      if(b&&[...files,...entries].includes(name)) {
        const file=path.join(baseline,name);await fs.mkdir(path.dirname(file),{recursive:true});
        await fs.writeFile(file,b,{mode:0o600});
      }
    }
    if(manifest["index.html"].absent||manifest["php/public-workers.php"].absent
      ||manifest["php/worker-account-core.php"].absent)throw Error("Required existing live code missing");
    const localCore=await fs.readFile(path.join(source,"php/worker-account-core.php"));
    if(sha(localCore)!==manifest["php/worker-account-core.php"].sha256)throw Error("Account core drift; do not replace live auth");
    await fs.writeFile(path.join(baseline,"manifest.json"),JSON.stringify(manifest,null,2),{mode:0o600});
    console.log(JSON.stringify({captured:Object.keys(manifest).length,privateOrAdminWrites:false}));
  }finally{c.close();}
}
function publicProjection(original) {
  if(original.includes("workerQuizAttachPublicResults("))throw Error("Projection already upgraded; re-review baseline");
  const count=(original.match(/return \$public;/g)||[]).length;
  if(![1,2].includes(count))throw Error("Public projection shape drift");
  const market=original.includes("string $market = 'HU'")?"$market":"'HU'";
  return original.replace("header('Referrer-Policy: no-referrer');","header('Referrer-Policy: no-referrer');\nrequire_once __DIR__ . '/worker-quiz-core.php';")
    .replaceAll("return $public;","return workerQuizAttachPublicResults($public, $worker, "+market+");");
}
function entryTags(original,name) {
  let html=original.replace(/\/js\/worker-search-live-v1\.js(?:\?[^'"\s<>]*)?/g,"/js/worker-search-live-v1.js?v=account-results-1");
  if(name!=="index.php") {
    if(!html.includes('data-job-seeker-tests="v1"'))throw Error("Existing quiz marker missing: "+name);
    html=html.replace(/\/css\/job-seeker-tests-v1\.css(?:\?[^'"\s<>]*)?/g,"/css/job-seeker-tests-v1.css?v=account-results-1")
      .replace(/<script defer src="\/js\/job-seeker-tests-ui-v1\.js(?:\?[^"]*)?" data-job-seeker-tests="v1"><\/script>/,
        '<script defer src="/js/job-seeker-quiz-account-v1.js"></script>\n<script defer src="/js/job-seeker-tests-ui-v1.js?v=account-results-1" data-job-seeker-tests="v1"></script>');
    if(!html.includes('src="/js/job-seeker-quiz-account-v1.js"'))throw Error("Account script not injected");
  }
  return html;
}
async function publish() {
  const manifest=JSON.parse(await fs.readFile(path.join(baseline,"manifest.json")));
  const c=await connect();const released=[],entryRecords=[];try {
    for(const [name,record]of Object.entries(manifest)) {
      const b=await get(c,name);
      if(record.absent?b!==null:!b||sha(b)!==record.sha256)throw Error("Live baseline drift: "+name);
    }
    for(const name of [...files,...entries]) {
      if(entries.includes(name)&&manifest[name].absent)continue;
      let bytes;
      if(name==="php/public-workers.php")bytes=Buffer.from(publicProjection((await fs.readFile(path.join(baseline,name))).toString()));
      else if(entries.includes(name))bytes=Buffer.from(entryTags((await fs.readFile(path.join(baseline,name))).toString(),name));
      else bytes=await fs.readFile(path.join(source,name));
      if(manifest[name]&&!manifest[name].absent&&sha(bytes)===manifest[name].sha256)continue;
      const local=path.join(baseline,"staged-"+name.replaceAll("/","_"));
      await fs.writeFile(local,bytes,{mode:0o600});
      const staged=privateRoot+"/.quiz-release-"+crypto.randomBytes(12).toString("hex");
      await c.uploadFrom(local,staged);
      if(sha(await download(c,staged))!==sha(bytes))throw Error("Stage readback mismatch");
      const current=await get(c,name),record=manifest[name];
      if(record.absent?current!==null:!current||sha(current)!==record.sha256)throw Error("Concurrent live change: "+name);
      await c.rename(staged,root+"/"+name);
      if(sha(await get(c,name))!==sha(bytes))throw Error("Published byte mismatch: "+name);
      released.push({name,sha256:sha(bytes),bytes:bytes.length});
      if(entries.includes(name))entryRecords.push({name,before:record.sha256,after:sha(bytes)});
    }
    for(const name of protectedFiles) {
      const b=await get(c,name),record=manifest[name];
      if(record.absent?b!==null:!b||sha(b)!==record.sha256)throw Error("Protected live data changed: "+name);
    }
    const report={site:"szakmester.hu",at:new Date().toISOString(),files:released,entries:entryRecords,
      protectedFilesUnchanged:protectedFiles,privateDataUploaded:false,profilePublicationPauseUnchanged:true};
    await fs.mkdir("artifacts/szakmester/review",{recursive:true});
    await fs.writeFile("artifacts/szakmester/review/worker-quiz-release.json",JSON.stringify(report,null,2));
    console.log(JSON.stringify({released:released.length,protectedChecks:protectedFiles.length,adminDataWrites:false}));
  }finally{c.close();}
}
async function patchResultsUi() {
  const report=JSON.parse(await fs.readFile("artifacts/szakmester/review/worker-quiz-release.json"));
  const records=new Map(report.files.map(x=>[x.name,x]));
  const c=await connect();try {
    const changes=[];
    for(const name of ["js/worker-quiz-results-v1.js","teszteredmenyek.php"]) {
      const old=await get(c,name),record=records.get(name);
      if(!old||!record||sha(old)!==record.sha256)throw Error("UI patch baseline drift: "+name);
      const bytes=await fs.readFile(path.join(source,name));
      if(sha(bytes)===record.sha256)continue;
      const local=path.join(baseline,"ui-patch-"+path.basename(name));
      await fs.writeFile(local,bytes,{mode:0o600});
      const staged=privateRoot+"/.quiz-ui-"+crypto.randomBytes(12).toString("hex");
      await c.uploadFrom(local,staged);
      if(sha(await download(c,staged))!==sha(bytes))throw Error("UI patch stage mismatch");
      if(sha(await get(c,name))!==record.sha256)throw Error("Concurrent UI change");
      await c.rename(staged,root+"/"+name);
      if(sha(await get(c,name))!==sha(bytes))throw Error("UI patch readback mismatch");
      changes.push({name,before:record.sha256,after:sha(bytes)});
      record.sha256=sha(bytes);record.bytes=bytes.length;
    }
    report.uiPatch={at:new Date().toISOString(),changes};
    await fs.writeFile("artifacts/szakmester/review/worker-quiz-release.json",JSON.stringify(report,null,2));
    console.log(JSON.stringify({uiPatched:changes.length,noBackendOrDataWrites:true}));
  }finally{c.close();}
}
if(process.argv[2]==="capture")capture().catch(e=>{console.error(e.message);process.exitCode=1;});
else if(process.argv[2]==="publish")publish().catch(e=>{console.error(e.message);process.exitCode=1;});
else if(process.argv[2]==="patch-results-ui")patchResultsUi().catch(e=>{console.error(e.message);process.exitCode=1;});
else throw Error("Use capture or publish after review");
