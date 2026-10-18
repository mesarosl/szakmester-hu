/* HU-only county overview. Existing role-specific searches remain available. */
(function (global) {
  "use strict";
  var active = null, feed = null, feedTime = 0, pending = null;
  var masterPath = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
  var jobPath = "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  var categoryPath = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function params() {
    var result = new URLSearchParams(location.search);
    if (location.hash.includes("?")) new URLSearchParams(location.hash.split("?")[1]).forEach(function (v, k) { result.set(k, v); });
    return result;
  }
  function route() { return (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/$/, "") || "/"; }
  function lookup(config, value) {
    var normalized = global.NetworkMapFinderCore.normalize(value);
    return config.map.regions.find(function (r) {
      return [r.id, r.name].concat(r.aliases || []).some(function (s) { return global.NetworkMapFinderCore.normalize(s) === normalized; });
    }) || null;
  }
  function link(path, county, selection) {
    var url = new URL(location.href);
    if(url.pathname==="/munka-feladas.php")url.pathname="/";
    var q = new URLSearchParams();
    if (county) q.set("county", county);
    if (selection && selection.category) q.set("category", selection.category);
    if (selection && selection.subcategory) q.set("subcategory", selection.subcategory);
    url.search = "";
    url.hash = path + (q.size ? "?" + q : "");
    return url.href;
  }
  function save(instance) {
    var q = params(), region = lookup(instance.config, instance.region);
    q.delete("region");
    if (region) q.set("county", region.name); else q.delete("county");
    if (instance.category) q.set("category", instance.category); else q.delete("category");
    if (instance.subcategory) q.set("subcategory", instance.subcategory); else q.delete("subcategory");
    q.delete("subcategoryParent");
    var url = new URL(location.href);
    if (url.hash.startsWith("#/")) {
      url.hash = url.hash.split("?")[0] + (q.size ? "?" + q : "");
      ["county","region","category","subcategory","subcategoryParent"].forEach(function (key) { url.searchParams.delete(key); });
    } else url.search = q.toString();
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  }
  function render(instance) {
    if (active !== instance) return;
    var region = lookup(instance.config, instance.region);
    instance.caption.textContent = region ? region.name : "Magyarország összesen";
    instance.clear.hidden = !region;
    var values = feed && (region ? feed.counties.find(function (r) { return r.county === region.name; }) : feed.totals);
    instance.status.textContent = instance.error ? "Az összesítés nem tölthető be. Próbálja újra." : !values ? "Összesítés betöltése…" : "";
    instance.retry.hidden = !instance.error;
    instance.cells.forEach(function (cell) {
      var text = instance.error ? "Nem elérhető" : values ? Number(values[cell.type]).toLocaleString("hu-HU") : "…";
      if (cell.value.textContent !== text) cell.value.textContent = text;
      cell.anchor.href = link(cell.path, region && region.name);
    });
  }
  function load(instance) {
    instance.error = false;
    render(instance);
    if (feed && Date.now() - feedTime < 30000) return Promise.resolve(feed);
    if (!pending) pending = instance.fetch(new URL("php/map-activity.php", instance.config.publicOrigin), {cache:"no-store",credentials:"same-origin"})
      .then(function (r) { if (!r.ok) throw Error("Map counts unavailable"); return r.json(); })
      .then(function (data) {
        var valid = function (r) { return r && ["masters","workers","jobs"].every(function (k) { return Number.isSafeInteger(r[k]) && r[k] >= 0; }); };
        if (!data || !valid(data.totals) || !Array.isArray(data.counties) ||
            !instance.config.map.regions.every(function (r) { return data.counties.some(function (v) { return v.county === r.name && valid(v); }); }))
          throw Error("Invalid public map counts");
        feed = data; feedTime = Date.now(); return data;
      }).finally(function () { pending = null; });
    return pending.then(function () { if (active === instance) { instance.error = false; render(instance); } })
      .catch(function () { feed = null; feedTime = 0; if (active === instance) { instance.error = true; render(instance); } });
  }
  function syncNative(instance, county, force) {
    // Synchronize real existing filters, never registration or arbitrary category inputs.
    var candidates = Array.from(document.querySelectorAll("select")).filter(function (s) {
      return !s.closest("[data-hu-map-activity],header,footer") && s.getClientRects().length &&
        Array.from(s.options).filter(function (o) { return !!lookup(instance.config,o.value || o.textContent.trim()); }).length >= 15;
    });
    var changed=false;
    function set(s,option) {
      if(!option || s.value===option.value)return;
      changed=true;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s,option.value);
      s.dispatchEvent(new Event("input",{bubbles:true}));
      s.dispatchEvent(new Event("change",{bubbles:true}));
    }
    candidates.forEach(function (s) {
      var wanted=lookup(instance.config,county);
      var option = Array.from(s.options).find(function (o) {
        var actual=lookup(instance.config,o.value || o.textContent.trim());
        return wanted ? actual && actual.id===wanted.id : o.value==="";
      });
      set(s,option);
    });
    var ready=candidates.length>0;
    if(instance.path==="/munka-feladas.php"){
      var input=document.querySelector('main form:not(.nmf-form) input[name="county"]');
      if(input){
        ready=true;
        if(input.value!==county){
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(input,county);
          input.dispatchEvent(new Event("input",{bubbles:true}));
          input.dispatchEvent(new Event("change",{bubbles:true}));
          changed=true;
        }
      }
    }
    if([masterPath,"/szakmesterek"].includes(instance.path)){
      var all=Array.from(document.querySelectorAll("select")).filter(function(s){return !s.closest("[data-hu-map-activity],header,footer")&&s.getClientRects().length;});
      ["category","subcategory"].forEach(function(key){
        var desired=instance[key];
        if(!desired)return;
        var category=instance.config.categories.find(function(r){return r.id===desired;});
        var controls=all.filter(function(s){return candidates.indexOf(s)<0 && Array.from(s.options).some(function(o){return o.value===desired || key==="category"&&category&&o.textContent.trim()===category.name;});});
        if(!controls.length)ready=false;
        controls.forEach(function(s){set(s,Array.from(s.options).find(function(o){return o.value===desired || key==="category"&&category&&o.textContent.trim()===category.name;}));});
      });
    }
    save(instance);
    if(changed||force){
      global.dispatchEvent(new CustomEvent("szakmester:county-selected", {detail:{county:county}}));
      global.dispatchEvent(new PopStateEvent("popstate", {state:history.state}));
    }
    return ready;
  }
  function choose(instance, id) {
    instance.region = id || "";
    instance.view.setRegion(instance.region);
    save(instance);
    render(instance);
    var region = lookup(instance.config, instance.region);
    syncNative(instance, region ? region.name : "",true);
  }
  function children(instance, restore) {
    if (!instance.children) {
      instance.children = instance.fetch(new URL("php/subcategories.php?all=1", instance.config.publicOrigin), {cache:"no-store"})
        .then(function (r) { if (!r.ok) throw Error("Subcategories unavailable"); return r.json(); })
        .then(function (rows) {
          if (!Array.isArray(rows) || !rows.every(function (r) { return r && typeof r.parentSlug === "string" && typeof r.slug === "string" && typeof r.name === "string"; })) throw Error("Invalid subcategories");
          return rows;
        }).catch(function (e) { instance.children = null; throw e; });
    }
    instance.view.setSubcategories([], "", true, false);
    var category = instance.category;
    return instance.children.then(function (rows) {
      if (active !== instance || category !== instance.category) return;
      var options = rows.filter(function (r) { return !category || r.parentSlug === category; })
        .map(function (r) { return {id:category ? r.slug : r.parentSlug + ":" + r.slug,name:r.name,parentId:r.parentSlug}; });
      instance.childOptions = options;
      instance.subcategory = options.some(function (r) { return r.id === restore; }) ? restore : "";
      instance.view.setSubcategories(options, instance.subcategory, false, false);
    }).catch(function () { if (active === instance) instance.view.setSubcategories([], "", false, true); });
  }
  function cleanup() {
    if (!active) return;
    active.view.destroy(); active.root.remove();
    if (active.original) {
      active.original.hidden = active.originalHidden;
      if (active.originalDisplay) active.original.style.setProperty("display", active.originalDisplay, active.originalPriority);
      else active.original.style.removeProperty("display");
    }
    active = null;
  }
  function scan(config, requestFetch, native) {
    config.map.regions.forEach(function(r){
      if(r.name==="Csongrád"){r.aliases=(r.aliases||[]).concat(["Csongrád","Csongrád-Csanád"]);r.name="Csongrád-Csanád";}
    });
    var path = route(), home = path === "/";
    var supported = home || [masterPath,jobPath,categoryPath,"/munkat-keresok","/szakmesterek","/munkaborze","/mesterségek","/munka-feladas.php"].includes(path);
    if (!supported) { cleanup(); return; }
    if (document.querySelector("[data-hu-map-react]")) { cleanup(); return; }
    if (active && (active.path !== path || !active.root.isConnected)) cleanup();
    if (active) {
      var selected = lookup(config, params().get("county") || params().get("region") || "");
      if (active.region !== (selected && selected.id || "")) {
        active.region = selected && selected.id || ""; active.view.setRegion(active.region); render(active);
      }
      if(!active.initialSync){
        var q=params(),nextCategory=q.get("category")||"",nextChild=q.get("subcategory")||"";
        if(active.category!==nextCategory||active.subcategory!==nextChild){
          active.category=nextCategory;active.subcategory=nextChild;
          active.view.setCategory(nextCategory);children(active,nextChild);
        }
      }
      if(!home&&active.initialSync&&syncNative(active,selected ? selected.name : ""))active.initialSync=false;
      return;
    }
    var original = home && (document.querySelector("[data-hu-map-placeholder]") || native && native.svg.closest("section"));
    if (home && !original) return;
    var main = document.querySelector("main") || document.getElementById("root");
    if (!main) return;
    var root = node("div", "hu-map-activity" + (home ? "" : " hu-map-activity--compact"));
    root.dataset.huMapActivity = "";
    if (original) original.insertAdjacentElement("beforebegin", root);
    else {
      var heading = main.querySelector("h1");
      var hero = heading && (heading.closest("section") || heading.closest(".container"));
      if (hero && hero !== main) hero.insertAdjacentElement("afterend", root);
      else if(heading)heading.insertAdjacentElement("afterend",root);
      else main.insertBefore(root, main.firstChild);
    }
    var initial = params(), selected = lookup(config, initial.get("county") || initial.get("region") || "");
    var instance = {path:path,config:config,fetch:requestFetch,root:root,original:original,region:selected && selected.id || "",
      category:initial.get("category") || "",subcategory:initial.get("subcategory") || "",cells:[],error:false,initialSync:!home&&path!==categoryPath&&(path!=="/munka-feladas.php"||!!selected)};
    if (original) {
      instance.originalHidden = original.hidden;
      instance.originalDisplay = original.style.getPropertyValue("display");
      instance.originalPriority = original.style.getPropertyPriority("display");
      original.hidden = true; original.style.setProperty("display", "none", "important");
    }
    active = instance;
    instance.view = global.NetworkMapFinderView.create(root, {
      code:"hu",allowAll:true,map:config.map,regions:config.map.regions,categories:config.categories,
      selectedRegion:instance.region,selectedCategory:instance.category,
      copy:Object.assign({}, config.copy, {title:"Interaktív megyei áttekintő",region:"Megye",chooseRegion:"Összes megye",
        category:"Kategória",chooseCategory:"Minden kategória",subcategory:"Alkategória",chooseParent:"Minden alkategória",
        allSubcategories:"Minden alkategória",noSubcategories:"Nincs alkategória",subcategoryError:"Az alkategóriák nem tölthetők be.",show:"Keresés",retry:"Újrapróbálom"}),
      onRegion:function (id) { choose(instance,id); },
      onCategory:function (id) { instance.category=id;instance.subcategory="";save(instance);children(instance,""); },
      onSubcategory:function (id) { instance.subcategory=id;save(instance); },
      onSubcategoryRetry:function () { instance.children=null;children(instance,instance.subcategory); },
      onSubmit:function () {
        var option=(instance.childOptions || []).find(function (r) { return r.id===instance.subcategory; });
        var category=instance.category || option && option.parentId || "";
        var sub=instance.subcategory.includes(":") ? instance.subcategory.split(":").slice(1).join(":") : instance.subcategory;
        var region=lookup(config,instance.region);
        location.assign(link(masterPath,region && region.name,{category:category,subcategory:sub}));
      }
    });
    var wrapper=root.querySelector(".network-map-finder"), form=root.querySelector(".nmf-form"), map=root.querySelector(".nmf-map-area");
    var overview=node("div","hu-map-activity__overview"), summary=node("div","hu-map-activity__summary");
    var table=node("table","hu-map-activity__table");
    instance.caption=node("caption","","Magyarország összesen");table.appendChild(instance.caption);
    var tbody=node("tbody");
    [["masters","Összes hirdetés",masterPath],["workers","Összes munkakereső","/munkat-keresok"],["jobs","Összes feltett munka",jobPath]].forEach(function (row) {
      var tr=node("tr"),th=node("th"),a=node("a","",row[1]),td=node("td","","…");
      th.scope="row";th.appendChild(a);tr.append(th,td);tbody.appendChild(tr);
      instance.cells.push({type:row[0],path:row[2],anchor:a,value:td});
    });
    table.appendChild(tbody);summary.appendChild(table);
    instance.status=node("p","hu-map-activity__status");instance.status.setAttribute("role","status");summary.appendChild(instance.status);
    instance.retry=node("button","nmf-retry","Újrapróbálom");instance.retry.type="button";instance.retry.hidden=true;instance.retry.onclick=function () { feed=null;load(instance); };summary.appendChild(instance.retry);
    instance.clear=node("button","hu-map-activity__clear","Összes megye");instance.clear.type="button";instance.clear.onclick=function () { choose(instance,""); };summary.appendChild(instance.clear);
    overview.append(map,summary);wrapper.insertBefore(overview,form);
    var title=node("h3","hu-map-activity__quick-title","Gyorskereső");wrapper.insertBefore(title,form);
    map.querySelectorAll("[data-region-id]").forEach(function (p) {
      var r=lookup(config,p.getAttribute("data-region-id")),title=document.createElementNS("http://www.w3.org/2000/svg","title");
      title.textContent=r ? r.name : "";p.appendChild(title);
    });
    render(instance);load(instance);children(instance,instance.subcategory);
  }
  global.HuMapActivity = {scan:scan,cleanup:cleanup};
  global.addEventListener("focus", function () { if (active) load(active); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && active) load(active); });
})(window);
