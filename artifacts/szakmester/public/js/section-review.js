/* Owner-requested persistent section references; never removes or rearranges content. */
(function () {
  "use strict";
  if(window.SectionReview)return;
  var script=document.currentScript,base=new URL("../",script.src),registry={},current="",entries=[],timer,ready=false,markers={};
  var host=location.hostname.replace(/^www\./,""),storage="section-review-v1:"+host+":"+base.pathname;
  var style=document.createElement("style");
  { var registrationNonce=document.querySelector('meta[name="registration-style-nonce"]'); if(registrationNonce) style.nonce=registrationNonce.content; }
  style.textContent="#section-review-layer{position:fixed;inset:0;pointer-events:none;z-index:9990;overflow:hidden}#section-review-layer .review-number{position:absolute;box-sizing:border-box;background:#fff8df;color:#142a4b;border:1px solid #b19653;border-radius:2px;font:700 11px/15px system-ui,sans-serif;padding:0 4px;white-space:nowrap;pointer-events:none;box-shadow:0 1px 2px #0002}@media print{#section-review-layer{display:none!important}}";
  document.head.appendChild(style);
  // HU home 1.221: use the full available width without replacing flags or links.
  style.textContent+='section[data-hu-wide-sites][data-network-footer-section]>div[data-network-footer-inner],section[data-hu-wide-sites][data-network-footer-section] div[data-network-footer-grid],section[data-hu-wide-sites][aria-labelledby="sister-platforms-heading"]>.container,section[data-hu-wide-sites][aria-labelledby="sister-platforms-heading"]>.container>.grid{width:100%;max-width:none;min-width:0;box-sizing:border-box}';
  style.textContent+='[data-review-layout-shell="home-workflow"]{padding-top:0!important}';
  // Only the audience block containing 1.73–1.79; keep its content and ordering.
  style.textContent+='@media(min-width:1600px){.editorial-audiences>.editorial-shell{width:calc(100% - 32px)!important;max-width:none!important;box-sizing:border-box;margin-inline:auto}}';
  // Only the non-compact home map (1.18); keep every other map and breakpoint intact.
  style.textContent+='@media(min-width:1600px){.hu-map-activity:not(.hu-map-activity--compact){width:calc(100% - 32px);max-width:none}.hu-map-activity:not(.hu-map-activity--compact) .network-map-finder{padding:clamp(22px,1.4vw,36px)}.hu-map-activity:not(.hu-map-activity--compact) .hu-map-activity__overview{gap:clamp(24px,2.5vw,64px)}.hu-map-activity:not(.hu-map-activity--compact) .nmf-map{height:clamp(320px,24vw,520px);max-height:520px}.hu-map-activity:not(.hu-map-activity--compact) .hu-map-activity__table{font-size:clamp(15px,.8vw,18px)}.hu-map-activity:not(.hu-map-activity--compact) .hu-map-activity__table td{font-size:clamp(24px,1.25vw,32px)}.hu-map-activity:not(.hu-map-activity--compact) .nmf-form{gap:clamp(12px,1vw,24px)}}';
  var layer=document.createElement("div");layer.id="section-review-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
  // HU home placement 1.22–1.24 only: responsive image geometry, no font/style changes.
  style.textContent+='@media(min-width:1600px){.hu-map-activity:not(.hu-map-activity--compact)>.managed-banner-slot[data-slot-number="2"]{width:100%;max-width:none;box-sizing:border-box}.hu-map-activity:not(.hu-map-activity--compact)>.managed-banner-slot[data-slot-number="2"]>.managed-banner--editorial{width:100%;max-width:none;min-width:0;min-height:clamp(260px,13vw,440px)}.hu-map-activity:not(.hu-map-activity--compact)>.managed-banner-slot[data-slot-number="2"] .managed-banner__copy{align-self:stretch;align-content:center}.hu-map-activity:not(.hu-map-activity--compact)>.managed-banner-slot[data-slot-number="2"] .managed-banner__media img{object-fit:cover}}';
  function logicalPath(url){
    var p=decodeURI((url.hash.startsWith("#/")?url.hash.slice(1):url.pathname).split("?")[0]),root=base.pathname.replace(/\/$/,"");
    if(root&&(p===root||p.startsWith(root+"/")))p=p.slice(root.length)||"/";
    return p.replace(/\/$/,"")||"/";
  }
  function route(){return logicalPath(location);}
  function area(path){
    if(registry.__menu&&registry.__menu[path])return registry.__menu[path];
    var p=path.toLowerCase().replace(/^\/(?:at|de|hrvatska|slovenija|srbija|bosna|crna-gora|makedonija)(?=\/|$)/,"")||"/";
    if(p==="/"||p==="/index.html")return 1;
    if(/sos|urg|notdienst/.test(p))return 11;
    if(/shop|piac|market|winkel|sklep|trgov|trzn|trž|magazin|piata|pazar/.test(p))return 10;
    if(/munkat-keres|arbeitssuch|werkzoek|caut-(?:loc|de)|szukam-pracy|trazim-posao|tražim-posao|iscem-delo|iščem-delo|baram-rabota/.test(p))return 5;
    if(/mester.*hirdet|handwerker.?anzeigen|anunturi|oglosz|ogłosz|advertenties|oglasi|oglas|annunci/.test(p))return 9;
    if(/kategor|categor|mesterség|mestersegek|meserii|berufe|zawody|profesje|zanati|zanimanja/.test(p))return 2;
    if(/szakmesterek|meseriasi|handwerker|fachleute|fachowcy|mistrzowie|vakmensen|majstori|mojstri|maistori|mestori/.test(p))return 3;
    if(/munkaborze|munka-feladas|auftr|jobs|opdrachten|lucrari|zlecenia|poslovi|dela|raboti/.test(p))return 4;
    if(/tip|trick|trükk|trukk|sfat|porad|savjet|nasvet/.test(p))return 6;
    if(/rolunk|rólunk|uber-uns|über-uns|despre|o-nas|over-ons|o-nama/.test(p))return 7;
    if(/kontakt|contact|kapcsolat/.test(p))return 8;
    if(/shop|piac|market|winkel|sklep|trgov|trzn|trž|magazin|piata|pazar/.test(p))return 10;
    if(/sos|urg|notdienst/.test(p))return 11;
    var pages=registry.__pages||(registry.__pages={});
    if(!pages[path])pages[path]=Math.max(11,...Object.values(pages))+1;
    return pages[path];
  }
  function discoverMenu(){
    var best=null;
    Array.from(document.querySelectorAll("nav,header div,.site-desktop-navigation")).forEach(function(group){
      if(!visible(group))return;
      var paths=[];
      group.querySelectorAll("a[href]").forEach(function(a){
        try{var u=new URL(a.href);if(u.origin!==location.origin)return;var p=logicalPath(u);if(paths.indexOf(p)<0)paths.push(p);}catch(e){}
      });
      if(paths.length<7||paths.length>15)return;
      if(!/^(?:\/|\/(?:at|de|hrvatska|slovenija|srbija|bosna|crna-gora|makedonija))$/.test(paths[0]))return;
      if(!/kategor|categor|mesters|meserii|berufe|zawody|zanati/.test(paths[1]))return;
      if(!/szakmesterek|meseriasi|handwerker|fach|vakmensen|majstor|mojstr|mistrz/.test(paths[2]))return;
      if(!best||paths.length<best.length)best=paths;
    });
    if(best){var menu=registry.__menu||(registry.__menu={});best.forEach(function(p,i){if(!menu[p])menu[p]=i+1;});}
  }
  function visible(el){return !el.closest("[hidden],[aria-hidden=true],dialog:not([open]),#section-review-layer,script,style")&&el.getClientRects().length&&getComputedStyle(el).visibility!=="hidden";}
  var visualBlocks="aside,fieldset,details,figure,video,iframe,ins.adsbygoogle,[role=region],[role=tabpanel],[role=group],[data-review-block],.managed-banner,.banner-region,.banner-card,.listing-ad,.ad-rotator,.sza-trial__creative,.information-guide__frame,.hu-map-activity__overview,[class*='__card'],[class*='-card'],[class*='__panel'],[class*='__step'],[class*='__tile'],[class*='-tile'],[data-testid^='card-']";
  // HU_SECTIONS_ONLY_NUMBERING: other countries keep their existing references.
  function sectionsOnly(){
    return host==="szakmester.hu"||base.pathname==="/szakmester/";
  }
  function sectionRows(){
    if(route()==="/")document.querySelectorAll("[data-home-workflow]").forEach(function(el){
      el.setAttribute("data-review-layout-shell","home-workflow");
      el.removeAttribute("data-review-section");
    });
    var selector="header,nav,footer,section,aside,[role=banner],[role=contentinfo],[role=alert],[data-hu-map-activity],.hero,.direction-hero,.worker-promo,.worker-live,.job-live,.master-search,.site-desktop-navigation,[data-proba-test-ads]";
    var list=Array.from(document.querySelectorAll(selector)).filter(function(el){
      if(!visible(el)||el.closest("dialog,article,form,fieldset"))return false;
      var parent=el.parentElement&&el.parentElement.closest(selector);
      if(parent&&visible(parent))return false;
      var r=el.getBoundingClientRect();return r.width>=100&&r.height>=18;
    });
    return list.map(function(el,index){
      return {el:el,key:"section-only:"+index,tag:el.tagName.toLowerCase(),identity:el.id||"",
        title:(el.querySelector("h1,h2,h3")?.textContent||el.getAttribute("aria-label")||el.tagName.toLowerCase()).replace(/\s+/g," ").trim().slice(0,120)};
    }).sort(function(a,b){
      if(a.tag==="footer"&&b.tag!=="footer")return 1;
      if(b.tag==="footer"&&a.tag!=="footer")return -1;
      return a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;
    });
  }
  function collect(){
    if(sectionsOnly())return sectionRows();
    var list=Array.from(document.querySelectorAll("header,nav,footer,section,form,article,[data-hu-map-activity],.hero,.direction-hero,.direction-hero__column,.worker-promo,.worker-live,.job-live,.master-search,.site-desktop-navigation,[data-proba-test-ads],[role=banner],[role=contentinfo],[role=alert],#root>div>div,"+visualBlocks));
    document.querySelectorAll("h1,h2,h3,h4").forEach(function(heading){
      var block=heading.parentElement;
      if(block&&block.tagName==="DIV"&&block.children.length>1&&!block.closest("nav,#section-review-layer"))list.push(block);
    });
    list=Array.from(new Set(list));
    list=list.filter(function(el){
      if(!visible(el))return false;
      // One reference per community card; its body/form are not separate content.
      if(el.closest(".community-card")&&!el.matches(".community-card"))return false;
      if(route()==="/"&&el.matches("[data-home-workflow]")){
        if(el.getAttribute("data-review-layout-shell")!=="home-workflow")el.setAttribute("data-review-layout-shell","home-workflow");
        if(el.hasAttribute("data-review-section"))el.removeAttribute("data-review-section");
        return false;
      }
      if(el.classList.contains("network-map-finder")&&el.closest("[data-hu-map-activity]"))return false;
      if(el.tagName==="DIV"&&!el.matches("[data-hu-map-activity],.hero,.direction-hero,.worker-promo,.worker-live,.job-live,.master-search,.site-desktop-navigation,"+visualBlocks)&&el.querySelector("header,main,footer,section"))return false;
      var r=el.getBoundingClientRect();return r.width>=(el.classList.contains("direction-hero__column")?40:100)&&r.height>=18;
    });
    var duplicates={};
    return list.map(function(el){
      var tag=el.tagName.toLowerCase(),data=el.dataset;
      var identity=el.id||data.testid||data.masterId||data.probaKind||data.workerId||data.promoId||"";
      var classes=Array.from(el.classList).filter(function(c){return /^[a-z][a-z0-9_-]+$/i.test(c)&&!/^py-|^mt-|^bg-|^text-|^border-|^relative$|^overflow-|^w-|^p-|^is-|^active$|^selected$/.test(c);}).join(".");
      var title=tag==="article"?"Hirdetés":(el.querySelector("h1,h2,h3,legend")?.textContent||"").replace(/\s+/g," ").trim().slice(0,120);
      var key=tag+"|"+identity+"|"+classes+"|"+title;
      var n=duplicates[key]||0;duplicates[key]=n+1;key+="|"+n;
      return {el:el,key:key,title:title||tag,tag:tag,identity:identity};
    }).sort(function(a,b){if(a.tag==="footer"&&b.tag!=="footer")return 1;if(b.tag==="footer"&&a.tag!=="footer")return -1;return a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;});
  }
  function remember(){try{localStorage.setItem(storage,JSON.stringify(registry));}catch(e){/* Storage is optional; server references remain authoritative. */}}
  function positionHomeAudience(){
    if(route()!=="/")return;
    var audience=document.querySelector(".editorial-audiences"),tips=document.getElementById("home-tips-sticky");
    if(!audience||!tips||audience.parentNode!==tips.parentNode)return;
    if(audience.nextElementSibling!==tips)tips.parentNode.insertBefore(audience,tips);
  }
  function positionHomeLatestMasters(){
    if(route()!=="/"||(host!=="szakmester.hu"&&base.pathname!=="/szakmester/"))return;
    var latest=Array.from(document.querySelectorAll("section.editorial-top:not(.hu-home-workers)")).find(visible),news=Array.from(document.querySelectorAll("section.promotions-editorial")).find(visible);
    if(!latest||!news||latest.parentNode!==news.parentNode)return;
    if(latest.getAttribute("data-review-section")!=="1.81")latest.setAttribute("data-review-section","1.81");
    if(news.getAttribute("data-review-section")!=="1.50")news.setAttribute("data-review-section","1.50");
    var workers=document.querySelector("section.hu-home-workers");
    if(workers&&workers.parentNode===latest.parentNode&&workers.getAttribute("data-review-section")!=="1.180")workers.setAttribute("data-review-section","1.180");
    if(latest.hasAttribute("data-hu-latest-before-news")&&(latest.compareDocumentPosition(news)&Node.DOCUMENT_POSITION_FOLLOWING))return;
    latest.setAttribute("data-hu-latest-before-news","");
    if(latest.nextElementSibling!==news)news.parentNode.insertBefore(latest,news);
  }
  function extendHomeInsurance(){
    if(route()!=="/"||(host!=="szakmester.hu"&&base.pathname!=="/szakmester/"))return;
    var heading=document.getElementById("insurance-heading")||Array.from(document.querySelectorAll("h2")).find(function(n){return /Védett\s+szakember|Biztosítás\s*mindenkinek/i.test(n.textContent||"");});
    var column=heading&&heading.parentElement;
    if(!column)return;
    // Update the primary message even when the residential supplement exists.
    // Preserve React-owned nodes, heading styles and the original enquiry form.
    if(/Védett\s+szakember/i.test(heading.textContent||"")){
      var titleWalker=document.createTreeWalker(heading,4),titleNode;
      while((titleNode=titleWalker.nextNode())){
        var nextTitle=titleNode.nodeValue.replace(/Védett\s+szakember\s*=?\s*/gi,"Biztosítás ").replace(/sikeres\s+vállalkozás/gi,"mindenkinek");
        if(nextTitle!==titleNode.nodeValue)titleNode.nodeValue=nextTitle;
      }
    }
    var description=Array.from(column.children).find(function(n){return n.tagName==="P";});
    if(description&&/Felelősségbiztosítás nélkül|kockára teszi.*vállalkozását/i.test(description.textContent||"")){
      var inclusive="Biztosítási lehetőségek mindenkinek: magánszemélyeknek, családoknak, mestereknek és vállalkozásoknak. Legyen szó lakossági vagy vállalkozói biztosításról, tájékozódjon, és kérjen ingyenes, személyre szabott ajánlatot!";
      var copyWalker=document.createTreeWalker(description,4),copyNodes=[],copyNode;
      while((copyNode=copyWalker.nextNode()))copyNodes.push(copyNode);
      if(copyNodes.length){copyNodes[0].nodeValue=inclusive;for(var i=1;i<copyNodes.length;i++)copyNodes[i].nodeValue="";}
      else description.textContent=inclusive;
    }
    if(column.querySelector("[data-hu-insurance-residential]"))return;
    if(!description)return;
    var box=document.createElement("div");box.setAttribute("data-hu-insurance-residential","");
    box.style.cssText="margin:24px 0;max-width:32rem;border-left:2px solid #fbbf24;padding-left:20px;color:#bfdbfe;line-height:1.75";
    var title=document.createElement("h3");title.textContent="Lakossági biztosítás mindenkinek";title.style.cssText="margin:0 0 12px;font-size:20px;font-weight:700;color:white";
    var intro=document.createElement("p");intro.style.cssText="margin:0 0 12px";
    intro.textContent="A megfelelő védelem nemcsak szakembereknek és vállalkozásoknak fontos. Magánszemélyek és családok is tájékozódhatnak itt a lakossági biztosításokról: házra, lakásra, vagyontárgyakra, gépjárműre, valamint élet- és egészségbiztosításra is kérhet tájékoztatást.";
    var offer=document.createElement("p");offer.style.margin="0";
    var strong=document.createElement("strong");strong.textContent="Tájékozódjon, és kérjen ingyenes ajánlatot!";strong.style.color="white";
    offer.append(strong,document.createTextNode(" Az itt található űrlapon válassza ki az Önt érdeklő biztosítást, és adja meg elérhetőségét. Az ingyenes ajánlatkérés minden érdeklődő számára elérhető, nem csak szakembereknek és vállalkozásoknak."));
    box.append(title,intro,offer);description.after(box);
  }
  function removeHomeInformation(){
    if(route()!=="/"||(host!=="szakmester.hu"&&base.pathname!=="/szakmester/"))return;
    document.querySelectorAll('section[data-public-member-parity="home-workers"],section[data-public-member-parity="home-masters"]').forEach(function(section){section.remove();});
    document.querySelectorAll("section.editorial-categories").forEach(function(section){
      var title=section.querySelector("h2");
      if(section.getAttribute("data-review-section")==="1.205"||(title&&(title.textContent||"").trim()==="Szakmakategóriák"))section.remove();
    });
    document.querySelectorAll("section.editorial-information").forEach(function(section){
      var title=section.querySelector("h2");
      if(section.getAttribute("data-review-section")==="1.210"||(title&&(title.textContent||"").trim()==="A részletek is számítanak."))section.remove();
    });
  }
  function widenHomeSites(){
    var enabled=route()==="/"&&(host==="szakmester.hu"||base.pathname==="/szakmester/");
    document.querySelectorAll('section[data-network-footer-section],section[aria-labelledby="sister-platforms-heading"]').forEach(function(section){
      if(enabled){if(!section.hasAttribute("data-hu-wide-sites"))section.setAttribute("data-hu-wide-sites","");}
      else if(section.hasAttribute("data-hu-wide-sites"))section.removeAttribute("data-hu-wide-sites");
    });
  }
  widenHomeSites();
  function scan(reset){
    widenHomeSites();
    if(!ready)return;
    removeHomeInformation();
    positionHomeAudience();
    positionHomeLatestMasters();
    extendHomeInsurance();
    discoverMenu();
    var path=route(),prefix=String(area(path)),key=path,rows=collect(),saved=registry[key]||{page:prefix,blocks:{}};
    if(reset)saved={page:prefix,blocks:{}};
    if(sectionsOnly()){
      saved={page:prefix,blocks:{}};
      rows.forEach(function(row,index){
        row.id=prefix+"."+(index+1);
        row.el.setAttribute("data-review-visible-section",row.id);
        saved.blocks[row.key]={number:index+1,title:row.title,tag:row.tag,identity:row.identity};
      });
      registry[key]=saved;entries=rows;current=path;remember();draw();return;
    }
    var next=Math.max(0,...Object.values(saved.blocks).map(function(v){return v.number;}))+1;
    rows.forEach(function(row){
      var pinned=row.el.getAttribute("data-review-section"),number;
      if(pinned&&pinned.startsWith(prefix+"."))number=Number(pinned.slice(prefix.length+1));
      if(number)next=Math.max(next,number+1);
      if(!saved.blocks[row.key])saved.blocks[row.key]={number:number||next++,title:row.title,tag:row.tag,identity:row.identity};
      else if(number)saved.blocks[row.key].number=number;
      var record=saved.blocks[row.key];row.id=prefix+"."+record.number;
      row.el.setAttribute("data-review-section",row.id);
    });
    registry[key]=saved;entries=rows;current=path;remember();draw();
  }
  function draw(){
    // HU: numbering is retired; retain the metadata required by existing layouts.
    if(sectionsOnly())return;
    var fragment=document.createDocumentFragment(),positions=[],shown={};
    entries.forEach(function(row){
      if(!row.el.isConnected||!visible(row.el))return;
      var r=row.el.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
      var x=r.left+4,y=r.top+2;
      for(var i=0;i<positions.length;i++)if(Math.abs(positions[i].x-x)<55&&Math.abs(positions[i].y-y)<16)y=positions[i].y+16;
      positions.push({x:x,y:y});
      shown[row.id]=true;
      var badge=markers[row.id];
      if(!badge){badge=document.createElement("span");badge.className="review-number";badge.textContent=row.id;markers[row.id]=badge;fragment.appendChild(badge);}
      badge.style.display="block";badge.style.left=x+"px";badge.style.top=y+"px";
    });
    Object.keys(markers).forEach(function(id){if(!shown[id])markers[id].style.display="none";});
    if(fragment.childNodes.length)layer.appendChild(fragment);
  }
  function schedule(){if(timer)return;timer=setTimeout(function(){timer=null;scan(false);},150);}
  window.SectionReview={classify:area,snapshot:function(){scan(false);return JSON.parse(JSON.stringify(registry));},freeze:function(){entries.forEach(function(r){r.el.removeAttribute("data-review-section");});scan(true);return this.snapshot();},page:function(){return {route:current,page:area(route()),sections:entries.map(function(r){return {id:r.id,title:r.title,key:r.key};})};}};
  try{registry=JSON.parse(localStorage.getItem(storage)||"{}");}catch(e){registry={};}
  fetch(new URL("data/section-review.json",base),{cache:"no-store"}).then(function(r){if(!r.ok)throw Error("registry");return r.json();}).then(function(data){Object.assign(registry,data.routes||{});}).catch(function(){/* New routes get deterministic initial references until their baseline is published. */}).finally(function(){
    setTimeout(function(){ready=true;scan(false);new MutationObserver(function(mutations){if(mutations.some(function(m){return !layer.contains(m.target)&&m.target!==layer;}))schedule();}).observe(document.body,{childList:true,subtree:true});},400);
  });
  addEventListener("scroll",draw,{passive:true});addEventListener("resize",schedule);addEventListener("hashchange",schedule);addEventListener("popstate",schedule);
  document.addEventListener("load",schedule,true);document.addEventListener("toggle",schedule,true);document.addEventListener("click",schedule,true);
})();

