(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
/* Additive homepage enhancement for the older paused public bundle.
   Inert when the current React homepage renders its own editorial design. */
(() => {
  "use strict";

  const categoryPath = "/categorii";
  const enhancedSelector = '[data-home-middle-live="true"]';
  let scheduled = false;

  function route() {
    const hash = window.location.hash;
    const path = hash.startsWith("#/") ? hash.slice(1).split(/[?#]/)[0] : __mirrorPath();
    return path.replace(/\/+$/, "") || "/";
  }

  function makeLink(href, label) {
    const link = document.createElement("a");
    link.href = "/#" + href;
    link.textContent = label;
    return link;
  }

  function createGuide() {
    const section = document.createElement("section");
    section.className = "home-middle-guide";
    section.dataset.homeMiddleLive = "true";
    section.setAttribute("aria-labelledby", "home-middle-guide-title");

    const content = document.createElement("div");
    content.className = "home-middle-guide__content";
    const eyebrow = document.createElement("span");
    eyebrow.className = "home-middle-guide__eyebrow";
    eyebrow.textContent = "În spatele meseriei există un om";
    const title = document.createElement("h2");
    title.id = "home-middle-guide-title";
    title.textContent = "Munca bună începe cu înțelegere.";
    const description = document.createElement("p");
    description.textContent = "Aflați despre meserii, răsfoiți harta și informați-vă despre funcționarea site-ului. Reclamele publice și înregistrările sunt momentan suspendate, dar orientarea rămâne în continuare disponibilă.";
    const links = document.createElement("nav");
    links.className = "home-middle-guide__links";
    links.setAttribute("aria-label", "Informații suplimentare");
    links.append(
      makeLink(categoryPath, "Răsfoiți meseriile ↗"),
      makeLink("/sfaturi", "Sfaturi și trucuri ↗"),
      makeLink("/contact", "Kapcsolat ↗")
    );
    content.append(eyebrow, title, description, links);

    const figure = document.createElement("figure");
    figure.className = "home-middle-guide__visual";
    const image = document.createElement("img");
    image.src = "/images/hero-masters.jpg";
    image.alt = "Profesioniști la lucru – ilustrație, nu profil de meșter înregistrat";
    image.loading = "lazy";
    const caption = document.createElement("figcaption");
    caption.textContent = "Ilustrație · Multiplele fețe ale meseriilor";
    figure.append(image, caption);
    section.append(content, figure);
    return section;
  }

  function tagSection(root, heading, tag) {
    const node = Array.from(root.querySelectorAll("h2")).find((h) =>
      h.textContent?.trim() === heading
    )?.closest("section");
    if (node && node.dataset.middleSection !== tag) node.dataset.middleSection = tag;
  }

  function scan() {
    scheduled = false;
    const old = document.querySelector(enhancedSelector);
    if (route() !== "/") {
      old?.remove();
      return;
    }
    const promotions = document.querySelector('section[aria-labelledby="home-promotions-title"]');
    if (!promotions || promotions.closest(".home-editorial")) {
      old?.remove();
      return;
    }
    if (!old || old.previousElementSibling !== promotions) {
      old?.remove();
      promotions.insertAdjacentElement("afterend", createGuide());
    }
    promotions.dataset.middleSection = "promotions";
    const root = promotions.parentElement;
    if (!root) return;
    root.dataset.homeMiddleRoot = "true";
    const stats = root.querySelector("section[aria-label=\"Datele paginii\"]");
    if (stats && stats.dataset.middleSection !== "stats") stats.dataset.middleSection = "stats";
    tagSection(root, "Locuri de muncă noi", "jobs");
    tagSection(root, "Cui i se adresează MasterBun.ro?", "audiences");
    tagSection(root, "Top 6 Szakmester", "masters");
    tagSection(root, "Categorii de meserii", "categories");
    // The other sections, banners and navigation stay in their original order.
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(scan, 170);
  }

  const start = () => {
    new MutationObserver((changes) => {
      if (changes.some((change) => change.type === "childList" &&
        [...change.addedNodes, ...change.removedNodes].some((node) =>
          node.nodeType === 1 && !node.matches?.(enhancedSelector) && !node.closest?.(enhancedSelector)
        ))) schedule();
    }).observe(document.querySelector("#root") || document.body, { childList: true, subtree: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("popstate", schedule);
    schedule();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
})();