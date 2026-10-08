/* Guarded public-asset release; no database/private/auth/bundle updates. */
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {connect,download}=require("./official-country-mirror.cjs");
const root="/szakmester.hu/public_html",source=path.resolve("artifacts/szakmester/public"),base="/tmp/career-hub-release";
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
const entries=["index.html","munkat-keresok/index.html"];
const protectedFiles=["index.php",".htaccess","php/worker-account-core.php","admin-data/approved-workers.json",
 "admin-data/pending-munkas.json","job-seeker-resources/manifest.json","js/job-seeker-tests-engine-v1.js",
 "job-seeker-resources/oneletrajz-01-profi-matching.pdf","job-seeker-tests/arithmetic.json"];
async function get(c,name){try{return await download(c,root+"/"+name);}catch(e){if(e.code===550)return null;throw e;}}
async function names(){
 const m=JSON.parse(await fs.readFile(path.join(source,"job-seeker-tests/manifest.json")));
 if(m.categories.length!==20||m.questionCount!==35||m.secondsPerQuestion!==18)throw Error("Quiz contract mismatch");
 const files=[];
 for(const category of m.categories){
  if(!/^[a-z]+$/.test(category.id)||category.file!==`job-seeker-tests/${category.id}-levels-v2.json`)throw Error("Bank allowlist failed");
  const bank=JSON.parse(await fs.readFile(path.join(source,category.file)));
  if(bank.questions.length!==999||new Set(bank.questions.map(q=>q.prompt)).size!==999)throw Error("Invalid bank");
  files.push(category.file);
 }
 files.push("php/worker-quiz-core.php","job-seeker-tests/manifest.json","js/job-seeker-toolkit-v1.js",
 "css/job-seeker-toolkit-v1.css","js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css",
 "job-seeker-resources/career-cv-professional.jpg","job-seeker-resources/career-assessment-focus.jpg");
 for(const id of ["01","03","07","08"])files.unshift(`job-seeker-resources/portraits/oneletrajz-${id}.jpg`);
 return files;
}
function entry(bytes){
 let html=bytes.toString();
 if(!html.includes('data-job-seeker-toolkit="v1"')||!html.includes('data-job-seeker-tests="v1"'))throw Error("Existing modules missing");
 for(const file of ["js/job-seeker-toolkit-v1.js","css/job-seeker-toolkit-v1.css","js/job-seeker-tests-ui-v1.js","css/job-seeker-tests-v1.css"])
  html=html.replace(new RegExp("/"+file.replaceAll(".","\\.")+"(?:\\?[^\"'\\s<>]*)?","g"),"/"+file+"?v=career-hub-levels-2");
 return Buffer.from(html);
}
async function run(mode){
 const files=await names(),c=await connect();
 try{
  if(mode==="capture"){
   await fs.mkdir(base,{recursive:true,mode:0o700});const records={};
   for(const name of [...files,...entries,...protectedFiles]){
    const bytes=await get(c,name);records[name]=bytes?{sha:hash(bytes)}:{absent:true};
    if(bytes&&entries.includes(name))await fs.writeFile(path.join(base,name.replaceAll("/","_")),bytes,{mode:0o600});
   }
   if(records["index.html"].absent||records["php/worker-quiz-core.php"].absent)throw Error("Existing live modules required");
   await fs.writeFile(path.join(base,"records.json"),JSON.stringify(records),{mode:0o600});
   console.log(JSON.stringify({captured:Object.keys(records).length,noLiveWrites:true}));return;
  }
  const records=JSON.parse(await fs.readFile(path.join(base,"records.json"))),updates=new Map();
  for(const name of files)updates.set(name,await fs.readFile(path.join(source,name)));
  for(const name of entries)if(!records[name].absent)updates.set(name,entry(await fs.readFile(path.join(base,name.replaceAll("/","_")))));
  for(const [name,record]of Object.entries(records)){
   const bytes=await get(c,name);
   if(record.absent?bytes!==null:!bytes||hash(bytes)!==record.sha)throw Error("Live drift: "+name);
  }
  for(const [name,bytes]of updates){
   const local=path.join(base,name.replaceAll("/","_")+".stage"),remote=root+"/"+name+".career-stage";
   await fs.writeFile(local,bytes);await c.ensureDir(path.posix.dirname(remote));await c.uploadFrom(local,remote);
   if(hash(await download(c,remote))!==hash(bytes))throw Error("Stage mismatch: "+name);
  }
  for(const [name,bytes]of updates){
   const old=await get(c,name),record=records[name];
   if(record.absent?old!==null:!old||hash(old)!==record.sha)throw Error("Activation drift: "+name);
   await c.rename(root+"/"+name+".career-stage",root+"/"+name);
   if(hash(await download(c,root+"/"+name))!==hash(bytes))throw Error("Readback mismatch: "+name);
  }
  for(const name of protectedFiles){
   const bytes=await get(c,name),record=records[name];
   if(record.absent?bytes!==null:!bytes||hash(bytes)!==record.sha)throw Error("Protected data changed");
  }
  await fs.writeFile("artifacts/szakmester/review/career-hub-release.json",JSON.stringify({
   releasedAt:new Date().toISOString(),assets:files.length,categories:20,questions:19980,
   protectedChecks:protectedFiles.length,privateDataModified:false,engineModified:false},null,2)+"\n");
  console.log(JSON.stringify({published:updates.size,protectedChecks:protectedFiles.length,privateDataWrites:false,engineUnchanged:true}));
 }finally{c.close();}
}
if(require.main===module)run(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1;});
