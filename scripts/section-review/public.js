/* Owner-requested persistent section references; never removes or rearranges content. */
(function () {
  "use strict";
  if(window.SectionReview)return;
  var script=document.currentScript,base=new URL("../",script.src),registry={},current="",entries=[],timer,ready=false,markers={};
  var host=location.hostname.replace(/^www\./,""),storage="section-review-v1:"+host+":"+base.pathname;
  var style=document.createElement("style");
  style.textContent="#section-review-layer{position:fixed;inset:0;pointer-events:none;z-index:9990;overflow:hidden}#section-review-layer .review-number{position:absolute;box-sizing:border-box;background:#fff8df;color:#142a4b;border:1px solid #b19653;border-radius:2px;font:700 11px/15px system-ui,sans-serif;padding:0 4px;white-space:nowrap;pointer-events:none;box-shadow:0 1px 2px #0002}@media print{#section-review-layer{display:none!important}}";
  document.head.appendChild(style);
  style.textContent+='[data-review-layout-shell="home-workflow"]{padding-top:0!important}';
  var layer=document.createElement("div");layer.id="section-review-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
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
  function collect(){
    var list=Array.from(document.querySelectorAll("header,nav,footer,section,form,article,[data-hu-map-activity],.hero,.direction-hero,.direction-hero__column,.worker-promo,.worker-live,.job-live,.master-search,.site-desktop-navigation,[data-proba-test-ads],[role=banner],[role=contentinfo],[role=alert],#root>div>div,"+visualBlocks));
    document.querySelectorAll("h1,h2,h3,h4").forEach(function(heading){
      var block=heading.parentElement;
      if(block&&block.tagName==="DIV"&&block.children.length>1&&!block.closest("nav,#section-review-layer"))list.push(block);
    });
    list=Array.from(new Set(list));
    list=list.filter(function(el){
      if(!visible(el))return false;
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
  function scan(reset){
    if(!ready)return;
    discoverMenu();
    var path=route(),prefix=String(area(path)),key=path,rows=collect(),saved=registry[key]||{page:prefix,blocks:{}};
    if(reset)saved={page:prefix,blocks:{}};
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
