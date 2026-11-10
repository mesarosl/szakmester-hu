"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
(async()=>{
 const {document,window}=parseHTML(fs.readFileSync("artifacts/szakmester/public/registration-hu.php","utf8"));
 const location={href:"https://www.szakmester.hu/registration.php",hostname:"www.szakmester.hu",origin:"https://www.szakmester.hu",search:"",hash:"",pathname:"/registration.php"};
 window.location=location;window.history={replaceState(){}};
 const source=fs.readFileSync("artifacts/szakmester/public/js/common-registration-hu.js","utf8");
 const start=source.indexOf('  const accountTabNames ='),end=source.indexOf('  const initProfileEditor =',start);
 let pending;
 const sandbox=vm.createContext({document,window,URL,URLSearchParams,console,
  fetch:()=>new Promise(resolve=>{pending=resolve;})});
 vm.runInContext(`let account={id:"owner-a"},packageAccess=null,packageAccessEpoch=0,activitySelectedKind="master";
 const endpoint=new URL("/php/email-registration-api.php",window.location.href);
 const persistAccountState=()=>{};
 ${source.slice(start,end)}
 globalThis.test={initAccountTabs,activateAccountTab,loadPackageAccess,
 setAccess:(access)=>{packageAccess=access;renderPackageAccess();},
 setOwner:(id)=>{account={id};++packageAccessEpoch;packageAccess=null;renderPackageAccess();}};`,sandbox);
 const t=sandbox.test;t.initAccountTabs();t.setAccess(null);
 const disabled=name=>document.getElementById("tab-"+name).disabled;
 for(const name of ["b2b","shop","rental"])assert(disabled(name),"Closed before server response");
 t.activateAccountTab("b2b");
 assert.equal(document.getElementById("tab-profile").getAttribute("aria-selected"),"true","Direct tab request cannot bypass access");
 for(const [plan,b2b] of [["minimalista",false],["profi",true],["maximalista",true]]) {
  t.setAccess({activePlan:plan,rules:{b2b:b2b?3:0},services:{b2b,shop:true,rental:false},saleLimit:100,rentalLimit:0});
  assert.equal(disabled("b2b"),!b2b);assert(!disabled("shop"));assert(disabled("rental"));
  t.activateAccountTab("shop");assert.equal(document.getElementById("panel-shop").hidden,false);
  t.setAccess(null);assert.equal(document.getElementById("panel-shop").hidden,true,"Revocation closes current protected tab");
 }
 const request=t.loadPackageAccess();t.setOwner("owner-b");
 pending({ok:true,json:async()=>({ok:true,accountId:"owner-a",access:{activePlan:"maximalista",rules:{b2b:15},services:{b2b:true,shop:true,rental:true}}})});
 await request;assert(disabled("b2b")&&disabled("shop")&&disabled("rental"),"Late former owner response must not grant access");
 console.log("PASS account tabs: inactive states, direct tab guard, independent grants, revocation and late former-owner response.");

 const dom=parseHTML("<html><body></body></html>");
 dom.window.location=location;
 Object.defineProperty(dom.document,"currentScript",{value:{src:"https://www.szakmester.hu/js/master-onboarding-form-v1.js"}});
 vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8"),vm.createContext({
  window:dom.window,document:dom.document,location,HTMLElement:dom.window.HTMLElement,customElements:dom.window.customElements,URL,console,
  setTimeout,clearTimeout,requestAnimationFrame:()=>{},fetch:()=>{throw Error("No live requests");}
 }));
 const Component=dom.window.customElements.get("szakmester-registration-form"),form=new Component();
 form.state.ready=true;form.state.account={verified:true,email:"fixture@example.invalid"};form.state.step=3;
 form.loadCategories=async()=>{};form.loadSubcategories=async()=>{};
 form.state.draft.plan="minimalista";form.render();
 assert(form.querySelector('[data-country-select="AT"]').disabled,"Minimalista cannot add foreign countries");
 assert(form.querySelector('[data-model="listings.HU.socials.twitter"]').disabled,"Minimalista follows published platform choices");
 form.state.draft.plan="profi";
 const home=JSON.parse(JSON.stringify(form.state.draft.listings[0]));
 form.state.draft.listings=["HU","AT","DE","PL"].map(country=>({...JSON.parse(JSON.stringify(home)),country}));
 form.render();assert(form.querySelector('[data-country-select="RO"]').disabled,"Profi foreign country cap is visibly disabled");
 assert(!form.querySelector('[data-country-select="AT"]').disabled,"Existing selected country remains editable");
 form.state.draft.plan="maximalista";form.render();
 assert(!form.querySelector('[data-country-select="RO"]').disabled,"Maximalista can use remaining existing countries");
 console.log("PASS form controls: immediate package limits, existing country editability and exact Minimalista social choices.");
})().catch(error=>{console.error(error);process.exitCode=1});
