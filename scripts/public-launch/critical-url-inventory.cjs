"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{parseHTML}=require("../node_modules/linkedom");
const OUT="generated-artifacts/hu-critical-repair",ORIGIN="https://www.szakmester.hu";
const mode=process.argv.includes("--after")?"after":"before";
const extend=process.argv.includes("--extend");
const extras=["/","/kontakt","/rolunk","/arjegyzek","/aszf","/adatvedelem","/impresszum","/cookie-kezeles",
 "/mesterek-hirdetesei","/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",
 "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",
 "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/munkat-keresok","/webshop",
 "/sos-mentoszolgalat.php","/premium-shop/index.php","/registration.php?country=hu&role=master",
 "/registration.php?country=hu&role=worker","/registration.php?country=hu&role=megrendelo","/munka-feladas.php"];
const apis=["/data/categories.json","/php/subcategories.php?all=1","/api/content.php","/php/pricing.php",
 "/php/news.php","/api/banners.php","/php/hu-public-masters.php","/php/public-workers.php",
 "/php/hu-job-board.php","/php/hu-employment-search.php?mode=offers",
 "/php/ad-surface.php","/php/master-ads.php","/php/daily-tips.php","/php/articles.php","/php/category-pages.php"];
function normalize(value,base=ORIGIN){
 try{const u=new URL(value,base);if(!["szakmester.hu","www.szakmester.hu"].includes(u.hostname)||!/^https?:$/.test(u.protocol))return null;
 if(u.hash.startsWith("#/")){const h=u.hash.slice(1);u.hash="";u.pathname=h.split("?")[0];u.search=h.includes("?")?h.slice(h.indexOf("?")):"";}
 for(const key of [...u.searchParams.keys()])if(/^utm_|^(fbclid|gclid)$/.test(key))u.searchParams.delete(key);
 u.hostname="www.szakmester.hu";u.protocol="https:";u.hash="";return u.href;
 }catch{return null;}
}
async function request(url){
 for(let attempt=0;attempt<2;attempt++){
  try{let response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(25000),headers:{"User-Agent":"SzakmesterOwnerRepair/1.0"}});
   const initialStatus=response.status,initialLocation=response.headers.get("location");
   if(initialStatus>=300&&initialStatus<400&&initialLocation){
    await response.body?.cancel();
    response=await fetch(new URL(initialLocation,url),{signal:AbortSignal.timeout(25000),headers:{"User-Agent":"SzakmesterOwnerRepair/1.0"}});
   }
   return{response,text:await response.text(),initialStatus,initialLocation};}catch(error){if(attempt)throw error;}
 }
}
function visibleText(node){const clone=node.cloneNode(true);for(const e of clone.querySelectorAll("script,style,template,noscript,[hidden]"))e.remove();return clone.textContent.replace(/\s+/g," ").trim();}
function csv(value){return '"'+String(value??"").replaceAll('"','""')+'"';}
(async()=>{
 await fs.mkdir(OUT,{recursive:true});
 const robots=await request(ORIGIN+"/robots.txt");
 const discovered=[...robots.text.matchAll(/^Sitemap:\s*(\S+)/gmi)].map(m=>m[1]);
 const urls=new Map(extras.map(p=>[new URL(p,ORIGIN).href,"public-entry"])),sitemaps=[],queue=[...new Set(["/sitemap.xml",...discovered])],seen=new Set();
 while(queue.length){
  const raw=queue.shift(),url=normalize(raw);if(!url||seen.has(url))continue;seen.add(url);
  try{const {response,text}=await request(url);sitemaps.push({url,status:response.status,xml:/<(?:urlset|sitemapindex)\b/.test(text)});
   for(const match of text.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)){const found=normalize(match[1].replaceAll("&amp;","&"));if(!found)continue;
    if(/<sitemapindex\b/.test(text))queue.push(found);
    else if(!/\.(?:webp|png|jpe?g|gif|svg|mp4|woff2)(?:\?|$)/i.test(found))urls.set(found,"sitemap");
   }
  }catch(error){sitemaps.push({url,error:error.name});}
 }
 const oldLinks=extend?JSON.parse(await fs.readFile(OUT+"/"+mode+"-internal-links.json","utf8")):[];
 const oldAssets=extend?JSON.parse(await fs.readFile(OUT+"/"+mode+"-asset-links.json","utf8")):[];
 function publicDocument(url){
  const u=new URL(url),p=u.pathname;
  return !/^\/(?:php|api|admin|assets|images|js|css|media|uploads)(?:\/|$)/.test(p)
   && !(/\\|\.(?:js|css|json|xml|png|jpe?g|webp|svg|mp4|pdf|woff2?)(?:$|\/)/i.test(p))
   && !/(?:^|[?&])(?:logout|delete|token|email_start|approve|reject|unsubscribe|csrf|key)=/i.test(u.search);
 }
 if(extend)for(const url of oldLinks)if(publicDocument(url)&&!urls.has(url))urls.set(url,"internal-link");
 const cached=mode==="before"||extend?JSON.parse(await fs.readFile(OUT+"/"+mode+"-url-metadata.json","utf8").catch(()=>"[]")):[];
 const previous=new Map(cached.filter(r=>r.status===200&&!r.error).map(r=>[r.url,r]));
 const records=[],links=new Set(oldLinks),assets=new Map(oldAssets.map(a=>[a.url,a])),tasks=[...urls];let cursor=0;
 async function worker(){
  while(cursor<tasks.length){
   const [url,source]=tasks[cursor++];let row={url,source};
   if(previous.has(url)){records.push(previous.get(url));continue;}
   try{
    const {response:r,text,initialStatus,initialLocation}=await request(url);row.status=initialStatus;row.finalStatus=r.status;row.location=initialLocation;row.finalUrl=r.url;row.type=r.headers.get("content-type");row.xRobots=r.headers.get("x-robots-tag");
    if(row.type?.includes("text/html")){
     const{document:d}=parseHTML(text),meta=(name)=>d.querySelector(`meta[name="${name}"]`)?.getAttribute("content")||"";
     row.title=d.querySelector("title")?.textContent.trim()||"";row.titleCount=d.querySelectorAll("title").length;row.description=meta("description");
     row.descriptionCount=d.querySelectorAll('meta[name="description"]').length;row.canonical=d.querySelector('link[rel="canonical"]')?.getAttribute("href")||"";
     row.canonicalCount=d.querySelectorAll('link[rel="canonical"]').length;row.robots=meta("robots");
     row.h1=[...d.querySelectorAll("h1")].filter(n=>!n.closest("noscript,[hidden],template")).map(n=>n.textContent.trim());
     row.ogTitle=d.querySelector('meta[property="og:title"]')?.getAttribute("content")||"";
     row.ogImage=d.querySelector('meta[property="og:image"]')?.getAttribute("content")||"";
     row.schemas=[];row.schemaErrors=[];
     for(const s of d.querySelectorAll('script[type="application/ld+json"]')){
      try{const value=JSON.parse(s.textContent);for(const item of value["@graph"]||(Array.isArray(value)?value:[value]))if(item?.["@type"])row.schemas.push(...(Array.isArray(item["@type"])?item["@type"]:[item["@type"]]));}
      catch{row.schemaErrors.push("INVALID_JSON_LD");}
     }
     const body=visibleText(d.body);
     row.publicClaims=[...body.matchAll(/.{0,55}(?:kizárólag ellenőrzött|minden szakember.{0,35}ellenőrz|nyilvános.{0,30}még nem).{0,130}/gi)].map(m=>m[0]);
     row.messageCandidates=[...body.matchAll(/.{0,45}(?:nem tölthető|betöltési hiba|HTTP 404|betöltés folyamatban).{0,90}/gi)].map(m=>m[0]);
     for(const a of d.querySelectorAll("a[href]")){const u=normalize(a.getAttribute("href"),r.url);if(u){links.add(u);if(extend&&publicDocument(u)&&!urls.has(u)){urls.set(u,"internal-link");tasks.push([u,"internal-link"]);}}}
     for(const a of d.querySelectorAll("img[src],script[src],link[rel=stylesheet][href]")){
      const raw=a.getAttribute("src")||a.getAttribute("href");if(/^(data:|blob:)/.test(raw||""))continue;
      const asset=normalize(raw,r.url);if(asset&&!assets.has(asset))assets.set(asset,{url:asset,kind:a.tagName,source:url});
     }
     row.missingAlt=d.querySelectorAll("img:not([alt])").length;
     const prose=d.querySelector("[data-hu-initial-category] article");
     if(prose){const t=visibleText(prose);row.descriptionBodyCharacters=t.length;}
    }
   }catch(error){row.error=error.name;}
   records.push(row);
   if(records.length%40===0){console.log(mode,"URL metadata:",records.length,"/",tasks.length);await fs.writeFile(OUT+"/"+mode+"-url-metadata.json",JSON.stringify(records,null,2));}
  }
 }
 await Promise.all([worker(),worker()]);
 const apiResults=[];
 for(const p of apis){
  const url=ORIGIN+p;try{const{response:r,text}=await request(url);let value;try{value=JSON.parse(text);}catch{}
   apiResults.push({url,status:r.status,type:r.headers.get("content-type"),json:value!==undefined,
    records:Array.isArray(value)?value.length:null,keys:value&&!Array.isArray(value)?Object.keys(value).slice(0,12):[]});
  }catch(error){apiResults.push({url,error:error.name});}
 }
 const groups=(key)=>{const m=new Map(),canon=new Set();for(const r of records){const v=r[key],identity=r.canonical||r.finalUrl||r.url;if(canon.has(identity))continue;canon.add(identity);if(v&&r.status===200&&!/noindex/.test(r.robots||r.xRobots||"")){if(!m.has(v))m.set(v,[]);m.get(v).push(r.url);}}return[...m].filter(([,a])=>a.length>1).map(([value,urls])=>({value,urls}));};
 await Promise.all([
 fs.writeFile(OUT+"/"+mode+"-url-metadata.json",JSON.stringify(records,null,2)),
 fs.writeFile(OUT+"/"+mode+"-internal-links.json",JSON.stringify([...links],null,2)),
 fs.writeFile(OUT+"/"+mode+"-asset-links.json",JSON.stringify([...assets.values()],null,2)),
 fs.writeFile(OUT+"/"+mode+"-api-results.json",JSON.stringify(apiResults,null,2)),
 fs.writeFile(OUT+"/"+mode+"-sitemaps.json",JSON.stringify(sitemaps,null,2)),
 fs.writeFile(OUT+"/"+mode+"-duplicate-metadata.json",JSON.stringify({titles:groups("title"),descriptions:groups("description")},null,2)),
 fs.writeFile(OUT+"/"+mode+"-url-list.csv",["url,status,final_status,final_url,title,description,h1,canonical,robots,og_image,json_ld_types,error",
 ...records.map(r=>[r.url,r.status,r.finalStatus||r.status,r.finalUrl,r.title,r.description,r.h1?.join(" | "),r.canonical,r.robots,r.ogImage,r.schemas?.join(" | "),r.error].map(csv).join(","))].join("\n"))
 ]);
 console.log("Metadata collection finished:",records.length,"URLs;",apiResults.length,"API requests;",assets.size,"referenced assets");
})().catch(error=>{console.error("URL metadata collection failed:",error.name);process.exitCode=1;});
