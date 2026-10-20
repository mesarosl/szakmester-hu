/* Fast failure/retry regression of the actual intake script, with browser APIs isolated. */
"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
function element(name,value=""){
 return {name,value,disabled:false,checked:false,children:[],options:[],selectedOptions:[],handlers:{},dataset:{},
 add(...items){this.options.push(...items);},append(...items){this.children.push(...items);},
 replaceChildren(...items){this.children=items;this.options=items;},
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);},
 dispatchEvent(event){for(const fn of this.handlers[event.type]||[])fn(event);}};
}
(async()=>{
 const names=["title","description","category","subcategory","county","city","startDate","deadline","startTime","deadlineTime","budgetHuf","posterName","phone","email","whatsapp","viber","workConstraints","nationalVisibility","consent","intermediaryConsent","priorityHours","allowMessages"];
 const fields=Object.fromEntries(names.map(n=>[n,element(n)]));
 Object.assign(fields.title,{value:"Próba beküldés"});
 fields.priorityHours.value="48";fields.allowMessages.checked=true;
 for(const n of ["consent","intermediaryConsent"])fields[n].checked=true;
 fields.category.value="teszt";fields.category.options=[{value:"teszt"}];
 const button=element("submit"),status=element("status"),imageBox=element("previews"),fileInput=element("images");
 const ids={"hu-job-images":fileInput,"hu-job-image-previews":imageBox,"job-status":status,"hu-job-image-status":element("image-status"),"hu-job-device-location":element("device"),"hu-job-device-status":element("device-status"),"hu-job-subcategories":element("sub-box"),"hu-job-category-status":element("category-status")};
 const form=element("form");form.dataset={csrf:"test-only-token",defaultCounty:"Fejér",defaultCity:"Aba"};
 form.elements=Object.assign(Object.values(fields),{namedItem:n=>fields[n]});
 form.reportValidity=()=>true;form.querySelector=()=>button;form.querySelectorAll=()=>[{value:"phone"}];ids["hu-job-form"]=form;
 class Data{constructor(f){this.values=f?Object.entries(fields).map(([k,v])=>[k,v.value]):[];}append(k,v){this.values.push([k,v]);}[Symbol.iterator](){return this.values[Symbol.iterator]();}}
 let fail=true,submits=0,uploads=0,bodies=[];
 const fetch=async(url,options={})=>{
  const u=String(url);let payload;
  if(u.includes("settlements"))payload={settlements:[{county:"Fejér",city:"Aba"}]};
  else if(u.includes("subcategories.php"))payload=[];
  else if(u.includes("hu-job-media.php"))payload={url:"/php/hu-job-media.php?token="+(++uploads).toString(16).padStart(32,"0")};
  else{assert(u.includes("submit.php?type=job"));submits++;bodies.push(JSON.parse(options.body));if(fail)throw Error("Simulated network failure");payload={ok:true};}
  return{ok:true,json:async()=>payload};
 };
 const context={URL,URLSearchParams,Event,FormData:Data,Option:function(t,v){this.textContent=t;this.value=v;},AbortController,fetch,console,navigator:{},window:{},
  location:{href:"http://localhost/munka-feladas.php",search:""},
  document:{currentScript:{src:"http://localhost/js/hu-job-intake.js"},getElementById:id=>ids[id],querySelector:()=>element("area"),createElement:tag=>element(tag)}};
 vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/hu-job-intake.js","utf8"),context);
 await new Promise(r=>setImmediate(r));
 assert.equal(fields.county.value,"Fejér");assert.equal(fields.city.value,"Aba");
 fileInput.files=Array.from({length:5},()=>({type:"image/png",size:100}));
 await fileInput.handlers.change[0]();
 assert.equal(imageBox.children.length,5);
 fields.description.value="A hosszú feladatleírás maradjon meg hiba esetén.";
 const submit=form.handlers.submit[0],event={preventDefault(){}};
 await submit(event);
 assert(status.textContent.includes("Simulated network failure"));
 assert.equal(fields.title.value,"Próba beküldés");
 assert.equal(imageBox.children.length,5);
 assert(form.elements.every(e=>e.disabled===false));
 assert.equal(button.disabled,false);
 assert.equal(bodies[0].images.length,5);
 assert.equal(bodies[0].priorityHours,48);assert.equal(bodies[0].allowMessages,true);
 fail=false;await submit(event);
 assert(status.textContent.includes("elmentettük ellenőrzésre"));
 assert.equal(button.disabled,true);
 assert.equal(bodies[1].images.length,5);
 assert.equal(bodies[1].description,fields.description.value);
 assert.equal(bodies[1].priorityHours,48);assert.equal(fields.priorityHours.value,"48");
 assert.equal(bodies[1].allowMessages,true);assert.equal(fields.allowMessages.checked,true);
 await submit(event);assert.equal(submits,2);
 console.log("PASS 13 intake default-place, five-image retention, network failure, restored controls, retry and duplicate-submit checks");
})().catch(e=>{console.error(e);process.exitCode=1;});
