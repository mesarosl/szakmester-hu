/* HU public counters: current catalogue, not member exports or baked-in totals. */
(function () {
  "use strict";
  const proseBindings = new WeakMap();
  const prosePattern = /\b\d[\d\u00a0.]*\+?(\s+(?:szakma\s*kategóri[aá][a-záéíóöőúüű]*|alkategóri[aá][a-záéíóöőúüű]*))/gi;
  function kind(label) {
    const value = label.trim().toLocaleLowerCase("hu").replace(/\s+/g, " ");
    if (/^(?:összes )?alkategóri(?:a|ák)(?: száma)?$/.test(value)) return "subcategoryCount";
    if (/^(?:összes )?(?:szakma ?kategóri(?:a|ák)|kategóri(?:a|ák)|szakmák)(?: száma)?$/.test(value)) return "categoryCount";
    if (/^kategóriacsoport(?:ok)?$/.test(value)) return "groupCount";
    return "";
  }
  function parentSlug(node, counts) {
    const link = node.closest("a[href]");
    if (!link) return "";
    try {
      const url = new URL(link.getAttribute("href"), "https://www.szakmester.hu/");
      const path = url.hash.startsWith("#/") ? url.hash.slice(1) : url.pathname;
      const slug = decodeURIComponent(path.split("?")[0].split("/").filter(Boolean).pop() || "");
      return Object.hasOwn(counts || {}, slug) ? slug : "";
    } catch { return ""; }
  }
  function render(document, snapshot) {
    const candidates = document.querySelectorAll("main span,main strong,main b,main p,main small,footer span,footer p,[data-catalog-counter]");
    for (const node of candidates) {
      if (node.children.length || node.closest("nav,form,button,[contenteditable=true]")) continue;
      if (node.hasAttribute("data-catalog-counter")) continue;
      const text = node.textContent.trim();
      const inline = text.match(/^([\d\s.,]+\+?|…|\.{3}|—)\s+(.+)$/);
      const inlineKind = inline && kind(inline[2]);
      if (inlineKind) {
        node.dataset.catalogCounter = inlineKind;
        node.dataset.catalogCounterLabel = " " + inline[2];
        if (inlineKind === "subcategoryCount") node.dataset.catalogParent = parentSlug(node, snapshot?.subcategoryCounts);
        continue;
      }
      const labelKind = kind(text);
      if (!labelKind) continue;
      const target = node.previousElementSibling;
      if (!target || target.children.length || !/^(?:[\d\s.,]+\+?|…|\.{3}|—)$/.test(target.textContent.trim())) continue;
      target.dataset.catalogCounter = labelKind;
      if (labelKind === "subcategoryCount") target.dataset.catalogParent = parentSlug(node, snapshot?.subcategoryCounts);
    }
    for (const node of document.querySelectorAll("[data-catalog-counter]")) {
      if (node.dataset.catalogCounter === "subcategoryCount" && !node.dataset.catalogParent && snapshot) {
        const resolved = parentSlug(node, snapshot.subcategoryCounts);
        if (resolved) node.dataset.catalogParent = resolved;
      }
      const parent = node.dataset.catalogParent;
      const value = parent ? snapshot?.subcategoryCounts?.[parent] : snapshot?.[node.dataset.catalogCounter];
      const next = (Number.isSafeInteger(value) ? value.toLocaleString("hu-HU") : "—") + (node.dataset.catalogCounterLabel || "");
      if (node.textContent !== next) {
        // Preserve individual text nodes that React may still own.
        if (node.childNodes.length > 1) {
          node.childNodes[0].nodeValue = next;
          for (let i = 1; i < node.childNodes.length; i++) node.childNodes[i].nodeValue = "";
        } else node.textContent = next;
      }
    }
    // Expose the subcategory total alongside the existing homepage category
    // total, without replacing/reparenting any React-owned elements.
    for (const node of document.querySelectorAll('[data-catalog-counter="categoryCount"]:not([data-catalog-counter-label])')) {
      if (!node.parentElement || node.closest("footer,a")) continue;
      const card = node.parentElement;
      if (card.querySelector("[data-live-subcategory-count]")) continue;
      const label = node.nextElementSibling;
      if (!label || !/szakma/i.test(label.textContent)) continue;
      const child = document.createElement("small");
      child.setAttribute("data-live-subcategory-count", "");
      child.dataset.catalogCounter = "subcategoryCount";
      child.dataset.catalogCounterLabel = " alkategória";
      child.className = label.className;
      child.style.display = "block";
      child.style.marginTop = "0.5rem";
      const value = snapshot?.subcategoryCount;
      child.textContent = (Number.isSafeInteger(value) ? value.toLocaleString("hu-HU") : "—") + " alkategória";
      card.append(child);
    }
    // First-party informational slides contain totals inside longer rich text.
    // Do not rewrite paid advertisers' claims or search/selection counts.
    let bindings = proseBindings.get(document);
    if (!bindings) { bindings = new Map(); proseBindings.set(document, bindings); }
    const walker = document.createTreeWalker(document.body, 4);
    let textNode;
    while ((textNode = walker.nextNode())) {
      const parent = textNode.parentElement;
      if (!parent || parent.closest("script,style,form,nav,textarea,[contenteditable=true],[data-catalog-counter]")) continue;
      const shell = parent.closest("[data-banner-studio-live],.sza-trial-slot");
      if (!parent.closest("footer") && (!shell || !/Szakmester\.hu saját tájékoztatója/i.test(shell.textContent))) continue;
      if (/kiválaszt|találat|keresésre|szűr/i.test(textNode.nodeValue)) continue;
      prosePattern.lastIndex = 0;
      if (prosePattern.test(textNode.nodeValue) && !bindings.has(textNode)) bindings.set(textNode, { template: textNode.nodeValue, last: textNode.nodeValue });
    }
    for (const [node, binding] of bindings) {
      if (!node.isConnected) { bindings.delete(node); continue; }
      if (node.nodeValue !== binding.last) {
        prosePattern.lastIndex = 0;
        if (!prosePattern.test(node.nodeValue)) { bindings.delete(node); continue; }
        binding.template = node.nodeValue;
      }
      const next = binding.template.replace(prosePattern, (_match, label) => {
        const child = /alkategóri/i.test(label);
        const parent = child ? parentSlug(node.parentElement, snapshot?.subcategoryCounts) : "";
        const value = parent ? snapshot?.subcategoryCounts?.[parent] : snapshot?.[child ? "subcategoryCount" : "categoryCount"];
        return (Number.isSafeInteger(value) ? value.toLocaleString("hu-HU") : "—") + label;
      });
      binding.last = next;
      if (node.nodeValue !== next) node.nodeValue = next;
    }
  }
  if (typeof module === "object" && module.exports) { module.exports = { kind, render }; return; }
  if (window.HuLiveCatalogCounts) return;
  const script = document.currentScript;
  if (!script?.src) return;
  const base = new URL("../", script.src);
  let snapshot = null, lastSuccess = 0, pending = false, queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(document, snapshot); });
  };
  async function refresh() {
    if (pending) return;
    pending = true;
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(new URL("php/public-catalog-summary.php", base), { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw Error("Catalogue summary HTTP " + response.status);
      const data = await response.json();
      if (data.ok !== true || !["categoryCount", "subcategoryCount", "groupCount"].every(key => Number.isSafeInteger(data[key]) && data[key] >= 0)
          || !data.subcategoryCounts || typeof data.subcategoryCounts !== "object") throw Error("Invalid catalogue summary");
      snapshot = data; lastSuccess = Date.now();
      window.dispatchEvent(new CustomEvent("catalog-counts-updated", { detail: data }));
    } catch {
      // Do not continue presenting an old number as current indefinitely.
      if (Date.now() - lastSuccess > 90000) snapshot = null;
    } finally {
      clearTimeout(timeout); pending = false; schedule();
    }
  }
  window.HuLiveCatalogCounts = { refresh };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  for (const event of ["focus", "pageshow", "hashchange", "popstate"]) window.addEventListener(event, refresh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) void refresh(); });
  setInterval(() => { if (!document.hidden) void refresh(); }, 30000);
  schedule(); void refresh();
})();
