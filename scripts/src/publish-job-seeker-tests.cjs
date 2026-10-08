/* New assets + additive live HU entry tags only. Existing bundles/admin/PHP/data stay untouched. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { connect, download } = require("./official-country-mirror.cjs");
const root = "/szakmester.hu/public_html", local = path.resolve("artifacts/szakmester/public");
const baseline = "/tmp/job-seeker-tests-baseline";
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const marker = 'data-job-seeker-tests="v1"';
const tags = '<link rel="stylesheet" href="/css/job-seeker-tests-v1.css" data-job-seeker-tests-style="v1">\n<script defer src="/js/job-seeker-tests-engine-v1.js"></script>\n<script defer src="/js/job-seeker-tests-ui-v1.js" data-job-seeker-tests="v1"></script>\n';
async function existing(client,name) {
  try { return await download(client,`${root}/${name}`); }
  catch(e) { if(e.code===550)return null; throw e; }
}
async function capture() {
  const client = await connect();
  try {
    await fs.mkdir(baseline,{recursive:true,mode:0o700});
    const records = {};
    for (const name of ["index.html","munkat-keresok/index.html","index.php",".htaccess"]) {
      const bytes = await existing(client,name);
      records[name] = bytes ? {sha256:sha(bytes),bytes:bytes.length} : {absent:true};
      if (bytes) {
        await fs.mkdir(path.dirname(path.join(baseline,name)),{recursive:true});
        await fs.writeFile(path.join(baseline,name),bytes,{mode:0o600});
      }
    }
    if(records["index.html"].absent)throw Error("Existing HU public entry required");
    await fs.writeFile(path.join(baseline,"manifest.json"),JSON.stringify(records,null,2),{mode:0o600});
    console.log(JSON.stringify({captured:Object.keys(records),noLiveWrites:true}));
  } finally {client.close();}
}
async function publish() {
  const records = JSON.parse(await fs.readFile(path.join(baseline,"manifest.json")));
  const m = JSON.parse(await fs.readFile(path.join(local,"job-seeker-tests/manifest.json")));
  if(m.categories.length!==19||m.questionCount!==35||m.secondsPerQuestion!==18)throw Error("Quiz contract mismatch");
  const files = ["js/job-seeker-tests-engine-v1.js","js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css","job-seeker-tests/manifest.json"];
  for(const category of m.categories) {
    if(!/^[a-z]+$/.test(category.id)||category.file!==`job-seeker-tests/${category.id}.json`||category.count!==999)throw Error("Invalid category");
    const bank=JSON.parse(await fs.readFile(path.join(local,category.file)));
    if(bank.id!==category.id||bank.questions.length!==999||new Set(bank.questions.map(q=>q.prompt)).size!==999)throw Error("Invalid question bank");
    files.push(category.file);
  }
  if(files.length!==23||new Set(files).size!==23)throw Error("Release whitelist mismatch");
  const client=await connect();
  try {
    for(const [name,record] of Object.entries(records)) {
      const bytes=await existing(client,name);
      if(record.absent?bytes!==null:!bytes||sha(bytes)!==record.sha256)throw Error("Live entry drift: "+name);
    }
    for(const name of files) {
      const bytes=await fs.readFile(path.join(local,name)), old=await existing(client,name);
      if(old&&sha(old)!==sha(bytes))throw Error("Unexpected existing quiz asset: "+name);
      if(!old) {await client.ensureDir(path.posix.dirname(`${root}/${name}`));await client.uploadFrom(path.join(local,name),`${root}/${name}`);}
      if(sha(await download(client,`${root}/${name}`))!==sha(bytes))throw Error("Readback mismatch: "+name);
    }
    const entries=[];
    for(const name of ["munkat-keresok/index.html","index.html"]) {
      if(records[name].absent)continue;
      const original=await fs.readFile(path.join(baseline,name));
      const html=original.toString("utf8");
      if(!html.includes('data-job-seeker-toolkit="v1"')||!html.includes("</body>"))throw Error("Reviewed existing toolkit entry required: "+name);
      const patched=Buffer.from(html.includes(marker)?html:html.replace("</body>",tags+"</body>"));
      if(sha(await download(client,`${root}/${name}`))!==records[name].sha256)throw Error("Entry drift before activation");
      const temporary=path.join(baseline,name+".patched"), staged=`${root}/${name}.quiz-staged`;
      await fs.writeFile(temporary,patched);
      await client.uploadFrom(temporary,staged);
      if(sha(await download(client,staged))!==sha(patched))throw Error("Staged entry mismatch");
      await client.rename(staged,`${root}/${name}`);
      if(sha(await download(client,`${root}/${name}`))!==sha(patched))throw Error("Published entry mismatch");
      entries.push({name,before:records[name].sha256,after:sha(patched)});
    }
    for(const name of ["index.php",".htaccess"]) {
      const bytes=await existing(client,name),record=records[name];
      if(record.absent?bytes!==null:!bytes||sha(bytes)!==record.sha256)throw Error("Protected dispatcher changed");
    }
    await fs.mkdir("artifacts/szakmester/review",{recursive:true});
    await fs.writeFile("artifacts/szakmester/review/job-seeker-tests-release.json",JSON.stringify({
      releasedAt:new Date().toISOString(),assets:files.length,entries,categories:19,questions:18981,privateDataModified:false,existingResourcesModified:false
    },null,2)+"\n");
    console.log(JSON.stringify({published:entries.map(x=>x.name),verifiedAssets:files.length,protectedDispatchersUnchanged:true}));
  } finally {client.close();}
}
if(require.main===module) {
  const mode=process.argv[2];if(!["capture","publish"].includes(mode))throw Error("Use capture or publish");
  (mode==="capture"?capture():publish()).catch(e=>{console.error(e.message);process.exitCode=1});
}
module.exports={capture,publish};
