"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const root="artifacts/szakmester/public/";
function runtime(response){
 const listeners={},events=[],timers=[],window={},document={currentScript:{src:"https://preview.test/szakmester/js/platform-heart-v1.js"},hidden:false,addEventListener(k,fn){listeners[k]=fn;},querySelectorAll(){return [];}};
 window.setTimeout=fn=>timers.push(fn);window.setInterval=fn=>timers.push(fn);window.dispatchEvent=e=>events.push(e);
 const context=vm.createContext({window,document,URL,AbortSignal,CustomEvent:class {constructor(type,opts){this.type=type;this.detail=opts.detail;}},console:{error(){},warn(){}},fetch:async()=>response||{ok:false,status:503}});
 vm.runInContext(fs.readFileSync(root+"js/platform-heart-bindings-v1.js","utf8"),context);
 vm.runInContext(fs.readFileSync(root+"js/platform-heart-v1.js","utf8"),context);
 return {api:window.SzakmesterHeart,window,document,context,events};
}
test("module connections preserve the artifact prefix and never expose credentials",()=>{
 const {api}=runtime();
 assert.equal(api.endpoint("practice-tests","manifest"),"https://preview.test/szakmester/job-seeker-tests/manifest.json");
 assert.equal(api.admin("practice-tests"),"https://preview.test/szakmester/admin/?tab=workers");
 assert.equal(api.route("job-seekers"),"https://preview.test/szakmester/munkat-keresok");
 assert.throws(()=>api.endpoint("missing","x"));assert.throws(()=>api.t("missing"));
 assert(Object.isFrozen(api));assert(Object.isFrozen(api.registry.modules));
});
test("unavailable checker reports an error without rewriting or stopping the page",async()=>{
 const {api,document,events}=runtime();const original=Object.keys(document).join();
 const result=await api.check();assert.equal(result.state,"check-error");assert.equal(Object.keys(document).join(),original);
 assert.equal(events.at(-1).type,"szakmester:heart-status");
});
test("approved status is consumed and duplicate core initialization is harmless",async()=>{
 const {api,context,window}=runtime({ok:true,json:async()=>({schemaVersion:1,mode:"owner-approval",state:"healthy",checkedAt:"now",approvedVersion:"x",protectedFiles:12})});
 assert.equal((await api.check()).state,"healthy");
 vm.runInContext(fs.readFileSync(root+"js/platform-heart-v1.js","utf8"),context);
 assert.equal(window.SzakmesterHeart,api);assert.equal(api.getStatus().protectedFiles,12);
});
