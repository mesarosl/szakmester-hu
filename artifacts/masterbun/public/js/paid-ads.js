(function () {
  "use strict";
  var ownScript = document.currentScript;
  var base = ownScript ? new URL("../", ownScript.src).pathname : "/";
  var copy = {
    hu: {
      title:"Reklám felület", empty:"Szabad hirdetési hely", soon:"Hamarosan indul az Önök várva várt weboldala.",
      destinations:["Helyi szakemberek Hollandiában","Szakmai közösség, amely összeköti a mestereket és az ügyfeleket","Szlovénia és Horvátország","Bosznia-Hercegovina és Szerbia","Montenegró és Észak-Macedónia","Szakmai közösség a régióban","Románia"],
      community:"Hely a megbízható szakembereknek és az őket keresőknek."
    },
    de: {
      title:"Werbefläche", empty:"Freier Werbeplatz", soon:"Bald startet Ihre lang ersehnte Website.",
      destinations:["Handwerker in den Niederlanden","Eine Fachgemeinschaft, die Handwerker und Kunden verbindet","Slowenien und Kroatien","Bosnien und Herzegowina und Serbien","Montenegro und Nordmazedonien","Eine Fachgemeinschaft in der Region","Rumänien"],
      community:"Ein Ort für qualifizierte Fachkräfte und die Menschen, die sie suchen."
    },
    nl: {
      title:"Advertentieruimte", empty:"Beschikbare advertentieruimte", soon:"Binnenkort gaat uw langverwachte website van start.",
      destinations:["Vakmensen in Nederland","Een vakgemeenschap die vakmensen en klanten verbindt","Slovenië en Kroatië","Bosnië en Herzegovina en Servië","Montenegro en Noord-Macedonië","Een vakgemeenschap in de regio","Roemenië"],
      community:"Een plek voor vakmensen en de mensen die hen zoeken."
    },
    ro: {
      title:"Spațiu publicitar", empty:"Spațiu publicitar disponibil", soon:"În curând se lansează mult așteptatul dumneavoastră site.",
      destinations:["Meseriași din Țările de Jos","O comunitate profesională care conectează meseriașii și clienții","Slovenia și Croația","Bosnia și Herțegovina și Serbia","Muntenegru și Macedonia de Nord","O comunitate profesională din regiune","România"],
      community:"Un loc pentru profesioniști și oamenii care îi caută."
    },
    pl: {
      title:"Powierzchnia reklamowa", empty:"Wolne miejsce reklamowe", soon:"Już wkrótce ruszy długo wyczekiwana przez Państwa strona internetowa.",
      destinations:["Fachowcy w Holandii","Społeczność branżowa łącząca fachowców z klientami","Słowenia i Chorwacja","Bośnia i Hercegowina oraz Serbia","Czarnogóra i Macedonia Północna","Społeczność branżowa w regionie","Rumunia"],
      community:"Miejsce dla fachowców i osób, które ich szukają."
    },
    it: {
      title:"Spazio pubblicitario", empty:"Spazio pubblicitario disponibile", soon:"Presto sarà online il sito web che aspettavate con tanta attesa.",
      destinations:["Professionisti nei Paesi Bassi","Una comunità professionale che mette in contatto professionisti e clienti","Slovenia e Croazia","Bosnia-Erzegovina e Serbia","Montenegro e Macedonia del Nord","Una comunità professionale nella regione","Romania"],
      community:"Uno spazio per professionisti e per chi li cerca."
    },
    sl: {
      title:"Oglaševalski prostor", empty:"Prosto oglasno mesto", soon:"Kmalu bo zaživela vaša težko pričakovana spletna stran.",
      destinations:["Mojstri na Nizozemskem","Strokovna skupnost, ki povezuje mojstre in stranke","Slovenija in Hrvaška","Bosna in Hercegovina ter Srbija","Črna gora in Severna Makedonija","Strokovna skupnost v regiji","Romunija"],
      community:"Prostor za strokovnjake in ljudi, ki jih iščejo."
    },
    hr: {
      title:"Reklamni prostor", empty:"Slobodno oglasno mjesto", soon:"Uskoro počinje s radom vaša dugo očekivana web-stranica.",
      destinations:["Majstori u Nizozemskoj","Stručna zajednica koja povezuje majstore i klijente","Slovenija i Hrvatska","Bosna i Hercegovina i Srbija","Crna Gora i Sjeverna Makedonija","Stručna zajednica u regiji","Rumunjska"],
      community:"Mjesto za stručnjake i ljude koji ih traže."
    },
    bs: {
      title:"Reklamni prostor", empty:"Slobodno oglasno mjesto", soon:"Uskoro počinje s radom vaša dugo očekivana web-stranica.",
      destinations:["Majstori u Nizozemskoj","Stručna zajednica koja povezuje majstore i klijente","Slovenija i Hrvatska","Bosna i Hercegovina i Srbija","Crna Gora i Sjeverna Makedonija","Stručna zajednica u regiji","Rumunija"],
      community:"Mjesto za stručnjake i ljude koji ih traže."
    },
    sr: {
      title:"Рекламни простор", empty:"Слободно огласно место", soon:"Ускоро почиње са радом ваш дуго очекивани веб-сајт.",
      destinations:["Мајстори у Холандији","Стручна заједница која повезује мајсторе и клијенте","Словенија и Хрватска","Босна и Херцеговина и Србија","Црна Гора и Северна Македонија","Стручна заједница у региону","Румунија"],
      community:"Место за стручњаке и људе који их траже."
    },
    "sr-latn": {
      title:"Reklamni prostor", empty:"Slobodno oglasno mesto", soon:"Uskoro počinje sa radom vaš dugo očekivani veb-sajt.",
      destinations:["Majstori u Holandiji","Stručna zajednica koja povezuje majstore i klijente","Slovenija i Hrvatska","Bosna i Hercegovina i Srbija","Crna Gora i Severna Makedonija","Stručna zajednica u regionu","Rumunija"],
      community:"Mesto za stručnjake i ljude koji ih traže."
    },
    mk: {
      title:"Рекламен простор", empty:"Слободен огласен простор", soon:"Наскоро започнува со работа вашата долгоочекувана веб-страница.",
      destinations:["Мајстори во Холандија","Стручна заедница што ги поврзува мајсторите и клиентите","Словенија и Хрватска","Босна и Херцеговина и Србија","Црна Гора и Северна Македонија","Стручна заедница во регионот","Романија"],
      community:"Место за стручњаци и луѓето што ги бараат."
    },
    "mk-latn": {
      title:"Reklamen prostor", empty:"Sloboden oglasen prostor", soon:"Naskoro započnuva so rabota vašata dolgoočekuvana veb-stranica.",
      destinations:["Majstori vo Holandija","Stručna zaednica što gi povrzuva majstorite i klientite","Slovenija i Hrvatska","Bosna i Hercegovina i Srbija","Crna Gora i Severna Makedonija","Stručna zaednica vo regionot","Romanija"],
      community:"Mesto za stručnjaci i luǵeto što gi baraat."
    }
  };
  function language() {
    var lang = String(document.documentElement.lang || "hu").toLowerCase();
    if (/^sr.*latn/.test(lang)) return "sr-latn";
    if (/^mk.*latn/.test(lang)) return "mk-latn";
    return lang.split("-")[0];
  }
  function labels() { return copy[language()] || copy.hu; }
  function element(tag, className, text) {
    var node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function loadStyles() {
    if (!ownScript || !ownScript.src || document.getElementById("network-paid-ads-motion")) return;
    var link = document.createElement("link");
    link.id = "network-paid-ads-motion";
    link.rel = "stylesheet";
    link.href = new URL("../css/paid-ads-motion.css?v=3", ownScript.src).href;
    document.head.appendChild(link);
  }
  function logoFor(index) {
    var logo = element("span", "paid-advertisements__wordmark paid-advertisements__wordmark--" + (index + 1));
    logo.setAttribute("aria-hidden", "true");
    if (index === 0) {
      logo.appendChild(element("span", "paid-advertisements__werk", "WERK"));
      logo.appendChild(element("span", "paid-advertisements__bijons", "BIJONS"));
      logo.appendChild(element("small", "paid-advertisements__domain", ".EU"));
    } else if (index === 1) {
      logo.appendChild(element("span", "paid-advertisements__moj", "MOJ"));
      logo.appendChild(element("span", "paid-advertisements__majstor", "MAJSTOR"));
      logo.appendChild(element("small", "paid-advertisements__domain", ".EU"));
    } else {
      logo.appendChild(element("span", "paid-advertisements__master", "MASTER"));
      logo.appendChild(element("span", "paid-advertisements__bun", "BUN"));
      logo.appendChild(element("small", "paid-advertisements__domain", ".RO"));
    }
    return logo;
  }
  function makeFrames(index) {
    var current = labels();
    var cardFrames = element("span", "paid-advertisements__frames");
    var text = index === 0 ? [current.destinations[0], current.community, current.soon] :
      index === 1 ? [current.destinations[2], current.destinations[3], current.destinations[4], current.soon] :
      [current.destinations[6], current.community, current.soon];
    text.forEach(function(line, frameIndex) {
      var frame = element("span", "paid-advertisements__frame", line);
      frame.dataset.frameIndex = String(frameIndex);
      cardFrames.appendChild(frame);
    });
    return cardFrames;
  }
  function promo(index) {
    var names = ["WerkBijOns.eu", "MojMajstor.eu", "MasterBun.ro"];
    var urls = ["https://www.werkbijons.eu", "https://www.mojmajstor.eu", "https://www.masterbun.ro"];
    var images = ["werk-carpenter.jpg", "moj-painter.jpg", "master-electrician.jpg"];
    var card = element("a", "paid-advertisements__launch paid-advertisements__launch--" + (index + 1));
    card.href = urls[index];
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.setAttribute("aria-label", names[index]);
    card.dataset.launchPromo = String(index);
    var photo = element("img", "paid-advertisements__photo");
    photo.src = base + "images/paid-launch/" + images[index];
    photo.alt = "";
    photo.loading = "lazy";
    photo.decoding = "async";
    card.appendChild(photo);
    card.appendChild(element("span", "paid-advertisements__scrim"));
    card.appendChild(logoFor(index));
    card.appendChild(makeFrames(index));
    card.appendChild(element("span", "paid-advertisements__launch-mark", "↗"));
    return card;
  }
  function isLegacyDefault(record) {
    if (!record || record.slot !== "bottom") return false;
    var name = String(record.name || record.advertiser || record.brand || "");
    if (!/^(szakmester|fachmeister|werkbijons|mojmajstor|masterbun|dobrymistrz|mastrolavoro)(?:[.\s_-]|$)/i.test(name.trim())) return false;
    var text = [record.title, record.body, record.description, record.content]
      .filter(Boolean).join(" ").toLowerCase();
    return /kapcsol|kérdése|kontakt|contact|vragen|întreb|domand|pitan|vpraš|пита|праша|catalog|kategor|categorie|категор|informativ|informati[eó]|informatie|informacje|informazioni|informații|каталог|контакт|інформац|информац/.test(text);
  }
  function build(records, render) {
    records = Array.isArray(records) ? records : [];
    var shell = element("aside", "managed-banner-slot paid-advertisements");
    shell.dataset.slotNumber = "3";
    shell.dataset.paidAdvertisements = "";
    var title = element("h2", "paid-advertisements__title", labels().title);
    shell.setAttribute("aria-label", labels().title);
    shell.appendChild(title);
    var grid = element("div", "paid-advertisements__grid");
    for (var i = 0; i < 3; i++) {
      var card = element("div", "paid-advertisements__card");
      card.dataset.paidAdvertiser = String(i + 1);
      var record = records[i];
      if (isLegacyDefault(record)) record = null;
      if (record && render) {
        var banner = render(record, 3);
        banner.removeAttribute("data-banner-studio-live");
        banner.removeAttribute("data-slot-number");
        card.appendChild(banner);
      } else {
        card.classList.add("paid-advertisements__card--empty", "paid-advertisements__card--launch");
        card.appendChild(promo(i));
      }
      grid.appendChild(card);
    }
    shell.appendChild(grid);
    return shell;
  }
  function updateLanguage() {
    var current = labels();
    document.querySelectorAll("[data-paid-advertisements]").forEach(function(shell) {
      var heading = shell.querySelector(".paid-advertisements__title");
      if (heading) heading.textContent = current.title;
      shell.setAttribute("aria-label", current.title);
      shell.querySelectorAll("[data-launch-promo]").forEach(function(card) {
        var index = Number(card.dataset.launchPromo);
        var frames = index === 0 ? [current.destinations[0], current.community, current.soon] :
          index === 1 ? [current.destinations[2], current.destinations[3], current.destinations[4], current.soon] :
          [current.destinations[6], current.community, current.soon];
        card.querySelectorAll(".paid-advertisements__frame").forEach(function(frame) {
          frame.textContent = frames[Number(frame.dataset.frameIndex)] || "";
        });
      });
    });
  }
  loadStyles();
  window.NetworkPaidAds = {build:build};
  window.dispatchEvent(new Event("paid-ads-ready"));
  var scheduled = false;
  function scan() {
    scheduled = false;
    if (/\/admin(?:\/|$)/.test(location.pathname)) return;
    document.querySelectorAll(".country-ad-slot--footer:not([data-paid-advertisements])").forEach(function(slot) {
      var shell = build([], null);
      slot.replaceChildren.apply(slot, Array.from(shell.childNodes));
      slot.classList.add("paid-advertisements");
      slot.dataset.paidAdvertisements = "";
      slot.setAttribute("aria-label", labels().title);
    });
    var route = (location.hash || "").startsWith("#/") ? location.hash.slice(1).split(/[?#]/)[0] : location.pathname;
    if (base !== "/" && (route === base.slice(0,-1) || route.startsWith(base))) route = route.slice(base.length) || "/";
    var pricing = route === "/" ? document.querySelector("section[aria-label='Szakmester csomagok']") : null;
    if (pricing && !document.querySelector("[data-paid-advertisements], [data-banner-studio-live][data-slot-number='3']")) {
      var empty = build([], null);
      empty.dataset.bannerStudioLive = "true";
      pricing.insertAdjacentElement("afterend", empty);
    }
  }
  new MutationObserver(function(mutations) {
    var langChanged = mutations.some(function(mutation) {
      return mutation.type === "attributes" && mutation.attributeName === "lang";
    });
    if (langChanged) updateLanguage();
    if (!scheduled) { scheduled = true; setTimeout(scan, 100); }
  }).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:["lang"]});
  scan();
})();