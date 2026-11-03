"use strict";
const fs=require("node:fs/promises");
const root="generated-artifacts/hu-practice-test-audit";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
(async()=>{
 const questions=JSON.parse(await fs.readFile(root+"/questions.json","utf8"));
 const inventory=JSON.parse(await fs.readFile(root+"/inventory.json","utf8"));
 const issues=[];
 function add(id,title,severity,why,predicate){
  const rows=questions.filter(predicate);
  issues.push({id,title,severity,why,count:rows.length,categories:Object.fromEntries([...new Set(rows.map(q=>q.category))].map(c=>[c,rows.filter(q=>q.category===c).length])),rows});
 }
 add("T01","Nincs helyesen beilleszthető válasz a magyar feladatban","Biztos tartalmi hiba",
  "A mondat már tartalmazza a „kell” szót, de a helyesnek jelölt megoldás „el kell”. Az eredmény: „A feladatot el kell kell kezdeni”. A többi választás sem javítja meg a mondatot.",
  q=>q.prompt.includes("A feladatot ___ kell kezdeni"));
 add("T02","Lehetetlen halmazadatok a logikai tesztben","Biztos tartalmi hiba",
  "Többen szerepelnek a mindkettőt tudók között, mint ahányan összesen B-t tudnak. A képlet mechanikus alkalmazása ad számot, de az adatok nem valósíthatók meg; a válaszlistában nincs ezt jelző lehetőség.",
  q=>{if(!/inclusion-exclusion$/.test(q.family))return false;const [n,a,b,k]=(q.prompt.match(/\d+/g)||[]).map(Number);return k>Math.min(a,b)||a+b-k>n;});
 add("T03","A „jobb” szót feltételes alaknak nevezi az utasítás","Biztos tartalmi hiba",
  "A „jobb” a „jó” középfokú melléknévi alakja, nem feltételes igealak. A mondatban a „lehetne” feltételes módú. Az utasítás és a saját magyarázat más nyelvtani fogalomról beszél.",
  q=>q.prompt.includes("rövidebb, szabályos feltételes alak"));
 add("T04","Hiányzó francia hangkivetés a „que + magánhangzó” szerkezetben","Biztos nyelvi hiba",
  "Például „Il faut que Anna …”, „Bien que Emma …”, „Les lettres que Anna …”. Ezekben a que hangkivetése szükséges: qu’Anna, qu’Emma. Nem az idegen nyelv használata a hiba, hanem a hibásan előállított francia mondat.",
  q=>(q.category==="french"||q.family.startsWith("french-"))&&/\bque\s+[AÀÂÁEÉÈÊIÎÍOÔÓÖŐUÚÙÛÜŰ][\p{L}]+/u.test(q.prompt));
 add("T05","Törött hatványjelölés a pH-kérdésekben","Biztos jelölési hiba",
  "A kérdésben 10⁻3, 10⁻4 stb. szerepel: a mínusz felső indexben, a kitevő száma viszont normál sorban áll. A renderer egyszerű szövegként írja ki, ezért nem javítja a jelölést. A számított pH-választ ez önmagában nem teszi hibássá.",
  q=>/\[H⁺\]=10⁻\d/.test(q.prompt));
 add("T06","Számokhoz tapadó szavak, hiányzó szóközök","Biztos szövegezési hiba",
  "Igazolt példák: „mérés10,08”, „bizonytalansága±0,05”, „mert10,08”, „B-t,2 mindkettőt”, „metszet2”, „csoportonként2”. A vizsgált lista csak a felsorolt mintákat számolja, nem találgat minden betű–szám kapcsolatnál.",
  q=>/mérés10|bizonytalansága±|mert10|nagyobb10|intervallum10|a10,10|,2 mindkettőt|metszet2|csoportonként2|összesen14|oktáv:12|skála;1/.test([q.prompt,...q.options,q.explanation].join("\n")));
 add("T07","Hibásan automatikázott számtoldalékok","Biztos nyelvi hiba",
  "Például „3-nal” helyett „3-mal”, „4-nal” helyett „4-gyel”, „5-nal” helyett „5-tel”; a szám kiejtéséhez kell igazítani a toldalékot. A számlálás szándékosan csak egyértelmű, konkrét hibamintákra vonatkozik.",
  q=>/\b(?:3-nal|4-nal|5-nal|7-nal|10-nal|2-szel|3-szel|4-szel|5-szel|7-szel)\b/.test([q.prompt,q.explanation].join("\n")));
 add("T08","Hibás névelő a sorszám előtt","Biztos nyelvi hiba",
  "Például „Az 2. műszakban” helyett „A 2. műszakban”; másutt „A 1. …” helyett „Az 1. …”. Itt a kiejtett sorszám eleje számít. Az ellenőrzés a ténylegesen előforduló, száz alatti sorszámokra korlátozódik.",
  q=>[...q.prompt.matchAll(/\b(Az|A) (\d+)\./g)].some(m=>{const n=+m[2];if(n<1||n>=100)return false;const vowel=n===1||n===5||(n>=50&&n<60);return m[1]!== (vowel?"Az":"A");}));
 add("T09","A munkakör megnevezése miatt téves geometriai illusztráció jelenik meg","Igazolt megjelenítési hiba",
  "A körábra-választó a „Szerepkör” és a „munkakörben” szó kör részletére is találatot ad. Emiatt munkahelyi, biztonsági vagy tervváltozatos kérdésekhez is „Sematikus körábra” kerül. A szabály a háromszög- és téglalapábra után, de az áramköri és kémiai típus előtt fut. A helytelen találatot élő oldalon, valós kérdéssel is igazoltam.",
  q=>/szerepkör|munkakör/i.test(q.prompt)&&!/háromszög|átfogó|befogó|derékszög|téglalap|négyzet.*(?:oldal|terület|kerület)/i.test(q.prompt));
 const foreign=["english","german","italian","romanian","dutch","french","spanish","portuguese"];
 const mixedForeign=questions.filter(q=>q.category==="mixed"&&foreign.some(c=>q.family.startsWith(c+"-")));
 add("T10","A Vegyes tudás tesztben nincs mindig megnevezve az idegen nyelv","Igazolt érthetőségi hiány",
  "A Vegyes tudás 999 kérdéséből "+mixedForeign.length+" idegen nyelvi feladat. Az itt felsoroltaknál a kérdésből hiányzik a magyar nyelvmegnevezés; a fejléc csak azt írja: „Vegyes tudás”. Emiatt váratlanul jöhet angol, német, olasz stb. mondat. Ez nem automatikusan fordítási hiba: a nyelvi feladatok bevonása tartalmi döntés, a nyelv megnevezése viszont érthetőbbé tenné.",
  q=>mixedForeign.includes(q)&&!/angol|német|olasz|román|holland|francia|spanyol|portugál/i.test(q.prompt));
 add("T11","Egyenlő számokra is „nagyobb” és „kisebb” számot kér","Pontosítandó megfogalmazás",
  "Például két szám összege 6, különbségük 0, és a kérdés mégis a nagyobb/kisebb számról beszél. A számszerű válasz 3 helyes, de a szöveg félrevezető, mert a két szám egyenlő.",
  q=>q.prompt.includes("a nagyobb mínusz a kisebb 0."));
 add("T12","Nehézkes magyar összehasonlító mondat","Pontosítandó megfogalmazás",
  "„Anna jobb megoldást keresett, ___ az eredeti.” A beillesztett „mint” után a második rész hiányos, kezdő gyakorlónak nehezen értelmezhető. Egyértelműbb volna az „eredetinél jobb megoldást” megfogalmazás. Ez nyelvi pontosítás, nem bizonyított hibás válaszkulcs.",
  q=>q.prompt.includes("jobb megoldást keresett, ___ az eredeti"));
 add("E01","Angol kötőmód: lehetséges több elfogadható megoldás","Szaklektori ellenőrzést igényel",
  "„It is essential that Anna ___ present.” A be a formális mandative subjunctive alak, de az is brit angol használatban elfogadható lehet. A feladat nem mondja ki, hogy kifejezetten formális kötőmódot kér. Egyválaszos értékelés előtt angol szaklektori döntés indokolt; nem számoltam biztos válaszkulcshibának.",
  q=>q.prompt.includes("It is essential that"));
 const confirmed=issues.filter(i=>!["E01","T11","T12"].includes(i.id));
 const affected=new Set(confirmed.flatMap(i=>i.rows.map(q=>q.category+"|"+q.id)));
 const widths=JSON.parse(await fs.readFile(root+"/layout-evidence.json","utf8"));
 const summary={source:"https://www.szakmester.hu/",checkedAt:new Date().toISOString(),categories:20,questions:19980,changesPublished:false,confirmedAffectedDistinct:affected.size,mixedForeignQuestions:mixedForeign.length,issues:issues.map(({rows,...i})=>i),layout:widths.map(r=>({viewport:r.viewport,fixture:r.fixture,prompt:r.prompt,initiallyHiddenOptions:r.elements.filter(e=>e.class==="jst-quiz-option"&&!e.initiallyFullyVisible).length}))};
 await fs.writeFile(root+"/confirmed-findings.json",JSON.stringify({summary,issues},null,2));
 const details=issues.map(i=>`<section id="${i.id}"><h2>${esc(i.id)} — ${esc(i.title)}</h2><p class="status">${esc(i.severity)} · ${i.count} kérdésváltozat</p><p>${esc(i.why)}</p><p>${Object.entries(i.categories).map(([c,n])=>`${esc(inventory.find(x=>x.id===c)?.title??c)}: ${n}`).join(" · ")}</p>${i.rows.slice(0,2).map(q=>`<blockquote><b>${esc(q.id)}</b><p>${esc(q.prompt)}</p><p>Válaszok: ${q.options.map(esc).join(" | ")}</p><p>Helyesnek jelölt: <b>${esc(q.answer)}</b></p><p>Magyarázat: ${esc(q.explanation)}</p></blockquote>`).join("")}<details><summary>Az összes érintett kérdésazonosító</summary><p class="ids">${i.rows.map(q=>esc(q.id)).join(", ")}</p></details></section>`).join("");
 const categoryRows=inventory.sort((a,b)=>a.title.localeCompare(b.title,"hu")).map(c=>{
  const hits=issues.filter(i=>i.rows.some(q=>q.category===c.id));
  return `<tr><td>${esc(c.title)}</td><td>${c.questions}</td><td>${hits.length?hits.map(i=>`<a href="#${i.id}">${i.id}</a>`).join(", "):"A vizsgálatban nem azonosítottam konkrét tartalmi hibát."}</td></tr>`;
 }).join("");
 const mobile=await fs.readFile(root+"/layout-320.png");
 const native=await fs.readFile(root+"/live-mobile-quiz.png");
 const html=`<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gyakorló tesztek — ellenőrzési hibajegyzék</title><style>body{margin:0;background:#f5f5f2;color:#20262c;font:16px/1.55 system-ui,sans-serif}main{max-width:1040px;margin:auto;padding:32px 20px 80px}h1{font-size:30px;line-height:1.2}h2{font-size:22px;line-height:1.3}h3{font-size:18px}section{background:white;border:1px solid #d9dedb;padding:22px;margin:22px 0}a{color:#165b8b}.status{font-weight:700;color:#8a3c00}blockquote{margin:18px 0;padding:14px 18px;background:#f4f6f7;border-left:4px solid #788a98}blockquote p{margin:6px 0}table{width:100%;border-collapse:collapse}td,th{padding:10px;border:1px solid #d9dedb;text-align:left;vertical-align:top}.ids{overflow-wrap:anywhere;font-size:13px}img{max-width:100%;height:auto;border:1px solid #aaa}.shots{display:flex;gap:24px;align-items:start;flex-wrap:wrap}.shots figure{margin:0;max-width:390px;flex:1 1 280px}figcaption{font-size:14px}summary{cursor:pointer;font-weight:600}@media print{body{background:white}main{padding:0}section{break-inside:avoid}.shots img{max-height:500px;width:auto}}</style><main>
 <h1>Gyakorló tesztek — éles oldali hibajegyzék</h1>
 <p><b>Forrás:</b> szakmester.hu, Munkát keresők → Gyakorló tesztek. Ellenőrzés: ${esc(new Date().toLocaleString("hu-HU",{timeZone:"Europe/Vienna"}))}.</p>
 <p><b>20 tesztkör, 19 980 aktív kérdésváltozat.</b> Eltérő súlyú problémák vannak: hibás feladat, hibás nyelvtani utasítás, törött jelölés, rossz szöveggenerálás és kis képernyős olvashatóság. Az érintettségek átfedhetnek, ezért a táblázatok számai nem adhatók össze.</p>
 <p><b>Ez hibafeltárás, nem kiadás:</b> kérdést, megjelenést, pontozást, időkeretet és nyilvános oldalt nem módosítottam. A 35 kérdés és a 18 másodperc változatlan. Bejelentkezés és eredménymentés nélkül vizsgálódtam.</p>
 <section><h2>Mit ellenőriztem, és mit bizonyít ez?</h2><ul>
 <li>Az élő manifest alapján mind a húsz aktív kérdésfájlt letöltöttem. Mind a 19 980 kérdésnél ellenőriztem a mezők meglétét, azonosítót, négy különböző választ, a jelölt válasz jelenlétét, kódolási jeleket és az ismétlődő kérdésszövegeket. Ezekben a szerkezeti ellenőrzésekben nem találtam hibát.</li>
 <li>A helyi és élő fájlok SHA-256 szerint mind a húsz esetben egyeztek. A hibás kérdések nem kizárólag a fejlesztői példányban szerepelnek.</li>
 <li>Átnéztem a szövegeket előállító számolási, természettudományos, logikai, nyelvi és munkahelyi sablonokat, és a konkrét hibamintákat a teljes aktív kérdéskészleten visszakerestem. A jelentés minden darabszáma tényleges egyezés, nem mintából becslés.</li>
 <li>A teljes készlet szerkezeti vizsgálata nem jelent minden idegen nyelv minden árnyalatára kiterjedő szaklektori garanciát. A bizonytalan nyelvi esetet külön jelöltem; a nem kifogásolt tételekre sem állítom, hogy minden további értelmezési hiba kizárt.</li>
 <li>A névtelen élő tesztablakot és a közös renderert 390×844, 320×740 és 1366×900 felbontásban vizsgáltam. A hosszú szöveges próba csak a böngészőben szűkítette a sorsolást a valódi kérdésbank 35 leghosszabb gyakorlati kérdésére; a renderer és az időzítés eredeti maradt. Az éles szervert nem változtatta meg.</li>
 <li>A fiókhoz kötött kérdésválasztás helyi PHP-kódja ugyanazt a manifestet olvassa. Bejelentkezett felhasználó privát eredményét nem nyitottam meg, és nem hoztam létre mentett tesztkört.</li></ul></section>
 <section><h2>Olvashatóság és elrendezés</h2><p><b>Kis mobilképernyőn igazoltan görgetni kell a válaszokhoz:</b> 320×740 képpontnál a hosszú, valós kérdés B, C és D válasza nem fér teljesen az induló képernyőre. A D válasz alsó széle kb. 926 px, miközben a képernyő 740 px magas. A felső szemléltető blokk kb. 172 px helyet foglal; a válaszok betűmérete 13 px. Ez nem azt jelenti, hogy a válasz végleg eltűnt, hanem azt, hogy a 18 másodpercből görgetésre és apró szöveg olvasására is idő megy.</p><p>390×844-en ugyanezek a hosszú válaszok már elfértek, asztali méretben nem igazoltam lecsípett kérdést. A problémát ezért nem nevezem általános, minden méreten jelentkező szövegcsonkolásnak.</p><div class="shots"><figure><img alt="320 képpontos mobilpróba hosszú, valódi gyakorlati kérdéssel" src="data:image/png;base64,${mobile.toString("base64")}"><figcaption>Hosszú, valódi kérdés a változatlan élő rendererben, 320×740. A „Szerepkör” miatti téves körábra is látszik; a további válaszokhoz görgetni kell.</figcaption></figure><figure><img alt="Az élő, névtelen magyar teszt eredeti sorsolással" src="data:image/png;base64,${native.toString("base64")}"><figcaption>Eredeti, véletlenszerűen indított magyar teszt az élő oldalon, 390×844. Nem minden kérdés olvashatatlan; a hiba függ a szöveghossztól és a képernyőmérettől.</figcaption></figure></div></section>
 <section><h2>Áttekintés mind a húsz tesztkörről</h2><p>A közös megjelenítési probléma bármely témakörben érintheti a hosszabb kérdéseket. A következő táblázat a konkrét kérdésazonosítókhoz visszakeresett kifogásokat mutatja.</p><table><thead><tr><th>Tesztkör</th><th>Kérdések</th><th>Azonosított esetek</th></tr></thead><tbody>${categoryRows}</tbody></table></section>
 ${details}
 <section><h2>Javasolt javítási sorrend — még nincs végrehajtva</h2><ol><li>A megoldhatatlan vagy rosszul magyarázott feladatok javítása: T01–T03.</li><li>A teljes sablon és valamennyi érintett változat javítása, nem csak a példakérdésé: francia hangkivetés, számok toldalékai, névelők, szóközök, pH-jelölés.</li><li>A téves illusztráció-választás és a kis mobilos elrendezés rendezése a meglévő funkciók megtartásával.</li><li>Egyeztetés arról, maradjanak-e idegen nyelvi feladatok a Vegyes tudás tesztben; ha igen, minden kérdésnél egyértelmű nyelvmegjelölés.</li><li>Az angol többértelmű eset szaklektori pontosítása.</li></ol><p>Javítás esetén a teljes érintett kérdéskészletet újra kell ellenőrizni, és a Loopia-éles példányon is igazolni kell a változást. Ez a jelentés semmit nem töröl és nem publikál.</p></section></main></html>`;
 if(Buffer.byteLength(html)>5242880)throw Error("Report exceeds 5 MiB");
 await fs.writeFile(root+"/gyakorlo-tesztek-hibajegyzek.html",html);
 console.log(JSON.stringify({report:root+"/gyakorlo-tesztek-hibajegyzek.html",bytes:Buffer.byteLength(html),...summary},null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
