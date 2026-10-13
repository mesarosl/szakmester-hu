/* Additive country-aware archive; no legacy articles, menus or paused forms are removed. */
(()=>{
 "use strict";
 if(window.__dailyTipsDialogInstalled)return;window.__dailyTipsDialogInstalled=true;
 const markets=[{"country":"hu","site":"szakmester","domain":"szakmester.hu","language":"hu-HU","timezone":"Europe/Budapest","route":"tippek-trukkok","name":"Magyarország"},{"country":"at","site":"fachmeister","domain":"fachmeister.eu","language":"de-AT","timezone":"Europe/Vienna","route":"at/tipps-tricks","name":"Österreich"},{"country":"de","site":"fachmeister","domain":"fachmeister.eu","language":"de-DE","timezone":"Europe/Berlin","route":"de/tipps-tricks","name":"Deutschland"},{"country":"hr","site":"mojmajstor","domain":"mojmajstor.eu","language":"hr-HR","timezone":"Europe/Zagreb","route":"hrvatska/savjeti","name":"Hrvatska"},{"country":"si","site":"mojmajstor","domain":"mojmajstor.eu","language":"sl-SI","timezone":"Europe/Ljubljana","route":"slovenija/nasveti","name":"Slovenija"},{"country":"rs","site":"mojmajstor","domain":"mojmajstor.eu","language":"sr-Latn-RS","timezone":"Europe/Belgrade","route":"srbija/saveti","name":"Srbija"},{"country":"ba","site":"mojmajstor","domain":"mojmajstor.eu","language":"bs-BA","timezone":"Europe/Sarajevo","route":"bosna/savjeti","name":"Bosna i Hercegovina"},{"country":"me","site":"mojmajstor","domain":"mojmajstor.eu","language":"sr-Latn-ME","timezone":"Europe/Podgorica","route":"crna-gora/savjeti","name":"Crna Gora"},{"country":"mk","site":"mojmajstor","domain":"mojmajstor.eu","language":"mk-MK","timezone":"Europe/Skopje","route":"makedonija/soveti","name":"Северна Македонија"},{"country":"nl","site":"werkbijons","domain":"werkbijons.eu","language":"nl-NL","timezone":"Europe/Amsterdam","route":"tips/","name":"Nederland"},{"country":"ro","site":"masterbun","domain":"masterbun.ro","language":"ro-RO","timezone":"Europe/Bucharest","route":"sfaturi/","name":"România"},{"country":"pl","site":"dobrymistrz","domain":"dobrymistrz.pl","language":"pl-PL","timezone":"Europe/Warsaw","route":"porady/","name":"Polska"}], labels={"hu":["Napi új tippek","Cím","Rövid leírás","Szöveg","Képleírás","Megjelent","Mentés","Szerkesztés","Még nincs új napi tipp.","A mentés sikerült.","Az új tippek most nem érhetők el.","Források","Új kép","AI-val készített szemléltető kép"],"de":["Neue tägliche Tipps","Titel","Kurzbeschreibung","Text","Bildbeschreibung","Veröffentlicht","Speichern","Bearbeiten","Noch keine neuen täglichen Tipps.","Gespeichert.","Die neuen Tipps sind derzeit nicht verfügbar.","Quellen","Neues Bild","KI-generierte Illustration"],"hr":["Novi dnevni savjeti","Naslov","Kratki opis","Tekst","Opis slike","Objavljeno","Spremi","Uredi","Još nema novih dnevnih savjeta.","Spremljeno.","Novi savjeti trenutačno nisu dostupni.","Izvori","Nova slika","Ilustracija izrađena umjetnom inteligencijom"],"bs":["Novi dnevni savjeti","Naslov","Kratki opis","Tekst","Opis slike","Objavljeno","Sačuvaj","Uredi","Još nema novih dnevnih savjeta.","Sačuvano.","Novi savjeti trenutno nisu dostupni.","Izvori","Nova slika","Ilustracija izrađena umjetnom inteligencijom"],"sr":["Novi dnevni saveti","Naslov","Kratak opis","Tekst","Opis slike","Objavljeno","Sačuvaj","Uredi","Još nema novih dnevnih saveta.","Sačuvano.","Novi saveti trenutno nisu dostupni.","Izvori","Nova slika","Ilustracija izrađena veštačkom inteligencijom"],"sr-Cyrl":["Нови дневни савети","Наслов","Кратак опис","Текст","Опис слике","Објављено","Сачувај","Уреди","Још нема нових дневних савета.","Сачувано.","Нови савети тренутно нису доступни.","Извори","Нова слика","Илустрација израђена вештачком интелигенцијом"],"sl":["Novi dnevni nasveti","Naslov","Kratek opis","Besedilo","Opis slike","Objavljeno","Shrani","Uredi","Novih dnevnih nasvetov še ni.","Shranjeno.","Novi nasveti trenutno niso na voljo.","Viri","Nova slika","Ilustracija, ustvarjena z umetno inteligenco"],"mk":["Нови дневни совети","Наслов","Краток опис","Текст","Опис на сликата","Објавено","Зачувај","Уреди","Сè уште нема нови дневни совети.","Зачувано.","Новите совети моментално не се достапни.","Извори","Нова слика","Илустрација создадена со вештачка интелигенција"],"nl":["Nieuwe dagelijkse tips","Titel","Korte beschrijving","Tekst","Afbeeldingsbeschrijving","Gepubliceerd","Opslaan","Bewerken","Er zijn nog geen nieuwe dagelijkse tips.","Opgeslagen.","De nieuwe tips zijn momenteel niet beschikbaar.","Bronnen","Nieuwe afbeelding","Met AI gemaakte illustratie"],"ro":["Sfaturi noi zilnice","Titlu","Descriere scurtă","Text","Descrierea imaginii","Publicat","Salvează","Editează","Nu există încă sfaturi zilnice noi.","Salvat.","Sfaturile noi nu sunt disponibile momentan.","Surse","Imagine nouă","Ilustrație creată cu inteligență artificială"],"pl":["Nowe codzienne porady","Tytuł","Krótki opis","Treść","Opis obrazu","Opublikowano","Zapisz","Edytuj","Nie ma jeszcze nowych codziennych porad.","Zapisano.","Nowe porady są obecnie niedostępne.","Źródła","Nowy obraz","Ilustracja wygenerowana przez AI"]};
 const root=new URL("../",document.currentScript.src),base=root.pathname.replace(/\/$/,"");
 let currentKey="",pending=false,controller=null,attempt=0,loadingKey="",lastData="";
 let openDialog=null,dialogRoute="";
 function currentRoute(){return location.pathname+"|"+location.hash.split("?")[0];}
 function closeTip(){if(!openDialog)return;const d=openDialog;openDialog=null;d.close();d.remove();}
 function showTip(article,content,locale){
   closeTip();
   const dialog=el("dialog","","daily-tip-dialog"),close=el("button",({hu:"Bezárás",de:"Schließen",hr:"Zatvori",sr:"Zatvori","sr-Cyrl":"Затвори",bs:"Zatvori",sl:"Zapri",mk:"Затвори",nl:"Sluiten",ro:"Închide",pl:"Zamknij"})[locale]||"Bezárás","daily-tip-close");
   close.type="button";close.addEventListener("click",closeTip);
   const title=el("h2",article.title);title.id="daily-tip-dialog-title";
   dialog.setAttribute("aria-labelledby",title.id);
   dialog.append(close,title,content.cloneNode(true));document.body.append(dialog);openDialog=dialog;dialogRoute=currentRoute();
   dialog.addEventListener("cancel",event=>{event.preventDefault();closeTip();});
   dialog.addEventListener("click",event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeTip();}});
   dialog.showModal();close.focus();
 }
 function decorateTipCards(){
   document.querySelectorAll("[data-tyre-guide] article,[data-country-tip-notes] article").forEach(card=>{
     if(card.dataset.tipDialogTrigger||card.closest("[data-daily-tips]"))return;
     card.dataset.tipDialogTrigger="true";card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-haspopup","dialog");
     card.addEventListener("keydown",event=>{if(event.target===card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();card.click();}});
   });
 }
 document.addEventListener("click",event=>{
   if(event.target.closest(".daily-tip-dialog")||event.target.closest("a,button,input,select"))return;
   const card=event.target.closest("[data-tip-dialog-trigger]");
   const summary=event.target.closest("[data-tyre-guide] details > summary");
   if(!card&&!summary)return;
   event.preventDefault();
   const content=el("div","","daily-tips-body");
   if(card)[...card.children].forEach(child=>content.append(child.cloneNode(true)));
   else [...summary.parentElement.children].filter(child=>child!==summary).forEach(child=>content.append(child.cloneNode(true)));
   const locale=context()?.locale||"hu";
   showTip({title:summary?.textContent||card.querySelector("h3,h4")?.textContent||card.textContent.slice(0,80)},content,locale);
 },true);
 function context(){
   let path=(location.hash.startsWith("#/")?location.hash.slice(1):location.pathname).split("?")[0].replace(/\/$/,"");
    try{path=decodeURIComponent(path);}catch{return null;}
   if(base&&path===base)path="/";
   else if(base&&path.startsWith(base+"/"))path=path.slice(base.length);
   if(!path)path="/";
   const host=location.hostname.replace(/^www\./,"");
   const home=/^\/(?:at|de|hr|hrvatska|srbija|slovenija|bosna|bosnaihercegovina|crna-gora|crnagora|makedonija)?$/.test(path);
   if(!home&&!/^\/(?:[^/]+\/)?(?:tippek-trukkok|tipps-tricks|tips|savjeti|saveti|савети|nasveti|soveti|совети|sfaturi|porady)$/.test(path))return null;
   const market=markets.find(m=>(m.domain===host||base==="/"+m.site)&&(
     "/"+m.route.replace(/\/$/,"")===path||
     (m.route.includes("/")&&[m.route.split("/")[0],m.country,...(m.country==="ba"?["bosnaihercegovina"]:m.country==="me"?["crnagora"]:[])].includes(path.split("/")[1]))||
     ((home&&path==="/")||(!home&&path.split("/").length===2))&&["hu","at","hr","nl","ro","pl"].includes(m.country)));
   if(!market)return null;
   const cyrl=market.country==="rs"&&(document.querySelector('[lang^="sr-Cyrl"]')||path.includes("савети")||/(?:script|pismo)=(?:cyr|cir|cyrl)/i.test(location.hash+location.search));
   return {...market,locale:cyrl?"sr-Cyrl":({at:"de",de:"de",si:"sl",rs:"sr",ba:"bs",me:"bs"}[market.country]||market.country),cyrl,home};
 }
 function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
 function mountArchive(section){
   if(context()?.home){
     const host=[...document.querySelectorAll(".country-home-notes-section,.sn-section,.country-tips-promo")].find(n=>n.getClientRects().length);
     const footer=[...document.querySelectorAll("footer")].filter(n=>n.getClientRects().length).at(-1);
     if(host&&!section.contains(host)){if(section.parentElement!==host)host.append(section);}
     else if(footer&&section.nextElementSibling!==footer)footer.before(section);
     return;
   }
   // Legacy pages put the real Tips title in H2 inside a row-flex empty-state main.
   // Fix that container's flow without moving any React-owned children.
   const heading=[...document.querySelectorAll("h1,h2")].find(n=>
     !n.closest("[data-daily-tips]")&&n.getClientRects().length&&/tippek|tipps|savjeti|nasveti|saveti|савети|совети|tips|sfaturi|porady/i.test(n.textContent));
   const main=heading?.closest("main")||[...document.querySelectorAll("main")].find(n=>n.getClientRects().length);
   const container=heading?.closest(".country-home-notes-section")||main||heading?.parentElement;
   if(main){
     const style=getComputedStyle(main);
     if(style.display==="flex"&&style.flexDirection==="row")main.setAttribute("data-daily-tips-page-layout","true");
   }
   if(container&&!section.contains(container)&&section.parentElement!==container)container.append(section);
 }
 async function scan(force=false){
   pending=false;decorateTipCards();const c=context(),key=c?c.country+":"+c.locale:"";
   if(openDialog&&dialogRoute!==currentRoute())closeTip();
   let section=document.querySelector("[data-daily-tips]");
   if(!key){
     section?.remove();currentKey="";controller?.abort();
     document.querySelectorAll("[data-daily-tips-page-layout]").forEach(n=>n.removeAttribute("data-daily-tips-page-layout"));
     return;
   }
   if(loadingKey===key&&!force)return;
   if(section&&currentKey===key&&!force){mountArchive(section);return;}
   controller?.abort();controller=new AbortController();const signal=controller.signal,run=++attempt;
   if(currentKey!==key)section?.remove();
   currentKey=key;loadingKey=key;
   const l=labels[c.locale];
   const backend=base?new URL("https://www."+c.domain+"/"):root;
   try{
     const r=await fetch(new URL("php/daily-tips.php?country="+c.country,backend),{signal,cache:"no-store"});
     if(!r.ok)throw new Error("TIPS_UNAVAILABLE");
     const data=await r.json();if(!Array.isArray(data.articles))throw new Error("TIPS_UNAVAILABLE");
     if(run!==attempt||context()?.country!==c.country)return;
     const previous=document.querySelector("[data-daily-tips]"),fingerprint=JSON.stringify(data);
     if(previous&&previous.dataset.dailyTips===key&&lastData===fingerprint)return;
     lastData=fingerprint;
     section=el("section","","daily-tips");section.id="daily-tips";section.dataset.dailyTips=key;section.lang=c.locale;
     section.append(el("h2",l[0]));
     const cards=el("div","","daily-tips-cards");
     data.articles.forEach(original=>{
       const a=c.cyrl&&original.cyrillic?{...original,...original.cyrillic}:original;
       const card=el("article","","daily-tips-card"),summary=el("button","","daily-tip-open");
       card.id="daily-tip-"+a.id;summary.type="button";summary.setAttribute("aria-haspopup","dialog");
       const img=el("img");img.src=new URL(a.image,backend).href;img.alt=a.imageAlt;img.width=original.width;img.height=original.height;img.loading="lazy";img.decoding="async";
       const date=el("time",new Intl.DateTimeFormat(c.language,{dateStyle:"medium"}).format(new Date(a.date+"T12:00:00Z")));date.dateTime=a.date;
       summary.append(img,date,el("h3",a.title),el("p",a.excerpt));
       const content=el("div","","daily-tips-body");
       a.body.split(/\n\s*\n/).forEach(p=>{p=p.trim();if(!p)return;content.append(el(p.startsWith("## ")?"h4":"p",p.replace(/^## /,"")));});
       content.append(el("small",l[13]));
       const sources=el("div","","daily-tips-sources");sources.append(el("strong",l[11]));
       a.sources.forEach(url=>{if(!/^https:\/\//.test(url))return;const link=el("a",new URL(url).hostname);link.href=url;link.target="_blank";link.rel="noopener noreferrer";sources.append(link);});
       content.append(sources);summary.addEventListener("click",()=>showTip(a,content,c.locale));card.append(summary);cards.append(card);
       if(new URLSearchParams(location.search).get("daily-tip")===a.id&&!openDialog)showTip(a,content,c.locale);
     });
     if(!data.articles.length)section.append(el("p",l[8]));else section.append(cards);
     const old=document.querySelector("[data-daily-tips]");if(old)old.replaceWith(section);
     mountArchive(section);
     if(!previous&&location.hash==="#daily-tips")section.scrollIntoView({block:"start"});
   }catch(e){
     if(e.name==="AbortError"||run!==attempt)return;
     if(document.querySelector("[data-daily-tips]"))return;
     const n=el("section",l[10],"daily-tips");n.dataset.dailyTips=key;mountArchive(n);
   }finally{if(run===attempt)loadingKey="";}
 }
 function colourTitles(){
   for(const n of document.querySelectorAll("h1,h2,h3,a,button")){
     const text=n.textContent.trim();
     if(text.length<95&&/tippek|tipps|\btips\b|savjeti|saveti|савети|совети|nasveti|sfaturi|porady/i.test(text)){
       if(n.dataset.tipTitleOrange!=="true")n.dataset.tipTitleOrange="true";
       let dark=false;
       for(let p=n.parentElement;p;p=p.parentElement){
         const style=getComputedStyle(p),rgb=style.backgroundColor.match(/[\d.]+/g);
         if(style.backgroundImage!=="none"){dark=true;break;}
         if(rgb&&(rgb.length<4||Number(rgb[3])>0.8)){
           dark=(Number(rgb[0])*0.2126+Number(rgb[1])*0.7152+Number(rgb[2])*0.0722)<125;break;
         }
       }
       const colour=dark?"#ff9b32":"#c75b00";
       if(n.style.getPropertyValue("--tips-title-orange")!==colour)n.style.setProperty("--tips-title-orange",colour);
     }
   }
 }
 function queue(){colourTitles();if(pending)return;pending=true;requestAnimationFrame(()=>scan());}
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["lang"]});
 window.addEventListener("hashchange",queue);window.addEventListener("popstate",queue);
 setInterval(()=>{if(!document.hidden&&context())scan(true);},60000);queue();
})();
