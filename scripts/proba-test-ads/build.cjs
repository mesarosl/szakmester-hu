const fs=require("node:fs/promises"),path=require("node:path"),catalog=require("./catalog.cjs");
const source=__dirname;
const sites=Object.keys(catalog.sites);
(async()=>{
 for(const site of sites){
  const root="artifacts/"+site,publicRoot=root+"/public";
  for(const [from,to]of [["public.js","js/proba-test-ads.js"],["public.css","css/proba-test-ads.css"]]){
   await fs.mkdir(path.dirname(publicRoot+"/"+to),{recursive:true});
   await fs.copyFile(path.join(source,from),publicRoot+"/"+to);
  }
  await fs.mkdir(publicRoot+"/data",{recursive:true});
  await fs.writeFile(publicRoot+"/data/proba-test-ads.json",JSON.stringify(catalog));
  await fs.writeFile(root+"/PROBA-TEST-ADS.md","# Próba – tulajdonosi tesztmegjelenések\n\nMind a hat típus megjelenítése ezen az országos oldalon kifejezetten engedélyezett. Minden kártya helyi nyelvű tesztjelölést kap. Nem valós tag, ajánlat, rendelés vagy bérlés; az ajándékkeret és a valódi statisztikák nem módosulnak. A kapcsolati adatok a tulajdonos által megadott tesztadatok, rájuk nem küldünk értesítést.\n\nA közös forrás: scripts/proba-test-ads/. Az olasz bemutató nem aktivál regisztrációt vagy más országos szolgáltatást. A meglévő hirdetések, kategóriák és oldaltartalom megmaradnak.\n");
 }
 console.log("Built six isolated fixtures for",sites.length,"country sites");
})().catch(error=>{console.error(error.message);process.exitCode=1});
