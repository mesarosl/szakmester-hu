/* Existing-account controls. All identity, authorization and state live on PHP. */
(() => {
 "use strict";
 const script=document.currentScript;
 if(!script||window.HuAdControls)return;
 const base=new URL("../",script.src);
 if(!/^(?:www\.)?szakmester\.hu$/i.test(location.hostname)&&base.pathname!=="/szakmester/")return;
 window.HuAdControls=true;
 const endpoint=new URL("php/hu-ad-lifecycle.php",base);
 let data=null,panel=null,busy=false,scheduled=false,archive=[],loading=false,generation=0;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const style=el("link");style.rel="stylesheet";
 style.href=new URL("css/hu-ad-controls.css"+new URL(script.src).search,base).href;
 document.head.append(style);
 function accountPage(){return /registration\.php|mester-adatlap-feladas|munkakereso-jelentkezes|\/fiok(?:\/|$)/i.test(location.pathname+location.hash);}
 async function request(payload){
  const r=await fetch(endpoint,{method:payload?"POST":"GET",credentials:"same-origin",cache:"no-store",
   headers:payload?{"Content-Type":"application/json","X-CSRF-Token":data.csrfToken}:{Accept:"application/json"},body:payload?JSON.stringify(payload):undefined});
  if(r.status===401)return null;
  const out=await r.json();if(!r.ok||out.ok!==true)throw Error(out.error||"A művelet nem sikerült.");return out;
 }
 function render(){
  if(!data||!accountPage()){panel?.remove();panel=null;return;}
  const parent=document.querySelector("#registration-account");
  const fallback=document.querySelector("main");
  if(!parent&&!fallback)return;
  if(!panel){panel=el("section");panel.className="hu-ad-controls";panel.setAttribute("aria-label","Saját hirdetéseim");(parent||fallback).append(panel);}
  panel.replaceChildren();panel.append(el("h2","Saját hirdetéseim"));
  if(data.ownerTrialEligible)panel.append(el("p","Tulajdonosi meghívottként 1 év ajándék Profi csomag jár az adatlap jóváhagyásától és aktiválásától. Nincs automatikus fizetős hosszabbítás."));
  if(data.role==="worker"){
   panel.append(el("p","A munkakeresői / álláskeresői hirdetésnek nincs automatikus lejárata. Ön dönti el, meddig legyen látható. Az elrejtés megőrzi az adatokat, az újbóli megjelenítés nem helyettesíti a jóváhagyást."));
   panel.append(el("p",data.worker.hidden?"A munkakeresői hirdetés el van rejtve.":"A jóváhagyott munkakeresői hirdetés megjelenhet."));
   panel.append(button(data.worker.hidden?"Hirdetésem megjelenítése":"Hirdetésem elrejtése","worker-visibility",data.accountId,data.worker.revision));
  } else {
   panel.append(el("p","Munkahirdetése nem jár le automatikusan. Ha már talált mestert vagy munkatársat, saját döntéséből lezárhatja: az alap kártya „Elvégzett munka” jelzéssel megmarad, de a részletes adatlap nem nyitható meg."));
   if(!data.jobs.length)panel.append(el("p","Még nincs ehhez a fiókhoz tartozó munkahirdetés."));
   const list=el("ul");for(const job of data.jobs){
    const li=el("li");li.append(el("strong",job.title),el("p",job.completed?"Elvégzett munka":job.moderation==="approved"?"Nyitott munka":"Jóváhagyásra vár"));
    if(job.moderation!=="rejected")li.append(button(job.completed?"Munka újranyitása":"Elvégzett munka – lezárás",job.completed?"reopen-job":"complete-job",job.id,job.revision));
    list.append(li);
   }panel.append(list);
  }
  const status=el("p");status.setAttribute("role","status");status.dataset.lifecycleStatus="";panel.append(status);
 }
 function button(text,action,id,revision){
  const b=el("button",text);b.type="button";b.disabled=busy;
  b.onclick=async()=>{
   if(busy)return;
   if(action==="complete-job"&&!confirm("Lezárja ezt a munkát? Az alap kártya Elvégzett munka jelzéssel megmarad, a részletek nem lesznek megnyithatók."))return;
   busy=true;panel.querySelectorAll("button").forEach(n=>{n.disabled=true;});
   const old=data.accountId,epoch=generation;
   try{
    const next=await request({action,id,revision});
    if(epoch!==generation)return;
    if(!next||next.accountId!==old){data=null;panel?.remove();panel=null;throw Error("A bejelentkezett fiók megváltozott. Lépjen be újra.");}
    data=next;render();panel.querySelector("[data-lifecycle-status]").textContent="A módosítást elmentettük.";
    window.dispatchEvent(new Event("hu-ad-lifecycle-changed"));void loadArchive();
   }catch(error){if(panel)panel.querySelector("[data-lifecycle-status]").textContent=error.message;}
   finally{busy=false;panel?.querySelectorAll("button").forEach(n=>{n.disabled=false;});if(epoch!==generation)void refresh();}
  };return b;
 }
 async function refresh(){
  if(loading||busy)return;
  if(!accountPage()){panel?.remove();panel=null;return;}
  loading=true;const epoch=generation;
  try{const next=await request();if(epoch===generation){data=next;render();}}
  catch(error){if(panel)panel.querySelector("[data-lifecycle-status]").textContent=error.message;}
  finally{loading=false;if(epoch!==generation)void refresh();}
 }
 async function loadArchive(){
  if(!/munkaborze|munkabörze/i.test(location.pathname+location.hash))return;
  try{const r=await fetch(new URL("php/hu-public-jobs.php",base),{cache:"no-store",credentials:"same-origin"});if(!r.ok)return;const rows=await r.json();if(Array.isArray(rows)){archive=rows.filter(j=>j.isCompleted===true);decorate();}}catch{}
 }
 function decorate(){
  scheduled=false;
  for(const job of archive){
   const matches=[...document.querySelectorAll("main h3,main h2")].filter(h=>h.textContent.trim()===job.title);
   if(matches.length!==1)continue;
   const card=matches[0].closest("article,[data-job-id],.rounded-2xl");
   if(!card||card.hasAttribute("data-hu-completed"))continue;
   card.dataset.huCompleted="";const badge=el("span","Elvégzett munka");badge.className="hu-completed-badge";matches[0].after(badge);
   card.querySelectorAll("a,button").forEach(n=>{n.setAttribute("aria-disabled","true");n.tabIndex=-1;if(n.tagName==="A")n.removeAttribute("href");else n.disabled=true;});
  }
 }
 document.addEventListener("click",event=>{if(event.target.closest("[data-hu-completed] a,[data-hu-completed] button")){event.preventDefault();event.stopImmediatePropagation();}},true);
 new MutationObserver(()=>{if(!scheduled){scheduled=true;setTimeout(()=>{decorate();if(data&&!busy)renderIfMissing();},100);}}).observe(document.documentElement,{childList:true,subtree:true});
 function renderIfMissing(){if(panel&&!panel.isConnected){panel=null;render();}}
 window.addEventListener("advertiser-account-changed",()=>{generation++;data=null;panel?.remove();panel=null;void refresh();});
 window.addEventListener("focus",()=>{void refresh();void loadArchive();});
 window.addEventListener("hashchange",()=>{void refresh();void loadArchive();});
 void refresh();void loadArchive();
})();
