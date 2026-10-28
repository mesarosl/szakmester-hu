(function () {
  "use strict";

  var root = document.getElementById("category-manager");
  var boot = window.CategoryManagerBoot;
  if (!root || !boot || !boot.endpoint) return;

  var labels = boot.labels || {};
  var locales = Array.isArray(boot.locales) && boot.locales.length ? boot.locales : [boot.locale || "hu"];
  var locale = locales.indexOf(boot.locale) >= 0 ? boot.locale : locales[0];
  var catalogue = "master";
  var records = { master: { nodes: [], revision: null, loaded: false, loading: false, request: 0 }, worker: { nodes: [], revision: null, loaded: false, loading: false, request: 0 } };
  var views = { master: { search: "", group: "" }, worker: { search: "", group: "" } };
  var selectedKey = null;
  var errorMessage = "";
  var noticeMessage = "";
  var saving = false;
  var draggedKey = null;
  var formMode = "new";
  var slugWasEdited = false;
  var formDraft = null;
  function browserLocale() { return ({"rs-lat":"sr-Latn","rs-cyr":"sr-Cyrl",at:"de-AT",si:"sl",ba:"bs"})[locale] || locale; }

  function text(value) { return value == null ? "" : String(value); }
  function label(key, fallback) { return text(labels[key] || fallback); }
  function el(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }
  function button(content, className, action, title) {
    var node = el("button", className, content);
    node.type = "button";
    if (action) node.dataset.action = action;
    if (title) { node.title = title; node.setAttribute("aria-label", title); }
    return node;
  }
  function field(labelText, input, optional) {
    var wrap = el("div", "cm-field");
    var lab = el("label", "", labelText);
    if (optional) lab.appendChild(el("em", "", " · " + label("optional", "opcionális")));
    wrap.appendChild(lab);
    wrap.appendChild(input);
    return wrap;
  }
  function currentState() { return records[catalogue]; }
  function currentView() { return views[catalogue]; }
  function getNode(key) { return currentState().nodes.find(function (item) { return item.key === key; }) || null; }
  function groupOf(node) { return ({haz:"Ház",auto:"Autó",egyeb:"Egyéb"})[node.group] || "Egyéb"; }
  function makeOption(value, caption, selected) {
    var opt = el("option", "", caption);
    opt.value = value;
    if (selected) opt.selected = true;
    return opt;
  }
  function normalizedSlug(value) {
    var cyr = {"а":"a","б":"b","в":"v","г":"g","д":"d","ђ":"dj","е":"e","ж":"z","з":"z","и":"i","ј":"j","к":"k","л":"l","љ":"lj","м":"m","н":"n","њ":"nj","о":"o","п":"p","р":"r","с":"s","т":"t","ћ":"c","у":"u","ф":"f","х":"h","ц":"c","ч":"c","џ":"dz","ш":"s","ы":"y","ь":"","ъ":"","э":"e","ю":"yu","я":"ya"};
    return text(value).toLocaleLowerCase(browserLocale()).replace(/[а-яђјљњћџ]/g,function(ch){return cyr[ch] === undefined ? ch : cyr[ch];})
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/ő/g, "o").replace(/ű/g, "u").replace(/đ/g,"dj").replace(/ß/g,"ss")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function nodeTitle(node) { return node.name || node.slug || label("untitled", "Névtelen kategória"); }
  function formatRevision(revision) {
    if (revision == null || revision === "") return label("freshnessUnknown", "Verzió: nem ismert");
    var date = typeof revision === "number" ? new Date(revision) : new Date(String(revision));
    if (!Number.isNaN(date.getTime())) {
      try { return label("freshness", "Frissítve") + " " + new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date); }
      catch (_) { return label("freshness", "Frissítve") + " " + date.toLocaleString(); }
    }
    return label("revision", "Verzió") + " " + text(revision).slice(0,8);
  }

  function render() {
    root.replaceChildren();
    var shell = el("div", "cm-shell");
    var topline = el("div", "cm-topline");
    var brand = el("div", "cm-brand");
    brand.appendChild(el("div", "cm-mark", boot.mark || "Sz"));
    var brandWords = el("div");
    brandWords.appendChild(el("small", "", (boot.site || "szakmester.hu") + " · Adminisztráció"));
    brandWords.appendChild(el("strong", "", "Kategóriák"));
    brand.appendChild(brandWords);
    topline.appendChild(brand);
    var topActions = el("div", "cm-top-actions");
    var localeWrap = el("label", "cm-locale-wrap", label("language", "Nyelv"));
    var localeSelect = el("select");
    localeSelect.dataset.action = "locale";
    locales.forEach(function (code) { localeSelect.appendChild(makeOption(code, code.toLocaleUpperCase(), code === locale)); });
    localeWrap.appendChild(localeSelect);
    topActions.appendChild(localeWrap);
    var refresh = button("↻", "cm-refresh", "refresh", label("refresh", "Frissítés"));
    refresh.setAttribute("aria-label", label("refresh", "Frissítés"));
    topActions.appendChild(refresh);
    topline.appendChild(topActions);
    shell.appendChild(topline);

    var heading = el("div", "cm-heading");
    var headline = el("div");
    headline.appendChild(el("div", "cm-kicker", "KATALÓGUSKEZELŐ"));
    headline.appendChild(el("h1", "", label("title", "Szakmák rendben, biztonságban.")));
    headline.appendChild(el("p", "cm-intro", label("intro", "Szerkeszd külön a mesterek és a munkát keresők kategóriáit. A módosítások csak mentés után lépnek életbe.")));
    heading.appendChild(headline);
    var freshness = el("div", "cm-freshness");
    freshness.appendChild(el("span", "cm-dot"));
    freshness.appendChild(el("span", "", formatRevision(currentState().revision)));
    heading.appendChild(freshness);
    shell.appendChild(heading);

    var tabs = el("div", "cm-tabs");
    tabs.setAttribute("role", "tablist");
    [["master", "Mester Kategóriák"], ["worker", "Munkás Kategóriák"]].forEach(function (tab) {
      var b = button(tab[1], "cm-tab", "tab");
      b.dataset.catalogue = tab[0];
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", catalogue === tab[0] ? "true" : "false");
      tabs.appendChild(b);
    });
    shell.appendChild(tabs);
    if (catalogue === "worker" && boot.site === "szakmester.hu") {
      shell.appendChild(el("p", "cm-banner", "Belső munkakeresői szakmalista. Az aktív szakmák az álláskereső választólistáiban és a bejelentkezés nélkül használható munkáltatói szűrőben szerepelnek. Az adatlapokon külön látszik: korábban végzett munkák és jövőben keresett munkák. Ezekből nem készül külön nyilvános kategóriaoldal."));
    }

    var workspace = el("div", "cm-workspace");
    var listPanel = el("section", "cm-list-panel");
    listPanel.setAttribute("aria-label", label("records", "Kategóriák listája"));
    var toolbar = el("div", "cm-toolbar");
    var search = el("div", "cm-search");
    var searchInput = el("input");
    searchInput.type = "search";
    searchInput.placeholder = label("searchPlaceholder", "Keresés név vagy slug alapján…");
    searchInput.value = currentView().search;
    searchInput.dataset.action = "search";
    search.appendChild(searchInput);
    toolbar.appendChild(search);
    var filter = el("select", "cm-filter");
    filter.dataset.action = "group-filter";
    filter.appendChild(makeOption("", label("allGroups", "Minden csoport"), !currentView().group));
    ["Ház", "Autó", "Egyéb"].forEach(function (g) { filter.appendChild(makeOption(g, g, currentView().group === g)); });
    toolbar.appendChild(filter);
    toolbar.appendChild(button(label("addCategory", "+ Új kategória"), "cm-btn cm-primary", "new-category"));
    listPanel.appendChild(toolbar);
    var state = currentState();
    if (noticeMessage) {
      var notice = el("div", "cm-banner", noticeMessage);
      listPanel.appendChild(notice);
    }
    if (errorMessage || state.error) {
      var banner = el("div", "cm-banner", errorMessage || state.error);
      banner.setAttribute("role", "alert");
      listPanel.appendChild(banner);
    }
    if (state.loading) {
      var loading = el("div", "cm-loading");
      for (var sk = 0; sk < 5; sk += 1) loading.appendChild(el("div", "cm-skeleton"));
      listPanel.appendChild(loading);
    } else if (!state.loaded && state.error) {
      var loadError = el("div", "cm-load-error");
      loadError.appendChild(el("strong", "", label("loadFailed", "A kategóriák nem tölthetők be.")));
      loadError.appendChild(el("p", "", state.error));
      loadError.appendChild(button(label("retry", "Újrapróbálás"), "cm-btn cm-secondary", "refresh"));
      listPanel.appendChild(loadError);
    } else {
      var visible = filteredNodes(state.nodes);
      var count = el("div", "cm-count", visible.length + " " + label("results", "találat"));
      listPanel.appendChild(count);
      if (!state.nodes.length) {
        var empty = el("div", "cm-empty");
        empty.appendChild(el("div", "cm-empty-mark", "+"));
        empty.appendChild(el("strong", "", label("emptyTitle", "Még nincs kategória")));
        empty.appendChild(el("span", "", label("emptyCopy", "Adj hozzá egy meglévő katalóguselemhez illeszkedő kategóriát. Nincs előre betöltött szakmalista.")));
        listPanel.appendChild(empty);
      } else if (!visible.length) {
        var noResults = el("div", "cm-empty");
        noResults.appendChild(el("strong", "", label("noResults", "Nincs találat")));
        noResults.appendChild(el("span", "", label("noResultsCopy", "Módosítsd a keresést vagy a csoportszűrőt.")));
        listPanel.appendChild(noResults);
      } else {
        ["Ház", "Autó", "Egyéb"].forEach(function (groupName) {
          var groupNodes = visible.filter(function (item) { return groupOf(item) === groupName; });
          if (!groupNodes.length) return;
          var group = el("section", "cm-group");
           group.dataset.group = ({Ház:"haz",Autó:"auto",Egyéb:"egyeb"})[groupName];
          var title = el("div", "cm-group-title", groupName);
          title.appendChild(el("span", "", String(groupNodes.length)));
          group.appendChild(title);
          groupNodes.forEach(function (node) { group.appendChild(renderRow(node, groupNodes)); });
          listPanel.appendChild(group);
        });
      }
    }
    workspace.appendChild(listPanel);
    workspace.appendChild(renderEditor());
    shell.appendChild(workspace);
    root.appendChild(shell);
    attachDragEvents();
    if (formDraft) {
      var draftForm=root.querySelector(".cm-form");
      Object.keys(formDraft).forEach(function(key){var input=draftForm.elements[key];if(!input)return;if(input.type==="checkbox")input.checked=formDraft[key];else input.value=formDraft[key];});
    }
  }

  function filteredNodes(nodes) {
    var query = currentView().search.toLocaleLowerCase(browserLocale()).trim();
    return nodes.filter(function (node) {
      if (currentView().group && groupOf(node) !== currentView().group) return false;
      if (!query) return true;
      return [node.name, node.slug, node.parentSlug, node.metaTitle, node.shortDescription]
        .some(function (part) { return text(part).toLocaleLowerCase(browserLocale()).indexOf(query) >= 0; });
    });
  }

  function renderRow(node, groupNodes) {
    var row = el("div", "cm-row" + (selectedKey === node.key ? " cm-selected" : ""));
    row.dataset.key = text(node.key);
    row.draggable = true;
    var grip = button("⠿", "cm-grip", "drag-handle", label("dragOrder", "Húzd a sorrend módosításához"));
    grip.draggable = true;
    row.appendChild(grip);
    var main = el("div", "cm-row-main");
    var copy = el("div");
    var nameLine = el("div", "cm-name");
    nameLine.appendChild(el("span", "cm-status" + (node.isActive ? "" : " off")));
    nameLine.appendChild(document.createTextNode(nodeTitle(node)));
    nameLine.appendChild(el("span", "cm-kind", node.kind === "subcategory" ? label("subcategory", "Alkategória") : label("category", "Kategória")));
    copy.appendChild(nameLine);
    var meta = node.kind === "subcategory" ? (node.parentSlug ? node.parentSlug + " · " : "") + (node.slug || "") : (node.slug || "");
    copy.appendChild(el("span", "cm-row-sub", meta));
    main.appendChild(copy);
    row.appendChild(main);
    var actions = el("div", "cm-row-actions");
    var ix = groupNodes.indexOf(node);
    var up = button("↑", "cm-icon-btn", "move-up", label("moveUp", "Fel"));
    up.dataset.key = text(node.key);
    up.disabled = ix === 0;
    var down = button("↓", "cm-icon-btn", "move-down", label("moveDown", "Le"));
    down.dataset.key = text(node.key);
    down.disabled = ix === groupNodes.length - 1;
    var edit = button("✎", "cm-icon-btn", "edit", label("edit", "Szerkesztés"));
    edit.dataset.key = text(node.key);
    actions.appendChild(up);
    actions.appendChild(down);
    actions.appendChild(edit);
    row.appendChild(actions);
    row.addEventListener("click", function (event) {
      if (event.target.closest("button")) return;
      selectedKey = node.key;
      formMode = "edit";
      noticeMessage = "";
      render();
    });
    return row;
  }

  function renderEditor() {
    var panel = el("section", "cm-editor");
    var existing = formMode === "edit" ? getNode(selectedKey) : null;
    var heading = el("div", "cm-editor-head");
    var titleWrap = el("div");
    titleWrap.appendChild(el("h2", "", existing ? label("editTitle", "Kategória szerkesztése") : label("newTitle", "Új kategória")));
    titleWrap.appendChild(el("p", "", existing ? label("editHelp", "A jelenlegi listázások változatlanul megmaradnak.") : label("newHelp", "Új bejegyzés a kiválasztott katalógushoz.")));
    heading.appendChild(titleWrap);
    if (existing) heading.appendChild(button("×", "cm-icon-btn", "close-editor", label("close", "Bezárás")));
    panel.appendChild(heading);

    var form = el("form", "cm-form");
    form.dataset.action = "save-form";
    var kind = el("select");
    kind.name = "kind";
    kind.appendChild(makeOption("category", label("category", "Kategória"), !existing || existing.kind !== "subcategory"));
    kind.appendChild(makeOption("subcategory", label("subcategory", "Alkategória"), !!existing && existing.kind === "subcategory"));
    kind.disabled = !!existing;
    form.appendChild(field(label("type", "Típus"), kind));

    var name = el("input");
    name.name = "name";
    name.required = true;
    name.maxLength = 180;
    name.value = existing ? text(existing.name) : "";
    name.placeholder = label("namePlaceholder", "Például: lokalizált kategórianév");
    form.appendChild(field(label("localizedName", "Lokalizált név"), name));

    var slug = el("input");
    slug.name = "slug";
    slug.required = true;
    slug.maxLength = 160;
    slug.value = existing ? text(existing.slug) : "";
    slug.placeholder = "kategoria-slug";
    var slugLine = el("div", "cm-slugline");
    slugLine.appendChild(slug);
    slugLine.appendChild(button(label("normalize", "Normalizál"), "cm-small-btn", "normalize-slug"));
    form.appendChild(field(label("slug", "Slug"), slugLine));
    var slugPreview = el("div", "cm-preview", (catalogue === "worker" && boot.site === "szakmester.hu" ? "Belső hivatkozás: " : label("preview", "Előnézet") + ": /") + (slug.value || "kategoria-slug"));
    slugPreview.dataset.slugPreview = "true";
    form.appendChild(slugPreview);

    var groupSelect = el("select");
    groupSelect.name = "group";
    [["haz","Ház"], ["auto","Autó"], ["egyeb","Egyéb"]].forEach(function (group) { groupSelect.appendChild(makeOption(group[0], group[1], existing ? existing.group === group[0] : group[0] === "egyeb")); });
    form.appendChild(field(label("group", "Csoport"), groupSelect));

    var parentSelect = el("select");
    parentSelect.name = "parentSlug";
    parentSelect.appendChild(makeOption("", label("noParent", "Nincs — fő kategória"), !existing || !existing.parentSlug));
    var exclude = new Set([existing && existing.slug]);
    if (existing && existing.kind === "category") {
      currentState().nodes.forEach(function (item) { if (item.parentSlug === existing.slug) exclude.add(item.slug); });
    }
    currentState().nodes.filter(function (item) { return item.kind === "category" && !exclude.has(item.slug); }).forEach(function (item) {
      parentSelect.appendChild(makeOption(text(item.slug), nodeTitle(item), !!existing && existing.parentSlug === item.slug));
    });
    parentSelect.disabled = false;
    parentSelect.name = "parentSlug";
    form.appendChild(field(label("parent", "Szülő kategória"), parentSelect));

    var sortOrder = el("input");
    sortOrder.name = "sortOrder";
    sortOrder.type = "number";
    sortOrder.step = "1";
    sortOrder.inputMode = "numeric";
    sortOrder.required = true;
    sortOrder.value = existing && Number.isFinite(Number(existing.sortOrder)) ? String(existing.sortOrder) : "0";
    form.appendChild(field(label("sortOrder", "Sorrend"), sortOrder));
    var active = el("input");
    active.name = "isActive";
    active.type = "checkbox";
    active.checked = existing ? !!existing.isActive : true;
    form.appendChild(field(catalogue === "worker" && boot.site === "szakmester.hu" ? "Aktív — kiválasztható és szűrhető munkakör" : label("active", "Aktív — megjelenhet a nyilvános katalógusban"), active));

    var metaTitle = el("input");
    metaTitle.name = "metaTitle";
    metaTitle.maxLength = 180;
    metaTitle.value = existing ? text(existing.metaTitle) : "";
    form.appendChild(field(label("metaTitle", "Meta cím"), metaTitle, true));
    var metaDescription = el("textarea");
    metaDescription.name = "metaDescription";
    metaDescription.maxLength = 350;
    metaDescription.value = existing ? text(existing.metaDescription) : "";
    form.appendChild(field(label("metaDescription", "Meta leírás"), metaDescription, true));
    var shortDescription = el("textarea");
    shortDescription.name = "shortDescription";
    shortDescription.maxLength = 3000;
    shortDescription.value = existing ? text(existing.shortDescription) : "";
    form.appendChild(field(label("shortDescription", "Rövid leírás"), shortDescription, true));
    var longDescription = el("textarea");
    longDescription.name = "longDescription";
    longDescription.value = existing ? text(existing.longDescription) : "";
    form.appendChild(field(label("longDescription", "Hosszú leírás"), longDescription, true));

    var error = el("div", "cm-form-error");
    error.hidden = true;
    error.dataset.formError = "true";
    form.appendChild(error);
    var actions = el("div", "cm-actions");
    var save = el("button", "cm-btn cm-primary", existing ? label("saveChanges", "Mentés") : label("createCategory", "Kategória létrehozása"));
    save.type = "submit";
    save.disabled = saving || !currentState().loaded;
    actions.appendChild(save);
    actions.appendChild(button(label("clear", "Új űrlap"), "cm-btn cm-secondary", "new-category"));
    if (existing) actions.appendChild(button(label("delete", "Törlés"), "cm-btn cm-danger", "delete"));
    form.appendChild(actions);
    if (saving) {
      form.querySelector('[type="submit"]').disabled = true;
      form.querySelector('[type="submit"]').textContent = label("saving", "Mentés…");
    }
    panel.appendChild(form);
    panel.appendChild(el("div", "cm-mobile-note", label("mobileOrderTip", "Sorrend telefonon: használd a fel/le nyilakat.")));
    return panel;
  }

  function apiUrl() {
    var url = new URL(boot.endpoint, window.location.href);
    url.searchParams.set("cm_api", "1");
    url.searchParams.set("catalogue", catalogue);
    url.searchParams.set("locale", locale);
    return url;
  }

  function fetchSnapshot(force) {
    var state = currentState();
    if (state.loading || (state.loaded && !force)) return;
    state.loading = true;
    state.error = "";
    var token = ++state.request;
    render();
    fetch(apiUrl().toString(), { method: "GET", credentials: "same-origin", headers: { "Accept": "application/json" } })
      .then(function (response) {
        return response.json().catch(function () { throw new Error(label("invalidResponse", "A szerver érvénytelen választ küldött.")); })
          .then(function (data) {
            if (!response.ok || !data || data.ok !== true) throw new Error((data && data.error) || label("loadFailed", "A kategóriák betöltése sikertelen."));
            return data;
          });
      })
      .then(function (data) {
        if (token !== state.request) return;
        state.nodes = Array.isArray(data.nodes) ? data.nodes.map(function (node) {
          return Object.assign({}, node, { key: text(node.key) });
        }) : [];
        state.revision = data.revision;
        state.loaded = true;
        state.loading = false;
        state.error = "";
        if (Array.isArray(data.locales) && data.locales.length) {
          locales = Array.from(new Set(locales.concat(data.locales)));
        }
        if (selectedKey && !state.nodes.some(function (n) { return n.key === selectedKey; })) {
          selectedKey = null;
          formMode = "new";
        }
        render();
      })
      .catch(function (error) {
        if (token !== state.request) return;
        state.loading = false;
        state.error = error.message || label("loadFailed", "A kategóriák betöltése sikertelen.");
        render();
      });
  }

  function post(payload) {
    var state = currentState();
    saving = true;
    errorMessage = "";
    noticeMessage = "";
    render();
    var body = Object.assign({}, payload, {
      csrf: boot.csrf,
      catalogue: catalogue,
      locale: locale,
      revision: state.revision
    });
    return fetch(apiUrl().toString(), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { throw new Error(label("invalidResponse", "A szerver érvénytelen választ küldött.")); })
        .then(function (data) {
          if (!response.ok || !data || data.ok !== true) {
            var err = new Error((data && data.error) || label("serverFailure", "A mentés nem sikerült."));
            err.status = response.status;
            throw err;
          }
          return data;
        });
    }).then(function (data) {
      if (Array.isArray(data.nodes)) state.nodes = data.nodes.map(function (node) {
        return Object.assign({}, node, { key: text(node.key) });
      });
      if (Object.prototype.hasOwnProperty.call(data, "revision")) state.revision = data.revision;
      state.loaded = true;
      state.error = "";
      saving = false;
      return data;
    }).catch(function (error) {
      saving = false;
      if (error.status === 409) {
        errorMessage = label("conflictPrefix", "Adatütközés: ") + error.message + " " + label("conflictHint", "A legfrissebb adatok betöltése után ellenőrizd újra a módosítást.");
        render();
        fetchSnapshot(true);
      } else {
        errorMessage = error.message || label("serverFailure", "A mentés nem sikerült.");
        render();
      }
      throw error;
    });
  }

  function saveForm(form) {
    if (!currentState().loaded) {
      var loadGuard = form.querySelector("[data-form-error]");
      loadGuard.textContent = label("loadBeforeSave", "Mentés előtt töltsd be a katalógust.");
      loadGuard.hidden = false;
      return;
    }
    var values = new FormData(form);
    var kind = form.elements.kind.value;
    var fields = {
      kind: kind,
      name: text(values.get("name")).trim(),
      slug: text(values.get("slug")).trim(),
      group: text(values.get("group")),
      parentSlug: text(values.get("parentSlug")),
      sortOrder: Number(values.get("sortOrder")),
      isActive: form.elements.isActive.checked,
      metaTitle: text(values.get("metaTitle")).trim(),
      metaDescription: text(values.get("metaDescription")).trim(),
      shortDescription: text(values.get("shortDescription")).trim(),
      longDescription: text(values.get("longDescription")).trim(),
    };
    var validation = [];
    if (!fields.name) validation.push(label("requiredName", "A lokalizált név megadása kötelező."));
    if (!fields.slug || !/^[a-z0-9][a-z0-9-]*$/.test(fields.slug)) validation.push(label("validSlug", "A slug csak kisbetűt, számot és kötőjelet tartalmazhat."));
    if (!Number.isInteger(fields.sortOrder)) validation.push(label("validOrder", "A sorrend egész szám legyen."));
    if (kind === "subcategory" && !fields.parentSlug) validation.push(label("requiredParent", "Az alkategóriához válassz szülő kategóriát."));
    if (kind === "subcategory" && fields.parentSlug === (getNode(selectedKey) || {}).slug) validation.push(label("selfParent", "A kategória nem lehet saját szülője."));
    var formError = form.querySelector("[data-form-error]");
    if (validation.length) {
      formError.textContent = validation.join(" ");
      formError.hidden = false;
      return;
    }
    var existing = formMode === "edit" ? getNode(selectedKey) : null;
    formDraft = fields;
    post({ operation: "save", key: existing ? existing.key : undefined, fields: fields }).then(function () {
      formDraft = null;
      noticeMessage = label("saved", "A kategória mentve.");
      selectedKey = existing ? existing.key : null;
      formMode = existing ? "edit" : "new";
      if (!existing) slugWasEdited = false;
      render();
    }).catch(function () {});
  }

  function moveKey(key, direction) {
    var nodes = currentState().nodes;
    var node = nodes.find(function (item) { return item.key === key; });
    if (!node) return;
    var subset = nodes.filter(function (item) { return groupOf(item) === groupOf(node); });
    var index = subset.findIndex(function (item) { return item.key === key; });
    var target = index + direction;
    if (target < 0 || target >= subset.length) return;
    var sibling = subset[target];
    var ordered = nodes.slice();
    var a = ordered.findIndex(function (item) { return item.key === key; });
    var b = ordered.findIndex(function (item) { return item.key === sibling.key; });
    ordered.splice(a, 1);
    ordered.splice(b, 0, node);
    currentState().nodes = ordered;
    render();
    var keys = ordered.map(function (item) { return item.key; });
    post({ operation: "reorder", keys: keys }).then(function () {
      noticeMessage = label("orderSaved", "A sorrend frissítve.");
      render();
    }).catch(function () { fetchSnapshot(true); });
  }

  function openDeleteConfirm() {
    var item = getNode(selectedKey);
    if (!item) return;
    var backdrop = el("div", "cm-modal-backdrop");
    backdrop.dataset.modal = "true";
    var modal = el("div", "cm-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.appendChild(el("h3", "", label("confirmDeleteTitle", "Törlés megerősítése")));
    modal.appendChild(el("p", "", label("confirmDeleteCopy", "A kategória archiválva lesz, és eltűnik a nyilvános katalógusból. A korábbi profilok és hivatkozások megmaradnak; az Aktív kapcsolóval később visszaállítható.") + " „" + nodeTitle(item) + "”"));
    modal.appendChild(el("p", "", label("typeDelete", "A folytatáshoz írd be pontosan: DELETE")));
    var confirmInput = el("input");
    confirmInput.autocomplete = "off";
    confirmInput.placeholder = "DELETE";
    confirmInput.setAttribute("aria-label", "DELETE");
    modal.appendChild(confirmInput);
    var actions = el("div", "cm-actions");
    actions.appendChild(button(label("cancel", "Mégse"), "cm-btn cm-secondary", "cancel-delete"));
    var del = button(label("deletePermanently", "Archiválás megerősítése"), "cm-btn cm-danger", "confirm-delete");
    del.disabled = true;
    actions.appendChild(del);
    modal.appendChild(actions);
    backdrop.appendChild(modal);
    root.appendChild(backdrop);
    confirmInput.addEventListener("input", function () { del.disabled = confirmInput.value !== "DELETE"; });
    confirmInput.focus();
    backdrop.addEventListener("click", function (event) { if (event.target === backdrop) backdrop.remove(); });
  }

  function attachDragEvents() {
    root.querySelectorAll(".cm-group").forEach(function (group) {
      group.addEventListener("dragover", function (event) { if (draggedKey) event.preventDefault(); });
      group.addEventListener("drop", function (event) {
        if (event.target.closest(".cm-row")) return;
        event.preventDefault();
        var node = getNode(draggedKey || (event.dataTransfer && event.dataTransfer.getData("text/plain")));
        if (!node) return;
        post({operation:"save",key:node.key,fields:Object.assign({},node,{group:group.dataset.group,parentSlug:node.kind==="subcategory"?node.parentSlug:""})})
          .then(function(){noticeMessage=label("saved","A kategória mentve.");render();}).catch(function(){});
      });
    });
    root.querySelectorAll(".cm-row").forEach(function (row) {
      row.addEventListener("dragstart", function (event) {
        draggedKey = row.dataset.key;
        row.classList.add("cm-dragging");
        if (event.dataTransfer) { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", draggedKey); }
      });
      row.addEventListener("dragend", function () {
        draggedKey = null;
        row.classList.remove("cm-dragging");
        root.querySelectorAll(".cm-drop-target").forEach(function (target) { target.classList.remove("cm-drop-target"); });
      });
      row.addEventListener("dragover", function (event) {
        if (!draggedKey || row.dataset.key === draggedKey) return;
        event.preventDefault();
        row.classList.add("cm-drop-target");
      });
      row.addEventListener("dragleave", function () { row.classList.remove("cm-drop-target"); });
      row.addEventListener("drop", function (event) {
        event.preventDefault();
        event.stopPropagation();
        row.classList.remove("cm-drop-target");
        var fromKey = draggedKey || (event.dataTransfer && event.dataTransfer.getData("text/plain"));
        var toKey = row.dataset.key;
        if (!fromKey || fromKey === toKey) return;
        var nodes = currentState().nodes.slice();
        var from = nodes.findIndex(function (n) { return n.key === fromKey; });
        var to = nodes.findIndex(function (n) { return n.key === toKey; });
        if (from < 0 || to < 0) return;
        var moving = nodes[from];
        var targetNode = nodes[to];
        if (groupOf(moving) !== groupOf(targetNode) ||
          (moving.kind === "subcategory" && moving.parentSlug !== (targetNode.kind === "category" ? targetNode.slug : targetNode.parentSlug))) {
          var newParent = moving.kind === "subcategory" ? (targetNode.kind === "category" ? targetNode.slug : targetNode.parentSlug) : "";
          post({operation:"save",key:moving.key,fields:Object.assign({},moving,{group:targetNode.group,parentSlug:newParent})})
            .then(function(){noticeMessage=label("saved","A kategória mentve.");render();}).catch(function(){});
          return;
        }
        var targetKey = nodes[to].key;
        nodes.splice(from, 1);
        to = nodes.findIndex(function (n) { return n.key === targetKey; });
        nodes.splice(to, 0, moving);
        currentState().nodes = nodes;
        render();
        post({ operation: "reorder", keys: nodes.map(function (n) { return n.key; }) })
          .then(function () { noticeMessage = label("orderSaved", "A sorrend frissítve."); render(); })
          .catch(function () { fetchSnapshot(true); });
      });
    });
  }

  root.addEventListener("click", function (event) {
    if (saving) { event.preventDefault(); return; }
    var actionNode = event.target.closest("[data-action]");
    if (!actionNode || !root.contains(actionNode)) return;
    var action = actionNode.dataset.action;
    if (["tab","new-category","edit","close-editor"].indexOf(action)>=0) formDraft=null;
    if (action === "tab") {
      catalogue = actionNode.dataset.catalogue;
      selectedKey = null;
      formMode = "new";
      slugWasEdited = false;
      errorMessage = "";
      noticeMessage = "";
      render();
      fetchSnapshot(false);
    } else if (action === "refresh") {
      errorMessage = "";
      noticeMessage = "";
      fetchSnapshot(true);
    } else if (action === "new-category") {
      selectedKey = null;
      formMode = "new";
      slugWasEdited = false;
      noticeMessage = "";
      render();
    } else if (action === "edit") {
      selectedKey = actionNode.dataset.key;
      formMode = "edit";
      slugWasEdited = false;
      noticeMessage = "";
      render();
    } else if (action === "close-editor") {
      selectedKey = null;
      formMode = "new";
      slugWasEdited = false;
      render();
    } else if (action === "move-up") {
      moveKey(actionNode.dataset.key, -1);
    } else if (action === "move-down") {
      moveKey(actionNode.dataset.key, 1);
    } else if (action === "delete") {
      openDeleteConfirm();
    } else if (action === "cancel-delete") {
      var modal = root.querySelector("[data-modal]");
      if (modal) modal.remove();
    } else if (action === "confirm-delete") {
      var confirmation = root.querySelector("[data-modal] input");
      if (!confirmation || confirmation.value !== "DELETE") return;
      var doomedKey = selectedKey;
      root.querySelector("[data-modal]").remove();
      post({ operation: "delete", key: doomedKey, confirmation: "DELETE" }).then(function () {
        selectedKey = null;
        formMode = "new";
        noticeMessage = label("deleted", "A kategória törölve.");
        render();
      }).catch(function () {});
    } else if (action === "normalize-slug") {
      var form = root.querySelector(".cm-form");
      if (!form) return;
      var name = form.elements.name;
      form.elements.slug.value = normalizedSlug(name.value);
      slugWasEdited = true;
      updateSlugPreview(form);
    }
  });

  root.addEventListener("change", function (event) {
    var target = event.target;
    if (target.matches('[data-action="locale"]')) {
      if (saving) { target.value=locale; return; }
      formDraft = null;
      locale = target.value;
      selectedKey = null;
      formMode = "new";
      errorMessage = "";
      noticeMessage = "";
      records.master.loaded = false;
      records.worker.loaded = false;
      records.master.loading = false;
      records.worker.loading = false;
      records.master.revision = null;
      records.worker.revision = null;
      records.master.request += 1;
      records.worker.request += 1;
      render();
      fetchSnapshot(true);
    } else if (target.matches('[data-action="group-filter"]')) {
      currentView().group = target.value;
      render();
    }
  });

  root.addEventListener("input", function (event) {
    var target = event.target;
    if (target.matches('[data-action="search"]')) {
      currentView().search = target.value;
      var start = target.selectionStart;
      var end = target.selectionEnd;
      render();
      var next = root.querySelector('[data-action="search"]');
      next.focus();
      try { next.setSelectionRange(start, end); } catch (_) {}
      return;
    }
    var form = target.closest(".cm-form");
    if (!form) return;
    if (target.name === "name" && formMode === "new" && !slugWasEdited) {
      form.elements.slug.value = normalizedSlug(target.value);
      updateSlugPreview(form);
    } else if (target.name === "slug") {
      slugWasEdited = true;
      updateSlugPreview(form);
    }
  });

  root.addEventListener("change", function (event) {
    var form = event.target.closest(".cm-form");
    if (!form) return;
    if (event.target.name === "kind") {
      var parent = form.elements.parentSlug;
      parent.disabled = false;
    }
  });

  root.addEventListener("submit", function (event) {
    if (!event.target.matches(".cm-form")) return;
    event.preventDefault();
    saveForm(event.target);
  });

  function updateSlugPreview(form) {
    var preview = form.querySelector("[data-slug-preview]");
    if (preview) preview.textContent = (catalogue === "worker" && boot.site === "szakmester.hu" ? "Belső hivatkozás: " : label("preview", "Előnézet") + ": /") + (form.elements.slug.value || "kategoria-slug");
  }

  render();
  fetchSnapshot(false);
}());
