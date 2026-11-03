"use strict";
// Public evidence only. Never copy the backup or private account/mail contents.
const fs=require("node:fs/promises"),path=require("node:path");
const base="generated-artifacts/hu-critical-repair",out=base+"/delivery";
const escape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const csvCell=value=>{let s=Array.isArray(value)?value.join(" | "):String(value??"");if(/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
const csv=(headers,rows)=>"\uFEFF"+[headers,...rows].map(row=>row.map(csvCell).join(";")).join("\r\n")+"\r\n";
async function json(name,fallback){try{return JSON.parse(await fs.readFile(base+"/"+name,"utf8"));}catch(error){if(fallback!==undefined&&error.code==="ENOENT")return fallback;throw error;}}
function indexable(r){return r.status===200&&/text\/html/i.test(r.type||"")&&!/noindex/i.test((r.robots||"")+" "+(r.xRobots||""))&&new URL(r.canonical||r.url).href===new URL(r.finalUrl||r.url).href;}
function table(headers,rows){return "<table><thead><tr>"+headers.map(h=>"<th>"+escape(h)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(row=>"<tr>"+row.map(c=>"<td>"+escape(c)+"</td>").join("")+"</tr>").join("")+"</tbody></table>";}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const rows=await json("after-url-metadata.json"),api=await json("after-api-results.json"),assets=await json("asset-checks.json"),release=await json("release/receipt.json");
 const backup=await json("full-backup/manifest.json"),duplicates=await json("after-duplicate-metadata.json"),cats=JSON.parse(await fs.readFile("artifacts/szakmester/public/data/categories.json","utf8"));
 const direct=rows.filter(indexable),metadataProblems=direct.filter(r=>r.titleCount!==1||!r.title||r.descriptionCount!==1||!r.description||(r.h1||[]).length!==1||r.canonicalCount!==1||!r.canonical||!r.ogTitle||!r.ogImage||!(r.schemas||[]).includes("BreadcrumbList")||(r.schemaErrors||[]).length||r.missingAlt||(r.publicClaims||[]).length);
 const errors=rows.filter(r=>r.status>=400||r.error),badAssets=assets.filter(r=>!r.valid);
 const overlapFamilies=[
  ["Fakivágás és veszélyes fák kivágása",/fakivág|veszélyes.*f[áa]/iu],
  ["Duguláselhárítás",/dugulás/iu],
  ["Kárpittisztítás és autókárpit-tisztítás",/kárpit.*tiszt|tiszt.*kárpit/iu],
  ["Ügyvédi és jogi szolgáltatások",/ügyvéd|jogi|jogász/iu],
  ["Kútfúrás és kúttisztítás",/kútfúr|kúttiszt/iu],
  ["Kőműves és falazási szolgáltatások",/kőműves|falaz/iu]
 ].map(([name,re])=>({name,categories:cats.filter(c=>re.test(c.name)),decision:"Összevonás és törlés nélkül megőrizve. A rokonság önmagában nem technikai duplikáció; új szerkezeti változtatás külön jóváhagyást igényel."}));
 const normalized=new Map();for(const c of cats){const key=c.name.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("hu").replace(/[^\p{L}\p{N}]/gu,"");if(!normalized.has(key))normalized.set(key,[]);normalized.get(key).push(c);}
 const exactDuplicates=[...normalized.values()].filter(group=>group.length>1);
 const checks=[];
 for(const file of ["browser-after.json","private-category-test.json","private-invitation-test.json","admin-login-test.json","private-registration-test.json","insurance-config-test.json","private-insurance-test.json","provider-alias-access.json"]){
  const data=await json(file,null);if(!data)continue;
  for(const c of data.checks||[])checks.push({source:file,name:c.name,passed:c.passed,status:c.status??"",note:""});
  if(data.cleanup===true)checks.push({source:file,name:"Saját privát próbarekordok szelektív eltávolítása",passed:true,status:"",note:"A valódi bejegyzések megőrzésével."});
 }
 const mail=await json("private-mail-delivery.json",null);
 if(mail)checks.push({source:"private-mail-delivery.json",name:"Megjelölt meghívó tényleges megérkezése a saját postafiókba",passed:mail.authenticated&&mail.delivered,status:"",note:"Csak olvasható IMAP-keresés, más levél megnyitása nélkül."});
 const reg=await json("private-registration-test.json",null),insurance=await json("private-insurance-test.json",null),provider=await json("provider-alias-access.json",null),insuranceConfig=await json("insurance-config-test.json",null);
 const registrationComplete=Boolean(reg?.cleanup===true&&reg?.checks?.some(c=>c.passed&&/correct password restores/i.test(c.name)));
 const aliasCleanupComplete=provider?.aliasRemoved===true;
 const insuranceComplete=Boolean(insurance?.checks?.some(c=>c.passed&&c.status===200));
 checks.push({source:"registration",name:"Új regisztráció teljes levél–aktiválás–be/kijelentkezés próbája",passed:registrationComplete,status:registrationComplete?200:"NYITOTT",note:registrationComplete?"Valós, privát tesztfiókkal igazolva.":"Az ideiglenes tesztcím engedélyezett, de a Loopia ügyfélbelépés nem sikerült. Meglévő saját fiók nem lett felülírva."});
 checks.push({source:"insurance",name:"Biztosítási ajánlatkérés éles továbbítása",passed:insuranceComplete,status:insuranceComplete?200:503,note:insuranceComplete?insurance.deliveryLimit:"Mindkét aktív insurance_email beállítás üres. Címzett megerősítésére vár; nem történt önkényes címválasztás."});
 const downloads=[];
 async function add(name,content,label){await fs.writeFile(out+"/"+name,content);downloads.push({name,label,content});}
 await add("szakmester-url-es-metaadat-lista.csv",csv(
  ["URL","Felfedezés","HTTP","Végső HTTP","Végső URL","Tartalomtípus","Kanonikus indexelhető HTML","Title","Title db","Meta leírás","Leírás db","H1","H1 db","Canonical","Canonical db","Robots","X-Robots","OG title","OG kép","Schema típusok","JSON-LD hibák","ALT nélkül","Nem igazolt állítások"],
  rows.map(r=>[r.url,r.source,r.status,r.finalStatus,r.finalUrl,r.type,indexable(r)?"igen":"nem",r.title,r.titleCount,r.description,r.descriptionCount,r.h1,(r.h1||[]).length,r.canonical,r.canonicalCount,r.robots,r.xRobots,r.ogTitle,r.ogImage,r.schemas,r.schemaErrors,r.missingAlt,r.publicClaims])
 ),"Teljes URL- és metaadatlista");
 await add("szakmester-api-statuszok.csv",csv(["URL","HTTP","Tartalomtípus","JSON","Rekordszám","Minősítés"],api.map(r=>[r.url,r.status,r.type,r.json,r.records,/daily-tips\.php/.test(r.url)&&r.status===403?"Aláírt karbantartási végpont; névtelen 403 elvárt":r.status===200&&r.json?"Nyilvános JSON-válasz rendben":"Külön ellenőrzendő"])),"API-státuszok");
 await add("szakmester-kategoriajegyzek.csv",csv(["ID","Név","Slug","Meglévő főcsoportkód","Leírás URL"],cats.map(c=>[c.id,c.name,c.slug,c.group,"https://www.szakmester.hu/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/"+c.slug])),"Mind a 194 megőrzött kategória");
 await add("szakmester-kategoria-atfedesek.csv",csv(["Vizsgált témakör","Meglévő kategóriák és azonosítók","Döntés"],overlapFamilies.map(g=>[g.name,g.categories.map(c=>c.name+" [ID: "+c.id+"]").join(" | "),g.decision])),"Kategória-átfedések vizsgálata");
 await add("szakmester-ellenorzesi-eredmenyek.csv",csv(["Bizonyíték","Ellenőrzés","Eredmény","HTTP / állapot","Megjegyzés"],checks.map(c=>[c.source,c.name,c.passed?"IGAZOLT":"NYITOTT",c.status,c.note])),"Tényleges funkcionális próbák");
 await add("szakmester-javitasi-naplo.csv",csv(["Éles fájl","Korábbi SHA-256","Kiadott SHA-256","FTP-visszaolvasás igazolt"],[
  ...release.files.map(f=>[f.name,f.beforeSha,f.afterSha,release.verified.some(v=>v.name===f.name&&v.sha===f.afterSha)?"igen":"nem"]),
  ...(insuranceConfig?.changes||[]).map(f=>["admin-data/"+f.name,f.beforeSha,f.afterSha,"igen; csak az insurance_email kulcs változott"])
 ]),"Éles kiadási és javítási napló");
 const now=new Date().toISOString(),display=new Intl.DateTimeFormat("hu-HU",{timeZone:"Europe/Vienna",dateStyle:"long",timeStyle:"short"}).format(new Date());
 const summary={generatedAt:now,timezone:"Europe/Vienna",scope:"www.szakmester.hu; HU only",complete:registrationComplete&&aliasCleanupComplete&&insuranceComplete&&errors.length===0&&metadataProblems.length===0&&badAssets.length===0&&duplicates.titles.length===0&&duplicates.descriptions.length===0&&checks.every(c=>c.passed),
  publicUrls:rows.length,indexableHtml:direct.length,httpErrors:errors.length,metadataIssues:metadataProblems.length,duplicateTitles:duplicates.titles.length,duplicateDescriptions:duplicates.descriptions.length,
  referencedAssets:assets.length,assetIssues:badAssets.length,categories:cats.length,normalizedCategoryDuplicateGroups:exactDuplicates.length,verifiedBackupFiles:backup.files.length,
  verifiedPublicReleaseFiles:release.verified.length,verifiedSettingChanges:(insuranceConfig?.changes||[]).length,registrationComplete,insuranceComplete,aliasCleanupComplete};
 await fs.writeFile(out+"/ellenorzesi-osszefoglalo.json",JSON.stringify(summary,null,2)+"\n");
 const screenshot=await fs.readFile(base+"/mobile-after.jpg");
 const downloadsHtml=downloads.map(d=>'<a download="'+escape(d.name)+'" href="data:text/csv;charset=utf-8;base64,'+Buffer.from(d.content).toString("base64")+'">'+escape(d.label)+'</a>').join("");
 const healthTable=table(["Ellenőrzés","Mért eredmény"],[
  ["Feltárt nyilvános URL",rows.length],["Kanonikus, indexelhető HTML",direct.length],["HTTP-hiba a feltárt URL-eken",errors.length],
  ["Hiányos / többszörös H1, title, description, canonical, hiányzó OG vagy BreadcrumbList, hibás JSON-LD, hiányzó ALT, kifogásolt állítás",metadataProblems.length],
  ["Duplikált title / meta description az indexelhető lapokon",duplicates.titles.length+" / "+duplicates.descriptions.length],
  ["Hivatkozott kép, CSS és JavaScript ellenőrizve",assets.length],["Nem igazolt fájl-hivatkozás",badAssets.length],
  ["Megőrzött kategória",cats.length],["Normalizáltan azonos nevű kategóriacsoport",exactDuplicates.length],
  ["SHA-256-tal ellenőrzött biztonsági másolat",backup.files.length+" fájl"],["Visszaolvasással igazolt nyilvános fájlkiadás",release.verified.length+" fájl"],
  ["Biztosítási fogadó célzott beállítása, más érték változtatása nélkül",(insuranceConfig?.changes||[]).length+" fájl"]]);
 const html='<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – éles javítás és ellenőrzés</title><style>'+
  'body{font:16px/1.55 system-ui,sans-serif;color:#202a35;background:#eef1f4;margin:0}main{max-width:1120px;margin:32px auto;background:#fff;padding:40px}h1{font-size:31px;line-height:1.2}h2{margin-top:34px;border-bottom:2px solid #e4e8ec;padding-bottom:9px}small,.muted{color:#526070}.notice{padding:18px;background:#fff6de;border-left:5px solid #a96300}table{width:100%;border-collapse:collapse;font-size:13px;margin:15px 0}th,td{padding:9px;text-align:left;vertical-align:top;border:1px solid #d7dee5;overflow-wrap:anywhere}th{background:#edf2f6}.downloads{display:flex;flex-wrap:wrap;gap:10px}.downloads a{padding:10px 14px;border:1px solid #8f9daa;color:#163f67;text-decoration:none}img{max-width:320px;height:auto;border:1px solid #d7dee5}.url-list{max-height:620px;overflow:auto}.url-list th{position:sticky;top:0}@media(max-width:600px){main{margin:0;padding:20px}h1{font-size:25px}.scroll{overflow:auto}}@media print{body{background:#fff}main{margin:0;padding:0}.downloads,.url-list{display:none}h2{break-after:avoid}tr{break-inside:avoid}}'+
  '</style><main><p class="muted">HU • www.szakmester.hu • '+escape(display)+' (Europe/Vienna)</p><h1>Éles javítás és ellenőrzés</h1>'+
  '<div class="notice"><strong>'+ (summary.complete?"A dokumentált ellenőrzések sikeresen lezárultak.":"Közbenső állapot: az éles javítások megtörténtek, de a teljes lezárás még nem igazolt.")+
  '</strong><p>'+(!insuranceComplete?"A biztosítási űrlap 503-as hibájának oka az üres fogadó cím; a tulajdonosi címzett-megerősítésre vár. ":"")+
  (!registrationComplete?"Az új e-mailes regisztráció teljes privát próbája még nem lezárt. A meglévő fiókokat nem írtuk felül.":"")+
  (registrationComplete&&!aliasCleanupComplete?" Az ideiglenes tesztcím eltávolítása még nem igazolt.":"")+'</p></div>'+
  '<h2>1. Vizsgálati határ és eredmény</h2><p>Kizárólag a magyar oldal. A www-cím az irányadó; nem történt újratervezés, menü-, tartalom- vagy kategóriatörlés. Az URL-lefedettség az összes robots.txt-ben talált oldaltérképből és a feltárt nyilvános belső hivatkozásokból áll. A szűrő- és alias-URL-ek, valamint a nem HTML dokumentumok nem számítanak külön kanonikus HTML-oldalnak.</p>'+healthTable+
  '<h2>2. Elvégzett éles javítások</h2><ul><li>Teljes, SHA-256-tal ellenőrzött FTPS biztonsági másolat, a módosítások előtti helyi mentéssel együtt. A védett mentést ez a jelentés nem tartalmazza.</li>'+
  '<li>Az öt külön jóváhagyott kategórianév javítása. Minden eredeti ID és slug, valamint mind a 194 kategória megmaradt.</li>'+
  '<li>A szakmaoldalak tényszerű címei és leírásai, a nem alátámasztott általános ellenőrzöttségi és biztosítói térítési állítások javítása.</li>'+
  '<li>A hiányzó kezdeti H1, WebPage- és BreadcrumbList-adatok pótlása, a React által kezelt látható elemek áthelyezése nélkül.</li>'+
  '<li>Az ötödik mobilos menücsempe feliratának tördelése. Mind az öt meglévő képes csempe megmaradt.</li>'+
  '<li>Útvonalat és query-paramétereket megőrző apex → www átirányítás a nyilvános GET/HEAD dokumentumokra. API, admin és POST kivétel a munkamenetek megőrzéséhez.</li>'+
  (insuranceComplete?'<li>A biztosítási fogadó tulajdonos által jóváhagyott címének mentése a két aktív beállításba. A valódi, megjelölt próbakérelem 200-as sikeres választ kapott; a Gmail-postafiókba érkezés külön nem igazolt.</li>':"")+'</ul>'+
  table(["Korábbi név","Jóváhagyott név","Megőrzött ID / slug"],release.labels.map(r=>[r.before,r.after,String(r.id)+" / "+r.slug]))+
  '<h2>3. Kategóriák és jelentésbeli átfedések</h2><p>A meglévő három főcsoport és azonosítók változatlanok. A jelentésbeli rokonság nem indokol automatikus összevonást; a tulajdonosi utasítás szerint nem történt összevonás vagy törlés.</p>'+
  table(["Témakör","Talált kategóriák","Minősítés"],overlapFamilies.map(g=>[g.name,g.categories.map(c=>c.name+" ["+c.id+"]").join("; "),"Megőrizve, nem összevonva"]))+
  '<h2>4. Valódi működési próbák</h2>'+table(["Ellenőrzés","Eredmény","Megjegyzés"],checks.map(c=>[c.name,c.passed?"IGAZOLT":"NYITOTT",c.note||c.status]))+
  '<h2>5. Mobilos bizonyíték</h2><p>Éles Chromium-ellenőrzés: az apex és www azonos, tízelemű látható navigációra érkezik; mobilon mind az öt csempe megmaradt. Az ötödik felirat mért kliensszélessége és görgetési szélessége egyaránt 54 pixel; white-space: normal. A vizsgált szakmaoldalon egyetlen látható H1 szerepel.</p><img alt="Éles mobilos kezdőlap az öt meglévő képes csempével" src="data:image/jpeg;base64,'+screenshot.toString("base64")+'">'+
  '<h2>6. Nyitott pontok és bizonyítási korlátok</h2><ul><li>Biztosítás: '+(insuranceComplete?"A jóváhagyott fogadó címet mindkét aktív beállításba elmentettük, más érték változtatása nélkül. A megjelölt próbakérelem továbbítását a szerver 200-as sikeres válasszal elfogadta. A fogadó postafiókjába történő tényleges megérkezés külön nem igazolt.":"A tényleges beküldés 503-at ad, mert mindkét fogadóbeállítás üres. Jóváhagyott cím nélkül nincs automatikus visszaállítás vagy adattovábbítás.")+'</li>'+
  '<li>Új regisztráció: '+(registrationComplete?"A teljes, privát új mesterfiókos kör és a saját postaládás kézbesítés igazolt. Ez nem állít minden más szerepkörre külön végigfuttatott próbát.":"A teljes újfiókos e-mailes kör még nyitott. Nem történt meglévő felhasználó módosítása vagy jelszó-visszaállítása.")+'</li>'+
  '<li>Ideiglenes tesztcím: '+(aliasCleanupComplete?"A saját postafiókra továbbító új cím eltávolítása igazolt; meglévő postafiók beállítását nem módosítottuk.":"Az eltávolítás még nem igazolt; a teljes lezárás enélkül nem jelölhető sikeresnek.")+'</li>'+
  '<li>A Search Console és Bing Webmaster hitelesített fiókjelentései nem voltak hozzáférhetők. A technikai indexelhetőség nem bizonyítja a keresők tényleges indexelését.</li>'+
  '<li>Nem készült 28 napos, valódi felhasználói Core Web Vitals-igazolás; teljesítmény-minősítés vagy általános hibamentességi garancia nem szerepel a következtetések között.</li>'+
  '<li>Az aláírt daily-tips.php karbantartási végpont névtelen 403-as válasza elvárt hozzáférés-védelem, nem nyilvános hírfolyamhiba.</li></ul>'+
  (badAssets.length?'<h3>Nem igazolt fájllekérések</h3>'+table(["URL","Állapot"],badAssets.map(r=>[r.url,r.error||r.status])):"")+
  '<h2>7. Letölthető részletes mellékletek</h2><div class="downloads">'+downloadsHtml+'</div>'+
  '<h2>8. Teljes feltárt URL-jegyzék</h2><p>Az összes metaadat a CSV-ben is megtalálható. Az alábbi lista nem indít hálózati lekéréseket.</p><div class="url-list">'+table(["URL","HTTP","Kanonikus indexelhető HTML","Title"],rows.map(r=>[r.url,r.status,indexable(r)?"igen":"nem",r.title||"Nem HTML / átirányítás"]))+'</div>'+
  '<p class="muted">Forrás: az éles magyar oldal HTTP-válaszai, a kiadás utáni gépi URL-ellenőrzés, az éles böngészős mérések és a tulajdonos által engedélyezett, megjelölt privát próbák. Ez pillanatfelvétel, nem jövőbeli rendelkezésreállási garancia.</p></main></html>';
 if(Buffer.byteLength(html,"utf8")>5242880)throw Error("Self-contained report exceeds 5 MiB; no data was truncated");
 await fs.writeFile(out+"/szakmester-javitasi-jelentes.html",html);
 console.log(JSON.stringify({...summary,reportBytes:Buffer.byteLength(html,"utf8"),deliveryFiles:downloads.map(x=>x.name)}));
})().catch(error=>{console.error("Report generation:",error.message);process.exitCode=1;});
