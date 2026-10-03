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
      return;
    }
    for (const heading of document.querySelectorAll("h1")) {
      if (!tipTitle.test(heading.textContent || "")) continue;
      let main = heading.closest(".country-tips-page,main,[data-tips-page]");
      if (!main) {
        let ancestor = heading.parentElement;
        for (let depth = 0; ancestor && depth < 5; depth++, ancestor = ancestor.parentElement) {
          if (ancestor.matches("body,#root")) break;
          if (ancestor.querySelector(".country-tips-grid,.grid")) { main = ancestor; break; }
        }
      }
      if (!main) continue;
      main.dataset.tipsPaperSurface = "true";
      const candidates = main.querySelectorAll(".country-tips-grid, .grid");
      candidates.forEach(cards);
    }
    // Some country-localized informational tips pages use an article as their root.
    document.querySelectorAll(".country-tips-page").forEach(page => {
      page.dataset.tipsPaperSurface = "true";
      page.querySelectorAll(".country-tips-grid").forEach(cards);
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(scan, 100);
  }
  function start() {
    const observer = new MutationObserver(changes => {
      if (changes.some(change => change.addedNodes.length || change.removedNodes.length)) schedule();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    addEventListener("hashchange", schedule);
    addEventListener("popstate", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();