"use strict";
const fs=require("node:fs/promises"),catalog=require("./catalog.cjs");
async function get(url){
 const response=await fetch(url,{headers:{"Cache-Control":"no-cache"},signal:AbortSignal.timeout(30000)});
 const text=await response.text();if(!response.ok)throw Error(url+" HTTP "+response.status);
 return {status:response.status,text};
}
(async()=>{
 const countryPage=await fs.readFile("artifacts/mojmajstor/src/pages/CountryPage.tsx","utf8");
 const regionalShops=[...countryPage.matchAll(/^  (si|hr|rs|ba|me|mk): .*?shop:"([^"]+)"/gm)].map(([,country,slug])=>"/"+Object.keys(catalog.aliases).find(prefix=>catalog.aliases[prefix]===country)+"/"+slug);
 if(regionalShops.length!==6)throw Error("Missing actual national shop route");
 const shopPaths={"szakmester.hu":["/premium-shop/index.php?type=sale"],"masterbun.ro":["/magazin/"],"dobrymistrz.pl":["/sklep/"],"werkbijons.eu":["/webshop/"],"fachmeister.eu":["/at/webshop","/de/webshop"],"mojmajstor.eu":regionalShops};
 const rows=[];
 for(const host of Object.keys(catalog.hosts).filter(host=>!process.argv[2]||host===process.argv[2])){
  const root="https://www."+host;
  const [page,script,style,data]=await Promise.all([get(root+"/"),get(root+"/js/proba-test-ads.js"),get(root+"/css/proba-test-ads.css"),get(root+"/data/proba-test-ads.json")]);
  const parsed=JSON.parse(data.text);
  if(!page.text.includes("data-proba-loader"))throw Error("Root loader missing: "+host);
  if(!script.text.includes("__probaTestAdsInstalled")||!style.text.includes(".proba-dialog"))throw Error("Assets missing");
  if(parsed.items.length!==6||parsed.items.some(i=>i.title!=="Próba"||i.company!=="Próba Kft."||i.email!=="info@proba.com"||i.phone!=="234456789"||!i.isTest||i.isRealMember||i.canOrder||i.canRent||i.canSendMessages||i.countInRealStatistics))throw Error("Unsafe or missing fixtures");
  const row={host,root:page.status,script:script.status,css:style.status,feed:data.status,items:parsed.items.length,isolated:true};
  if(host!=="mastrolavoro.it"){
   row.shops=[];
   for(const path of shopPaths[host]){
    const market=await get(root+path);
    const checked={path,status:market.status,loader:market.text.includes("data-proba-loader")};
    row.shops.push(checked);if(!checked.loader)throw Error("Actual market loader missing: "+host+path);
   }
  }
  rows.push(row);
  await fs.writeFile("generated-artifacts/proba-test-ads/http-verification"+(process.argv[2]?"-"+process.argv[2]:"")+".json",JSON.stringify({at:new Date().toISOString(),rows},null,2));
  console.log(host+": six safe test listings; root and native loader verified");
 }
})().catch(error=>{console.error(error.message);process.exitCode=1});
