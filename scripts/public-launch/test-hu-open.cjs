"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom");
const gate="artifacts/szakmester/public/php/registration-access-gate.php";
for(const host of ["szakmester.hu","www.szakmester.hu","masterbun.ro"]){
 for(const [script,action] of [["worker-account.php","register"],["worker-account.php","verify"],["master-onboarding.php","start"],["master-onboarding.php","complete"],["registration-access.php",""]]){
  const php=`$_SERVER['HTTP_HOST']='${host}';$_SERVER['SCRIPT_FILENAME']='${script}';$_GET['action']='${action}';require '${gate}';echo 'REACHED_HANDLER';`;
  const result=spawnSync("php",["-r",php],{encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);
  assert.equal(result.stdout.includes("REACHED_HANDLER"),host!=="masterbun.ro",host+":"+action);
  assert.equal(result.stdout.includes("REGISTRATION_CODE_INVALID"),host==="masterbun.ro");
 }
}
const full=fs.readFileSync("artifacts/szakmester/public/js/public-launch-v1.js","utf8");
const source=full.slice(full.indexOf("/* Published build injects"));
for(const [host,base,open] of [["www.szakmester.hu","/",true],["preview.test","/szakmester/",true],["www.masterbun.ro","/",false]]){
 const {window,document}=parseHTML('<html lang="hu"><head></head><body><main><p id="stale-notice">A regisztráció átmenetileg .</p><form id="original-form"><input name="name" required><button type="submit">Regisztráció</button></form><a href="/regisztracio/mester" id="original-link">Regisztráció</a></main></body></html>');
 const script=document.createElement("script");script.src="https://"+host+base+"js/public-launch-v1.js?v=test";
 Object.defineProperty(document,"currentScript",{value:script});
 Object.defineProperty(document,"baseURI",{value:"https://"+host+base});
 const queue=[];
 vm.runInNewContext(source,{window,document,location:{hostname:host,pathname:base+"regisztracio/mester",hash:""},URL,
  Element:window.Element,NodeFilter:{SHOW_TEXT:4,FILTER_REJECT:2,FILTER_ACCEPT:1},requestAnimationFrame:fn=>queue.push(fn),
  MutationObserver:class{observe(){}},setTimeout,clearTimeout,AbortController});
 document.dispatchEvent(new window.Event("DOMContentLoaded"));
 while(queue.length)queue.shift()();
 const link=document.getElementById("original-link");
 if(open){
  assert(!document.querySelector("[data-registration-access-gate]"),"No HU code form");
  assert(!document.querySelector("[data-registration-gated-source]"),"Native HU form not hidden");
  assert.equal(document.getElementById("stale-notice").textContent,"E-mailes regisztráció","No broken pause notice");
  for(const [target,type] of [[link,"click"],[document.getElementById("original-form"),"submit"]]){
   const e=new window.Event(type,{bubbles:true,cancelable:true});target.dispatchEvent(e);
   assert(!e.defaultPrevented,"HU "+type+" not intercepted");
  }
 }else assert(document.querySelector("[data-registration-access-gate]"),"Other countries unchanged");
}
console.log("PASS: HU master/worker registration and verification reach real handlers without codes; HU desktop/preview native forms, clicks and submits stay accessible; other-country code policy unchanged.");
