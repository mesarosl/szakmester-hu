/* Additive illustrated information; never publishes articles or enables registrations. */
(() => {
  "use strict";
  const copy = /*__COPY__*/ {};
  const images = /*__IMAGES__*/ [];
  const root = new URL("../", document.currentScript.src);
  const base = root.pathname.replace(/\/$/, "");
  function context() {
    let route = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0].replace(/\/$/, "") || "/";
    if (base && route.startsWith(base + "/")) route = route.slice(base.length);
    if (!/^\/(?:[^/]+\/)?(?:tippek-trukkok|tipps-tricks|tips|savjeti|saveti|савети|nasveti|soveti|совети|sfaturi|porady|consigli)$/.test(route)) return null;
    const site = location.hostname + base;
    if (/szakmester/.test(site)) return { locale: "hu", route };
    if (/fachmeister/.test(site)) return { locale: "de", route };
    if (/mojmajstor/.test(site)) {
      const country = route.split("/")[1];
      let locale = { srbija: "sr", slovenija: "sl", bosna: "bs", "crna-gora": "bs", makedonija: "mk", hrvatska: "hr" }[country] || "hr";
      if (country === "srbija" && (document.querySelector('[lang="sr-Cyrl"]') || /(?:script|pismo)=(?:cyr|cir|cyrl)/i.test(location.hash + location.search))) locale = "sr-Cyrl";
      return { locale, route };
    }
    for (const [siteName, locale] of [["werkbijons", "nl"], ["masterbun", "ro"], ["dobrymistrz", "pl"], ["mastrolavoro", "it"]]) {
      if (site.includes(siteName)) return { locale, route };
    }
    return null;
  }
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  let pending = false;
  function scan() {
    pending = false;
    const current = context();
    const previous = document.querySelector("[data-tyre-guide]");
    if (previous && (!current || previous.lang !== current.locale || previous.dataset.route !== current.route)) previous.remove();
    const notes = document.querySelector("[data-country-tip-notes]")?.closest("section");
    // The live country guide may live outside a legacy, paused article wrapper.
    // Keep this information alongside that visible guide, not inside a hidden old page.
    if (current && previous && previous.isConnected && notes && notes.nextElementSibling !== previous) notes.after(previous);
    if (!current || document.querySelector("[data-tyre-guide]")) return;
    const main = document.querySelector("main") || notes?.parentElement;
    if (!main || (!notes && !main.querySelector("h1,h2"))) return;
    const data = copy[current.locale];
    const section = el("section", "", "tyre-guide");
    section.dataset.tyreGuide = "true";
    section.dataset.route = current.route;
    section.lang = current.locale;
    section.setAttribute("aria-label", data.title);
    section.append(el("h2", data.title), el("p", data.intro, "tyre-guide__intro"));
    const cards = el("div", "", "tyre-guide__cards");
    data.sections.forEach((item, index) => {
      const card = el("article", "", "tyre-guide__card");
      const figure = el("figure");
      const img = el("img");
      img.src = new URL(images[index], root).href;
      img.alt = item[1];
      img.width = 800;
      img.height = 440;
      img.loading = "eager";
      img.decoding = "async";
      figure.append(img, el("figcaption", item[1]));
      card.append(el("h3", item[0]), figure);
      const ul = el("ul");
      item.slice(2).forEach(text => ul.append(el("li", text)));
      card.append(ul);
      cards.append(card);
    });
    section.append(cards);
    const facts = el("dl", "", "tyre-guide__facts");
    ["≈ 7 °C", "3 / 4 mm", "DOT 2423", "A–E"].forEach((value, index) => {
      const box = el("div");
      box.append(el("dt", value), el("dd", data.stats[index]));
      facts.append(box);
    });
    section.append(facts, el("p", data.warning, "tyre-guide__warning"));
    const sources = el("details", "", "tyre-guide__sources");
    sources.append(el("summary", data.sources));
    [
      ["Continental · " + data.sections[0][0], "https://www.continental-tires.com/tire-knowledge/summer-or-winter-tires"],
      ["Continental · " + data.sections[1][0], "https://www.continental-tires.com/au/en/tyre-knowledge/tire-repair"],
      ["MICHELIN · DOT", "https://www.michelin.co.uk/auto/advice/change-tyres/how-long-do-tyres-last"],
      ["EU · A–E", "https://energy-efficient-products.ec.europa.eu/product-list/tyres_en"]
    ].forEach(([label, url]) => {
      const a = el("a", label);
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
      sources.append(a);
    });
    section.append(sources);
    const anchor = main.querySelector("header") || main.querySelector("h1");
    if (notes) notes.after(section);
    else if (anchor) anchor.after(section);
    else main.append(section);
  }
  function queue() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(scan);
  }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("hashchange", queue);
  window.addEventListener("popstate", queue);
  queue();
})();
