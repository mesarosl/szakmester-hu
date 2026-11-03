"use strict";
// Read-only audit of every currently published Hungarian practice-test bank.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const base="generated-artifacts/hu-practice-test-audit",origin="https://www.szakmester.hu/";
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
async function fetchText(relative){
 const url=new URL(relative,origin);if(url.origin!==new URL(origin).origin)throw Error("CROSS_ORIGIN");
 const r=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error("HTTP_"+r.status);
 return r.text();
}
(async()=>{
 for(const f of [".gitignore",".replitignore"])if(!(await fs.readFile(f,"utf8")).includes("/generated-artifacts/"))throw Error("OUTPUT_NOT_IGNORED");
 await fs.mkdir(base+"/live",{recursive:true});
 const text=await fetchText("job-seeker-tests/manifest.json"),manifest=JSON.parse(text);
 await fs.writeFile(base+"/live/manifest.json",text);
 const results=[],all=[],structural=[],families=[],fingerprints=new Map();
 const queue=manifest.categories.slice();
 await Promise.all(Array.from({length:4},async()=>{
  for(let c;(c=queue.shift());){
   const raw=await fetchText(c.file),bank=JSON.parse(raw);
   await fs.writeFile(base+"/live/"+path.basename(c.file),raw);
   const local=await fs.readFile("artifacts/szakmester/public/"+c.file,"utf8").catch(()=>"");
   const ids=new Set(),groups=new Map(),prompts=new Map();
   for(const q of bank.questions){
    const row={category:c.id,title:c.title,...q};all.push(row);
    const issues=[];
    if(ids.has(q.id))issues.push("Ismétlődő azonosító");ids.add(q.id);
    if(!q.prompt?.trim()||!q.explanation?.trim())issues.push("Üres kérdés vagy magyarázat");
    if(!Array.isArray(q.options)||q.options.length!==4)issues.push("Nem négy válaszlehetőség");
    if(new Set(q.options).size!==4)issues.push("Ismétlődő válaszlehetőség");
    if(q.options.filter(x=>x===q.answer).length!==1)issues.push("A helyes válasz nem pontosan egyszer szerepel");
    const body=[q.prompt,...q.options,q.explanation].join("\n");
    if(/\uFFFD|Ã.|Â.|â€|\\u[0-9a-f]{4}|\\n|<\/?[a-z][^>]*>/.test(body))issues.push("Kódolási vagy nyers jelölési gyanú");
    if(/[\u202A-\u202E\u2066-\u2069]/.test(body))issues.push("Rejtett irányváltó karakter");
    if(issues.length)structural.push({category:c.id,id:q.id,issues});
    const family=q.difficulty+"|"+q.family;
    if(!groups.has(family))groups.set(family,[]);groups.get(family).push(q);
    if(!prompts.has(q.prompt))prompts.set(q.prompt,[]);prompts.get(q.prompt).push(q.id);
    const fingerprint=JSON.stringify([q.prompt,q.options.slice().sort(),q.answer]);
    if(!fingerprints.has(fingerprint))fingerprints.set(fingerprint,[]);fingerprints.get(fingerprint).push({category:c.id,id:q.id});
   }
   for(const [key,rows]of groups)families.push({category:c.id,title:c.title,key,count:rows.length,samples:[rows[0],rows[Math.floor(rows.length/2)],rows[rows.length-1]]});
   results.push({id:c.id,title:c.title,questions:bank.questions.length,liveMatchesLocal:sha(raw)===sha(local),sha256:sha(raw),families:groups.size,duplicatePrompts:[...prompts.values()].filter(r=>r.length>1).reduce((n,r)=>n+r.length-1,0),maxPromptLength:Math.max(...bank.questions.map(q=>q.prompt.length)),maxOptionLength:Math.max(...bank.questions.flatMap(q=>q.options.map(s=>s.length)))});
  }
 }));
 const sharedQuestions=[...fingerprints.values()].filter(r=>r.length>1);
 for(const [name,value]of Object.entries({inventory:results,structural,families,questions:all,sharedQuestions})){
  await fs.writeFile(base+"/"+name+".json",JSON.stringify(value,null,2)+"\n");
 }
 for(const relative of ["js/job-seeker-tests-ui-v1.js","js/job-seeker-tests-engine-v1.js","css/job-seeker-tests-v1.css"]){
  const raw=await fetchText(relative);await fs.writeFile(base+"/live/"+path.basename(relative),raw);
 }
 console.log(JSON.stringify({categories:results.length,questions:all.length,structuralIssues:structural.length,families:families.length,liveDifferentFromLocal:results.filter(r=>!r.liveMatchesLocal).map(r=>r.id),inventory:results},null,2));
})().catch(e=>{console.error("Practice test audit:",e.code||e.message);process.exitCode=1;});
