"use strict";
// Translate canonical question GENERATORS, retaining expressions, answer logic and IDs.
const fs=require("node:fs/promises"),path=require("node:path"),os=require("node:os"),{execFileSync}=require("node:child_process");
const OpenAI=require("../node_modules/openai"),ts=require(require.resolve("typescript",{paths:[path.resolve("artifacts/fachmeister")]}));
const source="scripts/src",out="generated-artifacts/at-de-parity/questions";
const isHuman=s=>/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(s)||/\b(Melyik|Mennyi|Hogyan|Mit |Mi |Ha |Egy |egy |nem |helyes|feladat|szakma|munka|mondat|jelent|perc|szinten)\b/.test(s);
function literals(file,text){
 const ast=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),items=[];
 function visit(n){
  if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)){
   if(isHuman(n.text))items.push({start:n.getStart(ast),end:n.end,text:n.text,template:false});
  }else if(ts.isTemplateExpression(n)){
   const expressions=[];let flat=n.head.text;
   for(const span of n.templateSpans){const key="__EXPR_"+expressions.length+"__";expressions.push("${"+span.expression.getText(ast)+"}");flat+=key+span.literal.text;}
   if(isHuman(flat))items.push({start:n.getStart(ast),end:n.end,text:flat,template:true,expressions});
   return;
  }
  ts.forEachChild(n,visit);
 }visit(ast);return items;
}
async function translate(unique,cacheFile){
 let cache=JSON.parse(await fs.readFile(cacheFile,"utf8").catch(e=>e.code==="ENOENT"?"{}":Promise.reject(e)));
 const missing=unique.filter(s=>!Object.hasOwn(cache,s)),batches=[];
 const batchSize=missing.length<100?5:35;
 let current=[],length=0;
 for(const text of missing){
  if(current.length&&(current.length>=batchSize||length+text.length>4800)){batches.push(current);current=[];length=0;}
  current.push(text);length+=text.length;
 }
 if(current.length)batches.push(current);
 const client=new OpenAI({apiKey:process.env.AI_INTEGRATIONS_OPENAI_API_KEY,baseURL:process.env.AI_INTEGRATIONS_OPENAI_BASE_URL});
 let next=0,done=0;
 await Promise.all(Array.from({length:2},async()=>{while(next<batches.length){
  const batch=batches[next++];let translated;
  for(let retry=0;retry<5&&!translated;retry++){
   try{
    const r=await client.chat.completions.create({model:"gpt-5-mini",reasoning_effort:"low",max_completion_tokens:14000,response_format:{type:"json_object"},messages:[
     {role:"system",content:"Return JSON object {translations:[...]} in exactly input order. Translate Hungarian educational instructions, explanations and UI labels into natural German (formal Sie). Preserve mathematical meaning, symbols, literal examples in language-learning tests and foreign-language vocabulary. Non-Hungarian words/examples must remain unchanged. Never translate machine identifiers. Preserve every __EXPR_n__ placeholder exactly once; placeholders may reorder for correct German grammar. Do not add/remove text, alter units/currencies, change correct answers, or generate new questions."},
     {role:"user",content:JSON.stringify(batch)}
    ]});
    const a=JSON.parse(r.choices[0].message.content).translations;
    if(!Array.isArray(a)||a.length!==batch.length||a.some(x=>typeof x!=="string"))throw Error("TRANSLATION_SHAPE");
    for(let i=0;i<a.length;i++){
     const before=(batch[i].match(/__EXPR_\d+__/g)||[]).sort(),after=(a[i].match(/__EXPR_\d+__/g)||[]).sort();
     if(JSON.stringify(before)!==JSON.stringify(after))throw Error("EXPRESSION_PLACEHOLDERS");
    }translated=a;
   }catch(e){if(retry===4)throw Error("QUESTION_TRANSLATION_FAILED "+(/^(TRANSLATION_SHAPE|EXPRESSION_PLACEHOLDERS)$/.test(e.message)?e.message:(e.code||e.name)));await new Promise(r=>setTimeout(r,1500*2**retry));}
  }
  for(let i=0;i<batch.length;i++)cache[batch[i]]=translated[i];
  await fs.writeFile(cacheFile,JSON.stringify(cache));
  console.log("CANONICAL GERMAN QUESTION TEXT",++done,"/",batches.length);
 }}));await fs.writeFile(cacheFile,JSON.stringify(cache));return cache;
}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const names=["generate-job-seeker-tests.cjs",...(await fs.readdir(source+"/job-seeker-tests")).filter(n=>n.endsWith(".cjs")).map(n=>"job-seeker-tests/"+n)];
 const files=[];
 for(const file of names){const text=await fs.readFile(source+"/"+file,"utf8");files.push({file,text,items:literals(file,text)});}
 const unique=[...new Set(files.flatMap(f=>f.items.map(x=>x.text)))];console.log("CANONICAL QUESTION GENERATOR TEXTS",unique.length);
 const cache=await translate(unique,out+"/de-generator-text.json"),tmp=await fs.mkdtemp(path.join(os.tmpdir(),"de-question-generators-"));
 try{
  for(const f of files){
   let text=f.text;
   for(const item of f.items.sort((a,b)=>b.start-a.start)){
    let value=cache[item.text],replacement;
    if(item.template){
     value=value.replace(/\\/g,"\\\\").replace(/`/g,"\\`");
     for(let i=0;i<item.expressions.length;i++)value=value.replaceAll("__EXPR_"+i+"__",item.expressions[i]);
     replacement="`"+value+"`";
    }else replacement=JSON.stringify(value);
    text=text.slice(0,item.start)+replacement+text.slice(item.end);
   }
   const dest=tmp+"/"+f.file;await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,text);
  }
  execFileSync(process.execPath,["generate-job-seeker-tests.cjs"],{cwd:tmp,stdio:"inherit",timeout:120000});
  const built=tmp+"/artifacts/szakmester/public/job-seeker-tests";
  const manifest=JSON.parse(await fs.readFile(built+"/manifest.json","utf8"));
  manifest.locale="de";
  manifest.translationSource="canonical-generators";
  if(manifest.questionCount!==35||manifest.secondsPerQuestion!==18||manifest.categories.length!==20)throw Error("GERMAN_TEST_RULE_DRIFT");
  for(const c of manifest.categories){
   const d=JSON.parse(await fs.readFile(built+"/"+path.basename(c.file),"utf8"));
   if(d.questions.length!==999||new Set(d.questions.map(q=>q.id)).size!==999)throw Error("GERMAN_BANK_ID_DRIFT "+c.id);
   for(const q of d.questions)if(q.options.filter(x=>x===q.answer).length!==1||new Set(q.options).size!==q.options.length)throw Error("GERMAN_ANSWER_DRIFT "+q.id);
   d.locale="de";d.translationSource="canonical-generators";
   await fs.writeFile(built+"/"+path.basename(c.file),JSON.stringify(d)+"\n");
  }
  await fs.writeFile(built+"/manifest.json",JSON.stringify(manifest,null,2)+"\n");
  await fs.cp(built,out+"/banks",{recursive:true});
  console.log("GERMAN CANONICAL QUESTION BANKS READY",20,"x",999,"questions; original logic and stable IDs retained");
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
}
if(require.main===module)main().catch(e=>{console.error("GERMAN_QUESTIONS_FAILED",e.message);process.exitCode=1;});
module.exports={literals,isHuman,translate};
