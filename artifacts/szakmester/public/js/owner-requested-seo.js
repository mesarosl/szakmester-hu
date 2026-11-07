(function(){
  "use strict";
  var node=document.getElementById("owner-requested-seo");
  if(!node)return;
  var config=JSON.parse(node.textContent);
  function homeSchema(home){
    var nodes=[],parts=new Map(),id;
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach(function(n){
      try{
        var data=JSON.parse(n.textContent);
        if([].concat(data["@type"]||[]).indexOf("WebSite")===-1)return;
        nodes.push(n);if(!id&&data["@id"])id=data["@id"];
        (data.hasPart||[]).forEach(function(part){parts.set(JSON.stringify(part),part);});
      }catch(e){}
    });
    var data=Object.assign({},home.website);
    if(id)data["@id"]=id;if(parts.size)data.hasPart=Array.from(parts.values());
    var target=nodes.shift();
    if(!target){target=document.createElement("script");target.type="application/ld+json";document.head.appendChild(target);}
    nodes.forEach(function(n){n.remove();});
    var json=JSON.stringify(data);
    if(target.textContent!==json)target.textContent=json;
  }
  function update(){
    if(window.HuApprovedCopyHead?.())return;
    var path=location.pathname.replace(/\/+$/,"")||"/",params=new URLSearchParams(location.search);
    if(path==="/"&&location.hash.indexOf("#/")===0){
      var route=location.hash.slice(1).split("?");
      path=route[0].replace(/\/+$/,"")||"/";
      new URLSearchParams(route[1]||"").forEach(function(v,k){params.set(k,v);});
    }
    if(["/","/index.php",config.masterPath].indexOf(path)===-1)return;
    var raw=params.get("kategoria")||params.get("category"),name=raw&&config.names[raw.toLowerCase()];
    if(raw&&!name)return;
    var title=name?"Megbízható "+name+" szakemberek | Szakmester.hu":config.defaultTitle;
    var description=name?"Böngésszen az ellenőrzött "+name+" profilok és hirdetések között. Találja meg a legjobb mestert!":config.defaultDescription;
    var home=!raw&&(path==="/"||path==="/index.php")&&config.home;
    if(home){title=home.title;description=home.description;}
    if(document.title!==title)document.title=title;
    [['meta[name="description"]',description],['meta[property="og:title"]',title],
      ['meta[property="og:description"]',home?home.ogDescription:description],['meta[name="twitter:title"]',title],
      ['meta[name="twitter:description"]',description]].forEach(function(pair){
        var meta=document.querySelector(pair[0]);if(meta&&meta.content!==pair[1])meta.content=pair[1];
      });
    if(home){
      [["name","robots",home.robots],["name","theme-color","#ffffff"],
        ["name","twitter:card","summary_large_image"],["property","og:type","website"],
        ["property","og:locale","hu_HU"],["property","og:site_name","Szakmester.hu"]].forEach(function(pair){
          var meta=document.head.querySelector('meta['+pair[0]+'="'+pair[1]+'"]');
          if(!meta){meta=document.createElement("meta");meta.setAttribute(pair[0],pair[1]);document.head.appendChild(meta);}
          if(meta.content!==pair[2])meta.content=pair[2];
        });
      homeSchema(home);
    }
  }
  new MutationObserver(update).observe(document.head,{childList:true,subtree:true,attributes:true,characterData:true});
  window.addEventListener("hashchange",update);
  window.addEventListener("popstate",update);
  update();
})();
