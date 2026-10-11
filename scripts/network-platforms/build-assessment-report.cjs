"use strict";
/* Generates a public, self-contained report; no response bodies or user data. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const registry={exports:{}};
vm.runInNewContext(fs.readFileSync(__dirname+"/registration-context.js","utf8"),{module:registry,URLSearchParams,globalThis:{}});
const {families,roles}=registry.exports;
const before=JSON.parse(fs.readFileSync("/tmp/national-sites-before.json"));
const after=JSON.parse(fs.readFileSync("/tmp/national-sites-after.json"));
const services=JSON.parse(fs.readFileSync("/tmp/national-services.json"));
if(after.results.length!==49)throw Error("The final country assessment is not complete.");
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const roleName={master:"Mester / vállalkozás",worker:"Munkakereső",customer:"Megrendelő"};
const descriptions={
  szakmester:"A meglévő mesteri és megrendelői oldalak és a magyar szolgáltatások megmaradtak. A hiányzó munkakeresői előkészítő nézet kiegészítést kapott; ahol saját magyar űrlap van, azt nem cseréli le. A kódkorlát továbbra is érvényes.",
  fachmeister:"A vizsgált regisztrációs nézeteken nem volt használható e-mailes űrlap; több cím csak a márkanevet mutatta. Mindhárom szerepkör külön, német nyelvű előkészítő felületet és közvetlen címet kapott.",
  mojmajstor:"A vizsgált regisztrációs nézetek többnyire általános regisztrációs címet és kódkérőt mutattak, használható e-mailmező nélkül. Mindhárom szerepkör helyi nyelvű előkészítő felületet kapott; a szerb cirill változat is külön ellenőrzött.",
  werkbijons:"A vizsgált regisztrációs hash-címek régi főoldali tartalmat mutattak, nem teljes regisztrációt. Elkészült a holland szerepkörválasztó, a három előkészítő nézet és a közvetlen belépőcím.",
  masterbun:"A vizsgált regisztrációs hash-címeken nem volt használható e-mailmező. Elkészült a román szerepkörválasztó és mindhárom előkészítő nézet. A már elérhető mesteri szolgáltatást nem írtam felül.",
  dobrymistrz:"A vizsgált nézeteken nem volt használható e-mailes regisztráció. Elkészült a lengyel szerepkörválasztó és mindhárom előkészítő nézet. Külön hiba maradt: a térképes kereső map-finder-config.json fájlja 404-et adott."
};
const capabilities=host=>{
  const row=services.find(r=>r.host===host);
  return row.endpoints.filter(r=>r.endpoint!=="registration-access.php").map(r=>{
    const name=r.endpoint.startsWith("master")?"Mesteri":"Munkakeresői";
    return name+": "+(r.error?"nem ellenőrizhető ("+r.error+")":r.json&&r.status===200?"elérhető JSON-válasz (200)":r.status===200?"HTML-oldal válaszol, nem igazolt fiókszolgáltatás":r.status===404?"nem található (404)":"válasz: "+r.status);
  }).join("; ");
};
const cards=[],md=[];
for(const [family,def] of Object.entries(families))for(const [market,prefix,locale,label] of def.markets) {
  const rows=after.results.filter(r=>r.market===market),definition=roles[locale]||roles.south;
  const old=before.results.filter(r=>r.market===market&&r.role);
  const translatedGate=old.some(r=>(r.headings||[]).includes("Regisztrációs kód"))&&locale!=="hu";
  const items=[];
  for(const [i,role] of ["master","worker","customer"].entries()) {
    const inspected=rows.find(r=>r.role===role&&!r.native);
    const url=`https://www.${def.host}${prefix}/${definition[0]}/${definition[i+1]}/`;
    const state=inspected?.assessmentError?"Nem ellenőrizhető":inspected?.registrationPage?"Előkészítő felület megjelent":family==="szakmester"?"Meglévő magyar nézet / kódkorlát megmaradt":"Nem jelent meg az új felület — javítandó";
    items.push(`<li><a href="${escape(url)}">${escape(roleName[role])}</a> — ${escape(state)}</li>`);
    md.push(`- ${label}: ${roleName[role]} — ${state}. ${url}`);
  }
  const native=rows.find(r=>r.native);
  const extra=translatedGate?"A magyar nyelvű kódkérő szövegét helyi nyelvre javítottam.":"";
  const issues=[...new Set(rows.flatMap(r=>(r.failures||[]).map(f=>`${f.path}: ${f.status}`)))];
  cards.push(`<section><h2>${escape(label)} <small>${escape(def.host)} · ${escape(locale)}</small></h2>
    <p>${escape(descriptions[family])}</p>${extra?`<p>${escape(extra)}</p>`:""}
    <ul>${items.join("")}</ul><p><strong>Közvetlen munkakeresői cím:</strong> ${native?.registrationPage?"az új nézet böngészőben megjelent":native?.assessmentError?"nem ellenőrizhető":family==="szakmester"?"a magyar saját nézet / kódkorlát megmaradt":"az új nézet nem jelent meg, további javítás szükséges"}.</p>
    <p class="warning"><strong>Szolgáltatási állapot:</strong> ${escape(capabilities(def.host))}. Ez nem levélküldési vagy fiókmentési próba.</p>
    ${issues.length?`<details><summary>További betöltési hibák a vizsgált nézeteken</summary><ul>${issues.map(s=>`<li>${escape(s)}</li>`).join("")}</ul></details>`:""}
    </section>`);
}
const initial=before.results.length,views=after.results.length;
const errors=after.results.filter(r=>r.assessmentError||(r.errors||[]).length||r.overflow);
const missing=after.results.filter(r=>r.family!=="szakmester"&&!r.registrationPage);
const receipts=Object.keys(families).map(site=>{
  const file="/tmp/registration-refresh-"+site+".log";
  const rows=fs.readFileSync(file,"utf8").trim().split("\n").filter(s=>s.startsWith("{")).map(s=>JSON.parse(s));
  const r=rows.findLast(r=>typeof r.published==="number");
  if(!r?.httpsVerified||!r?.protectedUnchanged)throw Error("Unverified country release: "+site);
  return `<tr><td>${escape(families[site].host)}</td><td>${r.entries}</td><td>HTTPS-visszaolvasás sikeres</td><td>Védett állományok változatlanok</td></tr>`;
});
const title="Országos oldalak — felmérés és regisztrációs javítások";
const timestamp=new Date(after.checkedAt).toLocaleString("hu-HU",{timeZone:"Europe/Vienna"});
const html=`<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;background:#f3f5f8;color:#172842;font:16px/1.65 system-ui,sans-serif}main{max-width:1040px;margin:auto;padding:32px 18px}header,section{background:#fff;padding:24px 28px;margin:0 0 20px;border:1px solid #dce2ea;border-top:4px solid #f67816}h1{line-height:1.2;font-size:30px}h2{font-size:23px;line-height:1.3}small{display:block;font-size:14px;font-weight:400;color:#586777;margin-top:6px}a{color:#1758a5}li{margin:8px 0}.warning{background:#fff5e7;border-left:3px solid #ed931a;padding:14px}table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:10px;border-bottom:1px solid #dce2ea;text-align:left}.scroll{overflow:auto}footer{padding:18px 0;color:#526171;font-size:14px}@media print{body{background:white}main{padding:0}section{break-inside:avoid}a{color:inherit}}</style>
<main><header><h1>${title}</h1><p>Utolsó ellenőrzés: ${escape(timestamp)} (Bécs). Hat domaincsalád, tizenkét ország; a közös kezdőlapok és a szerb cirill változat is szerepel a mintában.</p>
<p><strong>Olaszországot nem vizsgáltam és nem módosítottam.</strong> A fagyi és palacsinta projektek nem tartoznak ehhez a felméréshez.</p>
<p>${initial} induló oldalnézet, ${views} utóellenőrzött regisztrációs nézet és közvetlen cím, 18 anonim szolgáltatásválasz. A helyi ellenőrzések 72 útvonalat és 33 interaktív űrlap-előnézetet fednek le.</p>
<p class="warning"><strong>Fontos:</strong> az új felületek regisztrációs előkészítők és mentés nélküli űrlap-előnézetek, nem működő fióklétrehozók. Nem küldenek ellenőrző levelet, nem tárolnak adatot, nem aktiválnak fiókot vagy nyilvános profilt. A meglévő kódkorlátok és jóváhagyások megmaradtak.</p></header>
<section><h2>Mi készült el?</h2><ul><li>Helyi nyelvű szerepkörválasztás és külön mesteri, munkakeresői, megrendelői előkészítő nézet a hiányzó helyeken.</li><li>E-mail-cím formai ellenőrzése, megnyitható és bezárható űrlap-előnézet. Ez nem e-mail-cím-hitelesítés.</li><li>A mesteri nézetben a jóváhagyott sorrend bemutatása: e-mail, hozzáférési adatok, privát vállalkozási/számlázási adatok, csomag, külön jóváhagyott nyilvános adatlap. A teljes adatlap és a csomagválasztás itt még nincs bekötve.</li><li>Helyi nyelvű kódkérő, szerb cirill szöveg, közvetlen regisztrációs belépőcímek.</li><li>A meglévő menük, tartalmak, magyar saját űrlapok, adatok és jogosultságok megőrzése. A régi statikus tájékoztató tartalom az új blokk mellett megmaradhat.</li></ul></section>
${cards.join("")}
<section><h2>Mi maradt még hátra?</h2><ol><li><strong>Valódi regisztráció:</strong> külföldi e-mail-hitelesítés, egyszer használható linkek, privát fiókmentés, ország- és szerepkör-jogosultságok bekötése. Új fiók vagy nyilvános adatlap automatikus aktiválása nincs engedélyezve.</li><li><strong>Lengyel térképes kereső:</strong> a hiányzó konfiguráció helyreállítása az ország saját, jóváhagyott adataiból.</li><li><strong>Teljes országos működés:</strong> a korábban jelzett külföldi SOS-, fiók- és szerveroldali egyezést ez az űrlapszerkesztés nem fejezi be.</li><li><strong>Teljes lokalizáció:</strong> a kódkérő és az új regisztrációs blokk javítása nem bizonyítja az összes régi INFO-szöveg, cikk, szakmaleírás és adminfelület teljes fordítását.</li><li><strong>Részletes működési teszt:</strong> nem vizsgáltam minden menüpont összes műveletét, nem léptem be adminba, nem küldtem valódi levelet és nem hoztam létre fiókot. Ez nem teljes biztonsági vagy adatvédelmi audit.</li></ol>
<p>Utóellenőrzés: ${missing.length} külföldi nézeten hiányzott az új blokk; ${errors.length} nézetnél rögzült oldalhiba, böngésző-kivétel vagy vízszintes túlcsordulás. A régi kereső-konfigurációhoz hasonló betöltési hibák külön szerepelnek az országkártyákon.</p>
<p><strong>Betöltési idő:</strong> hat nézet a rövid első megfigyeléskor még betöltött. Kilenc másodperces várakozással újra ellenőriztem őket; az előkészítők mind megjelentek. Ezért az első üres állapotot nem minősítettem hiányzó oldalnak.</p>
<p><strong>Mobilos fejléc / INFO:</strong> az osztrák mintanézeten a régi felső regisztrációs gomb felirata túl szűk, és az INFO-ban összetapadó szavak látszanak. Az új űrlapblokk mobilon olvasható; a régi fejléc szövegezése külön javítandó.</p></section>
<section><h2>Éles feltöltés igazolása</h2><div class="scroll"><table><thead><tr><th>Domain</th><th>Érintett HTML-belépők</th><th>Éles ellenőrzés</th><th>Adatvédelem</th></tr></thead><tbody>${receipts.join("")}</tbody></table></div>
<p>A feltöltött fájlokat HTTPS-en visszaolvastam; a kiadó ellenőrizte, hogy a védett adat-, admin-, jogosultsági és fő szerveroldali állományok nem változtak. Ez nem helyettesít egy valódi regisztráció végigpróbálását.</p>
<p>Jelmagyarázat: 404 = a vizsgált végpont nem található; 200-as HTML-válasz = egy weboldal válaszolt, nem igazolt fiókszolgáltatás; 200-as JSON = elérhető strukturált válasz, nem bizonyított levélkézbesítés. Mind a hat regisztrációs hozzáférési végpont anonim kérésre 403-at adott.</p></section>
<footer>A jelentés anonim, nyilvános ellenőrzésekből készült. Nem tartalmaz jelszót, tokent vagy felhasználói adatot.</footer></main></html>`;
const root=path.resolve(__dirname,"../.."),out=path.join(root,"reports");
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"orszagos-oldalak-felmerese.html"),html);
fs.writeFileSync(path.join(out,"orszagos-oldalak-felmerese.md"),`# ${title}\n\n${timestamp}\n\n${initial} induló és ${views} utóellenőrzött nézet. Olaszország kizárva.\n\nAz új blokkok nem küldenek levelet, nem mentenek és nem aktiválnak fiókot. A magyar saját űrlapok és a kódkorlátok megmaradtak.\n\n${md.join("\n")}\n\nA részletes hibák, szolgáltatási állapotok és az éles visszaolvasás eredménye: orszagos-oldalak-felmerese.html.\n`);
console.log(JSON.stringify({report:"reports/orszagos-oldalak-felmerese.html",before:initial,after:views,missingForeignViews:missing.length,pageIssues:errors.length,verifiedDomains:receipts.length}));
