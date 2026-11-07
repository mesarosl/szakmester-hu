(function () {
  "use strict";
  var words = {
    hu: ["Csomagok", "Három csomag.", "Hat hónap Profi-ajándék."],
    de: ["Pakete", "Vier Pakete.", "Klare Möglichkeiten."],
    nl: ["Pakketten", "Vier pakketten.", "Duidelijke mogelijkheden."],
    sl: ["Paketi", "Štirje paketi.", "Jasne možnosti."],
    hr: ["Paketi", "Četiri paketa.", "Jasne mogućnosti."],
    bs: ["Paketi", "Četiri paketa.", "Jasne mogućnosti."],
    sr: ["Paketi", "Četiri paketa.", "Jasne mogućnosti."],
    "sr-cyr": ["Пакети", "Четири пакета.", "Јасне могућности."],
    mk: ["Пакети", "Четири пакети.", "Јасни можности."],
    "mk-latn": ["Paketi", "Četiri paketi.", "Jasni možnosti."],
    ro: ["Pachete", "Patru pachete.", "Posibilități clare."],
    pl: ["Pakiety", "Cztery pakiety.", "Przejrzyste możliwości."],
    it: ["Pacchetti", "Quattro pacchetti.", "Possibilità chiare."]
  };
  function el(tag, name, text) {
    var n = document.createElement(tag);
    n.className = name;
    if (text) n.textContent = text;
    return n;
  }
  function svg(name) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    [["viewBox","0 0 24 24"],["fill","none"],["stroke","currentColor"],["stroke-width","2"],["stroke-linecap","round"],["stroke-linejoin","round"],["aria-hidden","true"]].forEach(function(a) { n.setAttribute(a[0],a[1]); });
    var paths = name === "arrow" ? ["M7 7h10v10","M7 17 17 7"]
      : name === "hat" ? ["M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5","M14 6a6 6 0 0 1 6 6v3","M4 15v-3a6 6 0 0 1 6-6","M2 15h20v4H2z"]
      : name === "shield" ? ["M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z","m9 12 2 2 4-4"]
      : name === "sparkles" ? ["m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z","M3 3v4M1 5h4","M21 17v4M19 19h4"]
      : name === "crown" ? ["m2 8 5 4 5-9 5 9 5-4-2 13H4L2 8Z"]
      : ["M3 8h18v4H3z","M12 8v13","M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7","M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"];
    paths.forEach(function(d) { var p = document.createElementNS(n.namespaceURI,"path"); p.setAttribute("d",d); n.appendChild(p); });
    return n;
  }
  function local() {
    var lang = document.documentElement.lang.toLowerCase();
    var key = /^sr.*(?:cyrl|cyr)/.test(lang) || lang === "sr" ? "sr-cyr"
      : /^mk.*latn/.test(lang) ? "mk-latn" : lang.split("-")[0];
    return {words:words[key] || words.hu, key:key};
  }
  function prepare() {
    document.querySelectorAll("h2").forEach(function(heading) {
      if (!/Wählen Sie das passende Paket/i.test(heading.textContent)) return;
      var root = heading.closest("section") || heading.closest(".container");
      if (!root || root.querySelector("[data-package-grid]")) return;
      var grid = Array.from(root.querySelectorAll(".grid")).find(function(candidate) {
        return Array.from(candidate.children).filter(function(card) { return card.querySelector("ul"); }).length >= 3;
      });
      if (!grid) return;
      grid.dataset.packageGrid = "";
      root.dataset.packageSection = "";
      Array.from(grid.children).forEach(function(card) {
        var title = card.querySelector("h3, h4, .font-black.text-xl, .mb-6 > span.uppercase");
        if (!title) return;
        title.dataset.packageName = "";
        if (!/^H[1-6]$/.test(title.tagName)) { title.setAttribute("role","heading"); title.setAttribute("aria-level","3"); }
        var header = card.querySelector(".bg-gradient-to-br");
        if (header) {
          header.dataset.packageLegacyHeader = "";
          var icon = header.querySelector("svg");
          if (icon && icon.parentElement) icon.parentElement.classList.add("modern-icon");
          var description = title.nextElementSibling;
          if (description) description.classList.add("modern-package-description");
          var badge = header.querySelector('[class*="text-[10px]"]');
          if (badge) { badge.dataset.packageInformation = ""; badge.classList.add("modern-package-legacy-badge"); }
        }
        var floatingBadge = card.querySelector(":scope > .absolute");
        if (floatingBadge) { floatingBadge.dataset.packageInformation = ""; floatingBadge.classList.add("modern-package-legacy-badge"); }
        var price = card.querySelector(".text-4xl");
        if (price && price.parentElement) { price.parentElement.dataset.packageInformation = ""; price.parentElement.classList.add("modern-package-price"); }
      });
    });
    document.querySelectorAll(".country-pricing-roles").forEach(function(root) {
      root.dataset.packageSection = "";
      root.dataset.packageInfo = "";
      var caption = root.querySelector("header > p");
      if (caption) root.dataset.packageCaption = Array.from(caption.childNodes).filter(function(node) { return node.nodeType === 3; }).map(function(node) { return node.textContent; }).join("").trim();
      root.querySelectorAll("article > span:not(.modern-number):not(.modern-icon)").forEach(function(status) { status.dataset.packageInformation = ""; status.classList.add("modern-package-extra"); });
      var page = root.closest(".country-pricing-page");
      if (page) {
        page.classList.add("modern-country-pricing");
        var note = page.querySelector(".country-pricing-hero aside p");
        if (note) root.dataset.packageNote = note.textContent.trim();
      }
    });
    if (/\/(?:at|de)\/preise(?:[/?#]|$)/.test(location.pathname + location.hash)) {
      document.querySelectorAll(".country-ads-packages").forEach(function(root) {
        var grid = root.querySelector(".country-ads-package-status");
        if (!grid) return;
        root.dataset.packageSection = ""; root.dataset.packageInfo = ""; grid.dataset.packageGrid = "";
        var caption = root.querySelector(".country-editorial-kicker");
        if (caption) root.dataset.packageCaption = caption.textContent.trim();
        var note = root.querySelector("p");
        if (note) root.dataset.packageNote = note.textContent.trim();
        grid.querySelectorAll("strong").forEach(function(title) { title.dataset.packageName = ""; title.setAttribute("role","heading");title.setAttribute("aria-level","3"); });
        grid.querySelectorAll("small").forEach(function(status) { status.dataset.packageInformation = ""; status.classList.add("modern-package-extra"); });
        grid.querySelectorAll("div > span:not(.modern-number):not(.modern-icon)").forEach(function(number) { number.classList.add("modern-package-legacy-number"); });
      });
    }
    document.querySelectorAll(".paused-pricing-grid").forEach(function(grid) {
      grid.dataset.packageGrid = "";
      grid.querySelectorAll(".paused-pricing-icon").forEach(function(icon) { icon.classList.add("modern-icon"); });
      grid.querySelectorAll(".paused-pricing-number").forEach(function(number) { number.classList.add("modern-package-legacy-number"); });
      grid.querySelectorAll("article > div").forEach(function(info) { info.dataset.packageInformation = ""; info.classList.add("modern-package-price"); });
    });
  }
  function decorate(root, cards, note) {
    // Wait for loaded plans. In particular, never restructure the temporary
    // lucky-only loading state, or manufacture an offer on a coming-soon page.
    if (cards.length < 3) return;
    var language = local();
    var info = root.hasAttribute("data-package-info");
    var caption = root.dataset.packageCaption || language.words[0].toUpperCase();
    var huTrialLayout = language.key === "hu" && root.querySelector("[data-package-hu-trial]");
    var indexLabel = huTrialLayout ? "3 CSOMAG + AJÁNDÉK INFORMÁCIÓ" : caption+" / "+String(cards.length).padStart(2,"0");
    var page = root.closest(".country-pricing-page");
    if (info && page) { var status = page.querySelector(".country-pricing-hero aside p"); if (status) note = status.textContent.trim(); }
    root.style.setProperty("--modern-package-columns", String(cards.length));
    root.classList.add("modern-shell", "modern-pricing", "modern-package-layout");
    if (info) root.classList.add("modern-package-info");
    cards.forEach(function(card, i) {
      var title = card.querySelector("[data-package-name], h3, h4");
      var isHuTrial = language.key === "hu" && root.querySelector("[data-package-hu-trial]");
      var lucky = card.matches("section[aria-labelledby='lucky-heading']") || (!info && i === 3 && !isHuTrial);
      card.classList.add("modern-card");
      if (lucky) card.classList.add("modern-card-lucky");
      var parent = card.parentElement;
      while (parent && parent !== root) {
        parent.classList.add("modern-package-contents");
        parent = parent.parentElement;
      }
      if (card.hasAttribute("data-package-modern")) return;
      card.dataset.packageModern = "";
      title.classList.add("modern-package-name");
      var paragraphs = Array.from(card.querySelectorAll("p"));
      var description = paragraphs.find(function(p) { return !p.querySelector("[data-package-name]"); });
      if (description) description.classList.add("modern-package-description");
      paragraphs.filter(function(p) { return p !== description && !p.querySelector("[data-package-name]"); }).forEach(function(p) {
        p.classList.add(p.classList.contains("uppercase") ? "modern-package-feature-label" : "modern-package-extra");
      });
      card.querySelectorAll("ul").forEach(function(list) { list.classList.add("modern-package-features"); });
      var number = el("span","modern-number",String(i + 1).padStart(2,"0"));
      number.setAttribute("aria-hidden","true");
      card.appendChild(number);
      var originalIcon = title.previousElementSibling;
      if (card.querySelector(".modern-icon")) {
        // A native country layout may already expose its real plan icon.
      } else if (!lucky && originalIcon && originalIcon.querySelector("svg") && !originalIcon.textContent.trim()) {
        originalIcon.classList.add("modern-icon");
      } else {
        var icon = el("span","modern-icon modern-package-added-icon");
        if (originalIcon && originalIcon.tagName.toLowerCase() === "svg") { icon.appendChild(originalIcon.cloneNode(true)); originalIcon.classList.add("modern-package-watermark"); }
        else icon.appendChild(svg(info ? "hat" : lucky ? "gift" : ["shield","sparkles","crown"][i] || "gift"));
        card.appendChild(icon);
      }
      if (lucky) {
        // Existing introductory copy and decorative crown stay present.
        card.querySelectorAll("div").forEach(function(wrap) {
          if (!wrap.querySelector("a, button, input, form")) wrap.classList.add("modern-package-contents");
        });
        var badge = card.querySelector("span");
        if (badge && badge !== number && !badge.classList.contains("modern-icon")) badge.classList.add("modern-package-original-badge");
        card.querySelectorAll("svg").forEach(function(icon) {
          if (icon.closest(".modern-icon, .modern-package-original-badge, ul")) return;
          icon.classList.add("modern-package-watermark");
        });
      }
      var button = card.querySelector("[data-package-toggle]");
      if (button) {
        button.classList.add("modern-details");
        button.appendChild(svg("arrow"));
      }
    });
    if (root.hasAttribute("data-package-modern")) {
      var index = root.querySelector(".modern-aside-index");
      if (index && index.textContent !== indexLabel) index.textContent = indexLabel;
      if (root.dataset.packageModernLanguage !== language.key) {
        root.dataset.packageModernLanguage = language.key;
        var asideNote = root.querySelector(".modern-aside-note");
        if (asideNote && cards.length === 4 && !info) asideNote.replaceChildren(document.createTextNode(language.words[1]),document.createElement("br"),document.createTextNode(language.words[2]));
        var sectionLabel = root.querySelector(".modern-section-line > span");
        if (sectionLabel) sectionLabel.textContent = caption;
        var footerText = root.querySelector(".modern-footer > p");
        if (footerText) footerText.textContent = note;
      }
      return;
    }
    root.dataset.packageModern = "";
    root.dataset.packageModernLanguage = language.key;
    // display:contents exposes the existing cards without moving React-owned
    // nodes. Other effective grid children must still span the whole section.
    [root].concat(Array.from(root.querySelectorAll(".modern-package-contents"))).forEach(function(parent) {
      if (parent.closest("[data-package-card]")) return;
      Array.from(parent.children).forEach(function(child) {
        if (!child.hasAttribute("data-package-card") && !child.classList.contains("modern-package-contents")) child.style.gridColumn = "1 / -1";
      });
    });
    var container = root.closest("[data-package-container]");
    if (container && container !== root) container.classList.add("modern-package-container");
    if (container && container.parentElement && container.parentElement.classList.contains("py-16")) container.parentElement.classList.add("modern-package-region");
    var title = root.querySelector("h2");
    if (title && !title.closest("[data-package-card]")) {
      title.dataset.packageTitle = "";
      var header = title.parentElement;
      if (header !== root && !header.querySelector("[data-package-card]")) {
        header.classList.add("modern-heading", "modern-package-heading");
        // Keep React-owned heading text and child nodes intact. Layout and type
        // styling are applied through classes and CSS rather than DOM replacement.
        var kicker = header.querySelector(":scope > span, :scope > .inline-block, :scope > p:first-child");
        if (kicker) {
          kicker.classList.add("modern-kicker");
          var mark = el("span","modern-kicker-mark"); mark.appendChild(svg("hat"));
          var siteScript = document.querySelector("script[data-site][src*='network-ad-slider.js']");
          var brand = el("span","",siteScript ? siteScript.dataset.site : location.hostname.replace(/^www\./,""));
          var rule = el("span","modern-kicker-rule");
          kicker.prepend(mark,brand,rule);
        }
        var aside = el("div","modern-heading-aside");
        aside.appendChild(el("span","modern-aside-index",indexLabel));
        var art = el("span","modern-aside-art"); art.setAttribute("aria-hidden","true");
        for (var j=0;j<4;j++) art.appendChild(el("span",""));
        aside.appendChild(art);
        if (cards.length === 4) {
          var copy = el("span","modern-aside-note",language.words[1]);
          copy.append(document.createElement("br"),document.createTextNode(language.words[2]));
          aside.appendChild(copy);
        }
        header.appendChild(aside);
      }
      var line = el("div","modern-section-line");
      line.append(el("span","",caption),el("span","",huTrialLayout ? "03 CSOMAG + 01 TÁJÉKOZTATÓ" : "01 — "+String(cards.length).padStart(2,"0")));
      var first = cards[0];
      var cardGrid = first.parentElement;
      if (cardGrid !== root && cardGrid.contains(cards[1])) cardGrid.parentElement.insertBefore(line,cardGrid);
      else {
        while (first.parentElement && first.parentElement !== root) first = first.parentElement;
        root.insertBefore(line,first);
      }
    }
    var footer = el("div","modern-footer");
    var emblem = el("span","modern-footer-emblem");
    var originalShield = cards[0].querySelector(".modern-icon svg");
    if (originalShield) { emblem.appendChild(originalShield.cloneNode(true)); footer.appendChild(emblem); }
    footer.appendChild(el("p","",note));
    var last = cards[cards.length - 1];
    while (last.parentElement && last.parentElement !== root) last = last.parentElement;
    root.insertBefore(footer,last.nextElementSibling);
  }
  window.NetworkPackageModern = {decorate:decorate,prepare:prepare};
  window.dispatchEvent(new Event("package-modern-ready"));
})();