/* HU-only public master search and profile dialog. Load after the Szakmester page bundle. */
(() => {
  "use strict";
  if (window.__huPublicRepairInstalled) return;
  const host = location.hostname.toLowerCase();
  const script = document.currentScript;
  if (host !== "szakmester.hu" && host !== "www.szakmester.hu" && script?.dataset.preview !== "hu") return;
  window.__huPublicRepairInstalled = true;

  const endpoint = script?.dataset.endpoint || new URL("../../php/hu-public-masters.php", script?.src || location.href).href;
  const previewBase = script?.dataset.preview === "hu" ? new URL("../",script.src).pathname.replace(/\/$/,"") : "";
  const own = "data-hu-public-repair";
  const norm = (value) => String(value ?? "").trim().toLocaleLowerCase("hu-HU")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const slug = (value) => norm(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  let records = [];
  let dataRevision = 0;
  let recordSnapshot = "";
  let handledDeepLink = "";
  let postcodes = [];
  let loaded = false;
  let loading = false;
  let failure = false;
  let controller;
  let dialog = null;
  let returnFocus = null;
  let pendingFrame = false;
  let lastContext = "";

  function route() {
    const params = new URLSearchParams(location.search);
    if (location.hash.startsWith("#/")) {
      const [path, query = ""] = location.hash.slice(1).split("?");
      new URLSearchParams(query).forEach((value, key) => params.set(key, value));
      return { path: appPath(path), params };
    }
    return { path: appPath(location.pathname), params };
  }
  function appPath(path) {
    return previewBase && (path === previewBase || path.startsWith(previewBase+"/")) ? path.slice(previewBase.length) || "/" : path;
  }
  function isHome() {
    const path = route().path.replace(/\/+$/, "") || "/";
    return path === "/" || /^\/(?:index\.html?|index\.php|home)$/i.test(path);
  }
  function isSearch() {
    const path = `${route().path} ${location.hash}`.toLocaleLowerCase("hu-HU");
    return Boolean(document.querySelector("[data-independent-master-filter]"))
      || /szakmesterek|mesterkereso|mester-kereso|szakemberkereso|szakember-kereso|mesterek-keresese/.test(path);
  }
  function safeUrl(value, protocols = ["http:", "https:"]) {
    if (!value) return "";
    try {
      const parsed = new URL(String(value), script?.dataset.preview === "hu" ? "https://www.szakmester.hu/" : location.origin);
      return protocols.includes(parsed.protocol) ? parsed.href : "";
    } catch (_) { return ""; }
  }
  function text(tag, value, className) {
    const node = document.createElement(tag);
    if (value != null) node.textContent = String(value);
    if (className) node.className = className;
    return node;
  }
  function changeLabel(node, value) {
    if (!node || node.textContent === value) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let leaf = walker.nextNode(), first = true;
    while (leaf) { leaf.nodeValue = first ? value : ""; first = false; leaf = walker.nextNode(); }
  }
  function canonicalUrl(record) {
    return safeUrl(record.publicUrl) || location.href;
  }
  function shareMenu(payload, trigger) {
    const parent = trigger?.parentElement;
    if (!parent) return;
    parent.querySelector(`[${own}="share-menu"]`)?.remove();
    const menu = document.createElement("div");
    menu.className = "hu-share-menu";
    menu.dataset.huPublicRepair = "share-menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Megosztási lehetőségek");
    const url = payload.url || location.href;
    const message = [payload.title, payload.text, url].filter(Boolean).join(" — ");
    const open = (href) => window.open(href, "_blank", "noopener,noreferrer");
    const addButton = (label, action) => {
      const button = text("button", label, "hu-share-menu__item");
      button.type = "button";
      button.addEventListener("click", action);
      menu.append(button);
    };
    addButton("Hivatkozás másolása", async () => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else {
          const field = document.createElement("textarea");
          field.value = url; field.setAttribute("readonly", ""); field.style.position = "fixed"; field.style.opacity = "0";
          document.body.append(field); field.select();
          if (!document.execCommand("copy")) throw new Error("copy failed");
          field.remove();
        }
        addButton("A hivatkozás a vágólapra került", () => menu.remove());
      } catch (_) { addButton("Másolja ki a hivatkozást a címsorból", () => menu.remove()); }
    });
    addButton("Megosztás WhatsAppon", () => open(`https://wa.me/?text=${encodeURIComponent(message)}`));
    addButton("Megosztás Facebookon", () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`));
    addButton("Megosztás Viberen", () => { location.href = `viber://forward?text=${encodeURIComponent(message)}`; });
    addButton("Küldés e-mailben", () => {
      location.href = `mailto:?subject=${encodeURIComponent(payload.title || "Szakmester.hu")}&body=${encodeURIComponent(message)}`;
    });
    const appId = script?.dataset.messengerAppId;
    if (/^\d+$/.test(appId || "")) {
      addButton("Messenger webes megosztás", () => open(
        `https://www.facebook.com/dialog/send?app_id=${encodeURIComponent(appId)}&link=${encodeURIComponent(url)}&redirect_uri=${encodeURIComponent(url)}`
      ));
    }
    parent.append(menu);
    menu.querySelector("button")?.focus();
  }
  async function share(payload, trigger) {
    const shareData = { title: payload.title || "Szakmester.hu", text: payload.text || "", url: payload.url || location.href };
    if (typeof navigator.share === "function") {
      try { await navigator.share(shareData); return true; }
      catch (error) { if (error?.name === "AbortError") return true; }
    }
    shareMenu(shareData, trigger);
    return false;
  }
  window.HuPublicRepair = window.HuPublicRepair || {};
  window.HuPublicRepair.share = share;

  function makeCard(record) {
    const article = document.createElement("article");
    article.className = "hu-master-card sm-master-card";
    const logo = record.kind === "platform" || record.imageType === "logo";
    if (logo) article.classList.add("hu-master-card--logo");
    article.dataset.masterId = String(record.id);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "hu-master-card__open sm-card-btn btn-gold";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.textContent = "Adatlap megnyitása";
    const header = text("div", "", "sm-card-header");
    const imageUrl = safeUrl(record.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.className = "hu-master-card__image sm-card-avatar";
      image.src = imageUrl;
      image.alt = record.name ? `${record.name} ${logo ? "logója" : "bemutatkozó képe"}` : "";
      image.loading = "lazy"; image.decoding = "async";
      header.append(image);
    } else {
      const monogram = text("span", String(record.name || "S").trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toLocaleUpperCase("hu-HU"), "hu-master-card__monogram sm-card-avatar");
      monogram.setAttribute("aria-hidden", "true"); header.append(monogram);
    }
    const identity = text("div", "", "sm-card-identity");
    identity.append(text("h3", record.name || "Szakember", "hu-master-card__name sm-card-name"),
      text("p", record.category || "", "sm-card-profession"));
    header.append(identity);
    if (window.SMMasterFavorites) header.append(window.SMMasterFavorites.createButton(record.id));
    const body = text("div", "", "hu-master-card__copy sm-card-meta");
    const badge = text("span", record.isTest === true ? "Próba — nem valódi szakember" : record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember", "hu-master-card__badge");
    const meta = text("span", [...new Set([record.city, record.county].filter(Boolean))].join(" · "), "hu-master-card__meta");
    const summary = text("span", record.description || "", "hu-master-card__summary");
    body.append(badge, meta);
    if (record.isTest === true) {
      article.dataset.isTest = "true";
      body.append(text("span", `Hirdető országa: ${record.originCountryName || "Magyarország"} · származási település: ${record.originCity || record.city}`, "hu-master-card__meta"));
    }
    if (summary.textContent) body.append(summary);
    if (record.kind === "platform") {
      const preview = text("span","","hu-master-card__public-preview");
      for (const [label,value] of [["Telefon",record.phone],["E-mail",record.email],["Weboldal",record.website]]) {
        if (value) preview.append(text("span",`${label}: ${value}`));
      }
      if (preview.childElementCount) body.append(preview);
    }
    const footer = text("div", "", "sm-card-footer");
    const status = text("span", "Nyitvatartás nincs megadva", "sm-status-badge");
    status.dataset.state = "unknown";
    window.SMMasterModalComponent?.registerCardStatus?.(status, record);
    footer.append(status, trigger);
    const feedback = text("p", "", "sm-favorite-feedback");
    feedback.setAttribute("role", "status");
    trigger.addEventListener("click", () => window.HuPublicRepair.openMaster(record));
    article.append(header, body, footer, feedback);
    article.addEventListener("click", event => {
      if (!event.target.closest("a,button,input,select,textarea")) window.HuPublicRepair.openMaster(record);
    });
    return article;
  }
  function renderCards(rows, container) {
    if (!container) return;
    container.replaceChildren();
    rows.forEach((record) => container.append(makeCard(record)));
  }
  window.HuPublicRepair.renderCards = renderCards;

  function makeContact(label, value, protocol) {
    if (!value) return null;
    const href = safeUrl(protocol === "tel" ? `tel:${value}` : protocol === "mailto" ? `mailto:${value}` : value,
      protocol === "tel" ? ["tel:"] : protocol === "mailto" ? ["mailto:"] : ["http:", "https:"]);
    if (!href) return null;
    const link = text("a", value, "hu-master-dialog__contact");
    link.href = href;
    if (protocol === "url") { link.target = "_blank"; link.rel = "noopener noreferrer"; }
    const wrap = text("div", "", "hu-master-dialog__contact-row");
    wrap.append(text("span", label, "hu-master-dialog__contact-label"), link);
    return wrap;
  }
  function closeDialog() {
    if (!dialog) return;
    const current = dialog;
    dialog = null;
    const url = new URL(location.href);
    if (route().params.get("master") === current.dataset.masterId) {
      url.searchParams.delete("master");
      if (url.hash.startsWith("#/")) {
        const [path, query = ""] = url.hash.slice(1).split("?");
        const params = new URLSearchParams(query); params.delete("master");
        url.hash = path + (params.size ? `?${params}` : "");
      }
      history.replaceState(history.state, "", url);
    }
    if (current.open) current.close();
    current.remove();
    if (returnFocus?.isConnected) returnFocus.focus();
    returnFocus = null;
  }
  function openMaster(record) {
    if (!record || record.id == null) return;
    closeDialog();
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const d = document.createElement("dialog");
    d.className = "hu-master-dialog";
    const logo = record.kind === "platform" || record.imageType === "logo";
    if (logo) d.classList.add("hu-master-dialog--logo");
    d.setAttribute("aria-labelledby", "hu-master-dialog-title");
    if (record.isTest === true) {
      d.dataset.masterId = String(record.id);
      const shell = text("div", "", "hu-master-dialog__shell");
      const close = text("button", "Bezárás", "hu-master-dialog__close");
      close.type = "button"; close.addEventListener("click", closeDialog);
      const title = text("h2", record.name, "hu-master-dialog__title");
      title.id = "hu-master-dialog-title";
      shell.append(close, text("p", "Próba — nem valódi szakember vagy vállalkozás", "hu-master-dialog__eyebrow"), title,
        text("p", record.category), text("p", `Megjelenési település: ${record.city} · ${record.county}`),
        text("p", `Hirdető országa: ${record.originCountryName} · származási település: ${record.originCity}`),
        text("p", record.description),
        text("p", "Ez tulajdonosi tesztmegjelenés. Nem hoz létre valódi regisztrációt; üzenetküldés, megrendelés és fizetés nem indítható."));
      d.append(shell);
      d.addEventListener("cancel", event => { event.preventDefault(); closeDialog(); });
      d.addEventListener("click", event => { if (event.target === d) closeDialog(); });
      document.body.append(d); dialog = d; d.showModal(); close.focus(); return;
    }
    if (window.HuAdDetail?.mount) {
      d.dataset.masterId=String(record.id);
      const endpoint=new URL("../php/hu-master-inquiry.php",script?.src||location.href).href;
      const cleanup=window.HuAdDetail.mount(d,record,{close:closeDialog,share,canonicalUrl:canonicalUrl(record),inquiryEndpoint:endpoint});
      d.addEventListener("cancel",event=>{event.preventDefault();closeDialog();});
      d.addEventListener("click",event=>{if(event.target===d)closeDialog();});
      d.addEventListener("close",()=>{cleanup?.();if(dialog===d)closeDialog();},{once:true});
      document.body.append(d);dialog=d;d.showModal();
      d.querySelector("button")?.focus();
      return;
    }
    const shell = text("div", "", "hu-master-dialog__shell");
    const close = text("button", "Bezárás", "hu-master-dialog__close");
    close.type = "button"; close.setAttribute("aria-label", "Profil bezárása"); close.addEventListener("click", closeDialog);
    const kind = text("p", record.kind === "platform" ? "Szakmester saját céges hirdetése" : record.kind === "worker" ? "Jóváhagyott munkakereső" : "Jóváhagyott szakember", "hu-master-dialog__eyebrow");
    const title = text("h2", record.name || "Szakember", "hu-master-dialog__title");
    title.id = "hu-master-dialog-title";
    const hero = document.createElement("div"); hero.className = "hu-master-dialog__hero";
    if (safeUrl(record.imageUrl)) {
      const image = document.createElement("img");
      image.src = safeUrl(record.imageUrl); image.alt = record.name ? `${record.name} ${logo ? "logója" : "bemutatkozó képe"}` : "";
      image.loading = "eager"; image.decoding = "async"; hero.append(image);
    }
    const identity = text("div", "", "hu-master-dialog__identity");
    identity.append(kind, title);
    const category = text("p", record.category || "", "hu-master-dialog__category");
    const place = text("p", [record.city, record.county].filter(Boolean).join(", "), "hu-master-dialog__place");
    identity.append(category, place); hero.append(identity);
    const content = text("div", "", "hu-master-dialog__content");
    const details = document.createElement("section");
    details.append(text("h3","A hirdetés nyilvános adatai"));
    const data = text("dl","","hu-master-dialog__data");
    const fields = [
      ["Név / cégnév",record.name],["Hirdetés címe",record.title],
      ["Szakma / kategória",record.category],
      ["Hirdetés megjelenési országa",record.publicationCountry],
      [record.kind === "platform" ? "Megjelenési város" : "Település",record.city],
      ["Megye",record.county],["Irányítószám",record.zip],
      ["Webhely neve",record.domain],
    ];
    for (const [label,value] of fields) {
      if (!value && record.kind !== "platform") continue;
      data.append(text("dt",label),text("dd",value || "Nincs megadva nyilvános adat"));
    }
    if (record.approvedAt && Number.isFinite(Date.parse(record.approvedAt))) {
      data.append(text("dt","Közzététel"),text("dd",new Date(record.approvedAt).toLocaleDateString("hu-HU")));
    }
    details.append(data);
    if (record.kind === "platform") details.append(text("p","Ez a platform saját bemutatóhirdetése. A fenti mezők megmutatják a hirdetés felépítését; nem egy regisztrált szakmester adatai, és a megjelenési város nem igazolt céges székhely.","hu-master-dialog__demo-note"));
    if (data.childElementCount) content.append(details);
    if (record.description) {
      const section = document.createElement("section");
      section.append(text("h3", "Bemutatkozás"), text("p", record.description));
      content.append(section);
    }
    if (Array.isArray(record.subcategories) && record.subcategories.length) {
      const section = document.createElement("section");
      section.append(text("h3", "Szakterületek"));
      const list = document.createElement("ul");
      record.subcategories.forEach((item) => list.append(text("li", typeof item === "string" ? item : item?.name || item?.label || "")));
      section.append(list); content.append(section);
    }
    const contacts = document.createElement("section"); contacts.className = "hu-master-dialog__contacts";
    contacts.append(text("h3", "Kapcsolat"));
    [makeContact("Telefon", record.phone, "tel"), makeContact("E-mail", record.email, "mailto"), makeContact("Weboldal", record.website, "url")]
      .filter(Boolean).forEach((node) => contacts.append(node));
    if (contacts.childElementCount > 1) content.append(contacts);
    const actions = text("div", "", "hu-master-dialog__actions");
    const shareButton = text("button", "Profil megosztása", "hu-button hu-button--share");
    shareButton.type = "button";
    shareButton.addEventListener("click", () => share({ title: record.name, text: `${record.name || "Szakember"} – ${record.category || "Szakember"}${record.city ? `, ${record.city}` : ""}`, url: canonicalUrl(record) }, shareButton));
    actions.append(shareButton);
    const signup = safeUrl(record.signupUrl);
    if (record.kind === "platform" && signup) {
      const link = text("a","Csatlakozás / saját hirdetés készítése","hu-button hu-button--signup");
      link.href = signup; actions.append(link);
    }
    shell.append(close, hero);
    if (content.childElementCount) shell.append(content);
    shell.append(actions); d.append(shell); document.body.append(d); dialog = d;
    d.addEventListener("cancel", (event) => { event.preventDefault(); closeDialog(); });
    d.addEventListener("click", (event) => { if (event.target === d) closeDialog(); });
    d.addEventListener("close", () => { if (dialog === d) closeDialog(); });
    d.dataset.masterId = String(record.id);
    d.showModal(); close.focus();
  }
  window.HuPublicRepair.openMaster = openMaster;

  function sortedRows(rows) {
    return rows.slice().sort((a, b) => (Date.parse(b.approvedAt || "") || 0) - (Date.parse(a.approvedAt || "") || 0));
  }
  function homeTarget() {
    return document.querySelector("[data-testid='home-master-slots'],[data-testid='status-home-top-empty'],[data-testid='home-master-placeholder-0']");
  }
  function searchTarget() {
    const main = document.querySelector("main[data-independent-master-filter],main.master-search,[data-independent-master-filter]");
    if (!main) return null;
    let box = main.querySelector(`[${own}="results"]`);
    if (!box) {
      box = document.createElement("section");
      box.className = "hu-public-results";
      box.dataset.huPublicRepair = "results";
      box.setAttribute("aria-labelledby", "hu-public-results-title");
      const guide = main.querySelector(".master-search__guide");
      if (guide?.parentElement) guide.before(box); else main.append(box);
    }
    return box;
  }
  function ensureContainer(parent, name) {
    if (!parent) return null;
    let node = parent.querySelector(`:scope > [${own}="${name}"]`);
    if (!node) {
      node = document.createElement("div");
      node.dataset.huPublicRepair = name;
      parent.append(node);
    }
    return node;
  }
  function collectFilters() {
    const params = route().params;
    const scope = document.querySelector("main[data-independent-master-filter],main.master-search") || document;
    const all = [...scope.querySelectorAll("input,select")];
    const valueBy = (keys, controls) => {
      const param = keys.map((key) => params.get(key)).find(Boolean);
      const el = all.find((input) => {
        const descriptor = `${input.name || ""} ${input.id || ""} ${input.dataset.testid || ""} ${input.getAttribute("aria-label") || ""}`;
        if (input.type === "search" && /subcategory|alkategoria/i.test(descriptor)) return false;
        if (keys[0] === "category" && /subcategory|alkategoria/i.test(descriptor)) return false;
        return controls.test(descriptor);
      });
      return el ? el.value : param || "";
    };
    return {
      category: valueBy(["category", "categoryId", "categorySlug", "profession"], /category|szakma|profession/i),
      subcategory: valueBy(["subcategory", "subcategoryId", "subcategorySlug"], /subcategory|alkategoria/i),
      city: valueBy(["city", "varos", "telepules"], /city|varos|telepules/i),
      county: valueBy(["county", "megye"], /county|megye/i),
      postcode: valueBy(["postcode", "zip", "zipCode", "postalCode"], /postcode|zip-code|postal-code/i),
      search: valueBy(["q", "search", "query", "name"], /(^|[\s_-])(q|search|query|name|kereses|nev)([\s_-]|$)/i),
    };
  }
  function matchesTerm(values, term) {
    if (!term) return true;
    const candidates = [term, ...String(term).split(":")].map((value) => norm(value)).filter(Boolean);
    return values.some((value) => {
      const v = norm(typeof value === "object" ? value?.name || value?.label || value?.slug || value?.id : value);
      return v && candidates.some((candidate) =>
        v === candidate || slug(v) === slug(candidate) || v.includes(candidate) || candidate.includes(v)
      );
    });
  }
  function matchesLocation(values, term) {
    if (!term) return true;
    const candidates = [term, ...String(term).split(":")].map((value) => norm(value)).filter(Boolean);
    return values.some((value) => {
      const v = norm(value);
      return v && candidates.some((candidate) => v === candidate || slug(v) === slug(candidate));
    });
  }
  function filterRecords(rows, filters) {
    const places = filters.postcode ? postcodes.filter(place => place.zip === filters.postcode) : [];
    return rows.filter((record) => {
      const aliases = Array.isArray(record.aliases) ? record.aliases : record.aliases ? [record.aliases] : [];
      const categoryValues = [record.category, record.categorySlug, record.categoryId, record.parentSlug, ...aliases];
      const subcategories = Array.isArray(record.subcategories) ? record.subcategories : [];
      const subValues = subcategories.flatMap(item => typeof item === "object" && item ? [item.id,item.slug,item.name] : [item]);
      if (record.parentSlug) subValues.push(record.categoryId,record.categorySlug,record.category,...aliases);
      const selectedSub = String(filters.subcategory || "").split(":").pop();
      return matchesTerm(categoryValues, filters.category)
        && (!filters.postcode || record.zip === filters.postcode || (record.zipCodes || []).includes(filters.postcode) || places.some(place => matchesLocation([record.city], place.city)))
        && matchesTerm(subValues, selectedSub)
        && matchesLocation([record.city], filters.city)
        && matchesLocation([record.county], filters.county)
        && matchesTerm([record.name, record.category, record.city, record.county, record.description, ...subcategories], filters.search);
    });
  }
  function showLoading(container) {
    container.replaceChildren();
    const status = text("div", "", "hu-public-state hu-public-state--loading");
    status.setAttribute("role", "status");
    status.append(text("span", "", "hu-skeleton"), text("span", "", "hu-skeleton"), text("span", "", "hu-skeleton"));
    status.append(text("span", "Jóváhagyott profilok betöltése…"));
    container.append(status);
  }
  function showFailure(container) {
    container.replaceChildren();
    const state = text("div", "", "hu-public-state hu-public-state--error");
    state.setAttribute("role", "alert");
    state.append(text("p", "A nyilvános szakemberadatok betöltése nem sikerült. Ellenőrizze a kapcsolatot, majd próbálja újra."));
    const retry = text("button", "Újrapróbálás", "hu-button");
    retry.type = "button"; retry.addEventListener("click", () => load(true));
    state.append(retry); container.append(state);
  }
  function paintHome() {
    const target = homeTarget();
    if (!target) return;
    const container = ensureContainer(target, "home-cards");
    const signature = `${loaded}|${loading}|${failure}|${dataRevision}`;
    if (container.dataset.huPaintSignature === signature) return;
    container.dataset.huPaintSignature = signature;
    target.dataset.huPublicHomeSlot = "true";
    const layout = target.closest(".editorial-top__layout");
    if (layout) {
      layout.dataset.huPublicHomeLayout = "true";
      for (const heading of layout.querySelectorAll("h2")) {
        if (/top\s*6\s*szakmester|legutóbbi 8 hirdetés/i.test(heading.textContent.trim())) changeLabel(heading, "Legújabb 8 szakmesterhirdetés");
      }
      for (const kicker of layout.querySelectorAll(".editorial-kicker")) {
        if (/kiemelt mesterek/i.test(kicker.textContent.trim())) changeLabel(kicker, "Friss hirdetések");
      }
      for (const paragraph of layout.querySelectorAll("p")) {
        if (/nyilvános mesterprofil|nem jelenítünk nyilvános|profilok.*szünetel/i.test(paragraph.textContent)) {
          paragraph.dataset.huPublicObsoleteCopy = "true";
          paragraph.hidden = true;
        }
      }
    }
    if (!loaded) { loading ? showLoading(container) : failure ? showFailure(container) : null; return; }
    container.replaceChildren();
    if (!records.length) {
      const empty = text("div", "", "hu-public-state hu-public-state--empty");
      empty.setAttribute("role", "status");
      empty.append(text("strong", "Jelenleg nincs megjeleníthető jóváhagyott profil."), text("p", "A nyilvános profilok ellenőrzött adatokkal jelennek meg ezen az oldalon."));
      container.append(empty);
      return;
    }
    const cards = document.createElement("div"); cards.className = "hu-master-grid hu-master-grid--home";
    renderCards(sortedRows(records).slice(0, 8), cards);
    cards.querySelectorAll(".hu-master-card").forEach((card) => card.classList.add("hu-master-card--home"));
    container.append(cards);
    const note = text("p", "Szakemberek és külön jelölt, Szakmester saját céges hirdetések.", "hu-public-results__note");
    container.append(note);
  }
  function paintSearch() {
    const target = searchTarget();
    if (!target) return;
    const filters = collectFilters();
    const signature = `${loaded}|${loading}|${failure}|${dataRevision}|${JSON.stringify(filters)}`;
    if (target.dataset.huPaintSignature === signature) return;
    target.dataset.huPaintSignature = signature;
    target.replaceChildren();
    target.append(text("h2", "Jóváhagyott nyilvános profilok", "hu-public-results__title"));
    if (!loaded) {
      if (loading) showLoading(target); else if (failure) showFailure(target);
      return;
    }
    const main = document.querySelector("main[data-independent-master-filter],main.master-search");
    const copy = [
      [".master-search__lead", "Keressen szakma, alkategória, megye vagy irányítószám szerint a jóváhagyott nyilvános hirdetések között."],
      [".master-search__paused-pill", "Nyilvános hirdetések"],
      [".master-search__panel-footer > p", "A találatok a megadott szempontok szerint frissülnek. Az irányítószám településére is kereshet."],
    ];
    for (const [selector,value] of copy) {
      const item = main?.querySelector(selector);
      changeLabel(item, value);
    }
    // Preserve the server's trial/foreign visibility ordering; actual ads remain date-sorted there.
    const filtered = filterRecords(records, filters);
    const legacyStatus = document.querySelector("[data-testid='status-profiles-paused']");
    if (legacyStatus) {
      legacyStatus.dataset.huPublicLoadedStatus = "true";
      const replacement = ensureContainer(legacyStatus, "search-status");
      replacement.className = "hu-public-search-status";
      replacement.replaceChildren(
        text("strong", `${filtered.length} nyilvános találat`),
        text("span", filtered.length ? "Az eredmények megfelelnek a megadott szűrőknek." : "A szűrőkkel nem található jóváhagyott hirdetés.")
      );
    }
    const count = text("p", `${filtered.length} találat`, "hu-public-results__count");
    count.setAttribute("aria-live", "polite"); target.append(count);
    if (!filtered.length) {
      const empty = text("div", "", "hu-public-state hu-public-state--empty");
      empty.setAttribute("role", "status");
      empty.append(text("strong", "Ezekkel a szűrőkkel nincs találat."), text("p", "Próbáljon másik kategóriát, települést vagy keresőkifejezést."));
      target.append(empty); return;
    }
    const grid = document.createElement("div"); grid.className = "hu-master-grid";
    const pageSize = 24;
    let visibleCount = Math.min(pageSize, filtered.length);
    renderCards(filtered.slice(0, visibleCount), grid); target.append(grid);
    if (visibleCount < filtered.length) {
      const pagination = document.createElement("div");
      pagination.className = "hu-public-results__pagination";
      const progress = text("p", `${visibleCount} / ${filtered.length} találat betöltve`);
      progress.setAttribute("aria-live", "polite");
      const more = document.createElement("button");
      more.type = "button"; more.className = "hu-public-results__more";
      more.textContent = "További találatok betöltése";
      more.addEventListener("click", () => {
        const next = Math.min(visibleCount + pageSize, filtered.length);
        const fragment = document.createDocumentFragment();
        renderCards(filtered.slice(visibleCount, next), fragment);
        grid.append(fragment); visibleCount = next;
        progress.textContent = `${visibleCount} / ${filtered.length} találat betöltve`;
        if (visibleCount === filtered.length) {
          more.textContent = "Minden találat betöltve"; more.disabled = true;
        }
      });
      pagination.append(progress, more); target.append(pagination);
    }
  }
  function sync() {
    pendingFrame = false;
    if (!isHome() && !isSearch()) { closeDialog(); return; }
    if (dialog && route().params.get("master") && String(route().params.get("master")) !== dialog.dataset.masterId) closeDialog();
    paintHome(); paintSearch();
    if (loaded) {
      const id = route().params.get("master");
      const record = id && records.find((item) => String(item.id) === String(id));
      if (!id) handledDeepLink = "";
      if (record && handledDeepLink !== String(record.id)) { handledDeepLink = String(record.id); openMaster(record); }
    }
  }
  function schedule() {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(sync);
  }
  async function load(force = false) {
    if (loading || loaded && !force) return;
    loading = true; failure = false; controller?.abort();
    controller = new AbortController();
    schedule();
    try {
      const response = await fetch(endpoint, { cache: "no-store", credentials: "same-origin", signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (payload?.ok !== true || !Array.isArray(payload.records)) throw new Error("Invalid public master payload");
      postcodes = Array.isArray(payload.postcodes) ? payload.postcodes : [];
      records = payload.records.filter((row) => row && row.id != null && ["master", "platform"].includes(row.kind));
      const snapshot = JSON.stringify(records);
      if (snapshot !== recordSnapshot) { recordSnapshot = snapshot; dataRevision++; }
      loaded = true; failure = false;
    } catch (error) {
      if (error?.name !== "AbortError") { failure = true; loaded = false; }
    } finally { loading = false; schedule(); }
  }
  function contextSignature() {
    const filters = collectFilters();
    return `${location.pathname}|${location.hash}|${JSON.stringify(filters)}|${isHome()}|${isSearch()}`;
  }
  function watchContext() {
    const next = contextSignature();
    if (next !== lastContext) { lastContext = next; schedule(); }
  }
  const observer = new MutationObserver((mutations) => {
    if (mutations.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) =>
      !(n instanceof Element && (n.matches(`[${own}]`) || n.closest(`[${own}]`)))
    ))) schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", () => { window.setTimeout(watchContext, 0); }, true);
  document.addEventListener("change", () => { window.setTimeout(watchContext, 0); }, true);
  window.addEventListener("hashchange", watchContext);
  window.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".hu-master-card__open");
    if (!button) return;
    const card = button.closest(".hu-master-card");
    const record = records.find(item => String(item.id) === card?.dataset.masterId);
    if (record) { event.preventDefault(); event.stopImmediatePropagation(); openMaster(record); }
  }, true);
  document.addEventListener("click", event => {
    if (!(event.target instanceof Element) || event.target.closest("a,button,input,select")) return;
    const card = event.target.closest("[data-platform-category-ad-id]");
    if (!card) return;
    const record = records.find(item => item.id === `platform:${card.dataset.platformCategoryAdId}`);
    if (record) { event.preventDefault(); openMaster(record); }
  }, true);
  window.addEventListener("popstate", watchContext);
  window.setInterval(watchContext, 500);
  window.setInterval(() => { if (!document.hidden && (isHome() || isSearch())) load(true); }, 60000);
  const styles = document.createElement("link");
  styles.rel = "stylesheet";
  const styleUrl = new URL("../css/hu-public-repair.css", script?.src || location.href);
  const styleVersion = script?.src && new URL(script.src).searchParams.get("v");
  if (styleVersion) styleUrl.searchParams.set("v",styleVersion);
  styles.href = script?.dataset.styles || styleUrl.href;
  styles.dataset.huPublicRepairCss = "1";
  if (![...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===styles.href)) document.head.append(styles);
  lastContext = contextSignature();
  load();
})();
