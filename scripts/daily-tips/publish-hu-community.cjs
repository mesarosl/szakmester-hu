"use strict";
// HU only. Uses the existing authenticated, locked editorial API for all additions.
const fs=require("fs"),path=require("path"),{Readable}=require("stream"),crypto=require("crypto"),assert=require("assert/strict");
const sharp=require("../node_modules/sharp"),{connect,read,sha,request}=require("./remote.cjs");
const articles=require("./hu-community-articles.cjs");
const root="/szakmester.hu/public_html",local="artifacts/szakmester/public",out="generated-artifacts/hu-tips-community";
async function main(){
 fs.mkdirSync(out,{recursive:true});
 const c=await connect(),promoted=[];
 async function put(name,after){
  const before=await read(c,root+"/"+name);
  if(before?.equals(after))return;
  if(before){const dest=out+"/before/"+name;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,before);}
  const stage=root+"/"+name+".hu-tips-"+crypto.randomBytes(8).toString("hex")+".php";
  try{
   await c.uploadFrom(Readable.from([after]),stage);assert.equal(sha(await read(c,stage)),sha(after));
   const now=await read(c,root+"/"+name);assert.equal(now?sha(now):null,before?sha(before):null,"Concurrent live edit: "+name);
   await c.rename(stage,root+"/"+name);assert.equal(sha(await read(c,root+"/"+name)),sha(after));
   promoted.push({name,sha:sha(after)});
  }finally{await c.remove(stage,true).catch(()=>{});}
 }
 try{
  const publicBefore=fs.existsSync(out+"/public-before.json")
   ? JSON.parse(fs.readFileSync(out+"/public-before.json","utf8"))
   : await (await fetch("https://www.szakmester.hu/php/daily-tips.php?country=hu")).json();
  if(!fs.existsSync(out+"/public-before.json"))fs.writeFileSync(out+"/public-before.json",JSON.stringify(publicBefore));
  const keyBytes=await read(c,root+"/admin-data/daily-tips-private/key");assert(keyBytes,"Missing native article authorization");
  const key=keyBytes.toString().trim(),market={domain:"szakmester.hu"};
  const state=await request(market,key,{action:"state",country:"hu"});
  const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Budapest"}).format(new Date()),owner=crypto.randomUUID();
  const published=[];
  for(let i=0;i<articles.length;i++){
   const a=articles[i],existing=state.articles.find(x=>x.title===a.title&&!x.deleted);
   if(existing){published.push(existing);continue;}
   const id=day+"-extra-"+(i+1);assert(!state.articles.some(x=>x.id===id),"Existing editorial slot is preserved: "+id);
   const original=await read(c,root+"/"+a.sourceImage)
    || (fs.existsSync(local+"/"+a.sourceImage) ? fs.readFileSync(local+"/"+a.sourceImage) : null);
   assert(original,"Missing existing editorial image: "+a.sourceImage);
   const bytes=await sharp(original).rotate().resize(1200,800,{fit:"inside",withoutEnlargement:true}).webp({quality:76}).toBuffer();
   const info=await sharp(bytes).metadata();assert(bytes.length<=204800&&info.width<=1200&&info.height<=800);
   const image="media/daily-tips/szakmester-hu-"+a.slug+"-"+sha(bytes).slice(0,32)+".webp";
   await put(image,bytes);fs.mkdirSync(local+"/media/daily-tips",{recursive:true});fs.writeFileSync(local+"/"+image,bytes);
   const claim=await request(market,key,{action:"claim",country:"hu",id,owner});assert(claim.claimed,"Article lease unavailable");
   const {title,excerpt,body,imageAlt,sources}=a;
   const result=await request(market,key,{action:"create",country:"hu",id,owner,article:{title,excerpt,body,imageAlt,sources,image,published:true}});
   assert(result.saved,"Article not saved");published.push(result.article);
   console.log("Published",id,title);
  }
  for(const name of ["php/hu-tips-public.php","js/hu-tips-public.js","tippek-sitemap.php"])await put(name,fs.readFileSync(local+"/"+name));
  const seoName="js/international-seo-6f12ed2316e6.js";
  const seoBefore=await read(c,root+"/"+seoName);assert(seoBefore,"Missing active SEO head observer");
  let seo=seoBefore.toString();
  if(!seo.includes('getElementById("hu-tips-document")')){
   const marker="   if(document.title!==title)document.title=title;";
   const localSeo=fs.readFileSync(local+"/"+seoName,"utf8");
   const begin=localSeo.indexOf("   // HU article metadata");
   const end=localSeo.indexOf(marker,begin);
   assert(begin>0&&end>begin&&seo.split(marker).length===2,"Unknown SEO observer version");
   seo=seo.replace(marker,localSeo.slice(begin,end)+marker);
  }
  await put(seoName,Buffer.from(seo));
  // Extend the *current* live wrapper, preserving other approved live edits.
  const contractBefore=await read(c,root+"/php/hu-document-contract.php");assert(contractBefore);
  let contract=contractBefore.toString();
  if(!contract.includes("require_once __DIR__.'/hu-tips-public.php';")){
   assert(contract.includes("function huDocumentTypes("));contract=contract.replace("function huDocumentTypes(","require_once __DIR__.'/hu-tips-public.php';\nfunction huDocumentTypes(");
  }
  if(!contract.includes("$html = huTipsDocument($html);")){
   assert(contract.includes("function huDocumentContract(string $html): string\n{"));
   contract=contract.replace("function huDocumentContract(string $html): string\n{","function huDocumentContract(string $html): string\n{\n    $html = huTipsDocument($html);");
  }
  const check=out+"/checked-contract.php";fs.writeFileSync(check,contract);require("child_process").execFileSync("php",["-l",check]);
  await put("php/hu-document-contract.php",Buffer.from(contract));
  const robots=await read(c,root+"/robots.txt");assert(robots);
  if(!robots.toString().includes("Sitemap: https://www.szakmester.hu/tippek-sitemap.php"))await put("robots.txt",Buffer.from(robots.toString().trimEnd()+"\nSitemap: https://www.szakmester.hu/tippek-sitemap.php\n"));
  const feed=await (await fetch("https://www.szakmester.hu/php/daily-tips.php?country=hu")).json();
  assert(publicBefore.articles.every(a=>feed.articles.some(b=>a.id===b.id&&a.title===b.title)),"Older article lost");
  assert(published.every(a=>feed.articles.some(b=>a.id===b.id)),"New article missing");
  const map=await (await fetch("https://www.szakmester.hu/tippek-sitemap.php")).text();
  for(const a of feed.articles)assert(map.includes("tip="+a.id),"Article missing from sitemap: "+a.id);
  const results=[];
  for(const a of feed.articles){
   const r=await fetch("https://www.szakmester.hu/tippek-trukkok?tip="+a.id,{signal:AbortSignal.timeout(30000)}),html=await r.text();
   assert.equal(r.status,200);assert(html.includes("data-hu-tips-schema"));assert(html.includes("mainEntityOfPage"));assert(html.includes(a.title.replaceAll("&","&amp;")),"Missing article title");
   assert(html.includes("index, follow, max-image-preview:large"));assert(html.includes('data-hu-tips-server'));
   const schema=JSON.parse(html.match(/<script\b[^>]*data-hu-tips-schema[^>]*>([\s\S]*?)<\/script>/i)?.[1]||"null");
   assert.equal(schema?.articleBody,a.body,"Full article body missing from public document");
   const paragraph=a.body.split(/\n\s*\n/).find(p=>p.trim()&&!p.startsWith("## ")).trim().slice(0,45);
   const escaped=paragraph.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
   assert(html.includes(escaped),"Missing server article paragraph");
   results.push({id:a.id,status:r.status,serverContent:true,metadata:true});
  }
  fs.writeFileSync(out+"/receipt.json",JSON.stringify({at:new Date().toISOString(),newArticles:published.map(a=>({id:a.id,title:a.title})),previousCount:publicBefore.articles.length,totalCount:feed.articles.length,files:promoted,results},null,2));
  console.log("Verified",feed.articles.length,"articles; prior articles preserved; HU only.");
 }finally{c.close();}
}
main().catch(e=>{console.error("HU TIPS:",e.message);process.exitCode=1;});
