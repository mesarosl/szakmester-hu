/* Owner-approved HU copy only. Existing forms, profiles, lists and navigation stay in place. */
(() => {
  "use strict";
  if (window.HuApprovedCopyHead) return;
  function normalizeEmploymentHash(){
    if(!/^#\/munkat-keresok(?:[/?]|$)/.test(location.hash))return;
    const url=new URL(location.href);url.hash=url.hash.replace(/^#\/munkat-keresok/,"#/allasborze-allashirdetesek-allas-kereses");
    history.replaceState(history.state,"",url.href);window.dispatchEvent(new Event("hashchange"));
  }
  normalizeEmploymentHash();window.addEventListener("hashchange",normalizeEmploymentHash);
  const script=document.currentScript;
  const base=new URL("../",script?.src || location.href);
  function normalizeOldAdsHash(){
    if(!/^#\/mesterek-hirdetesei(?:[/?]|$)/.test(location.hash))return;
    const url=new URL(location.href);
    url.hash=url.hash.replace(/^#\/mesterek-hirdetesei/,"#/szakember-hirdetesek");
    history.replaceState(null,"",url.href);
    window.dispatchEvent(new Event("hashchange"));
  }
  normalizeOldAdsHash();
  window.addEventListener("hashchange",normalizeOldAdsHash);
   let config=null,scheduled=false,modeKey="",postOpened=false,homePromoMounted=false;
  window.addEventListener("hu-home-platform-promo-mounted",event=>{
    const root=event.detail?.root;
    if(!root?.isConnected || root.id!=="hirdetes-1" || (root.dataset.huHomePlatformPromo||root.dataset.huJobBoardPromo)!==event.detail.version)return;
    const key=event.detail.page || "home";
    if(key==="home")homePromoMounted=true;
    document.querySelectorAll('[data-hu-approved-copy="'+key+'"]').forEach(node=>node.remove());
    schedule();
  });
  function route() {
    let path=location.pathname,params=new URLSearchParams(location.search);
    if (base.pathname!=="/" && path.startsWith(base.pathname)) path="/"+path.slice(base.pathname.length);
    if (location.hash.startsWith("#/")) {
      const parts=location.hash.slice(1).split("?");
      path=parts[0];new URLSearchParams(parts[1] || "").forEach((v,k)=>params.set(k,v));
    }
    return {path:path.replace(/\/+$/,"") || "/",params};
  }
  function selected() {
    if (!config) return null;
    const {path,params}=route();
    if (params.has("category") || params.has("kategoria")) return null;
    if(["id","worker","workerId","profile","master","masterId","job","jobId","ad","adId","listing","article","slug"].some(key=>params.has(key)))return null;
    let key=Object.keys(config.pages).find(id=>config.pages[id].path===(path==="/index.php"?"/":path));
    if (path==="/allasborze-allashirdetesek-allas-kereses") key=params.get("nezet")==="allashirdetok"?"employers":params.get("nezet")==="allashirdetesek"?"offers":"workers";
    return key ? {key,page:config.pages[key]} : null;
  }
  window.HuApprovedCopyHead=()=>selected()?.page || null;
  function element(tag,text) {const el=document.createElement(tag);if(text)el.textContent=text;return el;}
  function href(path) {
    if (path.startsWith("#")) return path;
    return new URL(path.replace(/^\//,""),base).href;
  }
  const heroSizes=new WeakMap();
  function stabilizeHero(hero,entries) {
    const intro=hero.querySelector(".direction-hero__intro"),story=hero.querySelector(".direction-hero__story");
    if(!intro || !story)return;
    const widths=[intro.offsetWidth,story.offsetWidth];
    if(widths.some(w=>!w))return;
    const key=JSON.stringify([widths,document.fonts?.status,entries]);
    if(heroSizes.get(hero)===key)return;
    const measure=element("div");
    measure.className="direction-hero hu-home-slider-copy";
    measure.setAttribute("aria-hidden","true");measure.inert=true;
    measure.style.cssText="position:fixed;left:-20000px;top:0;visibility:hidden;pointer-events:none;display:block;height:auto;min-height:0";
    measure.style.setProperty("width",hero.offsetWidth+"px","important");
    measure.style.setProperty("max-width",hero.offsetWidth+"px","important");
    measure.style.setProperty("min-width","0","important");
    const clones=[intro.cloneNode(true),story.cloneNode(true)];
    clones.forEach((clone,i)=>{
      clone.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));
      clone.style.cssText=`width:${widths[i]}px;min-height:0;height:auto;flex:none;animation:none;transform:none`;
      clone.style.setProperty("width",widths[i]+"px","important");
      clone.style.setProperty("max-width",widths[i]+"px","important");
      clone.style.setProperty("min-width","0","important");
      measure.append(clone);
    });
    document.body.append(measure);
    const heights=[0,0];
    try{
      for(const entry of entries){
        for(const [selector,text] of [["h1",entry.introHeading??entry.heading],[".direction-hero__lead",entry.introDescription??entry.description]])
          if(clones[0].querySelector(selector))clones[0].querySelector(selector).textContent=text;
        for(const [selector,text] of [["h2",entry.heading],[".direction-hero__eyebrow",entry.eyebrow],["p:not(.direction-hero__eyebrow)",entry.description]])
          if(clones[1].querySelector(selector))clones[1].querySelector(selector).textContent=text;
        const ctaText=[...(clones[1].querySelector(".direction-hero__cta")?.childNodes||[])].find(n=>n.nodeType===3);
        if(ctaText)ctaText.textContent=entry.cta;
        clones.forEach((clone,i)=>{heights[i]=Math.max(heights[i],Math.ceil(clone.getBoundingClientRect().height));});
      }
    }finally{measure.remove();}
    hero.style.setProperty("--hu-intro-height",heights[0]+"px");
    hero.style.setProperty("--hu-story-height",heights[1]+"px");
    heroSizes.set(hero,key);
  }
  function homeSlider(page) {
    const hero=document.querySelector("#root .direction-hero");
    if(!hero || !page.slider?.length)return;
    // React rewrites className when hover pauses/resumes the slider. Keep the
    // approved layout on an attribute React does not own, including between frames.
    if(!hero.hasAttribute("data-hu-slider-copy"))hero.setAttribute("data-hu-slider-copy","");
    if(!hero.classList.contains("hu-home-slider-copy"))hero.classList.add("hu-home-slider-copy");
    const columns=[...hero.querySelectorAll(".direction-hero__column")];
    columns.forEach((column,i)=>{
      const entry=page.slider[i];if(!entry)return;
      if(column.getAttribute("aria-label")!==entry.label)column.setAttribute("aria-label",entry.label);
      if(column.href!==href(entry.href))column.href=href(entry.href);
      const expanded=column.querySelector(".direction-hero__column-expanded strong");
      if(expanded && expanded.textContent!==entry.label)expanded.textContent=entry.label;
      column.querySelectorAll(".direction-hero__column-label>span").forEach((span,line)=>{
        const value=entry.compactLabel[line] || "";
        if(span.textContent!==value)span.textContent=value;
      });
    });
    const index=Math.max(0,columns.findIndex(column=>column.classList.contains("is-active")));
    const entry=page.slider[index],story=hero.querySelector(".direction-hero__story");
    const intro=hero.querySelector(".direction-hero__intro h1");
    if(intro && entry){
      const heading=entry.introHeading ?? entry.heading;
      if(intro.textContent!==heading)intro.textContent=heading;
      let lead=hero.querySelector(".direction-hero__lead");
      if(!lead){lead=element("p");lead.className="direction-hero__lead";intro.after(lead);}
      const description=entry.introDescription ?? entry.description;
      if(lead.textContent!==description)lead.textContent=description;
      const count=hero.querySelector(".direction-hero__count");
      const value=`0${index+1} — 05`;
      if(count && count.textContent!==value)count.textContent=value;
    }
    if(story && entry){
      for(const [selector,value] of [["h2",entry.heading],[".direction-hero__eyebrow",entry.eyebrow],["p:not(.direction-hero__eyebrow)",entry.description]]){
        const node=story.querySelector(selector);
        if(node && node.textContent!==value)node.textContent=value;
      }
      const cta=story.querySelector(".direction-hero__cta");
      if(cta){
        // Preserve React's SVG child and its host parent.
        const text=[...cta.childNodes].find(node=>node.nodeType===3);
        if(text && text.textContent.trim()!==entry.cta)text.textContent=entry.cta;
        if(cta.href!==href(entry.href))cta.href=href(entry.href);
      }
    }
    hero.querySelectorAll(".direction-hero__image").forEach((img,i)=>{
      const alt=page.slider[i]?.alt;if(alt && img.alt!==alt)img.alt=alt;
    });
    stabilizeHero(hero,page.slider);
  }
  // Touch browsers synthesize mouse/focus events but may never send mouseleave.
  // Release only touch-created pauses; preserve real keyboard focus and reduced motion.
  function releaseTouchPause(event) {
    const hero=event.target.closest?.(".hu-home-slider-copy.direction-hero");
    if(!hero || (event.type==="pointerup" && event.pointerType!=="touch"))return;
    setTimeout(()=>{
      hero.dispatchEvent(new MouseEvent("mouseout",{bubbles:true,relatedTarget:document.body}));
      const focused=document.activeElement;
      if(hero.contains(focused) && !focused.matches(":focus-visible"))
        focused.dispatchEvent(new FocusEvent("focusout",{bubbles:true,relatedTarget:document.body}));
    },0);
  }
  document.addEventListener("touchend",releaseTouchPause,{passive:true});
  document.addEventListener("touchcancel",releaseTouchPause,{passive:true});
  document.addEventListener("pointerup",releaseTouchPause,{passive:true});
  function makeArticle(page,key) {
    const section=element("section");section.dataset.huApprovedCopy=key;section.className="hu-approved-copy";
    if(key==="masters")section.append(element("h1",page.h1));
    section.append(element("h2",page.heading));
    page.paragraphs.forEach(p=>section.append(element("p",p)));
    for (const name of ["items","details"]) if (page[name]?.length) {
      if(name==="details")section.append(element("h3",page.detailsHeading));
      const list=element("ul");page[name].forEach(item=>list.append(element("li",item)));section.append(list);
    }
    const links=element("div");links.className="hu-approved-copy__links";
    page.links.forEach(([label,path])=>{const a=element("a",label);a.href=href(path);links.append(a);});
    section.append(links);return section;
  }
  function meta(attribute,name,value) {
    let node=document.head.querySelector(`meta[${attribute}="${name}"]`);
    if(!node){node=element("meta");node.setAttribute(attribute,name);document.head.append(node);}
    if(node.content!==value)node.content=value;
  }
  function apply() {
    scheduled=false;const current=selected();
    if(!current){document.querySelectorAll("[data-hu-approved-copy]").forEach(n=>n.remove());modeKey="";postOpened=false;return;}
    const {page,key}=current;
    const mountedHomePromo=document.querySelector('#hirdetes-1[data-hu-promo-page]');
    homePromoMounted=Boolean(mountedHomePromo?.isConnected && mountedHomePromo.dataset.promoMounted==="true" && mountedHomePromo.dataset.huPromoPage==="home");
    if(key==="jobs"){
      // This compatibility explainer is native-owned, not a React host node.
      const old=document.querySelector("[data-job-board-hero-copy-compat] .direction-hero__intro h1");
      if(old){
        const next=element("h2",old.textContent);
        for(const a of old.attributes)next.setAttribute(a.name,a.value);
        next.dataset.huJobExplainerTitle="";old.replaceWith(next);
      }
    }
    const existingHeading=document.querySelector("#root h1") || document.querySelector("h1");
    // The deployed legacy React pages use a div/section page container, not main.
    const main=document.querySelector("main:not([data-hu-initial-document])") || document.querySelector("main")
      || existingHeading?.closest("section")?.parentElement || existingHeading?.parentElement;
    if(document.title!==page.title)document.title=page.title;
    meta("name","description",page.description);
    const preview=config.origin+(key==="home"&&config.homeSearchImage?config.homeSearchImage.path:config.image);
    for(const [name,value] of [["og:title",page.title],["og:description",page.description],["og:url",config.origin+page.path],["og:image",preview]])
      meta("property",name,value);
    for(const [name,value] of [["twitter:title",page.title],["twitter:description",page.description],["twitter:image",preview]])
      meta("name",name,value);
    let canonical=document.head.querySelector('link[rel="canonical"]');
    if(!canonical){canonical=element("link");canonical.rel="canonical";document.head.append(canonical);}
    if(canonical.href!==config.origin+page.path)canonical.href=config.origin+page.path;
    if(!main)return;
    const first=main.querySelector("h1");
    if(first && !first.hasAttribute("data-hu-copy-heading"))first.dataset.huCopyHeading="";
    if(key!=="masters" && key!=="home" && first && first.textContent!==page.h1)first.textContent=page.h1;
    const movedToPromo=(key==="home"&&homePromoMounted) ||
      (["masters","jobs"].includes(key)&&mountedHomePromo?.dataset.huPromoPage===key&&mountedHomePromo?.dataset.promoMounted==="true");
    if(movedToPromo) {
      document.querySelectorAll('[data-hu-approved-copy="'+key+'"]').forEach(node=>node.remove());
    } else {
      const old=main.querySelector("[data-hu-approved-copy]");
      if(!old || old.dataset.huApprovedCopy!==key) {
        const next=makeArticle(page,key);
        if(old)old.replaceWith(next);
        else if(key==="jobs"){
          const advert=document.querySelector("#hirdetes-1");
          if(advert)advert.append(next);
        }
        else {
          const hero=first?.closest("section");
          if(hero && hero.parentElement===main)hero.after(next);else main.prepend(next);
        }
      }
      if(key==="home"){
        const hero=main.querySelector(".direction-hero"),copy=main.querySelector('[data-hu-approved-copy="home"]');
        // Only our native-owned copy moves; React host elements stay untouched.
        if(hero && copy && hero.nextElementSibling!==copy)hero.after(copy);
      }
    }
    // Both roles remain available. Query views select the existing employer mode.
    if((key==="employers" || key==="offers") && modeKey!==page.path) {
      const button=document.querySelector('button[data-mode="offers"]');
      if(button){modeKey=page.path;button.click();}
    }
    if(key!=="employers" && key!=="offers")modeKey="";
    if(key==="employers" && route().params.get("feladas")==="1" && !postOpened){
      const cta=document.querySelector(".hem__employer-cta:not(:disabled)");
      if(cta){postOpened=true;cta.click();}
    }
    if(key!=="employers")postOpened=false;
    if(key==="masters")document.querySelectorAll("h1.nmf-title,h1.hu-public-results__title").forEach(old=>{
      const next=element("h2",old.textContent);for(const a of old.attributes)next.setAttribute(a.name,a.value);old.replaceWith(next);
    });
    if(key==="jobs"){
      const old=document.querySelector("h1#job-live-title");
      if(old){const next=element("h2",old.textContent);for(const a of old.attributes)next.setAttribute(a.name,a.value);old.replaceWith(next);}
    }
    if(key==="home") {
      homeSlider(page);
    }
    const adsHeading=[...main.querySelectorAll("h2")].find(h=>["Szakember hirdetések","A mesterek hirdetései"].includes(h.textContent.trim()));
    if(adsHeading && !document.getElementById("hu-master-ad-list")) {
      const target=element("span");target.id="hu-master-ad-list";adsHeading.before(target);
    }
  }
  function schedule(){if(!scheduled){scheduled=true;setTimeout(apply,180);}}
  window.addEventListener("click",event=>{
    const roleButton=event.target.closest('button[data-mode="seekers"],button[data-mode="offers"]');
    if(roleButton && route().path==="/allasborze-allashirdetesek-allas-kereses") {
      const {path,params}=route(),url=new URL(location.href);
      if(roleButton.dataset.mode==="seekers")params.delete("nezet");
      else if(!params.has("nezet"))params.set("nezet","allashirdetok");
      url.searchParams.delete("nezet");
      if(location.hash.startsWith("#/")){
        const view=params.get("nezet"),hashParams=new URLSearchParams(location.hash.split("?")[1] || "");
        hashParams.delete("nezet");
        if(view)url.searchParams.set("nezet",view);
        url.hash=path+(hashParams.size?"?"+hashParams.toString():"");
      }else url.search=params.toString();
      if(url.href!==location.href){history.replaceState(null,"",url.href);schedule();}
    }
    const heroLink=event.target.closest(".direction-hero__column,.direction-hero__cta");
    if(heroLink && selected()?.key==="home"){
      const columns=[...heroLink.closest(".direction-hero").querySelectorAll(".direction-hero__column")];
      const index=heroLink.matches(".direction-hero__column")?columns.indexOf(heroLink):Math.max(0,columns.findIndex(n=>n.classList.contains("is-active")));
      const entry=config.pages.home.slider?.[index];
      if(entry){event.preventDefault();event.stopImmediatePropagation();location.assign(href(entry.href));return;}
    }
    const link=event.target.closest("[data-hu-approved-copy] a");
    if(link && new URL(link.href).pathname===new URL("allasborze-allashirdetesek-allas-kereses",base).pathname){
      event.preventDefault();event.stopImmediatePropagation();location.assign(link.href);return;
    }
    if(link?.textContent==="Álláshirdetés feladása" && selected()?.key==="employers"){
      const cta=document.querySelector(".hem__employer-cta");
      if(cta){event.preventDefault();cta.click();}
    }
  },true);
  for(const event of ["hashchange","popstate"])window.addEventListener(event,schedule);
  const load=configNode=>{
    config=configNode;
    if(!document.querySelector("[data-hu-approved-copy-style]")){const css=element("link");css.rel="stylesheet";css.href=new URL("css/hu-approved-copy.css?v=hu-slider-hover-stable-20261108",base).href;css.dataset.huApprovedCopyStyle="";css.addEventListener("load",()=>{heroSizes.delete(document.querySelector("#root .direction-hero"));schedule();});document.head.append(css);}
    window.addEventListener("resize",schedule);
    document.fonts?.ready.then(()=>{heroSizes.delete(document.querySelector("#root .direction-hero"));schedule();});
    new MutationObserver(mutations=>{
      if(mutations.some(m=>{
        const target=m.target.nodeType===1?m.target:m.target.parentElement;
        if(!target || !document.body.contains(target) || target.closest("[data-hu-approved-copy],.direction-hero__lead"))return false;
        const heading=target.closest("[data-hu-copy-heading]");
        const current=selected();
        if(current?.key==="home" && target.closest(".direction-hero__intro"))return false;
        return !heading || heading.textContent!==current?.page.h1;
      }))schedule();
    }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","disabled"]});
    // React may commit its old SEO effect after the initial copy application.
    // Observe only mismatches, so our own head writes never schedule themselves.
    new MutationObserver(()=>{
      const page=selected()?.page;if(!page)return;
      if(document.title!==page.title
        || document.head.querySelector('meta[name="description"]')?.content!==page.description
        || document.head.querySelector('link[rel="canonical"]')?.href!==config.origin+page.path)schedule();
    }).observe(document.head,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["content","href"]});
    schedule();
  };
  const initial=document.getElementById("hu-approved-copy-config");
  if(initial)load(JSON.parse(initial.textContent));
  else Promise.all(["approved-site-copy.json","home-hero-defaults.json"].map(name=>fetch(new URL("data/"+name,base),{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("copy");return r.json();}))).then(([data,slider])=>{data.pages.home.slider=slider.entries;load(data);})
    .catch(()=>console.warn("A jóváhagyott tájékoztató szöveg most nem tölthető be."));
})();
