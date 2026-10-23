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
  var knownMapSelectors={
    fachmeister:{map:".fach-home-browse__map",svg:".fach-home-browse__map svg",catalog:".fach-home-browse__catalog",host:".fach-home-browse"},
    werkbijons:{map:".home-category-map-browser__map",svg:".home-category-map-browser__map-content svg",catalog:".home-category-map-browser__catalog",host:".home-category-map-browser"},
    mojmajstor:{map:".country-home-map-panel",svg:".country-home-map svg",catalog:".country-home-category-browser",host:".country-home-map-slot"}
  };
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
    var routes={hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","crna-gora":"me",makedonija:"mk"};
    var routed=routes[r.split("/")[1]];
    if(routed)return routed==="rs"?(params.get("script")==="cyr"?"rs-cyr":"rs-lat"):routed;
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
    current.abort?.abort(); current.subcategoryAbort?.abort(); current.view.destroy(); current.root.remove();
    if(current.masterRoute)document.documentElement.removeAttribute("data-nmf-search-stable");
    restoreCompactCatalog(current);current=null;
  }
  function saveSelection() {
    var params=query();
    if(current.region)params.set("region",current.region);else params.delete("region");
    if(current.category)params.set("category",current.category);else params.delete("category");
    if(current.subcategory)params.set("subcategory",current.subcategory);else params.delete("subcategory");
    if(current.subcategoryParent)params.set("subcategoryParent",current.subcategoryParent);else params.delete("subcategoryParent");
    var url=new URL(location.href);
    if(url.hash) {
      url.hash=url.hash.split("?")[0]+(params.size?"?"+params:"");
      // Older national maps read the outer query, whereas their hash routers read the inner query.
      var outer=new URLSearchParams(url.search);
      ["region","category","subcategory","subcategoryParent"].forEach(function(key){if(params.has(key))outer.set(key,params.get(key));else outer.delete(key);});
      url.search=outer.toString();
    }
    else url.search=params.toString();
    // Keep the existing country route and script/language parameters intact.
    history.replaceState(history.state,"",url);
  }
  function invalidate(refreshNative) {
    current.abort?.abort();current.abort=null;
    current.request=(current.request||0)+1;current.view.setState("idle",[]);saveSelection();
    var instance=current;
    // Existing React map handlers may rewrite the query after their native click listener.
    requestAnimationFrame(function(){
      if(current!==instance)return;
      saveSelection();
      // Refresh URL-driven React props after its native handler, not during event capture.
      if(refreshNative)window.dispatchEvent(new PopStateEvent("popstate",{state:history.state}));
    });
  }
  function regionFromLabels(config,labels) {
    var normalized=(labels||[]).filter(Boolean).map(core.normalize);
    return config.map.regions.find(function(row){
      return [row.id,row.name].concat(row.aliases||[])
        .filter(function(alias){return typeof alias==="string"&&alias.length>1&&!/^\d+$/.test(alias);})
        .some(function(alias){
          var name=core.normalize(alias);
          return normalized.some(function(label){return label===name||label.endsWith(" "+name)||name.endsWith(" "+label);});
        });
    })||null;
  }
  var subcategoryCopy = {
    hu:["Alkategória","Minden alkategória","Minden alkategória","Nincs alkategória","Az alkategóriák nem tölthetők be."],
    de:["Unterkategorie","Zuerst ein Gewerk wählen","Alle Unterkategorien","Keine Unterkategorien","Unterkategorien konnten nicht geladen werden."],
    at:["Unterkategorie","Zuerst ein Gewerk wählen","Alle Unterkategorien","Keine Unterkategorien","Unterkategorien konnten nicht geladen werden."],
    nl:["Vakrichting","Kies eerst een vakgebied","Alle vakrichtingen","Geen vakrichtingen","Vakrichtingen konden niet worden geladen."],
    si:["Podkategorija","Najprej izberite kategorijo","Vse podkategorije","Ni podkategorij","Podkategorij ni mogoče naložiti."],
    hr:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    ba:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    me:["Potkategorija","Prvo odaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    mk:["Поткатегорија","Прво изберете категорија","Сите поткатегории","Нема поткатегории","Поткатегориите не може да се вчитаат."],
    "rs-lat":["Potkategorija","Prvo izaberite kategoriju","Sve potkategorije","Nema potkategorija","Potkategorije nije moguće učitati."],
    "rs-cyr":["Поткатегорија","Прво изаберите категорију","Све поткатегорије","Нема поткатегорија","Поткатегорије није могуће учитати."],
    ro:["Subcategorie","Alegeți mai întâi o categorie","Toate subcategoriile","Fără subcategorii","Subcategoriile nu au putut fi încărcate."],
    pl:["Podkategoria","Najpierw wybierz kategorię","Wszystkie podkategorie","Brak podkategorii","Nie udało się wczytać podkategorii."]
  };
  var allRegionEmpty={
    hu:"Nincs jóváhagyott nyilvános mesterprofil a kiválasztott feltételekkel.",
    de:"Keine freigegebenen öffentlichen Profile für diese Suchkriterien.",
    at:"Keine freigegebenen öffentlichen Profile für diese Suchkriterien.",
    nl:"Geen goedgekeurde openbare vakmensenprofielen voor deze zoekopdracht.",
    si:"Za te iskalne pogoje ni odobrenih javnih profilov mojstrov.",
    hr:"Nema odobrenih javnih profila majstora za ove kriterije.",
    ba:"Nema odobrenih javnih profila majstora za ove kriterije.",
    me:"Nema odobrenih javnih profila majstora za ove kriterijume.",
    mk:"Нема одобрени јавни профили на мајстори за овие критериуми.",
    "rs-lat":"Nema odobrenih javnih profila majstora za ove kriterijume.",
    "rs-cyr":"Нема одобрених јавних профила мајстора за ове критеријуме.",
    ro:"Nu există profiluri publice aprobate pentru aceste criterii.",
    pl:"Brak zatwierdzonych publicznych profili dla tych kryteriów."
  };
  async function loadSubcategories(instance, selected) {
    instance.subcategoryAbort?.abort();
    var category=instance.category;
    instance.subcategories=[];
    instance.subcategoryLoading=true;
    instance.subcategoryError=false;
    instance.view.setSubcategories([], "", true, false);
    var abort=new AbortController();instance.subcategoryAbort=abort;
    try {
      var rows;
      if(instance.config.code==="hu") {
        var url=new URL("php/subcategories.php",instance.config.publicOrigin);
        url.searchParams.set("all","1");
        var response=await requestFetch(url,{cache:"no-store",signal:abort.signal,headers:{Accept:"application/json"}});
        if(!response.ok)throw Error("Subcategory service unavailable");
        var data=await response.json();
        if(!Array.isArray(data)||!data.every(function(row){return row&&typeof row.parentSlug==="string"&&typeof row.slug==="string"&&typeof row.name==="string";}))
          throw Error("Invalid subcategory catalogue");
        rows=data.filter(function(row){return !category||row.parentSlug===category;}).map(function(row){var parent=instance.config.categories.find(function(p){return p.id===row.parentSlug;});return {id:category?row.slug:row.parentSlug+":"+row.slug,parentId:row.parentSlug,name:row.name+(!category&&parent?" — "+parent.name:""),aliases:[row.slug,String(row.id),row.name]};});
      } else {
        var catalogue=window.NetworkMapFinderSubcategories?.[instance.config.locale];
        if(!Array.isArray(catalogue))throw Error("Missing country subcategories");
        rows=catalogue.filter(function(row){return !category||row.parentId===category;});
      }
      if(abort.signal.aborted||current!==instance||instance.category!==category)return;
      instance.subcategories=rows;
      instance.subcategoryLoading=false;
      var chosen=rows.find(function(row){return row.id===selected||row.parentId===instance.subcategoryParent&&(row.aliases||[]).includes(selected);});
      instance.subcategory=chosen?.id||"";
      instance.subcategoryParent=chosen?.parentId||"";
      instance.view.setSubcategories(rows,instance.subcategory,false,false);
      saveSelection();
    } catch(error) {
      if(abort.signal.aborted||current!==instance||instance.category!==category)return;
      instance.subcategoryLoading=false;instance.subcategoryError=true;
      instance.view.setSubcategories([],"",false,true);
    }
  }
  function mapLabels(element) {
    return [element.getAttribute("aria-label"),element.querySelector?.("title")?.textContent,
      element.querySelector?.("span:not([aria-hidden])")?.textContent,element.textContent].filter(Boolean);
  }
  function layoutDefinition(config) {
    if(config.code==="hu")return null;
    var selectors=knownMapSelectors[site];
    if(!selectors)return null;
    var map=document.querySelector(selectors.map),host=document.querySelector(selectors.host),catalog=document.querySelector(selectors.catalog);
    return map&&host&&catalog&&host.contains(catalog)?{map:map,host:host,catalog:catalog}:null;
  }
  var catalogSelectors={
    fachmeister:{grid:".fach-home-browse__grid",card:".fach-home-browse__card",title:".fach-home-browse__title"},
    mojmajstor:{grid:".country-home-category-browser__grid",card:".country-home-category-card",title:".country-home-category-card__title"},
    werkbijons:{grid:".home-category-map-browser__grid",card:".home-category-map-browser__card",title:".home-category-map-browser__title"}
  };
  var compactCopy={
    de:["Alle anzeigen","Weniger anzeigen"],at:["Alle anzeigen","Weniger anzeigen"],
    si:["Prikaži vse","Prikaži manj"],hr:["Prikaži sve","Prikaži manje"],
    ba:["Prikaži sve","Prikaži manje"],me:["Prikaži sve","Prikaži manje"],
    mk:["Прикажи сè","Прикажи помалку"],"rs-lat":["Prikaži sve","Prikaži manje"],
    "rs-cyr":["Прикажи све","Прикажи мање"],nl:["Toon alle vakgebieden","Toon minder"]
  };
  function categorySlug(value) {
    try {value=decodeURIComponent(String(value||""));} catch (_) {}
    return core.normalize(value).replace(/[^\p{L}\p{N}]/gu,"");
  }
  function associateHomeTradeLinks(instance,definition) {
    var selectors=catalogSelectors[site];
    if(!selectors||!definition?.catalog)return;
    definition.catalog.querySelectorAll(selectors.title).forEach(function(link){
      if(link.getAttribute("data-nmf-category"))return;
      var categories=instance.config.categories||[],href=link.getAttribute("href")||link.href||"";
      var path="",params=new URLSearchParams();
      try {var parsed=new URL(href,location.href);path=parsed.pathname;params=parsed.searchParams;} catch (_) {}
      var directId=params.get("category")||params.get("vakgebied")||"";
      var direct=directId&&categories.filter(function(row){return String(row.id)===directId;});
      var segments=path.split("/").filter(Boolean);
      var tail=categorySlug(segments[segments.length-1]||"");
      var bySlug=tail&&categories.filter(function(row){
        return [row.id,row.name].concat(row.aliases||[]).some(function(value){return categorySlug(value)===tail;});
      });
      var label=categorySlug(link.textContent||"");
      var byName=label&&categories.filter(function(row){return categorySlug(row.name)===label;});
      var matches=direct?.length===1?direct:bySlug?.length===1?bySlug:byName?.length===1?byName:[];
      if(matches.length===1)link.setAttribute("data-nmf-category",String(matches[0].id));
    });
  }
  function applyCompactCatalog(instance) {
    var definition=layoutDefinition(instance.config),selectors=catalogSelectors[site];
    if(!definition||!selectors)return;
    var catalog=definition.catalog,grid=catalog.querySelector(selectors.grid);
    instance.compactCatalog=catalog;instance.compactHost=definition.host;
    // Native home components render the same selector directly. Never override
    // their own React state or duplicate their Show-all control.
    if(catalog.hasAttribute("data-compact-native")) {
      definition.host.classList.add("nmf-compact-home");
      associateHomeTradeLinks(instance,definition);
      return;
    }
    catalog.classList.add("nmf-compact-catalog");
    definition.host.classList.add("nmf-compact-home");
    associateHomeTradeLinks(instance,definition);
    if(!grid)return;
    var active=catalog.querySelector('[role="tab"][aria-selected="true"]');
    var groupKey=active?.textContent?.trim()||"";
    if(instance.compactGroup!==groupKey){instance.compactGroup=groupKey;instance.compactExpanded=false;}
    var cards=Array.from(grid.querySelectorAll(selectors.card));
    cards.forEach(function(card,index){
      card.dataset.nmfCompactHidden="true";
      card.hidden=!instance.compactExpanded&&index>=8;
    });
    var button=catalog.querySelector("[data-nmf-show-all]");
    var labels=compactCopy[instance.config.locale]||compactCopy[instance.config.code]||compactCopy.de;
    if(cards.length<=8) {
      button?.remove();return;
    }
    if(!button) {
      button=document.createElement("button");button.type="button";
      button.className="nmf-show-all";button.dataset.nmfShowAll="true";
      grid.insertAdjacentElement("afterend",button);
    }
    var label=instance.compactExpanded?labels[1]:labels[0];
    if(button.textContent!==label)button.textContent=label;
    var expanded=instance.compactExpanded?"true":"false";
    if(button.getAttribute("aria-expanded")!==expanded)button.setAttribute("aria-expanded",expanded);
  }
  function restoreCompactCatalog(instance) {
    if(!instance)return;
    instance.compactCatalog?.classList.remove("nmf-compact-catalog");
    instance.compactHost?.classList.remove("nmf-compact-home");
    instance.compactCatalog?.querySelectorAll("[data-nmf-compact-hidden]").forEach(function(card){
      card.hidden=false;delete card.dataset.nmfCompactHidden;
    });
    instance.compactCatalog?.querySelector("[data-nmf-show-all]")?.remove();
  }
  function applyCompactRegionLists(instance) {
    var definition=layoutDefinition(instance.config);
    if(!definition)return;
    var locale=instance.config.locale||instance.config.code;
    var labels={
      nl:["Toon alle provincies","Verberg provincies"],
      de:["Alle Bundesländer anzeigen","Bundesländer verbergen"],
      at:["Alle Bundesländer anzeigen","Bundesländer verbergen"]
    }[locale]||["Show all regions","Hide regions"];
    function collapse(content,insertBefore,count) {
      if(!content||content.closest?.("details")||content.dataset.nmfDisclosureReady==="true")return;
      var id=content.id||("nmf-region-list-"+instance.config.code+"-"+(content.dataset.nmfRegionList||"items"));
      content.id=id;
      content.dataset.nmfDisclosureReady="true";
      content.hidden=true;
      var button=document.createElement("button");
      button.type="button";button.className="nmf-region-disclosure";
      button.dataset.nmfRegionDisclosure="true";
      button.setAttribute("aria-controls",id);
      button.setAttribute("aria-expanded","false");
      button.textContent=labels[0]+" ("+count+")";
      button.addEventListener("click",function(){
        var expanded=button.getAttribute("aria-expanded")!=="true";
        button.setAttribute("aria-expanded",expanded?"true":"false");
        content.hidden=!expanded;
        button.textContent=labels[expanded?1:0]+" ("+count+")";
      });
      insertBefore.parentNode.insertBefore(button,insertBefore);
    }
    if(site==="werkbijons") {
      definition.map.querySelectorAll(".netherlands-map__province-list").forEach(function(list){
        var panel=list.closest(".netherlands-map__province-panel");
        if(panel&&!panel.matches("details"))collapse(list,list,instance.config.map.regions.length);
      });
    }
    if(site==="fachmeister") {
      definition.map.querySelectorAll("table").forEach(function(table){
        var heading=table.previousElementSibling;
        if(!heading||!/Bundesländer/i.test(heading.textContent)||table.closest("details"))return;
        collapse(table,table,instance.config.map.regions.length);
      });
    }
  }
  function handleCompactClick(event) {
    if(!current?.compactCatalog)return;
    var target=event.target?.nodeType===3?event.target.parentElement:event.target;
    var more=target?.closest?.("[data-nmf-show-all]");
    if(more&&current.compactCatalog.contains(more)) {
      event.preventDefault();event.stopPropagation();
      current.compactExpanded=!current.compactExpanded;applyCompactCatalog(current);return;
    }
    var tab=target?.closest?.('[role="tab"]');
    if(tab&&current.compactCatalog.contains(tab)) {
      current.compactExpanded=false;
      requestAnimationFrame(function(){if(current)applyCompactCatalog(current);});
    }
  }
  function handleHomeTradeClick(event) {
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var target=event.target?.nodeType===3?event.target.parentElement:event.target;
    var link=target?.closest?.("a[data-nmf-category]");
    if(!link||link.target==="_blank"||link.hasAttribute?.("download")||!current)return;
    var categoryId=String(link.getAttribute("data-nmf-category")||"");
    var category=current.config.categories.find(function(row){return String(row.id)===categoryId;});
    if(!category||!current.region)return;
    event.preventDefault();
    event.stopPropagation();
    current.abort?.abort();
    current.category=category.id;
    current.subcategory="";
    current.view.setRegion(current.region);
    current.view.setCategory(current.category);
    saveSelection();
    var instance=current;
    loadSubcategories(instance,"").then(function(){
      if(current===instance&&instance.category===category.id)return submit();
    }).then(function(){
      if(current!==instance)return;
      var status=instance.root.querySelector(".nmf-status")||instance.root;
      status.focus?.({preventScroll:true});
    });
  }
  function findNativeMap(config) {
    if(!config.map) return null;
    var paths=new Map();
    config.map.regions.forEach(function(region){region.units.forEach(function(d){paths.set(normalizePath(d),region.id);});});
    var found=null,definition=layoutDefinition(config),known=knownMapSelectors[site];
    var candidates=definition&&known?Array.from(document.querySelectorAll(known.svg)):[];
    // Exact boundary matching stays preferred. Limit the fallback to the known
    // national-map component so unrelated SVG controls can never become regions.
    (candidates.length?candidates:Array.from(document.querySelectorAll("svg"))).forEach(function(svg){
      if(found||svg.closest(".network-map-finder"))return;
      var shapes=Array.from(svg.querySelectorAll("path[d]")).filter(function(shape){return paths.has(normalizePath(shape.getAttribute("d")));});
      if(shapes.length>=Math.min(3,config.map.regions.length)) found={svg,shapes,paths};
      else if(definition&&known&&svg.matches(known.svg)) {
        var idMap=new WeakMap(),fallback=[];
        if(site==="mojmajstor") {
          var groups=Array.from(svg.children).filter(function(child){return child.tagName.toLowerCase()==="g"&&child.querySelector("path[role='button']");});
          var valid=groups.length===config.map.regions.length&&groups.every(function(group,index){
            var groupPaths=Array.from(group.querySelectorAll("path[role='button']"));
            var expected=config.map.regions[index].units.length;
            if(groupPaths.length!==expected)return false;
            groupPaths.forEach(function(shape){idMap.set(shape,config.map.regions[index].id);fallback.push(shape);});
            return true;
          });
          if(!valid)fallback=[];
        } else {
          Array.from(svg.querySelectorAll("path[role='button'],path[aria-label]")).forEach(function(shape){
            var region=regionFromLabels(config,mapLabels(shape));
            if(region){idMap.set(shape,region.id);fallback.push(shape);}
          });
        }
        if(fallback.length>=Math.min(3,config.map.regions.length)) {
          found={svg:svg,shapes:fallback,paths:paths,ids:idMap};
        }
      }
    });
    if(found) {
      found.ids=found.ids||new WeakMap();
      var targets=new Set();
      found.shapes.forEach(function(shape){
        var parent=shape.closest?.('[role="button"]');
        var target=parent&&found.svg.contains(parent)?parent:shape;
        var id=found.ids.get(shape)||paths.get(normalizePath(shape.getAttribute("d")));
        if(id){found.ids.set(target,id);targets.add(target);}
      });
      found.shapes=Array.from(targets);
      // Region list buttons are read only inside the known country's map component.
      var buttonScope=definition&&known?definition.map:found.svg.parentElement;
      (buttonScope?buttonScope.querySelectorAll("button[aria-pressed]"):[]).forEach(function(button){
        if(button.closest?.(".network-map-finder"))return;
        var region=regionFromLabels(config,mapLabels(button));
        if(region&&!targets.has(button)){found.ids.set(button,region.id);found.shapes.push(button);targets.add(button);}
      });
    }
    return found;
  }
  async function submit() {
    if(!current)return;
    var instance=current,config=instance.config;
    var region=config.map.regions.find(function(row){return row.id===instance.region;});
    var category=config.categories.find(function(row){return row.id===instance.category;});
    if((!category&&!instance.subcategory)||instance.subcategoryLoading||instance.subcategoryError)return;
    var subcategory=instance.subcategories?.find(function(row){return row.id===instance.subcategory;});
    if(instance.subcategory&&!subcategory)return;
    var effectiveCategory=category||(subcategory&&config.categories.find(function(row){return row.id===subcategory.parentId;}));
    if(!effectiveCategory)return;
    if(config.prelaunch){instance.view.setState("notLaunched",[]);return;}
    instance.abort?.abort();instance.abort=new AbortController();
    var request=++instance.request;
    instance.view.setState("loading",[]);
    try {
      var live=new URL(config.publicOrigin);
      var hosted=base.hostname.replace(/^www\./,"")===live.hostname.replace(/^www\./,"");
      // The preview reads the real, public Loopia approval feed, never seeded preview people.
      var url=new URL("php/map-master-search.php",hosted?base:live);url.searchParams.set("country",config.code);
      if(region)url.searchParams.set("region",instance.region);
      url.searchParams.set("category",effectiveCategory.id);
      if(subcategory)url.searchParams.set("subcategory",subcategory.id);
      var response=await requestFetch(url,{cache:"no-store",headers:{Accept:"application/json"},signal:instance.abort.signal});
      if(!response.ok)throw Error("Public search unavailable");
      var rows=core.validateFeed(await response.json(),config.code);
      if(current!==instance||instance.request!==request)return;
      var items=core.filterMasters(rows,region,effectiveCategory,subcategory);
      instance.view.setState(items.length?"ready":"empty",items,region?null:allRegionEmpty[config.locale]||allRegionEmpty[config.code]);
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
        instance.view.setRegion(instance.region);invalidate(true);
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
             instance.view.setRegion(instance.region);invalidate(true);
          });
        }
      }
      shape.addEventListener("keydown",key);
      bound.set(shape,{instance:instance,click:select,key:key});
    });
  }
  function chooseRegion(instance,id) {
    if(current!==instance)return;
    var shape=instance.native?.shapes.find(function(s){return instance.native.ids.get(s)===(id||instance.region);});
    var already=instance.region===id;
    if(shape&&!already) {
      if(!id&&site==="werkbijons") {
        // The Dutch map has both URL-driven and local selection. After reload,
        // clicking the URL-selected province clears its prop but SELECTS the
        // previously empty local state. Escape clears that local state without
        // running the parent click handler; invalidate clears the URL prop.
        shape.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
      } else if(id||shape.getAttribute("aria-pressed")==="true") {
        shape.dispatchEvent(new MouseEvent("click",{bubbles:true}));
      }
    }
    instance.region=id;invalidate(true);
  }
  function scan() {
    scheduled=false;
    // Older public category heroes rendered a line-break tag as literal text.
    // Normalize only their caption, without interpreting HTML or changing data.
    document.querySelectorAll(".country-public-art > span").forEach(function(caption) {
      if(caption.children.length===0 && /<br\s*\/?>/i.test(caption.textContent)) {
        caption.textContent=caption.textContent.replace(/<br\s*\/?>/gi,"\n");
        caption.style.whiteSpace="pre-line";
      }
    });
    if(!configs)return;
    // The actual mounted React owner is authoritative, including legacy hash
    // spellings and initialization before route normalization has settled.
    if(site==="fachmeister" && document.querySelector(".at-home-finder[data-home-trial-anchor]")) {
      cleanup();return;
    }
    var key=locale(),config=configs.variants[key];
    if(config)window.NetworkMasterSearchEnhancer?.scan(config,requestFetch);
    // Austria's React home owns its integrated map, activity overview and finder.
    // Do not let the generic native-map adapter mount a second finder beside it.
    if(config && config.code==="hu" && window.HuMapActivity) {
      cleanup();
      window.HuMapActivity.scan(config,requestFetch,findNativeMap(config));
      return;
    }
    if(!config || !config.map || !config.categories.length) {cleanup();return;}
    var native=findNativeMap(config),r=route();
    var masterRoute=site==="mojmajstor"&&/^\/(?:majstori|szakmesterek)$/.test(r);
    // Mount only beside a real existing home map, or on a prelaunch home with no map.
    if(!native && !masterRoute && !(config.prelaunch && r==="/")) {cleanup();return;}
    if(current && (current.config!==config || !document.body.contains(current.root)))cleanup();
    if(current) {
      current.native=native;bindNative(current);applyCompactCatalog(current);applyCompactRegionLists(current);return;
    }
    var mount=document.createElement("div");mount.dataset.unifiedMapSearch=config.code;
    if(masterRoute) {
      var main=document.querySelector("main");
      var button=[...(main?.querySelectorAll("button")||[])].find(function(item){return /^\s*Pretraži\s*$/i.test(item.textContent||"");});
      var panel=button?.closest(".max-w-3xl");
      if(!panel)return;
      panel.insertAdjacentElement("afterend",mount);
      mount.className="nmf-master-balkan";
      document.documentElement.dataset.nmfSearchStable="true";
    } else if(native) {
      var known=knownMapSelectors[site],home=known&&document.querySelector(known.host);
      if(home)home.insertAdjacentElement("afterend",mount);
      else {
        var section=native.svg.closest("section");
        var container=section?.querySelector(".container")||section;
        if(!container)return;
        container.appendChild(mount);
      }
    } else {
      var hero=document.querySelector(".hero");
      if(!hero)return;
      hero.insertAdjacentElement("afterend",mount);
    }
    var params=query(),region=params.get("region")||params.get("county")||"",category=params.get("category")||"";
    var regionOption=config.map.regions.find(function(row){return [row.id,row.name].concat(row.aliases||[]).map(core.normalize).includes(core.normalize(region));});
    current={config:config,native:native,root:mount,masterRoute:masterRoute,region:regionOption?.id||"",
      category:config.categories.some(function(row){return row.id===category;})?category:"",
       subcategory:params.get("subcategory")||"",subcategoryParent:params.get("subcategoryParent")||"",subcategories:[],request:0};
    var instance=current;
    applyCompactCatalog(instance);
    applyCompactRegionLists(instance);
    var copy=Object.assign({},config.copy),childCopy=subcategoryCopy[config.locale]||subcategoryCopy[config.code];
    ["subcategory","chooseParent","allSubcategories","noSubcategories","subcategoryError"].forEach(function(key,index){copy[key]=childCopy[index];});
    instance.view=window.NetworkMapFinderView.create(mount,{
      code:config.code,copy:copy,regions:config.map.regions,categories:config.categories,selectedRegion:instance.region,
       selectedCategory:instance.category,map:native||masterRoute?null:config.map,
      onRegion:function(id) {
        chooseRegion(instance,id);
      },
      onCategory:function(id){if(current===instance){instance.category=id;instance.subcategory="";instance.subcategoryParent="";invalidate();loadSubcategories(instance,"");}},
      onSubcategory:function(id){if(current===instance){instance.subcategory=id;instance.subcategoryParent=instance.subcategories.find(function(row){return row.id===id;})?.parentId||"";invalidate();}},
      onSubcategoryRetry:function(){loadSubcategories(instance,instance.subcategory);},
      onSubmit:submit
    });
    loadSubcategories(instance,instance.subcategory);
    if(!native&&!masterRoute&&config.map.source) {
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
  document.addEventListener("click",handleCompactClick,true);
  document.addEventListener("click",handleHomeTradeClick,true);
})( );