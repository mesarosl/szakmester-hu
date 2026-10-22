/* Enrich existing public carousel media; never move React nodes or alter playback. */
(function(){
 "use strict";
 if(window.__huSliderSeo)return;window.__huSliderSeo=true;
 const source=document.currentScript?.src||location.href,base=new URL("../",source);
 const selectors='.direction-hero,.hero-slider,.master-finder-slider,.category-scenes,.jst-career-slider,[aria-roledescription="carousel"],[data-network-ad-slider],[data-banner-studio-live],[class*="carousel"],[class*="Carousel"],[class*="slider"],[class*="Slider"]';
 const decorative=/logo|watermark|favicon|icon|flag|zaszlo/i;
 const generic=/^(?:image|img|k[eé]p|slide|hirdet[eé]s k[eé]pe|kapcsolat)\s*\d*$/i;
 let scheduled=false,signature="",catalog=new Map(),activePath=document.getElementById("hu-slider-image-catalog")?.dataset.path||"",request=null;
 function currentPath(){
  let path=location.hash.startsWith("#/")?location.hash.slice(1).split("?")[0]:location.pathname;
  try{path=decodeURIComponent(path);}catch{return "/";}
  const prefix=base.pathname.replace(/\/$/,"");
  if(prefix&&path.startsWith(prefix+"/"))path=path.slice(prefix.length);
  return path;
 }
 function publicRoute(){
  const path=currentPath();
  return !/(?:^|\/)(?:admin[^/]*|moderator[^/]*|fiok[^/]*|fiók[^/]*|account|belep[eé]s|regisztracio|auth|preview)(?:\/|$)/i.test(path);
 }
 function key(url){try{return new URL(url,base).pathname;}catch{return "";}}
 function loadCatalog(){
  const raw=document.getElementById("hu-slider-image-catalog")?.textContent||"[]";
  if(raw===signature)return;signature=raw;catalog=new Map();
  try{for(const row of JSON.parse(raw))if(row.url&&row.caption)catalog.set(key(row.url),row.caption);}catch{console.warn("Slider image metadata could not be read.");}
 }
 function syncRoute(){
  const path=currentPath();
  if(path===activePath)return;
  activePath=path;request?.abort();
  document.getElementById("hu-slider-image-schema")?.remove();
  const node=document.getElementById("hu-slider-image-catalog");if(node)node.textContent="[]";
  if(!publicRoute())return;
  request=new AbortController();const url=new URL("slider-kepek-meta.php",base);url.searchParams.set("path",path);
  fetch(url,{credentials:"omit",cache:"no-store",signal:request.signal}).then(response=>{
   if(!response.ok)throw Error("Public image metadata HTTP "+response.status);return response.json();
  }).then(data=>{
   if(currentPath()!==path||!Array.isArray(data.images))return;
   if(node){node.textContent=JSON.stringify(data.images);node.dataset.path=path;}
   if(data.images.length){
    const schema=document.createElement("script");schema.id="hu-slider-image-schema";schema.type="application/ld+json";
    schema.textContent=JSON.stringify({"@context":"https://schema.org","@graph":data.images.map(row=>({
     "@type":"ImageObject","@id":row.url+"#slider-image",contentUrl:row.url,name:row.caption,caption:row.caption,inLanguage:"hu-HU",
     isPartOf:{"@type":"WebPage","@id":new URL(path,"https://www.szakmester.hu").href}
    }))});document.head.append(schema);
   }
   schedule();
  }).catch(error=>{if(error.name!=="AbortError")console.warn("Slider route metadata temporarily unavailable.");});
 }
 function describe(image){
  const src=image.getAttribute("src")||image.getAttribute("data-src")||"";
  if(!src||/^(?:data|blob):/i.test(src)||decorative.test(src))return;
  const old=image.getAttribute("alt")||"",known=catalog.get(key(src));
  const figure=image.closest("figure"),anchor=image.closest("a");
  let caption=known;
  if(!caption&&(!old.trim()||generic.test(old))){
   caption=image.getAttribute("data-caption")||image.getAttribute("title")||figure?.querySelector("figcaption")?.textContent||anchor?.getAttribute("aria-label")||"";
   if(!caption){
    const name=key(src).split("/").pop()?.replace(/\.[^.]+$/,"").replace(/[-_]/g," ").replace(/\b(?:320|640|1024|1408|1536)\b/g,"").trim()||"";
    if(/[a-záéíóöőúüű]{4}/i.test(name)&&!/[a-f0-9]{12,}/i.test(name))caption=name;
   }
  }
  caption=(caption||old).replace(/\s+/g," ").trim().slice(0,260);
  if(caption&&(!old.trim()||generic.test(old))&&old!==caption)image.setAttribute("alt",caption);
  if(caption&&!image.getAttribute("title"))image.setAttribute("title",caption);
  if(!image.hasAttribute("decoding"))image.setAttribute("decoding","async");
  if(image.complete&&image.naturalWidth&&!image.hasAttribute("width")&&!image.hasAttribute("height")){
   image.setAttribute("width",String(image.naturalWidth));image.setAttribute("height",String(image.naturalHeight));
  }
 }
 function run(){
  scheduled=false;syncRoute();if(!publicRoute())return;loadCatalog();
  const images=new Set();
  for(const root of document.querySelectorAll(selectors)){
   if(root.closest('[role="dialog"],[data-private],.sm-account,.admin-panel'))continue;
   for(const image of root.querySelectorAll("img"))images.add(image);
  }
  images.forEach(describe);
 }
 function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(run);}
 new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","alt"]});
 document.addEventListener("load",event=>{if(event.target?.tagName==="IMG")schedule();},true);
 addEventListener("popstate",schedule);addEventListener("hashchange",schedule);schedule();
})();
