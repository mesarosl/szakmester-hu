/* HU daily-tip dialog enhancement. Load after scripts/daily-tips/client.js. */
(() => {
  "use strict";
  const script = document.currentScript;
  const hostname = location.hostname.toLowerCase();
  if (hostname !== "szakmester.hu" && hostname !== "www.szakmester.hu" && script?.dataset.preview !== "hu") return;
  if (window.__huTipsRepairInstalled) return;
  window.__huTipsRepairInstalled = true;
  const own = "data-hu-tip-share";
  let activeTipId = "";
  let deepLinkOpened = false;
  const tipsEndpoint = new URL("../php/daily-tips.php?country=hu", script?.src || location.href).href;
  let publishedHomeTips = [];
  let publishedTips = [];
  let tipSearchQuery = "";
  let tipFeedState = "loading";

  function searchable(value) {
    return String(value ?? "").toLocaleLowerCase("hu-HU").normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"").replace(/<[^>]*>/g," ");
  }
  function matchesTipWords(article, query) {
    const words = searchable(query).match(/[\p{L}\p{N}]+/gu) || [];
    const content = searchable([article.title,article.excerpt,article.body,article.category,
      ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean).join(" "));
    return words.every(word => content.includes(word));
  }
  function updateArchiveSearch() {
    const section = document.querySelector("[data-daily-tips]");
    const grid = section?.querySelector(".daily-tips-cards");
    if (!section || !grid) return;
    let toolbar = section.querySelector("[data-hu-tip-search]");
    if (!toolbar) {
      toolbar = node("form","","hu-tip-search");
      toolbar.dataset.huTipSearch = "true";
      toolbar.setAttribute("role","search");
      toolbar.setAttribute("aria-label","Keresés a tippek között");
      const label = node("label","Keresés a tippek között","hu-tip-search__label");
      label.htmlFor = "hu-tip-search-input";
      const row = node("div","","hu-tip-search__row");
      const input = document.createElement("input");
      input.type = "search"; input.id = "hu-tip-search-input";
      input.className = "hu-tip-search__input";
      input.placeholder = "Pl. kanapé tisztítás";
      input.autocomplete = "off"; input.value = tipSearchQuery;
      input.setAttribute("aria-describedby","hu-tip-search-count");
      const clear = node("button","Törlés","hu-tip-search__clear");
      clear.type = "button";
      clear.setAttribute("aria-label","Keresési szavak törlése");
      row.append(input,clear);
      const count = node("p","","hu-tip-search__count");
      count.id = "hu-tip-search-count"; count.setAttribute("aria-live","polite");
      const empty = node("p","Nincs találat. Próbáljon másik szót, vagy törölje a keresést.","hu-tip-search__empty");
      empty.hidden = true;
      toolbar.append(label,row,count,empty); grid.before(toolbar);
      toolbar.addEventListener("submit",event=>event.preventDefault());
      input.addEventListener("input",()=>{tipSearchQuery=input.value;updateArchiveSearch();});
      clear.addEventListener("click",()=>{
        tipSearchQuery="";input.value="";updateArchiveSearch();input.focus();
      });
    }
    const input = toolbar.querySelector("input");
    const disabled = tipFeedState !== "ready";
    if (input.disabled !== disabled) input.disabled = disabled;
    const clear = toolbar.querySelector("button");
    const clearDisabled = !tipSearchQuery.trim();
    if (clear.disabled !== clearDisabled) clear.disabled = clearDisabled;
    const cards = [...grid.querySelectorAll(".daily-tips-card")];
    const articleMap = new Map(publishedTips.map(article=>[String(article.id).replace(/^daily-tip-/,""),article]));
    let visible = 0;
    for (const card of cards) {
      const article = articleMap.get(card.id.replace(/^daily-tip-/,""));
      const matches = !tipSearchQuery.trim() || matchesTipWords(article || {body:card.textContent},tipSearchQuery);
      if (card.hidden !== !matches) card.hidden = !matches;
      if (matches) visible++;
    }
    const message = tipFeedState === "failed" ? "A kereshető cikkek nem tölthetők be. Kérjük, frissítse az oldalt."
      : tipFeedState === "loading" ? "A kereshető tippek betöltése…"
      : tipSearchQuery.trim() ? `${visible} találat a ${cards.length} tippből`
      : `${cards.length} tipp – keresés a címben és a teljes szövegben`;
    const count = toolbar.querySelector(".hu-tip-search__count");
    if (count.textContent !== message) count.textContent = message;
    const empty = toolbar.querySelector(".hu-tip-search__empty");
    const hideEmpty = !tipSearchQuery.trim() || visible > 0;
    if (empty.hidden !== hideEmpty) empty.hidden = hideEmpty;
  }

  function node(tag, value, className) {
    const el = document.createElement(tag);
    if (value != null) el.textContent = String(value);
    if (className) el.className = className;
    return el;
  }
  function tipUrl(article) {
    const url = new URL("https://www.szakmester.hu/");
    if (article?.id != null && String(article.id)) url.searchParams.set("tip", String(article.id).replace(/^daily-tip-/,""));
    url.hash = "/tippek-trukkok";
    return url.href;
  }
  function findTipTrigger(id) {
    if (!id) return null;
    return document.getElementById(`daily-tip-${String(id).replace(/^daily-tip-/,"")}`)?.querySelector(".daily-tip-open") || null;
  }
  function fallbackShare(payload, trigger) {
    const parent = trigger?.parentElement;
    if (!parent) return;
    parent.querySelector(`[${own}="menu"]`)?.remove();
    const menu = node("div", "", "hu-share-menu");
    menu.dataset.huTipShare = "menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Megosztási lehetőségek");
    const url = payload.url;
    const text = [payload.title, payload.text, url].filter(Boolean).join(" — ");
    const action = (label, callback) => {
      const button = node("button", label, "hu-share-menu__item"); button.type = "button";
      button.addEventListener("click", callback); menu.append(button);
    };
    action("Hivatkozás másolása", async () => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
        else {
          const field = document.createElement("textarea"); field.value = url; field.setAttribute("readonly", "");
          field.style.position = "fixed"; field.style.opacity = "0"; document.body.append(field); field.select();
          if (!document.execCommand("copy")) throw new Error("copy failed");
          field.remove();
        }
        action("A hivatkozás a vágólapra került", () => menu.remove());
      } catch (_) { action("Másolja ki a hivatkozást a címsorból", () => menu.remove()); }
    });
    action("Megosztás WhatsAppon", () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer"));
    action("Megosztás Facebookon", () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer"));
    action("Megosztás Viberen", () => { location.href = `viber://forward?text=${encodeURIComponent(text)}`; });
    action("Küldés e-mailben", () => { location.href = `mailto:?subject=${encodeURIComponent(payload.title)}&body=${encodeURIComponent(text)}`; });
    parent.append(menu);
  }
  async function share(payload, trigger) {
    const data = { title: payload.title || "Szakmester.hu", text: payload.text || "", url: payload.url || location.href };
    if (window.HuPublicRepair?.share) return window.HuPublicRepair.share(data, trigger);
    if (typeof navigator.share === "function") {
      try { await navigator.share(data); return true; }
      catch (error) { if (error?.name === "AbortError") return true; }
    }
    fallbackShare(data, trigger);
    return false;
  }
  function titleOf(dialog) {
    return dialog.querySelector("h1,h2,h3")?.textContent?.trim() || "Szakmester.hu tipp";
  }
  function shareLink(dialog) {
    const id = dialog.dataset.tipId || activeTipId;
    return tipUrl({ id });
  }
  function decorate(dialog) {
    if (dialog.dataset.huTipEnhanced === "true") return;
    dialog.dataset.huTipEnhanced = "true";
    const footer = node("div", "", "hu-tip-share");
    footer.dataset.huTipShare = "actions";
    footer.append(node("p", "A cikk teljes szövege és képei változatlanul megmaradnak a megosztásban.", "hu-tip-share__note"));
    const button = node("button", "Tipp megosztása", "hu-button hu-button--share");
    button.type = "button";
    const tipId = dialog.dataset.tipId || activeTipId;
    button.disabled = !tipId;
    if (!tipId) button.setAttribute("aria-label", "A tipp azonosítója nem érhető el a megosztáshoz");
    button.addEventListener("click", () => share({
      title: titleOf(dialog),
      text: "Olvassa el ezt a Szakmester.hu tippet.",
      url: shareLink(dialog),
    }, button));
    footer.append(button);
    dialog.append(footer);
  }

  document.addEventListener("click", (event) => {
    const homeButton = event.target instanceof Element ? event.target.closest(".sn-read") : null;
    if (homeButton) {
      const section = homeButton.closest(".sn-section");
      const index = [...(section?.querySelectorAll(".sn-read") || [])].indexOf(homeButton);
      const article = publishedHomeTips[index];
      if (article) {
        event.preventDefault(); event.stopImmediatePropagation();
        openTip(article);
        return;
      }
    }
    const trigger = event.target instanceof Element ? event.target.closest(".daily-tip-open,[data-tip-dialog-trigger]") : null;
    if (!trigger) return;
    const card = trigger.closest("[id^='daily-tip-']");
    activeTipId = card?.id?.replace(/^daily-tip-/, "") || "";
  }, true);
  const observer = new MutationObserver((mutations) => {
    updateHomeTips();
    updateArchiveSearch();
    for (const mutation of mutations) {
      for (const added of mutation.addedNodes) {
        if (!(added instanceof Element)) continue;
        if (added.matches("dialog.daily-tip-dialog")) decorate(added);
        added.querySelectorAll?.("dialog.daily-tip-dialog").forEach(decorate);
      }
    }
    if (!deepLinkOpened) {
      const params = new URLSearchParams(location.search);
      const wanted = params.get("tip") || params.get("daily-tip");
      if (wanted) {
        const trigger = findTipTrigger(wanted);
        if (trigger) {
          deepLinkOpened = true;
          window.setTimeout(() => trigger.click(), 0);
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll("dialog.daily-tip-dialog").forEach(decorate);
  if (new URLSearchParams(location.search).has("tip") || new URLSearchParams(location.search).has("daily-tip")) {
    observer.takeRecords();
    window.setTimeout(() => {
      if (deepLinkOpened) return;
      const params = new URLSearchParams(location.search);
      const wanted = params.get("tip") || params.get("daily-tip");
      const trigger = findTipTrigger(wanted);
      if (trigger) { deepLinkOpened = true; trigger.click(); }
    }, 0);
  }

  /* Optional integration point for article renderers outside the legacy script.
     Text is inserted as textContent; supplied image/body DOM is cloned, never parsed as HTML. */
  function openTip(article) {
    if (!article || typeof article !== "object") return null;
    document.querySelectorAll("dialog[data-hu-tip-generated]").forEach((dialog) => dialog.remove());
    const dialog = document.createElement("dialog");
    dialog.className = "daily-tip-dialog hu-tip-generated";
    dialog.dataset.huTipGenerated = "true";
    dialog.dataset.tipId = String(article.id ?? "");
    dialog.setAttribute("aria-labelledby", "hu-tip-generated-title");
    const close = node("button", "Bezárás", "daily-tip-close");
    close.type = "button"; close.addEventListener("click", () => dialog.close());
    const heading = node("h2", article.title || "Tipp"); heading.id = "hu-tip-generated-title";
    const body = node("div", "", "daily-tips-body");
    const imageSrc = article.image || article.imageUrl;
    if (imageSrc) {
      try {
        const image = new URL(imageSrc, script?.dataset.preview === "hu" ? "https://www.szakmester.hu/" : location.href);
        if (["http:", "https:"].includes(image.protocol)) {
          const img = document.createElement("img"); img.src = image.href; img.alt = article.imageAlt || article.title || "";
          img.loading = "lazy"; body.append(img);
        }
      } catch (_) {}
    }
    const suppliedBody = article.body;
    if (suppliedBody instanceof Node) body.append(suppliedBody.cloneNode(true));
    else if (Array.isArray(suppliedBody)) suppliedBody.forEach((part) => {
      if (part instanceof Node) body.append(part.cloneNode(true));
      else if (part != null) body.append(node("p", part));
    });
    else if (typeof suppliedBody === "string") suppliedBody.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
      .forEach((part) => body.append(node(/^##\s/.test(part) ? "h3" : "p", part.replace(/^##\s/, ""))));
    if (!body.childElementCount && article.excerpt) body.append(node("p", article.excerpt));
    dialog.append(close, heading, body);
    document.body.append(dialog); dialog.showModal(); close.focus();
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); dialog.close(); });
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    decorate(dialog);
    return dialog;
  }
  window.HuPublicRepair = window.HuPublicRepair || {};
  window.HuPublicRepair.openTip = openTip;
  // Editorial flags win when supplied; otherwise foreground risk prevention and
  // currently relevant seasonal advice. No article or publication data is changed.
  function importantTips(articles, month = new Date().getMonth() + 1) {
    const winter = month >= 10 || month <= 3;
    const score = article => {
      const text = searchable([article.title, article.excerpt].join(" "));
      let value = article.featured === true ? 10000 : 0;
      if (Number.isFinite(article.priority)) value += Math.max(-100, Math.min(100, article.priority)) * 100;
      if (/szen.monoxid|aramutes|gazszivarg|tuzveszely|eletveszely|erintesvedelem/.test(text)) value += 1000;
      if (/biztonsag|vedelem|szerzodes|garancia|atveres|csalas/.test(text)) value += 100;
      if (winter && /teli|futes|kazan|fagy|radiator|para|szelloztet/.test(text)) value += 50;
      if (!winter && /nyari|hoseg|klima|hutes|ontoz/.test(text)) value += 50;
      return value;
    };
    return articles.slice().sort((a,b) => score(b) - score(a) ||
      (Date.parse(b.date || b.createdAt || "") || 0) - (Date.parse(a.date || a.createdAt || "") || 0));
  }
  window.HuPublicRepair.importantTipIds = () => importantTips(publishedTips).map(article => String(article.id));

  function updateHomeTips() {
    const section = document.querySelector(".sn-section");
    if (!section || !publishedHomeTips.length) return;
    const revision = publishedHomeTips.map(article => `${article.id}:${article.title}`).join("|");
    if (section.dataset.huPublishedTipsRevision === revision) return;
    const buttons = [...section.querySelectorAll(".sn-read")];
    if (buttons.length < publishedHomeTips.length) return;
    publishedHomeTips.forEach((article, index) => {
      const button = buttons[index];
      const card = button.closest("article,.sn-note,.sn-card") || button.parentElement;
      const heading = card.querySelector("h3");
      const excerpt = card.querySelector(".sn-tip,.sn-excerpt,.sn-note-excerpt");
      if (heading) heading.textContent = article.title;
      if (excerpt) excerpt.textContent = article.excerpt;
      button.dataset.huPublishedTipId = article.id; button.disabled = false;
      const category = card.querySelector(".sn-category,.sn-note-category");
      if (category) category.textContent = "Közzétett tipp";
    });
    for (const item of section.querySelectorAll("p,span")) {
      if (/Próbamegjelenés|mintatartalom|látványterv/.test(item.textContent || "") && item.children.length === 0)
        item.textContent = "Közzétett tippek · teljes leírással, képekkel és megosztással";
    }
    section.dataset.huPublishedTipsRevision = revision;
  }
  const tipLoad = fetch(tipsEndpoint, {cache:"no-store"})
    .then(async response => {
      if (!response.ok) throw new Error("Tip feed unavailable");
      const result = await response.json();
      if (!Array.isArray(result.articles)) throw new Error("Invalid tip feed");
      publishedTips = result.articles.filter(article => article.published !== false && !article.deleted)
        .sort((a,b) => (Date.parse(b.date || b.createdAt || "") || 0) - (Date.parse(a.date || a.createdAt || "") || 0));
      publishedHomeTips = importantTips(publishedTips).slice(0,6);
      tipFeedState = "ready";
      updateHomeTips();
      updateArchiveSearch();
      window.dispatchEvent(new Event("hu-tips-feed-ready"));
    })
    .catch(() => {
      tipFeedState = "failed"; updateArchiveSearch();
      const section = document.querySelector(".sn-section");
      if (!section) return;
      for (const button of section.querySelectorAll(".sn-read")) button.disabled = true;
      const status = node("p","A közzétett tippek most nem tölthetők be. Kérjük, frissítse az oldalt.","hu-tip-feed-error");
      status.setAttribute("role","alert"); section.append(status);
    });
  window.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".daily-tip-open");
    if (!button) return;
    const card = button.closest("[id^='daily-tip-']");
    const id = card?.id?.replace(/^daily-tip-/,"");
    if (!id) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const show = () => {
      const article = publishedTips.find(item => String(item.id).replace(/^daily-tip-/,"") === id);
      if (article) openTip(article);
    };
    if (publishedTips.length) show(); else tipLoad.then(show);
  }, true);

  const link = document.createElement("link"); link.rel = "stylesheet";
  link.href = script?.dataset.styles || new URL("../css/hu-tips-repair.css", script?.src || location.href).href;
  link.dataset.huTipsRepairCss = "1"; document.head.append(link);
})();
