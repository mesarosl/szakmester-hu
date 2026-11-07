/* HU homepage daily-tips gallery enhancement. Two important-tip rows; full archive unchanged. */
(() => {
  "use strict";
  if (window.__huHomeTipsGalleryInstalled) return;
  const script = document.currentScript;
  const basePath = script?.src ? new URL("../", script.src).pathname.replace(/\/$/, "") : "";
  if (!/(^|\.)szakmester\.hu$/.test(location.hostname) && basePath !== "/szakmester" && script?.dataset.preview !== "hu") return;
  window.__huHomeTipsGalleryInstalled = true;
  const style = document.createElement("style");
  style.dataset.huHomeTipsGalleryStyle = "true";
  style.textContent = `
    html[data-hu-home-tips-two-rows] .sn-section .sn-grid{display:none!important}
    html[data-hu-home-tips-two-rows] #daily-tips>h2{display:none}
    #daily-tips[data-hu-home-gallery]{width:calc(100% - 32px);max-width:none;box-sizing:border-box;margin:20px auto;padding:clamp(12px,2vw,28px)}
    #daily-tips[data-hu-home-gallery] .daily-tips-cards{display:grid!important;grid-template-columns:repeat(var(--hu-tips-columns,2),minmax(0,1fr))!important;gap:clamp(10px,1.2vw,20px)}
    #daily-tips[data-hu-home-gallery] .daily-tips-card{display:flex;flex-direction:column;align-self:start;min-width:0;min-height:0!important;width:100%!important;height:auto!important;max-width:none!important;aspect-ratio:1/1!important;box-sizing:border-box;overflow:hidden;container-type:inline-size}
    #daily-tips[data-hu-home-gallery] .daily-tips-card[data-hu-home-offpage],
    #daily-tips[data-hu-home-gallery] .daily-tips-card[hidden]{display:none!important}
    #daily-tips[data-hu-home-gallery] .daily-tip-open{display:grid;grid-template-rows:minmax(0,1fr) auto auto auto;gap:clamp(2px,1cqw,6px);flex:1;min-height:0;width:100%;height:auto!important;box-sizing:border-box;padding:clamp(6px,3cqw,16px);overflow:hidden}
    #daily-tips[data-hu-home-gallery] .daily-tip-open img{display:block;min-height:0;width:100%;height:100%!important;max-height:100%;aspect-ratio:auto;object-fit:contain;margin:0}
    #daily-tips[data-hu-home-gallery] time{font-size:clamp(9px,3.5cqw,12px);line-height:1.15;margin:0}
    #daily-tips[data-hu-home-gallery] h3{font-size:clamp(12px,5cqw,19px);line-height:1.2;overflow-wrap:anywhere;margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    #daily-tips[data-hu-home-gallery] p{font-size:clamp(10px,4cqw,14px);line-height:1.3;overflow-wrap:anywhere;margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    #daily-tips[data-hu-home-gallery] .hu-tip-permalink{flex:none;font-size:clamp(10px,4cqw,13px);line-height:1.25;margin:0 clamp(6px,3cqw,16px) clamp(6px,3cqw,16px)}
    .hu-home-tips-more{display:inline-block;margin-top:20px;color:inherit;text-decoration:underline;text-underline-offset:3px}
    .hu-home-tips-more:focus-visible{outline:3px solid #e87924;outline-offset:3px}
  `;
  const nonce = script?.nonce || document.querySelector("script[nonce]")?.nonce;
  if (nonce) style.nonce = nonce;
  document.head.append(style);
  let section = null, grid = null, originals = [], more = null, queued = false;
  function isHome() {
    let route = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/+$/, "");
    if (basePath && (route === basePath || route.startsWith(basePath + "/"))) route = route.slice(basePath.length);
    return route === "" || route === "/" || route === "/index.html";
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
  function release() {
    document.documentElement.removeAttribute("data-hu-home-tips-two-rows");
    if (section) section.removeAttribute("data-hu-home-gallery");
    for (const card of originals) {
      card.removeAttribute("data-hu-home-offpage");
      if (card.parentElement === grid) grid.append(card);
    }
    more?.remove();
    section = grid = more = null;
    originals = [];
  }
  function archiveUrl() {
    for (const a of document.querySelectorAll("a[href]")) {
      try {
        const u = new URL(a.href, location.href);
        if (u.origin === location.origin && /\/tippek-trukkok(?:[?#]|$)/.test(u.hash || u.pathname)) return u.href;
      } catch (_) {}
    }
    return new URL((basePath || "") + "/tippek-trukkok", location.origin).href;
  }
  function sync() {
    queued = false;
    if (!isHome()) { if (section) release(); return; }
    const next = document.querySelector("#daily-tips[data-daily-tips]");
    const nextGrid = next?.querySelector(".daily-tips-cards");
    if (!nextGrid || !nextGrid.querySelector("article.daily-tips-card")) { if (section) release(); return; }
    if (next !== section || nextGrid !== grid) {
      if (section) release();
      section = next; grid = nextGrid;
      originals = [...grid.querySelectorAll("article.daily-tips-card")];
    } else {
      originals = originals.filter(c => c.parentElement === grid);
      for (const c of grid.querySelectorAll("article.daily-tips-card")) if (!originals.includes(c)) originals.push(c);
    }
    section.setAttribute("data-hu-home-gallery", "true");
    document.documentElement.setAttribute("data-hu-home-tips-two-rows", "");
    const count = columns(), size = count * 2;
    grid.style.setProperty("--hu-tips-columns", String(count));
    const ids = window.HuPublicRepair?.importantTipIds?.() || [];
    const rank = new Map(ids.map((id, index) => [String(id).replace(/^daily-tip-/, ""), index]));
    const ordered = originals.slice().sort((a,b) =>
      (rank.get(a.id.replace(/^daily-tip-/, "")) ?? Infinity) - (rank.get(b.id.replace(/^daily-tip-/, "")) ?? Infinity));
    let visible = 0;
    ordered.forEach((card, index) => {
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] || null);
      const hide = card.hidden || visible >= size;
      if (!hide) visible++;
      if (card.hasAttribute("data-hu-home-offpage") !== hide) card.toggleAttribute("data-hu-home-offpage", hide);
    });
    const badge = document.querySelector(".sn-section .sn-demo-badge");
    if (badge && badge.textContent !== "Kiemelt, fontos tippek") badge.textContent = "Kiemelt, fontos tippek";
    if (!more?.isConnected) {
      more = document.createElement("a"); more.className = "hu-home-tips-more";
      more.textContent = "További tippek a Tippek és trükkök kategóriában";
      more.href = archiveUrl(); grid.after(more);
    }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(sync); } }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
  for (const name of ["hashchange", "popstate", "resize", "hu-tips-feed-ready"]) window.addEventListener(name, schedule);
  sync();
})();
