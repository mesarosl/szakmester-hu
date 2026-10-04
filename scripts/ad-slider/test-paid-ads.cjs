const {parseHTML} = require("../node_modules/linkedom");
const vm = require("node:vm"), fs = require("node:fs"), assert = require("node:assert/strict");
const source = fs.readFileSync(__dirname + "/paid-ads.js", "utf8");
function fixture(body, lang = "hu") {
  const {window,document} = parseHTML(`<html lang="${lang}"><body>${body}</body></html>`);
  vm.runInNewContext(source, {window,document,Event:window.Event,location:{pathname:"/"},
    MutationObserver:class {observe() {}},setTimeout:fn=>fn()});
  return {window,document};
}
const hu = fixture('<section aria-label="Szakmester csomagok"><h2>Csomagok</h2></section>');
assert.equal(hu.document.querySelectorAll("[data-paid-advertiser]").length,3);
assert.equal(hu.document.querySelector(".paid-advertisements__title").textContent,"Reklám felület");
assert.equal(new Set(Array.from(hu.document.querySelectorAll(".paid-advertisements__photo")).map(i=>i.getAttribute("src"))).size,3,"Three different new portrait files");
assert.equal(hu.document.querySelectorAll(".paid-advertisements__frame").length,10);
for(const name of ["Hollandiában","Szlovénia","Horvátország","Bosznia-Hercegovina","Szerbia","Montenegró","Észak-Macedónia","Románia"])assert(hu.document.body.textContent.includes(name),name);
const rows = [1,2,3].map(id => ({title:"Tesztcég "+id,linkUrl:"https://example.com/"+id}));
const group = hu.window.NetworkPaidAds.build(rows, record => {
  const aside = hu.document.createElement("aside"); aside.dataset.bannerStudioLive = "true";
  const link = hu.document.createElement("a"); link.href = record.linkUrl; link.textContent = record.title; aside.append(link);
  return aside;
});
assert.equal(group.querySelectorAll("[data-paid-advertiser]").length,3);
assert.equal(group.querySelectorAll("a").length,3);
assert.equal(group.querySelectorAll("[data-banner-studio-live]").length,0,"Nested cards are not treated as additional slots");
assert.deepEqual(Array.from(group.querySelectorAll("a")).map(link=>link.getAttribute("href")),rows.map(row=>row.linkUrl));
const one = hu.window.NetworkPaidAds.build(rows.slice(0,1), record => {const a=hu.document.createElement("a");a.textContent=record.title;return a;});
assert.equal(one.querySelectorAll("[data-launch-promo]").length,2,"Owner-approved launch promos fill remaining positions");
assert.deepEqual(Array.from(hu.document.querySelectorAll("[data-launch-promo]")).map(n=>n.getAttribute("href")),
  ["https://www.werkbijons.eu","https://www.mojmajstor.eu","https://www.masterbun.ro"]);
const legacy=hu.window.NetworkPaidAds.build([{slot:"bottom",name:"Szakmester.hu – Kapcsolat",title:"Kérdése van? Keressen minket"}],()=>{throw Error("Legacy default must yield approved promos");});
assert.equal(legacy.querySelectorAll("[data-launch-promo]").length,3);
const paid=hu.window.NetworkPaidAds.build([{slot:"studio",studioPosition:3,name:"Masterbun.ro – Contact",title:"Contact"}],r=>{const a=hu.document.createElement("a");a.textContent=r.title;return a;});
assert.equal(paid.querySelectorAll("[data-launch-promo]").length,2,"Genuine saved studio records still take precedence");
const de=fixture('<aside class="country-ad-slot country-ad-slot--footer"><span>Anzeige</span></aside>',"de");
assert.equal(de.document.querySelectorAll("[data-paid-advertiser]").length,3);
assert.equal(de.document.querySelector("h2").textContent,"Werbefläche");
assert.equal(fixture("<h1>În curând</h1>","ro").document.querySelectorAll("[data-paid-advertisements]").length,0);
for(const lang of ["hu","de","nl","ro","pl","it","sl","hr","bs","sr-Latn","sr-Cyrl","mk","mk-Latn"]){
 const f=fixture('<aside class="country-ad-slot--footer"></aside>',lang);
 assert.equal(f.document.querySelectorAll("[data-launch-promo]").length,3);
 assert.equal(f.document.querySelectorAll(".paid-advertisements__frame").length,10);
 assert(f.document.querySelector(".paid-advertisements__frames").textContent.length>20);
}
const css=fs.readFileSync(__dirname+"/paid-ads-motion.css","utf8");
assert(css.includes("@keyframes paid-ads-photo-zoom")&&css.includes("prefers-reduced-motion"));
assert(css.includes('font-family: "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'));
assert(css.includes('font-family: "Inter", sans-serif')&&!css.includes("900;950"));
assert(/\.paid-advertisements::before\s*\{[^}]*content:\s*none\s*!important/.test(css),"Legacy numbered subtitle suppressed");
assert(css.includes("margin-block: .75rem !important"),"Compact placement margins override old studio spacing");
const geometry=fs.readFileSync(__dirname+"/advertising-geometry.css","utf8");
for(const selector of [".banner-region",".banner-card",".managed-banner-slot",".managed-banner",".country-ad-slot",".paid-advertisements",".sza-trial-slot"])assert(geometry.includes(selector),"Square outer and inner advertising surface: "+selector);
assert(geometry.includes("border-radius: 0 !important")&&geometry.includes("*::before")&&geometry.includes("*::after"),"Square corners cover descendants and decorative pseudo-elements, not only the paid photos");
const ro=fixture('<aside class="country-ad-slot--footer"></aside>',"ro");
assert(ro.document.querySelector('[data-launch-promo="0"]').textContent.includes("Țările de Jos"),"Werk must remain Dutch, even in Romanian copy");
console.log("Passed: handwriting heading, real-brand typography, 3 unique photos, 8 named markets, rotating localized frames, stored ads preserved, prelaunch guard.");