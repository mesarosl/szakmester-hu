/* Public SVG regions: preserve the original click behavior and add keyboard access. */
(() => {
  "use strict";
  const regions = /* REGION_GEOMETRY_JSON */[];
  const normalize = value => (value || "").replace(/\s+/g, " ").trim();
  const names = new Map(regions.map(region => [normalize(region.d), region.name]));
  const bound = new WeakSet();
  let queued = false;
  function bind(shape, label) {
    if (!label || bound.has(shape) || (shape.getAttribute("role") === "button" && shape.hasAttribute("tabindex"))) return;
    bound.add(shape);
    shape.setAttribute("role", "button");
    shape.setAttribute("tabindex", "0");
    shape.setAttribute("aria-label", label);
    shape.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      shape.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    });
    shape.addEventListener("focus", () => {
      shape.dispatchEvent(new MouseEvent("mouseover", { bubbles: true, view: window }));
    });
    shape.addEventListener("blur", () => {
      shape.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, view: window }));
    });
  }
  function scan() {
    queued = false;
    for (const svg of document.querySelectorAll("svg")) {
      for (const shape of svg.querySelectorAll("path,polygon,circle")) {
        if (shape.style.cursor !== "pointer" && !shape.classList.contains("cursor-pointer")) continue;
        const label = shape.getAttribute("aria-label") || shape.getAttribute("data-name") || shape.querySelector("title")?.textContent;
        if (label) bind(shape, label.trim());
      }
      const hungarian = document.documentElement.lang.split("-")[0] === "hu" || /(^|\.)szakmester\.hu$/.test(location.hostname);
      if (!hungarian) continue;
      const matched = [...svg.querySelectorAll("path[d]")]
        .filter(shape => names.has(normalize(shape.getAttribute("d"))));
      // Do not attach Hungarian labels to another country's geometry.
      if (matched.length < regions.length - 1) continue;
      for (const shape of matched) {
        bind(shape, names.get(normalize(shape.getAttribute("d"))));
      }
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(scan);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  schedule();
})();