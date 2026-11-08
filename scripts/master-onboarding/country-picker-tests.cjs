"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
const {document,window}=parseHTML("<html><head></head><body></body></html>");
const location={href:"https://www.szakmester.hu/",pathname:"/",origin:"https://www.szakmester.hu",hostname:"www.szakmester.hu",hash:"",search:""};
window.location=location;
Object.defineProperty(document,"currentScript",{value:{src:location.origin+"/js/master-onboarding-form-v1.js"}});
const ctx=vm.createContext({window,document,location,HTMLElement:window.HTMLElement,customElements:window.customElements,
 URL,console,setTimeout,clearTimeout,requestAnimationFrame:()=>{},fetch:()=>{throw Error("Network forbidden");}});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8"),ctx);
const Component=window.customElements.get("szakmester-registration-form"),element=new Component();
element.state.preview=true;element.state.ready=true;element.state.account={verified:true};
element.render=()=>{};
function options(){element.innerHTML=element.renderListings();return element.querySelector("#sm-add-country");}
(async()=>{
 for(const tier of ["minimalista","profi","maximalista"]){
  element.state.draft.plan=tier;
  const select=options();
  assert(select.querySelector('option[value="HU"]'),tier+": Hungary visible");
  assert(select.querySelector('option[value="AT"]'),tier+": Austria visible");
  assert.equal(select.querySelector('option[value="AT"]').hasAttribute("disabled"),tier==="minimalista");
  assert.equal(element.querySelectorAll("[data-country-select]").length,13);
 }
 element.state.draft.plan="profi";
 await element.selectCountry("AT",true);
 const austria=element.state.draft.listings.find(x=>x.country==="AT");
 austria.displayName="Megőrzendő osztrák cégnév";
 assert(options().querySelector('option[value="AT"]').textContent.includes("hozzáadva"));
 await element.selectCountry("DE",true);await element.selectCountry("PL",true);
 const before=JSON.stringify(element.state.draft.listings);
 await element.selectCountry("AT",true);
 assert.equal(element.state.activeCountry,"AT");
 assert.equal(element.state.error,"");
 assert.equal(JSON.stringify(element.state.draft.listings),before,"Opening existing country never changes data");
 await element.selectCountry("HU",true);assert.equal(element.state.activeCountry,"HU");
 assert.equal(JSON.stringify(element.state.draft.listings),before,"Hungary can be reopened without duplication");
 await element.selectCountry("RO",true);
 assert(element.state.error.includes("legfeljebb 3"));
 assert.equal(JSON.stringify(element.state.draft.listings),before,"Country limit still enforced");
 console.log("PASS HU/AT visible in all packages; existing AT/HU reopen at full quota; data and package limits preserved.");
})().catch(error=>{console.error(error);process.exitCode=1;});
