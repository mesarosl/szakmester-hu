"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-job-board-ui.js","utf8");
const{document,window:dom}=parseHTML('<html><head></head><body><div id="root"><main class="job-search"><div data-hu-map-activity class="hu-map-activity"><form class="nmf-form"><label>Megye<select><option value="">Bármely megye</option><option value="pest">Pest</option></select></label><label>Kategória<select><option value="">Bármely kategória</option><option value="asztalos">Asztalos</option></select></label><label>Alkategória<select><option value="">Bármely alkategória</option></select></label></form></div><div class="job-search__availability"></div></main></div></body></html>');
const select=document.querySelectorAll(".nmf-form select")[1],label=select.parentNode;
const requests=[],all=Array.from({length:45},(_,i)=>({id:i+1,title:"Test "+(i+1),category:"asztalos",description:"Test-only fixture"}));
let timer=0;
const window={location:null,addEventListener(){},HuJobBoardMap:{update(){}},setTimeout:fn=>{timer=fn;return 1;},clearTimeout(){}};
const location={hash:"#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",pathname:"/",search:"",origin:"https://www.szakmester.hu"};
window.location=location;
const ctx={document,window,location,URL,URLSearchParams,Intl,Date,AbortController,Event:dom.Event,console,
 navigator:{},history:{replaceState(_a,_b,url){ctx.lastUrl=url;}},
 MutationObserver:class{observe(){}},requestAnimationFrame:fn=>fn(),setTimeout:(fn)=>{timer=fn;return 1;},clearTimeout(){},
 fetch:async url=>{
  const params=new URL(url,"https://www.szakmester.hu").searchParams;requests.push(params);
  const page=Number(params.get("page")||1),jobs=all.slice((page-1)*20,page*20);
  return{ok:true,json:async()=>({jobs,map:{counties:[],total:45},pagination:{page,pages:3,total:45,from:(page-1)*20+1,to:Math.min(page*20,45),hasPrevious:page>1,hasNext:page<3},viewer:{authenticated:false}})};
 }};
vm.createContext(ctx);vm.runInContext(source,ctx);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 await flush();await flush();
 assert.equal(document.querySelectorAll("[data-hj-open]").length,20,"No category selection required for initial twenty");
 assert.equal(document.querySelector(".nmf-form").nextElementSibling,document.querySelector("[data-hu-job-board-ui]"),"Results immediately follow the quick search");
 assert.equal(document.querySelectorAll(".nmf-form select").length,3,"Map refresh must not delete filter controls");
 assert.equal(select.parentNode,label);assert.equal(select.hasAttribute("disabled"),false);
 document.querySelector("[data-hj-next]").click();await flush();await flush();
 assert.equal(requests.at(-1).get("page"),"2");assert.equal(document.querySelector("[data-hj-open]").getAttribute("data-hj-open"),"21");
 document.querySelector("[data-hj-next]").click();await flush();await flush();
 assert.equal(document.querySelectorAll("[data-hj-open]").length,5);assert(document.querySelector("[data-hj-next]").disabled);
 document.querySelector("[data-hj-prev]").click();await flush();await flush();
 assert.equal(requests.at(-1).get("page"),"2");
 const only=document.querySelector("[data-hj-new-only]");only.checked=true;only.dispatchEvent(new dom.Event("change"));
 assert.equal(typeof timer,"function");timer();await flush();await flush();
 assert.equal(requests.at(-1).get("page"),"1","Changing filters returns to first page");
 assert.equal(requests.at(-1).get("newOnly"),"1");assert.equal(select.parentNode,label);
 location.search="?county=Old&category=Old&script=lat";
 location.hash="#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok?region=old&county=Old&category=Old&subcategoryParent=old";
 window.HuJobBoardUI.filterChanged();
 assert(!/[?&](county|category|region|subcategoryParent)=/.test(ctx.lastUrl),"Clearing filters removes stale aliases from both query layers");
 assert(ctx.lastUrl.includes("script=lat"),"Unrelated language parameter remains");
 console.log("PASS search: missing native catalogue does not block initial 20, category controls survive, results follow search, next/previous and filter page reset work.");
})().catch(e=>{console.error(e.stack);process.exitCode=1});
