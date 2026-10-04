(function () {
  "use strict";
  var sequence = 0, scheduled = false;
  var groups = new WeakMap(), liveGroups = new Set(), activeModal = null;
  var labels = {
    hu: ["Csomag részletei", "Részletek bezárása", "A részletes csomagleírás előkészítés alatt áll. Az alábbiak a jelenleg feltüntetett információk."],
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
  function text() {
    var lang = document.documentElement.lang.toLowerCase();
    if (/^sr.*(?:cyrl|cyr)/.test(lang) || lang === "sr") return labels["sr-cyr"];
    if (/^mk.*latn/.test(lang)) return labels["mk-latn"];
    return labels[lang.split("-")[0]] || labels.hu;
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
      item.button.textContent = text()[0];
    });
    if (restoreFocus && old && old.button.isConnected) old.button.focus();
  }
  function copyInformation(card, body) {
    Array.from(card.querySelectorAll("p, ul")).filter(function(source) {
      return !source.closest("[data-package-panel], [data-package-toggle], form") &&
        !(source.tagName === "P" && source.closest("ul"));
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
    var title = item.card.querySelector("h3, h4");
    group.heading.textContent = title ? title.textContent.trim() : text()[0];
    group.note.textContent = text()[2];
    group.closeButton.textContent = text()[1];
    group.body.replaceChildren();
    copyInformation(item.card, group.body);
    // A true on-page popup: native top layer, dark backdrop and no layout shift.
    group.panel.hidden = false;
    activeModal = group;
    document.documentElement.setAttribute("data-package-modal-open", "");
    if (typeof group.panel.showModal === "function") group.panel.showModal();
    else group.panel.setAttribute("open", "");
    item.button.setAttribute("aria-expanded", "true");
    item.button.textContent = text()[1];
    group.heading.focus({preventScroll:true});
  }
  function groupFor(root) {
    var existing = groups.get(root);
    if (existing) return existing;
    var id = "package-details-" + (++sequence);
    var panel = node("dialog", "package-details-panel");
    panel.dataset.packagePanel = "";
    panel.id = id;
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", id + "-heading");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-describedby", id + "-note");
    var heading = node("h3", "package-details-panel__heading");
    heading.id = id + "-heading";
    heading.tabIndex = -1;
    var closeButton = node("button", "package-details-panel__close", text()[1]);
    closeButton.type = "button";
    var bar = node("div", "package-details-panel__bar");
    bar.append(heading, closeButton);
    var note = node("p", "package-details-panel__note", text()[2]);
    note.id = id + "-note";
    var body = node("div", "package-details-panel__body");
    panel.append(bar, note, body);
    var group = {root:root, panel:panel, heading:heading, closeButton:closeButton, note:note, body:body, active:null, items:[]};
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
    var cards = Array.from(root.querySelectorAll("article, .grid > div, section[aria-labelledby='lucky-heading']"))
      .filter(function(card) {
        return card.querySelector("h3, h4") && !card.closest("[data-package-panel]") &&
          !card.querySelector("form") && !card.parentElement.closest("[data-package-card]");
      });
    if (!cards.length) return;
    var group = groupFor(root);
    group.items = group.items.filter(function(item) { return item.card.isConnected; });
    if (group.active && !group.active.card.isConnected) close(group, false);
    cards.forEach(function(card) {
      if (card.hasAttribute("data-package-card")) return;
      card.dataset.packageCard = "";
      var button = node("button", "package-details-toggle", text()[0]);
      button.type = "button";
      button.dataset.packageToggle = "";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", group.panel.id);
      var title = card.querySelector("h3, h4");
      button.setAttribute("aria-label", text()[0] + ": " + title.textContent.trim());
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
  scan();
})();