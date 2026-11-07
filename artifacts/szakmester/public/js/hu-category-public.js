(function(){
  "use strict";
  if(window.__huCategoryPublic)return;
  var data=document.getElementById("hu-category-public-data"),script=document.currentScript;
  if(!data)return;
  window.__huCategoryPublic=true;
  var config=JSON.parse(data.textContent),bySource={},byUrl={},queued=false;
  // The initial reservation must not survive a disabled, failed or removed advert.
  if (config.initial) setTimeout(function(){document.documentElement.removeAttribute("data-hu-category-banner-pending");},12000);
  var root=new URL("../",script.src);
  config.icons.forEach(function(icon){
    bySource[icon.source]=icon;bySource[icon.src]=icon;
    byUrl[new URL(icon.source.replace(/^\//,""),root).href]=icon;
    byUrl[new URL(icon.src.replace(/^\//,""),root).href]=icon;
  });
  function cleanCategory(value){
    try{
      var u=new URL(value,location.href);
      if(u.origin!==location.origin)return null;
      if(u.hash.indexOf("#"+config.base)===0)u=new URL(u.hash.slice(1),u.origin);
      return u.pathname===config.base||u.pathname.indexOf(config.base+"/")===0?u:null;
    }catch(_){return null;}
  }
  function oldHash(){
    if(location.hash.indexOf("#"+config.base)!==0)return false;
    var url=cleanCategory(location.href);
    if(url){location.replace(url.href);return true;}
    return false;
  }
  if(oldHash())return;
  function applyImage(image,icon){
    var src=new URL(icon.src.replace(/^\//,""),root).href;
    if(image.src!==src)image.src=src;
    var label=icon.name+" szakmaikon";
    if(image.alt!==label)image.alt=label;
    if(image.title!==label)image.title=label;
    if(!image.width)image.width=24;
    if(!image.height)image.height=24;
    if(image.dataset.szakmaikon!==String(icon.id))image.dataset.szakmaikon=String(icon.id);
  }
  function metadata(){
    if(document.getElementById("international-seo-config"))return;
    var page=config.page;
    if(!page||(location.pathname.replace(/\/+$/,"")||"/")!==page.path)return;
    if(document.title!==page.title)document.title=page.title;
    [['meta[name="description"]',page.description],['meta[property="og:title"]',page.title],
      ['meta[property="og:description"]',page.description],['meta[property="og:url"]',page.canonical],
      ['meta[name="twitter:title"]',page.title],['meta[name="twitter:description"]',page.description],
      ['link[rel="canonical"]',page.canonical]].forEach(function(pair){
        var element=document.querySelector(pair[0]);if(!element)return;
        var key=element.tagName==="LINK"?"href":"content";if(element[key]!==pair[1])element[key]=pair[1];
      });
  }
  function finderLink(anchor){
    var page=config.page;
    if(!page||!page.subcategorySlug||!page.categorySlug||!page.finder)return false;
    try{
      var url=new URL(anchor.href,location.href);
      if(url.origin!==location.origin)return false;
      if(url.hash.indexOf("#/")===0)url=new URL(url.hash.slice(1),url.origin);
      var paths=["/szakmesterek/"+page.categorySlug,
        "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/"+page.categorySlug];
      var searchRoot=["/szakmesterek","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"];
      if(paths.indexOf(url.pathname.replace(/\/+$/,""))===-1&&
        !(searchRoot.indexOf(url.pathname.replace(/\/+$/,""))!==-1&&url.searchParams.get("category")===page.categorySlug))return false;
      var target=new URL(page.finder,location.origin);
      // Preserve user-selected county, text and other filters on existing CTAs.
      url.searchParams.forEach(function(value,key){if(key!=="subcategory")target.searchParams.set(key,value);});
      if(anchor.href!==target.href)anchor.href=target.href;
      anchor.setAttribute("data-hu-category-finder","");
      return true;
    }catch(_){return false;}
  }
  function render(){
    queued=false;
    if(!document.body)return;
    if(document.querySelector('aside[data-banner-studio-live][data-slot-number="1"]'))document.documentElement.removeAttribute("data-hu-category-banner-pending");
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),node,found=[];
    while(node=walker.nextNode()){
      if(!node.parentElement||node.parentElement.closest("script,style,textarea,code,pre,noscript"))continue;
      var icon=bySource[node.nodeValue.trim()];
      if(icon)found.push([node,icon]);
    }
    found.forEach(function(pair){
      var parent=pair[0].parentElement,image=parent.querySelector("img[data-szakmaikon]");
      if(!image){image=document.createElement("img");image.style.cssText="display:inline-block;object-fit:contain;max-width:100%;vertical-align:middle";parent.appendChild(image);}
      // Preserve React's original text node so subsequent updates can still own it.
      pair[0].nodeValue="";applyImage(image,pair[1]);
    });
    document.querySelectorAll("img").forEach(function(image){
      var icon=bySource[image.getAttribute("src")]||byUrl[image.src];
      if(icon)applyImage(image,icon);
    });
    document.querySelectorAll("a[href]").forEach(function(anchor){
      var url=cleanCategory(anchor.href);if(url&&anchor.href!==url.href)anchor.href=url.href;
      finderLink(anchor);
    });
    metadata();
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["src","href","content"]});
  document.addEventListener("click",function(event){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var a=event.target.closest&&event.target.closest("a[href]");if(!a||a.target==="_blank"||a.hasAttribute("download"))return;
    if(finderLink(a)){event.preventDefault();event.stopImmediatePropagation();location.assign(a.href);return;}
    var url=cleanCategory(a.href);if(!url)return;
    event.preventDefault();event.stopPropagation();location.assign(url.href);
  },true);
  window.addEventListener("hashchange",function(){if(!oldHash())schedule();});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
})();
