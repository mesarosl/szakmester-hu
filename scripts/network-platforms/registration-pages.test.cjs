"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const registry={exports:{}};
vm.runInNewContext(fs.readFileSync(__dirname+"/registration-context.js","utf8"),{module:registry,URLSearchParams,globalThis:{}});
const {resolve,families,roles}=registry.exports;
let routes=0;
for(const [family,def] of Object.entries(families)) {
  const base=new URL(`https://www.${def.host}/`);
  for(const [market,prefix,locale] of def.markets) {
    const definition=roles[locale]||roles.south;
    for(const [i,role] of ["master","worker","customer"].entries()) {
      for(const path of [prefix+"/"+definition[0]+"/"+definition[i+1]+"/", "/#"+prefix+"/"+definition[0]+"/"+definition[i+1]]) {
        const ctx=resolve(new URL(path,base),base);
        assert(ctx);assert.equal(ctx.market,market);assert.equal(ctx.role,role);assert.equal(ctx.locale,locale);
        assert.equal(ctx.backendAvailable,false);routes++;
      }
      const preview=new URL("https://preview.replit.dev/"+family+"/#"+prefix+"/"+definition[0]+"/"+definition[i+1]);
      assert.equal(resolve(preview,new URL(`https://preview.replit.dev/${family}/`)).market,market);
    }
    assert.equal(resolve(new URL(prefix+"/fiok",base),base),null);
  }
}
assert.equal(resolve(new URL("https://www.mastrolavoro.it/registrazione"),new URL("https://www.mastrolavoro.it/")),null);
assert.equal(resolve(new URL("https://www.mojmajstor.eu/?script=cyr#/srbija/registracija/majstor"),new URL("https://www.mojmajstor.eu/")).locale,"sr-Cyrl");
assert.equal(resolve(new URL("https://www.mojmajstor.eu/#/slovenija/registracija/majstor"),new URL("https://www.mojmajstor.eu/")).locale,"sl");
const copyContext={window:{}};
vm.runInNewContext(fs.readFileSync(__dirname+"/registration-copy.js","utf8"),copyContext);
vm.runInNewContext(fs.readFileSync(__dirname+"/registration-gate-copy.js","utf8"),copyContext);
const keys=Object.keys(copyContext.window.CountryRegistrationCopy.hu);
for(const locale of ["hu","de","nl","ro","pl","hr","sl","bs","sr","sr-Cyrl","mk"]) {
  for(const key of keys)assert.equal(typeof copyContext.window.CountryRegistrationCopy[locale][key],"string",`${locale}:${key}`);
  for(const key of ["title","intro","label","submit","error","unavailable","close"])assert(copyContext.window.CountryRegistrationGateCopy[locale][key]);
}
const widget=fs.readFileSync(__dirname+"/registration-page.js","utf8");
assert(!/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB)\b/.test(widget));
assert(widget.includes("action.disabled = true"));
assert(!/innerHTML\s*=/.test(widget));
const {parseHTML}=require("linkedom");
let previews=0;
for(const locale of Object.keys(copyContext.window.CountryRegistrationCopy))for(const role of ["master","worker","customer"]) {
  const {document,window:dom}=parseHTML("<html><body><main><section id=target></section></main></body></html>");
  const window={CountryRegistrationCopy:copyContext.window.CountryRegistrationCopy,location:{href:"https://example.invalid/"}};
  vm.runInNewContext(widget,{window,document,Element:dom.Element,URL});
  const target=document.querySelector("#target");
  window.CountryRegistrationPage.mount(target,{locale,role,backendAvailable:true,pageTitleExisting:true});
  assert(target.querySelector(".crp-shell > h2"));
  const email=target.querySelector("input[type=email]"),toggle=target.querySelector("[data-testid=button-open-registration-preview]");
  Object.defineProperty(email,"validity",{get:()=>({valid:email.value.includes("@")})});
  assert(toggle.disabled);
  email.value="not-email";email.dispatchEvent(new dom.Event("input"));assert(toggle.disabled);
  email.value="preview@example.invalid";email.dispatchEvent(new dom.Event("input"));assert(!toggle.disabled);
  toggle.dispatchEvent(new dom.Event("click"));assert(!target.querySelector(".crp-preview").hidden);
  assert(target.querySelector(".crp-preview button").disabled);
  const submit=new dom.Event("submit",{cancelable:true});
  target.querySelector("form").dispatchEvent(submit);assert(submit.defaultPrevented);
  email.value="";email.dispatchEvent(new dom.Event("input"));assert(target.querySelector(".crp-preview").hidden);
  window.CountryRegistrationPage.destroy(target);assert.equal(target.childNodes.length,0);
  previews++;
}
for(const family of Object.keys(families)) {
  const gate=fs.readFileSync(__dirname+`/../../artifacts/${family}/public/js/public-launch-v1.js`,"utf8");
  assert(gate.includes("navigation.origin === location.origin"));
  assert(gate.includes("event.preventDefault()"));
  assert(gate.includes("[data-registration-access-gate], [data-country-registration-page]"));
}
console.log(`PASS: ${routes} native/hash routes, ${previews} interactive previews, 12 isolated markets, 11 locales, disabled real sends, preview teardown and Italy exclusion.`);
