"use strict";
const fs=require("node:fs/promises");
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
(async()=>{
 const text=await fs.readFile("docs/szakmester-javitas-26-pont.md","utf8");
 const items=text.split("\n").filter(x=>/^\d+\. /.test(x));
 if(items.length!==26)throw Error("Expected all 26 points");
 const image=await fs.readFile("generated-artifacts/hu-audit-fixes/mobile-category-fixed.jpg");
 const body=items.map(line=>"<li>"+escape(line.replace(/^\d+\. /,"")).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")+"</li>").join("\n");
 const html=`<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – 26 pontos javítási állapot</title><style>
 body{font:16px/1.65 system-ui,sans-serif;margin:0;background:#f1f4f8;color:#17263f}main{max-width:1000px;margin:auto;background:white;padding:32px}h1,h2{color:#102345}h1{line-height:1.2}header{border-bottom:4px solid #f97316;padding-bottom:20px}li{padding:12px 8px;border-bottom:1px solid #e1e7ef}strong{display:block;margin-bottom:4px}img{max-width:390px;width:100%;border:1px solid #dce2ec}figure{margin:30px 0}figcaption,footer{font-size:13px;color:#52617a}aside{background:#fff4e7;padding:16px;border-left:4px solid #f97316}footer{margin-top:30px;border-top:1px solid #dce2ec;padding-top:14px}@media(max-width:600px){main{padding:22px 16px}}@media print{body{background:white;font-size:11px}main{padding:0}li,figure{break-inside:avoid}}
 </style><main><header><h1>Szakmester.hu<br>26 pontos javítási nyilvántartás</h1><p>2026. október 17. · Első javítási kör · Csak a magyar éles oldal</p><p><b>9 javított és élesen ellenőrzött pont · 3 részleges · 14 még nyitott</b></p></header>
 <p>A meglévő képes felületet megőriztük. Nem történt újratervezés, testvéroldali feltöltés, védett adminadat-felülírás vagy fiktív profil/kategória létrehozása.</p>
 <aside>A teljes oldal még nincs késznek nyilvánítva. A központi SQL-kapcsolat, a hiányzó hivatalos adatok és a még nem ellenőrzött teljes fiókos folyamatok továbbra is külön munkát igényelnek.</aside>
 <h2>A 26 pont állapota</h2><ol>${body}</ol>
 <h2>Ellenőrzési bizonyítékok</h2><ul><li>A keresőben 24→48 képes hirdetés betöltése működött.</li><li>A mobilos Belépés-kattintás a használható e-mail/jelszó űrlapra vezetett; nem teszteltünk tényleges fiókazonosítást.</li><li>A kategóriaoldal mind a nyolc képcsempéje a 390 px-es képernyőn belül maradt; egyik címke sem futott túl.</li><li>A piac, SOS és mesteri munkatér vizsgált vendégnézetében megszűntek a javított saját 404-es programhibák és az observer-kivételek.</li><li>A kapcsolati űrlap egy technikai üzenetét az éles levelezőszerver átvette. Ez nem címzetti postaláda-visszaigazolás.</li><li>Kapcsolat: hibás adat 422, idegen eredet 403; szimulált küldési hibánál a beírt szöveg megmaradt.</li><li>A módosított PHP/JavaScript szintaxisellenőrzése és a TypeScript-ellenőrzés sikeres.</li></ul>
 <figure><img alt="A javított mobilfejléc és nyolc képes szakmakártya" src="data:image/jpeg;base64,${image.toString("base64")}"><figcaption>Éles szakmester.hu: a mobilos fiókelérések és a meglévő 4×2-es képrács javítás után.</figcaption></figure>
 <footer>Önálló állapotkép; megnyitásakor nem küld adatot és nem kapcsolódik az éles oldalhoz. A részleges és nyitott pontok nem tekinthetők befejezett munkának.</footer></main></html>`;
 const out="generated-artifacts/hu-audit-fixes/javitasi-allapot-26-pont.html";
 await fs.writeFile(out,html);console.log(out,Buffer.byteLength(html),"bytes");
})();
