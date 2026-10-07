/* Captured live presentation effects, localized without removing sections. */
const fs=require("node:fs/promises");
const path=require("node:path");
const {translate}=require("./romania-mirror-localizer.cjs");
const reference=path.resolve(__dirname,"../../artifacts/masterbun/reference/hu-live");
const destination=path.resolve(__dirname,"../../artifacts/masterbun/public");
const routeAliases={
  "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai":"/categorii",
  "/szakember-mester-kereso-mesterek-szakemberek":"/mesteri",
  "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok":"/bursa-de-lucrari",
  "/tippek-trukkok":"/sfaturi","/munkat-keresok":"/persoane-in-cautarea-unui-loc-de-munca",
  "/mesterek-hirdetesei":"/anunturi-de-la-mesteri","/webshop":"/magazin",
  "/regisztracio/mester":"/inregistrare/meserias",
  "/regisztracio/munkas":"/inregistrare/lucrator",
  "/regisztracio/megrendelo":"/inregistrare/client",
  "/kontakt":"/contact","/rolunk":"/despre-noi","/arjegyzek":"/pachete"
};
async function run(){
  // These public dependencies are dynamically loaded by the captured network
  // script, so they are not linked directly in its HTML reference.
  for(const [directory,name] of [["js","package-panels.js"],["css","package-panels.css"]]){
    const response=await fetch(`https://www.szakmester.hu/${directory}/${name}`);
    if(!response.ok)throw Error(`Missing public presentation dependency: ${name}`);
    await fs.writeFile(path.join(reference,directory,name),await response.text());
  }
  let count=0,textCount=0;
  for(const directory of ["js","css"]){
    await fs.mkdir(path.join(destination,directory),{recursive:true});
    for(const entry of await fs.readdir(path.join(reference,directory),{withFileTypes:true})){
      if(!entry.isFile())continue;
      const file=path.join(reference,directory,entry.name);
      let code=await fs.readFile(file,"utf8");
      if(directory==="js"){
        const result=translate(code,file);
        code=result.code;textCount+=result.translated;
        for(const [source,target] of Object.entries(routeAliases))code=code.split(source).join(target);
        if(entry.name==="banner-studio-live.js"){
          // Preserve the separate network renderer's ownership of its nodes.
          code=code.replace('".managed-banner-slot[data-banner-studio-live]"',
            '".managed-banner-slot[data-banner-studio-live]:not([data-network-ad-slider])"');
        }
      }
      await fs.writeFile(path.join(destination,directory,entry.name),code);
      count++;
    }
  }
  await fs.writeFile(path.join(destination,"source-effects-manifest.json"),JSON.stringify({
    source:"https://www.szakmester.hu/",purpose:"Complete captured visual effects; static literal localization only",
    files:count,translatedLiterals:textCount
  },null,2)+"\n");
  // The live header/footer settings are public UI, not an admin backup. Keep a
  // localized source fallback without replacing mutable Romanian settings.
  const settingsResponse=await fetch("https://www.szakmester.hu/data/site-settings.json");
  if(!settingsResponse.ok)throw Error("Live public header/footer settings unavailable");
  const sourceSettings=await settingsResponse.json();
  const dictionary=JSON.parse(await fs.readFile(path.resolve(__dirname,"../../artifacts/masterbun/src/mirror-locales/ro.json"),"utf8"));
  const normalize=text=>text.replace(/\s+/g," ").trim();
  const localize=value=>{
    if(typeof value==="string")return dictionary[normalize(value)]??value;
    if(Array.isArray(value))return value.map(localize);
    if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,localize(item)]));
    return value;
  };
  const visibleKeys=["phone","phone_href","email","insurance_email","address","sliders","info_messages","slogan",
    "header_registration_visible","header_registration_label","facebook","instagram","tiktok","youtube"];
  const settings=Object.fromEntries(visibleKeys.filter(key=>key in sourceSettings).map(key=>[key,localize(sourceSettings[key])]));
  // Romanian contact number is owner-approved; a fresh HU reference must not restore the old one.
  settings.phone="+43 650 963 6300";
  settings.phone_href="tel:+436509636300";
  await fs.writeFile(path.resolve(__dirname,"../../artifacts/masterbun/src/mirror/primary/data/live-site-settings.ro.json"),JSON.stringify(settings,null,2)+"\n");
  await fs.writeFile(path.join(destination,"mirror","insurance-public-config.json"),JSON.stringify({
    insurance_email:settings.insurance_email??settings.email
  },null,2)+"\n");
  const pricingResponse=await fetch("https://www.szakmester.hu/php/pricing.php");
  if(!pricingResponse.ok)throw Error("Public reference pricing unavailable");
  await fs.writeFile(path.resolve(__dirname,"../../artifacts/masterbun/src/mirror/primary/data/pricing-reference.ro.json"),
    JSON.stringify(localize(await pricingResponse.json()),null,2)+"\n");
  const bannersResponse=await fetch("https://www.szakmester.hu/api/banners.php");
  if(!bannersResponse.ok)throw Error("Public banner reference unavailable");
  const banners=localize(await bannersResponse.json());
  for(const banner of banners){
    if(typeof banner.link==="string"&&/szakmester\.hu\/#\/kontakt/.test(banner.link))banner.link="/contact";
    if(typeof banner.href==="string"&&/szakmester\.hu\/#\/kontakt/.test(banner.href))banner.href="/contact";
  }
  await fs.writeFile(path.resolve(__dirname,"../../artifacts/masterbun/src/mirror/primary/data/banners-reference.ro.json"),
    JSON.stringify(banners,null,2)+"\n");
  console.log(JSON.stringify({effectFiles:count,translatedLiterals:textCount}));
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={routeAliases,run};
