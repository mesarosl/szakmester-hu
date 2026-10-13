"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{build}=require("./model.cjs");
async function main(){
 const model=build(JSON.parse(await fs.readFile("generated-artifacts/international-seo/baseline.json"))),results=[];
 const selected=model.rows.filter(r=>["home","tips","categories","masterAds"].includes(r.family));
 // Fetch raw HTML, not just a browser DOM: crawlers must receive the same tags.
 for(const row of selected){
  const url="https://www."+row.domain+row.path;
  const r=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(30000)}),html=await r.text();
  const head=html.slice(0,html.toLowerCase().indexOf("</head>")+7);
  const c=[...head.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/gi)];
  const a=[...head.matchAll(/<link\b[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/gi)].map(x=>({language:x[1],url:x[2].replaceAll("&amp;","&")}));
  const title=head.match(/<title[^>]*>(.*?)<\/title>/is)?.[1];
  const record={country:row.country,language:row.language,family:row.family,url,final:r.url,status:r.status,canonical:c[0]?.[1],alternateCount:a.length,title};
  results.push(record);
  console.log("RAW SEO",row.country,row.language,row.family,r.status,"canonical",c.length,"alternates",a.length);
  assert.equal(r.status,200,url);assert.equal(c.length,1,url);
  assert.equal(c[0][1].replaceAll("&amp;","&"),url,url);
  assert.equal((head.match(/<title\b/gi)||[]).length,1,url);
  assert.equal((head.match(/<meta\b[^>]*name="description"/gi)||[]).length,1,url);
  assert.equal(a.length,13,url);
  for(const expected of row.alternates)assert(a.some(x=>x.language===expected.language&&x.url===expected.url),url+" "+expected.language);
  assert(title?.includes(row.name),url+" missing country");
 }
 await fs.writeFile("generated-artifacts/international-seo/raw-audit.json",JSON.stringify(results,null,2));
 console.log("RAW SEO PASS",results.length,"server-rendered documents");
}
main().catch(e=>{console.error("SEO_AUDIT_FAILED",e.message);process.exitCode=1});
