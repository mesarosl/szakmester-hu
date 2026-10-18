"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-function-repairs-v2.js","utf8");
const pause=()=>new Promise(r=>setTimeout(r,15));
async function scenario(fail) {
 const {window}=parseHTML(`<html><head></head><body><main><a id="shop" href="/#/webshop">Online piac és bérlés</a><div><p>Az űrlap jelenleg nem menti és nem továbbítja az adatokat.</p><form>
 <fieldset disabled><input placeholder="Kovács János" value="Technikai teszt"><input placeholder="Kovács Kft." value="">
 <input placeholder="0630 654 7123" value="+36 30 123 4567"><input type="email" value="audit@example.invalid">
 <select><option value="asztalos-beepitett-butor">Asztalos</option></select><textarea>Kérdésem a csomagokról.</textarea><button type="submit">Küldés</button></fieldset></form></div></main></body></html>`);
 const d=window.document,form=d.querySelector("form"),button=form.querySelector("button");
 Object.defineProperty(d,"currentScript",{value:{src:"https://www.szakmester.hu/js/hu-function-repairs-v2.js"}});
 Object.defineProperty(d,"readyState",{value:"complete"});
 Object.defineProperty(d,"forms",{value:[form]});
 form.reportValidity=()=>true;
 const requests=[];
 const context={window:{},document:d,location:{hostname:"www.szakmester.hu",origin:"https://www.szakmester.hu",href:"https://www.szakmester.hu/#/hirdetes-feladasa",pathname:"/",hash:"#/hirdetes-feladasa",assign(){throw Error("Unexpected navigation");}},
  URL,Element:window.Element,MutationObserver:class{observe(){}},requestAnimationFrame:f=>setTimeout(f,0),addEventListener(){},
  fetch:async(url,options={})=>{
   if(options.method!=="POST")return {ok:true,json:async()=>({csrf:"test-only"})};
   requests.push(JSON.parse(options.body));return {ok:!fail,json:async()=>fail?{error:"Szimulált szerverhiba"}:{ok:true,message:"A levelezőszerver átvette."}};
  }};
 vm.runInNewContext(source,context);await pause();await pause();
 assert.equal(d.querySelector("#shop").getAttribute("href"),"https://www.szakmester.hu/premium-shop/index.php");
 assert.equal(button.disabled,false);
 assert.equal(form.querySelector("fieldset").disabled,false);
 const consent=form.querySelector('input[type="checkbox"]');assert(consent);consent.checked=true;
 // Linkedom does not model select.value; provide the fixture's browser-equivalent value.
 Object.defineProperty(form.querySelector("select"),"value",{value:"asztalos-beepitett-butor",writable:true});
 form.dispatchEvent(new window.Event("submit",{bubbles:true,cancelable:true}));await pause();
 assert.equal(requests.length,1);assert.equal(requests[0].channel,"advertising");assert.equal(requests[0].consent,true);
 assert.equal(form.querySelector('input[placeholder="Kovács János"]').value,"Technikai teszt");
 assert.equal(form.querySelector('input[placeholder="Kovács János"]').disabled,false);
 if(fail){assert.equal(button.disabled,false);assert.match(form.querySelector('[role="status"]').textContent,/Szimulált/);}
 else {
  assert.equal(button.disabled,true);
  form.dispatchEvent(new window.Event("submit",{bubbles:true,cancelable:true}));await pause();assert.equal(requests.length,1);
  form.querySelector("textarea").value="Új érdeklődés más kérdéssel";
  form.dispatchEvent(new window.Event("input",{bubbles:true}));
  assert.equal(button.disabled,false);
 }
}
(async()=>{await scenario(true);await scenario(false);console.log("PASS: shop URL, callback payload, consent, failure preservation, double-submit protection, new inquiry");})().catch(e=>{console.error(e);process.exitCode=1;});
