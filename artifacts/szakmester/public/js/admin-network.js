(function () {
  "use strict";
  var script = document.currentScript;
  var country = script && script.dataset.country || "hu";
  var language = {hu:"hu",de:"de",at:"de",si:"sl",hr:"hr",ba:"bs",me:"sr-Latn-ME",rs:"sr-Latn",mk:"mk-Latn",nl:"nl",ro:"ro",pl:"pl",it:"it"}[country];
  if (country === "rs") {
    try {
      var choice = new URLSearchParams(location.search).get("script");
      if (choice === "cyr" || (choice !== "lat" && localStorage.getItem("mojmajstor:serbian-script") === "cyr")) language = "sr-Cyrl";
    } catch (_) {}
  }
  if (!language) { console.error("Admin language is not configured for this country."); return; }
  var labels, scheduled = false;
  var interfaceParents = "label,button,th,.form-text,.form-label,.badge,.nav-sep,.sidebar nav a,.sidebar .brand,a[href*='/admin/'],.role-pills,h1,h2,h3,h4,h5,h6,.alert,.card-header,.text-muted,.small,summary,.login-box,.login-card,body>.card";
  var protectedParents = "input,textarea,option,script,style,pre,code,td,[contenteditable],[data-admin-user-content],.sza-editor,.szak,.mester";
  function translated(value) {
    var key = value.replace(/\s+/g, " ").trim();
    if (!Object.prototype.hasOwnProperty.call(labels, key)) {
      var flagged = key.match(/^(\p{Regional_Indicator}{2}\s*)(.*)$/u);
      if (flagged && Object.prototype.hasOwnProperty.call(labels, flagged[2])) return flagged[1] + labels[flagged[2]];
      return value;
    }
    var leading = value.match(/^\s*/)[0], trailing = value.match(/\s*$/)[0];
    return leading + labels[key] + trailing;
  }
  function translate() {
    scheduled = false;
    if (!labels) return;
    document.documentElement.lang = language;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest(protectedParents) || !parent.closest(interfaceParents)) continue;
      if (parent.closest(".sidebar-footer") && !parent.closest("button")) continue;
      var value = translated(node.nodeValue);
      if (value !== node.nodeValue) node.nodeValue = value;
    }
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (element) {
      if (element.closest("[data-admin-user-content],.sza-editor")) return;
      ["placeholder","aria-label","title"].forEach(function (attribute) {
        if (!element.hasAttribute(attribute)) return;
        var before = element.getAttribute(attribute), after = translated(before);
        if (before !== after) element.setAttribute(attribute, after);
      });
    });
  }
  function enhanceNavigation() {
    var sidebar = document.querySelector(".sidebar"), nav = sidebar && sidebar.querySelector("nav");
    if (!nav || nav.closest(".network-admin-menu")) return;
    var ordered = ["dashboard","analytics","categories","subcategories","category-seo","master-ads","masters","workers","jobs","pending","articles","banners","news","pricing","mods","content","info-strip","settings"];
    var links = Array.from(nav.children);
    var groups = {"Kategóriák":1.5,"Szakember hirdetések":4.5,"Tartalom":5.5,"Adminisztráció":12.5,"Oldal":100};
    function rank(element) {
      var match = (element.getAttribute("href") || "").match(/[?&]tab=([a-z-]+)/);
      if (match) { var index = ordered.indexOf(match[1]); return index < 0 ? 90 : index; }
      var text = element.textContent.trim();
      return Object.prototype.hasOwnProperty.call(groups, text) ? groups[text] : 99;
    }
    links.sort(function (a,b) { return rank(a)-rank(b); }).forEach(function (element) { nav.appendChild(element); });
    var details = document.createElement("details");
    details.className = "network-admin-menu";
    details.open = !window.matchMedia("(max-width: 860px)").matches;
    var summary = document.createElement("summary");
    summary.textContent = "Admin menü";
    details.appendChild(summary);
    nav.parentNode.insertBefore(details, nav);
    details.appendChild(nav);
    var media = window.matchMedia("(max-width: 860px)");
    media.addEventListener("change", function (event) { details.open = !event.matches; });
  }
  var url = new URL("./admin-i18n/" + language + ".json", script.src);
  fetch(url, {cache:"no-cache"}).then(function (response) {
    if (!response.ok) throw Error("Admin translation HTTP " + response.status);
    return response.json();
  }).then(function (data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) throw Error("Invalid admin language dictionary");
    labels = data;
    enhanceNavigation();
    translate();
    new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      setTimeout(translate, 60);
    }).observe(document.body, {childList:true,subtree:true});
  }).catch(function (error) { console.error("Admin localization unavailable:", error.message); });
})();