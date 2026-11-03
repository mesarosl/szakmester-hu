"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),{parseHTML}=require("../node_modules/linkedom");
const {patchScript,patchCss,patchEntry}=require("./publish-header-layout.cjs");
const css=fs.readFileSync("artifacts/szakmester/public/css/brand-compat-v1.css","utf8");
const selector=css.match(/^(header:not[^{]+)\s*\{/m)[1].trim();
const {document}=parseHTML('<html><body><div id="root"><div><header id="site"><nav>Menü</nav></header><main><header id="tips">Tippek</header><article><header id="article">Cikk</header></article></main></div></div><dialog><header id="dialog">Részletek</header></dialog></body></html>');
assert(document.getElementById("site").matches(selector));
for(const id of ["tips","article","dialog"])assert(!document.getElementById(id).matches(selector),id);
const entry='<style>#root header{min-height:107px}@media(max-width:1023px){#root header{min-height:208px}}</style><link href="/css/brand-compat-v1.css?v=old">';
const patched=patchEntry(entry);
assert(!patched.includes("#root header{"));assert(patched.includes("#root > div > header,#root > header"));
assert(patched.includes("min-height:107px")&&patched.includes("min-height:208px"));
assert(patchCss("header { background-color: var(--brand-blue-deep) !important; }").includes(selector));
const old=`    if (jobRoute && !document.querySelector("[data-hu-live-job-entry]")) {
      const main = document.querySelector("main");
      if (main) {
        main.prepend(p);
      }
    }
    if (jobRoute) for (const button of document.querySelectorAll("main button")) {
      button.disabled=false;
    }`;
const after=patchScript(old);
assert(!after.includes("main.prepend"));
assert(after.includes("button.disabled=false"),"Existing work-posting controls preserved");
const script=fs.readFileSync("artifacts/szakmester/public/js/hu-function-repairs-v2.js","utf8");
assert(!script.includes("data-hu-live-job-entry")&&!script.includes("Munka feladása – beküldés"));
assert(script.includes('new URL("munka-feladas.php",base)'));
console.log("Header layout: scope, reserved space, removed unsolicited line, preserved actions passed.");
