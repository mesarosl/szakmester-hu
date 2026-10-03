/* Unified map search; preserves country ownership and all existing navigation. */
(function(){var s=document.createElement('style');s.dataset.networkMapFinder='true';s.textContent=".nmf-map-credit { display: block; max-width: 1120px; margin: 8px auto 20px; padding: 0 16px; font-size: 11px; color: #64748b; }\n.nmf-map-credit a { text-decoration: underline; }\n.nmf-compact-home .fach-map-category-picker { display: none !important; }\n.nmf-compact-home .fach-home-browse__map .grid[class~=\"lg:grid-cols-2\"],\n.nmf-compact-home .netherlands-map__layout {\n  grid-template-columns: minmax(0, 1fr);\n}\n.nmf-compact-home .netherlands-map__svg { max-height: 320px; }\n[data-unified-map-search]:not([data-unified-map-search=\"hu\"]) {\n  box-sizing: border-box;\n  max-width: 1120px;\n  margin-inline: auto;\n  padding: 24px 16px;\n}\n@media (min-width: 1024px) {\n  .nmf-compact-home {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n.nmf-compact-catalog [data-nmf-compact-hidden][hidden] { display: none !important; }\n.nmf-compact-catalog .fach-home-browse__heading > div > p,\n.nmf-compact-catalog .fach-home-browse__search,\n.nmf-compact-catalog .fach-home-browse__results,\n.nmf-compact-catalog .fach-home-browse__card-top small,\n.nmf-compact-catalog .fach-home-browse__description,\n.nmf-compact-catalog .fach-home-browse__details,\n.nmf-compact-catalog .home-category-map-browser__heading > div > p,\n.nmf-compact-catalog .home-category-map-browser__search,\n.nmf-compact-catalog .home-category-map-browser__result-count,\n.nmf-compact-catalog .home-category-map-browser__card-top small,\n.nmf-compact-catalog .home-category-map-browser__description,\n.nmf-compact-catalog .home-category-map-browser__details,\n.nmf-compact-catalog .country-home-category-browser__header > div > p,\n.nmf-compact-catalog .country-home-category-browser__search,\n.nmf-compact-catalog .country-home-category-browser__count,\n.nmf-compact-catalog .country-home-category-card__meta,\n.nmf-compact-catalog .country-home-category-card__description,\n.nmf-compact-catalog .country-home-category-card__details { display: none !important; }\n.nmf-compact-catalog .fach-home-browse__grid,\n.nmf-compact-catalog .home-category-map-browser__grid,\n.nmf-compact-catalog .country-home-category-browser__grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 7px;\n}\n.nmf-compact-catalog .fach-home-browse__card,\n.nmf-compact-catalog .home-category-map-browser__card,\n.nmf-compact-catalog .country-home-category-card {\n  min-width: 0;\n  padding: 7px;\n}\n.nmf-compact-catalog .fach-home-browse__card-top,\n.nmf-compact-catalog .home-category-map-browser__card-top,\n.nmf-compact-catalog .country-home-category-card__top {\n  min-height: 0;\n  grid-template-columns: 28px minmax(0, 1fr);\n  align-items: center;\n  gap: 0 7px;\n  margin: 0;\n}\n.nmf-compact-catalog .fach-home-browse__icon,\n.nmf-compact-catalog .home-category-map-browser__card-top > span,\n.nmf-compact-catalog .country-home-category-card__icon {\n  width: 28px;\n  height: 28px;\n  grid-row: 1;\n}\n.nmf-compact-catalog .fach-home-browse__icon svg,\n.nmf-compact-catalog .home-category-map-browser__card-top > span svg,\n.nmf-compact-catalog .country-home-category-card__icon svg { width: 20px; height: 20px; }\n.nmf-compact-catalog .fach-home-browse__title,\n.nmf-compact-catalog .home-category-map-browser__title,\n.nmf-compact-catalog .country-home-category-card__title {\n  min-width: 0;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 3px;\n  font-size: 11px;\n  line-height: 1.25;\n  overflow-wrap: anywhere;\n}\n.nmf-compact-catalog .nmf-show-all {\n  display: block;\n  min-height: 38px;\n  margin: 12px auto 0;\n  padding: 7px 14px;\n  border: 1px solid #bd5d2b;\n  background: transparent;\n  color: #192d4a;\n  font: inherit;\n  font-size: .86rem;\n  font-weight: 750;\n  cursor: pointer;\n}\n.nmf-compact-catalog .nmf-show-all:hover { background: #f7ece2; }\n.network-map-finder {\n  --nmf-navy: #0f1f4a;\n  --nmf-blue: #1e3a8a;\n  --nmf-orange: #f97316;\n  --nmf-ink: #18233b;\n  --nmf-muted: #596579;\n  --nmf-line: #d6dfeb;\n  box-sizing: border-box;\n  width: 100%;\n  max-width: 100%;\n  color: var(--nmf-ink);\n  font-family: inherit;\n}\n.network-map-finder *,\n.network-map-finder *::before,\n.network-map-finder *::after { box-sizing: border-box; }\n.network-map-finder .nmf-title {\n  margin: 0 0 1rem;\n  color: var(--nmf-navy);\n  font-size: clamp(1.35rem, 3vw, 1.8rem);\n  font-weight: 850;\n  line-height: 1.18;\n}\n.network-map-finder .nmf-form {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: .8rem;\n  align-items: end;\n  width: 100%;\n}\n.network-map-finder .nmf-field { display: grid; gap: .38rem; min-width: 0; }\n.network-map-finder .nmf-label {\n  color: var(--nmf-navy);\n  font-size: .84rem;\n  font-weight: 750;\n}\n.network-map-finder .nmf-select {\n  display: block;\n  width: 100%;\n  min-width: 0;\n  min-height: 46px;\n  padding: .65rem 2.3rem .65rem .8rem;\n  border: 1px solid var(--nmf-line);\n  border-radius: .65rem;\n  background-color: #fff;\n  color: var(--nmf-ink);\n  font: inherit;\n  font-size: .95rem;\n}\n.network-map-finder .nmf-select:focus-visible,\n.network-map-finder .nmf-submit:focus-visible,\n.network-map-finder .nmf-retry:focus-visible,\n.network-map-finder .nmf-profile-link:focus-visible {\n  outline: 3px solid rgba(249, 115, 22, .42);\n  outline-offset: 2px;\n}\n.network-map-finder .nmf-submit,\n.network-map-finder .nmf-retry {\n  min-height: 46px;\n  border: 0;\n  border-radius: .65rem;\n  padding: .7rem 1.15rem;\n  background: var(--nmf-orange);\n  color: #fff;\n  font: inherit;\n  font-weight: 800;\n  cursor: pointer;\n  transition: background-color .15s ease, transform .15s ease;\n}\n.network-map-finder .nmf-submit:hover:not(:disabled),\n.network-map-finder .nmf-retry:hover { background: #e9670c; transform: translateY(-1px); }\n.network-map-finder .nmf-submit:disabled {\n  background: #b8c3d3;\n  color: #fff;\n  cursor: not-allowed;\n}\n.network-map-finder .nmf-map-area {\n  margin-top: 1rem;\n  overflow: hidden;\n  border: 1px solid #dbe7f5;\n  border-radius: .9rem;\n  padding: .6rem;\n  background: linear-gradient(135deg, #dbeafe, #f4f8ff 65%, #bfdbfe);\n}\n.network-map-finder .nmf-map { display: block; width: 100%; max-height: 320px; }\n.network-map-finder .nmf-map-region {\n  fill: #1e3a8a;\n  stroke: #fff;\n  stroke-width: 1.4;\n  stroke-linejoin: round;\n  cursor: pointer;\n  transition: fill .15s ease;\n}\n.network-map-finder .nmf-map-region:hover,\n.network-map-finder .nmf-map-region:focus { fill: #fde68a; outline: none; }\n.network-map-finder .nmf-map-region.is-selected { fill: #f59e0b; }\n.network-map-finder .nmf-map-region:focus-visible { stroke: var(--nmf-navy); stroke-width: 3; }\n.network-map-finder .nmf-status {\n  min-height: 1.4rem;\n  margin-top: 1rem;\n  color: var(--nmf-blue);\n  font-size: .92rem;\n  font-weight: 700;\n}\n.network-map-finder .nmf-results {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: .75rem;\n  min-width: 0;\n}\n.network-map-finder .nmf-card {\n  min-width: 0;\n  border: 1px solid #e0e6ef;\n  border-left: 4px solid var(--nmf-orange);\n  border-radius: .7rem;\n  padding: .9rem 1rem;\n  background: #fff;\n  box-shadow: 0 3px 12px rgba(15, 31, 74, .06);\n}\n.network-map-finder .nmf-card-title {\n  margin: 0;\n  color: var(--nmf-navy);\n  font-size: 1.05rem;\n  font-weight: 800;\n  overflow-wrap: anywhere;\n}\n.network-map-finder .nmf-profile-link { color: inherit; text-decoration: none; }\n.network-map-finder .nmf-profile-link:hover { text-decoration: underline; text-decoration-color: var(--nmf-orange); }\n.network-map-finder .nmf-card-meta,\n.network-map-finder .nmf-card-summary {\n  margin: .45rem 0 0;\n  color: var(--nmf-muted);\n  font-size: .9rem;\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n@media (min-width: 700px) {\n  .network-map-finder .nmf-form { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: .7rem; }\n  .network-map-finder .nmf-submit { min-width: 138px; }\n}";document.head.appendChild(s);})();
(function (global) {
  "use strict";
  function normalize(value) {
    return String(value == null ? "" : value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
  }
  function values(row, keys) {
    return keys.flatMap(function (key) { return Array.isArray(row[key]) ? row[key] : [row[key]]; })
      .filter(function (value) { return typeof value === "string" || typeof value === "number"; }).map(normalize);
  }
  function validateFeed(data, country) {
    if (!data || typeof data.country !== "string" || normalize(data.country) !== country || data.type !== "masters" || data.submissionsPaused !== true ||
        !Array.isArray(data.items) || !Number.isInteger(data.total) || data.total !== data.items.length)
      throw Error("Invalid or cross-country master feed");
    if (data.items.some(function (row) {
      return !row || typeof row !== "object" || Array.isArray(row) || typeof row.title !== "string" || !row.title.trim() ||
        (typeof row.country === "string" && normalize(row.country) !== country);
    })) throw Error("Invalid master record");
    return data.items;
  }
  function matches(row, keys, option) {
    var aliases = [option.id, option.name].concat(option.aliases || []).map(normalize);
    return values(row, keys).some(function (value) { return aliases.indexOf(value) >= 0; });
  }
  function filterMasters(rows, region, category) {
    if (!region || !category) return [];
    return rows.filter(function (row) {
      return matches(row, ["county", "region", "countyId", "regionId"], region) &&
        matches(row, ["category", "categoryId", "category_id", "specialty", "categories", "categoryIds"], category);
    }).map(function (row) {
      // Public projection only: never forward contact fields, hidden approval data or raw HTML to the renderer.
      return { id: String(row.id), title: row.title, category: category.name, county: region.name,
        city: typeof row.city === "string" ? row.city : "",
        summary: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.summary === "string" ? row.summary : "" };
    });
  }
  global.NetworkMapFinderCore = { normalize: normalize, validateFeed: validateFeed, filterMasters: filterMasters };
})(typeof window === "object" ? window : globalThis);
(function (global) {
  "use strict";

  function create(root, options) {
    if (!root || !root.appendChild) throw new TypeError("A DOM root is required.");
    options = options || {};
    var copy = options.copy || {};
    var selectedRegion = options.selectedRegion || "";
    var selectedCategory = options.selectedCategory || "";
    var state = "idle";
    var items = [];
    var alive = true;
    var wrapper = document.createElement("section");
    wrapper.className = "network-map-finder";
    wrapper.setAttribute("aria-label", copy.title || "");

    function node(tag, className, text) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined && text !== null) el.textContent = String(text);
      return el;
    }
    function optionList(select, list, placeholder, selected) {
      var first = node("option", "", placeholder);
      first.value = "";
      select.appendChild(first);
      (list || []).forEach(function (item) {
        var option = node("option", "", item.name);
        option.value = item.id;
        select.appendChild(option);
      });
      select.value = selected;
    }

    var heading = node("h2", "nmf-title", copy.title);
    wrapper.appendChild(heading);
    var form = node("form", "nmf-form");
    var regionLabel = node("label", "nmf-field");
    regionLabel.appendChild(node("span", "nmf-label", copy.region));
    var regionSelect = node("select", "nmf-select");
    regionSelect.setAttribute("aria-label", copy.region || "");
    optionList(regionSelect, options.regions, copy.chooseRegion, selectedRegion);
    regionLabel.appendChild(regionSelect);

    var categoryLabel = node("label", "nmf-field");
    categoryLabel.appendChild(node("span", "nmf-label", copy.category));
    var categorySelect = node("select", "nmf-select");
    categorySelect.setAttribute("aria-label", copy.category || "");
    optionList(categorySelect, options.categories, copy.chooseCategory, selectedCategory);
    categoryLabel.appendChild(categorySelect);

    var submit = node("button", "nmf-submit", copy.show);
    submit.type = "submit";
    submit.disabled = !(selectedRegion && selectedCategory);
    form.appendChild(regionLabel);
    form.appendChild(categoryLabel);
    form.appendChild(submit);
    wrapper.appendChild(form);

    var mapArea = null;
    var mapButtons = [];
    if (options.map && Array.isArray(options.map.regions)) {
      mapArea = node("div", "nmf-map-area");
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", options.map.viewBox || "0 0 100 100");
      svg.setAttribute("role", "group");
      svg.setAttribute("aria-label", copy.region || "");
      svg.classList.add("nmf-map");
      options.map.regions.forEach(function (region) {
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", region.d || "");
        path.setAttribute("role", "button");
        path.setAttribute("tabindex", "0");
        path.setAttribute("aria-label", region.name || "");
        path.setAttribute("data-region-id", region.id);
        path.classList.add("nmf-map-region");
        svg.appendChild(path);
        mapButtons.push({ path: path, region: region });
      });
      mapArea.appendChild(svg);
      wrapper.appendChild(mapArea);
    }

    var status = node("div", "nmf-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    wrapper.appendChild(status);
    var results = node("div", "nmf-results");
    results.setAttribute("aria-label", copy.results || "");
    wrapper.appendChild(results);
    root.appendChild(wrapper);

    function syncSelection() {
      regionSelect.value = selectedRegion;
      categorySelect.value = selectedCategory;
      submit.disabled = !(selectedRegion && selectedCategory) || state === "loading";
      mapButtons.forEach(function (entry) {
        var active = entry.region.id === selectedRegion;
        entry.path.classList.toggle("is-selected", active);
        entry.path.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
    function clearResults() {
      items = [];
      while (results.firstChild) results.removeChild(results.firstChild);
      status.textContent = "";
    }
    function chooseRegion(id, notify) {
      if (id === selectedRegion) return;
      selectedRegion = id;
      clearResults();
      state = "idle";
      syncSelection();
      if (notify && typeof options.onRegion === "function") options.onRegion(id);
    }
    function chooseCategory(id) {
      if (id === selectedCategory) return;
      selectedCategory = id;
      clearResults();
      state = "idle";
      syncSelection();
      if (typeof options.onCategory === "function") options.onCategory(id);
    }
    function safeProfileUrl(value) {
      if (typeof value !== "string" || !value.trim()) return null;
      try {
        var base = global.location && global.location.href ? global.location.href : "https://localhost/";
        var parsed = new URL(value, base);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
        if (global.location && parsed.origin !== global.location.origin) return null;
        if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value)) return null;
        return parsed.href;
      } catch (_) { return null; }
    }
    function renderCard(item) {
      var card = node("article", "nmf-card");
      var title = node("h3", "nmf-card-title", item.title);
      var safeUrl = safeProfileUrl(item.profileUrl);
      if (safeUrl) {
        var link = node("a", "nmf-profile-link");
        link.href = safeUrl;
        link.rel = "noopener";
        link.appendChild(title);
        card.appendChild(link);
      } else card.appendChild(title);
      var details = [item.city, item.county, item.category].filter(function (value) {
        return typeof value === "string" && value.trim();
      });
      if (details.length) card.appendChild(node("p", "nmf-card-meta", details.join(" · ")));
      if (typeof item.summary === "string" && item.summary.trim()) {
        card.appendChild(node("p", "nmf-card-summary", item.summary));
      }
      return card;
    }
    function setState(nextState, nextItems) {
      if (!alive) return;
      state = nextState;
      items = Array.isArray(nextItems) ? nextItems : [];
      while (results.firstChild) results.removeChild(results.firstChild);
      status.textContent = "";
      if (state === "loading") status.textContent = copy.loading || "";
      else if (state === "error") {
        status.textContent = copy.error || "";
        var retry = node("button", "nmf-retry", copy.retry);
        retry.type = "button";
        retry.addEventListener("click", function () {
          if (typeof options.onSubmit === "function") options.onSubmit();
        });
        results.appendChild(retry);
      } else if (state === "empty") status.textContent = copy.empty || "";
      else if (state === "notLaunched") status.textContent = copy.notLaunched || "";
      else if (state === "ready") {
        var resultCopy = copy.results || "";
        status.textContent = resultCopy.indexOf("{count}") >= 0
          ? resultCopy.replace(/\{count\}/g, String(items.length))
          : String(items.length) + " " + resultCopy;
        items.forEach(function (item) { results.appendChild(renderCard(item || {})); });
      }
      syncSelection();
    }

    regionSelect.addEventListener("change", function () { chooseRegion(regionSelect.value, true); });
    categorySelect.addEventListener("change", function () { chooseCategory(categorySelect.value); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!selectedRegion || !selectedCategory || submit.disabled) return;
      if (typeof options.onSubmit === "function") options.onSubmit();
    });
    mapButtons.forEach(function (entry) {
      function select() { chooseRegion(entry.region.id, true); }
      entry.path.addEventListener("click", select);
      entry.path.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
    });
    syncSelection();

    return {
      setRegion: function (id) {
        if (!alive) return;
        chooseRegion(id || "", false);
      },
      setState: setState,
      destroy: function () {
        if (!alive) return;
        alive = false;
        if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      }
    };
  }

  global.NetworkMapFinderView = global.NetworkMapFinderView || {};
  global.NetworkMapFinderView.create = create;
})(window);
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
    current.abort?.abort(); current.view.destroy(); current.root.remove();
    restoreCompactCatalog(current);current=null;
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
    fachmeister:{grid:".fach-home-browse__grid",card:".fach-home-browse__card"},
    mojmajstor:{grid:".country-home-category-browser__grid",card:".country-home-category-card"},
    werkbijons:{grid:".home-category-map-browser__grid",card:".home-category-map-browser__card"}
  };
  var compactCopy={
    de:["Alle anzeigen","Weniger anzeigen"],at:["Alle anzeigen","Weniger anzeigen"],
    si:["Prikaži vse","Prikaži manj"],hr:["Prikaži sve","Prikaži manje"],
    ba:["Prikaži sve","Prikaži manje"],me:["Prikaži sve","Prikaži manje"],
    mk:["Прикажи сè","Прикажи помалку"],"rs-lat":["Prikaži sve","Prikaži manje"],
    "rs-cyr":["Прикажи све","Прикажи мање"],nl:["Toon alle vakgebieden","Toon minder"]
  };
  function applyCompactCatalog(instance) {
    var definition=layoutDefinition(instance.config),selectors=catalogSelectors[site];
    if(!definition||!selectors)return;
    var catalog=definition.catalog,grid=catalog.querySelector(selectors.grid);
    instance.compactCatalog=catalog;instance.compactHost=definition.host;
    // Native home components render the same selector directly. Never override
    // their own React state or duplicate their Show-all control.
    if(catalog.hasAttribute("data-compact-native")) {
      definition.host.classList.add("nmf-compact-home");
      return;
    }
    catalog.classList.add("nmf-compact-catalog");
    definition.host.classList.add("nmf-compact-home");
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
    instance.region=id;invalidate();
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
    var key=locale(),config=configs.variants[key];
    if(!config || !config.map || !config.categories.length) {cleanup();return;}
    var native=findNativeMap(config),r=route();
    // Mount only beside a real existing home map, or on a prelaunch home with no map.
    if(!native && !(config.prelaunch && r==="/")) {cleanup();return;}
    if(current && (current.config!==config || !document.body.contains(current.root)))cleanup();
    if(current) {
      current.native=native;bindNative(current);applyCompactCatalog(current);return;
    }
    var mount=document.createElement("div");mount.dataset.unifiedMapSearch=config.code;
    if(native) {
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
    current={config:config,native:native,root:mount,region:regionOption?.id||"",
      category:config.categories.some(function(row){return row.id===category;})?category:"",request:0};
    var instance=current;
    applyCompactCatalog(instance);
    instance.view=window.NetworkMapFinderView.create(mount,{
      copy:config.copy,regions:config.map.regions,categories:config.categories,selectedRegion:instance.region,
      selectedCategory:instance.category,map:native?null:config.map,
      onRegion:function(id) {
        chooseRegion(instance,id);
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
  document.addEventListener("click",handleCompactClick,true);
})( );