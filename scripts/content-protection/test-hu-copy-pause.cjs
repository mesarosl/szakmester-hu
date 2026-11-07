"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync("artifacts/szakmester/index.html","utf8");
const sources=[
 fs.readFileSync("artifacts/szakmester/public/php/content-protection/content-protection.js","utf8"),
 html.match(/<script data-content-protection="true" data-enabled="true">([\s\S]*?)<\/script>/)[1],
];
function check(source,paused){
 const events=new Map(),navigation=new Map(),classes=new Set();
 class Element{constructor(image=false){this.image=image;}closest(s){return s.includes("img")&&this.image?this:null;}}
 const emitter=map=>({addEventListener:(n,f)=>map.set(n,f),removeEventListener:n=>map.delete(n)});
 const document={...emitter(events),currentScript:{dataset:{enabled:"true"}},body:{hasAttribute:()=>false},documentElement:{classList:{toggle:(n,on)=>on?classes.add(n):classes.delete(n)}}};
 const window={...emitter(navigation),location:{pathname:"/szakmester/",hash:""}};
 vm.runInNewContext(source,{document,window,Element,MutationObserver:class{observe(){}disconnect(){}}});
 const event=(name,extra={})=>{const e={type:name,target:new Element(),key:"",composedPath(){return[this.target];},preventDefault(){this.blocked=true;},blocked:false,...extra};events.get(name)?.(e);return e.blocked;};
 assert.equal(classes.has("site-content-protected"),!paused);
 for(const type of ["copy","cut","selectstart"])assert.equal(event(type),!paused,type);
 for(const key of ["c","C","x"])for(const mod of ["ctrlKey","metaKey"])assert.equal(event("keydown",{key,[mod]:true}),!paused);
 assert.equal(event("contextmenu"),false);
 assert.equal(event("contextmenu",{target:new Element(true)}),true,"Image protection unchanged");
 assert.equal(event("keydown",{key:"F12"}),true);
 assert.equal(event("keydown",{key:"u",ctrlKey:true}),true);
 window.location.hash="#/allasborze-allashirdetesek-allas-kereses";navigation.get("hashchange")();
 assert.equal(classes.has("site-content-protected"),!paused);
 window.SiteContentProtection.deactivate();assert.equal(events.size,0);assert.equal(classes.size,0);
}
for(const source of sources){check(source,true);check(source.replace("var textCopyPaused = true;","var textCopyPaused = false;"),false);}
console.log("PASS: HU preview/production text copying enabled; navigation, reversible pause, image and other protections preserved.");
