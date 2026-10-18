"use strict";
const fs=require("node:fs/promises");
const {parseHTML}=require("../node_modules/linkedom");
const origin="https://www.szakmester.hu",out="generated-artifacts/hu-second-repair";
const base="/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
const mode=process.argv[2]||"before";
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(35000)});return {r,text:await r.text()};}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const [{text:sitemap},{text:robots},{text:rawCategories}]=await Promise.all([get(origin+"/sitemap.xml"),get(origin+"/robots.txt"),get(origin+"/data/categories.json")]);
 const categories=JSON.parse(rawCategories);
 const paths=new Set(["/",base,"/kontakt","/arjegyzek","/impresszum","/aszf","/adatvedelem","/cookie-kezeles","/szabalyzat","/rolunk","/hirdetes-feladasa","/webshop","/mesterek-hirdetesei","/munkat-keresok","/tippek-trukkok","/premium-shop/index.php?type=sale","/premium-shop/index.php?type=rental"]);
 for(const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)){const u=new URL(m[1].replaceAll("&amp;","&"));if(u.hostname.replace(/^www\./,"")==="szakmester.hu")paths.add(u.pathname+u.search);}
 for(const c of categories)if(c.slug&&c.isActive!==false)paths.add(base+"/"+encodeURIComponent(c.slug));
 const list=[...paths],results=[];let next=0;
 async function worker(){
  for(;;){const at=next++;if(at>=list.length)return;const p=list[at];
   try{
    const start=Date.now(),{r,text}=await get(origin+p),{document:d}=parseHTML(text);
    const meta=n=>d.head.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.getAttribute("content")||"";
    const canon=[...d.head.querySelectorAll('link[rel="canonical"]')].map(n=>n.getAttribute("href"));
    results.push({path:p,status:r.status,final:r.url,milliseconds:Date.now()-start,title:d.title,description:meta("description"),robots:meta("robots"),canonical:canon,ogTitle:meta("og:title"),ogUrl:meta("og:url"),ogImage:meta("og:image"),language:d.documentElement.lang,h1:[...d.querySelectorAll("h1")].map(n=>n.textContent.trim()).slice(0,3),noscript:text.includes("<noscript"),bodyBytes:Buffer.byteLength(text),placeholders:/__SZ_(?:TITLE|DESC|CANON|ROBOTS|NOSCRIPT)__/.test(text)});
   }catch(e){results.push({path:p,error:e.name});}
   if(results.length%25===0)console.log(mode,results.length+"/"+list.length);
  }
 }
 await Promise.all([worker(),worker()]);
 results.sort((a,b)=>a.path.localeCompare(b.path));
 const duplicates=key=>{const groups=new Map();for(const r of results){const v=r[key];if(!v||r.status!==200)continue;if(!groups.has(v))groups.set(v,[]);groups.get(v).push(r.path);}return [...groups].filter(([,ps])=>ps.length>1).map(([value,paths])=>({value,paths}));};
 const summary={at:new Date().toISOString(),mode,total:results.length,errors:results.filter(r=>r.error||r.status!==200).length,duplicateTitles:duplicates("title"),duplicateDescriptions:duplicates("description"),invalidHead:results.filter(r=>r.status===200&&(!r.title||!r.description||r.canonical.length!==1||!r.ogTitle||!r.ogUrl||!r.ogImage||r.placeholders)).map(r=>r.path),robots,sitemapLocations:[...sitemap.matchAll(/<loc>/g)].length,results};
 await fs.writeFile(out+"/seo-"+mode+".json",JSON.stringify(summary,null,2));
 console.log(JSON.stringify({mode,total:summary.total,errors:summary.errors,duplicateTitleGroups:summary.duplicateTitles.length,duplicateDescriptionGroups:summary.duplicateDescriptions.length,invalidHead:summary.invalidHead.length}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
