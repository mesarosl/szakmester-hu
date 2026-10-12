/* Repair mobile access to existing native navigation without rebuilding React
   headers (legacy page-repair observers can loop after their menu re-render). */
(function installMobileNavigation() {
  "use strict";
  if(!document.body){document.addEventListener("DOMContentLoaded",installMobileNavigation,{once:true});return;}
  if(window.PlatformMobileNavigationInstalled)return;
  window.PlatformMobileNavigationInstalled=true;
  if(/(^|\/)admin(?:\/|$)/i.test(location.pathname))return;
  const mobile=()=>matchMedia("(max-width:1023px)").matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const captions={hu:["Menü","Menü bezárása"],ro:["Meniu","Închide meniul"],pl:["Menu","Zamknij menu"],nl:["Menu","Menu sluiten"],at:["Menü","Menü schließen"],de:["Menü","Menü schließen"],hr:["Izbornik","Zatvori izbornik"],rs:["Meni","Zatvori meni"],si:["Meni","Zapri meni"],ba:["Meni","Zatvori meni"],me:["Meni","Zatvori meni"],mk:["Мени","Затвори мени"]};
  const aliases={hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","bosna-hercegovina":"ba","crna-gora":"me",crnagora:"me",makedonija:"mk","severna-makedonija":"mk","sjeverna-makedonija":"mk"};
  function currentCountry(){
    const hash=location.hash.replace(/^#/,""),route=new URL(hash.startsWith("/")?hash:location.pathname+location.search,location.origin);
    const prefix=route.pathname.split("/").filter(Boolean)[0],requested=route.searchParams.get("country")||new URLSearchParams(location.search).get("country")||prefix;
    return aliases[requested]||(captions[requested]?requested:({"szakmester.hu":"hu","masterbun.ro":"ro","dobrymistrz.pl":"pl","werkbijons.eu":"nl","fachmeister.eu":"at","mojmajstor.eu":"hr"})[location.hostname.replace(/^www\./,"")]||"hu");
  }
  function caption(){
    const hash=location.hash.replace(/^#/,""),route=new URL(hash.startsWith("/")?hash:location.pathname+location.search,location.origin);
    const prefix=route.pathname.split("/").filter(Boolean)[0],host=location.hostname.replace(/^www\./,"");
    const requested=route.searchParams.get("country")||new URLSearchParams(location.search).get("country")||prefix;
    const code=currentCountry();
    return code==="rs"&&(document.documentElement.lang.toLowerCase().includes("cyrl")||route.searchParams.get("script")==="cyr")?["Мени","Затвори мени"]:captions[code];
  }
  function navigation(){
    const code=currentCountry();
    const candidates=[...new Set(document.querySelectorAll("header nav,.site-nav,.mb-nav,.nav,.site-desktop-navigation,.site-mobile-nav,#mb-mobile-nav,#mobile-navigation,nav"))].filter(nav=>!nav.closest("footer")&&nav.querySelectorAll("a[href]").length>=5);
    function score(nav){
      let points=nav.closest("header")?.getBoundingClientRect().width>0?20:0;
      for(const a of nav.querySelectorAll("a[href]")){
        const url=new URL(a.href,location.href),prefix=(url.hash.startsWith("#/")?url.hash.slice(2):url.pathname.slice(1)).split("/")[0];
        const country=aliases[prefix]||(captions[prefix]?prefix:null);
        if(country)points+=country===code?10:-10;
      }
      return points;
    }
    return candidates.sort((a,b)=>score(b)-score(a))[0];
  }
  const host=document.createElement("div");host.id="platform-mobile-navigation";host.hidden=true;
  host.style.cssText="position:fixed;inset:0;z-index:2147483000";
  document.body.append(host);
  const shadow=host.attachShadow({mode:"open"}),style=document.createElement("style");
  style.textContent=":host{font-family:system-ui,sans-serif}*{box-sizing:border-box}.backdrop{position:absolute;inset:0;background:#0008}.panel{position:absolute;right:0;top:0;height:100dvh;width:min(360px,100%);overflow:auto;background:#102149;color:white;padding:16px;box-shadow:-8px 0 24px #0005}.close{display:block;margin-left:auto;min-height:44px;padding:8px 16px;background:#f97316;border:0;color:white;font-weight:700;cursor:pointer}nav{display:flex;flex-direction:column;margin-top:12px}a{display:flex;align-items:center;min-height:44px;padding:12px;color:white;text-decoration:none;border-bottom:1px solid #ffffff25}a:focus-visible,button:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}";
  const backdrop=document.createElement("div");backdrop.className="backdrop";
  const panel=document.createElement("div");panel.className="panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");
  const closeButton=document.createElement("button");closeButton.type="button";closeButton.className="close";
  const links=document.createElement("nav");links.setAttribute("aria-label","Mobile navigation");
  panel.append(closeButton,links);shadow.append(style,backdrop,panel);
  let trigger=null,oldOverflow="",fallback=null,queued=false;
  function close(){
    if(host.hidden)return;
    host.hidden=true;document.body.style.overflow=oldOverflow;
    if(trigger?.isConnected){trigger.setAttribute("aria-expanded","false");trigger.focus({preventScroll:true});}
  }
  function open(button){
    const nav=navigation();if(!nav)return;
    links.replaceChildren();
    const seen=new Set();
    for(const original of nav.querySelectorAll("a[href]")){
      const key=original.getAttribute("href")+"\0"+original.textContent.trim();if(seen.has(key))continue;seen.add(key);
      const a=document.createElement("a");a.href=original.href;a.textContent=original.textContent.trim();
      if(original.target){a.target=original.target;a.rel=original.rel;}
      if(original.getAttribute("aria-disabled")==="true")a.setAttribute("aria-disabled","true");
      a.addEventListener("click",event=>{if(a.getAttribute("aria-disabled")==="true")event.preventDefault();else close();});links.append(a);
    }
    if(!links.childElementCount)return;
    trigger=button;const [title,closeText]=caption();panel.setAttribute("aria-label",title);links.setAttribute("aria-label",title);
    closeButton.textContent=closeText;
    button.setAttribute("aria-controls",host.id);button.setAttribute("aria-expanded","true");
    oldOverflow=document.body.style.overflow;document.body.style.overflow="hidden";host.hidden=false;closeButton.focus({preventScroll:true});
  }
  closeButton.addEventListener("click",close);backdrop.addEventListener("click",close);
  shadow.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();close();}
    if(event.key==="Tab"){
      const items=[closeButton,...links.querySelectorAll("a[href]")],first=items[0],last=items.at(-1);
      if(event.shiftKey&&shadow.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&shadow.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  const toggleSelector=".site-mobile-navigation-toggle,.mobile-menu-toggle,.mb-menu-toggle,.menu-toggle,.country-mobile-toggle,.country-menu-toggle,button[aria-controls='country-main-nav'],button[aria-controls*='mobile' i],button[aria-controls*='navigation' i],[data-platform-mobile-toggle]";
  function isToggle(button){
    if(!button)return false;
    const label=button.getAttribute("aria-label")||button.textContent;
    if(/profil|account|user|felhasznál|korisni|utilizator|registration|regisztr|country|language/i.test(label))return false;
    return button.matches(toggleSelector)||button.closest("header")&&/menu|menü|meniu|izbornik|meni|мени/i.test(label);
  }
  // Capture before React's delegated click: opening this isolated menu must not
  // trigger a whole-page reconciliation and the legacy observer feedback loop.
  document.addEventListener("click",event=>{
    const button=event.target instanceof Element?event.target.closest("button"):null;
    if(!isToggle(button)||!mobile())return;
    event.preventDefault();event.stopImmediatePropagation();
    if(host.hidden)open(button);else close();
  },true);
  function ensure(){
    queued=false;
    if(!mobile()){fallback?.remove();fallback=null;close();return;}
    const nav=navigation();if(!nav)return;
    const native=[...document.querySelectorAll(toggleSelector+",header button")].find(button=>isToggle(button)&&!button.hasAttribute("data-platform-mobile-toggle")&&button.getBoundingClientRect().width>0&&button.getBoundingClientRect().height>0);
    if(native){fallback?.remove();fallback=null;return;}
    if(fallback?.isConnected)return;
    fallback=document.createElement("button");fallback.type="button";fallback.dataset.platformMobileToggle="1";
    fallback.textContent="☰ "+caption()[0];fallback.setAttribute("aria-label",caption()[0]);fallback.setAttribute("aria-expanded","false");
    fallback.style.cssText="display:block;min-height:44px;min-width:88px;margin:8px 12px 8px auto;padding:8px 16px;background:#102149;color:white;border:1px solid #f97316;font:700 16px system-ui;cursor:pointer";
    const header=nav.closest("header");
    if(header)header.append(fallback);else nav.before(fallback);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(ensure);}}
  new MutationObserver(schedule).observe(document.querySelector("#root")||document.body,{childList:true,subtree:true});
  window.addEventListener("resize",schedule);window.addEventListener("hashchange",()=>{close();schedule();});window.addEventListener("popstate",()=>{close();schedule();});
  ensure();
})();
