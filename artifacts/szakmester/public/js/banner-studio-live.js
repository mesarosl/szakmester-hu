/* Independent banner-studio compatibility layer for the paused public bundle. */
(() => {
  "use strict";

  const endpoint = new URL("../api/banners.php", document.currentScript?.src || window.location.href).pathname;
  const basePath = new URL("../", document.currentScript?.src || window.location.href).pathname.replace(/\/$/, "");
  const designNames = new Set(["editorial", "cinematic", "print", "workshop", "minimal"]);
  const alignments = new Set(["left", "center", "right"]);
  const placements = new Set(["leaderboard", "billboard", "sidebar", "mobile", "interstitial"]);
  const placementSizes = {
    "728x90": "leaderboard", "970x90": "leaderboard", "970x250": "billboard",
    "300x250": "sidebar", "300x600": "sidebar", "320x50": "mobile",
    "320x100": "mobile", "336x280": "interstitial"
  };
  const ownedSelector = ".managed-banner-slot[data-banner-studio-live]";
  let banners = null;
  let activeRoute = "";
  let pending = false;
  let scheduled = false;
  let observer = null;
  let hiddenLegacy = new Map();

  function currentRoute() {
    const hash = window.location.hash || "";
    let path = hash.startsWith("#/") ? hash.slice(1).split(/[?#]/)[0] : window.location.pathname;
    if (!hash.startsWith("#/") && basePath && (path === basePath || path.startsWith(basePath + "/"))) path = path.slice(basePath.length) || "/";
    try { path = decodeURIComponent(path); } catch (_) { /* Keep malformed literal paths safe. */ }
    return (path.replace(/\/+$/, "") || "/").normalize("NFC");
  }

  function normalizedPage(page) {
    let value = typeof page === "string" ? page.trim() : "";
    if (value.startsWith("#/")) value = value.slice(1);
    return (value.replace(/\/+$/, "") || "/").normalize("NFC");
  }

  function pageRank(page, route) {
    const value = normalizedPage(page);
    if (value === "*") return 1;
    if (value.endsWith("/*")) {
      const prefix = value.slice(0, -2);
      return route === prefix || route.startsWith(prefix + "/") ? 2 : 0;
    }
    return value === route ? 3 : 0;
  }

  function usableText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function validBannerUrl(value, image) {
    const text = usableText(value);
    if (!text || /[\u0000-\u001f\u007f]/.test(text) || text.startsWith("//") || text.startsWith("/\\")) return null;
    try {
      if (image) {
        const url = new URL(text, window.location.origin + basePath + "/");
        // Local media belongs to this artifact, not to a different app at "/".
        if (basePath && url.origin === window.location.origin
          && url.pathname !== basePath && !url.pathname.startsWith(basePath + "/")) {
          url.pathname = basePath + url.pathname;
        }
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
      }
      if (/^mailto:/i.test(text)) {
        const email = text.slice(7).trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "mailto:" + email : null;
      }
      const url = new URL(text, window.location.origin + "/");
      if (!["http:", "https:"].includes(url.protocol)) return null;
      const localHost = [window.location.hostname, "szakmester.hu", "www.szakmester.hu"].includes(url.hostname);
      if (localHost) {
        let route = url.hash.startsWith("#/") ? url.hash.slice(1).split(/[?#]/)[0] : url.pathname;
        if (!route.startsWith("/")) route = "/" + route;
        const query = url.hash.startsWith("#/") && url.hash.includes("?")
          ? url.hash.slice(url.hash.indexOf("?"))
          : url.search;
        return window.location.origin + "/#" + route + query;
      }
      return url.href;
    } catch (_) {
      return null;
    }
  }

  function safeYoutubeId(value) {
    return typeof value === "string" && /^[A-Za-z0-9_-]{11}$/.test(value) ? value : "";
  }

  function validRecord(row) {
    return row && typeof row === "object" && typeof row.page === "string"
      && ["studio", "top", "middle", "bottom", "house"].includes(row.slot);
  }

  function matchingRecord(list, slot, position, route) {
    return list.map((banner, index) => ({ banner, index, rank: pageRank(banner.page, route) }))
      .filter((entry) => entry.rank > 0 && entry.banner.slot === slot
        && (slot !== "studio" || Number(entry.banner.studioPosition) === position))
      .sort((a, b) => b.rank - a.rank || a.index - b.index)[0]?.banner || null;
  }

  function recordForPosition(route, position) {
    if (position === 2 && route === "/" && window.NetworkSurfaceRecord) return window.NetworkSurfaceRecord;
    if (position === 1 && window.NetworkAdRecord) return window.NetworkAdRecord.active ? window.NetworkAdRecord : null;
    if (!Array.isArray(banners)) return null;
    const studio = matchingRecord(banners, "studio", position, route);
    if (studio) return studio;
    // Old inventory keeps its React placement on other pages; only the
    // homepage needs three new visible positions instead of its buried slots.
    if (route !== "/") return null;
    const fallbackSlot = ["top", "middle", "bottom"][position - 1];
    return matchingRecord(banners, fallbackSlot, position, route);
  }

  function addTextElement(parent, tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function buildBanner(record, position) {
    const design = designNames.has(record.studioDesign) ? record.studioDesign : "editorial";
    const align = alignments.has(record.studioAlign) ? record.studioAlign : "left";
    const placement = placements.has(record.placement) ? record.placement : (placementSizes[record.placement] || "leaderboard");
    const width = Number(record.studioWidth);
    const height = Number(record.studioHeight);
    const shell = document.createElement("aside");
    shell.className = "managed-banner-slot";
    shell.dataset.slotNumber = String(position);
    shell.dataset.bannerStudioLive = "true";
    shell.setAttribute("aria-label", "Hirdetési hely " + position);
    shell.setAttribute("itemscope", "");
    shell.setAttribute("itemtype", "https://schema.org/Advertisement");

    const banner = document.createElement("div");
    banner.className = "managed-banner managed-banner--" + design + " managed-banner--" + placement;
    banner.dataset.align = align;
    banner.dataset.extraAlign = alignments.has(record.studioExtraAlign) ? record.studioExtraAlign : "left";
    if (Number.isInteger(width) && width >= 280 && width <= 1600) banner.style.setProperty("--sb-width", width + "px");
    if (Number.isInteger(height) && height >= 80 && height <= 800) banner.style.setProperty("--sb-height", height + "px");

    const imageUrl = validBannerUrl(record.imageUrl, true);
    const youtubeId = safeYoutubeId(record.studioYoutubeId);
    if (imageUrl || youtubeId) {
      const media = document.createElement("div");
      media.className = "managed-banner__media";
      if (youtubeId) {
        const frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + youtubeId;
        frame.title = usableText(record.title) || "Hirdetési videó";
        frame.loading = "lazy";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        media.appendChild(frame);
      } else {
        const image = document.createElement("img");
        image.src = imageUrl;
        image.alt = usableText(record.altText) || usableText(record.title) || usableText(record.name) || "Hirdetés képe";
        image.loading = "lazy";
        image.setAttribute("itemprop", "image");
        media.appendChild(image);
      }
      banner.appendChild(media);
    }

    const copy = document.createElement("div");
    copy.className = "managed-banner__copy";
    const eyebrow = addTextElement(copy, "span", "managed-banner__eyebrow", usableText(record.name) || "Hirdetés");
    eyebrow.setAttribute("aria-label", "Hirdetés");
    addTextElement(copy, "h2", "managed-banner__title", usableText(record.title));
    const body = addTextElement(copy, "div", "managed-banner__body", "");
    if (window.SzakmesterBannerText) window.SzakmesterBannerText.render(body, usableText(record.body));
    else body.textContent = usableText(record.body);
    addTextElement(copy, "p", "managed-banner__extra", usableText(record.studioExtra));

    const destination = validBannerUrl(record.linkUrl, false)
      || (typeof record.contactEmail === "string" ? validBannerUrl("mailto:" + record.contactEmail, false) : null);
    const ctaText = usableText(record.studioCta) || (destination ? "Részletek megtekintése" : "");
    if (destination && ctaText) {
      const cta = addTextElement(copy, "a", "managed-banner__cta", ctaText);
      cta.href = destination;
      if (!destination.startsWith("mailto:")) {
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
      }
    }
    [
      ["name", usableText(record.metaTitle) || usableText(record.title) || usableText(record.name)],
      ["headline", usableText(record.metaTitle) || usableText(record.title)],
      ["description", usableText(record.metaDescription)],
      ["keywords", usableText(record.metaKeywords)]
    ].forEach(([property, content]) => {
      if (!content) return;
      const metadata = document.createElement("meta");
      metadata.setAttribute("itemprop", property);
      metadata.content = content.slice(0, 500);
      copy.appendChild(metadata);
    });
    banner.appendChild(copy);
    shell.appendChild(banner);
    return shell;
  }

  // The published React bundle renders house promotions without individual
  // schema data. Attach it only to the matching visible promotion, not news.
  function annotateHousePromotions() {
    const section = document.querySelector('[aria-labelledby="home-promotions-title"]');
    if (!section || !Array.isArray(banners)) return;
    const promotions = banners.filter((row) => row.slot === "house" && row.page === "/");
    for (const article of section.querySelectorAll("article")) {
      const heading = article.querySelector("h3");
      const media = article.querySelector("img, video");
      const source = media?.getAttribute("src");
      const mediaUrl = source ? validBannerUrl(source, true) : null;
      const record = heading && mediaUrl && article.querySelector("time")
        ? promotions.find((row) => {
          const expected = validBannerUrl(row.mediaType === "video" ? row.videoUrl : row.imageUrl, true);
          return expected && expected === mediaUrl && usableText(row.title) === usableText(heading.textContent);
        }) : null;
      const fields = record ? [
        ["name", usableText(record.metaTitle) || usableText(record.title)],
        ["headline", usableText(record.metaTitle) || usableText(record.title)],
        ["description", usableText(record.metaDescription)],
        ["keywords", usableText(record.metaKeywords)]
      ].filter(([, value]) => value) : [];
      const key = record ? JSON.stringify([record.id, fields]) : "";
      const previouslyAnnotated = article.hasAttribute("data-banner-house-seo-key");
      if (!record && !previouslyAnnotated) continue;
      // A future React bundle may already provide the structured data itself.
      if (record && !previouslyAnnotated && article.hasAttribute("itemscope")) continue;
      if (article.dataset.bannerHouseSeoKey === key
          && article.querySelectorAll("meta[data-banner-house-seo]").length === fields.length) continue;
      article.querySelectorAll("meta[data-banner-house-seo]").forEach((node) => node.remove());
      delete article.dataset.bannerHouseSeoKey;
      article.removeAttribute("itemscope");
      article.removeAttribute("itemtype");
      if (!record) continue;
      article.dataset.bannerHouseSeoKey = key;
      article.setAttribute("itemscope", "");
      article.setAttribute("itemtype", "https://schema.org/Advertisement");
      for (const [property, value] of fields) {
        const meta = document.createElement("meta");
        meta.dataset.bannerHouseSeo = "true";
        meta.setAttribute("itemprop", property);
        meta.content = value.slice(0, 500);
        article.appendChild(meta);
      }
    }
  }

  function contentRoot() {
    const main = document.querySelector("main");
    if (main) return main;
    // The currently published React shell has no <main>: its route content is
    // the flex-1 child between the site header and footer.
    const shell = document.querySelector("#root > div");
    const route = Array.from(shell?.children || []).find((node) => node.classList.contains("flex-1"));
    if (route) {
      const only = route.children.length === 1 ? route.firstElementChild : null;
      return only && only.children.length > 1 ? only : route;
    }
    return document.querySelector("#root") || document.body;
  }

  function isHome(route) {
    return route === "/";
  }

  function homeMapAnchor(root) {
    const sections = Array.from(root.querySelectorAll("section"));
    const map = sections.find((section) => section.querySelectorAll("svg path").length > 10);
    if (map) return map;
    return sections.find((section) => /térkép|magyarország/i.test(section.textContent || "")) || null;
  }

  function homePricingAnchor(root) {
    return Array.from(root.querySelectorAll("section")).find((section) => {
      if (section.closest(ownedSelector)) return false;
      return Array.from(section.querySelectorAll("h1, h2, h3")).some((heading) =>
        /csomag|árjegyzék|árak/i.test(heading.textContent || "")
      );
    }) || null;
  }

  function homeHeroAnchor(root) {
    const hero = root.querySelector(".direction-hero, .hero-slider, [class*='hero-slider'], [class*='HeroSlider']")
      || Array.from(root.querySelectorAll("section, [class]")).find((element) =>
        /hero/i.test(typeof element.className === "string" ? element.className : "")
        && !element.closest(ownedSelector)) || null;
    // The approved HU introduction belongs directly below the homepage hero.
    // Keep the existing ad slot after that introduction, never between the two.
    return hero?.parentElement?.querySelector(':scope > [data-hu-approved-copy="home"]') || hero;
  }

  function insertAfter(anchor, slot) {
    if (!anchor || !anchor.parentNode) return false;
    if (slot.parentNode === anchor.parentNode && slot.previousElementSibling === anchor) return true;
    anchor.parentNode.insertBefore(slot, anchor.nextSibling);
    return true;
  }

  function directContentChildren(root) {
    return Array.from(root.children).filter((element) =>
      !element.matches(ownedSelector) && !["SCRIPT", "STYLE", "NOSCRIPT"].includes(element.tagName)
    );
  }

  function placeHomeSlot(root, slot, position) {
    const anchor = position === 1 ? homeHeroAnchor(root)
      : position === 2 ? homeMapAnchor(root)
      : homePricingAnchor(root);
    if (anchor && insertAfter(anchor, slot)) return true;
    if (position === 3) {
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) {
        if (slot.parentNode === footer.parentNode && slot.nextElementSibling === footer) return true;
        footer.parentNode.insertBefore(slot, footer);
        return true;
      }
    }
    const children = directContentChildren(root);
    if (!children.length) return false;
    if (position === 1) return insertAfter(children[0], slot);
    if (position === 2) return insertAfter(children[Math.floor((children.length - 1) / 2)], slot);
    return insertAfter(children[children.length - 1], slot);
  }

  function placeOtherSlot(root, slot, position) {
    const route = currentRoute();
    if(position===1 && slot.dataset.huPromoPage==="masters"){
      const slider=document.querySelector(".master-finder-slider[data-master-finder-owned]");
      if(!slider)return false;
      return insertAfter(slider,slot);
    }
    // Owner: the existing 4.4 advert belongs immediately before the 4.27 job-search header.
    const huJobBoard = (location.hostname.replace(/^www\./, "") === "szakmester.hu"
      || /^\/szakmester\/?$/.test(basePath))
      && /^\/munkaborze(?:[-/?#]|$)/.test(route);
    if (huJobBoard && position === 1) {
      const target = root.querySelector(".job-search__hero");
      if (!target || !target.parentNode) return false;
      if (slot.parentNode !== target.parentNode || slot.nextElementSibling !== target)
        target.parentNode.insertBefore(slot, target);
      return true;
    }
    const careerTarget = /\/allasborze-allashirdetesek-allas-kereses\/?(?:[?#]|$)/.test(route)
      ? document.querySelector("[data-jst-contact-banner]") : null;
    if (careerTarget) {
      if (slot.parentNode !== careerTarget) careerTarget.appendChild(slot);
      return true;
    }
    const children = directContentChildren(root);
    if (!children.length) return false;
    if (position === 1) {
      const anchor = children.length > 1 ? children[0] : null;
      if (anchor) return insertAfter(anchor, slot);
      root.insertBefore(slot, children[0]);
      return true;
    }
    if (position === 2) return insertAfter(children[Math.floor((children.length - 1) / 2)], slot);
    const footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      if (slot.parentNode === footer.parentNode && slot.nextElementSibling === footer) return true;
      footer.parentNode.insertBefore(slot, footer);
      return true;
    }
    return insertAfter(children[children.length - 1], slot);
  }

  function restoreLegacyRegions() {
    hiddenLegacy.forEach((state, element) => {
      if (element.isConnected) {
        if (state.hidden) element.setAttribute("hidden", "");
        else element.removeAttribute("hidden");
        if (state.display) element.style.setProperty("display", state.display, state.priority);
        else element.style.removeProperty("display");
      }
    });
    hiddenLegacy = new Map();
  }

  function hideHomeLegacyRegions() {
    const slots = [1, 2, 3].map((number) =>
      document.querySelector(ownedSelector + '[data-slot-number="' + number + '"] .managed-banner')
    );
    if (!slots.every(Boolean)) {
      restoreLegacyRegions();
      return;
    }
    const regions = document.querySelectorAll(
      ".banner-region--top, .banner-region--middle, .banner-region--bottom, " +
      '[data-testid="region-banners-top"], [data-testid="region-banners-middle"], [data-testid="region-banners-bottom"]'
    );
    regions.forEach((region) => {
      if (!hiddenLegacy.has(region)) {
        hiddenLegacy.set(region, {
          hidden: region.hasAttribute("hidden"),
          display: region.style.getPropertyValue("display"),
          priority: region.style.getPropertyPriority("display")
        });
      }
      region.setAttribute("hidden", "");
      region.style.setProperty("display", "none", "important");
    });
  }

  function clearManagedSlots() {
    document.querySelectorAll(ownedSelector).forEach((slot) => slot.remove());
  }

  function clearError() {
    // Remove only this module's old error notification, never other site messages.
    document.querySelectorAll("[data-banner-studio-error-text]").forEach((text) => text.parentElement?.remove());
  }

  async function fetchBanners() {
    if (pending) return;
    pending = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(endpoint, { cache: "no-store", credentials: "same-origin", signal: controller.signal });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const result = await response.json();
      if (!Array.isArray(result)) throw new Error("Érvénytelen hirdetési lista");
      banners = result.filter(validRecord);
      clearError();
      schedule();
    } catch (error) {
      clearError();
      // Optional advertisements must never produce a popup or a fatal page error.
      // Keep previously loaded banners; the existing timer/focus handlers retry.
      console.warn("Advertisement list temporarily unavailable; retry remains enabled:", error?.message || "network failure");
    } finally {
      window.clearTimeout(timeout);
      pending = false;
    }
  }

  function scan() {
    scheduled = false;
    const route = currentRoute();
    if (route !== activeRoute) {
      restoreLegacyRegions();
      clearManagedSlots();
      activeRoute = route;
    }
    if (!Array.isArray(banners)) return;
    const root = contentRoot();
    const home = isHome(route);
    for (let position = 1; position <= 3; position += 1) {
      if (home && position === 3 && window.NetworkPaidAds) {
        const rows = banners.filter(row => (row.slot === "bottom" || (row.slot === "studio" && Number(row.studioPosition) === 3)) && pageRank(row.page, route) > 0)
          .sort((a, b) => pageRank(b.page, route) - pageRank(a.page, route)).slice(0, 3);
        const key = JSON.stringify(rows);
        let paid = document.querySelector(ownedSelector + '[data-slot-number="3"]');
        if (!paid || paid.dataset.bannerRecordKey !== key) {
          if (paid) paid.remove();
          paid = window.NetworkPaidAds.build(rows, buildBanner);
          paid.dataset.bannerStudioLive = "true";
          paid.dataset.bannerRecordKey = key;
        }
        placeHomeSlot(root, paid, 3);
        continue;
      }
      const record = recordForPosition(route, position);
      const existing = document.querySelector(ownedSelector + '[data-slot-number="' + position + '"]');
      if (!record) {
        if (existing) existing.remove();
        continue;
      }
      const key = JSON.stringify([
        record.id, record.name, record.title, record.body, record.imageUrl, record.altText,
        record.studioExtra, record.studioCta, record.studioYoutubeId, record.studioDesign, record.studioExtraAlign,
        record.studioAlign, record.studioWidth, record.studioHeight, record.placement,
        record.linkUrl, record.contactEmail, record.metaTitle, record.metaDescription, record.metaKeywords, record._key
      ]);
      const effectiveKey = position === 1 && window.SzakmesterAdTrial?.isPromoRoute?.()
        ? JSON.stringify([key, window.SzakmesterAdTrial.promoVersion?.() || ""])
        : key;
      let slot = existing;
      try {
        if (!slot || slot.dataset.bannerRecordKey !== effectiveKey) {
          // Build and place the replacement before retiring a working advert.
          // A bad creative must not remove the existing advert or escape into
          // the application's global error handler.
          slot = position === 1 && window.SzakmesterAdTrial
            ? window.SzakmesterAdTrial.build(record, position)
            : buildBanner(record, position);
          if (!slot) {
            if (existing) {
              existing.dispatchEvent(new Event("sza-trial-dispose"));
              existing.remove();
            }
            continue;
          }
          slot.dataset.bannerRecordKey = effectiveKey;
        }
        const placed = home ? placeHomeSlot(root, slot, position) : placeOtherSlot(root, slot, position);
        if (placed && existing && slot !== existing) existing.remove();
        if (!placed && slot !== existing) {
          slot.dispatchEvent(new Event("sza-trial-dispose"));
          if (slot.isConnected) slot.remove();
        }
      } catch (error) {
        if (slot && slot !== existing) {
          slot.dispatchEvent(new Event("sza-trial-dispose"));
          if (slot.isConnected) slot.remove();
        }
        console.warn("Advertisement rendering temporarily unavailable; existing advert retained:", error?.message || "render failure");
      }
    }
    if (home) hideHomeLegacyRegions();
    else restoreLegacyRegions();
    if (home) annotateHousePromotions();
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(scan, 140);
  }
  window.addEventListener("paid-ads-ready", schedule);
  window.addEventListener("hu-home-platform-promo-ready", schedule);

  function onNavigation() {
    schedule();
    void fetchBanners();
  }

  function start() {
    if (!document.documentElement) return;
    clearError();
    observer = new MutationObserver((changes) => {
      const relevant = changes.some((change) => {
        if (change.type === "attributes") return !change.target.closest?.(ownedSelector);
        const changedNodes = [...change.addedNodes, ...change.removedNodes];
        return changedNodes.some((node) => node.nodeType === 1
          && !node.matches?.(ownedSelector)
          && !node.closest?.(ownedSelector));
      });
      if (relevant) schedule();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("hashchange", onNavigation);
    window.addEventListener("popstate", onNavigation);
    window.addEventListener("focus", () => { void fetchBanners(); });
    window.addEventListener("pageshow", onNavigation);
    window.addEventListener("network-ad-update", schedule);
    window.setInterval(() => { void fetchBanners(); }, 30000);
    void fetchBanners();
    schedule();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();