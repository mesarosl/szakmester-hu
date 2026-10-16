"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../../node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/cjs/index.js");
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const settle=async()=>{for(let i=0;i<8;i++)await tick();};
async function main(){
  const saved=new Set(),calls=[];
  let authenticated=true,rejectPost=false;
  const source=fs.readFileSync("scripts/hu-public-repair/master-favorites.js","utf8");
  const record={id:"master:fixture-one",name:"Isolated unit fixture",category:"Test category",imageUrl:"/images/test-only.png",publicUrl:"https://www.szakmester.hu/#/mester?mester=master%3Afixture-one"};
  function createContext(){
    const {window,document}=parseHTML("<html><body><article class='sm-master-card'></article></body></html>");
    Object.defineProperty(document,"currentScript",{value:{src:"https://www.szakmester.hu/js/master-favorites.js"}});
    const fetch=async(url,options={})=>{
      calls.push({url:String(url),options});
      if(options.method==="POST"){
        const input=JSON.parse(options.body);
        assert.equal(options.credentials,"same-origin");
        assert.equal(options.headers["Content-Type"],"application/json");
        assert.equal(input.csrfToken,"unit-csrf-only");
        assert.equal(input.adId,record.id);
        if(rejectPost)return {ok:false,status:403,json:async()=>({ok:false,error:"Lejárt biztonsági token."})};
        if(input.saved)saved.add(input.adId);else saved.delete(input.adId);
      }
      const body=authenticated?{ok:true,authenticated:true,accountId:"isolated-unit-account",csrfToken:"unit-csrf-only",savedIds:[...saved]}:{ok:true,authenticated:false,savedIds:[]};
      if(new URL(url).searchParams.get("action")==="list"){body.records=saved.has(record.id)?[record]:[];body.unavailableIds=[];}
      return {ok:true,status:200,json:async()=>body};
    };
    vm.runInNewContext(source,{window,document,URL,location:{origin:"https://www.szakmester.hu"},fetch});
    return {window,document,api:window.SMMasterFavorites};
  }
  const first=createContext(),button=first.api.createButton(record.id);
  first.document.querySelector("article").append(button);await settle();
  button.click();await settle();
  assert(saved.has(record.id));assert.equal(button.getAttribute("aria-pressed"),"true");
  assert(first.document.querySelector(".sm-favorite-feedback").textContent.includes("Elmentve"));
  assert.equal(calls.filter(call=>call.options.method==="POST").length,1);
  const reload=createContext(),container=reload.document.createElement("div");
  reload.document.body.append(container);await reload.api.mountSaved(container);
  assert.equal(container.querySelector("strong").textContent,record.name);
  assert(container.querySelector("img").src.endsWith("/images/test-only.png"));
  assert(container.querySelector("a").getAttribute("href").includes("mester=master%3Afixture-one"));
  await reload.api.save(record.id,false);assert.equal(saved.size,0);
  const denied=reload.api.createButton(record.id);reload.document.querySelector("article").append(denied);await settle();
  rejectPost=true;denied.click();await settle();
  assert.equal(denied.getAttribute("aria-pressed"),"false");assert.equal(saved.size,0);
  assert(reload.document.querySelector(".sm-favorite-feedback").textContent.includes("Lejárt"));
  rejectPost=false;authenticated=false;
  const guest=createContext(),guestButton=guest.api.createButton(record.id);
  guest.document.querySelector("article").append(guestButton);await settle();
  const posts=calls.filter(call=>call.options.method==="POST").length;
  guestButton.click();await settle();
  assert.equal(calls.filter(call=>call.options.method==="POST").length,posts);
  assert.equal(guestButton.getAttribute("aria-pressed"),"false");
  assert(guest.document.querySelector(".sm-favorite-feedback a").href.includes("/master/dashboard.php"));
  console.log("PASS authenticated client CSRF POST contract, confirmed-only heart state, fresh-context saved-list thumbnail/link, removal, rejected-token state and anonymous login without POST");
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
