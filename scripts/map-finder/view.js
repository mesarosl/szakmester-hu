(function (global) {
  "use strict";

  function create(root, options) {
    if (!root || !root.appendChild) throw new TypeError("A DOM root is required.");
    options = options || {};
    var copy = options.copy || {};
    var selectedRegion = options.selectedRegion || "";
    var selectedCategory = options.selectedCategory || "";
    var selectedSubcategory = options.selectedSubcategory || "";
    var subcategories = [];
    var subcategoryLoading = false;
    var subcategoryFailed = false;
    var state = "idle";
    var items = [];
    var alive = true;
    var wrapper = document.createElement("section");
    wrapper.className = "network-map-finder";
    wrapper.setAttribute("aria-label", copy.title || "");
    if (options.code !== "hu") wrapper.tabIndex = -1;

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
    categorySelect.setAttribute("data-testid", "nmf-category");
    optionList(categorySelect, options.categories, copy.chooseCategory, selectedCategory);
    categoryLabel.appendChild(categorySelect);

    var subcategoryLabel = node("label", "nmf-field");
    subcategoryLabel.appendChild(node("span", "nmf-label", copy.subcategory));
    var subcategorySelect = node("select", "nmf-select");
    subcategorySelect.setAttribute("aria-label", copy.subcategory || "");
    subcategorySelect.setAttribute("data-testid", "nmf-subcategory");
    optionList(subcategorySelect, [], copy.chooseParent, "");
    subcategorySelect.disabled = true;
    subcategoryLabel.appendChild(subcategorySelect);
    var subcategoryError = node("span", "nmf-subcategory-error", copy.subcategoryError);
    subcategoryError.setAttribute("role", "alert");
    subcategoryError.hidden = true;
    var subcategoryRetry = node("button", "nmf-retry", copy.retry);
    subcategoryRetry.type = "button";
    subcategoryRetry.hidden = true;
    subcategoryRetry.addEventListener("click", function () {
      if (typeof options.onSubcategoryRetry === "function") options.onSubcategoryRetry();
    });
    subcategoryLabel.appendChild(subcategoryError);
    subcategoryLabel.appendChild(subcategoryRetry);

    var submit = node("button", "nmf-submit", copy.show);
    submit.type = "submit";
    submit.disabled = !options.allowAll && !(selectedCategory || selectedSubcategory);
    form.appendChild(regionLabel);
    form.appendChild(categoryLabel);
    form.appendChild(subcategoryLabel);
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
    if (options.code !== "hu") status.tabIndex = -1;
    wrapper.appendChild(status);
    var results = node("div", "nmf-results");
    results.setAttribute("aria-label", copy.results || "");
    wrapper.appendChild(results);
    root.appendChild(wrapper);

    function syncSelection() {
      regionSelect.value = selectedRegion;
      categorySelect.value = selectedCategory;
      subcategorySelect.value = selectedSubcategory;
      submit.disabled = (!options.allowAll && !(selectedCategory || selectedSubcategory)) || state === "loading" || subcategoryLoading || subcategoryFailed;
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
      selectedSubcategory = "";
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
    function setState(nextState, nextItems, emptyCopy) {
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
      } else if (state === "empty") status.textContent = emptyCopy || copy.empty || "";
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
    subcategorySelect.addEventListener("change", function () {
      selectedSubcategory = subcategorySelect.value;
      clearResults();
      state = "idle";
      syncSelection();
      if (typeof options.onSubcategory === "function") options.onSubcategory(selectedSubcategory);
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if ((!options.allowAll && !selectedCategory && !selectedSubcategory) || submit.disabled) return;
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
      setCategory: function (id) {
        if (!alive || selectedCategory === id) return;
        selectedCategory = id || "";
        selectedSubcategory = "";
        clearResults();
        state = "idle";
        syncSelection();
      },
      setSubcategories: function (list, selected, loading, error) {
        if (!alive) return;
        subcategoryLoading = !!loading;
        subcategoryFailed = !!error;
        subcategories = Array.isArray(list) ? list : [];
        selectedSubcategory = subcategories.some(function(row){return row.id === selected;}) ? selected : "";
        subcategorySelect.replaceChildren();
        var caption = loading ? copy.loading :
          error ? copy.subcategoryError : subcategories.length ? copy.allSubcategories : copy.noSubcategories;
        optionList(subcategorySelect, subcategories, caption, selectedSubcategory);
        subcategorySelect.disabled = loading || error || !subcategories.length;
        subcategoryError.hidden = !error;
        subcategoryRetry.hidden = !error;
        syncSelection();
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