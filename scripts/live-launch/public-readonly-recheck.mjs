import fs from "node:fs/promises";
import crypto from "node:crypto";
const dir="generated-artifacts/hu-readonly-recheck-20261102";
await fs.mkdir(dir,{recursive:true});
const paths=["/","/robots.txt","/sitemap.xml","/sitemap_index.xml","/api/","/api/categories","/api/profiles","/categories",
 "/data/categories.json","/php/hu-public-masters.php?limit=20","/php/public-workers.php","/php/news.php",
 "/api/banners.php","/php/pricing.php","/php/ad-slider.php?market=hu","/php/ad-surface.php?market=hu",
 "/php/articles.php","/api/content.php"];
const origins=["https://szakmester.hu","https://www.szakmester.hu"],results=[];
async function inspect(origin,path){
 const started=Date.now(),hops=[];let url=origin+path;
 try{
  let response;
  for(let n=0;n<10;n++){
   response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(25000),headers:{"User-Agent":"Szakmester-Owner-ReadOnly-Audit/1.0",Accept:"application/json,text/html,text/plain,*/*"}});
   const location=response.headers.get("location");hops.push({url,status:response.status,...(location?{location}:{})});
   if(response.status>=300&&response.status<400&&location){
    await response.body?.cancel();const next=new URL(location,url);
    if(!["szakmester.hu","www.szakmester.hu"].includes(next.hostname))throw Error("Unexpected external redirect");
    url=next.href;continue;
   }
   break;
  }
  const body=await response.text(),headers=Object.fromEntries(["content-type","server","cache-control","x-robots-tag"].map(k=>[k,response.headers.get(k)]));
  let json;try{json=JSON.parse(body);}catch{}
  const arrays={};if(Array.isArray(json))arrays.result=json.length;
  else if(json&&typeof json==="object")for(const [k,v]of Object.entries(json))if(Array.isArray(v))arrays[k]=v.length;
  const title=body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const scripts=[...body.matchAll(/<script[^>]+\bsrc=["']([^"']+)/gi)].map(m=>m[1]);
  const links=[...body.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]);
  const canonical=links.find(x=>/\brel=["']canonical["']/i.test(x))?.match(/\bhref=["']([^"']+)/i)?.[1]||null;
  const metas=[...body.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
  const description=metas.find(x=>/\bname=["']description["']/i.test(x))?.match(/\bcontent=["']([^"']*)/i)?.[1]||null;
  const messages=[...new Set((body.replace(/<[^>]+>/g," ").replace(/\s+/g," ").match(/[^.!?<>]{0,100}(?:betöltése sikertelen|nem tölthető be|nem tölthetők be|HTTP 404|Betöltési hiba|tervezett szolgáltatás)[^.!?<>]{0,100}/gi)||[]))].slice(0,20);
  const row={origin,path,finalUrl:url,hops,status:response.status,milliseconds:Date.now()-started,headers,bytes:Buffer.byteLength(body),sha256:crypto.createHash("sha256").update(body).digest("hex"),json:json!==undefined,jsonKind:Array.isArray(json)?"array":json&&typeof json==="object"?"object":null,keys:json&&!Array.isArray(json)&&typeof json==="object"?Object.keys(json):[],arrays,title,canonical,description,scripts,rawHtmlMessages:messages};
  if(path==="/robots.txt")row.robotsLines=body.split(/\r?\n/).slice(0,36);
  if(path.includes("sitemap"))Object.assign(row,{xml:/^\s*(?:<\?xml\b|<(?:urlset|sitemapindex)\b)/i.test(body),urlCount:(body.match(/<loc>/g)||[]).length,firstLocations:[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].slice(0,5).map(m=>m[1])});
  if(path==="/")await fs.writeFile(dir+"/"+(origin.includes("www.")?"www":"apex")+"-home.html",body);
  return row;
 }catch(e){return{origin,path,hops,error:e.name,milliseconds:Date.now()-started};}
}
const queue=origins.flatMap(origin=>paths.map(path=>({origin,path})));
for(let i=0;i<queue.length;i+=4){
 const batch=await Promise.all(queue.slice(i,i+4).map(x=>inspect(x.origin,x.path)));results.push(...batch);
}
await fs.writeFile(dir+"/public-results.json",JSON.stringify({at:new Date().toISOString(),method:"Read-only public GET requests; no production file changes or authenticated writes",results},null,2));
for(const r of results)console.log(JSON.stringify({host:new URL(r.origin).host,path:r.path,status:r.status,error:r.error,redirects:r.hops?.length-1,finalUrl:r.finalUrl,type:r.headers?.["content-type"],json:r.json,arrays:r.arrays,xml:r.xml,urlCount:r.urlCount,ms:r.milliseconds}));
console.log(JSON.stringify({report:dir+"/public-results.json",requests:results.length,productionWrites:0}));
