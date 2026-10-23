(() => {
 "use strict";
 if(window.__probaTestAdsInstalled)return;
 window.__probaTestAdsInstalled=true;
 const script=document.currentScript;
 if(!script?.src){console.error("Próba test ads: missing script URL");return;}
 const base=new URL("../",script.src);
 let catalog=null,pending=false,lastFocus=null;
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 function route(){
  const hash=location.hash.startsWith("#/")?location.hash.slice(1):"";
  const url=new URL(hash||location.href,location.origin);
  let path=url.pathname;
  if(path.startsWith(base.pathname))path="/"+path.slice(base.pathname.length);
  return {url,path,params:url.searchParams};
 }
 function context(){
  const r=route(),host=location.hostname.replace(/^www\./,""),preview=base.pathname.split("/").filter(Boolean)[0];
  let country=catalog.hosts[host]||catalog.sites[preview];
  if(!country)throw Error("Próba test ads: unknown site");
  const first=r.path.split("/").filter(Boolean)[0];
  country=catalog.aliases[first]||(catalog.countries[first]?first:country);
  const requested=r.params.get("country")||new URLSearchParams(location.search).get("country");
  if(requested&&catalog.countries[requested])country=requested;
  const cyr=r.params.get("script")==="cyr"||new URLSearchParams(location.search).get("script")==="cyr";
  const locale=country==="rs"&&cyr?"sr-Cyrl":catalog.countries[country];
  const copy=catalog.copy[locale];if(!copy)throw Error("Próba test ads: missing locale "+locale);
  return {country,locale,copy,r};
 }
 function pageKind(ctx){
  const path=normalize(ctx.r.path),parts=path.split("/").filter(Boolean);
  if(/\/(?:admin|moderator|master\/|account|php\/|registration|advertiser-|mester-adatlap|munka-feladas|munkakereso-jelentkezes)/.test(path))return null;
  if(/\/(?:tippek|sfaturi|porady|tipps|savjeti|nasveti|soveti|kategoria|categorii|kategorien)\b/.test(path))return null;
  if(document.getElementById("master-market")||/shop|magazin|piac|market|markt|winkel|piata|sklep|trznica|trziste|trgov|prodavn|pazar|mercato|negozio|targ/.test(path))return "shop";
  if(/munkat-keres|caut-loc|caut-de-lucru|szukam-pracy|werkzoek|arbeitssuch|trazim-posao|iscem-delo|baram-rabota/.test(path))return "worker";
  if(/hirdet|anzeigen|advertenties|anunturi|ogloszenia|oglasi|annunci/.test(path))return "ad";
  if(/szakmesterek|\/mesterek|meseriasi|\/mesteri|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori|artigiani/.test(path))return "master";
  if(parts.length===0||(parts.length===1&&(catalog.aliases[parts[0]]||catalog.countries[parts[0]]||parts[0]==="index.html")))return "home";
  return null;
 }
 function picture(item,c){
  const label=item.id==="flower"?c.flower:item.id==="mixer"?c.mixer:item.title;
  let drawing;
  if(item.id==="flower")drawing='<path d="M65 83 90 30M65 83 44 30M65 83 66 19" stroke="#468554" stroke-width="5"/><path d="m42 63 23 45 24-45-25 11Z" fill="#e2c69b"/><g fill="#e66d80"><circle cx="42" cy="26" r="16"/><circle cx="91" cy="29" r="16"/></g><circle cx="65" cy="19" r="17" fill="#f5b64d"/><g fill="#794f31"><circle cx="42" cy="26" r="5"/><circle cx="65" cy="19" r="5"/><circle cx="91" cy="29" r="5"/></g>';
  else if(item.id==="mixer")drawing='<path d="m44 58-15 42m57-42 18 42M34 98h68M101 55v43" stroke="#243a56" stroke-width="6" fill="none"/><path d="m36 29 25-12 37 28-19 31-36-12Z" fill="#ee862a" stroke="#243a56" stroke-width="3"/><ellipse cx="85" cy="48" rx="18" ry="10" transform="rotate(-55 85 48)" fill="#243a56"/><circle cx="33" cy="101" r="10" fill="#243a56"/><circle cx="99" cy="101" r="10" fill="#243a56"/>';
  else drawing='<rect x="23" y="19" width="85" height="85" rx="4" fill="#142a4b"/><text x="65" y="75" text-anchor="middle" font-family="system-ui,sans-serif" font-size="51" font-weight="800" fill="#f28a35">P</text>';
  return `<svg class="proba-picture" viewBox="0 0 130 120" role="img" aria-label="${escape(label)}">${drawing}</svg>`;
 }
 function linkFor(id){
  const url=new URL(location.href);
  if(url.hash.startsWith("#/")){const h=new URL(url.hash.slice(1),url.origin);h.searchParams.set("proba",id);url.hash=h.pathname+h.search;}
  else url.searchParams.set("proba",id);
  return url.href;
 }
 function card(item,ctx){
  const c=ctx.copy,product=item.id==="flower"?c.flower:item.id==="mixer"?c.mixer:"";
  return `<article class="proba-card" data-proba-kind="${item.id}" data-is-test="true"><span class="proba-badge">${escape(c.badge)}</span>
   ${picture(item,c)}<div class="proba-card-content"><p class="proba-role">${escape(c[item.role])}</p><h3>Próba</h3>${product?`<p><strong>${escape(product)}</strong></p>`:""}
   <p><strong>Próba Kft.</strong></p><p class="proba-contact">info@proba.com<br>234456789</p>${product?`<p>${escape(c.noPrice)}</p>`:""}
   <a class="proba-button" data-proba-open="${item.id}" href="${escape(linkFor(item.id))}" rel="nofollow">${escape(c.details)}</a></div></article>`;
 }
 function main(){
  return [...document.querySelectorAll("main,[role='main']")].find(el=>!el.closest("[hidden],[aria-hidden='true']")&&(!el.getClientRects||el.getClientRects().length))||document.getElementById("root")||document.body;
 }
 function marketType(ctx){
  const selected=document.querySelector("#master-market a.is-active[href*='type='],#master-market a[aria-current='page'][href*='type=']");
  return selected?new URL(selected.href,location.href).searchParams.get("type"):(ctx.r.params.get("type")||ctx.r.params.get("transaction_type")||"all").toLowerCase();
 }
 function homePlacementAnchor(host){
  return [...host.querySelectorAll("[data-home-trial-anchor],.at-source-map,.fach-home-browse,.home-category-map-browser,.country-home-map-slot")].find(el=>
   !el.closest("[hidden],[aria-hidden='true']")&&(!el.getClientRects||el.getClientRects().length))||null;
 }
 function placeHome(section,anchor){
  const order=getComputedStyle(anchor).order;
  if(section.style.order!==order)section.style.order=order;
  if(section.previousElementSibling!==anchor)anchor.after(section);
 }
 function render(){
  if(!catalog?.enabled)return;
  const ctx=context(),kind=pageKind(ctx);
  let existing=document.querySelector("[data-proba-test-ads]");
  if(!kind){existing?.remove();return;}
  const host=main();if(!host)return;
  // HU_HOME_STABLE_MOUNT: the original renderer owns placement, not a second observer.
  const huHome=kind==="home"&&(["szakmester.hu","www.szakmester.hu"].includes(location.hostname)||base.pathname==="/szakmester/");
  const huLayout=huHome?window.HuHomeMastersStrip:null,huParent=huLayout?.parent();
  if(huHome&&!huParent)return;
  if(existing&&!host.contains(existing)){existing.remove();existing=null;}
  const type=marketType(ctx);
  let items=kind==="home"?catalog.items:kind==="shop"?catalog.items.filter(i=>(type==="sale"?i.id==="flower":type==="rental"?i.id==="mixer":["flower","mixer"].includes(i.id))):catalog.items.filter(i=>i.id===kind);
  const query=document.querySelector("#market-search input[name='q'],.worker-live input[type='search'],.worker-search__panel input[type='search']")?.value||ctx.r.params.get("q")||"";
  if(query&&kind!=="home")items=items.filter(i=>normalize(i.title+" "+i.company+" "+ctx.copy[i.role]+" "+(i.id==="flower"?ctx.copy.flower:i.id==="mixer"?ctx.copy.mixer:"")).includes(normalize(query).trim()));
  const revision=[ctx.country,ctx.locale,kind,type,query,items.map(i=>i.id).join(",")].join("|");
   // Placement is checked before the content cache: maps may mount or be
   // replaced after the native cards, without any listing revision change.
   const homeAnchor=kind==="home"&&!huHome?homePlacementAnchor(host):null;
   if(existing&&homeAnchor)placeHome(existing,homeAnchor);
   else if(existing&&existing.style.order)existing.style.removeProperty("order");
  if(existing?.dataset.revision===revision&&existing.closest("main,[role='main'],#root,body")===host)return;
  const section=existing||document.createElement("section");
  section.className="proba-test-ads";section.dataset.probaTestAds="1";section.dataset.revision=revision;section.lang=ctx.locale;
  section.innerHTML=`<header class="proba-section-head"><div><span class="proba-badge">${escape(ctx.copy.badge)}</span><h2>${escape(ctx.copy.heading)}</h2></div><p>${escape(ctx.copy.note)}</p></header><div class="proba-grid">${items.map(i=>card(i,ctx)).join("")}</div>`;
  {
   const result=kind==="shop"?document.getElementById("market-results"):kind==="worker"?host.querySelector(".worker-live__results,.worker-search__results"):kind==="master"?host.querySelector(".flex-1.min-w-0"):null;
   if(huHome){huLayout.prepare(section,huParent);if(section.parentElement!==huParent)huParent.append(section);}
   else if(result){if(section.parentElement!==result)result.prepend(section);}
    else if(homeAnchor)placeHome(section,homeAnchor);
   else if(!existing){const footer=host.querySelector("footer");footer?footer.before(section):host.append(section);}
  }
  const requested=ctx.r.params.get("proba");
  if(requested&&!document.getElementById("proba-test-dialog")?.open&&catalog.items.some(i=>i.id===requested))openDetail(requested,false);
 }
 function closeDetail(){
  document.getElementById("proba-test-dialog")?.close();
  const url=new URL(location.href);
  if(url.hash.startsWith("#/")){const h=new URL(url.hash.slice(1),url.origin);h.searchParams.delete("proba");url.hash=h.pathname+h.search;}else url.searchParams.delete("proba");
  history.replaceState(history.state,"",url);
  lastFocus?.focus();
 }
 function openDetail(id,update=true){
  const item=catalog.items.find(i=>i.id===id);if(!item)return;
  const ctx=context(),c=ctx.copy;
  let dialog=document.getElementById("proba-test-dialog");
  if(!dialog){dialog=document.createElement("dialog");dialog.id="proba-test-dialog";dialog.className="proba-dialog";dialog.setAttribute("aria-labelledby","proba-dialog-title");document.body.append(dialog);dialog.addEventListener("cancel",event=>{event.preventDefault();closeDetail();});}
  lastFocus=document.activeElement;
  dialog.lang=ctx.locale;
  dialog.innerHTML=`<div class="proba-dialog-inner"><button class="proba-close" type="button" data-proba-close>${escape(c.close)} ×</button><span class="proba-badge">${escape(c.badge)}</span>${picture(item,c)}<p>${escape(c[item.role])}</p><h2 id="proba-dialog-title">Próba</h2>${id==="flower"?`<h3>${escape(c.flower)}</h3>`:id==="mixer"?`<h3>${escape(c.mixer)}</h3>`:""}<p>${escape(c.note)}</p><dl><dt>${escape(c.company)}</dt><dd>Próba Kft.</dd><dt>${escape(c.email)}</dt><dd>info@proba.com</dd><dt>${escape(c.phone)}</dt><dd>234456789</dd></dl>${["flower","mixer"].includes(id)?`<p>${escape(c.noPrice)}</p>`:""}<button type="button" class="proba-button" data-proba-simulate>${escape(c.simulate)}</button><p role="status" data-proba-result></p></div>`;
  if(update)history.replaceState(history.state,"",linkFor(id));
  if(!dialog.open)dialog.showModal();
 }
 function schedule(){
  if(pending)return;pending=true;
  requestAnimationFrame(()=>{pending=false;try{render();}catch(error){console.error(error);}});
 }
 document.addEventListener("click",event=>{
  if(!(event.target instanceof Element))return;
  const open=event.target.closest("[data-proba-open]");
  if(open){event.preventDefault();event.stopImmediatePropagation();openDetail(open.dataset.probaOpen);return;}
  if(event.target.closest("[data-proba-close]")){event.preventDefault();closeDetail();return;}
  if(event.target.closest("[data-proba-simulate]")){event.preventDefault();document.querySelector("[data-proba-result]").textContent=context().copy.done;return;}
  schedule();
 },true);
 document.addEventListener("input",schedule);
 window.addEventListener("hashchange",()=>{document.getElementById("proba-test-dialog")?.close();schedule();});
 window.addEventListener("popstate",schedule);
 new MutationObserver(records=>{if(records.some(record=>!record.target.closest?.("[data-proba-test-ads],#proba-test-dialog")))schedule();}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","aria-pressed","data-type","class"]});
 const css=document.createElement("link");css.rel="stylesheet";css.href=new URL("css/proba-test-ads.css?v=1",base);document.head.append(css);
 fetch(new URL("data/proba-test-ads.json?v=1",base),{cache:"no-store",credentials:"omit"}).then(async response=>{
  if(!response.ok)throw Error("Próba test ads: catalog HTTP "+response.status);
  catalog=await response.json();
  if(catalog.version!==1||!Array.isArray(catalog.items)||catalog.items.length!==6)throw Error("Próba test ads: invalid catalog");
  schedule();
 }).catch(error=>console.error(error));
})();
