"use strict";
const fs = require("node:fs");
const dir = "generated-artifacts/hu-audit-crosscheck";
const audit = JSON.parse(fs.readFileSync(dir + "/full-http.json"));
const redirects = JSON.parse(fs.readFileSync(dir + "/redirect-and-tracker-checks.json"));
const contracts = JSON.parse(fs.readFileSync(dir + "/correct-contract-checks.json"));
const browser = JSON.parse(fs.readFileSync(dir + "/browser-journey-report.json"));
const mobile = JSON.parse(fs.readFileSync(dir + "/mobile-targeted-check.json"));
const e = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const link = path => `<a href="${e(new URL(path, "https://www.szakmester.hu").href)}">${e(path)}</a>`;
const list = values => `<ul>${values.map(value => `<li>${value}</li>`).join("")}</ul>`;
const date = new Intl.DateTimeFormat("hu-HU", { timeZone: "Europe/Vienna", dateStyle: "long", timeStyle: "short" }).format(new Date(audit.at));
const redirectRows = redirects.filter(row => row.chain);
const genuineBadAssets = audit.failedAssets.filter(row => row.path.startsWith("/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/"));
const details = [
  { level: "P2 · igazolt", title: "Régi címek HTTPS → HTTP → HTTPS átirányításai",
    urls: redirectRows.map(row => row.path),
    proof: "Három érvényes belépő HTTPS-ről HTTP-re irányít, majd a tárhely ismét HTTPS-re küldi. Mindhárom végül 200-as, működő oldalhoz vezet; ez nem szolgáltatáskimaradás.",
    impact: "Felesleges hálózati körök, lassabb belépés és kerülendő titkosítatlan köztes cím.",
    repair: "A megfelelő átirányítások célja közvetlenül a végleges HTTPS-cím legyen. A regisztrációs szerep és országparaméterek maradjanak meg.",
    verify: "Minden érintett címen kézzel követett Location-lánc: ne legyen HTTP-cél, a végső oldal működjön és a megfelelő regisztrációs szerepet mutassa." },
  { level: "P2 · igazolt", title: "Relatív analitikai szkript rossz könyvtárba mutat",
    urls: ["/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor"],
    proof: 'A vizsgált szakmaleírás HTML-je <script src="./js/analytics-tracker-v2.js?v=2"> hivatkozást tartalmaz, base elem nélkül. Mély URL-en ez nem a gyökérben lévő js könyvtárra mutat. Öt szakmacsoport alatti ilyen szkriptnél 404-et, a közös szülőútvonalnál JavaScript helyett 200-as HTML-t mértem.',
    impact: "Hibás erőforrás-betöltés és esetleges hiányos analitika. Ez önmagában nem bizonyítja az összes látogatottsági adat elvesztését, mert másik betöltő is működhet.",
    repair: "A tényleges generálási helyen a megfelelő gyökérhez kötött szkriptcím használata; ne újabb párhuzamos analitikai betöltő kerüljön az oldalba.",
    verify: "Valódi mély szakmaleíráson a böngészőben a szkript 200-as JavaScript-választ kapjon; ne legyen duplán regisztrált látogatás." },
  { level: "P3 · igazolt SEO-tisztítás", title: "Átirányító régi címek az oldaltérképben",
    urls: redirectRows.map(row => row.path),
    proof: "A 441 XML-bejegyzésből három a fenti régi átirányító cím. A további 438 cím közvetlenül 200-as választ adott. A három átirányítás végső célja is 200-as.",
    impact: "Az oldaltérkép nem kizárólag közvetlen, végleges URL-eket sorol fel.",
    repair: "A végleges, indexelhető kanonikus célokat érdemes szerepeltetni; a magánfiókos regisztrációs belépők indexelési célját külön mérlegelni kell. Ez nem oldalak vagy funkciók törlését jelenti.",
    verify: "A módosított XML minden bejegyzése a kívánt végleges, indexelhető címre mutasson." },
];
const working = [
  "A robots.txt valódi szöveges választ és a helyes XML-oldaltérkép címét adta.",
  "Mind a 441 sitemap-címet ellenőriztem: 438 közvetlen 200, három működő átirányítás. Ezek között nem mértem 404-es vagy 500-as oldalt.",
  "Az önmagukra kanonizált, indexelhető 200-as oldalak mért fejlécében nem találtam hiányzó title/description/Open Graph képet vagy megmaradt SEO-helyőrzőt. Ez nem keresőbeli indexelési bizonyíték.",
  "A vizsgált JSON-LD blokkok JSON-szintaxisa érvényes; ez nem helyettesíti a Google speciális keresési megjelenéseinek jogosultsági vizsgálatát.",
  "Nem találtam kétszeres képkatalógust vagy kétszeres slider-tartalék HTML-t.",
  "194 szakmakategória és 194 szakmaleírási rekord érkezett. A megfelelő Asztalos-szülőazonosítóval az alkategória-végpont 25 elemet adott.",
  "Bannerek: négy elem. Árjegyzék: három csomag. A magyar napi tippek végpontja 13 cikket adott.",
  "A hírek és a munkakeresői hirdetések ellenőrzött végpontja sikeres, de üres listát adott. Ez nem adatkapcsolati hiba.",
  "A szakember-, saját hirdetés-, piactéri és SOS-kontextus végpontok érvényes JSON-válaszokat adtak. A listákban szereplő példák nem tekinthetők automatikusan valódi regisztrált mestereknek.",
  "Asztali nézetben a szakemberkereső megnyílt, a szakma és Budapest kiválasztása frissítette a szűrőket és az URL-t. Az adott kombináció nulla találata önmagában nem hibabizonyíték.",
  "Az egyértelműen Próba-jelölt példa adatlapja megnyílt és bezárható volt. Valódi tag adatlapjának teljes kapcsolatfelvételi menetét ez nem igazolja.",
  "A szakember-regisztráció és a belépési nézet mezői szerkeszthetők voltak. A kötelező adatvédelmi hozzájárulás helyi ellenőrzése működött; nem történt beküldés.",
  "A mobilmenü megnyitása és bezárása működött. A külön mobilos megjelenítési mintában az SOS-oldal és az eladási/bérlési piactér betöltődött, mért vízszintes túlcsordulás nélkül.",
];
const limits = [
  "A mobilmenü Szakmesterek navigációjának automatikus kattintása időtúllépett. A célzott, olcsóbb ellenőrzés sem azonosította biztosan a megnyitott menülinket. Ez nem elég egy igazolt oldalhiba kijelentéséhez, de a mobilos navigációt nem minősítem teljesen ellenőrzöttnek.",
  "Mobilon a szakember-találatok szélső elemei, a mobilos adatlapbezárás és a lábléc végső helyzete nem kapott teljes körű sikeres visszaigazolást.",
  "A böngészős próbában TrustedHTML/CSP és 401/404 megfigyelések is előfordultak, de nem áll rendelkezésre minden érintett erőforrás pontos címe vagy felhasználói hatása. Ezek további vizsgálatot igénylő megfigyelések, nem bizonyított szolgáltatáskimaradások.",
  "Nem hoztam létre fiókot, nem küldtem levelet vagy megkeresést, nem adtam fel hirdetést és nem módosítottam valódi fiókadatot. Az e-mailes azonosítás, tényleges belépés, mentés, moderátori jóváhagyás és publikálás teljes menete nincs igazolva.",
  "Nem történt tényleges munkafeladás/jelentkezés, rendelés, gépbérlés, SOS-riasztás vagy biztosítási beküldés. A nyilvános oldal vagy API betöltése nem bizonyítja e folyamatok sikeres végigvitelét.",
  "Google Search Console, valódi indexelési állapot, terepi Core Web Vitals, INP és tényleges kézbesítési adatok nélkül nem adok kitalált sebesség- vagy indexelési pontszámot.",
  "Ez nyilvános éles webes és részleges felhasználóiút-audit, nem adatbázis-integritási vizsgálat, teljes jogosultsági audit vagy terheléses próba.",
];
const decisions = [
  "A főoldal és a szűretlen szakemberkereső azonos alapcímet és leírást ad. Ez a korábban kért alapértelmezett szövegből következik; két önálló kanonikus oldal azonos metaadata SEO-szempontból megfontolandó, de a jóváhagyott szöveget nem írtam át.",
  "A „Novemberben kezdünk” indulási üzenet pontosítása tartalmi döntés. Konkrét indulási napot nem találtam ki.",
  "Az admin belépőlapján a mintában nem volt noindex meta vagy X-Robots-Tag. Nem szerepelt magánfiókadat a válaszban; ebből nem állítok fiókadat-szivárgást.",
];
const rows = audit.results.map(row => `<tr><td>${link(row.path)}</td><td>${e(row.kind)}</td><td>${e(row.initialStatus ?? row.error)}</td><td>${e(row.status)}</td><td>${e(row.title || (row.json ? JSON.stringify(row.json) : ""))}</td></tr>`).join("");
const screenshot = fs.readFileSync(dir + "/live-category.png").toString("base64");
const html = `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – Loopia-éles audit</title><style>
body{font:16px/1.6 system-ui,sans-serif;color:#17243d;background:#f1f4f8;margin:0}main{max-width:1120px;margin:auto;padding:36px 24px;background:white}h1,h2,h3{line-height:1.2;color:#102340}h1{font-size:34px}h2{margin-top:36px;border-top:2px solid #e6eaf0;padding-top:24px}a{color:#175394;overflow-wrap:anywhere}li{margin:10px 0}.note{background:#fff3e5;border-left:5px solid #fb7810;padding:18px}.stats{display:flex;gap:14px;flex-wrap:wrap}.stat{background:#edf2f8;padding:15px 20px;min-width:155px}.stat strong{display:block;font-size:27px}article{border:1px solid #dce2ea;margin:18px 0;padding:20px}table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:9px;border:1px solid #dce2ea;text-align:left;vertical-align:top}details{margin-top:22px}img{max-width:100%;height:auto}.muted{color:#526078}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}@media print{body{background:white}main{padding:0}details{display:block}article{break-inside:avoid}}
</style></head><body><main>
<p class="muted">Kizárólag szakmester.hu · Loopia-éles környezet · ${e(date)}</p><h1>Weboldal- és működési audit</h1>
<div class="note"><strong>Az összes funkció hibamentes működése még nem igazolt.</strong> A teljes XML-lista és a nyilvános technikai felületek ellenőrzése elkészült; a felhasználói utak tesztelése részleges. A korlátokat és az igazolt hibákat külön jelölöm. Az audit során nem módosítottam az éles oldalt, adatbázist, CSS-t vagy valódi fiókadatot.</div>
<div class="stats"><p class="stat"><strong>${audit.sitemapCount}</strong>sitemap-bejegyzés</p><p class="stat"><strong>${audit.checked}</strong>URL/API-próba</p><p class="stat"><strong>${audit.assetCount}</strong>CSS/JS-cím ellenőrzése</p><p class="stat"><strong>2</strong>igazolt technikai hibacsoport</p></div>
<h2>1. Igazolt hibák és pontos javítási irány</h2>${details.map((item, index) => `<article><p><strong>${e(item.level)}</strong></p><h3>${index + 1}. ${e(item.title)}</h3>${list(item.urls.map(link))}<p><strong>Bizonyíték:</strong> ${e(item.proof)}</p><p><strong>Hatás:</strong> ${e(item.impact)}</p><p><strong>Javítás:</strong> ${e(item.repair)}</p><p><strong>Utóellenőrzés:</strong> ${e(item.verify)}</p></article>`).join("")}
<h2>2. Működőnek talált részek</h2>${list(working.map(e))}
<h2>3. Ami még nincs végigellenőrizve</h2>${list(limits.map(e))}
<h2>4. Külön döntést igénylő megállapítások</h2>${list(decisions.map(e))}
<h2>5. Bizonyítékok és módszer</h2><p>HTTP GET, erőforrás HEAD, HTML-metaadatok és JSON-szintaxis vizsgálata; korlátozott asztali és 390 × 844-es mobilos böngészőpróba. A 483-as nyers mintában két korábbi, nem hivatkozott tippelt útvonal 404-e és két helytelen API-paraméterezés miatti hibaválasz is szerepel. Ezeket nem számoltam működési hibának. A helyes ország- és szülőkategória-paraméterrel mindkét API 200-as választ adott.</p>
<p>Az erőforráslistában a két tippelt 404-es oldal relatív szkriptjei sem szolgálnak érvényes élőoldal-hibabizonyítékként. Az öt szakmacsoport alatti hibás analitikai URL és a közös szülőcím JavaScript helyetti HTML-válasza külön igazolt.</p>
<details><summary>Átirányítási láncok, helyes API-próbák és célzott mobilminta</summary><pre>${e(JSON.stringify({redirects:redirects,contracts,mobile},null,2))}</pre></details>
<details><summary>Igazoltan hibás szakmaleírási szkriptcímek</summary>${list(genuineBadAssets.map(row=>`${link(row.path)} — HTTP ${row.status}`))}</details>
<h3>Éles szakmaleírás képernyőképe</h3><img src="data:image/png;base64,${screenshot}" alt="Az Asztalos szakmaleírás éles oldala az ellenőrzés során">
<details><summary>A 483 URL/API-próba részletes táblázata</summary><p>A köztes 301/302 önmagában nem oldalhiba; a három releváns lánc végeredménye a fenti bizonyítékban található.</p><table><thead><tr><th>Cím</th><th>Típus</th><th>Kezdeti státusz</th><th>Mért státusz</th><th>Cím/adatstruktúra</th></tr></thead><tbody>${rows}</tbody></table></details>
<p class="muted">Nem történt újratervezés, kategóriamódosítás, éles feltöltés vagy adatbázis-/CSS-változtatás. A javítások ebben a jelentésben javaslatok, nem végrehajtott módosítások.</p>
</main></body></html>`;
fs.writeFileSync(dir + "/szakmester-loopia-eles-audit.html", html);
const csv = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
fs.writeFileSync(dir + "/szakmester-url-ellenorzes.csv", "\uFEFF" + ["URL;Típus;Kezdeti státusz;Mért státusz;Cím;Kanonikus URL", ...audit.results.map(row => [row.path,row.kind,row.initialStatus ?? row.error,row.status,row.title,row.canonical?.join(" | ")].map(csv).join(";"))].join("\r\n"));
console.log(JSON.stringify({report:dir+"/szakmester-loopia-eles-audit.html",bytes:Buffer.byteLength(html),browserVerdict:browser.verdict,rows:audit.results.length}));
