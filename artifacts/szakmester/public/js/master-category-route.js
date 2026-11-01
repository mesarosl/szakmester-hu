(function(){
  "use strict";
  var node=document.getElementById("master-category-route");
  if(!node)return;
  var config=JSON.parse(node.textContent),native=window.location;
  var virtual=new URL(native.origin+config.path+config.search);
  var scriptMap=config.scripts||{},reverseMap={};
  Object.keys(scriptMap).forEach(function(path){reverseMap[scriptMap[path]]=path;});
  function scriptUrl(value,reverse){
    try{
      var url=new URL(String(value),native.href);
      if(url.origin!==native.origin)return value;
      var replacement=(reverse?reverseMap:scriptMap)[url.pathname];
      if(replacement)url.pathname=replacement;
      return url.href;
    }catch(_){return value;}
  }
  // Dynamically loaded source helpers need the same route context. Keep each
  // script's original URL visible to its existing relative CSS/data loaders.
  var descriptor=Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,"src");
  if(descriptor&&descriptor.get&&descriptor.set)Object.defineProperty(HTMLScriptElement.prototype,"src",{
    configurable:descriptor.configurable,enumerable:descriptor.enumerable,
    get:function(){return scriptUrl(descriptor.get.call(this),true);},
    set:function(value){descriptor.set.call(this,scriptUrl(value,false));}
  });
  var setAttribute=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(key,value){
    if(this.tagName==="SCRIPT"&&String(key).toLowerCase()==="src")value=scriptUrl(value,false);
    return setAttribute.call(this,key,value);
  };
  var facade={
    assign:function(value){native.assign(new URL(value,virtual.href).href);},
    replace:function(value){
      var url=new URL(value,virtual.href);
      if(url.pathname==="/"&&url.hash.indexOf("#"+config.path)===0)return;
      native.replace(url.href);
    },
    reload:function(){native.reload();},
    toString:function(){return virtual.href;},
    valueOf:function(){return virtual.href;}
  };
  ["href","pathname","search","hash","hostname","host","origin","protocol","port"].forEach(function(key){
    Object.defineProperty(facade,key,{
      get:function(){return key==="hash"?native.hash:virtual[key];},
      set:function(value){if(key==="hash"){native.hash=value;return;}var u=new URL(virtual.href);u[key]=value;native.assign(u.href);}
    });
  });
  // The copied live bundle uses its original search component and its original category parameter.
  window.__HU_COPY_LOCATION__=facade;
  // Existing filters update history as well as their controls. Keep that
  // internal route state current without leaking the compatibility view URL.
  ["pushState","replaceState"].forEach(function(method){
    var original=history[method];
    history[method]=function(state,title,value){
      if(value==null)return original.apply(this,arguments);
      var url=new URL(String(value),virtual.href);
      if(url.origin!==native.origin||url.pathname!==config.path)return original.apply(this,arguments);
      var category=url.searchParams.get("category")||"";
      var previous=virtual.searchParams.get("category")||"";
      url.searchParams.delete("kategoria");
      virtual=url;
      var publicUrl=new URL(native.href);
      publicUrl.pathname=category
        ? (category===previous&&/^\/szakmesterek\/[a-z0-9-]+$/i.test(native.pathname)
          ? native.pathname:"/szakmesterek/"+encodeURIComponent(category))
        : config.path;
      publicUrl.search=url.search;publicUrl.searchParams.delete("category");publicUrl.hash="";
      var result=original.call(this,state,title,publicUrl.href);
      config.canonical=publicUrl.href;
      if(category){
        var option=Array.from(document.querySelectorAll("select option")).find(function(o){return o.value===category;});
        if(option){
          var name=option.textContent.trim();
          config.title="Megbízható "+name+" szakemberek | Szakmester.hu";
          config.description="Böngésszen az ellenőrzött "+name+" profilok és hirdetések között. Találja meg a legjobb mestert!";
        }
      }
      metadata();
      return result;
    };
  });
  function metadata(){
    if(!/^\/szakmesterek\/[a-z0-9-]+\/?$/i.test(native.pathname))return;
    if(document.title!==config.title)document.title=config.title;
    var canonical=document.querySelector('link[rel="canonical"]');
    if(canonical&&canonical.href!==config.canonical)canonical.href=config.canonical;
    var description=document.querySelector('meta[name="description"]');
    if(description&&description.content!==config.description)description.content=config.description;
    [['meta[property="og:title"]',config.title],['meta[property="og:description"]',config.description],
      ['meta[property="og:url"]',config.canonical],['meta[name="twitter:title"]',config.title],
      ['meta[name="twitter:description"]',config.description]].forEach(function(pair){
        var meta=document.querySelector(pair[0]);if(meta&&meta.content!==pair[1])meta.content=pair[1];
      });
  }
  new MutationObserver(metadata).observe(document.head,{childList:true,subtree:true,attributes:true,characterData:true});
  document.addEventListener("DOMContentLoaded",metadata);
})();
