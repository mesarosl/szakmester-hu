"use strict";
// Exercise actual click handling, payload and reload, without touching real accounts.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const {document,window}=parseHTML("<html><body></body></html>");
const location={href:"https://www.szakmester.hu/",origin:"https://www.szakmester.hu",hostname:"www.szakmester.hu",pathname:"/",hash:"",search:""};
window.location=location;
Object.defineProperty(document,"currentScript",{value:{src:location.origin+"/js/master-onboarding-form-v1.js"}});
vm.runInContext(fs.readFileSync("artifacts/szakmester/public/js/master-onboarding-form-v1.js","utf8"),vm.createContext({
 window,document,location,HTMLElement:window.HTMLElement,customElements:window.customElements,URL,console,setTimeout,clearTimeout,requestAnimationFrame:()=>{},fetch:()=>{throw Error("No live network allowed");}
}));
const Component=window.customElements.get("szakmester-registration-form");
function form(){
 const element=new Component();
 element.state.ready=true;element.state.step=2;element.state.account={verified:true,email:"plan@example.invalid"};
 element.state.campaign={giftAvailable:true};element.state.draft.plan="profi";
 element.loadCategories=async()=>{};element.loadSubcategories=async()=>{};
 return element;
}
(async()=>{
 const el=form();let stored=JSON.parse(JSON.stringify(el.buildDraftPayload())),writes=0;
 el.state.step=1;el.render();
 const openPlan=el.querySelector('.sm-owner-actions [data-action="edit-step"][data-step="2"]');
 assert(openPlan,"Saved account must expose package choice without refilling unrelated fields");
 await el.handleClick({target:openPlan});assert.equal(el.state.step,2);
 console.log("PASS saved account opens package choice directly");
 el.postJson=async(action,body)=>{assert.equal(action,"draft");writes++;stored=JSON.parse(JSON.stringify(body.draft));return {draft:stored};};
 for(const tier of ["minimalista","maximalista","profi"]){
  el.render();
  await el.handleClick({target:el.querySelector('[data-plan="'+tier+'"] .sm-choice-title')});
  assert.equal(stored.plan,tier);assert.equal(el.state.busy,false);assert.equal(el.state.planChoiceDirty,false);
  assert(el.state.statusMessage.includes("elmentettük"));
  const reopened=form();reopened.request=async()=>({account:reopened.state.account,draft:stored,campaign:{giftAvailable:true}});
  await reopened.loadStatus();assert.equal(reopened.state.draft.plan,tier,"Gift campaign must not override a saved choice");
 }
 assert.equal(writes,3);console.log("PASS all three plans persist through real click handler and status reload");
 const original=JSON.stringify(stored);el.state.preview=true;
 await el.choosePlan("maximalista");assert.equal(JSON.stringify(stored),original);
 el.state.preview=false;
 console.log("PASS preview never writes a stored plan");
 el.state.draft.plan="profi";let failed=true;
 el.postJson=async(action,body)=>{if(failed)throw Error("Synthetic connection failure");stored=JSON.parse(JSON.stringify(body.draft));return {draft:stored};};
 await el.choosePlan("maximalista");
 assert.equal(el.state.planChoiceDirty,true);assert(el.state.error.includes("nem sikerült"));assert.equal(el.state.busy,false);
 failed=false;await el.choosePlan("maximalista");
 assert.equal(stored.plan,"maximalista");assert.equal(el.state.planChoiceDirty,false);
 console.log("PASS failed save is visible and the same selected card can retry");
 el.state.draft.listings[0].categorySlugs=["one","two","three","four"];el.state.draft.plan="profi";
 const categories=JSON.stringify(el.state.draft.listings);let conflictWrites=0;
 el.postJson=async(action,body)=>{conflictWrites++;stored=JSON.parse(JSON.stringify(body.draft));return {draft:stored};};
 await el.choosePlan("minimalista");assert.equal(el.state.showPlanConflict,true);assert.equal(conflictWrites,0);
 await el.resolvePlanConflict(false);assert.equal(JSON.stringify(el.state.draft.listings),categories);assert.equal(el.state.draft.plan,"profi");assert.equal(conflictWrites,0);
 await el.choosePlan("minimalista");await el.resolvePlanConflict(true);
 assert.equal(stored.plan,"minimalista");assert.equal(stored.listings[0].categorySlugs.length,3);assert.equal(conflictWrites,1);
 console.log("PASS downgrade cancellation preserves data; only confirmed downgrade is saved");
 el.state.draft.plan="minimalista";let finish;const wait=new Promise(resolve=>{finish=resolve;});
 el.postJson=async(action,body)=>{await wait;return {draft:body.draft};};
 const saving=el.choosePlan("maximalista");assert.equal(el.state.busy,true);
 assert([...el.querySelectorAll("[data-plan]")].every(button=>button.disabled));
 await el.choosePlan("profi");assert.equal(el.state.draft.plan,"maximalista");
 finish();await saving;assert.equal(el.state.busy,false);
 console.log("PASS in-flight save blocks conflicting package clicks");
})().catch(error=>{console.error(error);process.exitCode=1;});
