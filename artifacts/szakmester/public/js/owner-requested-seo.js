(function(){
  "use strict";
  var node=document.getElementById("owner-requested-seo");
  if(!node)return;
  var config=JSON.parse(node.textContent);
  function update(){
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
    if(document.title!==title)document.title=title;
    [['meta[name="description"]',description],['meta[property="og:title"]',title],
      ['meta[property="og:description"]',description],['meta[name="twitter:title"]',title],
      ['meta[name="twitter:description"]',description]].forEach(function(pair){
        var meta=document.querySelector(pair[0]);if(meta&&meta.content!==pair[1])meta.content=pair[1];
      });
  }
  new MutationObserver(update).observe(document.head,{childList:true,subtree:true,attributes:true,characterData:true});
  window.addEventListener("hashchange",update);
  window.addEventListener("popstate",update);
  update();
})();
