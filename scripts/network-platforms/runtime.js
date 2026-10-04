(function () {
  "use strict";
  if (window.NetworkPartnerFlagsActive) return;
  window.NetworkPartnerFlagsActive = true;
  var flags = window.NetworkPartnerFlags;
  var sites = [
    { code: "ro", domain: "masterbun.ro", href: "https://www.masterbun.ro/" },
    { code: "pl", domain: "dobrymistrz.pl", href: "https://dobrymistrz.pl/" },
    { code: "it", domain: "mastrolavoro.it", href: "https://mastrolavoro.it/" }
  ];
  var labels = {
    nl: ["Roemenië", "Polen", "Italië", "Binnenkort"],
    hu: ["Románia", "Lengyelország", "Olaszország", "Indulás előtt"],
    de: ["Rumänien", "Polen", "Italien", "Demnächst"],
    sl: ["Romunija", "Poljska", "Italija", "Kmalu"],
    hr: ["Rumunjska", "Poljska", "Italija", "Uskoro"],
    bs: ["Rumunija", "Poljska", "Italija", "Uskoro"],
    cnr: ["Rumunija", "Poljska", "Italija", "Uskoro"],
    sr: ["Rumunija", "Poljska", "Italija", "Uskoro"],
    "sr-cyr": ["Румунија", "Пољска", "Италија", "Ускоро"],
    mk: ["Романија", "Полска", "Италија", "Наскоро"],
    ro: ["România", "Polonia", "Italia", "În curând"],
    pl: ["Rumunia", "Polska", "Włochy", "Wkrótce"],
    it: ["Romania", "Polonia", "Italia", "Prossimamente"]
  };
  function text() {
    var lang = document.documentElement.lang.toLowerCase();
    var cyr = lang.includes("cyrl") || new URLSearchParams(location.search + "&" + (location.hash.split("?")[1] || "")).get("script") === "cyr";
    return labels[lang.startsWith("sr") && cyr ? "sr-cyr" : lang.split("-")[0]] || labels.hr;
  }
  function image(code, width, height) {
    var img = document.createElement("img");
    img.src = flags[code]; img.alt = ""; img.width = width; img.height = height;
    img.loading = "eager"; img.dataset.partnerFlag = code;
    img.style.objectFit = "cover"; img.style.border = "1px solid #cbd5e1"; img.style.borderRadius = "2px";
    return img;
  }
  function domainOf(href) {
    try { return new URL(href, location.href).hostname.replace(/^www\./, ""); } catch (_) { return ""; }
  }
  function updateGrid(grid, kind) {
    var words = text();
    sites.forEach(function (site, index) {
      if (Array.from(grid.querySelectorAll("a[href]")).some(function (a) { return domainOf(a.href) === site.domain; })) return;
      var sample = grid.querySelector("a[href]");
      if (!sample) return;
      var card = document.createElement("a");
      card.href = site.href; card.target = "_blank"; card.rel = "noopener noreferrer";
      card.className = sample.className; card.dataset.networkPartner = site.code;
      card.setAttribute("aria-label", words[index] + ": " + site.domain);
      var flagWrap = document.createElement("span"), country = document.createElement("strong"), name = document.createElement("small");
      flagWrap.setAttribute("aria-hidden", "true");
      if (kind === "nl") flagWrap.className = "international-sisters__flags";
      else if (kind === "hu") flagWrap.className = "flex h-6 items-center justify-center gap-1";
      var img = image(site.code, kind === "de" ? 180 : 32, kind === "de" ? 110 : 22);
      if (kind === "balkan") img.className = "country-sister-platforms__flag";
      flagWrap.appendChild(img);
      country.textContent = words[index]; name.textContent = site.domain + " ↗";
      if (kind === "hu") {
        country.className = "text-center text-[10px] leading-tight text-slate-500";
        name.className = "text-center text-[11px] font-black leading-tight text-[#0f1f4a]";
        card.append(flagWrap, name, country);
      } else if (kind === "balkan") {
        country.textContent = site.domain; name.textContent = "↗";
        card.append(img, country, name);
      } else {
        if (kind === "de") { country.style.color = "#fff"; name.style.color = "#fb923c"; name.style.fontSize = "18px"; }
        card.append(flagWrap, country, name);
      }
      grid.appendChild(card);
    });
    grid.querySelectorAll("img").forEach(function (img) {
      var match = (img.getAttribute("src") || "").match(/\/flags\/([a-z]+)\.svg(?:[?#]|$)/);
      var code = img.dataset.partnerFlag || (match && match[1]);
      if (code && flags[code] && img.getAttribute("src") !== flags[code]) {
        img.dataset.partnerFlag = code; img.src = flags[code]; img.loading = "eager";
      }
    });
  }
  var scheduled = false;
  function scan() {
    scheduled = false;
    document.querySelectorAll('img[src*="/flags/"]').forEach(function (img) {
      var match = (img.getAttribute("src") || "").match(/\/flags\/([a-z]+)\.svg(?:[?#]|$)/);
      if (match && flags[match[1]]) {
        img.dataset.partnerFlag = match[1]; img.src = flags[match[1]]; img.loading = "eager";
      }
    });
    document.querySelectorAll(".international-sisters__grid").forEach(function (grid) { updateGrid(grid, "nl"); });
    document.querySelectorAll('section[aria-labelledby="sister-platforms-heading"] .grid').forEach(function (grid) { updateGrid(grid, "hu"); });
    document.querySelectorAll(".country-sister-platforms__grid").forEach(function (grid) { updateGrid(grid, "balkan"); });
    if (document.documentElement.lang.startsWith("de"))
      document.querySelectorAll("footer .flex.flex-wrap.justify-center").forEach(function (grid) {
        if (grid.querySelector('a[href*="szakmester.hu"]')) updateGrid(grid, "de");
      });
    // Presentation only: never change expansion voting, submissions or owner data.
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(scan); } }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("hashchange", schedule); window.addEventListener("popstate", schedule);
  schedule();
})();