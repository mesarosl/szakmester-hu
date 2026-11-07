/* Keep route metadata consistent after legacy React/hash-router hydration. */
(()=>{
 "use strict";
 if(window.__internationalSeoInstalled)return;window.__internationalSeoInstalled=true;
 const node=document.getElementById("international-seo-config");if(!node)return;
 const config=JSON.parse(node.textContent),script=document.currentScript;
 const base=new URL("../",script.src).pathname.replace(/\/$/,"");
 const normalize=s=>{try{return decodeURIComponent(s).replace(/\/$/,"")||"/";}catch{return "/";}};
 const fields=["id","profile","slug","country","master","masterId","worker","workerId","job","jobId","ad","adId","listing","listingId","article","articleId","daily-tip","lang","category","categoryId","subcategory","subcategoryId","city","cityId","location","region","varos","stadt","grad","miasto","oras"];
 function context(){
  const hash=location.hash.startsWith("#/")?location.hash.slice(1):"";
  let url=new URL(hash||location.pathname+location.search,"https://www."+config.domain);
  let path=normalize(url.pathname);if(base&&path===base)path="/";else if(base&&path.startsWith(base+"/"))path=path.slice(base.length);
  if(hash&&!url.search)url.search=location.search;
  const q=url.searchParams,cyrl=/^(cyr|cir|cyrl)$/i.test(q.get("script")||q.get("pismo")||"");
  const row=config.rows.find(r=>r.site===config.site&&normalize(new URL(r.path,"https://www."+config.domain).pathname)===path&&(r.country!=="rs"||(r.language==="sr-Cyrl-RS")===cyrl));
  const market=config.markets.find(m=>m.site===config.site&&(!["fachmeister","mojmajstor"].includes(m.site)||path==="/"+m.route.split("/")[0]||path.startsWith("/"+m.route.split("/")[0]+"/")));
  const privatePage=/(?:^|\/)(?:admin[^/]*|moderator[^/]*|login|account|belepes|regisztracio|f[ií]ok[^/]*|inloggen|registratie|autentificare|inregistrare|logowanie|rejestracja|prijava|registracija|anmeldung|registrierung)(?:\/|$)/iu.test(path);
  const keep=new URLSearchParams();
  for(const key of fields){const v=q.get(key);if(!privatePage&&v&&/^[\p{L}\p{N} _.,-]{1,100}$/u.test(v))keep.set(key,v);}
  if(cyrl&&(row?.country||market?.country)==="rs")keep.set("script","cyr");
  keep.sort();
  const canonical=new URL(row?.path||path+(path!=="/"&&url.pathname.endsWith("/")?"/":""),"https://www."+config.domain);
   canonical.search=keep.toString().replace(/\+/g,"%20");
  return {row,market,privatePage,keep,canonical:canonical.href,alternates:!privatePage&&row&&(!keep.size||keep.size===1&&keep.has("script"))?config.clusters[row.family]:[]};
 }
 function meta(attr,name,value){
  const nodes=[...document.head.querySelectorAll(`meta[${attr}="${name}"]`)];
  let n=nodes.shift();if(!n){n=document.createElement("meta");n.setAttribute(attr,name);document.head.append(n);}
  for(const duplicate of nodes)duplicate.remove();
  if(n.content!==value)n.content=value;
 }
 let pending=false;
 function sync(){
  pending=false;if(window.HuApprovedCopyHead?.())return;const c=context(),country=c.row?.name||c.market?.name||"";
   const specific=["id","profile","slug","master","masterId","worker","workerId","job","jobId","ad","adId","listing","listingId","article","articleId","category","categoryId","subcategory","subcategoryId"].some(k=>c.keep.has(k));
   let title=specific?document.title:(c.row?.title||document.title),desc=specific?document.head.querySelector('meta[name="description"]')?.content||c.row?.description||"":c.row?.description||document.head.querySelector('meta[name="description"]')?.content||"";
   if((!c.row||specific)&&!c.privatePage&&country){if(!title.includes(country))title+=" — "+country;if(desc&&!desc.includes(country))desc+=" — "+country+".";}
   for(const k of ["category","subcategory","city","location","varos","stadt","grad","miasto","oras"]){const city=c.keep.get(k);if(city&&!(["category","subcategory"].includes(k)&&/^\d+$/.test(city))){if(!title.includes(city))title+=" — "+city;if(desc&&!desc.includes(city))desc+=" — "+city+".";}}
   // The approved Hungarian homepage copy has one shared source for both observers.
   let ownerHome=null;
   try {
    const owner=JSON.parse(document.getElementById("owner-requested-seo")?.textContent||"null");
    let route=location.pathname.replace(/\/+$/,"")||"/",query=new URLSearchParams(location.search);
    if(route==="/"&&location.hash.startsWith("#/")){const parts=location.hash.slice(1).split("?");route=parts[0].replace(/\/+$/,"")||"/";new URLSearchParams(parts[1]||"").forEach((v,k)=>query.set(k,v));}
    if(owner?.home&&["/","/index.php"].includes(route)&&!query.get("category")&&!query.get("kategoria"))ownerHome=owner.home;
    if(owner&&route===owner.masterPath){
     const raw=query.get("kategoria")||query.get("category"),name=raw&&owner.names[raw.toLowerCase()];
     if(!raw||name){
      title=name?"Megbízható "+name+" szakemberek | Szakmester.hu":owner.defaultTitle;
      desc=name?"Böngésszen az ellenőrzött "+name+" profilok és hirdetések között. Találja meg a legjobb mestert!":owner.defaultDescription;
     }
    }
   } catch {}
   if(ownerHome){title=ownerHome.title;desc=ownerHome.description;c.canonical=ownerHome.website.url;}
   // HU article metadata is supplied by the same public projection as its SSR text.
   try {
    const article=JSON.parse(document.getElementById("hu-tips-document")?.textContent||"null");
    const route=(location.hash.startsWith("#/")?location.hash.slice(1):location.pathname).split("?")[0].replace(/\/$/,"");
    if(article&&route===article.path){
     title=article.title;desc=article.description;c.canonical=article.canonical;
     if(article.selected)c.alternates=[];
     if(article.image){meta("property","og:image",article.image);meta("name","twitter:image",article.image);}
    }
   } catch {}
   if(document.title!==title)document.title=title;
   meta("name","description",desc);meta("property","og:title",title);meta("property","og:description",ownerHome?ownerHome.ogDescription:desc);meta("property","og:url",c.canonical);
  meta("name","twitter:title",title);meta("name","twitter:description",desc);
  const canonical=[...document.head.querySelectorAll('link[rel="canonical"]')];let link=canonical.shift();
  if(!link){link=document.createElement("link");link.rel="canonical";document.head.append(link);}
  if(link.href!==c.canonical)link.href=c.canonical;canonical.forEach(n=>n.remove());
  const current=[...document.head.querySelectorAll('link[rel="alternate"][hreflang]')];
  const same=current.length===c.alternates.length&&c.alternates.every(a=>current.filter(n=>n.hreflang===a.language&&n.href===a.url).length===1);
  if(!same){current.forEach(n=>n.remove());for(const a of c.alternates){const n=document.createElement("link");n.rel="alternate";n.hreflang=a.language;n.href=a.url;n.dataset.internationalSeo="true";document.head.append(n);}}
 }
 function queue(){if(pending)return;pending=true;requestAnimationFrame(sync);}
 new MutationObserver(queue).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:["href","hreflang","content"],characterData:true});
 window.addEventListener("hashchange",queue);window.addEventListener("popstate",queue);queue();
})();
