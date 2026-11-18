/* HU public ad-card framing. Metadata-only; never reparents or replaces app-owned DOM. */
(() => {
  "use strict";
  if (window.HuAdCardPresentation || window.__HU_COPY_LOCATION__) return;
  const script = document.currentScript;
  const base = script?.src ? new URL("../", script.src) : new URL("./", document.baseURI);
  if (!/^(www\.)?szakmester\.hu$/i.test(location.hostname) &&
      base.pathname !== "/szakmester/" && script?.dataset.preview !== "hu") return;
  const logoUrl = new URL("images/category-scenes/szakmester-magyarorszag-logo.webp", base).href;
  const platformLogos = {
    hu: logoUrl, hun: logoUrl, "hu-hu": logoUrl,
    at: "fachmeister-kis-logo.webp", de: "fachmeister-kis-logo.webp",
    ro: "masterbun-kis-logo.webp", pl: "dobrymistrz-kis-logo.webp",
    nl: "werkbijons-kis-logo.webp", it: "mastrolavoro-kis-logo.webp",
    hr: "mojmajstor-kis-logo.webp", si: "mojmajstor-kis-logo.webp",
    rs: "mojmajstor-kis-logo.webp", ba: "mojmajstor-kis-logo.webp",
    me: "mojmajstor-kis-logo.webp", mk: "mojmajstor-kis-logo.webp",
  };
  const stylesheet = new URL("css/ad-card-presentation.css", base);
  const version = script?.src ? new URL(script.src).searchParams.get("v") : "";
  if (version) stylesheet.searchParams.set("v", version);
  const stylesheetUrl = stylesheet.href;
  if (!document.querySelector("script[data-hu-ad-profile-v2]")) {
    const profileScript = document.createElement("script");
    profileScript.src = new URL(`js/ad-profile-layout-v2.js${version ? `?v=${encodeURIComponent(version)}` : ""}`, base).href;
    profileScript.dataset.huAdProfileV2 = "true";
    profileScript.addEventListener("load", () => decoratePublicCards(document), { once: true });
    document.head?.append(profileScript);
    const profileStyle = document.createElement("link");
    profileStyle.rel = "stylesheet";
    profileStyle.href = new URL(`css/ad-profile-layout-v2.css?v=${encodeURIComponent(version || "profile")}-office-hours-20261118`, base).href;
    document.head?.append(profileStyle);
  }
  const countries = {
    hu: ["Magyarország", "Szakmester.hu"], hun: ["Magyarország", "Szakmester.hu"], "hu-hu": ["Magyarország", "Szakmester.hu"],
    at: ["Ausztria", "Fachmeister.eu"], de: ["Németország", "Fachmeister.eu"],
    ro: ["Románia", "Masterbun.ro"], pl: ["Lengyelország", "DobryMistrz.pl"],
    nl: ["Hollandia", "WerkBijOns.eu"], hr: ["Horvátország", "MojMajstor.eu"],
    si: ["Szlovénia", "MojMajstor.eu"], rs: ["Szerbia", "MojMajstor.eu"],
    ba: ["Bosznia-Hercegovina", "MojMajstor.eu"], me: ["Montenegró", "MojMajstor.eu"],
    mk: ["Észak-Macedónia", "MojMajstor.eu"], it: ["Olaszország", "MastroLavoro.it"],
  };
  const namesToCodes = new Map(Object.entries(countries).flatMap(([code, [name]]) => [[name.toLocaleLowerCase("hu-HU"), code]]));
  [
    ["hungary", "hu"], ["deutschland", "de"], ["germany", "de"], ["österreich", "at"], ["austria", "at"],
    ["romania", "ro"], ["românia", "ro"], ["poland", "pl"], ["polska", "pl"], ["netherlands", "nl"],
    ["nederland", "nl"], ["croatia", "hr"], ["hrvatska", "hr"], ["slovenia", "si"], ["slovenija", "si"],
    ["serbia", "rs"], ["srbija", "rs"], ["bosnia and herzegovina", "ba"], ["bosna i hercegovina", "ba"],
    ["montenegro", "me"], ["crna gora", "me"], ["north macedonia", "mk"], ["italy", "it"], ["italia", "it"],
  ].forEach(([name, code]) => namesToCodes.set(name, code));
  const normalizeCountry = (raw) => {
    const value = String(raw ?? "").trim();
    if (!value) return null;
    const key = value.toLocaleLowerCase("hu-HU");
    const code = countries[key] ? key : namesToCodes.get(key);
    return code ? { code, name: countries[code][0], platform: countries[code][1] } : { code: "", name: value, platform: "" };
  };
  const explicitOrigin = (record) => {
    const values = [record?.originCountryCode, record?.origin_country_code,
      record?.originCountryName, record?.origin_country_name,
      record?.originCountry, record?.origin_country, record?.countryOfOrigin];
    const explicit = values.map(normalizeCountry).find(origin => origin?.code)
      || values.map(normalizeCountry).find(Boolean);
    if (explicit) return explicit;
    // Own company ads carry their originating brand domain, not an origin field.
    // This is deliberately restricted to platform-owned ads, never target URLs.
    if (record?.kind === "platform") {
      const sourceDomain = String(record.domain || "").toLowerCase().replace(/^www\./, "");
      const brandOrigin = {
        "szakmester.hu":"hu","masterbun.ro":"ro","dobrymistrz.pl":"pl",
        "werkbijons.eu":"nl","mastrolavoro.it":"it",
      }[sourceDomain];
      if (brandOrigin) return normalizeCountry(brandOrigin);
    }
    return null;
  };
  const safeLogo = (record, origin) => {
    const knownLogo = platformLogos[origin?.code];
    if (knownLogo) return knownLogo === logoUrl ? logoUrl : new URL(`images/ad-origin/${knownLogo}`, base).href;
    const value = record?.originPlatformLogoUrl ?? record?.originLogoUrl ?? "";
    if (!value) return "";
    try {
      const url = new URL(String(value), base);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  const visibleOrigin = (card) => {
    const fromData = normalizeCountry(card.getAttribute("data-ad-origin-country"))
      || normalizeCountry(card.getAttribute("data-origin-country"));
    if (fromData) return fromData;
    const text = card.textContent || "";
    const match = text.match(/Hirdető országa:\s*([^·;\n\r]+)/i);
    if (match) return normalizeCountry(match[1].trim());
    // Native list renderers also invoke their lexical renderCards directly.
    // Own company ads identify their source brand explicitly in the public name.
    if (card.classList?.contains("hu-master-card--logo") &&
        text.includes("Szakmester saját céges hirdetése")) {
      const brand = card.querySelector(".hu-master-card__name")?.textContent.trim().toLowerCase();
      if (brand === "szakmester.hu") return normalizeCountry("HU");
    }
    return null;
  };
  const setIfChanged = (node, name, value) => {
    if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  };
  const safeImage = (value) => {
    if (typeof value !== "string" || !value.trim() || /[\u0000-\u0020\\]/.test(value)) return "";
    try {
      const url = new URL(value, base);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };
  function decorateWorkerIdentity(card, record) {
    if (card.getAttribute("data-ad-react-owned") === "true") return;
    const publicName = record?.publicName ?? record?.displayName ?? record?.advertiserDetails?.publicName ?? "";
    const age = Number.isInteger(record?.age) ? record.age :
      Number.isInteger(record?.advertiserDetails?.age) ? record.advertiserDetails.age : null;
    const ageIsPublic = Number.isInteger(age) && age > 0 && age < 130;
    const currentText = card.textContent || "";
    const hasName = typeof publicName === "string" && publicName.trim() && currentText.includes(publicName.trim());
    const hasAge = ageIsPublic && new RegExp(`\\b${age}\\s*(?:év|éves)\\b`, "i").test(currentText);
    const existingImage = card.querySelector?.("img");
    const imageUrl = safeImage(record?.avatarUrl ?? record?.publicImageUrl ?? record?.imageUrl ?? record?.photoUrl);
    const needsImage = !existingImage && imageUrl;
    if (card.querySelector?.("[data-ad-worker-identity]")) return;
    if (!needsImage && (hasName || !publicName) && (hasAge || !ageIsPublic)) return;
    const identity = document.createElement("div");
    identity.className = "hu-ad-worker-identity";
    identity.dataset.adWorkerIdentity = "true";
    if (needsImage) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = publicName ? `${publicName} profilképe` : "A munkakereső profilképe";
      image.loading = "lazy";
      image.decoding = "async";
      identity.append(image);
    }
    if (!hasName && publicName) {
      const name = document.createElement("span");
      name.textContent = publicName.trim();
      name.dataset.adWorkerName = "true";
      identity.append(name);
    }
    if (!hasAge && ageIsPublic) {
      const actualAge = document.createElement("span");
      actualAge.textContent = `${age} év`;
      actualAge.dataset.adWorkerAge = "true";
      identity.append(actualAge);
    }
    if (identity.childElementCount) card.append(identity);
  }
  function decorate(card, publicRecord = {}, type = "master") {
    if (!card || typeof card.setAttribute !== "function" || !card.style) return card;
    const kind = String(type || "master").toLowerCase();
    const origin = kind === "job" ? null : explicitOrigin(publicRecord) || visibleOrigin(card);
    setIfChanged(card, "data-ad-content-frame", "true");
    setIfChanged(card, "data-ad-type", kind);
    if (origin) {
      setIfChanged(card, "data-ad-presentation-frame", "true");
      setIfChanged(card, "data-ad-origin-country", origin.name);
      setIfChanged(card, "data-ad-origin-platform", origin.platform);
      const logo = safeLogo(publicRecord, origin);
      setIfChanged(card, "data-ad-origin-legend", origin.name);
      setIfChanged(card, "data-ad-origin-label", origin.platform ? `${origin.name} · ${origin.platform}` : origin.name);
      if (logo) {
        card.style.setProperty("--ad-origin-logo", `url("${logo.replace(/["\\\n\r]/g, "")}")`);
        setIfChanged(card, "data-ad-origin-logo", "true");
      } else {
        card.style.removeProperty("--ad-origin-logo");
        setIfChanged(card, "data-ad-origin-logo", "false");
      }
    } else {
      card.removeAttribute("data-ad-presentation-frame");
      card.removeAttribute("data-ad-origin-country");
      card.removeAttribute("data-ad-origin-platform");
      card.removeAttribute("data-ad-origin-legend");
      card.removeAttribute("data-ad-origin-label");
      card.style.removeProperty("--ad-origin-logo");
      card.removeAttribute("data-ad-origin-logo");
    }
    const identity = kind === "worker" ? publicRecord?.publicName ?? publicRecord?.displayName ?? "" :
      publicRecord?.companyName ?? publicRecord?.name ?? publicRecord?.publicName ?? "";
    if (identity) setIfChanged(card, "data-ad-public-identity", String(identity));
    if (kind === "worker" || kind === "job") decorateWorkerIdentity(card, publicRecord);
    if ((kind === "master" || kind === "company") && publicRecord.name && publicRecord.id) {
      window.HuAdvertiserProfile?.decorateCard(card, publicRecord);
    }
    return card;
  }
  window.HuAdCardPresentation = Object.freeze({ decorate });
  if (!document.querySelector('link[data-hu-ad-card-presentation-css]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = stylesheetUrl;
    stylesheet.dataset.huAdCardPresentationCss = "true";
    document.head?.append(stylesheet);
  }

  const recordsById = new Map();
  const api = () => window.HuPublicRepair;
  function decoratePublicCards(root = document) {
    const cards = root.querySelectorAll?.("[data-ad-presentation],.hu-master-card,.sm-master-card,.worker-live__card,.worker-search__card,.worker-promo__card,[data-worker-full-dialog],.worker-search__detail-dialog") || [];
    cards.forEach((card) => {
      const id = card.dataset?.masterId;
      const record = id ? recordsById.get(String(id)) : null;
      const worker = card.matches?.(".worker-live__card,.worker-search__card,.worker-promo__card,[data-worker-full-dialog],.worker-search__detail-dialog");
      const type = card.dataset?.adType || (worker || record?.kind === "worker" ? "worker" : record?.kind === "platform" ? "company" : "master");
      decorate(card, record || {
        originCountryName: card.dataset?.adOriginCountry,
        originCountryCode: card.dataset?.adOriginCountryCode,
      }, type);
    });
    const jobs = root.querySelectorAll?.(".hu-job-board__card,[data-ad-type='job']") || [];
    jobs.forEach((card) => decorate(card, {}, "job"));
  }
  const requestedIds = new Set();
  let metadataPending = false;
  function hydrateCardOrigins() {
    if (metadataPending) return;
    const ids = [...document.querySelectorAll(".hu-master-card[data-master-id]")]
      .map(card => card.dataset.masterId)
      .filter(id => id && !id.startsWith("worker:") && !recordsById.has(id) && !requestedIds.has(id));
    const batch = [...new Set(ids)].slice(0, 20);
    if (!batch.length) return;
    batch.forEach(id => requestedIds.add(id));
    metadataPending = true;
    const endpoint = new URL("php/hu-public-masters.php", base);
    endpoint.searchParams.set("view", "cards");
    endpoint.searchParams.set("ids", JSON.stringify(batch));
    fetch(endpoint, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } })
      .then(response => response.ok ? response.json() : null)
      .then(payload => {
        if (payload?.ok !== true || !Array.isArray(payload.records)) return;
        payload.records.forEach(record => {
          if (batch.includes(String(record.id))) recordsById.set(String(record.id), record);
        });
        decoratePublicCards(document);
      })
      .catch(() => {})
      .finally(() => { metadataPending = false; hydrateCardOrigins(); });
  }
  function attachPublicApi() {
    const current = api();
    if (!current || current.__adCardPresentationWrapped) return;
    if (typeof current.renderCards === "function") {
      const renderCards = current.renderCards;
      current.renderCards = function(rows, container, ...rest) {
        const result = renderCards.call(this, rows, container, ...rest);
        (Array.isArray(rows) ? rows : []).forEach((record) => {
          if (record?.id != null) recordsById.set(String(record.id), record);
        });
        decoratePublicCards(container || document);
        return result;
      };
    }
    if (typeof current.openMaster === "function") {
      const openMaster = current.openMaster;
      current.openMaster = function(record, ...rest) {
        if (record?.id != null) recordsById.set(String(record.id), record);
        const result = openMaster.call(this, record, ...rest);
        const dialog = document.querySelector(".hu-master-dialog");
        if (dialog) decorate(dialog, record, record?.kind === "worker" ? "worker" : record?.kind === "platform" ? "company" : "master");
        return result;
      };
    }
    current.__adCardPresentationWrapped = true;
  }
  function scan() {
    attachPublicApi();
    decoratePublicCards(document);
    hydrateCardOrigins();
    // These explicitly labeled owner demos are generated by this HU platform,
    // not imported advertisements; leave their test labels and content intact.
    document.querySelectorAll(".proba-card[data-proba-kind='master'],.proba-card[data-proba-kind='worker']").forEach(node => {
      decorate(node, { kind: "platform", domain: "szakmester.hu" }, node.dataset.probaKind);
    });
    document.querySelectorAll(".listing-document > article").forEach((node) => {
      const type = node.dataset.adType || new URL(location.href).searchParams.get("type");
      if (["master","worker","job"].includes(type)) decorate(node, {
        originCountryName: node.dataset.adOriginCountry,
      }, type);
    });
    const detail = document.querySelector(".hu-job-board__dialog [data-hj-detail-content]");
    if (detail?.childElementCount) decorate(detail, {}, "job");
    const profileDetail = document.querySelector(".hu-master-dialog");
    if (profileDetail && !profileDetail.hasAttribute("data-ad-presentation-frame")) {
      const id = profileDetail.dataset?.masterId;
      const record = id ? recordsById.get(String(id)) : null;
      if (record) decorate(profileDetail, record, record.kind === "worker" ? "worker" : record.kind === "platform" ? "company" : "master");
    }
    document.querySelectorAll(".worker-live__card,.worker-search__card,.worker-promo__card,[data-worker-full-dialog],.worker-search__detail-dialog").forEach((node) => {
      const origin = visibleOrigin(node);
      decorate(node, origin ? { originCountryName: origin.name } : {}, "worker");
    });
  }
  scan();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan, { once: true });
  const observer = new MutationObserver((records) => {
    for (const mutation of records) {
      mutation.addedNodes?.forEach((node) => {
        if (node.nodeType === 1) decoratePublicCards(node);
      });
    }
    scan();
  });
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", scan, { once: true });
})();
