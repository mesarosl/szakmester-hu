/* HU homepage daily-tips gallery enhancement. Additive: keeps every source card in place. */
(() => {
  "use strict";

  if (window.__huHomeTipsGalleryInstalled) return;
  const script = document.currentScript;
  const host = location.hostname.toLowerCase();
  const basePath = script?.src ? new URL("../", script.src).pathname.replace(/\/$/, "") : "";
  if (!/(^|\.)szakmester\.hu$/.test(host) && basePath !== "/szakmester" && script?.dataset.preview !== "hu") return;
  window.__huHomeTipsGalleryInstalled = true;

  const style = document.createElement("style");
  style.dataset.huHomeTipsGalleryStyle = "true";
  const gallery = "#daily-tips[data-daily-tips][data-hu-home-gallery]";
  style.textContent = `
    @media(min-width:1600px){.sn-section [data-hu-home-first-wrap]{width:calc(100% - 32px)!important;max-width:none!important;box-sizing:border-box;margin-inline:auto}}
    ${gallery}{width:calc(100% - 32px);max-width:none;box-sizing:border-box;margin:40px auto;padding:clamp(16px,2vw,28px)}
    ${gallery} .daily-tips-cards{--hu-tips-gap:clamp(8px,1.2vw,20px);display:flex;flex-wrap:wrap;gap:var(--hu-tips-gap);align-items:stretch}
    ${gallery} .daily-tips-card{min-width:0;width:auto;max-width:none;flex:1 1 calc((100% - (var(--hu-tips-columns,2) - 1)*var(--hu-tips-gap))/var(--hu-tips-columns,2));box-sizing:border-box}
    ${gallery} .daily-tips-card[hidden],${gallery} .daily-tips-card[data-hu-home-offpage]{display:none!important}
    ${gallery} .daily-tip-open{display:block;width:100%;height:100%;box-sizing:border-box;padding:clamp(8px,1vw,16px)}
    ${gallery} .daily-tip-open img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain}
    ${gallery} .daily-tip-open time{display:block;margin-top:10px;font-size:12px}
    ${gallery} .daily-tip-open h3{margin:8px 0 5px;font-size:clamp(14px,1vw,19px);line-height:1.3;overflow-wrap:anywhere}
    ${gallery} .daily-tip-open p{margin:5px 0 0;font-size:clamp(12px,.82vw,15px);line-height:1.45;overflow-wrap:anywhere}
    ${gallery} .hu-home-tips-controls{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:0 0 14px}
    ${gallery} .hu-home-tips-controls button{min-height:38px;padding:7px 12px;border:1px solid currentColor;border-radius:0;background:transparent;color:inherit;font:inherit;cursor:pointer}
    ${gallery} .hu-home-tips-controls button:focus-visible,${gallery} .hu-home-tips-more:focus-visible{outline:3px solid #e87924;outline-offset:3px}
    ${gallery} .hu-home-tips-status{margin:0 auto 0 0;font-size:13px;line-height:1.4}
    ${gallery} .hu-home-tips-more{display:inline-block;margin-top:20px;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px}
    @media(max-width:767px){
      ${gallery}{padding:12px}
      ${gallery} .daily-tips-cards{--hu-tips-gap:8px}
      ${gallery} .daily-tip-open{padding:7px}
      ${gallery} .daily-tip-open time{margin-top:6px;font-size:10px}
      ${gallery} .daily-tip-open h3{margin:5px 0 3px;font-size:13px;line-height:1.25}
      ${gallery} .daily-tip-open p{margin-top:3px;font-size:11px;line-height:1.35}
      ${gallery} .hu-home-tips-controls{gap:5px;flex-wrap:wrap}
      ${gallery} .hu-home-tips-controls button{min-height:36px;padding:6px 8px;font-size:13px}
    }`;
  document.head.append(style);

  let activeSection = null;
  let activeGrid = null;
  let cards = [];
  let matchingCards = new Set();
  let page = 0;
  let playing = true;
  let timer = 0;
  let hoverPaused = false;
  let focusPaused = false;
  let syncTimer = 0;
  let observer = null;
  let mediaQuery = null;
  let previousButton = null;
  let nextButton = null;
  let playButton = null;
  let status = null;
  let controls = null;
  let moreLink = null;
  let firstWrap = null;
  let inputListener = null;

  function logicalPath() {
    let path = location.hash.startsWith("#/")
      ? location.hash.slice(1).split("?")[0]
      : location.pathname.split("?")[0];
    path = path.replace(/\/+$/, "") || "/";
    if (basePath && (path === basePath || path.startsWith(basePath + "/"))) path = path.slice(basePath.length) || "/";
    return path;
  }

  function isHome() {
    const path = logicalPath();
    return path === "/" || path === "/index.html";
  }

  function columns() {
    if (window.matchMedia("(min-width: 2400px)").matches) return 10;
    if (window.matchMedia("(min-width: 1920px)").matches) return 6;
    if (window.matchMedia("(min-width: 1440px)").matches) return 5;
    if (window.matchMedia("(min-width: 1200px)").matches) return 4;
    if (window.matchMedia("(min-width: 768px)").matches) return 3;
    if (window.matchMedia("(min-width: 380px)").matches) return 2;
    return 1;
  }

  function pageSize() {
    const count = columns();
    return Math.min(20, count * (count === 10 ? 2 : 3));
  }

  function searchInput() {
    return activeSection?.querySelector("[data-hu-tip-search] input[type='search']") || null;
  }

  function currentMatchesFromSearch() {
    const query = searchInput()?.value?.trim() || "";
    if (!query) {
      matchingCards = new Set(cards);
      return;
    }
    // hu-tips-repair.js owns the actual full-article matching and writes this state
    // synchronously on input. Read its result rather than reimplementing its index.
    matchingCards = new Set(cards.filter(card => !card.hidden));
  }

  function pageCount() {
    return Math.max(1, Math.ceil(matchingCards.size / pageSize()));
  }

  function pageStart(count) {
    return Math.max(0, Math.min(page * pageSize(), count - pageSize()));
  }

  function updateStatus() {
    if (!status) return;
    const matches = cards.filter(card => matchingCards.has(card));
    if (!matches.length) {
      if (status.textContent !== "Nincs megjeleníthető tipp.") status.textContent = "Nincs megjeleníthető tipp.";
      return;
    }
    const start = pageStart(matches.length);
    const end = Math.min(start + pageSize(), matches.length);
    const text = `${start + 1}–${end}. tipp a ${matches.length} találatból`;
    if (status.textContent !== text) status.textContent = text;
  }

  function render() {
    if (!activeGrid) return;
    activeGrid.style.setProperty("--hu-tips-columns", String(columns()));
    const matching = cards.filter(card => matchingCards.has(card));
    const size = pageSize();
    page = Math.max(0, Math.min(page, Math.max(0, Math.ceil(matching.length / size) - 1)));
    const start = pageStart(matching.length);
    const visible = new Set(matching.slice(start, start + size));
    cards.forEach(card => {
      const hide = !visible.has(card);
      if (card.hasAttribute("data-hu-home-offpage") !== hide) card.toggleAttribute("data-hu-home-offpage", hide);
    });
    const multiplePages = matching.length > size;
    if (previousButton) previousButton.disabled = !multiplePages || page === 0;
    if (nextButton) nextButton.disabled = !multiplePages || page >= pageCount() - 1;
    if (playButton) {
      const label = playing ? "Szünet" : "Lejátszás";
      if (playButton.textContent !== label) playButton.textContent = label;
      playButton.setAttribute("aria-label", playing ? "Automatikus lapozás szüneteltetése" : "Automatikus lapozás indítása");
      playButton.setAttribute("aria-pressed", playing ? "false" : "true");
    }
    updateStatus();
  }

  function routeForTips() {
    const candidates = [...document.querySelectorAll("a[href]")];
    for (const anchor of candidates) {
      try {
        const url = new URL(anchor.href, location.href);
        const route = url.hash.startsWith("#/") ? url.hash.slice(1) : url.pathname;
        if (url.origin === location.origin && /tippek-trukkok/i.test(route)) return url.href;
      } catch (_) {}
    }
    const url = new URL(location.pathname || "/", location.origin);
    url.hash = "/tippek-trukkok";
    return url.href;
  }

  function makeButton(label, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.className = className;
    return button;
  }

  function ensureUi() {
    if (!activeSection || !activeGrid) return;
    if (!controls || !controls.isConnected) {
      controls = document.createElement("div");
      controls.className = "hu-home-tips-controls";
      controls.dataset.huHomeTipsGalleryUi = "true";
      controls.setAttribute("aria-label", "Tippek lapozása");
      status = document.createElement("p");
      status.className = "hu-home-tips-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      previousButton = makeButton("Előző", "hu-home-tips-prev");
      previousButton.setAttribute("aria-label", "Előző tippek");
      playButton = makeButton("Szünet", "hu-home-tips-play");
      nextButton = makeButton("Következő", "hu-home-tips-next");
      nextButton.setAttribute("aria-label", "Következő tippek");
      previousButton.addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
      nextButton.addEventListener("click", () => { page = Math.min(pageCount() - 1, page + 1); render(); });
      playButton.addEventListener("click", () => { playing = !playing; render(); });
      controls.append(status, previousButton, playButton, nextButton);
      const search = activeSection.querySelector("[data-hu-tip-search]");
      if (search) search.after(controls);
      else activeGrid.before(controls);
      scheduleSync();
    }
    const search = activeSection.querySelector("[data-hu-tip-search]");
    if (search && controls.previousElementSibling !== search) search.after(controls);
    if (!moreLink || !moreLink.isConnected) {
      moreLink = document.createElement("a");
      moreLink.className = "hu-home-tips-more";
      moreLink.dataset.huHomeTipsGalleryUi = "true";
      moreLink.textContent = "Keressen még több tippet";
      moreLink.href = routeForTips();
      activeGrid.after(moreLink);
    }
  }

  function paused() {
    if (!playing || hoverPaused || focusPaused || document.hidden) return true;
    if (mediaQuery?.matches) return true;
    if (document.querySelector("dialog[open]")) return true;
    return false;
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function startTimer() {
    stopTimer();
    timer = window.setInterval(() => {
      if (paused() || !activeSection?.isConnected) return;
      if (pageCount() > 1) {
        page = (page + 1) % pageCount();
        render();
      }
    }, 6000);
  }

  function release() {
    stopTimer();
    if (activeSection) {
      cards.forEach(card => card.removeAttribute("data-hu-home-offpage"));
      activeSection.removeAttribute("data-hu-home-gallery");
      activeSection.removeEventListener("pointerenter", onPointerEnter);
      activeSection.removeEventListener("pointerleave", onPointerLeave);
      activeSection.removeEventListener("focusin", onFocusIn);
      activeSection.removeEventListener("focusout", onFocusOut);
    }
    if (firstWrap) firstWrap.removeAttribute("data-hu-home-first-wrap");
    controls?.remove();
    moreLink?.remove();
    activeSection = activeGrid = null;
    cards = [];
    matchingCards = new Set();
    controls = moreLink = status = previousButton = nextButton = playButton = null;
    firstWrap = null;
  }

  function onPointerEnter() { hoverPaused = true; }
  function onPointerLeave() { hoverPaused = false; }
  function onFocusIn() { focusPaused = true; }
  function onFocusOut(event) {
    if (!activeSection?.contains(event.relatedTarget)) focusPaused = false;
  }

  function scheduleSync() {
    if (syncTimer) window.clearTimeout(syncTimer);
    // Let the HU repair's search handler/observer write its canonical hidden state first.
    syncTimer = window.setTimeout(() => {
      syncTimer = 0;
      if (!activeSection?.isConnected) return;
      currentMatchesFromSearch();
      render();
      ensureUi();
    }, 0);
  }

  function activate() {
    if (!isHome() && logicalPath() !== "/tippek-trukkok") {
      if (activeSection) release();
      if (firstWrap) firstWrap.removeAttribute("data-hu-home-first-wrap");
      firstWrap = null;
      return;
    }
    const wrap = document.querySelector("#home-tips-sticky .sn-wrap");
    if (firstWrap && firstWrap !== wrap) firstWrap.removeAttribute("data-hu-home-first-wrap");
    firstWrap = wrap;
    if (firstWrap && !firstWrap.hasAttribute("data-hu-home-first-wrap")) firstWrap.setAttribute("data-hu-home-first-wrap", "true");
    const section = document.querySelector("#daily-tips[data-daily-tips]");
    // SectionReview assigns the canonical 1.34 identity asynchronously. Wait for it
    // before decorating anything so its first cold-load identity scan stays stable.
    if (!section || (isHome() && section.getAttribute("data-review-section") !== "1.34")) {
      if (activeSection) release();
      return;
    }
    const grid = section?.querySelector(".daily-tips-cards");
    if (!section || !grid) {
      if (activeSection) release();
      return;
    }
    if (activeSection !== section || activeGrid !== grid) {
      if (activeSection) release();
      activeSection = section;
      activeGrid = grid;
      activeSection.setAttribute("data-hu-home-gallery", "true");
      firstWrap = document.querySelector("#home-tips-sticky .sn-wrap");
      firstWrap?.setAttribute("data-hu-home-first-wrap", "true");
      activeSection.addEventListener("pointerenter", onPointerEnter);
      activeSection.addEventListener("pointerleave", onPointerLeave);
      activeSection.addEventListener("focusin", onFocusIn);
      activeSection.addEventListener("focusout", onFocusOut);
      cards = [...grid.querySelectorAll("article.daily-tips-card")];
      const input = searchInput();
      const query = input?.value?.trim() || "";
      matchingCards = new Set(query ? cards.filter(card => !card.hidden) : cards);
      page = 0;
      ensureUi();
      render();
      startTimer();
    } else {
      const currentCards = [...grid.querySelectorAll("article.daily-tips-card")];
      if (currentCards.length !== cards.length || currentCards.some((card, index) => card !== cards[index])) {
        cards = currentCards;
        scheduleSync();
      }
      ensureUi();
    }
  }

  inputListener = event => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.matches("[data-hu-tip-search] input[type='search']")) return;
    scheduleSync();
  };
  document.addEventListener("input", inputListener, true);
  document.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest("[data-hu-tip-search] button")) scheduleSync();
  }, true);
  window.addEventListener("hashchange", activate);
  window.addEventListener("popstate", activate);
  window.addEventListener("resize", () => { if (activeSection) render(); }, { passive: true });
  mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  observer = new MutationObserver(mutations => {
    let relevant = false;
    for (const mutation of mutations) {
      if (mutation.type === "attributes" && mutation.target instanceof Element &&
          mutation.target !== activeSection && mutation.target.matches("#daily-tips[data-daily-tips][data-review-section='1.34']")) {
        relevant = true;
        break;
      }
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element) || node.closest("[data-hu-home-tips-gallery-ui]")) continue;
        if (node.matches("#daily-tips[data-daily-tips],article.daily-tips-card,[data-hu-tip-search],#home-tips-sticky,.sn-wrap") ||
            node.querySelector?.("#daily-tips[data-daily-tips],article.daily-tips-card,[data-hu-tip-search],#home-tips-sticky,.sn-wrap")) {
          relevant = true;
          break;
        }
      }
      if (relevant) break;
    }
    if (!relevant && activeSection && !activeSection.isConnected) {
      release();
      return;
    }
    if (relevant) {
      activate();
      if (activeSection) scheduleSync();
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-review-section"],
  });
  activate();
})();
