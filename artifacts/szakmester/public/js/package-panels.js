(function () {
  "use strict";
  var sequence = 0, scheduled = false;
  var groups = new WeakMap(), liveGroups = new Set(), activeModal = null;
  var ownScript = document.currentScript;
  if (ownScript && ownScript.src) {
    var style = document.createElement("link");
    style.rel = "stylesheet";
     style.href = new URL("../css/package-modern.css?v=hu-complete-entitlements-1", ownScript.src).href;
    document.head.appendChild(style);
    if (!window.NetworkPackageModern && !document.querySelector("script[data-package-modern-script]")) {
      var modern = document.createElement("script");
      modern.dataset.packageModernScript = "";
       modern.src = new URL("package-modern.js?v=hu-complete-entitlements-1", ownScript.src).href;
      document.head.appendChild(modern);
    }
  }
  var labels = {
    hu: ["Csomag részletei", "Részletek bezárása", "A csomag jelenleg közzétett tartalma és a megjelenés menete. A regisztráció, a nyilvános jóváhagyás és a számlázás külön lépés."],
    de: ["Paketdetails", "Details schließen", "Die ausführliche Paketbeschreibung wird vorbereitet. Unten stehen die derzeit veröffentlichten Informationen."],
    nl: ["Pakketdetails", "Details sluiten", "De uitgebreide pakketbeschrijving is in voorbereiding. Hieronder staat de momenteel vermelde informatie."],
    sl: ["Podrobnosti paketa", "Zapri podrobnosti", "Podroben opis paketa je v pripravi. Spodaj so trenutno objavljene informacije."],
    hr: ["Detalji paketa", "Zatvori detalje", "Detaljan opis paketa je u pripremi. Ispod su trenutno navedene informacije."],
    bs: ["Detalji paketa", "Zatvori detalje", "Detaljan opis paketa je u pripremi. Ispod su trenutno navedene informacije."],
    sr: ["Detalji paketa", "Zatvori detalje", "Detaljan opis paketa je u pripremi. Ispod su trenutno navedene informacije."],
    "sr-cyr": ["Детаљи пакета", "Затвори детаље", "Детаљан опис пакета је у припреми. Испод су тренутно наведене информације."],
    mk: ["Детали за пакетот", "Затвори детали", "Деталниот опис на пакетот се подготвува. Подолу се моментално објавените информации."],
    "mk-latn": ["Detali za paketot", "Zatvori detali", "Detalniot opis na paketot se podgotvuva. Podolu se momentalno objavenite informacii."],
    ro: ["Detaliile pachetului", "Închide detaliile", "Descrierea detaliată a pachetului este în pregătire. Mai jos sunt informațiile afișate în prezent."],
    pl: ["Szczegóły pakietu", "Zamknij szczegóły", "Szczegółowy opis pakietu jest w przygotowaniu. Poniżej znajdują się obecnie podane informacje."],
    it: ["Dettagli del pacchetto", "Chiudi dettagli", "La descrizione dettagliata del pacchetto è in preparazione. Di seguito sono riportate le informazioni attualmente indicate."]
  };
  var generalLabels = {hu:"Részletek",de:"Details",nl:"Details",sl:"Podrobnosti",hr:"Detalji",bs:"Detalji",sr:"Detalji","sr-cyr":"Детаљи",mk:"Детали","mk-latn":"Detali",ro:"Detalii",pl:"Szczegóły",it:"Dettagli"};
  function text(root) {
    var lang = document.documentElement.lang.toLowerCase();
    var key = /^sr.*(?:cyrl|cyr)/.test(lang) || lang === "sr" ? "sr-cyr" : /^mk.*latn/.test(lang) ? "mk-latn" : lang.split("-")[0];
    var copy = labels[key] || labels.hu;
    return root && root.hasAttribute("data-package-info") ? [generalLabels[key] || "Details",copy[1],root.dataset.packageNote || copy[2]] : copy;
  }
  function node(tag, className, value) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }
  function close(group, restoreFocus) {
    var old = group.active;
    group.active = null;
    if (group.panel.open && typeof group.panel.close === "function") group.panel.close();
    else group.panel.removeAttribute("open");
    group.panel.hidden = true;
    if (activeModal === group) {
      activeModal = null;
      document.documentElement.removeAttribute("data-package-modal-open");
    }
    group.items.forEach(function(item) {
      item.button.setAttribute("aria-expanded", "false");
      item.button.querySelector("[data-package-label]").textContent = text(group.root)[0];
    });
    if (restoreFocus && old && old.button.isConnected) old.button.focus();
  }
  function copyInformation(card, body) {
    Array.from(card.querySelectorAll("p, ul, [data-package-information]")).filter(function(source) {
      return !source.closest("[data-package-panel], [data-package-toggle], form, [data-hu-replaced-package-content]") &&
        !(source.tagName === "P" && source.closest("ul")) &&
        !source.parentElement.closest("[data-package-information]");
    }).forEach(function(source) {
      var clone = source.cloneNode(true);
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach(function(element) { element.removeAttribute("id"); });
      clone.querySelectorAll("a, button, input, select, textarea, script").forEach(function(element) {
        if (element.tagName === "A") element.replaceWith(document.createTextNode(element.textContent));
        else element.remove();
      });
      body.appendChild(clone);
    });
  }
  function open(group, item) {
    if (group.active === item) { close(group, false); return; }
    if (activeModal && activeModal !== group) close(activeModal, false);
    close(group, false);
    group.active = item;
    var title = item.card.querySelector("[data-package-name], h3, h4");
    group.heading.textContent = title ? title.textContent.trim() : text(group.root)[0];
    group.note.textContent = text(group.root)[2];
    group.closeButton.textContent = text(group.root)[1];
    group.closeButton.setAttribute("aria-label", text(group.root)[1]);
    var number = item.card.querySelector(".modern-number");
    group.marker.textContent = number ? number.textContent : String(group.items.indexOf(item) + 1).padStart(2, "0");
    group.body.replaceChildren();
    copyInformation(item.card, group.body);
    if (/^hu(?:-|$)/i.test(document.documentElement.lang || "hu") && !group.root.hasAttribute("data-package-info")) {
      var explanation = node("section", "package-process-information");
      explanation.appendChild(node("h4", "", "Hogyan lesz ebből nyilvános adatlap?"));
      explanation.appendChild(node("p", "", "Először e-mailben igazolja a regisztrációját, majd saját fiókjában töltse ki a szakmai adatokat. A privát mentés önmagában még nem közzététel: a nyilvános megjelenéshez külön adminisztrátori jóváhagyás szükséges."));
      explanation.appendChild(node("p", "", "A csomaghoz tartozó lehetőségeket a fenti felsorolás mutatja. Csomagválasztás előtt ellenőrizze a megjelenés feltételeit és az adott ajánlat időtartamát. A regisztráció önmagában nem bankkártyás fizetés vagy számlakiállítás."));
      if (/szerencsés|ajándék/i.test(group.heading.textContent)) {
        explanation.appendChild(node("p", "", "Az ajándékidőszak nem jelent automatikus fizetős hosszabbítást vagy visszamenőleges számlázást. A saját fiókban rögzített jóváhagyás és lejárat az irányadó; a regisztráció önmagában nem igazolja az ajándékkeret lefoglalását."));
      }
      group.body.appendChild(explanation);
    }
    group.description.replaceChildren();
    if (group.body.firstElementChild && group.body.firstElementChild.tagName === "P") group.description.appendChild(group.body.firstElementChild);
    // A true on-page popup: native top layer, dark backdrop and no layout shift.
    group.panel.hidden = false;
    activeModal = group;
    document.documentElement.setAttribute("data-package-modal-open", "");
    if (typeof group.panel.showModal === "function") group.panel.showModal();
    else group.panel.setAttribute("open", "");
    item.button.setAttribute("aria-expanded", "true");
    item.button.querySelector("[data-package-label]").textContent = text(group.root)[1];
    group.heading.focus({preventScroll:true});
  }
  function groupFor(root) {
    var existing = groups.get(root);
    if (existing) return existing;
    var id = "package-details-" + (++sequence);
    var panel = node("dialog", "package-details-panel modern-modal");
    panel.dataset.packagePanel = "";
    panel.id = id;
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", id + "-heading");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-describedby", id + "-note");
    var heading = node("h3", "package-details-panel__heading");
    heading.id = id + "-heading";
    heading.tabIndex = -1;
    var closeButton = node("button", "package-details-panel__close modern-panel-close", text(root)[1]);
    closeButton.type = "button";
    var bar = node("div", "package-details-panel__bar modern-modal-top");
    bar.append(node("span", "", text(root)[0].toUpperCase()), closeButton);
    var marker = node("span", "modern-modal-mark");
    marker.setAttribute("aria-hidden", "true");
    var note = node("p", "package-details-panel__note", text(root)[2]);
    note.id = id + "-note";
    var body = node("div", "package-details-panel__body");
    var description = node("div", "modern-modal-description");
    panel.append(bar, marker, heading, description, note, body);
    var group = {root:root, panel:panel, heading:heading, description:description, closeButton:closeButton, marker:marker, note:note, body:body, active:null, items:[]};
    groups.set(root, group);
    liveGroups.add(group);
    document.body.appendChild(panel);
    root.dataset.packageSection = "";
    var container = root.closest(".container") || root.querySelector(":scope > .container");
    if (container) container.dataset.packageContainer = "";
    closeButton.addEventListener("click", function() { close(group, true); });
    panel.addEventListener("cancel", function(event) { event.preventDefault(); close(group, true); });
    panel.addEventListener("close", function() { if (group.active && !panel.open) close(group, true); });
    panel.addEventListener("click", function(event) {
      if (event.target !== panel || !panel.getBoundingClientRect) return;
      var rect = panel.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) close(group, true);
    });
    panel.addEventListener("keydown", function(event) {
      if (event.key === "Escape") { event.preventDefault(); close(group, true); }
      // The close button is the only interactive control in the read-only popup.
      if (event.key === "Tab") { event.preventDefault(); closeButton.focus(); }
    });
    return group;
  }
  function enhance(root) {
    var isHungarian = /^hu(?:-|$)/i.test(document.documentElement.lang || "hu");
    var cards = Array.from(root.querySelectorAll(root.querySelector("[data-package-grid]") ? "[data-package-grid] > *, section[aria-labelledby='lucky-heading']" : "article, .grid > div, section[aria-labelledby='lucky-heading']"))
      .filter(function(card) {
        var title = card.querySelector("[data-package-name], h3, h4");
        var isSecondaryLucky = isHungarian && (card.hasAttribute("data-hu-lucky-secondary") ||
          (title && /szerencs[eé]s/i.test(title.textContent || "")));
        return !isSecondaryLucky && title && !card.closest("[data-package-panel]") &&
          !card.querySelector("form") && !card.parentElement.closest("[data-package-card]");
      });
    if (!cards.length) return;
    var group = groupFor(root);
    group.items = group.items.filter(function(item) { return item.card.isConnected; });
    if (group.active && !group.active.card.isConnected) close(group, false);
    cards.forEach(function(card) {
      if (card.hasAttribute("data-package-card")) return;
      card.dataset.packageCard = "";
      var button = node("button", "package-details-toggle");
      var buttonLabel = node("span", "", text(root)[0]);
      buttonLabel.dataset.packageLabel = "";
      button.appendChild(buttonLabel);
      button.type = "button";
      button.dataset.packageToggle = "";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", group.panel.id);
      var title = card.querySelector("[data-package-name], h3, h4");
      button.setAttribute("aria-label", text(root)[0] + ": " + title.textContent.trim());
      card.appendChild(button);
      var item = {card:card, button:button};
      group.items.push(item);
      button.addEventListener("click", function() { open(group, item); });
      card.addEventListener("click", function(event) {
        if (event.target.closest("a, button, input, label, summary, select, textarea") ||
            (window.getSelection && window.getSelection().toString())) return;
        open(group, item);
      });
    });
    if (window.NetworkPackageModern) window.NetworkPackageModern.decorate(root, cards, text(root)[2]);
  }
  function scan() {
    scheduled = false;
    liveGroups.forEach(function(group) {
      if (!group.root.isConnected) {
        close(group, false);
        group.panel.remove();
        liveGroups.delete(group);
      }
    });
    if (/\/admin(?:\/|$)/.test(location.pathname)) return;
    if (/^hu(?:-|$)/i.test(document.documentElement.lang || "hu")) {
      document.querySelectorAll("section[aria-labelledby='lucky-heading']").forEach(function(lucky) {
        lucky.setAttribute("data-hu-lucky-secondary", "");
      });
    }
    if (window.NetworkPackageModern) window.NetworkPackageModern.prepare();
    var roots = new Set();
    document.querySelectorAll("section[aria-label='Szakmester csomagok'], [data-package-section]").forEach(function(root) { roots.add(root); });
    document.querySelectorAll("h2").forEach(function(heading) {
      if (!/csomag|paket|pakket|pachet|pacchett|пакет/i.test(heading.textContent)) return;
      var section = heading.closest("section");
      if (section && !section.hasAttribute("data-package-panel")) roots.add(section);
    });
    document.querySelectorAll(".paused-pricing-grid").forEach(function(grid) { roots.add(grid.parentElement); });
    roots.forEach(enhance);
  }
  new MutationObserver(function() {
    if (!scheduled) { scheduled = true; setTimeout(scan, 100); }
  }).observe(document.documentElement, {childList:true, subtree:true});
  window.addEventListener("hashchange", scan);
  window.addEventListener("popstate", scan);
  window.addEventListener("package-modern-ready", scan);
  scan();
})();