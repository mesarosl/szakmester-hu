"use strict";
const fs=require("node:fs"),path=require("node:path");
const out="generated-artifacts/hu-seo-ai-audit",origin="https://www.szakmester.hu";
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name),"utf8"));
const http=read("seo-audit-report.json"),browser=read("browser.json"),primary=read("primary/full-http.json");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const observed=new Set([...http.pages.map(p=>p.url),...primary.results.map(p=>origin+p.path)]);
const issues=http.pages.flatMap(p=>p.issues.map(i=>({...i,url:p.url})));
issues.push(...http.global_issues.map(i=>({...i,url:origin})));
function add(url,code,message,severity="warning",evidence="http"){issues.push({url,code,message,severity,evidence});}
for(const row of primary.results){
 const url=origin+row.path;
 if(row.error||row.status!==200)add(url,"PRIMARY_HTTP",row.error||"HTTP "+row.status,"high");
 if(row.initialStatus>=300&&row.initialStatus<400)add(url,"SITEMAP_REDIRECT","Az alapoldaltérkép átirányító URL-t tartalmaz.");
 if(/noindex/i.test(row.robots||row.xRobots||""))add(url,"SITEMAP_NOINDEX","Nem indexelhető alapoldaltérkép-bejegyzés.");
 if(row.status===200&&!/noindex/i.test((row.robots||"")+","+(row.xRobots||""))&&row.canonical?.length!==1)add(url,"CANONICAL_COUNT","A kanonikus linkek száma: "+(row.canonical?.length||0));
 if(row.invalidJsonLd)add(url,"INVALID_JSONLD","Hibás JSON-LD blokk.","high");
}
for(const row of primary.invalidHead)add(origin+row.path,"PRIMARY_HEAD_INCOMPLETE","Hiányos vagy többszörös indexelhető HTML-fejléc: "+JSON.stringify({titleCount:row.titleCount,descriptionCount:row.descriptionCount,description:!!row.description,ogTitle:!!row.ogTitle,ogImage:!!row.ogImage,placeholder:row.unresolvedPlaceholders}),"high");
for(const [code,groups]of [["DUPLICATE_TITLE",primary.duplicateTitles],["DUPLICATE_DESCRIPTION",primary.duplicateDescriptions]]){
 for(const group of groups){const paths=group.paths||group[1];for(const p of paths)add(origin+p,code,`${paths.length} különböző kanonikus alapoldalon azonos metaadat; tartalmi felülvizsgálat szükséges.`);}
}
for(const asset of [...primary.failedAssets,...primary.unexpectedAssetTypes])add(origin+asset.path,"PRIMARY_ASSET","Erőforrás HTTP/MIME: "+JSON.stringify(asset),"high");
const browserNotes=[];
for(const p of browser.pages){
 if(p.error){add(origin+(p.path||"/"),"BROWSER_INCONCLUSIVE",p.error,"warning","inconclusive");continue;}
 if(!p.domH1.length){add(p.url,"BROWSER_H1_ABSENT","A mintavételben, a JavaScript betöltése után sincs H1.","warning","browser");browserNotes.push(`${p.name}: a renderelt DOM-ban nincs H1.`);}
 else if(p.visibleH1.length>1){add(p.url,"BROWSER_MULTIPLE_VISIBLE_H1",`${p.visibleH1.length} látható H1; a főcímek egységesítése javasolt, ez önmagában nem bizonyít rangsorolási hibát.`,"info","browser");}
 const requested=p.requestedPath||(p.name==="jobs"?"/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok":null);
 const sourceUrl=requested?origin+requested:p.url;
 const raw=http.pages.find(r=>r.url===sourceUrl)||primary.results.find(r=>origin+r.path===sourceUrl);
 if(raw?.title&&raw.title!==p.title){add(p.url,"RAW_BROWSER_TITLE_DIFFERENCE",`HTTP: ${raw.title} | böngésző: ${p.title}`,"warning","http_and_browser");browserNotes.push(`${p.name}: eltér a HTTP- és böngészős cím.`);}
 if(p.errors.length)add(p.url,"BROWSER_EXCEPTION",p.errors.join("; "),"high","browser");
 if(p.failedOwnResources.length)add(p.url,"BROWSER_RESOURCE",JSON.stringify(p.failedOwnResources),"high","browser");
 if(p.scrollWidth>p.viewport+2)add(p.url,"HORIZONTAL_OVERFLOW",`${p.scrollWidth} px dokumentum / ${p.viewport} px nézet`,"warning","browser");
}
const unique=[...new Map(issues.map(i=>[i.url+"|"+i.code,i])).values()];
const codeCounts={};for(const i of unique)codeCounts[i.code]=(codeCounts[i.code]||0)+1;
const countSummary={observedUniqueUrls:observed.size,primarySitemapChecked:primary.checked,primarySitemapTotal:primary.sitemapCount,
 discoveredSitemapUrls:http.unique_sitemap_urls,pythonSample:http.pages_checked,browserSamples:browser.pages.length,
 primaryAssets:primary.assetCount,pythonAssets:http.assets.length,browserPostBlocked:browser.blockedWrites.length,
 schemaErrors:unique.filter(i=>i.code==="INVALID_JSONLD").length,highFindings:unique.filter(i=>i.severity==="high").length,
 fullCoverage:observed.size>=http.unique_sitemap_urls,codeCounts,browserNotes};
