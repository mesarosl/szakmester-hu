/* HU home: relocate the original, explicitly labeled test listings, never clone members. */
(() => {
  "use strict";
  if (window.__huHomeMastersStrip) return;
  const script = document.currentScript;
  const base = script?.src ? new URL("../", script.src).pathname.replace(/\/$/, "") : "";
  if (!/(^|\.)szakmester\.hu$/.test(location.hostname) && base !== "/szakmester") return;
  window.__huHomeMastersStrip = true;

  const scope = "section[data-hu-home-masters-strip]";
  const style = document.createElement("style");
  style.textContent = `
    ${scope}{width:calc(100% + var(--hu-strip-left,0px) + var(--hu-strip-right,0px));max-width:none;box-sizing:border-box;padding:clamp(10px,1vw,20px);margin:24px 0;margin-left:calc(-1 * var(--hu-strip-left,0px));margin-right:calc(-1 * var(--hu-strip-right,0px))}
    ${scope} .proba-section-head{background:transparent!important;color:#172c49!important}
    ${scope} .proba-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1vw,16px);align-items:stretch}
    ${scope} .proba-card{display:flex;flex-direction:column;flex-wrap:nowrap;min-width:0;padding:clamp(8px,.8vw,14px);gap:8px}
    ${scope} .proba-card[data-hu-master-offpage]{display:none!important}
    ${scope} .proba-card>.proba-badge{flex-basis:auto;align-self:flex-start;max-width:100%}
    ${scope} .proba-picture{width:clamp(58px,5vw,96px);height:clamp(62px,5.3vw,104px);flex:none;align-self:center;object-fit:contain}
    ${scope} .proba-card-content{min-width:0;flex:none;width:100%}
    ${scope} .proba-card h3{font-size:clamp(14px,1.1vw,20px);line-height:1.3;overflow-wrap:anywhere}
    ${scope} .proba-card p{font-size:clamp(11px,.85vw,14px);line-height:1.45}
    ${scope} .proba-button{box-sizing:border-box;width:100%;max-width:100%;min-width:0;padding:8px 6px;font-size:clamp(11px,.8vw,13px)}
    ${scope} .hu-home-masters-controls{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap}
    ${scope} .hu-home-masters-controls[hidden]{display:none!important}
    ${scope} .hu-home-masters-controls p{margin:0 auto 0 0;font-size:13px}
    ${scope} .hu-home-masters-controls button{background:white;color:inherit;border:1px solid currentColor;padding:7px 12px;min-height:38px;font:inherit;cursor:pointer}
    ${scope} .hu-home-masters-controls button:focus-visible{outline:3px solid #e87924;outline-offset:3px}
    @media(min-width:480px){${scope} .proba-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(min-width:768px){${scope} .proba-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
    @media(min-width:1200px){${scope} .proba-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}
    @media(min-width:1920px){${scope} .proba-grid{grid-template-columns:repeat(6,minmax(0,1fr))}}
  `;
  document.head.append(style);
  let section = null, grid = null, cards = [], page = 0, controls = null, status = null, previous = null, next = null, scheduled = false;

  function home() {
    let path = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/$/, "") || "/";
    if (base && (path === base || path.startsWith(base + "/"))) path = path.slice(base.length) || "/";
    return path === "/" || path === "/index.html";
  }
  function count() {
    const w = innerWidth;
    return w >= 1920 ? 6 : w >= 1200 ? 5 : w >= 768 ? 4 : w >= 480 ? 3 : 2;
  }
  function render() {
    if (!section) return;
    const size = count(), pages = Math.max(1, Math.ceil(cards.length / size));
    page = Math.min(page, pages - 1);
    const start = Math.max(0, Math.min(page * size, cards.length - size));
    cards.forEach((card, index) => {
      const hide = index < start || index >= start + size;
      if (card.hasAttribute("data-hu-master-offpage") !== hide) card.toggleAttribute("data-hu-master-offpage", hide);
    });
    if (controls.hidden !== (pages === 1)) controls.hidden = pages === 1;
    previous.disabled = page === 0;
    next.disabled = page >= pages - 1;
    const label = `${start + 1}–${Math.min(start + size, cards.length)} / ${cards.length} próbahirdetés`;
    if (status.textContent !== label) status.textContent = label;
  }
  function release() {
    cards.forEach(card => card.removeAttribute("data-hu-master-offpage"));
    section?.removeAttribute("data-hu-home-masters-strip");
    controls?.remove();
    section = grid = controls = status = previous = next = null;
    cards = []; page = 0;
  }
  function parent() {
    const map = document.querySelector(".hu-map-activity:not(.hu-map-activity--compact),[data-hu-map-react]");
    return map?.querySelector(":scope > .network-map-finder") || map;
  }
  function prepare(original,holder) {
    // The original renderer mounts once, here, before the first paint. This
    // enhancement never reparents the section in response to DOM observations.
    const geometry = getComputedStyle(holder);
    for (const [side,padding,border] of [["left","paddingLeft","borderLeftWidth"],["right","paddingRight","borderRightWidth"]]) {
      const value = ((parseFloat(geometry[padding]) || 0) + (parseFloat(geometry[border]) || 0)) + "px";
      if (original.style.getPropertyValue("--hu-strip-"+side) !== value) original.style.setProperty("--hu-strip-"+side, value);
    }
    const currentGrid = original.querySelector(".proba-grid");
    if (!currentGrid) return;
    if (original !== section || grid !== currentGrid) {
      if (section) release();
      section = original; grid = currentGrid;
      cards = [...grid.querySelectorAll(".proba-card")];
      section.setAttribute("data-hu-home-masters-strip", "true");
      controls = document.createElement("div");
      controls.className = "hu-home-masters-controls";
      controls.setAttribute("aria-label", "Próbahirdetések lapozása");
      status = document.createElement("p"); status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      previous = document.createElement("button"); previous.type = "button"; previous.textContent = "Előző";
      previous.setAttribute("aria-label", "Előző próbahirdetések");
      next = document.createElement("button"); next.type = "button"; next.textContent = "Következő";
      next.setAttribute("aria-label", "Következő próbahirdetések");
      previous.addEventListener("click", () => { page = Math.max(0, page - 1); render(); });
      next.addEventListener("click", () => { page++; render(); });
      controls.append(status, previous, next); grid.after(controls);
    }
    render();
  }
  function activate() {
    if (!home()) { if (section) release(); return; }
    const original = document.querySelector("section.proba-test-ads[data-proba-test-ads]");
    if (!original) { if (section && !section.isConnected) release(); return; }
    prepare(original,original.parentElement);
  }
  window.HuHomeMastersStrip = { parent, prepare };
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => { scheduled = false; activate(); }, 80);
  }
  new MutationObserver(records => {
    if (records.some(record => record.type === "attributes" && (!section || !section.isConnected) &&
      ["1.22","1.227"].includes(record.target.getAttribute("data-review-section")))) schedule();
    else if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
      node instanceof Element && !node.closest("#section-review-layer") &&
      (node.matches(".proba-test-ads,.proba-grid,.managed-banner-slot,.hu-map-activity,[data-hu-map-react]") ||
       node.querySelector(".proba-test-ads,.proba-grid,.hu-map-activity,[data-hu-map-react]"))))) schedule();
    else if (section && !section.isConnected) schedule();
  }).observe(document.body, { childList: true, subtree: true, attributes:true, attributeFilter:["data-review-section"] });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  addEventListener("resize", schedule, { passive: true });
  activate();
})();
