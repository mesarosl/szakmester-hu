(function () {
  "use strict";
  var script=document.currentScript;
  if(!script || !script.dataset.site) return;
  if(window.NetworkMapFinderControllerActive)return;
  window.NetworkMapFinderControllerActive=true;
  // Capture the browser transport before older bundles install broad static-fetch mocks.
  var requestFetch=window.fetch.bind(window);
  var base=new URL(script.dataset.base||"../",script.src||location.href),site=script.dataset.site;
  var core=window.NetworkMapFinderCore,configs,current=null,scheduled=false;
  var normalizePath=function(d){return String(d||"").replace(/\s+/g," ").trim();};
  var bound=new WeakMap();
  function query() {
    var params=new URLSearchParams(location.search);
    if(location.hash.includes("?"))new URLSearchParams(location.hash.split("?")[1]).forEach(function(value,key){params.set(key,value);});
    return params;
  }
  function route() {return (location.hash?location.hash.replace(/^#/,"").split("?")[0]:location.pathname.replace(base.pathname,"/")).replace(/\/+$/,"")||"/";}
  function locale() {
    var language=document.documentElement.lang.toLowerCase(),params=query(),r=route();
    if(configs.codes.length===1) return configs.codes[0];
    if(site==="fachmeister") return /^\/at(?:\/|$)/.test(r)?"at":/^\/de(?:\/|$)/.test(r)?"de":null;
    var code=configs.codes.find(function(c){return language.split("-")[0]===({si:"sl",ba:"bs",me:"cnr",rs:"sr",mk:"mk",hr:"hr"}[c]||c);});
    // Montenegro and Serbia may share an HTML language; the actual map identifies the market.
    if(!code || !findNativeMap(configs.variants[code==="rs"?"rs-lat":code])) {
      code=configs.codes.find(function(c){return !!findNativeMap(configs.variants[c==="rs"?"rs-lat":c]);})||code;
    }
    if(!code) return null;
    if(code==="rs") return params.get("script")==="cyr" || language.indexOf("cyrl")>=0 || /(?:srbija|serbia).*(?:cyr|ciril)/i.test(r)?"rs-cyr":"rs-lat";
    return code;
  }
  function cleanup() {
    if(!current) return;
    current.abort?.abort(); current.view.destroy(); current.root.remove();current=null;
  }
  function saveSelection() {
    var params=query();
    if(current.region)params.set("region",current.region);else params.delete("region");
    if(current.category)params.set("category",current.category);else params.delete("category");
    var url=new URL(location.href);
    if(url.hash) {
      url.hash=url.hash.split("?")[0]+(params.size?"?"+params:"");
      // Older national maps read the outer query, whereas their hash routers read the inner query.
      var outer=new URLSearchParams(url.search);
      ["region","category"].forEach(function(key){if(params.has(key))outer.set(key,params.get(key));else outer.delete(key);});
      url.search=outer.toString();
    }
    else url.search=params.toString();
    // Keep the existing country route and script/language parameters intact.
    history.replaceState(history.state,"",url);
  }
  function invalidate() {
    current.abort?.abort();current.abort=null;
    current.request=(current.request||0)+1;current.view.setState("idle",[]);saveSelection();
    var instance=current;
    // Existing React map handlers may rewrite the query after their native click listener.
    requestAnimationFrame(function(){
      if(current!==instance)return;
      saveSelection();
      // Refresh URL-driven React props after its native handler, not during event capture.
      window.dispatchEvent(new PopStateEvent("popstate",{state:history.state}));
    });
  }
  function findNativeMap(config) {
    if(!config.map) return null;
    var paths=new Map();
    config.map.regions.forEach(function(region){region.units.forEach(function(d){paths.set(normalizePath(d),region.id);});});
    var found=null;
    document.querySelectorAll("svg").forEach(function(svg){
      if(svg.closest(".network-map-finder"))return;
      var shapes=Array.from(svg.querySelectorAll("path[d]")).filter(function(shape){return paths.has(normalizePath(shape.getAttribute("d")));});
      if(shapes.length>=Math.min(3,config.map.regions.length)) found={svg,shapes,paths};
    });
    if(found) {
      found.ids=new WeakMap();
      var targets=new Set();
      found.shapes.forEach(function(shape){
        var parent=shape.closest?.('[role="button"]');
        var target=parent&&found.svg.contains(parent)?parent:shape;
        found.ids.set(target,paths.get(normalizePath(shape.getAttribute("d"))));targets.add(target);
      });
      found.shapes=Array.from(targets);
      // Visible region buttons can sit outside the SVG's closest section and use a localized prefix.
      document.querySelectorAll("button[aria-pressed]").forEach(function(button){
        if(button.closest?.(".network-map-finder"))return;
        var labels=[button.getAttribute("aria-label"),button.querySelector("span:not([aria-hidden])")?.textContent,button.textContent].filter(Boolean).map(core.normalize);
        var region=config.map.regions.find(function(row){
          return [row.id,row.name].concat(row.aliases||[]).filter(function(alias){return typeof alias==="string"&&alias.length>2&&!/^\d+$/.test(alias);})
            .some(function(alias){var name=core.normalize(alias);return labels.some(function(label){return label===name||label.endsWith(" "+name);});});
        });
        if(region&&!targets.has(button)){found.ids.set(button,region.id);found.shapes.push(button);targets.add(button);}
      });
    }
    return found;
  }
  async function submit() {
    var instance=current,config=instance.config;
    var region=config.map.regions.find(function(row){return row.id===instance.region;});
    var category=config.categories.find(function(row){return row.id===instance.category;});
    if(!region||!category)return;
    instance.abort?.abort();instance.abort=new AbortController();
    var request=++instance.request;
    instance.view.setState("loading",[]);
    try {
      var live=new URL(config.publicOrigin);
      var hosted=base.hostname.replace(/^www\./,"")===live.hostname.replace(/^www\./,"");
      // The preview reads the real, public Loopia approval feed, never seeded preview people.
      var url=new URL("php/map-master-search.php",hosted?base:live);url.searchParams.set("country",config.code);
      var response=await requestFetch(url,{cache:"no-store",headers:{Accept:"application/json"},signal:instance.abort.signal});
      if(!response.ok)throw Error("Public search unavailable");
      var rows=core.validateFeed(await response.json(),config.code);
      if(current!==instance||instance.request!==request)return;
      var items=core.filterMasters(rows,region,category);
      instance.view.setState(items.length?"ready":"empty",items);
    } catch(error) {
      if(error.name!=="AbortError"&&current===instance&&instance.request===request)instance.view.setState("error",[]);
    }
  }
  function bindNative(instance) {
    if(!instance.native)return;
    instance.native.shapes.forEach(function(shape){
      var previous=bound.get(shape);
      if(previous?.instance===instance)return;
      if(previous){shape.removeEventListener("click",previous.click,true);shape.removeEventListener("keydown",previous.key);}
      function select(event) {
        if(current!==instance)return;
        instance.lastClick={shape:shape,time:event.timeStamp};
        var id=instance.native.ids.get(shape);
        // Existing maps may toggle a selected region off.
        // Some old maps OR a stale URL prop with local state in aria-pressed.
        instance.region=instance.region===id?"":id;
        instance.view.setRegion(instance.region);invalidate();
      }
      shape.addEventListener("click",select,true);
      function key(event){
        if(shape.tagName.toLowerCase()!=="button"&&(event.key==="Enter"||event.key===" ")) {
          if(instance.lastClick?.shape===shape && instance.lastClick.time>=event.timeStamp && instance.lastClick.time-event.timeStamp<50)return;
          // Observe the original handler once; an accessibility bridge may dispatch a click.
          var before=instance.request;
          requestAnimationFrame(function(){
            if(current!==instance||before!==instance.request)return;
            var id=instance.native.ids.get(shape);
            instance.region=instance.region===id?"":id;
            instance.view.setRegion(instance.region);invalidate();
          });
        }
      }
      shape.addEventListener("keydown",key);
      bound.set(shape,{instance:instance,click:select,key:key});
    });
  }
  function scan() {
    scheduled=false;
    if(!configs)return;
    var key=locale(),config=configs.variants[key];
    if(!config || !config.map || !config.categories.length) {cleanup();return;}
    var native=findNativeMap(config),r=route();
    // Mount only beside a real existing home map, or on a prelaunch home with no map.
    if(!native && !(config.prelaunch && r==="/")) {cleanup();return;}
    if(current && (current.config!==config || !document.body.contains(current.root)))cleanup();
    if(current) {
      current.native=native;bindNative(current);return;
    }
    var mount=document.createElement("div");mount.dataset.unifiedMapSearch=config.code;
    if(native) {
      var section=native.svg.closest("section");
      var container=section?.querySelector(".container")||section;
      if(!container)return;
      container.appendChild(mount);
    } else {
      var hero=document.querySelector(".hero");
      if(!hero)return;
      hero.insertAdjacentElement("afterend",mount);
    }
    var params=query(),region=params.get("region")||params.get("county")||"",category=params.get("category")||"";
    var regionOption=config.map.regions.find(function(row){return [row.id,row.name].concat(row.aliases||[]).map(core.normalize).includes(core.normalize(region));});
    current={config:config,native:native,root:mount,region:regionOption?.id||"",
      category:config.categories.some(function(row){return row.id===category;})?category:"",request:0};
    var instance=current;
    instance.view=window.NetworkMapFinderView.create(mount,{
      copy:config.copy,regions:config.map.regions,categories:config.categories,selectedRegion:instance.region,
      selectedCategory:instance.category,map:native?null:config.map,
      onRegion:function(id) {
        if(current!==instance)return;
        var shape=instance.native?.shapes.find(function(s){return instance.native.ids.get(s)===(id||instance.region);});
        var already=instance.region===id;
        if(shape&&!already&&(id||shape.getAttribute("aria-pressed")==="true"))shape.dispatchEvent(new MouseEvent("click",{bubbles:true}));
        instance.region=id;invalidate();
      },
      onCategory:function(id){if(current===instance){instance.category=id;invalidate();}},
      onSubmit:submit
    });
    if(!native&&config.map.source) {
      var credit=document.createElement("small"),source=document.createElement("a"),license=document.createElement("a");
      credit.className="nmf-map-credit";
      source.textContent="geoBoundaries";source.href=config.map.source.url;source.target="_blank";source.rel="noopener noreferrer";
      license.textContent=config.code==="pl"?"ODbL 1.0":config.code==="it"?"CC BY 3.0":"CC BY 4.0";
      license.href=config.code==="pl"?"https://opendatacommons.org/licenses/odbl/1-0/":"https://creativecommons.org/licenses/by/"+(config.code==="it"?"3.0":"4.0")+"/";
      license.target="_blank";license.rel="noopener noreferrer";
      credit.append(source,document.createTextNode(" · "),license);mount.appendChild(credit);
    }
    bindNative(instance);
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan);}}
  requestFetch(new URL("data/map-finder-config.json",base),{cache:"no-store"})
    .then(function(response){if(!response.ok)throw Error("Search configuration unavailable");return response.json();})
    .then(function(data){if(data.site!==site)throw Error("Wrong country site configuration");configs=data;new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});schedule();})
    .catch(function(error){console.error("Map search:",error.message);});
  window.addEventListener("hashchange",schedule);
  window.addEventListener("popstate",schedule);
})( );