/* HU homepage daily-tips gallery enhancement. Two important-tip rows; full archive unchanged. */
(() => {
  "use strict";
  if (window.__huHomeTipsGalleryInstalled) return;
  const script = document.currentScript;
  const basePath = script?.src ? new URL("../", script.src).pathname.replace(/\/$/, "") : "";
  if (!/(^|\.)szakmester\.hu$/.test(location.hostname) && basePath !== "/szakmester" && script?.dataset.preview !== "hu") return;
  window.__huHomeTipsGalleryInstalled = true;
  const style = document.createElement("style");
  style.dataset.huHomeTipsGalleryStyle = "true";
  style.textContent = `
    html[data-hu-home-tips-two-rows] .sn-section .sn-grid{display:none!important}
    html[data-hu-home-tips-two-rows] #daily-tips>h2{display:none}
    #daily-tips[data-hu-home-gallery]{width:calc(100% - 32px);max-width:none;box-sizing:border-box;margin:20px auto;padding:clamp(12px,2vw,28px)}
    #daily-tips[data-hu-home-gallery] .daily-tips-cards{display:grid!important;grid-template-columns:repeat(var(--hu-tips-columns,2),minmax(0,1fr))!important;gap:clamp(10px,1.2vw,20px)}
    #daily-tips[data-hu-home-gallery] .daily-tips-card{display:flex;flex-direction:column;align-self:start;min-width:0;min-height:0!important;width:100%!important;height:auto!important;max-width:none!important;aspect-ratio:1/1!important;box-sizing:border-box;overflow:hidden;container-type:inline-size}
    #daily-tips[data-hu-home-gallery] .daily-tips-card[data-hu-home-offpage],
    #daily-tips[data-hu-home-gallery] .daily-tips-card[hidden]{display:none!important}
    #daily-tips[data-hu-home-gallery] .daily-tip-open{display:grid;grid-template-rows:minmax(0,1fr) auto auto auto;gap:clamp(2px,1cqw,6px);flex:1;min-height:0;width:100%;height:auto!important;box-sizing:border-box;padding:clamp(6px,3cqw,16px);overflow:hidden}
    #daily-tips[data-hu-home-gallery] .daily-tip-open img{display:block;min-height:0;width:100%;height:100%!important;max-height:100%;aspect-ratio:auto;object-fit:contain;margin:0}
    #daily-tips[data-hu-home-gallery] time{font-size:clamp(9px,3.5cqw,12px);line-height:1.15;margin:0}
    #daily-tips[data-hu-home-gallery] h3{font-size:clamp(12px,5cqw,19px);line-height:1.2;overflow-wrap:anywhere;margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    #daily-tips[data-hu-home-gallery] p{font-size:clamp(10px,4cqw,14px);line-height:1.3;overflow-wrap:anywhere;margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    #daily-tips[data-hu-home-gallery] .hu-tip-permalink{flex:none;font-size:clamp(10px,4cqw,13px);line-height:1.25;margin:0 clamp(6px,3cqw,16px) clamp(6px,3cqw,16px)}
    .hu-home-tips-more{display:inline-block;margin-top:20px;color:inherit;text-decoration:underline;text-underline-offset:3px}
    .hu-home-tips-more:focus-visible{outline:3px solid #e87924;outline-offset:3px}
  `;
  const nonce = script?.nonce || document.querySelector("script[nonce]")?.nonce;
  if (nonce) style.nonce = nonce;
  document.head.append(style);
  let section = null, grid = null, originals = [], more = null, queued = false;
  function isHome() {
    let route = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/+$/, "");
    if (basePath && (route === basePath || route.startsWith(basePath + "/"))) route = route.slice(basePath.length);
    return route === "" || route === "/" || route === "/index.html";
  }
  function columns() {
    if (window.matchMedia("(min-width: 2400px)").matches) return 10;
    if (window.matchMedia("(min-width: 1920px)").matches) return 6;
    if (window.matchMedia("(min-width: 1440px)").matches) return 5;
    if (window.matchMedia("(min-width: 1200px)").matches) return 4;
    if (window.matchMedia("(min-width: 768px)").matches) return 3;
    if (window.matchMedia("(min-width: 380px)").matches) return 2;
    return 1;
  }
  function release() {
    document.documentElement.removeAttribute("data-hu-home-tips-two-rows");
    if (section) section.removeAttribute("data-hu-home-gallery");
    for (const card of originals) {
      card.removeAttribute("data-hu-home-offpage");
      if (card.parentElement === grid) grid.append(card);
    }
    more?.remove();
    section = grid = more = null;
    originals = [];
  }
  function archiveUrl() {
    for (const a of document.querySelectorAll("a[href]")) {
      try {
        const u = new URL(a.href, location.href);
        if (u.origin === location.origin && /\/tippek-trukkok(?:[?#]|$)/.test(u.hash || u.pathname)) return u.href;
      } catch (_) {}
    }
    return new URL((basePath || "") + "/tippek-trukkok", location.origin).href;
  }
  function sync() {
    queued = false;
    if (!isHome()) { if (section) release(); return; }
    const next = document.querySelector("#daily-tips[data-daily-tips]");
    const nextGrid = next?.querySelector(".daily-tips-cards");
    if (!nextGrid || !nextGrid.querySelector("article.daily-tips-card")) { if (section) release(); return; }
    if (next !== section || nextGrid !== grid) {
      if (section) release();
      section = next; grid = nextGrid;
      originals = [...grid.querySelectorAll("article.daily-tips-card")];
    } else {
      originals = originals.filter(c => c.parentElement === grid);
      for (const c of grid.querySelectorAll("article.daily-tips-card")) if (!originals.includes(c)) originals.push(c);
    }
    section.setAttribute("data-hu-home-gallery", "true");
    document.documentElement.setAttribute("data-hu-home-tips-two-rows", "");
    const count = columns(), size = count * 2;
    grid.style.setProperty("--hu-tips-columns", String(count));
    const ids = window.HuPublicRepair?.importantTipIds?.() || [];
    const rank = new Map(ids.map((id, index) => [String(id).replace(/^daily-tip-/, ""), index]));
    const ordered = originals.slice().sort((a,b) =>
      (rank.get(a.id.replace(/^daily-tip-/, "")) ?? Infinity) - (rank.get(b.id.replace(/^daily-tip-/, "")) ?? Infinity));
    let visible = 0;
    ordered.forEach((card, index) => {
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] || null);
      const hide = card.hidden || visible >= size;
      if (!hide) visible++;
      if (card.hasAttribute("data-hu-home-offpage") !== hide) card.toggleAttribute("data-hu-home-offpage", hide);
    });
    const badge = document.querySelector(".sn-section .sn-demo-badge");
    if (badge && badge.textContent !== "Kiemelt, fontos tippek") badge.textContent = "Kiemelt, fontos tippek";
    if (!more?.isConnected) {
      more = document.createElement("a"); more.className = "hu-home-tips-more";
      more.textContent = "További tippek a Tippek és trükkök kategóriában";
      more.href = archiveUrl(); grid.after(more);
    }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(sync); } }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
  for (const name of ["hashchange", "popstate", "resize", "hu-tips-feed-ready"]) window.addEventListener(name, schedule);
  sync();
})();


