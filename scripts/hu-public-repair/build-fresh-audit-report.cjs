"use strict";
const fs=require("node:fs/promises"),path=require("node:path");
const dir="generated-artifacts/hu-fresh-audit",origin="https://www.szakmester.hu";
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const findings=[
 {id:"U01",priority:"P1",kind:"Bizonyított felületi eltérés",title:"A főmenü még a régi webshop-bemutatót nyitja",url:"/#/webshop",
  evidence:"A főmenü Online piac és bérlés pontja a /#/webshop oldalra vezet. Ez előkészítés alatt álló bemutatót, három régi termékfőcsoportot és látványtervet mutat. Ezzel szemben a /premium-shop/index.php?type=sale oldalon 535, a rental ágon 100 valódi SQL-kategóriagomb jelenik meg. Az oldalszakasz végi bérlési link létezik, tehát nem teljes elérhetetlenségről, hanem hiányos és következetlen összekötésről van szó.",
  action:"A meglévő megjelenés megőrzésével egyértelműen össze kell kapcsolni a főmenü belépőjét és az üzemszerű piacteret. A jóváhagyott kategóriák ne tűnjenek el és ne változzanak meg."},
 {id:"U02",priority:"P1",kind:"Hiányzó vagy még nem aktivált funkció",title:"A nyilvános Munkabörze továbbra is tájékoztató",url:"/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
  evidence:"A látható szövegek: „TERVEZETT MŰKÖDÉS. JELENLEG TÁJÉKOZTATÓ.” és „Munka feladása – hogyan működne?”. Az ellenőrzött nyilvános lapon öt keresési vezérlő van, de nincs kitölthető, tényleges munkafeladási űrlap. Ez nem 500-as szerverhiba: maga az oldal jelzi a bevezetés előtti állapotot.",
  action:"A megrendelői feladás, mentés, közzététel, ajánlat és értesítés teljes útját külön kell befejezni/aktiválni. Az előindítási korlátozást nem szabad az audit keretében önkényesen feloldani."},
 {id:"U03",priority:"P1",kind:"Hiányzó piactéri működés",title:"A teljes rendelés, bérlési kérelem és külön keretkezelés még nincs igazolva",url:"/premium-shop/index.php",
  evidence:"A fő webshop saját szövege szerint vásárlás és rendelés még nem lehetséges. Nincs frissen végigtesztelhető kosaras folyamat, a publikus terméklista 0 elemű. A jelenlegi context végpont quota:50 értéket ad; az ismert örökölt termékkezelő rögzített 50-es közös kerete nem azonos a tulajdonos által kért 50/100/200-as eladási és külön bérlési kerettel. Admin- és mesterfiókos módosítási próbát ebben az auditban nem végeztünk.",
  action:"A már meghatározott eladói kereteket, méret–szín/készlet/szállítás adatlapot, több-eladós kosarat, elkülönített e-mailes rendelési lapot és nem foglalásként kezelt bérlési kérelmet kell befejezni. Az SQL-kategóriák működése önmagában nem kész webshop."},
 {id:"U04",priority:"P1",kind:"Nem élesnek jelzett űrlap",title:"A hirdetési kapcsolatfelvételi oldalon nincs egyértelműen működő beküldés",url:"/#/hirdetes-feladasa",
  evidence:"A lap kifejezetten ezt írja: „A kapcsolatfelvételi űrlap jelenleg nem menti és nem továbbítja az adatokat.” Ugyanakkor látható egy aktív „Küldés – visszahívást kérek!” gomb. Adatot nem küldtünk be: a megállapítás a ténylegesen látható, ellentmondásos működési tájékoztatásról szól, nem egy most végrehajtott sikertelen továbbításról. Ez nem azonos a külön Kapcsolat oldal hárommezős űrlapjával.",
  action:"A hirdetési érdeklődés valódi mentését/továbbítását és annak állapotjelzését össze kell hangolni, majd ellenőrzött, nem ügyfeleknek küldött teszttel igazolni. Elavult szöveget se cseréljünk sikerígéretre működési bizonyíték nélkül."},
 {id:"U05",priority:"P2",kind:"Hiányzó üzleti adat",title:"Az Árjegyzék nem teljes ár- és csomagtájékoztató",url:"/#/arjegyzek",
  evidence:"A négy csomag megjelenik, de a lap maga jelzi: „A részletes csomagleírás előkészítés alatt áll.” A látható áttekintés nem ad egyértelmű, teljes fizetős díjtáblázatot. Az ajándék időszak tájékoztatása nem helyettesíti a fizetős szolgáltatás feltételeit.",
  action:"A tulajdonos által jóváhagyott árakra, időtartamokra és teljes csomagtartalomra van szükség. Díjakat vagy jogosultságokat nem szabad kitalálni."},
 {id:"U06",priority:"P2",kind:"Tartalmi eltérés és hitelesítendő adat",title:"Az üzemeltetői és tárhelyadatok nem következetesek",url:"/#/impresszum",
  evidence:"Az Impresszum és az ÁSZF márkanév jellegű cégnevet és konkrét budapesti címet közöl, miközben a Kapcsolat oldalon az áll: „A központ pontos címe nincs megadva.” Az Impresszum Replit, Inc.-et nevez meg tárhelyszolgáltatóként, miközben az ellenőrzött éles fájlok és a helyreállított PHP/SQL-környezet Loopia-tárhelyen működnek. A felsorolt cégadatok valódiságát az audit nem hitelesíti.",
  action:"A tényleges üzemeltető jóváhagyott jogi és kapcsolati adatait, valamint az éles szolgáltató adatait egységesíteni kell az összes érintett szövegben. Ez nem jogi megfelelőségi szakvélemény."},
 {id:"U07",priority:"P2",kind:"Bizonyított útvonalkezelési hiba",title:"Nem létező URL-re is 200-as, általános oldal érkezik",url:"/this-audit-route-does-not-exist-20261017",
  evidence:"A szándékosan nem létező próbacím HTTP 200 választ kapott, majd egy általános hash-oldalra váltott. A megjelenésben nincs egyértelmű 404-es oldal; általános hirdetés- és láblécszakaszok jelennek meg. Ezért egy 200-as státusz ezen az oldalon nem bizonyítja a kért funkció létezését.",
  action:"A hiányzó útvonalakat meg kell különböztetni a működő útvonalaktól, a jogos SPA/hash-kompatibilitás és a már működő mélylinkek megőrzésével."},
 {id:"U08",priority:"P3",kind:"Elavult adatforrás; nem igazolt új felületi hiba",title:"A régi statisztikai export 119 kategóriát közöl a jelenlegi 194 helyett",url:"/data/stats.json",
  evidence:"A statikus stats.json categories:119 értéket és korábbi exportdátumot tartalmaz. A tényleges nyilvános katalógus 194 elemet ad, és az ellenőrzött saját tájékoztatók már 194-et írnak. A mostani helyes feliratot ezért nem minősítjük újra hibásnak.",
  action:"Az elavult statisztikai forrást és annak esetleges további fogyasztóit át kell tekinteni, nehogy egy későbbi komponens visszahozza a régi számot."}
];
(async()=>{
 const http=JSON.parse(await fs.readFile(dir+"/http.json","utf8")),browser=JSON.parse(await fs.readFile(dir+"/browser.json","utf8"));
 const stamp=new Intl.DateTimeFormat("hu-HU",{dateStyle:"long",timeStyle:"short",timeZone:"Europe/Vienna"}).format(new Date());
 const passed=[
 "A főoldal és a tényleges fő navigáció megjelenik; a mobilmenü kinyílik és a menüpontok láthatók.",
 "A szakmakategória-kereső Asztalos találatot ad; az Asztalos részletes leírása betöltődik. A helyes sluggal az alkategória-végpont 25 elemet ad.",
 "A központi SQL-katalógus frissen 535 eladási, 100 bérlési és külön 60 B2B-kategóriát ad érvényes JSON-ként.",
 "A natív piactéren az eredeti SHOP425_001 kategória kiválasztható, és az aktív kijelölés újratöltés után is megmarad.",
 "A tippek oldala és egy tényleges cikk részletezője betöltődik.",
 "A saját platformhirdetés adatlapja megnyílt; a végső állapotban nem maradt mesterprofil-betöltési hiba. A köztes betöltési pillanatot nem soroltuk programhibának.",
 "A Belépés és e-mailes regisztráció valós mezőket jelenít meg. Az anonim advertiser-status 401 a be nem jelentkezett állapot jelzése, nem bizonyított bejelentkezési hiba.",
 "Az SOS oldalon a bejelentési mezők, a kézi megosztás és a mesterbelépés megjelennek. Nem indítottunk riasztást.",
 "A külön Kapcsolat oldal mezői és a CSRF-előkészítő végpont elérhetők. A friss auditban nem történt e-mail-küldési próba.",
 "A vizsgált 390 px-es főoldal, Kapcsolat és natív bérlési oldal nem fut vízszintesen túl. A főoldal és Kapcsolat mért lábléce az oldal végén van."
 ];
 const notTested=[
 "Valódi új regisztráció, e-mail-link kézbesítése, jelszó-visszaállítás és bejelentkezés ismert mesterfiókkal.",
 "Admin- és mesterfiókos létrehozás/szerkesztés/törlés, jóváhagyás, csomagállítás, termékfeltöltés és közzététel.",
 "Kapcsolati, ajánlási, hirdetési, rendelési vagy bérlési űrlap tényleges beküldése; tényleges címzetti levélkézbesítés.",
 "SOS körzeti célba jutás, készenlét, privát inbox és teljes Munkabörze-folyamat; nem küldtünk valós ügyfélnek próbariasztást.",
 "Minden megye/település kombináció, geolokáció és az összes összetett keresőszűrő találati helyessége.",
 "A tippszűrő teljes találati logikája: a gyors próba a külön ajánlott cikk és a cetlilista miatt nem adott elég bizonyítékot hibára vagy teljes megfelelésre.",
 "Harmadik fél közösségi céloldalainak, telefonhívásainak és üzenetküldő alkalmazásainak teljes működése.",
 "Teljes biztonsági, terheléses, SEO- vagy jogi megfelelőségi vizsgálat."
 ];
 const rows=browser.pages.map(p=>`<tr><td>${esc(p.name)}</td><td><a href="${esc(p.url)}">${esc(new URL(p.url).pathname+new URL(p.url).hash)}</a></td><td>${p.width} px</td><td>${esc(p.headings[0]||"Általános oldal")}</td></tr>`).join("");
 const statusRows=http.results.map(r=>`<tr><td><code>${esc(r.path)}</code></td><td>${esc(r.status??r.error)}</td><td>${esc(r.validJSON?"Érvényes JSON":r.type||"—")}</td><td>${r.milliseconds} ms</td></tr>`).join("");
 const images=[];
 for(const [file,caption]of [["main-webshop-live.png","A főmenüből elért régi webshop-bemutató."],["sale.jpg","Az eltérő natív eladási oldal, működő SQL-kategóriákkal."],["mobile-home.jpg","Megnyitott mobilmenü 390 px-es nézetben."]]){
  const bytes=await fs.readFile(path.join(dir,file));
  images.push(`<figure><img src="data:image/${file.endsWith(".png")?"png":"jpeg"};base64,${bytes.toString("base64")}" alt="${esc(caption)}"><figcaption>${esc(caption)}</figcaption></figure>`);
 }
 const html=`<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – új élő állapotellenőrzés</title><style>
*{box-sizing:border-box}body{margin:0;color:#183047;background:#f3f5f7;font:16px/1.6 system-ui,sans-serif}header,main{max-width:1100px;margin:auto;padding:32px 24px}header{padding-top:54px}h1{font-size:36px;line-height:1.15;margin:10px 0}h2{margin:36px 0 12px}h3{margin:8px 0}small,.muted{color:#566d80}.notice{padding:18px;background:#fff0dc;border-left:4px solid #e77819}.stats{display:flex;gap:12px;flex-wrap:wrap}.stats span{background:white;padding:12px 20px;border:1px solid #dbe3ea}.card{background:white;padding:22px;margin:15px 0;border:1px solid #dbe3ea;border-left:4px solid #d16b19}.tag{font-size:13px;font-weight:bold;color:#8c4512}a{color:#125b91;overflow-wrap:anywhere}code{font-size:13px;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:10px;text-align:left;border:1px solid #dbe3ea;vertical-align:top}th{background:#e9eff4}.scroll{overflow:auto}figure{background:white;padding:15px;margin:22px 0}img{max-width:100%;display:block;max-height:700px;object-fit:contain;margin:auto}figcaption{margin-top:10px;color:#566d80}li{margin:8px 0}footer{padding:30px 24px;text-align:center;color:#566d80}@media print{body{background:white;font-size:11px}header,main{padding:15px 0}h1{font-size:28px}.card,figure{break-inside:avoid}img{max-height:180mm}th,td{padding:5px;font-size:9px}a{color:inherit}}
</style><header><small>ÉLES ÁLLAPOTELLENŐRZÉS · CSAK SZAKMESTER.HU</small><h1>Mi hiányzik és mi nincs még működőképesen bekötve?</h1><p>${esc(stamp)} · Europe/Vienna</p><div class="stats"><span>${http.results.length} GET-próba</span><span>${browser.pages.length} böngészős oldalállapot</span><span>${findings.length} nyitott megállapítás</span><span>0 adatbeküldés</span></div></header><main>
<p class="notice"><strong>A weboldalt nem módosítottuk.</strong> Ez nyilvános, asztali és mobilos állapotfelmérés. Nem igazolja a teljes belépett és értesítési folyamat hibamentességét. A 200-as válasz nem azonos egy funkció működésének igazolásával.</p>
<h2>Összefoglaló</h2><p>A kategória-adatbázis továbbra is működik. A legfontosabb új eltérés a főmenüből elért régi webshop és a már működő natív piactér közötti különbség. Emellett a teljes vásárlási/bérlési út, a nyilvános munkafeladás és egyes tájékoztatók még nem tekinthetők késznek.</p>
<h2>Nyitott hibák, hiányok és adategyeztetések</h2>${findings.map(f=>`<section class="card"><div class="tag">${f.id} · ${f.priority} · ${esc(f.kind)}</div><h3>${esc(f.title)}</h3><a href="${esc(origin+f.url)}">${esc(f.url)}</a><p><strong>Friss bizonyíték és határ:</strong> ${esc(f.evidence)}</p><p><strong>Szükséges folytatás:</strong> ${esc(f.action)}</p></section>`).join("")}
<h2>A friss próbákban működő részek</h2><ul>${passed.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
<h2>Az üres kínálat nem szerverhiba</h2><p>A publikus mesteri feed 388 eleme a visszaadott típus szerint saját platformhirdetés. Ez nem 388 igazolt regisztrált szakmester. A piactéri termékek, a B2B-hirdetések és a nyilvános munkakeresők listája a mintában üres. A végpontok ettől még érvényes adatválaszt adnak; nem hoztunk létre álprofilt vagy álterméket.</p>
<h2>Nem tesztelt teljes folyamatok</h2><ul>${notTested.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
<h2>Képi bizonyítékok</h2>${images.join("")}
<h2>Böngészős lefedettség</h2><p>Az alábbi táblázat az oldalak megjelenésének vizsgálatát jelenti, nem minden gomb és beküldési folyamat teljes tesztjét. Az ismeretlen próbacím szándékos negatív teszt.</p><div class="scroll"><table><thead><tr><th>Vizsgálat</th><th>Végső cím</th><th>Nézet</th><th>Megjelent cím</th></tr></thead><tbody>${rows}</tbody></table></div>
<h2>HTTP- és adatválaszok</h2><p>A /php/subcategories.php?parent=asztalos próbánál a 404 oka a nem létező rövid slug. A tényleges asztalos-beepitett-butor slug külön ellenőrizve 200-as, 25 elemű választ adott: ebből nem készült hibajegy. A /master/login.php és /sos/ nem a főmenü tényleges célcímei, ezért ezek általános 200-as visszaeséséből sem állítunk belépési/SOS-hibát. A regisztráció melletti anonim állapotlekérdezés 401-e várt jogosultsági jelzés.</p><div class="scroll"><table><thead><tr><th>Próbaútvonal</th><th>Státusz</th><th>Válasz</th><th>Egyszeri idő</th></tr></thead><tbody>${statusRows}</tbody></table></div>
<p class="muted">Egy context kérés 21,4 másodpercig tartott, de végül helyes választ adott. Egy mérés alapján nem állítunk tartós teljesítményhibát. A kezdeti tesztböngésző környezeti megszakadását egyszerűbb böngészős módszerrel kerültük meg; azt nem soroltuk az éles weboldal hibái közé.</p>
</main><footer>Önálló, offline megnyitható pillanatkép. A képek beágyazva; a jelentés megnyitásakor nem kér adatot az oldalról.</footer></html>`;
 const file=dir+"/szakmester-hu-uj-ellenorzes-2026-10-18.html";
 await fs.writeFile(file,html);
 await fs.writeFile(dir+"/findings.json",JSON.stringify({at:new Date().toISOString(),findings,passed,notTested},null,2));
 console.log(JSON.stringify({file,bytes:Buffer.byteLength(html),findings:findings.length,pages:browser.pages.length,http:http.results.length}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