fs.writeFileSync(out+"/summary.json",JSON.stringify(countSummary,null,2));
const csvCell=v=>'"'+String(v??"").replaceAll('"','""')+'"';
fs.writeFileSync(out+"/combined-findings.csv","\uFEFF"+[["URL","Súlyosság","Kód","Bizonyíték","Megjegyzés"],...unique.map(i=>[i.url,i.severity,i.code,i.evidence,i.message])].map(row=>row.map(csvCell).join(",")).join("\r\n"));
const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const firstIssues=unique.filter(i=>i.severity==="high"||i.evidence.includes("browser")||["SITEMAP_REDIRECT","SITEMAP_NOINDEX","LLMS_LOCAL_LIVE_DIFFERENCE"].includes(i.code)).slice(0,85);
const image=name=>{const file=path.join(out,name+".jpg");return fs.existsSync(file)?`<figure><img src="data:image/jpeg;base64,${fs.readFileSync(file).toString("base64")}" alt="${esc(name)}"><figcaption>${esc(name)} – éles oldal, csak olvasó böngészős mintavétel</figcaption></figure>`:"";};
const html=`<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Szakmester.hu – SEO és AI-keresési audit</title><style>
body{margin:0;background:#f3f5f8;color:#17263c;font:16px/1.6 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:32px 22px 70px}h1{font-size:32px;line-height:1.2}h2{margin-top:35px}section,.callout{background:white;border:1px solid #dbe1e8;padding:20px;margin:20px 0}.callout{border-left:5px solid #e77916}.metrics{display:flex;gap:16px;flex-wrap:wrap}.metrics span{flex:1;background:#102849;color:white;padding:18px;min-width:170px}.metrics b{font-size:28px;display:block}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #e0e4ea;overflow-wrap:anywhere}th{background:#eef2f7}a{color:#1458a0}code{background:#eef2f7;padding:2px 5px}figure{margin:18px 0}figure img{max-width:100%;height:auto;border:1px solid #ccd4df}figcaption,small{color:#5b6778}details{border-top:1px solid #dbe1e8;padding:12px 0}summary{cursor:pointer;font-weight:600}@media print{body{background:white}.scroll{overflow:visible}section{break-inside:avoid}}
</style></head><body><main><h1>Szakmester.hu – SEO- és AI-keresési audit</h1><p>${esc(http.created_at)} · Magyar éles oldal · Kizárólag olvasó vizsgálat</p>
<div class="callout"><b>Éles fájl, adatbázis, menü és látható tartalom nem változott.</b> Ez bizonyítékokra épülő, részleges működési és SEO-audit, nem automatikus javítás vagy teljes körű biztonsági vizsgálat. A 4003 felfedezett sitemap-URL nem 4003 valódi regisztrált hirdetőt jelent: bemutató- és saját hirdetések is lehetnek közöttük.</div>
<div class="metrics"><span><b>${observed.size}</b>különböző HTTP-oldalvizsgálat</span><span><b>${primary.checked}/${primary.sitemapCount}</b>alapoldaltérkép-lefedettség</span><span><b>${browser.pages.length}</b>böngészős oldal-/nézetminta</span><span><b>${http.unique_sitemap_urls}</b>felfedezett egyedi sitemap-URL</span></div>
<section><h2>Vezetői összefoglaló</h2><ul>
<li>A 441 bejegyzéses alapoldaltérképet teljes egészében külön ellenőriztük. A 3554 hirdetési és 16 képtérképes bejegyzés részben átfed; ezekből korlátos további mintavétel történt.</li>
<li>A böngészős mintavételben ${browser.pages.filter(p=>p.errors?.length).length} oldal jelzett JavaScript-kivételt, ${browser.pages.filter(p=>p.failedOwnResources?.length).length} oldal hibás saját erőforrást. A nulla hiba nem bizonyítja az összes funkció hibamentességét.</li>
<li>${codeCounts.MISSING_OG_IMAGE||0} vizsgált oldalon hiányzik az <code>og:image</code> megosztási mező. Ez hiányzó közösségi előnézeti adat, nem az oldal képeinek betöltési hibája; a két fogalmat külön kezeljük.</li>
<li>${esc(browserNotes.join(" ")||"A vizsgált böngészős címek és címsorok között nem találtunk külön jelzett eltérést.")}</li>
<li>Az éles llms.txt HTTP-státusza ${http.llms.status}; a jóváhagyott helyi változattal ${http.llms.matches_local?"megegyezik":"nem egyezik meg"}. Ez az ellenőrzés a paraméter nélküli címen történt.</li>
<li>Regisztrációt, belépést, levelezést, fizetést és fiókmódosítást nem teszteltünk. A böngészőben ${browser.blockedWrites.length} nem olvasó kérést a saját auditkorlátozásunk tiltott, nem a weboldal.</li></ul></section>
<h2>Javítási sorrend – csak külön jóváhagyás után</h2><ol><li>Bizonyított HTTP-, hibás JSON-LD- vagy erőforráshibák, ha szerepelnek alább.</li><li>Átirányító vagy noindex oldalak az oldaltérképben; a látható belépők és oldalak megőrzésével.</li><li>A hirdetések hiányzó megosztási képeinek pótlása a valóban nyilvános hirdetési képből vagy jóváhagyott márkaanyagból.</li><li>A renderelt H1-hiány és a HTTP-/böngészős címeltérések egységesítése, újratervezés nélkül.</li><li>Duplikált címek/leírások kézi mintavételes felülvizsgálata; az azonos oldal aliasai nem automatikusan duplikált tartalmak.</li></ol>
<h2>Kiemelt bizonyítékok</h2>${table(["URL","Jelzés","Bizonyíték","Megjegyzés"],firstIssues.map(i=>[`<a href="${esc(i.url)}">${esc(i.url.replace(origin,""))||"/"}</a>`,esc(i.code),esc(i.evidence),esc(i.message)]))}
<p>A teljes gépi jelzéslista külön CSV-ben érhető el. A „warning” és „info” nem feltétlenül működési hiba; a nyers HTML H1-hiányát nem kezeltük bizonyított renderelési hibaként.</p>
<h2>Jelzések típusa és darabszáma</h2>${table(["Jelzés","Darab"],Object.entries(codeCounts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[esc(k),esc(v)]))}
<h2>Böngészőben látott állapot</h2>${table(["Minta","Cím","DOM H1","Látható H1","JS-hiba / erőforráshiba","Szélesség"],browser.pages.map(p=>[esc(p.name),esc(p.title||p.error),esc(p.domH1?.join(" | ")),esc(p.visibleH1?.join(" | ")),esc((p.errors?.length||0)+" / "+(p.failedOwnResources?.length||0)),esc((p.viewport||"?")+" / "+(p.scrollWidth||"?"))]))}
${image("home")}${image("category")}${image("mobile-home")}
<h2>Robot- és AI-keresési hozzáférés</h2><p>A robots.txt szabályainak vizsgált értelmezése; nem az adott szolgáltató tényleges indexelésének bizonyítéka.</p>${table(["Robot","Főoldal","Privát könyvtár","Ideiglenes könyvtár","Nyilvános profilkép"],Object.entries(http.robots.bots).map(([bot,r])=>[esc(bot),...["/","/private/x","/tmp/x","/php/hu-master-media.php?id=1"].map(k=>r[k]?"Engedett":"Tiltott")]))}
<h2>Lefedettség és korlátok</h2><ul><li>${observed.size} különböző vizsgált oldal-URL; az összes sitemap-URL száma ${http.unique_sitemap_urls}. Nem állítjuk, hogy minden hirdetési adatlapot ellenőriztünk.</li><li>${primary.assetCount} alapoldaltérképes script/CSS HTTP HEAD-vizsgálat; ${http.assets.length} további GET/MIME-erőforrásvizsgálat. A halmazok átfedhetnek, ezért nem összeadandók.</li><li>A böngészős minták nem foglalnak magukban mobilmenü-kattintást, űrlapkitöltést vagy bejelentkezett nézetet.</li><li>Nincs Search Console-, indexelési, rangsorolási vagy valós felhasználói LCP/INP/CLS-adat. A szerver válaszideje nem azonos a Core Web Vitals értékeivel.</li><li>Az llms.txt nem kötelező indexelési szabvány, és nem garantál AI-megjelenést. A robots.txt nem hozzáférés-védelem.</li><li>A strukturált adatok JSON-szintaktikai ellenőrzése nem helyettesít teljes Schema.org-tartalmi validálást.</li></ul>
<h2>Újrafuttatás</h2><p><code>python3 scripts/seo-audit/audit.py</code><br><code>node scripts/seo-audit/primary.cjs</code><br><code>node scripts/seo-audit/browser.cjs</code><br><code>node scripts/seo-audit/report.cjs</code></p>
<p><small>A hiányzó vagy hibás SEO-adatok automatikus javítása nem része ennek az auditnak. A következő lépés egy konkrét, jóváhagyott hibacsoport célzott javítása lehet.</small></p></main></body></html>`;
fs.writeFileSync(out+"/report.html",html);
console.log(JSON.stringify(countSummary,null,2));