/* HU home: relocate the original, explicitly labeled test listings, never clone members. */
(() => {
  "use strict";
  if (window.__huHomeMastersStrip) return;
  const script = document.currentScript;
  const base = script?.src ? new URL("../", script.src).pathname.replace(/\/$/, "") : "";
  if (!/(^|\.)szakmester\.hu$/.test(location.hostname) && base !== "/szakmester") return;
  window.__huHomeMastersStrip = true;

  const scope = "section[data-hu-home-masters-strip]";
  const style = document.createElement("style");
  { var registrationNonce=document.querySelector('meta[name="registration-style-nonce"]'); if(registrationNonce) style.nonce=registrationNonce.content; }
  style.textContent = `
    ${scope}{width:calc(100% + var(--hu-strip-left,0px) + var(--hu-strip-right,0px));max-width:none;box-sizing:border-box;padding:clamp(10px,1vw,20px);margin:24px 0;margin-left:calc(-1 * var(--hu-strip-left,0px));margin-right:calc(-1 * var(--hu-strip-right,0px))}
    ${scope} .proba-section-head{background:transparent!important;color:#172c49!important}
    ${scope} .proba-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1vw,16px);align-items:stretch}
    ${scope} .proba-card{display:flex;flex-direction:column;flex-wrap:nowrap;min-width:0;padding:clamp(8px,.8vw,14px);gap:8px}
    ${scope} .proba-card[data-hu-master-offpage]{display:none!important}
    ${scope} .proba-card>.proba-badge{flex-basis:auto;align-self:flex-start;max-width:100%}
    ${scope} .proba-picture{width:clamp(58px,5vw,96px);height:clamp(62px,5.3vw,104px);flex:none;align-self:center;object-fit:contain}
    ${scope} .proba-card-content{min-width:0;flex:none;width:100%}
    ${scope} .proba-card h3{font-size:clamp(14px,1.1vw,20px);line-height:1.3;overflow-wrap:anywhere}
    ${scope} .proba-card p{font-size:clamp(11px,.85vw,14px);line-height:1.45}
    ${scope} .proba-button{box-sizing:border-box;width:100%;max-width:100%;min-width:0;padding:8px 6px;font-size:clamp(11px,.8vw,13px)}
    ${scope} .hu-home-masters-controls{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap}
    ${scope} .hu-home-masters-controls[hidden]{display:none!important}
    ${scope} .hu-home-masters-controls p{margin:0 auto 0 0;font-size:13px}
    ${scope} .hu-home-masters-controls button{background:white;color:inherit;border:1px solid currentColor;padding:7px 12px;min-height:38px;font:inherit;cursor:pointer}
    ${scope} .hu-home-masters-controls button:focus-visible{outline:3px solid #e87924;outline-offset:3px}
    @media(min-width:480px){${scope} .proba-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(min-width:768px){${scope} .proba-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
    @media(min-width:1200px){${scope} .proba-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}
    @media(min-width:1920px){${scope} .proba-grid{grid-template-columns:repeat(6,minmax(0,1fr))}}
  `;
  document.head.append(style);
  let section = null, grid = null, cards = [], page = 0, controls = null, status = null, previous = null, next = null, scheduled = false;

  function home() {
    let path = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/$/, "") || "/";
    if (base && (path === base || path.startsWith(base + "/"))) path = path.slice(base.length) || "/";
    return path === "/" || path === "/index.html";
  }
  function count() {
    const w = innerWidth;
    return w >= 1920 ? 6 : w >= 1200 ? 5 : w >= 768 ? 4 : w >= 480 ? 3 : 2;
  }
  function render() {
    if (!section) return;
    const size = count(), pages = Math.max(1, Math.ceil(cards.length / size));
    page = Math.min(page, pages - 1);
    const start = Math.max(0, Math.min(page * size, cards.length - size));
    cards.forEach((card, index) => {
      const hide = index < start || index >= start + size;
      if (card.hasAttribute("data-hu-master-offpage") !== hide) card.toggleAttribute("data-hu-master-offpage", hide);
    });
    if (controls.hidden !== (pages === 1)) controls.hidden = pages === 1;
    previous.disabled = page === 0;
    next.disabled = page >= pages - 1;
    const label = `${start + 1}–${Math.min(start + size, cards.length)} / ${cards.length} próbahirdetés`;
    if (status.textContent !== label) status.textContent = label;
  }
  function release() {
    cards.forEach(card => card.removeAttribute("data-hu-master-offpage"));
    section?.removeAttribute("data-hu-home-masters-strip");
    controls?.remove();
    section = grid = controls = status = previous = next = null;
    cards = []; page = 0;
  }
  function parent() {
    const map = document.querySelector(".hu-map-activity:not(.hu-map-activity--compact),[data-hu-map-react]");
    return map?.querySelector(":scope > .network-map-finder") || map;
  }
  function prepare(original,holder) {
    // The original renderer mounts once, here, before the first paint. This
    // enhancement never reparents the section in response to DOM observations.
    const geometry = getComputedStyle(holder);
    for (const [side,padding,border] of [["left","paddingLeft","borderLeftWidth"],["right","paddingRight","borderRightWidth"]]) {
      const value = ((parseFloat(geometry[padding]) || 0) + (parseFloat(geometry[border]) || 0)) + "px";
      if (original.style.getPropertyValue("--hu-strip-"+side) !== value) original.style.setProperty("--hu-strip-"+side, value);
    }
    const currentGrid = original.querySelector(".proba-grid");
    if (!currentGrid) return;
    if (original !== section || grid !== currentGrid) {
      if (section) release();
      section = original; grid = currentGrid;
      cards = [...grid.querySelectorAll(".proba-card")];
      section.setAttribute("data-hu-home-masters-strip", "true");
      controls = document.createElement("div");
      controls.className = "hu-home-masters-controls";
      controls.setAttribute("aria-label", "Próbahirdetések lapozása");
      status = document.createElement("p"); status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      previous = document.createElement("button"); previous.type = "button"; previous.textContent = "Előző";
      previous.setAttribute("aria-label", "Előző próbahirdetések");
      next = document.createElement("button"); next.type = "button"; next.textContent = "Következő";
      next.setAttribute("aria-label", "Következő próbahirdetések");
      previous.addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
      next.addEventListener("click", () => { page++; render(); });
      controls.append(status, previous, next); grid.after(controls);
    }
    render();
  }
  function activate() {
    if (!home()) { if (section) release(); return; }
    const original = document.querySelector("section.proba-test-ads[data-proba-test-ads]");
    if (!original) { if (section && !section.isConnected) release(); return; }
    prepare(original,original.parentElement);
  }
  window.HuHomeMastersStrip = { parent, prepare };
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; activate(); }, 80);
  }
  new MutationObserver(records => {
    if (records.some(record => record.type === "attributes" && (!section || !section.isConnected) &&
      ["1.22","1.227"].includes(record.target.getAttribute("data-review-section")))) schedule();
    else if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
      node instanceof Element && !node.closest("#section-review-layer") &&
      (node.matches(".proba-test-ads,.proba-grid,.managed-banner-slot,.hu-map-activity,[data-hu-map-react]") ||
       node.querySelector(".proba-test-ads,.proba-grid,.hu-map-activity,[data-hu-map-react]"))))) schedule();
    else if (section && !section.isConnected) schedule();
  }).observe(document.body, { childList: true, subtree: true, attributes:true, attributeFilter:["data-review-section"] });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  addEventListener("resize", schedule, { passive: true });
  activate();
})();

