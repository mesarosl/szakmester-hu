"use strict";
const fs=require("node:fs/promises"),{head}=require("./model.cjs");
async function main(){
 const file="generated-artifacts/international-seo/baseline.json",sites=JSON.parse(await fs.readFile(file)),hu=sites.find(s=>s.site==="szakmester");
 const routes=["szakember-kategoria-mester-kategoriak-mestersegek-leirasai","szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester","munkaborze","munkat-keresok","tippek-trukkok","rolunk","kapcsolat","csomagok","impresszum","aszf","adatvedelem","cookie-kezeles","webshop","mesterhirdetesek"];
 hu.pages={};
 const home=head(hu.files["index.html"].content);
 for(const p of routes){
  const r=await fetch("https://www.szakmester.hu/"+p,{signal:AbortSignal.timeout(30000)});
  const text=await r.text(),h=head(text);
  if(!r.ok||!h.title||h.title===home.title){console.log("No verified HU counterpart:",p,r.status);continue;}
  hu.pages["/"+p]=text.slice(0,text.toLowerCase().indexOf("</head>")+7);
  console.log("HU existing page",p,h.title);
 }
 await fs.writeFile(file,JSON.stringify(sites),{mode:0o600});
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
