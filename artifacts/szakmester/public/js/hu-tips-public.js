/* HU public article links and archive completeness. Existing dialogs stay intact. */
(() => {
  if (window.__huTipsPublic) return;
  window.__huTipsPublic = true;
  const script = document.currentScript;
  const base = new URL("../", script.src);
  let autoOpened = "";
  let queued = false;
  const logicalPath = () => (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/$/, "");
  const style = document.createElement("style");
  style.textContent = `html[data-hu-tips-archive] body #daily-tips .daily-tips-card:not([hidden]){display:flex!important;flex-direction:column!important}html[data-hu-tips-archive] #daily-tips .daily-tips-cards{max-height:none!important;overflow:visible!important}.hu-tip-permalink{display:block;margin:0 12px 12px;color:#1e3a8a;text-decoration:underline;font:600 14px/1.5 system-ui}`;
  document.head.append(style);
  function sync() {
    queued = false;
    const path = logicalPath();
    const archive = /\/tippek-trukkok$/.test(path);
    document.documentElement.toggleAttribute("data-hu-tips-archive", archive);
    for (const card of document.querySelectorAll("[data-daily-tips] .daily-tips-card")) {
      if (archive) card.removeAttribute("data-hu-home-offpage");
      if (!card.querySelector(".hu-tip-permalink")) {
        const id = card.id.replace(/^daily-tip-/, "");
        if (!id) continue;
        const a = document.createElement("a");
        a.className = "hu-tip-permalink";
        a.href = new URL("tippek-trukkok?tip=" + encodeURIComponent(id), base).href;
        a.textContent = "Cikk megnyitása és megosztása";
        card.append(a);
      }
    }
    const data = document.getElementById("hu-tips-document");
    let config;
    try { config = data ? JSON.parse(data.textContent) : null; } catch { return; }
    if (config && (path === config.path || (archive && config.selected))) {
      if (document.title !== config.title) document.title = config.title;
      const set = (selector, attribute, value) => {
        const e = document.querySelector(selector);
        if (e && e.getAttribute(attribute) !== value) e.setAttribute(attribute, value);
      };
      set('meta[name="description"]', "content", config.description);
      set('link[rel="canonical"]', "href", config.canonical);
      for (const [key, value] of Object.entries({ title: config.title, description: config.description, url: config.canonical, image: config.image })) {
        if (value) set(`meta[property="og:${key}"]`, "content", value);
      }
    }
    const id = new URLSearchParams(location.search).get("tip");
    if (archive && id && autoOpened !== id && !document.querySelector("dialog[open]")) {
      const card = document.getElementById("daily-tip-" + id);
      const button = card?.querySelector(".daily-tip-open");
      if (button) { autoOpened = id; button.click(); }
    }
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  sync();
})();
