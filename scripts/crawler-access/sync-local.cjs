/* Builds only public crawl metadata from the shared policy; no taxonomy or bundle changes. */
const fs=require("node:fs/promises"),path=require("node:path"),p=require("./policy.cjs");
const nav=require("./navigation.cjs");
async function run(){
 for(const site of Object.keys(p.markets)){
  const root=path.resolve(__dirname,"../../artifacts",site),file=path.join(root,"index.html");
  const origin="https://www."+p.markets[site];
  const links=nav[site].map(([route,label])=>({url:origin+route,label}));
  await fs.writeFile(file,p.html(await fs.readFile(file,"utf8"),site,links));
  const config=path.join(root,"public/php/content-protection/config.php");
  try{await fs.writeFile(config,p.config(await fs.readFile(config,"utf8")));}catch(e){if(e.code!=="ENOENT")throw e;}
  await fs.writeFile(path.join(root,"public/robots.txt"),p.robots(site));
  const mapFile=path.join(root,"public/sitemap.xml");let old="";
  try{old=await fs.readFile(mapFile,"utf8");}catch(e){if(e.code!=="ENOENT")throw e;}
  if(process.argv.includes("--verified-live-sitemaps")){
   try{
    const response=await fetch(origin+"/sitemap.xml",{signal:AbortSignal.timeout(12000)});
    const remote=await response.text();
    if(!response.ok||!remote.includes("<urlset"))throw Error("Missing verified live sitemap for "+site);
    old=remote;
   }catch(e){
    if(site!=="mastrolavoro"||!require("../content-protection/network.cjs").isDnsUnavailable(e))throw e;
    console.log(site+": DNS unavailable; retained local sitemap");
   }
  }
  await fs.writeFile(mapFile,p.sitemap(site,[...old.matchAll(/<loc>(.*?)<\/loc>/gs)].map(m=>m[1].replace(/&amp;/g,"&"))));
  const controller=site==="werkbijons"?"public/categorieen/index.php":site==="szakmester"?"public/index.php":null;
  if(controller){const target=path.join(root,controller);await fs.writeFile(target,(site==="werkbijons"?p.dutchController:p.hungarianController)(await fs.readFile(target,"utf8")));}
  await fs.writeFile(path.join(root,"CRAWLER_ACCESS.md"),
   "# "+p.markets[site]+" – nyilvános robotbejárás, 2026-10-05\n\n"+
   (site==="mastrolavoro"?"Helyben előkészítve; élesben nem publikált. Az olasz DNS nem elérhető és nincs meglévő nyilvános belépőoldal. Nem indítottuk el a platformot.\n\n":
    "Loopia-éles HTTPS-ellenőrzéssel igazolt: nyilvános index/follow meta, engedélyező robots.txt és tiszta, hash nélküli oldaltérkép. A holland külön statikus belépők és kategória-PHP is kezelve.\n\n")+
   "Nyitási tájékoztató: "+p.text[site]+"\n\n"+
   "A PHP sebességalapú robotkorlátozás kikapcsolva; a böngészős másolásvédelem külön funkció. Az admin/privát/API kizárások, hitelesítés, jóváhagyási szabályok és beküldési szünet változatlanok. Hibás vagy nem nyilvános profiloldalakat nem nyitottunk indexelésre.\n\n"+
   "Közös szabály és védett kiadás: scripts/crawler-access. A robotbejárás és indexelés időpontja, valamint a sitelinkek megjelenése a keresők döntése, nem garantált eredmény.\n");
  const protectionNote=path.join(root,"CONTENT_PROTECTION.md");
  try{
   const old=await fs.readFile(protectionNote,"utf8");
   await fs.writeFile(protectionNote,"> Aktuális keresőrobot-szabály: a nyilvános PHP sebességkorlátozás kikapcsolva; robotbejárás engedélyezve. A régebbi aktiválási adatok alább történeti állapotot írnak le. Részletek: CRAWLER_ACCESS.md.\n\n"+
    old.replace(/^> Aktuális keresőrobot-szabály:[^\n]*\n\n/,""));
  }catch(e){if(e.code!=="ENOENT")throw e;}
 }
 console.log("Seven local sites: public crawling enabled, November notices prepared, private exclusions retained");
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
