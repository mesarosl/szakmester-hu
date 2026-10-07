(() => {
  "use strict";

  const scriptHasUrl = Boolean(document.currentScript && document.currentScript.src);
  const scriptUrl = scriptHasUrl ? document.currentScript.src : window.location.href;
  const COUNTRIES = [
    ["HU", "Ungaria", "maghiară"], ["AT", "Ausztria", "germană"], ["DE", "Germania", "germană"],
    ["SI", "Slovenia", "slovenă"], ["HR", "Croația", "croată"], ["RS", "Szerbia", "szerb"],
    ["BA", "Bosznia-Hercegovina", "bosniacă"], ["ME", "Muntenegru", "muntenegreană"],
    ["MK", "Macedonia de Nord", "macedoneană"], ["NL", "Hollandia", "holland"], ["RO", "România", "română"],
    ["PL", "Polonia", "lengyel"], ["IT", "Italia", "olasz"],
  ].map(([code, name, language]) => ({ code, name, language }));
  const HU_REGIONS = ["Alba","Arad","Argeș","Bacău","Bihor","Bistrița-Năsăud","Botoșani","Brașov","Brăila","București","Buzău","Caraș-Severin","Călărași","Cluj","Constanța","Covasna","Dâmbovița","Dolj","Galați","Giurgiu","Gorj","Harghita","Hunedoara","Ialomița","Iași","Ilfov","Maramureș","Mehedinți","Mureș","Neamț","Olt","Prahova","Satu Mare","Sălaj","Sibiu","Suceava","Teleorman","Timiș","Tulcea","Vaslui","Vâlcea","Vrancea"];
  const PLANS = {
    minimalista: { name: "Minimalist", categories: 3, countries: 0, description: "Aspect românesc, maximum 3 categorii de meserii, toate subcategoriile aferente acestora." },
    profi: { name: "Profi", categories: 6, countries: 3, description: "România și maximum 3 alte țări, maximum 6 categorii de meserii." },
    maximalista: { name: "Maximalist", categories: 12, countries: 12, description: "România și toate țările disponibile, maximum 12 categorii de meserii." },
  };
  const FLOW = ["Identificare", "Companie", "Csomag", "Țări", "Media", "Rezumat"];
  const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const blankListing = (country = "RO") => ({
    country, displayName: "", street: "", houseNumber: "", district: "", zip: "", city: "", address: "",
    phones: [""], whatsapp: "", viber: "", website: "", socials: { facebook: "", instagram: "", tiktok: "", youtube: "" },
    workingHours: "", messageEmail: "", shortBio: "", longBio: "", categorySlugs: [], subcategories: [],
    regionMode: "all", regions: [], mediaIds: [],
  });
  const blankDraft = () => ({
    version: 1,
    business: {
      companyName: "", address: "", zip: "", city: "", taxNumber: "", registeredAddress: "",
      officialPhone: "", billingAddress: "", billingEmail: "", phones: [""], whatsapp: "", viber: "",
    },
    plan: "minimalista",
    listings: [blankListing("RO")],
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
        draft: blankDraft(), activeCountry: "RO", categories: [], categoriesState: "loading",
        subcategories: {}, media: [], localMedia: [], pendingPlan: "", showPlanConflict: false,
        publicationPaused: false,
      };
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
      this.addEventListener("click", this.handleClick);
      this.addEventListener("input", this.handleInput);
      this.addEventListener("change", this.handleChange);
      this.addEventListener("submit", this.handleSubmit);
      window.addEventListener("szakmester-account-change", this.handleAccountChange);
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
      this.revokeLocalMedia();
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
      if ([...document.querySelectorAll('link[data-sm-onboarding-style]')].some((link) => link.href === cssHref)) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssHref;
      link.dataset.smOnboardingStyle = "1";
      document.head.append(link);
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
        throw new Error("Serviciul sigur pentru formulare nu este disponibil în această previzualizare. Formularul poate fi vizualizat fără salvare.");
      });
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : `Solicitarea nu a reușit (HTTP ${response.status}).`);
      if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("Serverul a returnat un răspuns invalid.");
      if (typeof result.csrfToken === "string") this.state.csrfToken = result.csrfToken;
      return result;
    }

    async postJson(action, payload) {
      if (!this.state.csrfToken) throw new Error("Tokenul de securitate nu este disponibil. Reîmprospătați pagina sau încercați din nou mai târziu.");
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
        if (result.draft && typeof result.draft === "object" && account) this.mergeDraft(result.draft);
        if (Array.isArray(result.media)) this.state.media = this.mediaWithBase(result.media);
        if (account && this.state.step === 0 && !this.state.token && !this.state.resetToken) this.state.step = 1;
        this.state.statusError = "";
      } catch (error) {
        if (epoch === this.authEpoch) this.state.statusError = error instanceof Error ? error.message : "Serviciul de înregistrare nu este disponibil.";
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
        plan: PLANS[incoming.plan] ? incoming.plan : "minimalista",
        listings: [blankListing("RO")],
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
          const base = blankListing(typeof row.country === "string" ? row.country : "RO");
          return { ...base, ...row,
            socials: { ...base.socials, ...(row.socialContent || {}), ...(row.socials || {}) },
            phones: Array.isArray(row.phones) && row.phones.length ? row.phones : [""],
            categorySlugs: Array.isArray(row.categorySlugs) ? row.categorySlugs : [],
            subcategories: Array.isArray(row.subcategories) ? row.subcategories : [],
            shortBio: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.shortBio === "string" ? row.shortBio : "",
            longBio: typeof row.longDescription === "string" ? row.longDescription : typeof row.longBio === "string" ? row.longBio : "",
            regions: Array.isArray(row.regions) ? row.regions : [] };
        }) : [blankListing("RO")];
      draft.listings.forEach((listing) => {
        listing.mediaIds = Array.isArray(listing.mediaIds) ? listing.mediaIds : [];
      });
      this.state.draft = draft;
      this.state.activeCountry = draft.listings[0].country;
    }

    async loadCategories() {
      this.state.categoriesState = "loading";
      this.render();
      try {
        const response = await fetch(`${this.base}data/categories.json`, { cache: "no-store", credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("Nu s-a putut interpreta lista de categorii.");
        const valid = rows.filter((row) => row && row.isActive === true && typeof row.slug === "string" && typeof row.name === "string");
        if (!valid.length) throw new Error("În prezent nu sunt disponibile categorii de meserii active.");
        this.state.categories = valid;
        this.state.categoriesState = "ready";
      } catch (error) {
        this.state.categoriesState = "error";
        this.state.categoriesError = error instanceof Error ? error.message : "Categoriile nu pot fi încărcate.";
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
          throw new Error("Date de subcategorie invalide.");
        }
        this.state.subcategories[slug] = { status: "ready", items: rows };
      } catch (error) {
        this.state.subcategories[slug] = { status: "error", items: [], message: error instanceof Error ? error.message : "Nu pot fi încărcate subcategoriile." };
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
      if (!PLANS[plan] || plan === this.state.draft.plan) return;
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
        const kept = this.state.draft.listings.filter((row) => row.country === "RO")
          .concat(this.state.draft.listings.filter((row) => row.country !== "RO").slice(0, countryLimit));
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
        this.state.draft.listings = kept.length ? kept : [blankListing("RO")];
        this.state.draft.plan = next;
        this.state.activeCountry = this.state.draft.listings.some((row) => row.country === this.state.activeCountry)
          ? this.state.activeCountry : "RO";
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
            this.state.statusMessage = `Dacă adresa poate primi un link de înregistrare, l-am trimis aici: ${email}. Pentru a continua procesul, deschideți linkul primit în e-mail.`;
          } catch (error) {
            if (epoch !== this.authEpoch) return;
            this.state.error = `Nu s-a putut porni autentificarea prin e-mail. ${error instanceof Error ? error.message : "Verificați conexiunea, apoi încercați din nou."}`;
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
          this.state.error = "Cele două parole nu coincid.";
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
          if (!result.account || result.account.verified !== true) throw new Error("Confirmarea contului lipsește. Încercați din nou cu linkul primit în e-mail.");
          this.state.account = result.account;
          this.state.token = "";
          this.state.step = 1;
          this.state.statusMessage = "Adresa de e-mail a fost confirmată. Datele firmei pot fi pregătite acum ca schiță privată.";
          this.ignoreOwnAccountChange = true;
          window.dispatchEvent(new Event("szakmester-account-change"));
          this.ignoreOwnAccountChange = false;
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `Nu s-a putut crea contul. ${error instanceof Error ? error.message : "Încercați din nou."}`;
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
          this.state.error = "Introduceți cel puțin o metodă de contact pentru firmă: număr de telefon, număr WhatsApp sau Viber.";
          this.render();
          return;
        }
        if (!["allow", "disable"].includes(this.state.draft.video.comments)) {
          this.state.error = "Selectați dacă videoclipul poate avea comentarii.";
          this.render();
          return;
        }
      }

      if (this.state.step === 3) {
        const result = this.validateListings();
        if (result) { this.state.error = result; this.render(); return; }
      }

      if (this.state.step === 5) {
        if (this.state.preview) {
          this.state.statusMessage = "Previzualizare: nimic nu a fost trimis sau salvat.";
          this.render();
          return;
        }
        if (!this.state.account || !this.state.account.verified) {
          this.state.error = "Pentru salvare este necesar un cont de meseriaș confirmat și autentificat. Puteți continua să vizualizați previzualizarea formularului fără salvare.";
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
          this.state.statusMessage = "Schița privată a profilului a fost salvată. Nu a fost activat niciun profil public sau pachet.";
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `Nu s-a putut salva schița. ${error instanceof Error ? error.message : "Încercați din nou mai târziu."} Datele completate au fost păstrate pe această pagină.`;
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
      if (this.state.step === 3) this.state.draft.listings.forEach((row) => row.categorySlugs.forEach((slug) => void this.loadSubcategories(slug)));
    }

    dispatchAuthChange() {
      this.ignoreOwnAccountChange = true;
      window.dispatchEvent(new Event("szakmester-account-change"));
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
        if (epoch === this.authEpoch) this.state.error = `Deconectarea nu a reușit. ${error instanceof Error ? error.message : "Încercați din nou."}`;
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
          this.state.error = "Cele două parole nu coincid.";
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
            throw new Error("Serverul nu a confirmat contul de meseriaș autentificat. Verificați adresa de e-mail și parola.");
          }
          this.state.account = result.account;
          this.state.draft = blankDraft();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.preview = false;
          this.state.authMode = "register";
          this.state.step = 1;
          this.state.statusMessage = "Autentificare reușită. Se încarcă schița privată a profilului.";
          this.dispatchAuthChange();
          await this.loadStatus();
        } else if (mode === "reset-request") {
          this.state.authMode = "reset-sent";
          this.state.statusMessage = "Dacă există un cont pentru adresa de e-mail introdusă, am trimis linkul pentru resetarea parolei.";
        } else if (mode === "reset") {
          this.state.account = null;
          this.state.draft = blankDraft();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.csrfToken = "";
          this.state.step = 0;
          this.state.authMode = "login";
          this.state.resetToken = "";
          this.state.statusMessage = "Schimbarea parolei a reușit. Autentificați-vă cu noua parolă.";
          this.dispatchAuthChange();
          await this.loadStatus();
        }
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `Operațiunea nu a reușit. ${error instanceof Error ? error.message : "Verificați datele, apoi încercați din nou."}`;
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
        return `A ${plan.name} csomag legfeljebb ${plan.countries} permite alte țări. Alegeți mai puține țări.`;
      }
      for (const listing of this.state.draft.listings) {
        if (!listing.displayName.trim() || !listing.city.trim() || !listing.zip.trim() ||
          !listing.street.trim() || !listing.houseNumber.trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: introduceți numele afișat și adresa (strada, numărul, codul poștal, localitatea).`;
        }
        if (listing.regionMode === "selected" && !listing.regions.some((region) => asText(region).trim())) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: introduceți cel puțin un județ selectat sau o denumire proprie de regiune, sau setați aria pentru toate regiunile deservite.`;
        }
        if (!listing.categorySlugs.length) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: selectați cel puțin o categorie de meserii disponibilă.`;
        }
        if (listing.categorySlugs.length > plan.categories) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a csomag legfeljebb ${plan.categories} categorii pe acest formular de profil. Domeniul complet al limitelor de categorii este în curs de clarificare.`;
        }
        if (this.state.draft.plan === "minimalista" &&
          Object.values(listing.socials).filter((value) => asText(value).trim()).length > 1) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: în pachetul Minimalist se poate indica o singură rețea socială. Ștergeți celelalte linkuri sociale.`;
        }
        if (listing.shortBio.length > 500 || listing.longBio.length > 3000) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: verificați numărul de caractere al prezentărilor.`;
        }
      }
      return "";
    }

    buildDraftPayload() {
      const payload = {
        version: 1,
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
          displayName: listing.displayName,
          street: listing.street,
          houseNumber: listing.houseNumber,
          district: listing.district,
          zip: listing.zip,
          city: listing.city,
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
        if (target.dataset.model.endsWith(".regionMode") && this.listing.country === "RO" && target.value === "all") {
          this.listing.regions = [];
        }
      }
      if (target.dataset.categoryCountry) {
        const { categoryCountry, categorySlug } = target.dataset;
        const row = listingFor(this.state.draft, categoryCountry);
        if (target.checked) {
          if (row.categorySlugs.length >= PLANS[this.state.draft.plan].categories) {
            target.checked = false;
            this.onError(`În această țară pot fi marcate cel mult ${PLANS[this.state.draft.plan].categories} categorii. Acest formular verifică temporar limita pe țară; interpretarea totală sau pe țară este încă în curs de clarificare.`);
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
        if (code !== "RO" && selectedListingCount(this.state.draft) >= plan.countries) {
          this.state.error = `${plan.name} csomagban legfeljebb ${plan.countries} se poate alege încă o țară.`;
          this.render();
          return;
        }
        if (!listingFor(this.state.draft, code)) this.state.draft.listings.push(blankListing(code));
        this.state.activeCountry = code;
      } else if (code !== "RO") {
        if (listingFor(this.state.draft, code)) this.state.draft.listings = this.state.draft.listings.filter((item) => item.country !== code);
        if (this.state.activeCountry === code) this.state.activeCountry = "RO";
      }
      this.state.error = "";
      this.render();
    }

    async handleFiles(kind, files) {
      for (const file of files) {
        if (!imageTypes.has(file.type)) { this.state.error = `${file.name}: se pot încărca doar fișiere imagine JPEG, PNG sau WebP. SVG și alte tipuri de fișiere nu sunt permise.`; this.render(); continue; }
        if (file.size > 8 * 1024 * 1024) { this.state.error = `${file.name}: dimensiunea fișierului poate fi de cel mult 8 MB.`; this.render(); continue; }
        if (kind === "logo" && (this.state.media.some((item) => item.kind === "logo") || this.state.localMedia.some((item) => item.kind === "logo"))) {
          this.state.error = "Există deja un logo. Eliminați mai întâi logo-ul existent.";
          this.render();
          continue;
        }
        if (kind === "photo" && this.state.media.filter((item) => item.kind === "photo").length + this.state.localMedia.filter((item) => item.kind === "photo").length >= 8) {
          this.state.error = "Se pot specifica cel mult 8 fotografii.";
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
          this.state.error = "Pentru încărcare este necesar un cont confirmat și un serviciu disponibil. În previzualizare puteți testa imagini locale, nesalvate.";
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
          const result = await this.request("upload", {
            method: "POST",
            headers: { Accept: "application/json", "X-CSRF-Token": this.state.csrfToken },
            body: data,
          });
          if (!Array.isArray(result.media)) throw new Error("Serverul nu a returnat o listă de medii.");
          this.state.media = this.mediaWithBase(result.media);
          this.state.error = "";
        } catch (error) {
          const url = await this.previewImageUrl(file);
          this.state.localMedia.push({ id: `local-${Date.now()}-${Math.random()}`, kind, url, name: file.name, file });
          this.state.error = `Încărcarea imaginii nu a reușit: ${error instanceof Error ? error.message : "eroare de serviciu"}. Imaginea este vizibilă doar în acest browser, ca previzualizare; nu am salvat-o. Puteți continua sau încerca din nou.`;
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
        if (!context) throw new Error("Previzualizarea imaginii nu este disponibilă.");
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
      if (!this.state.csrfToken) { this.onError("Tokenul de securitate nu este disponibil; imaginea încărcată nu poate fi eliminată acum."); return; }
      this.state.busy = true;
      this.render();
      try {
        const result = await this.postJson("remove", { id });
        if (!Array.isArray(result.media)) throw new Error("Serverul nu a returnat o listă de medii.");
        this.state.media = this.mediaWithBase(result.media);
      } catch (error) {
        this.state.error = `Eliminarea imaginii nu a reușit. ${error instanceof Error ? error.message : "Încercați din nou."}`;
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
        this.state.statusMessage = "Mod de previzualizare: fără salvare de date și fără trimitere. Datele introduse rămân în memorie doar cât timp pagina este deschisă.";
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
      else if (action === "select-listing") {
        this.state.activeCountry = button.dataset.country;
        this.render();
      } else if (action === "remove-country") {
        const country = countryByCode(button.dataset.country);
        if (window.confirm(`Elimină ${country.name} fișa de date și datele de adresă, text, categorie și contact introduse pe aceasta?`)) {
          this.state.draft.listings = this.state.draft.listings.filter((row) => row.country !== country.code);
          if (this.state.activeCountry === country.code) this.state.activeCountry = "RO";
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
        this.state.step = 3;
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
        const home = listingFor(this.state.draft, "RO");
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

    field(label, model, value, options = {}) {
      const { type = "text", required = false, placeholder = "", wide = false, maxLength, help = "", autocomplete = "", pattern = "" } = options;
      const attrs = `${required ? "required" : ""} ${maxLength ? `maxlength="${maxLength}"` : ""} ${autocomplete ? `autocomplete="${autocomplete}"` : ""} ${pattern ? `pattern="${attr(pattern)}"` : ""}`;
      return `<label class="sm-field${wide ? "  sm-field--wide" : ""}">${escapeHtml(label)}${required ? "  <span aria-hidden=\"true\">*</span>" : ""}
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
      return `<div class="sm-field sm-field--wide"><span>Numere de telefon</span>
        ${obj.phones.map((phone, index) => `<div class="sm-repeat-row"><label class="sm-field"><span class="sr-only">Număr de telefon ${index + 1}</span>
          <input class="sm-control" type="tel" data-model="${type === "business" ? `business.phones.${index}` : `listings.${country}.phones.${index}`}" value="${attr(phone)}" autocomplete="tel" aria-label="Număr de telefon ${index + 1}">
        </label>${obj.phones.length > 1 ? `<button class="sm-btn sm-btn--quiet sm-btn--danger" type="button" data-action="remove-phone" data-type="${type}" data-country="${country}" data-index="${index}" aria-label="Telefonszám eltávolítása">Eliminare</button>` : ""}</div>`).join("")}
        <button type="button" class="sm-btn sm-btn--quiet" data-action="add-phone" data-type="${type}" data-country="${country}">+ Adăugați număr de telefon</button>
      </div>`;
    }

    socialFields(listing) {
      return `<div class="sm-grid">${["facebook", "instagram", "tiktok", "youtube"].map((name) =>
        this.field(name[0].toUpperCase() + name.slice(1), `listings.${listing.country}.socials.${name}`, listing.socials[name], {
          type: "url", placeholder: "https://…", help: "Linkul fișei publice.",
        })).join("")}</div>`;
    }

    renderStatus() {
      return "<main class=\"sm-shell\"><div class=\"sm-wrap\"><header class=\"sm-head\">\n        <a class=\"sm-brand\" href=\"/\"><span>MASTER</span><span>BUN</span></a><p class=\"sm-eyebrow\">Cunoștințe de meseriaș. Încredere locală.</p>\n        <h1>Înregistrare pentru profesioniști</h1>\n        <p>Puteți configura fișa pe țări. Schița rămâne privată; pachetul sau profilul public nu se activează automat.</p>\n      </header><section class=\"sm-card\" aria-label=\"Regisztráció betöltése\"><div class=\"sm-content\">\n        <div class=\"sm-loading\" role=\"status\">Se încarcă starea înregistrării… <div class=\"sm-skeleton\"></div><div class=\"sm-skeleton\"></div></div>\n      </div></section></div></main>";
    }

    render() {
      if (!this.state.ready) { this.innerHTML = this.renderStatus(); return; }
      this.innerHTML = this.renderApp();
    }

    renderApp() {
      const state = this.state;
      const plan = PLANS[state.draft.plan];
      const previewNotice = state.preview
        ? "<div class=\"sm-notice\"><strong>Previzualizare formular.</strong> Salvarea și trimiterea sunt dezactivate. Datele rămân valabile doar cât timp pagina este deschisă.</div>" : "";
      const globalNotice = state.statusError
        ? `<div class="sm-notice sm-notice--error" role="status">Verificarea stării contului nu a reușit: ${escapeHtml(state.statusError)}<div class="sm-inline-actions" style="margin-top:8px"><button class="sm-btn sm-btn--quiet" type="button" data-action="retry-status">Reîncerc</button><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Afișare formular</button></div></div>` : "";
      const pausedNotice = state.publicationPaused
        ? "<div class=\"sm-notice sm-notice--error\" role=\"status\"><strong>Publicarea înregistrării de meseriaș este suspendată.</strong> Pe această interfață se pot face doar autentificarea și pregătirea unei schițe private de fișă; nu se trimite nicio activare sau publicare.</div>" : "";
      const accountNotice = state.account
        ? `<div class="sm-notice sm-notice--blue">Cont confirmat: <strong>${escapeHtml(state.account.email || "adresă de e-mail verificată")}</strong>. Salvarea fișei creează o schiță privată; nu o activare și nici o afișare publică.</div>` : "";
      const message = state.statusMessage ? `<div class="sm-status" role="status">${escapeHtml(state.statusMessage)}</div>` : "";
      const videoWarning = state.videoWarning ? `<div class="sm-notice" role="status">${escapeHtml(state.videoWarning)}</div>` : "";
      const error = state.error ? `<div class="sm-alert" role="alert" tabindex="-1">${escapeHtml(state.error)}
        <div class="sm-inline-actions" style="margin-top:9px"><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Afișare formular fără salvare</button></div></div>` : "";
      const planDialog = state.showPlanConflict ? `<section class="sm-notice sm-notice--error" role="alertdialog" aria-labelledby="sm-plan-conflict-title">
        <h3 id="sm-plan-conflict-title">Schimbarea pachetului afectează selecțiile existente</h3>
        <p>A ${escapeHtml(PLANS[state.pendingPlan].name)} pachetul ar oferi o limită mai mică pentru categorii, țări sau rețele sociale. Continuarea ar elimina țările, categoriile și marcajele lor de subcategorie din afara limitei, respectiv, în pachetul Minimalist, adresele care nu sunt prima adresă de rețea socială introdusă. Are loc doar cu confirmare expresă.</p>
        <div class="sm-inline-actions"><button class="sm-btn sm-btn--danger" type="button" data-action="resolve-plan" data-accept="yes">Schimbare și eliminarea marcajelor</button><button class="sm-btn sm-btn--secondary" type="button" data-action="resolve-plan" data-accept="no">Anulare</button></div>
      </section>` : "";
      const authNavigation = state.account
        ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="logout"${state.busy ? "  disabled" : ""}>Deconectare</button>`
        : `<div class="sm-auth-nav">
            ${state.authMode !== "login" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="login"${state.busy ? "  disabled" : ""}>Autentificare</button>` : ""}
            ${!["reset-request", "reset"].includes(state.authMode) ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="reset-request"${state.busy ? "  disabled" : ""}>Parolă uitată</button>` : ""}
            ${state.authMode !== "register" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="register"${state.busy ? "  disabled" : ""}>Înregistrare nouă</button>` : ""}
          </div>`;
      return `<main class="sm-shell"><div class="sm-wrap">
        <header class="sm-head"><a class="sm-brand" href="/"><span>MASTER</span><span>BUN</span></a>
          <p class="sm-eyebrow">Înregistrare de meseriaș · pregătire fișă</p>
          <h1>Arătați ce faceți bine.</h1>
          <p>Mai întâi confirmați-vă adresa de e-mail, apoi creați o schiță privată de fișă. Trimiterea nu activează un pachet plătit și nici o publicare publică.</p>
          <div class="sm-header-actions">${state.account ? `Bejelentkezve: <strong>${escapeHtml(state.account.email || "cont de meseriaș")}</strong>` : "Aveți deja un cont?"}${authNavigation}</div>
        </header>
        ${globalNotice}
        ${pausedNotice}
        ${state.step > 0 ? `<nav class="sm-progress" aria-label="Regisztráció lépései">${FLOW.map((label, index) =>
          `<div class="sm-progress-item${state.step === index ? "  is-current" : state.step > index ? "  is-done" : ""}"${state.step === index ? "  aria-current=\"step\"" : ""}>
            <span class="sm-progress-num">${String(index + 1).padStart(2, "0")}</span><span class="sm-progress-label">${label}</span>
          </div>`).join("")}</nav>` : ""}
        <section class="sm-card">
          <div class="sm-card-top"><p class="sm-kicker">${state.preview ? "Mod de previzualizare · fără salvare" : state.account ? "Fișă de afaceri privată" : "Autentificare sigură prin e-mail"}</p>
            <h2 tabindex="-1">${this.stepTitle()}</h2><p>${this.stepSubtitle()}</p></div>
          <form data-sm-form novalidate>
            <div class="sm-content">${previewNotice}${accountNotice}${message}${videoWarning}${error}${planDialog}${this.stepContent()}</div>
            ${this.renderFooter()}
          </form>
        </section>
        <p class="sm-footnote" style="color:#cad5e6;text-align:center;margin-top:15px">Autentificarea și resetarea parolei sunt disponibile în acest formular, separat și ca operațiuni de cont securizate.</p>
      </div></main>`;
    }

    stepTitle() {
      if (this.state.step === 0) {
        if (this.state.authMode === "login") return "Autentificare în contul de meseriaș";
        if (this.state.authMode === "reset-request") return "Parolă uitată";
        if (this.state.authMode === "reset") return "Setare parolă nouă";
        if (this.state.authMode === "reset-sent") return "Verificați-vă e-mailul";
        return this.state.token ? "Creare cont" : this.state.emailSent ? "Verificați-vă e-mailul" : "Începeți cu adresa dvs. de e-mail";
      }
      return ["", "Date de afaceri și facturare", "Alegeți un pachet pe 12 luni", "Fișă separată pentru fiecare țară", "Consimțământ pentru imagini și video", "Previzualizarea draftului"][this.state.step];
    }

    stepSubtitle() {
      if (this.state.step === 0 && this.state.authMode === "login") return "Puteți să vă autentificați în contul dumneavoastră de specialist existent cu adresa de e-mail și parola.";
      if (this.state.step === 0 && this.state.authMode === "reset-request") return "Introduceți adresa de e-mail asociată contului dumneavoastră. Răspunsul este întotdeauna identic și nu dezvăluie existența contului.";
      if (this.state.step === 0 && this.state.authMode === "reset") return "Setați o parolă nouă cu linkul folosit o singură dată, primit prin e-mail.";
      if (this.state.step === 0 && this.state.authMode === "reset-sent") return "Dacă există un cont pentru adresa introdusă, v-am trimis prin e-mail pașii următori.";
      if (this.state.step === 0 && !this.state.token) return "Linkul de înregistrare poate fi folosit o singură dată și expiră. Deschiderea linkului nu activează un profil public.";
      if (this.state.step === 0 && this.state.token) return "Linkul primit prin e-mail a confirmat adresa de e-mail. Introduceți datele de acces pentru noul cont.";
      return ["", "Aceste date sunt date private despre firmă și facturare; nu sunt adăugate automat la fișa de prezentare.", "Toate cele trei pachete sunt pe 12 luni. Tarifele concrete nu au fost încă aprobate, de aceea aici nu afișăm prețuri.", "Alegeți țările disponibile, apoi introduceți pentru fiecare fișă propria adresă, categoriile și textul în limba respectivă.", "Sigla este opțională; puteți adăuga cel mult 8 imagini. Consimțămintele pentru publicarea videoclipurilor pe platformă se pot seta separat.", "La salvare se creează exclusiv un draft privat. Profilul public și codul QR pot exista doar după o aprobare ulterioară."][this.state.step];
    }

    stepContent() {
      if (this.state.step === 0) return this.renderIdentity();
      if (this.state.step === 1) return this.renderBusiness();
      if (this.state.step === 2) return this.renderPlans();
      if (this.state.step === 3) return this.renderListings();
      if (this.state.step === 4) return this.renderMedia();
      return this.renderReview();
    }

    renderIdentity() {
      if (this.state.preview) return "<div class=\"sm-notice\">Previzualizarea pornește direct cu datele firmei. Câmpurile de identificare a contului nu sunt vizibile și nu există o identitate de utilizator inventată.</div>";
      if (this.state.authMode === "login") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Adresă de e-mail <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="username" value="${attr(this.state.email)}" placeholder="nume@firma.ro">
        </label>
        <label class="sm-field sm-field--wide">Parolă <span aria-hidden="true">*</span>
          <input class="sm-control" name="password" type="password" required autocomplete="current-password">
        </label>
      </div><p class="sm-footnote">Datele de acces sunt folosite doar pentru cererea securizată de autentificare; nu ajung în draft și nici în spațiul de stocare al browserului.</p>`;
      if (this.state.authMode === "reset-request") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Adresă de e-mail a contului <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nume@firma.ro">
          <small>Răspunsul nu dezvăluie dacă un astfel de cont există.</small>
        </label>
      </div>`;
      if (this.state.authMode === "reset") return "<div class=\"sm-grid\">\n        <label class=\"sm-field sm-field--wide\">Parolă nouă <span aria-hidden=\"true\">*</span>\n          <input class=\"sm-control\" name=\"password\" type=\"password\" required minlength=\"10\" autocomplete=\"new-password\">\n          <small>Cel puțin 10 caractere.</small>\n        </label>\n        <label class=\"sm-field sm-field--wide\">Repetarea noii parole <span aria-hidden=\"true\">*</span>\n          <input class=\"sm-control\" name=\"passwordConfirm\" type=\"password\" required minlength=\"10\" autocomplete=\"new-password\">\n        </label>\n      </div><p class=\"sm-footnote\">Tokenul de resetare este eliminat din URL și rămâne doar în memorie, pe durata operațiunii.</p>";
      if (this.state.authMode === "reset-sent") return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">Verificați căsuța poștală și folderul de spam. Dacă aveți un cont la adresa introdusă, puteți seta o parolă nouă folosind linkul din e-mail.</p>`;
      if (this.state.token) return `<div class="sm-grid">
        ${this.field("Nume de utilizator", "identity.username", "", { required: true, autocomplete: "username", wide: true, placeholder: "Alegeți un nume de utilizator" }).replace('data-model="identity.username"', 'name="username"')}
        <label class="sm-field">Parolă <span aria-hidden="true">*</span><input class="sm-control" type="password" name="password" required minlength="10" autocomplete="new-password"><small>Cel puțin 10 caractere.</small></label>
        <label class="sm-field">Repetarea parolei <span aria-hidden="true">*</span><input class="sm-control" type="password" name="passwordConfirm" required minlength="10" autocomplete="new-password"></label>
      </div><p class="sm-footnote">Parola rămâne doar în memorie până la crearea contului; nu ajunge niciodată în draft și nici în stocarea browserului.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Afișare formular fără salvare</button>`;
      if (this.state.emailSent) return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">După deschiderea linkului, puteți seta pe această pagină numele de utilizator și parola. Linkul expiră și poate fi folosit o singură dată.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Afișare formular fără salvare</button>`;
      return `<div class="sm-grid"><label class="sm-field sm-field--wide">Adresă de e-mail <span aria-hidden="true">*</span>
        <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nume@firma.ro">
        <small>Mai întâi are loc doar verificarea prin e-mail. Datele firmei și de facturare vor fi cerute ulterior.</small></label></div>
        <div class="sm-inline-actions" style="margin-top:19px"><button class="sm-btn sm-btn--secondary" type="button" data-action="preview">Afișare formular fără salvare</button></div>`;
    }

    renderBusiness() {
      const business = this.state.draft.business;
      return `<div class="sm-notice sm-notice--blue">Date interne stocate separat. Numărul de identificare fiscală al firmei și adresa de facturare nu apar pe fișele publice.</div>
        <h3 class="sm-section-title">Companie</h3><div class="sm-grid">
        ${this.field("Numele companiei / numele firmei", "business.companyName", business.companyName, { required: true, wide: true, autocomplete: "organization" })}
        ${this.field("Titlu", "business.address", business.address, { required: true, autocomplete: "street-address" })}
        ${this.field("Cod poștal", "business.zip", business.zip, { required: true, autocomplete: "postal-code" })}
        ${this.field("Localitate", "business.city", business.city, { required: true, autocomplete: "address-level2" })}
        ${this.field("Număr de identificare fiscală", "business.taxNumber", business.taxNumber, { required: true, autocomplete: "off" })}
        ${this.field("Adresă oficială, declarată", "business.registeredAddress", business.registeredAddress, { required: true, wide: true, autocomplete: "street-address" })}
        ${this.field("Număr de telefon oficial", "business.officialPhone", business.officialPhone, { type: "tel", required: true, autocomplete: "tel" })}
        ${this.phoneFields(business, "business")}
        ${this.field("Număr WhatsApp", "business.whatsapp", business.whatsapp, { type: "tel" })}
        ${this.field("Număr Viber", "business.viber", business.viber, { type: "tel" })}
        </div>
        <h3 class="sm-section-title">Facturare</h3><div class="sm-grid">
        ${this.field("Adresă de facturare", "business.billingAddress", business.billingAddress, { wide: true, autocomplete: "street-address" })}
        ${this.field("Adresă de e-mail pentru primirea facturilor", "business.billingEmail", business.billingEmail, { type: "email", autocomplete: "email" })}
        </div>
        ${this.renderVideoConsent("intro")}`;
    }

    renderVideoConsent(idPrefix) {
      const video = this.state.draft.video;
      return `<h3 class="sm-section-title">Informații video și consimțământ</h3>
        <p class="sm-help">Pe baza fișei profesionale se poate crea o previzualizare video privată. Videoclipul nu este publicat automat; distribuirea pe platformele sociale este o decizie separată.</p>
        <label class="sm-check sm-video-consent"><input type="checkbox" data-model="video.mediaConsent"${video.mediaConsent ? "  checked" : ""}>
          Sunt de acord ca din imaginile mele încărcate să fie creată o previzualizare video privată în contul meu.</label>
        <label class="sm-check sm-video-comment-consent"><input type="checkbox" data-model="video.commentConsent"${video.commentConsent ? "  checked" : ""}>
          Sunt de acord separat cu folosirea setării alese pentru comentarii la video, dacă aprob separat publicarea unui video.</label>
        <div class="sm-check-list">
          ${["facebook", "tiktok", "instagram", "youtube"].map((platform) => `<label class="sm-check"><input type="checkbox" data-model="video.${platform}"${video[platform] ? "  checked" : ""}> Permiteți ca MasterBun.ro să publice și pe ${platform === "facebook" ? "pagina de Facebook" : platform[0].toUpperCase() + platform.slice(1)} videoul realizat din fișa mea publică.</label>`).join("")}
        </div>
        <label class="sm-field sm-music-style">Zenei hangulat
          <select class="sm-control" data-model="video.musicStyle" aria-label="Alapértelmezett zenei hangulat">
            ${[
              ["modern_pop", "Modern pop"], ["acoustic", "Akusztikus"], ["jazz", "Jazz"],
              ["soul", "Soul"], ["dynamic", "Dinamikus"], ["afro", "Afro"], ["traditional", "Tradițional"],
            ].map(([value, label]) => `<option value="${value}"${video.musicStyle === value ? " selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
        <label class="sm-field" style="max-width:360px;margin-top:18px">Comentarii la video <span aria-hidden="true">*</span>
          <select class="sm-control" data-model="video.comments" required><option value=""${video.comments === "" ? " selected" : ""}>Selectați…</option><option value="allow"${video.comments === "allow" ? " selected" : ""}>Permite comentariile</option><option value="disable"${video.comments === "disable" ? " selected" : ""}>Fără comentarii</option></select>
        </label>
        <p class="sm-footnote">Setarea comentariilor nu reprezintă, în sine, permisiunea de publicare. Publicarea pe rețele sociale se decide întotdeauna separat.</p>
        <p class="sm-footnote">${idPrefix === "intro" ? "Consimțămintele pot fi editate oricând în pasul media. Nu există nicio platformă selectată în prealabil." : ""}</p>`;
    }

    renderPlans() {
      const chosen = this.state.draft.plan;
      return `<div class="sm-notice">Durata celor trei pachete fixe este de 12 luni. Prețurile concrete și decontarea schimbării de pachet nu au fost aprobate; nu calculăm și nu afișăm nicio taxă inventată. Un alt pachet poate fi solicitat după o lună, iar condițiile exacte de schimbare trebuie stabilite.</div>
        <div class="sm-choice-grid">${Object.entries(PLANS).map(([slug, item]) => `<button type="button" class="sm-choice" data-action="select-plan" data-plan="${slug}" aria-pressed="${chosen === slug}">
          <span class="sm-choice-title">${item.name}</span><span class="sm-choice-meta">Pachet pe 12 luni</span>
          <span class="sm-choice-desc">${item.description}</span><span class="sm-choice-desc" style="margin-top:7px">Legfeljebb ${item.categories} categorie · ${slug === "minimalista" ? "csak HU" : slug === "profi" ? "HU + 3 țări" : "toate țările enumerate"}</span>
          <span class="sm-choice-desc" style="margin-top:6px">${slug === "minimalista" ? "O singură pagină de social media la alegere." : "Facebook, Instagram, TikTok și YouTube; mai multe date de contact pe WhatsApp și Viber."} · posibilitatea de a adăuga cel mult 8 imagini și materiale video.</span>
          ${slug === "maximalista" ? "<span class=\"sm-choice-desc\" style=\"margin-top:6px\">50 produse de webshop per firmă, cu un plafon național comun.</span>" : ""}
          <span class="sm-choice-mark">${chosen === slug ? "Selectat" : "Aleg aceasta"}</span>
        </button>`).join("")}</div>
        <div class="sm-notice sm-notice--blue"><strong>${planName(chosen)}</strong> în acest caz, plafonul de categorii este verificat momentan pe formularul fiecărei fișe de date. Dacă plafonul 6/12 trebuie să fie pe țară sau cumulat pe firmă, este încă în curs de clarificare.</div>
        ${chosen === "maximalista" ? "<p class=\"sm-help\">Broșura pachetului Maximalista menționează 50 de produse de webshop per firmă, în cadrul unui plafon național comun. Încărcarea produselor și moderarea nu fac parte din această înregistrare. <a class=\"sm-link\" href=\"/webshop\">Informații webshop</a>.</p>" : ""}
        ${this.state.showPlanConflict ? "" : ""}`;
    }

    renderListings() {
      const draft = this.state.draft;
      const plan = PLANS[draft.plan];
      const chosen = new Set(draft.listings.map((item) => item.country));
      const supported = COUNTRIES.filter((country) => country.code === "RO" || chosen.has(country.code) || draft.plan === "maximalista" || draft.plan === "profi");
      const listing = this.listing || blankListing("RO");
      const planCountries = COUNTRIES.filter((country) => country.code !== "RO" && !chosen.has(country.code) &&
        (draft.plan === "maximalista" || draft.plan === "profi"));
      const addOptions = planCountries;
      return `<div class="sm-notice sm-notice--blue">Pe lângă fișa din România ${plan.countries === 0 ? "în acest pachet nu există o fișă suplimentară pentru altă țară." : plan.countries === 3 ? "se pot adăuga cel mult 3 țări suplimentare." : "pot fi selectate toate țările suplimentare disponibile."} Fiecare țară are propria adresă, propriul număr de telefon, propria categorie și o prezentare în limba locală.</div>
        <div class="sm-grid">
          <label class="sm-field">Adaugă altă țară<select class="sm-control" id="sm-add-country">
            <option value="">Selectați o țară…</option>${addOptions.map((country) => `<option value="${country.code}">${country.name}</option>`).join("")}
          </select></label><div><button type="button" class="sm-btn sm-btn--quiet" data-action="add-country">Adăugare țară</button></div>
          <div class="sm-field"><span>Țări</span><div class="sm-check-list">${supported.map((country) => `<label class="sm-check"><input type="checkbox" data-country-select="${country.code}"${chosen.has(country.code) ? "  checked" : ""}${country.code === "RO" ? "  disabled" : ""}>${country.name}</label>`).join("")}</div></div>
        </div>
        <div class="sm-country-tabs" role="tablist" aria-label="Szerkesztendő adatlap">${draft.listings.map((row) => {
          const country = countryByCode(row.country);
          return `<span class="sm-country-tab-wrap"><button type="button" class="sm-country-tab" role="tab" aria-selected="${row.country === this.state.activeCountry}" aria-pressed="${row.country === this.state.activeCountry}" data-action="select-listing" data-country="${row.country}">${country.name}</button>${row.country !== "RO" ? `<button type="button" class="sm-remove-country" data-action="remove-country" data-country="${row.country}" aria-label="${country.name} adatlap eltávolítása">×</button>` : ""}</span>`;
        }).join("")}</div>
        ${this.renderListing(listing)}
        <p class="sm-footnote">Numele regiunilor din străinătate le puteți introduce dumneavoastră; aici nu oferim o listă inventată de județe sau regiuni. Prezentarea trebuie scrisă în limba folosită în țara selectată (${countryByCode(listing.country).language}).</p>`;
    }

    renderListing(listing) {
      const code = listing.country;
      const prefix = `listings.${code}`;
      return `<section aria-label="${escapeHtml(countryByCode(code).name)} nyilvános adatlap">
        <div class="sm-country-summary"><h3 class="sm-section-title" style="margin:0;padding:0;border:0">${countryByCode(code).name} · fișă publică</h3><span class="sm-pill">Fișă separată</span></div>
        ${code !== "RO" ? "<button type=\"button\" class=\"sm-btn sm-btn--quiet\" data-action=\"copy-address\">Preluarea adresei din România</button><p class=\"sm-help\">Copierea adresei este doar completarea câmpurilor pentru moment. Cele două adrese de țară vor putea fi editate ulterior independent una de cealaltă.</p>" : ""}
        <div class="sm-grid" style="margin-top:16px">
          ${this.field("Denumirea firmei afișate", `${prefix}.displayName`, listing.displayName, { required: true, wide: true })}
          ${this.field("Utca", `${prefix}.street`, listing.street, { required: true })}
          ${this.field("Număr", `${prefix}.houseNumber`, listing.houseNumber, { required: true })}
          ${this.field(code === "RO" ? "Sector (dacă este relevant)" : "Cartier / zonă locală (dacă există)", `${prefix}.district`, listing.district)}
          ${this.field("Cod poștal", `${prefix}.zip`, listing.zip, { required: true, autocomplete: "postal-code" })}
          ${this.field("Localitate", `${prefix}.city`, listing.city, { required: true, autocomplete: "address-level2" })}
          ${this.field("Completare adresă (opțional)", `${prefix}.address`, listing.address, { wide: true, help: "De exemplu, clădire, etaj sau alt detaliu al adresei." })}
          ${this.phoneFields(listing, "listing", code)}
          ${this.field("Număr WhatsApp", `${prefix}.whatsapp`, listing.whatsapp, { type: "tel" })}
          ${this.field("Număr Viber", `${prefix}.viber`, listing.viber, { type: "tel" })}
        ${this.field("Site web", `${prefix}.website`, listing.website, { type: "url", placeholder: "https://…" })}
          ${this.field("Program de lucru", `${prefix}.workingHours`, listing.workingHours, { wide: true, placeholder: "De exemplu Lu–Vi 8:00–17:00" })}
          ${this.field("Adresa de e-mail pentru primirea mesajelor (privată)", `${prefix}.messageEmail`, listing.messageEmail, { type: "email", wide: true, help: "Mesajele celor interesați pot ajunge aici; această adresă de e-mail nu va fi publică." })}
        </div>
        <h3 class="sm-section-title">Rețele sociale</h3>${this.socialFields(listing)}
        <h3 class="sm-section-title">Prezentare · ${countryByCode(code).language}</h3>
        <div class="sm-grid">${this.textarea("Prezentare scurtă", `${prefix}.shortBio`, listing.shortBio, 500)}
          ${this.textarea("Prezentare lungă", `${prefix}.longBio`, listing.longBio, 3000)}</div>
        <h3 class="sm-section-title">Zona de afișare</h3>
        ${code === "RO" ? this.renderHuRegions(listing, prefix) : this.renderForeignRegions(listing, prefix)}
        <h3 class="sm-section-title">Categorii și subcategorii profesionale</h3>
        <p class="sm-help">Selectați cel mult ${PLANS[this.state.draft.plan].categories} categorii în acest formular de fișă; toate subcategoriile active ale categoriei selectate sunt disponibile, fără limită separată de număr. Domeniul complet al pachetului este încă în curs de clarificare.</p>
        ${this.renderCategoryList(listing)}
      </section>`;
    }

    renderHuRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-HU" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? "  checked" : ""}>Toate județele din România și București</label>
        <label class="sm-check"><input type="radio" name="sm-region-HU" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? "  checked" : ""}>Doar județele / regiunile selectate de mine</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-category-list">${HU_REGIONS.map((region) => `<label class="sm-check sm-category-item"><input type="checkbox" data-model="${prefix}.regions" value="${attr(region)}"${listing.regions.includes(region) ? "  checked" : ""}>${region}</label>`).join("")}</div>` : ""}`;
    }

    renderForeignRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? "  checked" : ""}>Toate regiunile pe care le deservesc în această țară</label>
        <label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? "  checked" : ""}>Introduc eu însumi numele regiunilor</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-grid" style="margin-top:12px">${(listing.regions.length ? listing.regions : [""]).map((region, index) => `<div class="sm-repeat-row"><label class="sm-field">Denumirea regiunii / județului ${index + 1}<input class="sm-control" data-region-input="${listing.country}" data-index="${index}" value="${attr(region)}" placeholder="Saját megnevezés"></label>
          ${listing.regions.length > 1 ? `<button type="button" class="sm-btn sm-btn--quiet sm-btn--danger" data-action="remove-region" data-country="${listing.country}" data-index="${index}">Eliminare</button>` : ""}</div>`).join("")}
          <button type="button" class="sm-btn sm-btn--quiet" data-action="add-region" data-country="${listing.country}">+ Adaugă regiune</button></div>
          <p class="sm-help">Nu există o listă prestabilită de regiuni. Introduceți numele regiunilor pe care doriți în mod real să le adăugați.</p>` : ""}`;
    }

    renderCategoryList(listing) {
      if (this.state.categoriesState === "loading") return "<div class=\"sm-loading\" role=\"status\">Se încarcă categoriile profesionale active…<div class=\"sm-skeleton\"></div><div class=\"sm-skeleton\"></div></div>";
      if (this.state.categoriesState === "error") return `<div class="sm-notice sm-notice--error" role="alert">Categoriile nu pot fi încărcate: ${escapeHtml(this.state.categoriesError || "eroare de serviciu")} <button class="sm-btn sm-btn--quiet" type="button" data-action="retry-categories">Reîncerc</button></div>`;
      return `<div class="sm-category-list">${this.state.categories.map((category) => {
        const checked = listing.categorySlugs.includes(category.slug);
        const sub = this.state.subcategories[category.slug];
        return `<label class="sm-category-item"><input type="checkbox" data-category-country="${listing.country}" data-category-slug="${attr(category.slug)}"${checked ? "  checked" : ""}>${escapeHtml(category.name)}</label>
          ${checked ? `<div class="sm-subcats"><h4>${escapeHtml(category.name)} · subcategorii</h4>
            ${!sub || sub.status === "loading" ? "<div class=\"sm-loading\" role=\"status\">Se încarcă subcategoriile…<div class=\"sm-skeleton\"></div></div>"
              : sub.status === "error" ? `<div class="sm-notice sm-notice--error" role="alert">${escapeHtml(sub.message)} <button type="button" class="sm-btn sm-btn--quiet" data-action="retry-subcategories" data-slug="${attr(category.slug)}">Reîncerc</button></div>`
                : sub.items.length ? `<div class="sm-subcat-grid">${sub.items.map((item) => `<label class="sm-check"><input type="checkbox" data-subcategory-country="${listing.country}" data-subcategory-parent="${attr(category.slug)}" data-subcategory-slug="${attr(item.slug)}"${listing.subcategories.some((selected) => selected.parentSlug === category.slug && selected.slug === item.slug) ? "  checked" : ""}>${escapeHtml(item.name)}</label>`).join("")}</div>`
                  : "<p class=\"sm-help\">Pentru această categorie nu există momentan nicio subcategorie activă.</p>"}
          </div>` : ""}`;
      }).join("")}</div>`;
    }

    renderMedia() {
      const photos = this.state.media.concat(this.state.localMedia);
      return `<div class="sm-notice sm-notice--blue">Imaginile sunt prelucrate în format optimizat pentru afișare pe web. Se poate adăuga un logo opțional și cel mult 8 fotografii. Acceptate: JPEG, PNG, WebP; maximum 8 MB per fișier. SVG și alte tipuri de fișiere sunt interzise.</div>
        <div class="sm-grid">
          <div class="sm-field sm-field--wide">Logo <span class="sm-help">Opțional, un fișier. Dacă nu aveți logo, lăsați câmpul gol.</span>
            <div class="sm-upload-box"><label for="sm-upload-logo">Selectarea fișierului logo</label><input id="sm-upload-logo" data-media-file="logo" type="file" accept="image/jpeg,image/png,image/webp"></div></div>
          <div class="sm-field sm-field--wide">Imagini realizate despre lucrări <span class="sm-help">Deja adăugat: ${photos.filter((item) => item.kind === "photo").length} / 8</span>
            <div class="sm-upload-box"><label for="sm-upload-photo">Selectează imagini</label><input id="sm-upload-photo" data-media-file="photo" type="file" accept="image/jpeg,image/png,image/webp" multiple></div></div>
        </div>
        ${photos.length ? `<div class="sm-media-grid">${photos.map((item) => `<figure class="sm-media"><img src="${attr(item.url)}" alt="${item.kind === "logo" ? "Logoul afacerii" : "Imagine realizată despre lucrare"}" loading="lazy"><figcaption>${item.kind === "logo" ? "Logo" : item.name ? `Doar previzualizare locală · ${escapeHtml(item.name)}` : "Fotografie"}</figcaption>
          <button type="button" data-action="remove-media" data-id="${attr(item.id)}" data-kind="${item.kind}" aria-label="Kép eltávolítása">×</button></figure>`).join("")}</div>` : "<div class=\"sm-loading\" style=\"margin-top:12px\">Nu există încă nicio imagine încărcată. Spațiul pentru logo rămâne gol dacă nu adăugați un logo.</div>"}
        ${this.state.localMedia.length ? "<p class=\"sm-notice sm-notice--error\">Imaginile din previzualizarea locală nu sunt incluse în ciornă și sunt șterse la închidere.</p>" : ""}
        ${this.renderVideoConsent("media")}
        <h3 class="sm-section-title">Conținuturi ulterioare</h3><p class="sm-help">Nu promitem importul sau încorporarea imaginilor din rețelele sociale; nu descărcăm conținut de pe nicio platformă. În această înregistrare nu există generare video sau publicare promoțională.</p>`;
    }

    renderReview() {
      const draft = this.state.draft;
      const categoryName = (slug) => this.state.categories.find((item) => item.slug === slug)?.name || slug;
      return `<div class="sm-notice">Aceasta este pregătirea datelor formularului înainte de aprobare. Salvarea stochează doar o ciornă privată; nu trimite nimic public, nu activează niciun pachet, nu pornește plăți, videoclipuri sau coduri QR.</div>
        ${this.state.preview ? `<div class="sm-notice sm-notice--error"><strong>Mod previzualizare:</strong> datele de mai jos nu pot fi salvate și nu vor fi trimise. Pentru a testa funcționarea previzualizării, câmpurile formularului sunt validate. ${this.state.account ? "Identificarea contului este reală, dar nu are loc nicio salvare." : "Nu există niciun cont autentificat."}</div>` : ""}
        <div class="sm-review-list">
          <section class="sm-review-block"><div class="sm-review-head"><h3>1. Afacere și facturare · privat</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="1">Editare</button></div>
            <p><strong>Afacere:</strong> ${escapeHtml(draft.business.companyName || "Nincs megadva")}</p><p><strong>Adresă internă:</strong> ${escapeHtml([draft.business.address, draft.business.zip, draft.business.city].filter(Boolean).join(",  ") || "Nincs megadva")}</p>
            <p><strong>Cod fiscal:</strong> ${draft.business.taxNumber ? "specificat (privat)" : "nincs megadva"} · <strong>Adresă oficială:</strong> ${draft.business.registeredAddress ? "specificat (privat)" : "nincs megadva"}</p>
            <p><strong>E-mail de facturare:</strong> ${draft.business.billingEmail ? "specificat (privat)" : "nincs megadva"}</p></section>
          <section class="sm-review-block"><div class="sm-review-head"><h3>2. Csomag</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="2">Editare</button></div>
            <p><strong>${planName(draft.plan)}</strong> · 12 luni · prețul nu este încă aprobat.</p><p>Legfeljebb ${PLANS[draft.plan].categories} categorie / formular de fișă; domeniul de calcul al cadrului este în curs de clarificare. ${selectedListingCount(draft)} țară suplimentară selectată.</p></section>
          ${draft.listings.map((listing) => `<section class="sm-review-block"><div class="sm-review-head"><h3>${escapeHtml(countryByCode(listing.country).name)} · fișă publică</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-country" data-country="${listing.country}">Editare</button></div>
            <p><strong>Nume afișat:</strong> ${escapeHtml(listing.displayName || "Nincs megadva")}</p>
            <p><strong>Adresă:</strong> ${escapeHtml([listing.street, listing.houseNumber, listing.district, listing.zip, listing.city, listing.address].filter(Boolean).join(",  ") || "Nincs megadva")}</p>
            <p><strong>Telefon:</strong> ${escapeHtml(listing.phones.filter(Boolean).join(",  ") || "Nincs megadva")} · <strong>E-mail pentru primirea mesajelor:</strong> ${listing.messageEmail ? "specificat (privat)" : "nincs megadva"}</p>
            <p><strong>Categorii:</strong> ${escapeHtml(listing.categorySlugs.map(categoryName).join(",  ") || "Neselectat")}</p>
            <p><strong>Subcategorii:</strong> ${listing.subcategories.length} selectat · <strong>Prezentare:</strong> ${listing.shortBio.length} / 500 és ${listing.longBio.length} / 3000 karakter</p></section>`).join("")}
          <section class="sm-review-block"><div class="sm-review-head"><h3>Media și consimțăminte</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="4">Editare</button></div>
            <p><strong>Logo încărcat:</strong> ${this.state.media.some((item) => item.kind === "logo") ? "1" : "nincs"} · <strong>Fotografii:</strong> ${this.state.media.filter((item) => item.kind === "photo").length}</p>
            <p><strong>Platforme de publicare video:</strong> ${["facebook", "tiktok", "instagram", "youtube"].filter((name) => draft.video[name]).join(",  ") || "nicio platformă permisă"} · <strong>Kommentek:</strong> ${draft.video.comments === "disable" ? "fără" : "permis"}</p>
            <p><strong>Previzualizare video privată:</strong> ${draft.video.mediaConsent ? "permis" : "nepermis"} · <strong>Zenei hangulat:</strong> ${escapeHtml(({
              modern_pop: "Modern pop", acoustic: "Akusztikus", jazz: "Jazz", soul: "Soul", dynamic: "Dinamikus", afro: "Afro", traditional: "Tradițional",
            })[draft.video.musicStyle] || "Modern pop")}</p>
            <p><strong>Consimțământ separat pentru setarea comentariilor:</strong> ${draft.video.commentConsent ? "megadva" : "nincs megadva"}</p>
            <p>Videoclipul din acest formular nu este publicat automat. <strong>Partajare dezactivată:</strong> fiecare publicare pe rețelele sociale necesită o decizie separată.</p></section>
        </div>
        ${this.state.account && this.state.account.verified && !this.state.preview
          ? `<section class="sm-private-video-link"><div><span class="sm-private-video-kicker">Atelier video privat</span><strong>Pregătiți o previzualizare video cu brandul dumneavoastră</strong><p>Videoclipul rămâne în contul dumneavoastră până când îl aprobați separat.</p></div><a class="sm-btn" href="${attr(`${this.base}php/video/preview.php`)}">Deschide previzualizarea video</a></section>`
          : ""}
        <p class="sm-footnote">Datele de autentificare nu apar în ciornă. Nu se scrie în stocarea locală; ciorna poate fi salvată doar pe server cu un cont autentificat și confirmat.</p>`;
    }

    renderFooter() {
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "reset-sent") return "";
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "register" && !this.state.token && this.state.emailSent) return "";
      const backButton = this.state.step > (this.state.preview ? 1 : 0)
        ? "<button type=\"button\" class=\"sm-btn sm-btn--secondary\" data-action=\"back\">Înapoi</button>" : `<span></span>`;
      let label = "Înainte";
      if (this.state.step === 0 && !this.state.preview) {
        if (this.state.authMode === "login") label = "Autentificare";
        else if (this.state.authMode === "reset-request") label = "Solicită linkul de resetare a parolei";
        else if (this.state.authMode === "reset") label = "Schimbă parola";
        else label = this.state.token ? "Creare cont" : "Solicită linkul de verificare";
      }
      if (this.state.step === 5) label = this.state.preview ? "Închide previzualizarea" : "Salvează ciorna privată";
      return `<div class="sm-footer-actions">${backButton}
        ${this.state.step === 5 && this.state.preview
          ? "<button type=\"button\" class=\"sm-btn\" data-action=\"exit-preview\">Închide previzualizarea</button>"
          : `<button class="sm-btn" type="submit"${this.state.busy ? "  disabled" : ""}>${this.state.busy ? "Se procesează…" : label}</button>`}
      </div>`;
    }
  }

  function planName(plan) { return PLANS[plan]?.name || PLANS.minimalista.name; }
  function codeSafe(value) { return String(value).replace(/[^A-Za-z0-9_-]/g, ""); }

  if (!customElements.get("szakmester-registration-form")) {
    customElements.define("szakmester-registration-form", SzakmesterRegistrationForm);
  }
})();