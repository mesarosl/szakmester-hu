(() => {
  "use strict";
  // Private policy for this component's escaped templates, not a global/default policy.
  const markupPolicy=(()=>{try{return window.trustedTypes?.createPolicy("szakmester-master-onboarding",{createHTML:value=>value});}catch{return null;}})();
  const trustedMarkup=value=>markupPolicy?markupPolicy.createHTML(value):value;

  const scriptHasUrl = Boolean(document.currentScript && document.currentScript.src);
  const scriptUrl = scriptHasUrl ? document.currentScript.src : window.location.href;
  const COUNTRIES = [
    ["HU", "Magyarország", "magyar"], ["AT", "Ausztria", "német"], ["DE", "Németország", "német"],
    ["SI", "Szlovénia", "szlovén"], ["HR", "Horvátország", "horvát"], ["RS", "Szerbia", "szerb"],
    ["BA", "Bosznia-Hercegovina", "bosnyák"], ["ME", "Montenegró", "montenegrói"],
    ["MK", "Észak-Macedónia", "macedón"], ["NL", "Hollandia", "holland"], ["RO", "Románia", "román"],
    ["PL", "Lengyelország", "lengyel"], ["IT", "Olaszország", "olasz"],
  ].map(([code, name, language]) => ({ code, name, language }));
  const HU_REGIONS = [
    "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
    "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
    "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
    "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
  ];
  const PLANS = {
    minimalista: { name: "Minimalista", categories: 3, countries: 0, description: "Magyar megjelenés, legfeljebb 3 szakmakategória, valamennyi hozzájuk tartozó alkategória." },
    profi: { name: "Profi", categories: 6, countries: 3, description: "Magyarország és legfeljebb 3 további ország, legfeljebb 6 szakmakategória." },
    maximalista: { name: "Maximalista", categories: 12, countries: 12, description: "Magyarország és minden elérhető ország, legfeljebb 12 szakmakategória." },
  };
  const FLOW = ["Azonosítás", "Privát vállalkozási adatok", "Hirdetési adatok", "Képek", "Csomag", "Áttekintés"];
  const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const ADVERTISER_LANGUAGES = ["hu","de","ro","pl","nl","hr","sr","sl","bs","cnr","mk","it","en","tr","fr","es","pt","bg","el","da","uk","ru","ar"];
  const ADVERTISER_LEVELS = ["","none","A1","A2","B1","B2","C1","C2"];
  const ADVERTISER_COUNTRIES = ["HU","AT","DE","SI","HR","RS","BA","ME","MK","NL","RO","PL","IT"];
  const emptyAdvertiserDetails = () => ({ version: 1, languages: [], contacts: [] });
  function normalizeAdvertiserDetails(value) {
    const source = value && typeof value === "object" ? value : {};
    return {
      version: 1,
      languages: Array.isArray(source.languages) ? source.languages
        .filter((item, index, all) => item && ADVERTISER_LANGUAGES.includes(item.code) &&
          all.findIndex((other) => other && other.code === item.code) === index)
        .map((item) => ({
          code: item.code,
          spoken: ADVERTISER_LEVELS.includes(item.spoken) ? item.spoken : "",
          written: ADVERTISER_LEVELS.includes(item.written) ? item.written : "",
          listening: ADVERTISER_LEVELS.includes(item.listening) ? item.listening : "",
          reading: ADVERTISER_LEVELS.includes(item.reading) ? item.reading : "",
          motherTongue: item.motherTongue === true,
        })) : [],
      contacts: Array.isArray(source.contacts) ? source.contacts
        .filter((item, index, all) => item && ADVERTISER_COUNTRIES.includes(item.country) &&
          all.findIndex((other) => other && other.country === item.country) === index)
        .map((item) => ({
          country: item.country,
          email: typeof item.email === "string" ? item.email : "",
          phone: typeof item.phone === "string" ? item.phone : "",
          whatsapp: typeof item.whatsapp === "string" ? item.whatsapp : "",
          viber: typeof item.viber === "string" ? item.viber : "",
          consent: item.consent === true,
        })) : [],
    };
  }
  let advertiserDetailsScriptPromise;
  const blankListing = (country = "HU") => ({
    country, displayName: "", street: "", houseNumber: "", district: "", zip: "", city: "", address: "",
    phones: [""], whatsapp: "", viber: "", website: "", socials: { facebook: "", instagram: "", tiktok: "", youtube: "" },
    workingHours: "", messageEmail: "", messenger: "", googleConsent: false, googlePlaceUrl: "", publicAddress: "", shortBio: "", longBio: "", categorySlugs: [], subcategories: [],
    regionMode: "all", regions: [], province: "", mediaIds: [],
    businessRelationship: "domestic", foreignCompany: { companyName: "", taxNumber: "", address: "", phone: "" },
  });
  const blankDraft = () => ({
    version: 1,
    business: {
      companyName: "", address: "", zip: "", city: "", taxNumber: "", registeredAddress: "",
      officialPhone: "", billingAddress: "", billingEmail: "", phones: [""], whatsapp: "", viber: "",
    },
    plan: "minimalista",
    advertiserDetails: emptyAdvertiserDetails(),
    terms: { accepted: false, version: "2026-10-12" },
    listings: [blankListing("HU")],
    video: { facebook: false, tiktok: false, instagram: false, youtube: false, mediaConsent: false, commentConsent: false, musicStyle: "modern_pop", comments: "" },
  });
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const attr = escapeHtml;
  const asText = (value) => typeof value === "string" ? value : "";
  const normalizeMedia = (items) => items.filter((item) =>
    item && (typeof item.id === "string" || typeof item.id === "number") &&
    ["logo", "photo"].includes(item.kind) && typeof item.url === "string")
    .map((item) => ({ ...item, id: String(item.id) }));
  const countryByCode = (code) => COUNTRIES.find((country) => country.code === code) || COUNTRIES[0];
  const listingFor = (draft, code) => draft.listings.find((item) => item.country === code);
  const selectedListingCount = (draft) => Math.max(0, draft.listings.length - 1);
  const unique = (items) => [...new Set(items)];

  class SzakmesterRegistrationForm extends HTMLElement {
    constructor() {
      super();
      this.state = {
        ready: false, csrfToken: "", account: null, email: "", token: "", resetToken: "", emailSent: false,
        authMode: "register",
        step: 0, preview: false, busy: false, error: "", statusError: "", statusMessage: "", videoWarning: "",
        draft: blankDraft(), activeCountry: "HU", categories: [], categoriesState: "loading",
        subcategories: {}, media: [], localMedia: [], pendingPlan: "", showPlanConflict: false,
        publicationPaused: false, application: null, campaign: null, fieldErrors: [],
      };
      this.advertiserDetailsEditor = null;
      this.advertiserDetailsPanel = null;
      this.advertiserDetailsHost = null;
      this.advertiserDetailsFailed = false;
      this.handleClick = this.handleClick.bind(this);
      this.handleInput = this.handleInput.bind(this);
      this.handleChange = this.handleChange.bind(this);
      this.handleSubmit = this.handleSubmit.bind(this);
      this.handleAccountChange = this.handleAccountChange.bind(this);
      this.ignoreOwnAccountChange = false;
      this.authEpoch = 0;
    }

    connectedCallback() {
      this.ensureStyles();
      this.ensureAdvertiserDetailsPanel();
      this.addEventListener("click", this.handleClick);
      this.addEventListener("input", this.handleInput);
      this.addEventListener("change", this.handleChange);
      this.addEventListener("submit", this.handleSubmit);
      window.addEventListener("szakmester-account-change", this.handleAccountChange);
      window.addEventListener("advertiser-account-changed", this.handleAccountChange);
      this.readStartToken();
      this.render();
      void this.loadStatus();
    }

    disconnectedCallback() {
      this.removeEventListener("click", this.handleClick);
      this.removeEventListener("input", this.handleInput);
      this.removeEventListener("change", this.handleChange);
      this.removeEventListener("submit", this.handleSubmit);
      window.removeEventListener("szakmester-account-change", this.handleAccountChange);
      window.removeEventListener("advertiser-account-changed", this.handleAccountChange);
      this.revokeLocalMedia();
      this.advertiserDetailsEditor?.destroy();
      this.advertiserDetailsEditor = null;
      this.advertiserDetailsPanel?.remove();
      this.advertiserDetailsPanel = null;
      this.advertiserDetailsHost = null;
    }

    get base() {
      const raw = this.getAttribute("base") || "/szakmester/";
      return `${raw.replace(/\/+$/, "")}/`;
    }

    get endpointBase() { return `${this.base}php/master-onboarding.php`; }

    ensureStyles() {
      const cssHref = this.getAttribute("css")
        ? new URL(this.getAttribute("css"), document.baseURI).href
        : scriptHasUrl
          ? new URL("../css/master-onboarding-form-v1.css", scriptUrl).href
          : new URL(`${this.base}css/master-onboarding-form-v1.css`, document.baseURI).href;
      const advertiserCssHref = scriptHasUrl
        ? new URL("../css/advertiser-details-v1.css", scriptUrl).href
        : new URL(`${this.base}css/advertiser-details-v1.css`, document.baseURI).href;
      for (const [href, marker] of [[cssHref, "smOnboardingStyle"], [advertiserCssHref, "smAdvertiserDetailsStyle"]]) {
        if ([...document.querySelectorAll("link[rel=stylesheet]")].some((link) => link.href === href)) continue;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset[marker] = "1";
        document.head.append(link);
      }
    }

    ensureAdvertiserDetailsPanel() {
      if (!this.advertiserDetailsPanel) {
        const panel = document.createElement("section");
        panel.className = "sm-advertiser-details";
        panel.style.cssText = "width:min(100% - 30px,920px);margin:-8px auto 34px;background:#fffefa;border:1px solid #d7d9dd;border-radius:16px;color:#203252;box-shadow:0 14px 34px rgba(22,39,67,.12)";
        panel.hidden = true;
        panel.innerHTML = trustedMarkup(`<div class="sm-content">
          <h2>A hirdetés nyilvános elérhetőségei és nyelvei</h2>
          <p class="sm-help">Itt a hirdetéshez külön megadott adatokat szerkeszti. A hirdetésen kizárólag az itt megadott, közzétételre engedélyezett e-mail-cím jelenhet meg, nem a regisztrációs vagy számlázási e-mail. A telefonszám, WhatsApp és Viber is külön hirdetési elérhetőség. Mentéskor ezek privát piszkozatban maradnak; csak beküldés és külön jóváhagyás után válhatnak nyilvánossá.</p>
          <div data-sm-advertiser-editor></div>
          <p class="sm-help" data-sm-advertiser-fallback hidden>A nyelvi adatlap nem tölthető be. <a href="/advertiser-details.php?country=hu&amp;role=master" target="_blank" rel="noopener">Nyissa meg külön a részletes adatlapot</a>, majd térjen vissza a piszkozathoz.</p>
        </div>`);
        this.insertAdjacentElement("afterend", panel);
        panel.querySelector(".sm-content").style.padding = "clamp(20px, 4vw, 40px) clamp(20px, 5vw, 48px)";
        panel.querySelector("h2").style.cssText = "margin:0 0 10px;font:800 clamp(21px,3vw,27px)/1.2 Manrope,sans-serif;letter-spacing:-.035em;color:#203252";
        this.advertiserDetailsPanel = panel;
        this.advertiserDetailsHost = panel.querySelector("[data-sm-advertiser-editor]");
      }
      this.updateAdvertiserDetailsPanel();
      this.loadAdvertiserDetailsLibrary().then(() => {
        if (!this.isConnected || !this.advertiserDetailsHost) return;
        if (!this.advertiserDetailsEditor) {
          this.advertiserDetailsEditor = window.AdvertiserDetails.mount(this.advertiserDetailsHost, {
            locale: document.documentElement.lang || "hu",
            country: "HU",
            role: "master",
            embedded: true,
            endpoint: "/php/advertiser-details.php?country=hu&role=master",
            onChange: (details) => { this.state.draft.advertiserDetails = normalizeAdvertiserDetails(details); },
          });
          this.advertiserDetailsEditor.setValue(this.state.draft.advertiserDetails);
        }
      }).catch(() => {
        if (!this.advertiserDetailsPanel) return;
        this.advertiserDetailsFailed = true;
        const fallback = this.advertiserDetailsPanel.querySelector("[data-sm-advertiser-fallback]");
        if (fallback) fallback.hidden = false;
      });
    }

    loadAdvertiserDetailsLibrary() {
      if (window.AdvertiserDetails) return Promise.resolve();
      if (!advertiserDetailsScriptPromise) {
        const src = scriptHasUrl
          ? new URL("advertiser-details-v1.js", scriptUrl).href
          : new URL(`${this.base}js/advertiser-details-v1.js`, document.baseURI).href;
        advertiserDetailsScriptPromise = new Promise((resolve, reject) => {
          const existing = [...document.scripts].find((script) => script.src === src);
          if (existing) {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", reject, { once: true });
            if (window.AdvertiserDetails) resolve();
            return;
          }
          const script = document.createElement("script");
          script.src = src;
          script.async = true;
          script.onload = resolve;
          script.onerror = () => reject(new Error("Advertiser details library unavailable."));
          document.head.append(script);
        }).then(() => {
          if (!window.AdvertiserDetails) throw new Error("Advertiser details library unavailable.");
        });
      }
      return advertiserDetailsScriptPromise;
    }

    updateAdvertiserDetailsPanel() {
      if (!this.advertiserDetailsPanel) return;
      this.advertiserDetailsPanel.hidden = !(this.state.step === 2 && (this.state.account || this.state.preview));
      const fallback = this.advertiserDetailsPanel.querySelector("[data-sm-advertiser-fallback]");
      if (fallback) fallback.hidden = !this.advertiserDetailsFailed;
    }

    setAdvertiserDetailsValue() {
      this.state.draft.advertiserDetails = normalizeAdvertiserDetails(this.state.draft.advertiserDetails);
      this.advertiserDetailsEditor?.setValue(this.state.draft.advertiserDetails);
      this.updateAdvertiserDetailsPanel();
    }

    readStartToken() {
      const url = new URL(window.location.href);
      const hashIndex = url.hash.indexOf("?");
      const hashRoute = hashIndex >= 0 ? url.hash.slice(0, hashIndex) : url.hash;
      const hashQuery = new URLSearchParams(hashIndex >= 0 ? url.hash.slice(hashIndex + 1) : "");
      const startToken = url.searchParams.get("master_start") || hashQuery.get("master_start");
      const resetToken = url.searchParams.get("worker_reset") || hashQuery.get("worker_reset");
      if (!startToken && !resetToken) return;
      if (startToken) this.state.token = startToken;
      if (resetToken) {
        this.state.resetToken = resetToken;
        this.state.authMode = "reset";
      }
      url.searchParams.delete("master_start");
      url.searchParams.delete("worker_reset");
      hashQuery.delete("master_start");
      hashQuery.delete("worker_reset");
      const remainder = hashQuery.toString();
      url.hash = hashIndex >= 0 ? `${hashRoute}${remainder ? `?${remainder}` : ""}` : url.hash;
      history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }

    async request(action, options = {}) {
      const url = `${this.endpointBase}?action=${encodeURIComponent(action)}`;
      const response = await fetch(url, {
        method: options.method || "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: options.headers || { Accept: "application/json" },
        body: options.body,
      });
      const result = await response.json().catch(() => {
        throw new Error("A biztonságos űrlapszolgáltatás nem érhető el ebben az előnézetben. Az űrlap mentés nélkül megtekinthető.");
      });
      if (!response.ok) {
        const error = new Error(typeof result.error === "string" ? result.error : `A kérés nem sikerült (HTTP ${response.status}).`);
        error.fields = normalizeFieldErrors(result.fields ?? result.fieldErrors ?? result.errors);
        throw error;
      }
      if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("A szerver érvénytelen választ adott.");
      if (typeof result.csrfToken === "string") this.state.csrfToken = result.csrfToken;
      return result;
    }

    async postJson(action, payload) {
      if (!this.state.csrfToken) throw new Error("A biztonsági token nem érhető el. Frissítse az oldalt, vagy próbálja újra később.");
      const result = await this.request(action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": this.state.csrfToken },
        body: JSON.stringify({ ...payload, csrfToken: this.state.csrfToken }),
      });
      return result;
    }

    handleAccountChange() {
      if (this.ignoreOwnAccountChange) return;
      this.authEpoch += 1;
      this.state.busy = false;
      this.state.account = null;
      this.state.csrfToken = "";
      this.state.draft = blankDraft();
      this.setAdvertiserDetailsValue();
      this.state.media = [];
      this.revokeLocalMedia();
      this.state.email = "";
      this.state.token = "";
      this.state.resetToken = "";
      this.state.emailSent = false;
      this.state.step = 0;
      this.state.authMode = "login";
      this.state.preview = false;
      this.state.error = "";
      this.state.statusError = "";
      this.state.statusMessage = "";
      this.state.ready = false;
      this.render();
      void this.loadStatus();
    }

    mediaWithBase(items) {
      return normalizeMedia(items).map((item) => ({
        ...item,
        url: item.url.startsWith("/php/") ? `${this.base}${item.url.slice(1)}` : item.url,
      }));
    }

    async loadStatus() {
      const epoch = this.authEpoch;
      try {
        const result = await this.request("status");
        if (epoch !== this.authEpoch) return;
        const account = result.account && typeof result.account === "object" && result.account.verified === true
          ? result.account : null;
        this.state.account = account;
        this.state.publicationPaused = result.publicationPaused === true;
        this.state.application = result.application && typeof result.application === "object" ? result.application : null;
        this.state.campaign = result.campaign && typeof result.campaign === "object" ? result.campaign : null;
        if (result.draft && typeof result.draft === "object" && account) this.mergeDraft(result.draft);
        else if (this.state.campaign?.giftAvailable === true) this.state.draft.plan = "profi";
        if (Array.isArray(result.media)) this.state.media = this.mediaWithBase(result.media);
        if (account && this.state.step === 0 && !this.state.token && !this.state.resetToken) this.state.step = 1;
        this.state.statusError = "";
      } catch (error) {
        if (epoch === this.authEpoch) this.state.statusError = error instanceof Error ? error.message : "A regisztrációs szolgáltatás nem érhető el.";
      } finally {
        if (epoch !== this.authEpoch) return;
        this.state.ready = true;
        this.render();
        void this.loadCategories();
      }
    }

    mergeDraft(incoming) {
      const fresh = blankDraft();
      const draft = {
        version: 1,
        business: { ...fresh.business, ...(incoming.business || {}) },
        advertiserDetails: normalizeAdvertiserDetails(incoming.advertiserDetails),
        plan: this.state.campaign?.giftAvailable === true ? "profi" : PLANS[incoming.plan] ? incoming.plan : "minimalista",
        terms: { accepted: incoming.terms?.accepted === true && incoming.terms?.version === "2026-10-12", version: "2026-10-12" },
        listings: [blankListing("HU")],
        video: {
          ...fresh.video,
          ...(incoming.video || {}),
          mediaConsent: false,
          commentConsent: false,
          musicStyle: ["modern_pop", "acoustic", "jazz", "soul", "dynamic", "afro", "traditional"].includes(incoming.video?.musicStyle)
            ? incoming.video.musicStyle : "modern_pop",
        },
      };
      draft.business.phones = Array.isArray(draft.business.phones) && draft.business.phones.length
        ? draft.business.phones : [""];
      draft.listings = Array.isArray(incoming.listings) && incoming.listings.length
        ? incoming.listings.map((row) => {
          const base = blankListing(typeof row.country === "string" ? row.country : "HU");
          return { ...base, ...row,
            foreignCompany: { ...base.foreignCompany, ...(row.foreignCompany || {}) },
            socials: { ...base.socials, ...(row.socialContent || {}), ...(row.socials || {}) },
            phones: Array.isArray(row.phones) && row.phones.length ? row.phones : [""],
            categorySlugs: Array.isArray(row.categorySlugs) ? row.categorySlugs : [],
            subcategories: Array.isArray(row.subcategories) ? row.subcategories : [],
            shortBio: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.shortBio === "string" ? row.shortBio : "",
            longBio: typeof row.longDescription === "string" ? row.longDescription : typeof row.longBio === "string" ? row.longBio : "",
            regions: Array.isArray(row.regions) ? row.regions : [] };
        }) : [blankListing("HU")];
      draft.listings.forEach((listing) => {
        listing.mediaIds = Array.isArray(listing.mediaIds) ? listing.mediaIds : [];
      });
      this.state.draft = draft;
      this.state.activeCountry = draft.listings[0].country;
      this.setAdvertiserDetailsValue();
    }

    async loadCategories() {
      this.state.categoriesState = "loading";
      this.render();
      try {
        const response = await fetch(`${this.base}data/categories.json`, { cache: "no-store", credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("A kategórialistát nem sikerült értelmezni.");
        const valid = rows.filter((row) => row && row.isActive === true && typeof row.slug === "string" && typeof row.name === "string");
        if (!valid.length) throw new Error("Jelenleg nem érhetők el aktív szakmakategóriák.");
        this.state.categories = valid;
        this.state.categoriesState = "ready";
      } catch (error) {
        this.state.categoriesState = "error";
        this.state.categoriesError = error instanceof Error ? error.message : "A kategóriák nem tölthetők be.";
      }
      this.render();
    }

    async loadSubcategories(slug) {
      if (!slug || this.state.subcategories[slug]?.status === "loading" || this.state.subcategories[slug]?.status === "ready") return;
      this.state.subcategories[slug] = { status: "loading", items: [] };
      this.render();
      try {
        const url = `${this.base}php/subcategories.php?parent=${encodeURIComponent(slug)}`;
        const response = await fetch(url, { cache: "no-store", credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rows = await response.json();
        if (!Array.isArray(rows) || !rows.every((row) => row && row.parentSlug === slug && typeof row.slug === "string" && typeof row.name === "string")) {
          throw new Error("Hibás alkategória-adat.");
        }
        this.state.subcategories[slug] = { status: "ready", items: rows };
      } catch (error) {
        this.state.subcategories[slug] = { status: "error", items: [], message: error instanceof Error ? error.message : "Nem tölthetők be az alkategóriák." };
      }
      this.render();
    }

    get listing() { return listingFor(this.state.draft, this.state.activeCountry); }

    hasCategoryLimitConflict(nextPlan) {
      const cap = PLANS[nextPlan].categories;
      const countryCap = PLANS[nextPlan].countries;
      return this.state.draft.listings.some((row) => row.categorySlugs.length > cap) ||
        selectedListingCount(this.state.draft) > countryCap ||
        (nextPlan === "minimalista" && this.state.draft.listings.some((row) =>
          Object.values(row.socials).filter((value) => asText(value).trim()).length > 1));
    }

    choosePlan(plan) {
      if (!PLANS[plan] || plan === this.state.draft.plan ||
        (this.state.campaign?.giftAvailable === true && plan !== "profi")) return;
      if (this.hasCategoryLimitConflict(plan)) {
        this.state.pendingPlan = plan;
        this.state.showPlanConflict = true;
      } else this.state.draft.plan = plan;
      this.render();
    }

    resolvePlanConflict(accept) {
      const next = this.state.pendingPlan;
      if (accept && PLANS[next]) {
        const countryLimit = PLANS[next].countries;
        const kept = this.state.draft.listings.filter((row) => row.country === "HU")
          .concat(this.state.draft.listings.filter((row) => row.country !== "HU").slice(0, countryLimit));
        for (const row of kept) {
          row.categorySlugs = row.categorySlugs.slice(0, PLANS[next].categories);
          row.subcategories = row.subcategories.filter((sub) => row.categorySlugs.includes(sub.parentSlug));
          if (next === "minimalista") {
            let keptSocial = false;
            for (const platform of ["facebook", "instagram", "tiktok", "youtube"]) {
              if (!asText(row.socials[platform]).trim()) continue;
              if (keptSocial) row.socials[platform] = "";
              else keptSocial = true;
            }
          }
        }
        this.state.draft.listings = kept.length ? kept : [blankListing("HU")];
        this.state.draft.plan = next;
        this.state.activeCountry = this.state.draft.listings.some((row) => row.country === this.state.activeCountry)
          ? this.state.activeCountry : "HU";
      }
      this.state.pendingPlan = "";
      this.state.showPlanConflict = false;
      this.render();
    }

    onError(message) {
      this.state.error = message;
      this.render();
      this.querySelector('[role="alert"]')?.focus();
    }

    async handleSubmit(event) {
      const form = event.target.closest("form[data-sm-form]");
      if (!form || !this.contains(form)) return;
      event.preventDefault();
      if (this.state.busy) return;
      this.state.error = "";
      if (!form.reportValidity()) return;

      if (this.state.step === 0 && !this.state.preview) {
        if (["login", "reset-request", "reset", "reset-sent"].includes(this.state.authMode)) {
          await this.handleAuthSubmit(form);
          return;
        }
        if (!this.state.token) {
          const email = form.querySelector('[name="email"]')?.value.trim().toLowerCase() || "";
          this.state.email = email;
          const epoch = this.authEpoch;
          this.state.busy = true;
          this.render();
          try {
            await this.postJson("start", { email });
            if (epoch !== this.authEpoch) return;
            this.state.emailSent = true;
            this.state.statusMessage = `Ha a cím fogadhat regisztrációs linket, elküldtük ide: ${email}. A folyamat folytatásához nyissa meg a levélben kapott hivatkozást.`;
          } catch (error) {
            if (epoch !== this.authEpoch) return;
            this.state.error = `Nem sikerült elindítani az e-mailes azonosítást. ${error instanceof Error ? error.message : "Ellenőrizze a kapcsolatot, majd próbálja újra."}`;
          } finally {
            if (epoch === this.authEpoch) {
              this.state.busy = false;
              this.render();
            }
          }
          return;
        }
        const data = new FormData(form);
        const username = String(data.get("username") || "").trim();
        const password = String(data.get("password") || "");
        const passwordConfirm = String(data.get("passwordConfirm") || "");
        if (password !== passwordConfirm) {
          this.state.error = "A két jelszó nem egyezik.";
          this.render();
          form.querySelector('[name="passwordConfirm"]')?.focus();
          return;
        }
        const epoch = this.authEpoch;
        this.state.busy = true;
        this.render();
        try {
          const result = await this.postJson("complete", { token: this.state.token, username, password, passwordConfirm });
          if (epoch !== this.authEpoch) return;
          if (!result.account || result.account.verified !== true) throw new Error("A fiók visszaigazolása hiányzik. Próbálja újra a levélben kapott linkkel.");
          this.state.account = result.account;
          this.state.token = "";
          this.state.step = 1;
          this.state.statusMessage = "Az e-mail-címet megerősítettük. A vállalkozási adatok most privát piszkozatként készíthetők elő.";
          this.ignoreOwnAccountChange = true;
          window.dispatchEvent(new Event("szakmester-account-change"));
          this.ignoreOwnAccountChange = false;
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `A fiók létrehozása nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
        } finally {
          if (epoch === this.authEpoch) {
            this.state.busy = false;
            this.render();
          }
        }
        return;
      }

      if (this.state.step === 1) {
        const business = this.state.draft.business;
        const phoneOk = [business.whatsapp, business.viber, ...business.phones].some((item) => asText(item).trim());
        if (!phoneOk) {
          this.state.error = "Adjon meg legalább egy privát vállalkozási telefonszámot vagy WhatsApp/Viber-számot. A hirdetés nyilvános elérhetőségeit a következő lépésben külön adhatja meg.";
          this.render();
          return;
        }
        if (!this.state.draft.terms.accepted) {
          this.state.error = "A továbblépés előtt fogadja el a megjelenő felhasználási és szolgáltatási feltételeket.";
          this.render();
          this.querySelector("[data-terms-accepted]")?.focus();
          return;
        }
        if (!["allow", "disable"].includes(this.state.draft.video.comments)) {
          this.state.error = "Válassza ki, hogy a videón lehessenek-e hozzászólások.";
          this.render();
          return;
        }
      }

      if (this.state.step === 2) {
        const result = this.validateListings();
        if (result) { this.state.error = result; this.render(); return; }
      }

      if (this.state.step === 5) {
        if (this.state.preview) {
          this.state.statusMessage = "Előnézet: semmi nem lett elküldve vagy elmentve.";
          this.render();
          return;
        }
        if (!this.state.account || !this.state.account.verified) {
          this.state.error = "Mentéshez megerősített, belépett mesterfiók szükséges. Az űrlap előnézetét mentés nélkül továbbra is megtekintheti.";
          this.render();
          return;
        }
        this.state.videoWarning = "";
        const epoch = this.authEpoch;
        this.state.busy = true;
        this.render();
        try {
          const result = await this.postJson("draft", { draft: this.buildDraftPayload() });
          if (epoch !== this.authEpoch) return;
          if (Array.isArray(result.media)) this.state.media = result.media;
          this.state.videoWarning = typeof result.videoWarning === "string" ? result.videoWarning : "";
          this.state.statusMessage = "A privát adatlap-piszkozatot elmentettük. Nyilvános profil vagy csomag nem aktiválódott.";
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `A piszkozat mentése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra később."} A kitöltött adatokat ezen a lapon megtartottuk.`;
        } finally {
          if (epoch === this.authEpoch) {
            this.state.busy = false;
            this.render();
          }
        }
        return;
      }
      this.state.step = Math.min(5, this.state.step + 1);
      this.state.statusMessage = "";
      this.render();
      this.querySelector(".sm-card-top h2")?.focus();
      if (this.state.step === 2) this.state.draft.listings.forEach((row) => row.categorySlugs.forEach((slug) => void this.loadSubcategories(slug)));
    }

    dispatchAuthChange() {
      this.ignoreOwnAccountChange = true;
      window.dispatchEvent(new Event("szakmester-account-change"));
      window.dispatchEvent(new Event("advertiser-account-changed"));
      this.ignoreOwnAccountChange = false;
    }

    async logout() {
      if (this.state.busy) return;
      const epoch = this.authEpoch;
      this.state.busy = true;
      this.state.error = "";
      this.state.statusMessage = "";
      this.render();
      try {
        await this.postJson("logout", {});
        if (epoch !== this.authEpoch) return;
        this.state.account = null;
        this.state.draft = blankDraft();
        this.setAdvertiserDetailsValue();
        this.state.media = [];
        this.revokeLocalMedia();
        this.state.email = "";
        this.state.token = "";
        this.state.resetToken = "";
        this.state.emailSent = false;
        this.state.preview = false;
        this.state.step = 0;
        this.state.authMode = "login";
        this.state.statusMessage = "Sikeresen kijelentkezett.";
        this.state.csrfToken = "";
        this.dispatchAuthChange();
        await this.loadStatus();
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `A kijelentkezés nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    async handleAuthSubmit(form) {
      const data = new FormData(form);
      this.state.email = String(data.get("email") || this.state.email || "").trim().toLowerCase();
      const mode = this.state.authMode;
      let action;
      let payload;
      if (mode === "login") {
        action = "login";
        payload = { email: this.state.email, password: String(data.get("password") || "") };
      } else if (mode === "reset-request") {
        action = "reset-request";
        payload = { email: this.state.email };
      } else if (mode === "reset") {
        const password = String(data.get("password") || "");
        const passwordConfirm = String(data.get("passwordConfirm") || "");
        if (password !== passwordConfirm) {
          this.state.error = "A két jelszó nem egyezik.";
          this.render();
          return;
        }
        action = "reset";
        payload = { token: this.state.resetToken, password, passwordConfirm };
      } else {
        return;
      }

      this.state.busy = true;
      this.state.error = "";
      this.state.statusMessage = "";
      const epoch = this.authEpoch;
      this.render();
      try {
        const result = await this.postJson(action, payload);
        if (epoch !== this.authEpoch) return;
        if (mode === "login") {
          if (!result.account || result.account.verified !== true) {
            throw new Error("A szerver nem igazolta vissza a belépett mesterfiókot. Ellenőrizze az e-mail-címet és a jelszót.");
          }
          this.state.account = result.account;
          this.state.draft = blankDraft();
          this.setAdvertiserDetailsValue();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.preview = false;
          this.state.authMode = "register";
          this.state.step = 1;
          this.state.statusMessage = "Sikeres belépés. A privát adatlap-piszkozat betöltése folyamatban van.";
          this.dispatchAuthChange();
          await this.loadStatus();
        } else if (mode === "reset-request") {
          this.state.authMode = "reset-sent";
          this.state.statusMessage = "Ha a megadott e-mail-címhez tartozik fiók, a jelszó-visszaállító hivatkozást elküldtük.";
        } else if (mode === "reset") {
          this.state.account = null;
          this.state.draft = blankDraft();
          this.setAdvertiserDetailsValue();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.csrfToken = "";
          this.state.step = 0;
          this.state.authMode = "login";
          this.state.resetToken = "";
          this.state.statusMessage = "A jelszó módosítása sikerült. Jelentkezzen be az új jelszóval.";
          this.dispatchAuthChange();
          await this.loadStatus();
        }
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `A művelet nem sikerült. ${error instanceof Error ? error.message : "Ellenőrizze az adatokat, majd próbálja újra."}`;
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    validateListings() {
      const plan = PLANS[this.state.draft.plan];
      if (selectedListingCount(this.state.draft) > plan.countries) {
        return `A ${plan.name} csomag legfeljebb ${plan.countries} további országot enged. Válasszon kevesebb országot.`;
      }
      for (const listing of this.state.draft.listings) {
        if (!listing.displayName.trim() || !listing.city.trim() || !listing.zip.trim() ||
          !listing.street.trim() || !listing.houseNumber.trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adja meg a megjelenő nevet és a címet (utca, házszám, irányítószám, település).`;
        }
        if (listing.regionMode === "selected" && !listing.regions.some((region) => asText(region).trim())) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adjon meg legalább egy kiválasztott megyét vagy saját régiónevet, vagy állítsa a területet minden kiszolgált régióra.`;
        }
        if (!listing.categorySlugs.length) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: válasszon legalább egy elérhető szakmakategóriát.`;
        }
        if (listing.categorySlugs.length > plan.categories) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a csomag legfeljebb ${plan.categories} kategóriát enged ezen az adatlap-űrlapon. A kategóriakeret teljes hatóköre egyeztetés alatt áll.`;
        }
        if (this.state.draft.plan === "minimalista" &&
          Object.values(listing.socials).filter((value) => asText(value).trim()).length > 1) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a Minimalista csomagban egy közösségi oldal adható meg. Törölje a többi közösségi hivatkozást.`;
        }
        if (listing.shortBio.length > 500 || listing.longBio.length > 3000) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: ellenőrizze a bemutatkozások karakterszámát.`;
        }
      }
      return "";
    }

    buildDraftPayload() {
      const advertiserDetails = this.advertiserDetailsEditor
        ? this.advertiserDetailsEditor.getValue()
        : this.state.draft.advertiserDetails;
      this.state.draft.advertiserDetails = normalizeAdvertiserDetails(advertiserDetails);
      const payload = {
        version: 1,
        terms: { accepted: this.state.draft.terms.accepted === true, version: "2026-10-12" },
        advertiserDetails: this.state.draft.advertiserDetails,
        business: {
          companyName: this.state.draft.business.companyName,
          address: this.state.draft.business.address,
          zip: this.state.draft.business.zip,
          city: this.state.draft.business.city,
          taxNumber: this.state.draft.business.taxNumber,
          registeredAddress: this.state.draft.business.registeredAddress,
          officialPhone: this.state.draft.business.officialPhone,
          billingAddress: this.state.draft.business.billingAddress,
          billingEmail: this.state.draft.business.billingEmail,
          phones: [...this.state.draft.business.phones],
          whatsapp: this.state.draft.business.whatsapp,
          viber: this.state.draft.business.viber,
        },
        plan: this.state.draft.plan,
        listings: this.state.draft.listings.map((listing) => ({
          country: listing.country,
          businessRelationship: listing.businessRelationship,
          foreignCompany: { ...listing.foreignCompany },
          displayName: listing.displayName,
          street: listing.street,
          houseNumber: listing.houseNumber,
          district: listing.district,
          zip: listing.zip,
          city: listing.city,
          province: listing.province || listing.regions[0] || "",
          address: listing.address,
          phones: [...listing.phones],
          whatsapp: listing.whatsapp,
          viber: listing.viber,
          website: listing.website,
          socialContent: { ...listing.socials },
          workingHours: listing.workingHours,
          messageEmail: listing.messageEmail,
          shortDescription: listing.shortBio,
          longDescription: listing.longBio,
          categorySlugs: [...listing.categorySlugs],
          subcategories: listing.subcategories.map((sub) => ({ parentSlug: sub.parentSlug, slug: sub.slug })),
          regionMode: listing.regionMode,
          regions: [...listing.regions],
          mediaIds: [...new Set([
            ...listing.mediaIds,
            ...this.state.media.map((item) => item.id),
          ])],
        })),
        video: {
          facebook: Boolean(this.state.draft.video.facebook),
          tiktok: Boolean(this.state.draft.video.tiktok),
          instagram: Boolean(this.state.draft.video.instagram),
          youtube: Boolean(this.state.draft.video.youtube),
          mediaConsent: Boolean(this.state.draft.video.mediaConsent),
          commentConsent: Boolean(this.state.draft.video.commentConsent),
          musicStyle: ["modern_pop", "acoustic", "jazz", "soul", "dynamic", "afro", "traditional"].includes(this.state.draft.video.musicStyle)
            ? this.state.draft.video.musicStyle : "modern_pop",
          comments: this.state.draft.video.comments,
        },
      };
      if (Object.prototype.hasOwnProperty.call(this.state.draft.video, "countryPreferences")) {
        payload.video.countryPreferences = JSON.parse(JSON.stringify(this.state.draft.video.countryPreferences));
      }
      return payload;
    }

    getFieldValue(target) {
      const parts = target.dataset.model.split(".");
      let value = this.state.draft;
      for (const part of parts) value = value?.[part];
      return value;
    }

    setFieldValue(target, value) {
      const parts = target.dataset.model.split(".");
      if (target.dataset.model === "video.musicStyle") {
        const previous = this.state.draft.video.musicStyle;
        for (const prefs of Object.values(this.state.draft.video.countryPreferences || {})) {
          if (prefs.musicStyle === previous) prefs.musicStyle = value;
        }
      }
      let object = parts[0] === "listings"
        ? listingFor(this.state.draft, parts[1])
        : this.state.draft;
      const path = parts[0] === "listings" ? parts.slice(2) : parts;
      for (const part of path.slice(0, -1)) object = object?.[part];
      if (object) object[path[path.length - 1]] = value;
    }

    handleInput(event) {
      const target = event.target;
      if (target.dataset.model) {
        this.setFieldValue(target, target.value);
        const countNode = target.closest(".sm-field")?.querySelector("[data-char-count]");
        if (countNode) countNode.textContent = `${target.value.length} / ${target.maxLength}`;
      }
      if (target.dataset.regionInput) {
        const listing = listingFor(this.state.draft, target.dataset.regionInput);
        const index = Number(target.dataset.index);
        listing.regions[index] = target.value;
      }
      if (target.dataset.emailField === "1") this.state.email = target.value;
    }

    async handleChange(event) {
      const target = event.target;
      if (target.dataset.model) {
        if (target.type === "checkbox" && target.dataset.model.endsWith(".regions")) {
          const listing = listingFor(this.state.draft, target.dataset.model.split(".")[1]);
          listing.regions = target.checked
            ? unique([...listing.regions, target.value])
            : listing.regions.filter((region) => region !== target.value);
        } else {
          this.setFieldValue(target, target.type === "checkbox" ? target.checked : target.value);
        }
        if (target.dataset.model.endsWith(".regionMode") && this.listing.country === "HU" && target.value === "all") {
          this.listing.regions = [];
        }
      }
      if (target.dataset.categoryCountry) {
        const { categoryCountry, categorySlug } = target.dataset;
        const row = listingFor(this.state.draft, categoryCountry);
        if (target.checked) {
          if (row.categorySlugs.length >= PLANS[this.state.draft.plan].categories) {
            target.checked = false;
            this.onError(`Ebben az országban legfeljebb ${PLANS[this.state.draft.plan].categories} kategória jelölhető. Ez az űrlap ideiglenesen országonként ellenőrzi a keretet; az összesített vagy országonkénti értelmezés még egyeztetés alatt áll.`);
            return;
          }
          row.categorySlugs = unique([...row.categorySlugs, categorySlug]);
          void this.loadSubcategories(categorySlug);
        } else {
          row.categorySlugs = row.categorySlugs.filter((slug) => slug !== categorySlug);
          row.subcategories = row.subcategories.filter((sub) => sub.parentSlug !== categorySlug);
        }
        this.render();
      } else if (target.dataset.subcategoryCountry) {
        const row = listingFor(this.state.draft, target.dataset.subcategoryCountry);
        const item = { parentSlug: target.dataset.subcategoryParent, slug: target.dataset.subcategorySlug };
        row.subcategories = target.checked
          ? [...row.subcategories.filter((sub) => !(sub.parentSlug === item.parentSlug && sub.slug === item.slug)), item]
          : row.subcategories.filter((sub) => !(sub.parentSlug === item.parentSlug && sub.slug === item.slug));
      } else if (target.dataset.countrySelect) {
        await this.selectCountry(target.dataset.countrySelect, target.checked);
      } else if (target.dataset.mediaFile) {
        const files = [...(target.files || [])];
        target.value = "";
        await this.handleFiles(target.dataset.mediaFile, files);
      } else if (target.dataset.model) this.render();
    }

    async selectCountry(code, checked) {
      if (checked) {
        const plan = PLANS[this.state.draft.plan];
        if (code !== "HU" && selectedListingCount(this.state.draft) >= plan.countries) {
          this.state.error = `${plan.name} csomagban legfeljebb ${plan.countries} további ország választható.`;
          this.render();
          return;
        }
        if (!listingFor(this.state.draft, code)) this.state.draft.listings.push(blankListing(code));
        this.state.activeCountry = code;
      } else if (code !== "HU") {
        if (listingFor(this.state.draft, code)) this.state.draft.listings = this.state.draft.listings.filter((item) => item.country !== code);
        if (this.state.activeCountry === code) this.state.activeCountry = "HU";
      }
      this.state.error = "";
      this.render();
    }

    async handleFiles(kind, files) {
      for (const file of files) {
        if (!imageTypes.has(file.type)) { this.state.error = `${file.name}: csak JPEG, PNG vagy WebP képfájl tölthető fel. SVG és más fájltípus nem engedélyezett.`; this.render(); continue; }
        if (file.size > 8 * 1024 * 1024) { this.state.error = `${file.name}: a fájl mérete legfeljebb 8 MB lehet.`; this.render(); continue; }
        if (kind === "logo" && (this.state.media.some((item) => item.kind === "logo") || this.state.localMedia.some((item) => item.kind === "logo"))) {
          this.state.error = "Már van logó. Előbb távolítsa el a meglévőt.";
          this.render();
          continue;
        }
        if (kind === "photo" && this.state.media.filter((item) => item.kind === "photo").length + this.state.localMedia.filter((item) => item.kind === "photo").length >= 8) {
          this.state.error = "Legfeljebb 8 fénykép adható meg.";
          this.render();
          continue;
        }
        if (this.state.preview) {
          const url = await this.previewImageUrl(file);
          this.state.localMedia.push({ id: `local-${Date.now()}-${Math.random()}`, kind, url, name: file.name, file });
          this.state.error = "";
          this.render();
          continue;
        }
        if (!this.state.account || !this.state.account.verified || !this.state.csrfToken) {
          this.state.error = "Feltöltéshez megerősített fiók és elérhető szolgáltatás szükséges. Az előnézetben helyi, nem mentett képeket próbálhat ki.";
          this.render();
          continue;
        }
        this.state.busy = true;
        this.state.error = "";
        this.render();
        try {
          const data = new FormData();
          data.append("csrfToken", this.state.csrfToken);
          data.append("file", file);
          data.append("kind", kind);
          data.append("imageMetadata", JSON.stringify({
            countryCode: this.listing.country,
            province: this.listing.province || this.listing.regions[0] || "",
            city: this.listing.city,
            category: this.listing.categorySlugs[0] || "",
            businessName: this.state.draft.business.companyName || this.listing.displayName,
          }));
          const result = await this.request("upload", {
            method: "POST",
            headers: { Accept: "application/json", "X-CSRF-Token": this.state.csrfToken },
            body: data,
          });
          if (!Array.isArray(result.media)) throw new Error("A szerver nem adott vissza média-listát.");
          this.state.media = this.mediaWithBase(result.media);
          this.state.error = "";
        } catch (error) {
          const url = await this.previewImageUrl(file);
          this.state.localMedia.push({ id: `local-${Date.now()}-${Math.random()}`, kind, url, name: file.name, file });
          this.state.error = `A kép feltöltése nem sikerült: ${error instanceof Error ? error.message : "szolgáltatási hiba"}. A kép csak ebben a böngészőben, előnézetként látható; nem mentettük fel. Folytathatja, vagy próbálja újra.`;
        } finally {
          this.state.busy = false;
          this.render();
        }
      }
    }

    async previewImageUrl(file) {
      if (typeof createImageBitmap !== "function") return URL.createObjectURL(file);
      let bitmap;
      try {
        bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / bitmap.width, 1600 / bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("A kép-előnézet nem érhető el.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const optimized = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
        return URL.createObjectURL(optimized || file);
      } catch {
        return URL.createObjectURL(file);
      } finally {
        bitmap?.close();
      }
    }

    async removeMedia(id, kind) {
      const local = this.state.localMedia.find((item) => item.id === id);
      if (local) {
        URL.revokeObjectURL(local.url);
        this.state.localMedia = this.state.localMedia.filter((item) => item.id !== id);
        this.render();
        return;
      }
      if (!this.state.csrfToken) { this.onError("A biztonsági token nem érhető el; a feltöltött kép nem távolítható el most."); return; }
      this.state.busy = true;
      this.render();
      try {
        const result = await this.postJson("remove", { id });
        if (!Array.isArray(result.media)) throw new Error("A szerver nem adott vissza média-listát.");
        this.state.media = this.mediaWithBase(result.media);
      } catch (error) {
        this.state.error = `A kép eltávolítása nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
      } finally {
        this.state.busy = false;
        this.render();
      }
    }

    revokeLocalMedia() {
      this.state.localMedia.forEach((item) => URL.revokeObjectURL(item.url));
      this.state.localMedia = [];
    }

    addRepeat(type, country, index = -1) {
      const obj = type === "business" ? this.state.draft.business : listingFor(this.state.draft, country);
      const prop = type === "business" ? "phones" : "phones";
      if (!obj[prop]) obj[prop] = [""];
      if (index >= 0) obj[prop].splice(index, 1);
      else obj[prop].push("");
      if (!obj[prop].length) obj[prop].push("");
      this.render();
    }

    async handleClick(event) {
      const button = event.target.closest("button[data-action]");
      if (!button || !this.contains(button)) return;
      const { action } = button.dataset;
      if (action === "legacy-login" || action === "auth-mode") {
        this.state.authMode = action === "legacy-login" ? "login" : button.dataset.mode;
        this.state.step = 0;
        this.state.preview = false;
        this.state.error = "";
        this.state.statusMessage = "";
        this.render();
      } else if (action === "logout") {
        await this.logout();
      } else if (action === "preview") {
        this.state.preview = true;
        this.state.step = Math.max(1, this.state.step);
        this.state.error = "";
        this.state.statusMessage = "Előnézeti mód: adatmentés és beküldés nélkül. A megadott adatok csak a lap nyitva tartásáig maradnak a memóriában.";
        this.render();
      } else if (action === "back") {
        this.state.step = Math.max(this.state.preview ? 1 : 0, this.state.step - 1);
        this.state.error = "";
        this.state.statusMessage = "";
        this.render();
      } else if (action === "edit-step") {
        this.state.step = Number(button.dataset.step);
        this.state.error = "";
        this.render();
      } else if (action === "retry-status") {
        this.state.ready = false;
        this.state.statusError = "";
        this.render();
        await this.loadStatus();
      } else if (action === "retry-categories") {
        await this.loadCategories();
      } else if (action === "select-plan") this.choosePlan(button.dataset.plan);
      else if (action === "resolve-plan") this.resolvePlanConflict(button.dataset.accept === "yes");
      else if (action === "submit-application") await this.submitApplication();
      else if (action === "select-listing") {
        this.state.activeCountry = button.dataset.country;
        this.render();
      } else if (action === "remove-country") {
        const country = countryByCode(button.dataset.country);
        if (window.confirm(`Eltávolítja a ${country.name} adatlapot és az azon megadott cím-, szöveg-, kategória- és kapcsolatadatokat?`)) {
          this.state.draft.listings = this.state.draft.listings.filter((row) => row.country !== country.code);
          if (this.state.activeCountry === country.code) this.state.activeCountry = "HU";
          this.render();
        }
      } else if (action === "add-country") {
        const select = this.querySelector("#sm-add-country");
        if (select?.value) await this.selectCountry(select.value, true);
      } else if (action === "add-phone") this.addRepeat(button.dataset.type, button.dataset.country);
      else if (action === "remove-phone") this.addRepeat(button.dataset.type, button.dataset.country, Number(button.dataset.index));
      else if (action === "remove-media") await this.removeMedia(button.dataset.id, button.dataset.kind);
      else if (action === "retry-subcategories") {
        const slug = button.dataset.slug;
        delete this.state.subcategories[slug];
        await this.loadSubcategories(slug);
      } else if (action === "edit-country") {
        this.state.activeCountry = button.dataset.country;
        this.state.step = 2;
        this.state.error = "";
        this.render();
      } else if (action === "add-region") {
        const listing = listingFor(this.state.draft, button.dataset.country);
        if (!listing.regions.length) listing.regions = [""];
        else listing.regions.push("");
        this.render();
      } else if (action === "remove-region") {
        const listing = listingFor(this.state.draft, button.dataset.country);
        listing.regions.splice(Number(button.dataset.index), 1);
        if (!listing.regions.length) listing.regions = [""];
        this.render();
      }
      else if (action === "copy-address") {
        const home = listingFor(this.state.draft, "HU");
        Object.assign(this.listing, {
          street: home.street, houseNumber: home.houseNumber, district: home.district,
          zip: home.zip, city: home.city, address: home.address,
        });
        this.render();
      } else if (action === "exit-preview") {
        this.state.preview = false;
        if (!this.state.account) this.state.step = 0;
        this.state.statusMessage = "";
        this.state.error = "";
        this.revokeLocalMedia();
        this.render();
      }
    }

    async submitApplication() {
      if (this.state.busy || this.state.preview) return;
      if (!this.state.account || this.state.account.verified !== true) {
        this.onError("A kérelem beküldéséhez megerősített, belépett mesterfiók szükséges.");
        return;
      }
      if (!this.state.draft.terms.accepted) {
        this.state.error = "A beküldéshez fogadja el a csomagválasztás előtt bemutatott feltételeket.";
        this.state.step = 1;
        this.render();
        return;
      }
      const listingError = this.validateListings();
      if (listingError) {
        this.state.error = listingError;
        this.state.step = 2;
        this.render();
        return;
      }
      this.state.busy = true;
      this.state.error = "";
      this.state.fieldErrors = [];
      this.state.statusMessage = "";
      const epoch = this.authEpoch;
      this.render();
      try {
        const result = await this.postJson("submit", { draft: this.buildDraftPayload() });
        if (epoch !== this.authEpoch) return;
        if (result.application && typeof result.application === "object") this.state.application = result.application;
        this.state.statusMessage = "A jelentkezést elküldtük a tulajdonosi ellenőrzésre. A beküldés önmagában nem aktivál csomagot vagy nyilvános hirdetést.";
      } catch (error) {
        if (epoch !== this.authEpoch) return;
        this.state.error = `A jelentkezés beküldése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
        this.state.fieldErrors = normalizeFieldErrors(error?.fields);
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    field(label, model, value, options = {}) {
      const { type = "text", required = false, placeholder = "", wide = false, maxLength, help = "", autocomplete = "", pattern = "" } = options;
      const attrs = `${required ? "required" : ""} ${maxLength ? `maxlength="${maxLength}"` : ""} ${autocomplete ? `autocomplete="${autocomplete}"` : ""} ${pattern ? `pattern="${attr(pattern)}"` : ""}`;
      return `<label class="sm-field${wide ? " sm-field--wide" : ""}">${escapeHtml(label)}${required ? ' <span aria-hidden="true">*</span>' : ""}
        <input class="sm-control" type="${attr(type)}" data-model="${attr(model)}" value="${attr(value)}" placeholder="${attr(placeholder)}" ${attrs}>
        ${help ? `<small>${help}</small>` : ""}</label>`;
    }

    textarea(label, model, value, limit, help = "") {
      return `<label class="sm-field sm-field--wide">${escapeHtml(label)}
        <textarea class="sm-control" data-model="${attr(model)}" maxlength="${limit}" rows="4">${escapeHtml(value)}</textarea>
        <span class="sm-count" data-char-count>${String(value || "").length} / ${limit}</span>
        ${help ? `<small>${help}</small>` : ""}</label>`;
    }

    phoneFields(obj, type, country = "") {
      return `<div class="sm-field sm-field--wide"><span>Telefonszámok</span>
        ${obj.phones.map((phone, index) => `<div class="sm-repeat-row"><label class="sm-field"><span class="sr-only">Telefonszám ${index + 1}</span>
          <input class="sm-control" type="tel" data-model="${type === "business" ? `business.phones.${index}` : `listings.${country}.phones.${index}`}" value="${attr(phone)}" autocomplete="tel" aria-label="Telefonszám ${index + 1}">
        </label>${obj.phones.length > 1 ? `<button class="sm-btn sm-btn--quiet sm-btn--danger" type="button" data-action="remove-phone" data-type="${type}" data-country="${country}" data-index="${index}" aria-label="Telefonszám eltávolítása">Eltávolítás</button>` : ""}</div>`).join("")}
        <button type="button" class="sm-btn sm-btn--quiet" data-action="add-phone" data-type="${type}" data-country="${country}">+ Telefonszám hozzáadása</button>
      </div>`;
    }

    socialFields(listing) {
      return `<div class="sm-grid">${["facebook", "instagram", "tiktok", "youtube"].map((name) =>
        this.field(name[0].toUpperCase() + name.slice(1), `listings.${listing.country}.socials.${name}`, listing.socials[name], {
          type: "url", placeholder: "https://…", help: "A nyilvános adatlap hivatkozása.",
        })).join("")}</div>`;
    }

    renderStatus() {
      return `<main class="sm-shell"><div class="sm-wrap"><header class="sm-head">
        <a class="sm-brand" href="/">${this.brandMark()}</a><p class="sm-eyebrow">Mesteri tudás. Helyi bizalom.</p>
        <h1>Regisztráció szakembereknek</h1>
        <p>Az adatlapot országonként állíthatja össze. A piszkozat privát marad; csomag vagy nyilvános profil nem aktiválódik automatikusan.</p>
      </header><section class="sm-card" aria-label="Regisztráció betöltése"><div class="sm-content">
        <div class="sm-loading" role="status">A regisztrációs állapot betöltése… <div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>
      </div></section></div></main>`;
    }

    render() {
      if (!this.state.ready) { this.innerHTML = trustedMarkup(this.renderStatus()); this.updateAdvertiserDetailsPanel(); return; }
      this.innerHTML = trustedMarkup(this.renderApp());
      this.updateAdvertiserDetailsPanel();
    }

    renderApp() {
      const state = this.state;
      const plan = PLANS[state.draft.plan];
      const previewNotice = state.preview
        ? `<div class="sm-notice"><strong>Űrlap-előnézet.</strong> Mentés és beküldés kikapcsolva. Az adatok csak a lap nyitva tartásáig élnek.</div>` : "";
      const globalNotice = state.statusError
        ? `<div class="sm-notice sm-notice--error" role="status">A fiókállapot ellenőrzése nem sikerült: ${escapeHtml(state.statusError)}<div class="sm-inline-actions" style="margin-top:8px"><button class="sm-btn sm-btn--quiet" type="button" data-action="retry-status">Újrapróbálom</button><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Űrlap megtekintése</button></div></div>` : "";
      const pausedNotice = state.publicationPaused
        ? `<div class="sm-notice sm-notice--error" role="status"><strong>A mesterregisztráció nyilvános közzététele szünetel.</strong> Ezen a felületen kizárólag azonosítás és privát adatlap-piszkozat készíthető; aktiválás vagy nyilvános hirdetés beküldése nem történik.</div>` : "";
      const accountNotice = state.account
        ? `<div class="sm-notice sm-notice--blue">Megerősített fiók: <strong>${escapeHtml(state.account.email || "e-mail-cím ellenőrizve")}</strong>. Az adatlap mentése privát piszkozatot hoz létre; aktiválást vagy nyilvános megjelenést nem.</div>` : "";
      const message = state.statusMessage ? `<div class="sm-status" role="status">${escapeHtml(state.statusMessage)}</div>` : "";
      const videoWarning = state.videoWarning ? `<div class="sm-notice" role="status">${escapeHtml(state.videoWarning)}</div>` : "";
      const error = state.error ? `<div class="sm-alert" role="alert" tabindex="-1">${escapeHtml(state.error)}
        ${state.fieldErrors.length ? `<ul class="sm-field-errors">${state.fieldErrors.map((item) => `<li><strong>${escapeHtml(typeof item === "string" ? "" : item.field || item.path || "Mező")}:</strong> ${escapeHtml(typeof item === "string" ? item : item.message || item.error || "")}</li>`).join("")}</ul>` : ""}
        <div class="sm-inline-actions" style="margin-top:9px"><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Űrlap megtekintése mentés nélkül</button></div></div>` : "";
      const planDialog = state.showPlanConflict ? `<section class="sm-notice sm-notice--error" role="alertdialog" aria-labelledby="sm-plan-conflict-title">
        <h3 id="sm-plan-conflict-title">A csomagváltás meglévő választásokat érint</h3>
        <p>A ${escapeHtml(PLANS[state.pendingPlan].name)} csomag alacsonyabb kategória-, ország- vagy közösségimédia-keretet adna. A folytatás eltávolítaná a kereten kívüli országokat, kategóriákat, azok alkategória-jelöléseit, illetve a Minimalista csomagban az első megadott közösségi címen kívüli címeket. Csak kifejezett jóváhagyással történik meg.</p>
        <div class="sm-inline-actions"><button class="sm-btn sm-btn--danger" type="button" data-action="resolve-plan" data-accept="yes">Váltás és jelölések eltávolítása</button><button class="sm-btn sm-btn--secondary" type="button" data-action="resolve-plan" data-accept="no">Mégsem</button></div>
      </section>` : "";
      const authNavigation = state.account
        ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="logout"${state.busy ? " disabled" : ""}>Kijelentkezés</button>`
        : `<div class="sm-auth-nav">
            ${state.authMode !== "login" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="login"${state.busy ? " disabled" : ""}>Belépés</button>` : ""}
            ${!["reset-request", "reset"].includes(state.authMode) ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="reset-request"${state.busy ? " disabled" : ""}>Elfelejtett jelszó</button>` : ""}
            ${state.authMode !== "register" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="register"${state.busy ? " disabled" : ""}>Új regisztráció</button>` : ""}
          </div>`;
      const applicationNotice = this.renderApplicationStatus();
      const campaignNotice = this.renderCampaignNotice();
      return `<main class="sm-shell"><div class="sm-wrap">
        <header class="sm-head"><a class="sm-brand" href="/">${this.brandMark()}</a>
          <p class="sm-eyebrow">Mesterregisztráció · adatlap-előkészítés</p>
          <h1>Mutassa meg, amit jól csinál.</h1>
          <p>Először igazolja az e-mail-címét, majd készítsen privát adatlap-piszkozatot. A beküldés nem aktivál fizetős csomagot vagy nyilvános hirdetést.</p>
          <div class="sm-header-actions">${state.account ? `Bejelentkezve: <strong>${escapeHtml(state.account.email || "mesterfiók")}</strong>` : "Már van fiókja?"}${authNavigation}</div>
        </header>
        ${globalNotice}
        ${pausedNotice}
        ${applicationNotice}
        ${campaignNotice}
        ${state.step > 0 ? `<nav class="sm-progress" aria-label="Regisztráció lépései">${FLOW.map((label, index) =>
          `<div class="sm-progress-item${state.step === index ? " is-current" : state.step > index ? " is-done" : ""}"${state.step === index ? ' aria-current="step"' : ""}>
            <span class="sm-progress-num">${String(index + 1).padStart(2, "0")}</span><span class="sm-progress-label">${label}</span>
          </div>`).join("")}</nav>` : ""}
        <section class="sm-card">
          <div class="sm-card-top"><p class="sm-kicker">${state.preview ? "Előnézeti mód · nincs mentés" : state.account ? "Privát vállalkozási adatlap" : "Biztonságos e-mailes azonosítás"}</p>
            <h2 tabindex="-1">${this.stepTitle()}</h2><p>${this.stepSubtitle()}</p></div>
          <form data-sm-form novalidate>
            <div class="sm-content">${previewNotice}${accountNotice}${message}${videoWarning}${error}${planDialog}${this.stepContent()}</div>
            ${this.renderFooter()}
          </form>
        </section>
        <p class="sm-footnote" style="color:#cad5e6;text-align:center;margin-top:15px">A belépés és jelszó-visszaállítás ezen az űrlapon, külön és biztonságos fiókműveletként érhető el.</p>
      </div></main>`;
    }

    stepTitle() {
      if (this.state.step === 0) {
        if (this.state.authMode === "login") return "Belépés mesterfiókba";
        if (this.state.authMode === "reset-request") return "Elfelejtett jelszó";
        if (this.state.authMode === "reset") return "Új jelszó beállítása";
        if (this.state.authMode === "reset-sent") return "Ellenőrizze az e-mailjét";
        return this.state.token ? "Fiók létrehozása" : this.state.emailSent ? "Ellenőrizze az e-mailjét" : "Kezdje az e-mail-címével";
      }
      return ["", "Privát vállalkozási és számlázási adatok", "A hirdetés külön megadott nyilvános adatai", "Képek és videó-hozzájárulás", "Válasszon csomagot", "Piszkozat és kérelem áttekintése"][this.state.step];
    }

    stepSubtitle() {
      if (this.state.step === 0 && this.state.authMode === "login") return "E-mail-címmel és jelszóval léphet be meglévő mesterfiókjába.";
      if (this.state.step === 0 && this.state.authMode === "reset-request") return "Adja meg a fiókjához tartozó e-mail-címet. A válasz minden esetben azonos, a fiók létezését nem árulja el.";
      if (this.state.step === 0 && this.state.authMode === "reset") return "Állítson be új jelszót a levélben kapott, egyszer használható hivatkozással.";
      if (this.state.step === 0 && this.state.authMode === "reset-sent") return "Ha a megadott címhez tartozik fiók, e-mailben elküldtük a további teendőket.";
      if (this.state.step === 0 && !this.state.token) return "A regisztrációs link egyszer használható és lejáró. A link megnyitása nem aktivál nyilvános profilt.";
      if (this.state.step === 0 && this.state.token) return "A levélben kapott hivatkozás igazolta az e-mail-címet. Adja meg az új fiók belépési adatait.";
      return ["", "Ezek belső regisztrációs adatok. A regisztrációs és számlázási e-mail nem lesz automatikusan a hirdetés e-mail-címe.", "Adja meg külön a hirdetés nevét, címét, telefonjait, nyilvános e-mail-címét, kategóriáit és bemutatkozását. A képek után következik a csomagválasztás.", "A logó opcionális; legfeljebb 8 képet adhat meg. Ezután választhat csomagot. A videós hozzájárulások külön-külön állíthatók.", "Az adatok és képek megadása után választhat csomagot. Ajándékkeret esetén kizárólag a Profi választható; minden csomagleírás megmarad. A választás még nem aktiválás.", "A piszkozat mentése privát. Külön gombbal küldheti tulajdonosi ellenőrzésre; ez nem jelent automatikus jóváhagyást vagy aktiválást."][this.state.step];
    }

    stepContent() {
      if (this.state.step === 0) return this.renderIdentity();
      if (this.state.step === 1) return this.renderBusiness();
      if (this.state.step === 2) return this.renderListings();
      if (this.state.step === 3) return this.renderMedia();
      if (this.state.step === 4) return this.renderPlans();
      return this.renderReview();
    }

    renderIdentity() {
      if (this.state.preview) return `<div class="sm-notice">Az előnézet közvetlenül a vállalkozási adatokkal indul. A fiókazonosítási mezők nem látszanak, és nincs kitalált felhasználóazonosság.</div>`;
      if (this.state.authMode === "login") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">E-mail-cím <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="username" value="${attr(this.state.email)}" placeholder="nev@vallalkozas.hu">
        </label>
        <label class="sm-field sm-field--wide">Jelszó <span aria-hidden="true">*</span>
          <input class="sm-control" name="password" type="password" required autocomplete="current-password">
        </label>
      </div><p class="sm-footnote">A belépési adatokat csak a biztonságos belépési kérés használja; piszkozatba vagy böngészőtárhelyre nem kerülnek.</p>`;
      if (this.state.authMode === "reset-request") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Fiók e-mail-címe <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nev@vallalkozas.hu">
          <small>A válasz nem árulja el, hogy létezik-e ilyen fiók.</small>
        </label>
      </div>`;
      if (this.state.authMode === "reset") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Új jelszó <span aria-hidden="true">*</span>
          <input class="sm-control" name="password" type="password" required minlength="10" autocomplete="new-password">
          <small>Legalább 10 karakter.</small>
        </label>
        <label class="sm-field sm-field--wide">Új jelszó ismétlése <span aria-hidden="true">*</span>
          <input class="sm-control" name="passwordConfirm" type="password" required minlength="10" autocomplete="new-password">
        </label>
      </div><p class="sm-footnote">A visszaállító token az URL-ből eltávolítva, csak a művelet idejére, memóriában marad.</p>`;
      if (this.state.authMode === "reset-sent") return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">Ellenőrizze a postaládáját és a levélszemét mappát. Ha fiókja van a megadott címen, a levélben lévő linkkel állíthat be új jelszót.</p>`;
      if (this.state.token) return `<div class="sm-grid">
        ${this.field("Felhasználónév", "identity.username", "", { required: true, autocomplete: "username", wide: true, placeholder: "Válasszon felhasználónevet" }).replace('data-model="identity.username"', 'name="username"')}
        <label class="sm-field">Jelszó <span aria-hidden="true">*</span><input class="sm-control" type="password" name="password" required minlength="10" autocomplete="new-password"><small>Legalább 10 karakter.</small></label>
        <label class="sm-field">Jelszó ismétlése <span aria-hidden="true">*</span><input class="sm-control" type="password" name="passwordConfirm" required minlength="10" autocomplete="new-password"></label>
      </div><p class="sm-footnote">A jelszó csak a memóriában marad a fiók létrehozásáig; soha nem kerül a piszkozatba vagy a böngésző tárhelyére.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Űrlap megtekintése mentés nélkül</button>`;
      if (this.state.emailSent) return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">A hivatkozás megnyitása után ezen az oldalon állíthatja be felhasználónevét és jelszavát. A link lejár és egyszer használható.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Űrlap megtekintése mentés nélkül</button>`;
      return `<div class="sm-grid"><label class="sm-field sm-field--wide">E-mail-cím <span aria-hidden="true">*</span>
        <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nev@vallalkozas.hu">
        <small>Először csak az e-mailes ellenőrzés történik. Céges és számlázási adatot később kérünk.</small></label></div>
        <div class="sm-inline-actions" style="margin-top:19px"><button class="sm-btn sm-btn--secondary" type="button" data-action="preview">Űrlap megtekintése mentés nélkül</button></div>`;
    }

    renderBusiness() {
      const business = this.state.draft.business;
      return `<div class="sm-notice sm-notice--blue">Külön tárolt belső adat. A céges adószám és a számlázási cím nem jelenik meg a nyilvános adatlapokon.</div>
        <h3 class="sm-section-title">Vállalkozás</h3><div class="sm-grid">
        ${this.field("Cégnév / vállalkozás neve", "business.companyName", business.companyName, { required: true, wide: true, autocomplete: "organization" })}
        ${this.field("Cím", "business.address", business.address, { required: true, autocomplete: "street-address" })}
        ${this.field("Irányítószám", "business.zip", business.zip, { required: true, autocomplete: "postal-code" })}
        ${this.field("Település", "business.city", business.city, { required: true, autocomplete: "address-level2" })}
        ${this.field("Adószám", "business.taxNumber", business.taxNumber, { required: true, autocomplete: "off" })}
        ${this.field("Hivatalos, bejelentett cím", "business.registeredAddress", business.registeredAddress, { required: true, wide: true, autocomplete: "street-address" })}
        ${this.field("Hivatalos telefonszám", "business.officialPhone", business.officialPhone, { type: "tel", required: true, autocomplete: "tel" })}
        ${this.phoneFields(business, "business")}
        ${this.field("WhatsApp-szám", "business.whatsapp", business.whatsapp, { type: "tel" })}
        ${this.field("Viber-szám", "business.viber", business.viber, { type: "tel" })}
        </div>
        <h3 class="sm-section-title">Számlázás</h3><div class="sm-grid">
        ${this.field("Számlázási cím", "business.billingAddress", business.billingAddress, { wide: true, autocomplete: "street-address" })}
        ${this.field("Számlafogadó e-mail-cím", "business.billingEmail", business.billingEmail, { type: "email", autocomplete: "email" })}
        </div>
        ${this.renderVideoConsent("intro")}
        <section class="sm-terms" aria-labelledby="sm-terms-heading">
          <p class="sm-kicker">Kötelező elfogadás · a csomagok előtt</p>
          <h3 id="sm-terms-heading">Működés, felelősség és fizetési feltételek</h3>
          <ul>
            <li>A regisztráció, a piszkozat mentése és a kérelem beküldése nem aktivál csomagot, nem hoz létre nyilvános hirdetést és nem jelent tulajdonosi jóváhagyást. A tulajdonos ellenőrzi a beküldött adatokat; nyilvános megjelenés csak külön jóváhagyást követően történhet.</li>
            <li>A mester vállalja a pontos, ellenőrizhető vállalkozási adatokat és a valós, jogszerű hirdetéseket. Vállalt munka el nem végzése, veszélyes vagy súlyosan hibás munkavégzés, fizetési visszaélés, megtévesztő adatok, illetve fenyegető vagy zaklató magatartás miatt a hozzáférés felülvizsgálható, ideiglenesen felfüggeszthető vagy indokolt esetben kizárható.</li>
            <li>Kizárás esetén a befizetett díj visszatérítése nem jár, kivéve, ha azt kötelező jogszabály vagy egyedi megállapodás előírja. Ez a feltétel nem korlátozza a kötelező fogyasztói és egyéb jogszabályi jogokat.</li>
            <li>Üzemzavar vagy leállás esetén törekszünk a szolgáltatás mielőbbi helyreállítására; folyamatos rendelkezésre állást vagy garantált helyreállítási határidőt nem ígérünk.</li>
            <li>A fizetős csomag díja és számlázása csak a vállalkozás létrejöttét és a vonatkozó feltételek véglegesítését követően, külön tájékoztatással állapítható meg. Ezen az oldalon nincs díjfizetés, és a vállalkozás létrejötte előtt nem ígérünk számla kiállítását.</li>
          </ul>
          <label class="sm-check sm-terms-check"><input type="checkbox" required data-terms-accepted data-model="terms.accepted"${this.state.draft.terms.accepted ? " checked" : ""}>
            Elolvastam és elfogadom a fenti feltételeket. Tudomásul veszem, hogy a beküldött regisztráció tulajdonosi ellenőrzésre vár.</label>
        </section>`;
    }

    renderVideoConsent(idPrefix) {
      const video = this.state.draft.video;
      return `<h3 class="sm-section-title">Videós tájékoztatás és hozzájárulás</h3>
        <p class="sm-help">A szakmai adatlap alapján privát videóelőnézet készíthető. A videó nem kerül automatikusan közzétételre; a közösségi felületeken történő megosztás külön döntés.</p>
        <label class="sm-check sm-video-consent"><input type="checkbox" data-model="video.mediaConsent"${video.mediaConsent ? " checked" : ""}>
          Hozzájárulok, hogy a megadott képeimből privát videóelőnézet készüljön a fiókomban.</label>
        <label class="sm-check sm-video-comment-consent"><input type="checkbox" data-model="video.commentConsent"${video.commentConsent ? " checked" : ""}>
          Külön hozzájárulok a videóhoz választott hozzászólási beállítás használatához, ha egy videó közzétételét külön jóváhagyom.</label>
        <div class="sm-check-list">
          ${["facebook", "tiktok", "instagram", "youtube"].map((platform) => `<label class="sm-check"><input type="checkbox" data-model="video.${platform}"${video[platform] ? " checked" : ""}>
            Engedélyezem, hogy a Szakmester.hu a nyilvános adatlapomból készített videót a ${platform === "facebook" ? "Facebook-oldalán" : platform[0].toUpperCase() + platform.slice(1)} felületén is közzétegye.</label>`).join("")}
        </div>
        <label class="sm-field sm-music-style">Zenei hangulat
          <select class="sm-control" data-model="video.musicStyle" aria-label="Alapértelmezett zenei hangulat">
            ${[
              ["modern_pop", "Modern pop"], ["acoustic", "Akusztikus"], ["jazz", "Jazz"],
              ["soul", "Soul"], ["dynamic", "Dinamikus"], ["afro", "Afro"], ["traditional", "Hagyományos"],
            ].map(([value, label]) => `<option value="${value}"${video.musicStyle === value ? " selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
        <label class="sm-field" style="max-width:360px;margin-top:18px">Hozzászólások a videón <span aria-hidden="true">*</span>
          <select class="sm-control" data-model="video.comments" required><option value=""${video.comments === "" ? " selected" : ""}>Válasszon…</option><option value="allow"${video.comments === "allow" ? " selected" : ""}>Hozzászólások engedélyezése</option><option value="disable"${video.comments === "disable" ? " selected" : ""}>Hozzászólások nélkül</option></select>
        </label>
        <p class="sm-footnote">A hozzászólási beállítás önmagában nem jelent közzétételi engedélyt. A közösségi közzététel minden esetben külön döntés.</p>
        <p class="sm-footnote">${idPrefix === "intro" ? "A hozzájárulások bármikor szerkeszthetők a média lépésben. Nincs előre bejelölt platform." : ""}</p>`;
    }

    renderPlans() {
      const chosen = this.state.draft.plan;
      const giftOnly = this.state.campaign?.giftAvailable === true;
      return `<div class="sm-notice">A három állandó csomag időtartama 12 hónap. A konkrét árak és csomagváltás elszámolása nincs jóváhagyva; nem számolunk vagy tüntetünk fel kitalált díjat. Másik csomag egy hónap után kérhető, a pontos váltási feltételek egyeztetendők.</div>
        ${giftOnly ? `<div class="sm-notice sm-notice--blue"><strong>Ajándék Profi · 6 hónap:</strong> Az érvényesség kizárólag a tulajdonosi jóváhagyás és tényleges aktiválás napján kezdődik. A keret csak jóváhagyáskor fogy. A függőben lévő kérelem nem foglal helyet. Az ajándékkeret ideje alatt kizárólag a Profi választható; nagyobb csomag ügyében a honlapon feltüntetett hivatalos tájékoztatási címen érdeklődhet. ${Number.isFinite(Number(this.state.campaign?.remaining)) ? `Jelzett fennmaradó keret: ${escapeHtml(this.state.campaign.remaining)}.` : ""}</div>` : ""}
        <div class="sm-choice-grid">${Object.entries(PLANS).map(([slug, item]) => `<button type="button" class="sm-choice${giftOnly && slug !== "profi" ? " is-unavailable" : ""}" data-action="select-plan" data-plan="${slug}" aria-pressed="${chosen === slug}"${giftOnly && slug !== "profi" ? " disabled" : ""}>
          <span class="sm-choice-title">${item.name}</span><span class="sm-choice-meta">${giftOnly && slug === "profi" ? "6 hónap · ajándék az aktiválástól" : "12 hónapos csomag"}</span>
          <span class="sm-choice-desc">${item.description}</span><span class="sm-choice-desc" style="margin-top:7px">Legfeljebb ${item.categories} kategória · ${slug === "minimalista" ? "csak HU" : slug === "profi" ? "HU + 3 ország" : "minden felsorolt ország"}</span>
          <span class="sm-choice-desc" style="margin-top:6px">${slug === "minimalista" ? "Egy választott közösségi oldal." : "Facebook, Instagram, TikTok és YouTube; több WhatsApp- és Viber-elérhetőség."} · legfeljebb 8 kép és videós hozzájárulási lehetőség.</span>
          ${slug === "maximalista" ? `<span class="sm-choice-desc" style="margin-top:6px">50 webshoptermék vállalkozásonként, közös országos kerettel.</span>` : ""}
          <span class="sm-choice-mark">${giftOnly && slug === "profi" ? "6 hónapos ajándék Profi · jóváhagyás után" : chosen === slug ? "Kiválasztva" : giftOnly ? "Jelenleg nem választható" : "Ezt választom"}</span>
        </button>`).join("")}</div>
        <div class="sm-notice sm-notice--blue"><strong>${planName(chosen)}</strong> esetén a kategóriakeretet jelenleg adatlap-űrlaponként ellenőrizzük. Hogy a 6/12 keret országonkénti vagy vállalkozásra összesített legyen, még egyeztetés alatt áll.</div>
        ${chosen === "maximalista" ? `<p class="sm-help">A Maximalista csomag tájékoztatója 50 webshopterméket említ vállalkozásonként, közös országos keretben. A termékfeltöltés és moderálás nem része ennek a regisztrációnak. <a class="sm-link" href="/webshop">Webshop tájékoztató</a>.</p>` : ""}
        ${this.state.showPlanConflict ? "" : ""}`;
    }

    renderListings() {
      const draft = this.state.draft;
      const plan = PLANS[draft.plan];
      const chosen = new Set(draft.listings.map((item) => item.country));
      const supported = COUNTRIES.filter((country) => country.code === "HU" || chosen.has(country.code) || draft.plan === "maximalista" || draft.plan === "profi");
      const listing = this.listing || blankListing("HU");
      const planCountries = COUNTRIES.filter((country) => country.code !== "HU" && !chosen.has(country.code) &&
        (draft.plan === "maximalista" || draft.plan === "profi"));
      const addOptions = planCountries;
      return `<div class="sm-notice sm-notice--blue">A magyar adatlap mellett ${plan.countries === 0 ? "ebben a csomagban nincs további országos adatlap." : plan.countries === 3 ? "legfeljebb 3 további ország adható hozzá." : "az összes elérhető további ország kiválasztható."} Minden országnak saját címe, telefonszáma, kategóriája és helyi nyelvű bemutatkozása van.</div>
        <div class="sm-grid">
          <label class="sm-field">További ország hozzáadása<select class="sm-control" id="sm-add-country">
            <option value="">Válasszon országot…</option>${addOptions.map((country) => `<option value="${country.code}">${country.name}</option>`).join("")}
          </select></label><div><button type="button" class="sm-btn sm-btn--quiet" data-action="add-country">Ország hozzáadása</button></div>
          <div class="sm-field"><span>Országok</span><div class="sm-check-list">${supported.map((country) => `<label class="sm-check"><input type="checkbox" data-country-select="${country.code}"${chosen.has(country.code) ? " checked" : ""}${country.code === "HU" ? " disabled" : ""}>${country.name}</label>`).join("")}</div></div>
        </div>
        <div class="sm-country-tabs" role="tablist" aria-label="Szerkesztendő adatlap">${draft.listings.map((row) => {
          const country = countryByCode(row.country);
          return `<span class="sm-country-tab-wrap"><button type="button" class="sm-country-tab" role="tab" aria-selected="${row.country === this.state.activeCountry}" aria-pressed="${row.country === this.state.activeCountry}" data-action="select-listing" data-country="${row.country}">${country.name}</button>${row.country !== "HU" ? `<button type="button" class="sm-remove-country" data-action="remove-country" data-country="${row.country}" aria-label="${country.name} adatlap eltávolítása">×</button>` : ""}</span>`;
        }).join("")}</div>
        ${this.renderListing(listing)}
        <p class="sm-footnote">A külföldi régiók neveit saját maga adhatja meg; itt nem ajánlunk fel kitalált megye- vagy régiólistát. A bemutatkozást a kiválasztott országban használt nyelven kell megírni (${countryByCode(listing.country).language}).</p>`;
    }

    renderListing(listing) {
      const code = listing.country;
      const prefix = `listings.${code}`;
      const foreignCompany = listing.foreignCompany || {};
      return `<section aria-label="${escapeHtml(countryByCode(code).name)} nyilvános adatlap">
        <div class="sm-country-summary"><h3 class="sm-section-title" style="margin:0;padding:0;border:0">${countryByCode(code).name} · nyilvános adatlap</h3><span class="sm-pill">Külön adatlap</span></div>
        ${code !== "HU" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="copy-address">Magyarországi cím átvétele</button><p class="sm-help">A cím másolása csak mostani mezőkitöltés. A két ország címe ezután egymástól függetlenül szerkeszthető.</p>` : ""}
        ${code !== "HU" ? `<section class="sm-foreign-business"><h4>Helyi vállalkozási kapcsolat · privát ellenőrzési adat</h4>
          <label class="sm-field">Kapcsolat típusa<select class="sm-control" data-model="${prefix}.businessRelationship">
            <option value="domestic"${listing.businessRelationship === "domestic" ? " selected" : ""}>Hazai vállalkozás hirdetése ebben az országban</option>
            <option value="branch"${listing.businessRelationship === "branch" ? " selected" : ""}>Kirendeltség</option>
            <option value="subsidiary"${listing.businessRelationship === "subsidiary" ? " selected" : ""}>Leányvállalat</option>
            <option value="separate-owned-company"${listing.businessRelationship === "separate-owned-company" ? " selected" : ""}>Külön saját vállalkozás</option>
          </select><small>Külföldi hirdetéshez nem szükséges helyi vállalkozás. A külön cég adatai nem írják felül a hazai vállalkozás adatait.</small></label>
          ${listing.businessRelationship !== "domestic" ? `<div class="sm-grid sm-foreign-company-fields">
            ${this.field("Kirendeltség / vállalkozás neve", `${prefix}.foreignCompany.companyName`, foreignCompany.companyName, { autocomplete: "organization" })}
            ${this.field("Helyi adóazonosító", `${prefix}.foreignCompany.taxNumber`, foreignCompany.taxNumber)}
            ${this.field("Helyi hivatalos cím", `${prefix}.foreignCompany.address`, foreignCompany.address, { wide: true })}
            ${this.field("Helyi telefonszám", `${prefix}.foreignCompany.phone`, foreignCompany.phone, { type: "tel" })}
          </div>` : ""}
        </section>` : ""}
        <div class="sm-grid" style="margin-top:16px">
          ${this.field("Megjelenő vállalkozásnév", `${prefix}.displayName`, listing.displayName, { required: true, wide: true })}
          ${this.field("Utca", `${prefix}.street`, listing.street, { required: true })}
          ${this.field("Házszám", `${prefix}.houseNumber`, listing.houseNumber, { required: true })}
          ${this.field(code === "HU" ? "Kerület (ha releváns)" : "Helyi városrész / körzet (ha van)", `${prefix}.district`, listing.district)}
          ${this.field("Irányítószám", `${prefix}.zip`, listing.zip, { required: true, autocomplete: "postal-code" })}
          ${this.field("Település", `${prefix}.city`, listing.city, { required: true, autocomplete: "address-level2" })}
          ${this.field("Telephely megye / tartomány (képfájlnévhez)", `${prefix}.province`, listing.province || "", { autocomplete: "address-level1" })}
          ${this.field("Címkiegészítés (opcionális)", `${prefix}.address`, listing.address, { wide: true, help: "Például épület, emelet vagy egyéb címrészlet." })}
          ${this.phoneFields(listing, "listing", code)}
          ${this.field("WhatsApp-szám", `${prefix}.whatsapp`, listing.whatsapp, { type: "tel" })}
          ${this.field("Viber-szám", `${prefix}.viber`, listing.viber, { type: "tel" })}
        ${this.field("Weboldal", `${prefix}.website`, listing.website, { type: "url", placeholder: "https://…" })}
          ${this.field("Munkaidő", `${prefix}.workingHours`, listing.workingHours, { wide: true, placeholder: "Például H–P 8:00–17:00" })}
          ${this.field("Messenger-hivatkozás", `${prefix}.messenger`, listing.messenger || "", { type: "url", wide: true, placeholder: "https://m.me/…" })}
          ${this.field("Nyilvános céges hely / térképes cím", `${prefix}.publicAddress`, listing.publicAddress || "", { wide: true, help: "Csak azt a helyet adja meg, amelyet a nyilvános hirdetésen is meg szeretne mutatni. A számlázási címet nem másoljuk át." })}
          ${this.field("Céges Google Maps-adatlap", `${prefix}.googlePlaceUrl`, listing.googlePlaceUrl || "", { type: "url", wide: true, placeholder: "https://maps.google.com/…" })}
          <label class="sm-check"><input type="checkbox" data-model="${attr(prefix)}.googleConsent"${listing.googleConsent === true ? " checked" : ""}>Hozzájárulok a megadott céges Google-hely és a hitelesen elérhető Google-értékelés megjelenítéséhez a nyilvános hirdetésemen. A térkép a látogató külön kattintása után töltődik be.</label>
          ${this.field("Üzenetek fogadó e-mail-címe (privát)", `${prefix}.messageEmail`, listing.messageEmail, { type: "email", wide: true, help: "Az érdeklődők üzenetei ide érkezhetnek; ez az e-mail nem lesz nyilvános." })}
        </div>
        <h3 class="sm-section-title">Közösségi oldalak</h3>${this.socialFields(listing)}
        <h3 class="sm-section-title">Bemutatkozás · ${countryByCode(code).language}</h3>
        <div class="sm-grid">${this.textarea("Rövid bemutatkozás", `${prefix}.shortBio`, listing.shortBio, 500)}
          ${this.textarea("Hosszú bemutatkozás", `${prefix}.longBio`, listing.longBio, 3000)}</div>
        <h3 class="sm-section-title">Megjelenési terület</h3>
        ${code === "HU" ? this.renderHuRegions(listing, prefix) : this.renderForeignRegions(listing, prefix)}
        <h3 class="sm-section-title">Szakmakategóriák és alkategóriák</h3>
        <p class="sm-help">Válasszon legfeljebb ${PLANS[this.state.draft.plan].categories} kategóriát ezen az adatlap-űrlapon; a kijelölt kategória összes élő alkategóriája elérhető, külön darabszámkorlát nélkül. A csomagkeret teljes hatóköre egyeztetés alatt.</p>
        ${this.renderCategoryList(listing)}
      </section>`;
    }

    renderHuRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-HU" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? " checked" : ""}>Minden magyarországi megye és Budapest</label>
        <label class="sm-check"><input type="radio" name="sm-region-HU" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? " checked" : ""}>Csak az általam kiválasztott megyék / régiók</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-category-list">${HU_REGIONS.map((region) => `<label class="sm-check sm-category-item"><input type="checkbox" data-model="${prefix}.regions" value="${attr(region)}"${listing.regions.includes(region) ? " checked" : ""}>${region}</label>`).join("")}</div>` : ""}`;
    }

    renderForeignRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? " checked" : ""}>Minden általam kiszolgált régió ebben az országban</label>
        <label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? " checked" : ""}>Saját magam adom meg a régiók neveit</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-grid" style="margin-top:12px">${(listing.regions.length ? listing.regions : [""]).map((region, index) => `<div class="sm-repeat-row"><label class="sm-field">Régió / megye neve ${index + 1}<input class="sm-control" data-region-input="${listing.country}" data-index="${index}" value="${attr(region)}" placeholder="Saját megnevezés"></label>
          ${listing.regions.length > 1 ? `<button type="button" class="sm-btn sm-btn--quiet sm-btn--danger" data-action="remove-region" data-country="${listing.country}" data-index="${index}">Eltávolítás</button>` : ""}</div>`).join("")}
          <button type="button" class="sm-btn sm-btn--quiet" data-action="add-region" data-country="${listing.country}">+ Régió hozzáadása</button></div>
          <p class="sm-help">Nincs előre megadott régiólista. Írja be azokat a régióneveket, amelyeket valóban szeretne megadni.</p>` : ""}`;
    }

    renderCategoryList(listing) {
      if (this.state.categoriesState === "loading") return `<div class="sm-loading" role="status">Az élő szakmakategóriák betöltése…<div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>`;
      if (this.state.categoriesState === "error") return `<div class="sm-notice sm-notice--error" role="alert">A kategóriák nem tölthetők be: ${escapeHtml(this.state.categoriesError || "szolgáltatási hiba")} <button class="sm-btn sm-btn--quiet" type="button" data-action="retry-categories">Újrapróbálom</button></div>`;
      return `<div class="sm-category-list">${this.state.categories.map((category) => {
        const checked = listing.categorySlugs.includes(category.slug);
        const sub = this.state.subcategories[category.slug];
        return `<label class="sm-category-item"><input type="checkbox" data-category-country="${listing.country}" data-category-slug="${attr(category.slug)}"${checked ? " checked" : ""}>${escapeHtml(category.name)}</label>
          ${checked ? `<div class="sm-subcats"><h4>${escapeHtml(category.name)} · alkategóriák</h4>
            ${!sub || sub.status === "loading" ? `<div class="sm-loading" role="status">Az alkategóriák betöltése…<div class="sm-skeleton"></div></div>`
              : sub.status === "error" ? `<div class="sm-notice sm-notice--error" role="alert">${escapeHtml(sub.message)} <button type="button" class="sm-btn sm-btn--quiet" data-action="retry-subcategories" data-slug="${attr(category.slug)}">Újrapróbálom</button></div>`
                : sub.items.length ? `<div class="sm-subcat-grid">${sub.items.map((item) => `<label class="sm-check"><input type="checkbox" data-subcategory-country="${listing.country}" data-subcategory-parent="${attr(category.slug)}" data-subcategory-slug="${attr(item.slug)}"${listing.subcategories.some((selected) => selected.parentSlug === category.slug && selected.slug === item.slug) ? " checked" : ""}>${escapeHtml(item.name)}</label>`).join("")}</div>`
                  : `<p class="sm-help">Ehhez a kategóriához jelenleg nincs élő alkategória.</p>`}
          </div>` : ""}`;
      }).join("")}</div>`;
    }

    renderMedia() {
      const photos = this.state.media.concat(this.state.localMedia);
      return `<div class="sm-notice sm-notice--blue">A képek webes megjelenítésre optimalizált formában kerülnek kezelésre. Egy opcionális logó és legfeljebb 8 fénykép adható hozzá. Engedélyezett: JPEG, PNG, WebP; maximum 8 MB fájlonként. SVG és más fájltípus tiltott.</div>
        <div class="sm-grid">
          <div class="sm-field sm-field--wide">Logó <span class="sm-help">Opcionális, egy fájl. Ha nincs logója, hagyja üresen.</span>
            <div class="sm-upload-box"><label for="sm-upload-logo">Logófájl kiválasztása</label><input id="sm-upload-logo" data-media-file="logo" type="file" accept="image/jpeg,image/png,image/webp"></div></div>
          <div class="sm-field sm-field--wide">Munkákról készült képek <span class="sm-help">Már hozzáadva: ${photos.filter((item) => item.kind === "photo").length} / 8</span>
            <div class="sm-upload-box"><label for="sm-upload-photo">Képek kiválasztása</label><input id="sm-upload-photo" data-media-file="photo" type="file" accept="image/jpeg,image/png,image/webp" multiple></div></div>
        </div>
        ${photos.length ? `<div class="sm-media-grid">${photos.map((item) => `<figure class="sm-media"><img src="${attr(item.url)}" alt="${item.kind === "logo" ? "Vállalkozás logója" : "Munkáról készült kép"}" loading="lazy"><figcaption>${item.kind === "logo" ? "Logó" : item.name ? `Csak helyi előnézet · ${escapeHtml(item.name)}` : "Fénykép"}</figcaption>
          <button type="button" data-action="remove-media" data-id="${attr(item.id)}" data-kind="${item.kind}" aria-label="Kép eltávolítása">×</button></figure>`).join("")}</div>` : `<div class="sm-loading" style="margin-top:12px">Még nincs feltöltött kép. A logóhely üresen marad, ha nem ad meg logót.</div>`}
        ${this.state.localMedia.length ? `<p class="sm-notice sm-notice--error">A helyi előnézeti képek nem kerülnek a piszkozatba, és bezáráskor törlődnek.</p>` : ""}
        ${this.renderVideoConsent("media")}
        <h3 class="sm-section-title">Későbbi tartalmak</h3><p class="sm-help">A közösségi képek importját vagy beágyazását nem ígérjük; tetszőleges platformtartalmat nem töltünk le. Ebben a regisztrációban nincs videógenerálás vagy promóciós publikálás.</p>`;
    }

    renderReview() {
      const draft = this.state.draft;
      const categoryName = (slug) => this.state.categories.find((item) => item.slug === slug)?.name || slug;
      return `<div class="sm-notice">A privát piszkozat mentése és a külön jelentkezés-beküldés két külön művelet. A beküldés után a tulajdonos ellenőrzi a jelentkezést. Nincs automatikus aktiválás vagy nyilvános közzététel.</div>
        ${this.state.preview ? `<div class="sm-notice sm-notice--error"><strong>Előnézeti mód:</strong> az alábbi adatok nem menthetők és nem kerülnek beküldésre. Az előnézet működésének kipróbálásához az űrlap mezői érvényesítve vannak. ${this.state.account ? "A fiókazonosítás valós, de mentés nem történik." : "Nincs bejelentkezett fiók."}</div>` : ""}
        <div class="sm-review-list">
          <section class="sm-review-block"><div class="sm-review-head"><h3>1. Vállalkozás és számlázás · privát</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="1">Szerkesztés</button></div>
            <p><strong>Vállalkozás:</strong> ${escapeHtml(draft.business.companyName || "Nincs megadva")}</p><p><strong>Belső cím:</strong> ${escapeHtml([draft.business.address, draft.business.zip, draft.business.city].filter(Boolean).join(", ") || "Nincs megadva")}</p>
            <p><strong>Adószám:</strong> ${draft.business.taxNumber ? "megadva (privát)" : "nincs megadva"} · <strong>Hivatalos cím:</strong> ${draft.business.registeredAddress ? "megadva (privát)" : "nincs megadva"}</p>
            <p><strong>Számlázási e-mail:</strong> ${draft.business.billingEmail ? "megadva (privát)" : "nincs megadva"}</p></section>
          <section class="sm-review-block"><div class="sm-review-head"><h3>Csomag</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="4">Szerkesztés</button></div>
            <p><strong>${planName(draft.plan)}</strong> · ${this.state.campaign?.giftAvailable === true ? "6 hónapos ajándék, csak jóváhagyás és aktiválás után" : "12 hónapos tájékoztató időtartam"} · ár még nincs jóváhagyva.</p><p>Legfeljebb ${PLANS[draft.plan].categories} kategória / adatlap-űrlap; keretszámítási hatókör egyeztetés alatt. ${selectedListingCount(draft)} további ország kiválasztva.</p></section>
          ${draft.listings.map((listing) => `<section class="sm-review-block"><div class="sm-review-head"><h3>${escapeHtml(countryByCode(listing.country).name)} · nyilvános adatlap</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-country" data-country="${listing.country}">Szerkesztés</button></div>
            <p><strong>Megjelenő név:</strong> ${escapeHtml(listing.displayName || "Nincs megadva")}</p>
            ${listing.country !== "HU" ? `<p><strong>Vállalkozási kapcsolat:</strong> ${escapeHtml(({ domestic: "Hazai vállalkozás adatai", branch: "Kirendeltség", subsidiary: "Leányvállalat", "separate-owned-company": "Külön saját vállalkozás" })[listing.businessRelationship] || "Hazai vállalkozás adatai")}${listing.foreignCompany?.companyName ? ` · ${escapeHtml(listing.foreignCompany.companyName)}` : ""}</p>` : ""}
            <p><strong>Cím:</strong> ${escapeHtml([listing.street, listing.houseNumber, listing.district, listing.zip, listing.city, listing.address].filter(Boolean).join(", ") || "Nincs megadva")}</p>
            <p><strong>Telefon:</strong> ${escapeHtml(listing.phones.filter(Boolean).join(", ") || "Nincs megadva")} · <strong>Üzenetfogadó e-mail:</strong> ${listing.messageEmail ? "megadva (privát)" : "nincs megadva"}</p>
            <p><strong>Kategóriák:</strong> ${escapeHtml(listing.categorySlugs.map(categoryName).join(", ") || "Nincs kiválasztva")}</p>
            <p><strong>Alkategóriák:</strong> ${listing.subcategories.length} kiválasztva · <strong>Bemutatkozás:</strong> ${listing.shortBio.length} / 500 és ${listing.longBio.length} / 3000 karakter</p></section>`).join("")}
          <section class="sm-review-block"><div class="sm-review-head"><h3>Média és hozzájárulások</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="3">Szerkesztés</button></div>
            <p><strong>Feltöltött logó:</strong> ${this.state.media.some((item) => item.kind === "logo") ? "1" : "nincs"} · <strong>Fényképek:</strong> ${this.state.media.filter((item) => item.kind === "photo").length}</p>
            <p><strong>Videóközzétételi platformok:</strong> ${["facebook", "tiktok", "instagram", "youtube"].filter((name) => draft.video[name]).join(", ") || "nincs engedélyezett platform"} · <strong>Kommentek:</strong> ${draft.video.comments === "disable" ? "nélkül" : "engedélyezve"}</p>
            <p><strong>Privát videóelőnézet:</strong> ${draft.video.mediaConsent ? "engedélyezve" : "nincs engedélyezve"} · <strong>Zenei hangulat:</strong> ${escapeHtml(({
              modern_pop: "Modern pop", acoustic: "Akusztikus", jazz: "Jazz", soul: "Soul", dynamic: "Dinamikus", afro: "Afro", traditional: "Hagyományos",
            })[draft.video.musicStyle] || "Modern pop")}</p>
            <p><strong>Hozzászólási beállítás külön hozzájárulása:</strong> ${draft.video.commentConsent ? "megadva" : "nincs megadva"}</p>
            <p>Videó ebből az űrlapból nem kerül automatikusan közzétételre. <strong>Megosztás kikapcsolva:</strong> minden közösségi közzététel külön döntést igényel.</p></section>
        </div>
        ${this.state.account && this.state.account.verified && !this.state.preview
          ? `<section class="sm-private-video-link"><div><span class="sm-private-video-kicker">Privát videóműhely</span><strong>Készítsen elő egy márkázott videóelőnézetet</strong><p>A videó a fiókjában marad, amíg Ön külön nem hagyja jóvá.</p></div><a class="sm-btn" href="${attr(`${this.base}php/video/preview.php`)}">Videóelőnézet megnyitása</a></section>`
          : ""}
        <p class="sm-footnote">A belépési adatok nem szerepelnek a piszkozatban. Nincs helyi tárhelybe írás; a piszkozat csak a szerverre menthető bejelentkezett, megerősített fiókkal.</p>`;
    }

    renderFooter() {
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "reset-sent") return "";
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "register" && !this.state.token && this.state.emailSent) return "";
      const backButton = this.state.step > (this.state.preview ? 1 : 0)
        ? `<button type="button" class="sm-btn sm-btn--secondary" data-action="back">Vissza</button>` : `<span></span>`;
      let label = "Tovább";
      if (this.state.step === 0 && !this.state.preview) {
        if (this.state.authMode === "login") label = "Belépés";
        else if (this.state.authMode === "reset-request") label = "Jelszó-visszaállító link kérése";
        else if (this.state.authMode === "reset") label = "Jelszó módosítása";
        else label = this.state.token ? "Fiók létrehozása" : "Ellenőrző link kérése";
      }
      if (this.state.step === 5) label = this.state.preview ? "Előnézet lezárása" : "Privát piszkozat mentése";
      const application = this.state.application;
      const canResubmit = application?.status === "rejected";
      return `<div class="sm-footer-actions">${backButton}
        ${this.state.step === 5 && this.state.preview
          ? `<button type="button" class="sm-btn" data-action="exit-preview">Előnézet lezárása</button>`
          : this.state.step === 5
            ? `<div class="sm-final-actions"><button class="sm-btn sm-btn--secondary" type="submit"${this.state.busy ? " disabled" : ""}>${this.state.busy ? "Mentés…" : label}</button>
              <button class="sm-btn" type="button" data-action="submit-application"${this.state.busy || ["pending", "approved", "suspended", "excluded"].includes(application?.status) ? " disabled" : ""}>${this.state.busy ? "Beküldés…" : canResubmit ? "Javítások újbóli beküldése" : "Jelentkezés beküldése ellenőrzésre"}</button>
              <small>A beküldés nem aktivál csomagot. Jóváhagyásról külön értesítést kap.</small></div>`
            : `<button class="sm-btn" type="submit"${this.state.busy ? " disabled" : ""}>${this.state.busy ? "Feldolgozás…" : label}</button>`}
      </div>`;
    }

    renderApplicationStatus() {
      const app = this.state.application;
      if (!app || typeof app !== "object") return "";
      const labels = { pending: "Tulajdonosi ellenőrzésre vár", rejected: "Javítás szükséges · újraküldhető", approved: "Jóváhagyva", suspended: "Felfüggesztve", excluded: "Kizárva" };
      const fields = normalizeFieldErrors(app.fields);
      const pkg = app.package && typeof app.package === "object" ? app.package : null;
      return `<section class="sm-application-status" aria-label="Jelentkezés állapota">
        <div><span class="sm-kicker">Jelentkezés állapota</span><h2>${escapeHtml(labels[app.status] || "Jelentkezés")}</h2></div>
        ${app.status === "pending" ? `<p>A jelentkezést a tulajdonos vizsgálja át. A csomag és a nyilvános adatlap még nem aktív.</p>` : ""}
        ${app.status === "rejected" ? `<p><strong>Indok:</strong> ${escapeHtml(app.reason || "A tulajdonos javítást kért.")}</p>
          ${fields.length ? `<div><strong>Érintett mezők és teendők</strong><ul>${fields.map((item) => `<li>${escapeHtml(typeof item === "string" ? item : `${item.field || item.path || "Mező"}: ${item.message || item.error || ""}`)}</li>`).join("")}</ul></div>` : ""}
          ${app.note ? `<p><strong>További megjegyzés:</strong> ${escapeHtml(app.note)}</p>` : ""}
          <p>Javítsa az adatokat, mentse a piszkozatot, majd küldje be újra. Az újraküldés ismét tulajdonosi ellenőrzésre kerül.</p>` : ""}
        ${app.status === "approved" ? `<div class="sm-approval-facts">
          ${app.registrationNumber ? `<p><strong>Regisztrációs szám:</strong> <code>${escapeHtml(app.registrationNumber)}</code></p>` : ""}
          ${pkg ? `<p><strong>Jóváhagyott csomag:</strong> ${escapeHtml(planName(pkg.tier))} · <strong>érvényesség:</strong> ${escapeHtml(pkg.startsAt || "—")} – ${escapeHtml(pkg.endsAt || "—")}</p>` : ""}
          <p>A nyilvános adatlap csak a külön jóváhagyott adatokból készül.</p></div>` : ""}
        ${["suspended", "excluded"].includes(app.status) ? `<p><strong>Indok:</strong> ${escapeHtml(app.reason || "Nincs megadva")}</p>${app.note ? `<p>${escapeHtml(app.note)}</p>` : ""}` : ""}
      </section>`;
    }

    renderCampaignNotice() {
      const campaign = this.state.campaign;
      if (!campaign || typeof campaign !== "object" || campaign.giftAvailable !== true) return "";
      const country = countryByCode(campaign.country || "HU");
      return `<div class="sm-notice sm-notice--blue"><strong>${escapeHtml(country.name)} · ajándék Profi program</strong>
        <p>6 hónap az aktiválás napjától. A keret csak jóváhagyáskor csökken; a beküldött vagy függőben lévő kérelem nem foglal helyet.</p>
        ${Number.isFinite(Number(campaign.remaining)) ? `<p class="sm-campaign-remaining">Jelzett fennmaradó keret: ${escapeHtml(campaign.remaining)}</p>` : ""}
        <p>Az aktiválást követő lejárat előtt 14 nappal e-mailes értesítés érkezik.</p></div>`;
    }

    brandMark() {
      const host = window.location.hostname.toLowerCase();
      const brands = [
        ["mojmajstor.eu", "MOJMAJSTOR"], ["fachmeister.eu", "FACHMEISTER"],
        ["werkbijons.eu", "WERKBIJONS"], ["masterbun.ro", "MASTERBUN"],
        ["dobrymistrz.pl", "DOBRYMISTRZ"], ["szakmester.hu", "SZAKMESTER"],
      ];
      const mark = brands.find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] || "SZAKMESTER";
      return `${escapeHtml(mark)}<sup>®</sup>`;
    }
  }

  function planName(plan) { return PLANS[plan]?.name || PLANS.minimalista.name; }
  function codeSafe(value) { return String(value).replace(/[^A-Za-z0-9_-]/g, ""); }
  function normalizeFieldErrors(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value.trim()) return value.split(/\n+/).map((message) => message.trim()).filter(Boolean);
    if (value && typeof value === "object") return Object.entries(value).map(([field, message]) => ({ field, message: String(message) }));
    return [];
  }

  if (!customElements.get("szakmester-registration-form")) {
    customElements.define("szakmester-registration-form", SzakmesterRegistrationForm);
  }
})();