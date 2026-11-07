/* Country-independent, additive styling of existing tips and existing admin previews. */
(() => {
  "use strict";
  const tipTitle = /tippek|tipps|tips|savjeti|saveti|савети|совети|nasveti|sfaturi|porady|consigli/i;
  let pending = false;
  function cards(grid) {
    const children = [...grid.children].filter(node =>
      node.matches("article, a, div") && node.querySelector("h2,h3,h4"));
    if (!children.length) return;
    grid.dataset.tipsPaperGrid = "true";
    grid.style.setProperty("--tips-paper-columns", String(Math.min(children.length, 6)));
    grid.style.setProperty("--tips-paper-columns-tablet", String(Math.min(children.length, 3)));
    grid.style.setProperty("--tips-paper-columns-phone", String(Math.min(children.length, 2)));
    children.forEach(node => { node.dataset.tipsPaperCard = "true"; });
  }
  function preview(node) {
    node.dataset.tipsPaperGrid = "true";
    node.dataset.tipsPaperPreview = "true";
    node.dataset.tipsPaperSurface = "true";
    if (node.matches("#articlePreviewModal .modal-body") &&
        !node.querySelector(":scope > [data-tips-paper-preview-body]")) {
      const body = document.createElement("div");
      body.dataset.tipsPaperPreviewBody = "true";
      while (node.firstChild) body.append(node.firstChild);
      node.append(body);
    }
    [...node.children].forEach(child => {
      if (!child.matches(".article-design-picker__preview-label,script,style"))
        child.dataset.tipsPaperCard = "true";
    });
  }
  function scan() {
    pending = false;
    const admin = /(?:^|\/)admin(?:\/|$)/.test(location.pathname);
    if (admin) {
      document.querySelectorAll("[data-article-preview], #articlePreviewModal .modal-body").forEach(preview);
      // The older country admins have a custom modal, not Bootstrap's .modal-body.
      const content = document.querySelector("#articlePreviewModal #apContent");
      if (content && !content.closest("[data-tips-paper-preview]")) {
        const frame = document.createElement("div");
        frame.dataset.tipsPaperGrid = "true";
        frame.dataset.tipsPaperPreview = "true";
        frame.dataset.tipsPaperSurface = "true";
        content.before(frame);
        frame.append(content);
        content.dataset.tipsPaperCard = "true";
        content.style.padding = "20px";
      }
      return;
    }
    const route = decodeURI(location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname);
    const tipRoute = /\/(?:tippek-trukkok|tipps-tricks|tips|savjeti|saveti|nasveti|soveti|совети|савети|sfaturi|porady|consigli)(?:\/|$|[?#])/i.test(route);
    const gridSelector = ".country-tips-grid,.country-article-grid,.grid,[class*='tip'][class*='grid'],[class*='article'][class*='grid'],[class*='info'][class*='grid'],[class*='info'][class*='cards']";
    for (const heading of document.querySelectorAll("h1")) {
      if (!tipRoute && !tipTitle.test(heading.textContent || "")) continue;
      let main = heading.closest(".country-tips-page,.country-editorial--tips,main,[data-tips-page]");
      if (!main) {
        let ancestor = heading.parentElement;
        for (let depth = 0; ancestor && depth < 5; depth++, ancestor = ancestor.parentElement) {
          if (ancestor.matches("body,#root")) break;
          if (ancestor.querySelector(gridSelector)) { main = ancestor; break; }
        }
      }
      if (!main) continue;
      main.dataset.tipsPaperSurface = "true";
      const candidates = main.querySelectorAll(gridSelector);
      candidates.forEach(cards);
      if (!main.querySelector("[data-tips-paper-grid]")) {
        main.querySelectorAll("div,section").forEach(node => {
          if (getComputedStyle(node).display === "grid") cards(node);
        });
      }
    }
    // Some country-localized informational tips pages use an article as their root.
    document.querySelectorAll(".country-tips-page").forEach(page => {
      page.dataset.tipsPaperSurface = "true";
      page.querySelectorAll(".country-tips-grid").forEach(cards);
    });
    document.querySelectorAll(".nl-article-archive > a").forEach(card => {
      const grid = document.createElement("div");
      card.before(grid);
      grid.append(card);
      cards(grid);
    });
    document.querySelectorAll(".nl-tyre-article .nl-article-prose").forEach(content => {
      if (content.parentElement.hasAttribute("data-tips-paper-detail-frame")) return;
      const frame = document.createElement("div");
      frame.dataset.tipsPaperDetailFrame = "true";
      frame.dataset.tipsPaperGrid = "true";
      frame.dataset.tipsPaperPreview = "true";
      content.before(frame);
      frame.append(content);
      content.dataset.tipsPaperCard = "true";
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(scan, 100);
  }
  function start() {
    const observer = new MutationObserver(changes => {
      if (changes.some(change => change.type === "characterData" || change.addedNodes.length || change.removedNodes.length)) schedule();
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    addEventListener("hashchange", schedule);
    addEventListener("popstate", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();