/* Owner-approved HU public page widths. No content, order, IDs or controls change. */
(function(){
  "use strict";
  var version="hu-public-responsive-widths-20261019-3";
  if(window.HuPublicFluidWidths&&window.HuPublicFluidWidths.version===version)return;
  var script=document.currentScript;
  var base=script&&script.src?new URL("../",script.src).pathname:"";
  var hu=location.hostname.replace(/^www\./,"")==="szakmester.hu"||base==="/szakmester/";
  if(!hu)return;
  document.querySelectorAll("style[data-hu-public-width-style]").forEach(function(node){node.remove();});
  var style=document.createElement("style");
  { var registrationNonce=document.querySelector('meta[name="registration-style-nonce"]'); if(registrationNonce) style.nonce=registrationNonce.content; }
  style.setAttribute("data-hu-public-width-style","");
  var scope="html[data-hu-fluid-public] ";
  var containers=[
    ".container",
    ".mx-auto[class*='max-w-']",
    "main.prose","article.prose","section.prose",
    ".banner-region__list",
    "section[data-network-footer-section]>div[data-network-footer-inner]",
    "section[data-network-footer-section] div[data-network-footer-grid]"
  ];
  var shells=[
    ".editorial-shell",".community-suggestions-mount",".community-suggestions",".hu-service-guide",
    ".information-guide",".context-routes",".proba-test-ads",
    ".tyre-guide",".daily-tips",".country-home-notes-section",".master-suite-footer-explainer",".mb2b-wrap",
    ".hu-map-activity",".sos-shell",".sm-wrap",".sm-topbar-inner",
    ".master-search__hero-inner",".master-search__body",
    ".job-search__hero-inner",".job-search__body",".job-search__shell",".job-search__container",
    ".worker-search__hero-inner",".worker-search__body",".worker-search__shell",".worker-search__container",".jst-wrap",
    ".worker-promo__inner",".worker-live__inner",".job-live__inner"
  ];
  var innerContent=[
    ".information-guide__free",".community-suggestions__header",
    ".community-suggestions__header>p",".information-guide__copy>p",
    ".direction-hero__story p",".master-search__intro",".jst-quiz-hero-copy",".sos-hero-copy"
  ];
  // Keep dialogs, account/editor layouts, embedded adverts and inner form fields
  // at their existing usable widths; only public section/layout shells expand.
  var exclude=':not(:where(dialog *,[role="dialog"] *,form *,article *,#networkAdEditor *,[data-hu-home-masters-strip]))';
  function selectors(list){return list.map(function(s){return scope+s+exclude;}).join(",");}
  // Tailwind's important utilities are layered. Unlayered !important rules lose
  // to them; use the existing first layer for this explicitly approved override.
  style.textContent="@layer theme{"+
    selectors(containers)+"{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    selectors(shells)+"{width:calc(100% - 32px)!important;max-width:none!important;min-width:0;box-sizing:border-box;margin-inline:auto!important}"+
    selectors(innerContent)+"{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    // This is absolutely positioned: auto width must keep BOTH responsive insets.
    scope+".direction-hero__story,"+scope+".category-scenes__feature-copy{width:auto!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".worker-search__field.worker-search__keyword{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".sza-trial__body{max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".banner-region:not(.banner-region--floating){width:100%!important;max-width:none!important;padding-inline:16px!important;box-sizing:border-box}"+
    scope+".banner-region:not(.banner-region--floating)>.banner-region__list>.banner-card{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".managed-banner-slot>.managed-banner--editorial{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".community-suggestions-mount>.community-suggestions{width:100%!important}"+
    scope+".sos-app{padding-inline:0!important}"+
    "}";
  document.head.appendChild(style);
  function apply(){
    var path=(location.hash.startsWith("#/")?location.hash.slice(1):location.pathname).split("?")[0];
    var enabled=/(?:^|\/)regisztracio(?:\/|$)/i.test(path)||!/(?:^|\/)(?:admin|master|dashboard|fiokom|mesterfiok|mester-fiok)(?:\/|$)/i.test(path);
    if(enabled)document.documentElement.setAttribute("data-hu-fluid-public","");
    else document.documentElement.removeAttribute("data-hu-fluid-public");
    return enabled;
  }
  window.HuPublicFluidWidths={apply:apply,version:version};
  apply();addEventListener("hashchange",apply);addEventListener("popstate",apply);
})();
