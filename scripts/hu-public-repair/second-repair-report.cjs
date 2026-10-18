"use strict";
const fs=require("node:fs/promises");
const {parseHTML}=require("../node_modules/linkedom");
const out="generated-artifacts/hu-second-repair";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
(async()=>{
 const before=JSON.parse(await fs.readFile(out+"/seo-before.json")),after=JSON.parse(await fs.readFile(out+"/seo-after.json"));
 const image=async name=>"data:image/jpeg;base64,"+(await fs.readFile(out+"/"+name)).toString("base64");
 const doc=await fs.readFile("docs/szakmester-javitasok-2026-10-18.md","utf8");
 const old=new Map(before.results.map(r=>[r.path,r]));
 const rows=after.results.map(r=>`<tr><td><a href="${esc(r.final)}">${esc(r.path)}</a></td><td>${r.status}</td><td>${esc(r.title)}</td><td>${esc(r.robots||"alapértelmezett")}</td></tr>`).join("");
 const sections=doc.split(/\n\n/).slice(1).filter(s=>!s.startsWith("|")).map(s=>{
  if(s.startsWith("## "))return "<h2>"+esc(s.slice(3))+"</h2>";
  return "<p>"+esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br>")+"</p>";
 }).join("");
 const html=`<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – javítások és SEO-utóellenőrzés</title>
 <style>*{box-sizing:border-box}body{margin:0;background:#f3f5f8;color:#172b45;font:16px/1.65 system-ui,sans-serif}main{max-width:1100px;margin:auto;background:white;padding:clamp(20px,5vw,64px)}h1{font-size:clamp(26px,4vw,40px);line-height:1.2}h2{margin-top:36px;font-size:23px}a{color:#1a537c}p{max-width:95ch}.notice{border-left:4px solid #e87920;padding:16px 20px;background:#fff4e8}.metrics{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:12px;text-align:left;border-bottom:1px solid #dce2e9;vertical-align:top}th{background:#edf2f8}.photos{display:flex;gap:24px;flex-wrap:wrap}figure{flex:1 1 280px;margin:0}img{width:100%;height:auto;border:1px solid #dce2e9}figcaption{font-size:13px;color:#5b6f84}details{margin:30px 0}.scroll{overflow:auto}details table{min-width:850px;font-size:13px}details td:first-child{min-width:280px;word-break:break-word}footer{border-top:1px solid #dce2e9;margin-top:40px;padding-top:20px;font-size:13px;color:#5b6f84}@media print{body{background:white}main{padding:16px}details{display:none}}</style></head><body><main>
 <p>SZAKMESTER.HU · 2026. OKTÓBER 18.</p><h1>Éles javítások és SEO-utóellenőrzés</h1>
 <p class="notice"><strong>A célzott hibák javítása megtörtént a Loopia-éles oldalon.</strong> Ez nem a teljes platform készre jelentése. A rendelési folyamat, a szünetelő Munkabörze és a hiányzó üzleti adatok külön, nyitott pontok.</p>
 <table class="metrics"><thead><tr><th>Ellenőrzés</th><th>Előtte</th><th>Utána</th></tr></thead><tbody>
 <tr><td>Vizsgált URL</td><td>${before.total}</td><td>${after.total}</td></tr>
 <tr><td>Főoldali címet ismétlő oldalak</td><td>241</td><td>1, maga a főoldal</td></tr>
 <tr><td>Nyilvános tartalomoldal hibás SEO-fejléccel</td><td>2</td><td>0</td></tr>
 <tr><td>Literal helyőrző az oldalcímben</td><td>2</td><td>0</td></tr>
 <tr><td>Statisztikai export kategóriaszáma</td><td>119</td><td>194</td></tr></tbody></table>
 ${sections}
 <h2>Éles böngészős bizonyítékok</h2><div class="photos"><figure><img src="${await image("market-after.jpg")}" alt="A működő piactér mobilnézetben"><figcaption>Mobilmenüből megnyitott piactér; 635 betöltött kategóriagomb, 390 px szélességnél nincs vízszintes túllógás.</figcaption></figure><figure><img src="${await image("not-found-after.jpg")}" alt="Látható nem található oldal"><figcaption>A nem létező cím a régi átirányítás után is egyértelmű hibát mutat, noindex beállítással.</figcaption></figure></div>
 <details><summary>A 258 ellenőrzött URL végső állapota</summary><p>A régi Munkabörze-cím szándékosan ugyanoda irányít. A két regisztrációs belépő noindex, nem nyilvános tartalmi SEO-céloldal. Az új 404-próba külön teszt, nem ennek a létező URL-készletnek a tagja.</p><div class="scroll"><table><thead><tr><th>Vizsgált cím</th><th>HTTP</th><th>Szervertől kapott végső cím</th><th>Robots</th></tr></thead><tbody>${rows}</tbody></table></div></details>
 <footer>Forrás: a www.szakmester.hu nyilvános HTTP-válaszai, éles mobilos böngészős ellenőrzések, PHP/DOM egységpróbák és ellenőrzött FTPS-kiadási jegyzékek. Valódi új e-mail, rendelés, fiók vagy SOS-riasztás nem készült. Csak a magyar oldal változott.</footer></main></body></html>`;
 if(Buffer.byteLength(html)>5242880)throw Error("Report too large");
 const {document}=parseHTML(html);if(document.querySelectorAll("table").length!==2||document.querySelectorAll("img").length!==2)throw Error("Report structure");
 await fs.writeFile(out+"/szakmester-javitasok-es-seo-2026-10-18.html",html);
 console.log("Report ready",Buffer.byteLength(html),"bytes");
})().catch(e=>{console.error(e.message);process.exitCode=1;});
