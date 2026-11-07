/* Publish the owner's configured postal address without inventing missing details. */
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.HuPublicPostalAddress?.version === 2) return;
  const base = new URL("../", script.src);
  if (!/^(www\.)?szakmester\.hu$/.test(location.hostname) && base.pathname !== "/szakmester/") return;
  let address = "8101 Gratkorn", scheduled = false;
  const managed = new Set();
  function scan() {
    scheduled = false;
    const roots = [...document.querySelectorAll("footer")];
    // React can update the address as a text mutation without replacing the footer.
    // Enforce the configured postal address, not merely one historical placeholder.
    for (const footer of roots) {
      for (const icon of footer.querySelectorAll("li .lucide-map-pin")) {
        const holder = icon.closest("li")?.querySelector("span");
        if (!holder) continue;
        const node = [...holder.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim());
        if (!node) continue;
        if (node.nodeValue.trim() !== address) node.nodeValue = address;
        managed.add(node);
        holder.querySelectorAll("[data-hu-address-note]").forEach(note => note.remove());
      }
    }
    const path = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0];
    if (/\/(kontakt|aszf|adatvedelem|impresszum)\/?$/.test(path)) {
      const main = document.querySelector("main, #root");
      if (main) roots.push(main);
    }
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
      let text;
      while ((text = walker.nextNode())) {
        if (/1111 Budapest|A központ pontos címe nincs megadva\./.test(text.nodeValue)) nodes.push(text);
      }
      for (const node of nodes) {
        const parent = node.parentElement;
        node.nodeValue = node.nodeValue
          .replace(/1111 Budapest,?\s*(?:(?:Szakmester|Példa) utca 1\.?)?/g, address)
          .replace("A központ pontos címe nincs megadva.", address);
        managed.add(node);
        if (parent) {
          const nested = document.createTreeWalker(parent, NodeFilter.SHOW_TEXT);
          let part;
          while ((part = nested.nextNode())) {
            if (/^(?:Szakmester|Példa) utca 1\.?\s*$/.test(part.nodeValue.trim())) part.nodeValue = "";
          }
          parent.querySelectorAll("[data-hu-address-note]").forEach(note => note.remove());
          const label = parent.querySelector("strong") || parent.previousElementSibling;
          if (label?.textContent.trim() === "Székhely:") label.textContent = "Nyilvános postacím:";
        }
      }
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(scan, 80);
  }
  window.HuPublicPostalAddress = { refresh: scan, version: 2 };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  fetch(new URL("api/content.php", base), { credentials: "omit", cache: "no-store" })
    .then(response => { if (!response.ok) throw Error("Postal address configuration unavailable"); return response.json(); })
    .then(config => {
      if (typeof config.address !== "string" || !config.address.trim()) return;
      const previous = address;
      address = config.address.trim();
      for (const node of managed) {
        if (node.isConnected && node.nodeValue.includes(previous)) node.nodeValue = node.nodeValue.replace(previous, address);
        if (!node.isConnected) managed.delete(node);
      }
      schedule();
    })
    .catch(() => console.warn("Postal address configuration could not refresh; retaining the owner's supplied address."));
  scan();
})();
