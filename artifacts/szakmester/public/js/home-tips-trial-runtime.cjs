module.exports = function installHomeTipsTrial(markup, tips) {
  "use strict";
  const selector = '[data-home-tips-trial="true"]';
  const artifactBase = new URL("../", document.currentScript?.src || window.location.href).pathname.replace(/\/$/, "");
  let scheduled = false;
  let scrolled = false;
  const home = () => {
    const hash = window.location.hash;
    const route = hash.startsWith("#/") ? hash.slice(1).split(/[?#]/)[0]
      : window.location.pathname.startsWith(artifactBase)
        ? window.location.pathname.slice(artifactBase.length) : window.location.pathname;
    return ["/", "/index.html", ""].includes(route.replace(/\/+$/, "") || "/");
  };
  function openTip(index, trigger) {
    const tip = tips[index];
    if (!tip) return;
    document.querySelector(".sn-live-dialog")?.remove();
    const dialog = document.createElement("dialog");
    dialog.className = "sn-dialog sn-live-dialog";
    dialog.setAttribute("aria-labelledby", "sn-live-dialog-title");
    const close = document.createElement("button");
    close.type = "button"; close.className = "sn-close";
    close.setAttribute("aria-label", "Tipp bezárása"); close.textContent = "×";
    const kicker = document.createElement("p");
    kicker.className = "sn-dialog-kicker"; kicker.textContent = tip.category;
    const title = document.createElement("h2");
    title.id = "sn-live-dialog-title"; title.textContent = tip.title;
    const content = document.createElement("p");
    content.className = "sn-dialog-lead"; content.textContent = tip.excerpt;
    const label = document.createElement("p");
    label.className = "sn-dialog-foot";
    label.textContent = "Próbamegjelenés · mintatartalom, nem adminból közzétett cikk.";
    dialog.append(close, kicker, title, content, label);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => { dialog.remove(); trigger.focus(); });
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
  }
  function scan() {
    scheduled = false;
    const existing = document.querySelector(selector);
    if (!home()) { existing?.remove(); document.querySelector(".sn-live-dialog")?.close(); return; }
    const promotions = document.querySelector('section[data-hu-latest-before-news]') || document.querySelector('section[aria-labelledby="home-promotions-title"]');
    if (!promotions) return;
    if (!existing) {
      const root = document.createElement("div");
      root.dataset.homeTipsTrial = "true";
      root.id = "home-tips-sticky";
      // Only build-time trusted React markup is used here, never an API/visitor string.
      root.innerHTML = markup;
      root.querySelectorAll(".sn-read").forEach((button, index) => {
        button.addEventListener("click", () => openTip(index, button));
      });
      const published = document.createElement("a");
      published.href = artifactBase ? `${artifactBase}/tippek-trukkok` : "/#/tippek-trukkok";
      published.className = "sn-published-link";
      published.textContent = "Az adminból közzétett cikkek megtekintése →";
      root.querySelector(".sn-wrap")?.append(published);
      promotions.before(root);
    } else if (existing.nextElementSibling !== promotions) {
      promotions.before(existing);
    }
    if (!scrolled && new URLSearchParams(window.location.search).has("cetlik")) {
      scrolled = true;
      setTimeout(() => document.querySelector(selector)?.scrollIntoView({ block: "start", behavior: "instant" }), 250);
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(scan, 120);
  }
  function start() {
    new MutationObserver(changes => {
      if (changes.some(change => [...change.addedNodes, ...change.removedNodes].some(node =>
        node.nodeType === 1 && !node.matches?.(selector) && !node.closest?.(selector)))) schedule();
    }).observe(document.querySelector("#root") || document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
};