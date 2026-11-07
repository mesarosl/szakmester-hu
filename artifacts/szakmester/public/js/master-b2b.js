(() => {
  "use strict";

  const SCRIPT_TAG = document.currentScript;
  const BASE = (SCRIPT_TAG?.dataset.base || "").replace(/\/+$/, "");
  const ENDPOINT = `${BASE}/php/master-ads.php`;
  const ROUTE = "/szakember-hirdetesek";
  const MOUNT_ID = "master-b2b-enhancement";
  const STYLE_ID = "master-b2b-styles";
  let activeHost = null;
  let observer = null;

  const isTargetRoute = () => {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const hash = window.location.hash.replace(/^#\/?/, "").replace(/\/+$/, "");
    return path.endsWith(ROUTE) || hash === ROUTE.slice(1) || hash.endsWith(ROUTE.slice(1));
  };

  const addStyles = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #${MOUNT_ID}{--b2b-ink:#244d45;--b2b-paper:#faf8f1;--b2b-line:#c9c9ba;--b2b-rust:#a45b43;color:#223632;font:inherit}
      #${MOUNT_ID} *{box-sizing:border-box}
      .mb2b-wrap{margin:2rem auto 0;max-width:72rem;padding:0 1.25rem 2rem}
      .mb2b-panel{border:1px solid var(--b2b-line);background:var(--b2b-paper);padding:clamp(1rem,3vw,2rem);box-shadow:4px 5px 0 #e0ded2}
      .mb2b-heading{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1rem;border-bottom:1px solid #deddd1;padding-bottom:1rem}
      .mb2b-kicker{color:var(--b2b-rust);font-size:.68rem;font-weight:900;letter-spacing:.18em;text-transform:uppercase}
      .mb2b-panel h2{margin:.4rem 0 0;color:#1c3835;font-size:clamp(1.5rem,3vw,2rem);font-weight:900;letter-spacing:-.04em}
      .mb2b-login{color:var(--b2b-ink);font-size:.88rem;font-weight:800;text-decoration:underline;text-underline-offset:3px}
      .mb2b-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-top:1.25rem}
      .mb2b-filter{grid-column:1/-1}
      .mb2b-label{display:block;margin:0 0 .35rem;color:#405a50;font-size:.76rem;font-weight:850}
      .mb2b-input,.mb2b-select,.mb2b-textarea{display:block;width:100%;min-height:2.8rem;border:1px solid #c9c9ba;border-radius:2px;background:#fffdf7;padding:.65rem .75rem;color:#223632;font:inherit;font-size:.9rem}
      .mb2b-textarea{min-height:9rem;resize:vertical}
      .mb2b-input:focus,.mb2b-select:focus,.mb2b-textarea:focus{outline:2px solid #315b52;outline-offset:1px}
      .mb2b-notice{margin-top:1rem;border-left:3px solid #ad644a;background:#f7e9df;padding:.8rem 1rem;font-size:.85rem;line-height:1.55}
      .mb2b-notice[data-kind="good"]{border-color:#52745b;background:#e5eee2}
      .mb2b-form{margin-top:1.25rem}
      .mb2b-formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.9rem}
      .mb2b-wide{grid-column:1/-1}
      .mb2b-consent{display:flex;align-items:flex-start;gap:.6rem;font-size:.83rem;line-height:1.5}
      .mb2b-consent input{margin-top:.2rem;accent-color:var(--b2b-ink)}
      .mb2b-actions{display:flex;flex-wrap:wrap;gap:.65rem;margin-top:1rem}
      .mb2b-button{min-height:2.8rem;border:1px solid var(--b2b-ink);border-radius:2px;background:var(--b2b-ink);padding:.65rem 1rem;color:#faf8f1;font:inherit;font-size:.86rem;font-weight:850;cursor:pointer}
      .mb2b-button:hover:not(:disabled){background:#315b52}
      .mb2b-button:disabled{cursor:not-allowed;opacity:.55}
      .mb2b-button--quiet{background:transparent;color:var(--b2b-ink)}
      .mb2b-owned{display:grid;gap:.65rem;margin-top:1.25rem}
      .mb2b-ad{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;border-top:1px solid #deddd1;padding:1rem 0}
      .mb2b-ad h3{margin:0;color:#1c3835;font-size:1rem;font-weight:850}
      .mb2b-ad p{margin:.35rem 0 0;color:#66746b;font-size:.78rem}
      .mb2b-ad-actions{display:flex;flex-wrap:wrap;gap:.45rem}
      .mb2b-ad-actions .mb2b-button{min-height:2.25rem;padding:.4rem .65rem;font-size:.75rem}
      .mb2b-results{margin-top:2rem}
      .mb2b-results h3{margin:0 0 1rem;color:#1c3835;font:italic 1.6rem Georgia,serif}
      .mb2b-result-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
      .mb2b-result-card{border:1px solid #d3d0c1;background:#faf8f1;box-shadow:3px 4px 0 #e0ded2;padding:1.2rem;overflow-wrap:anywhere}
      .mb2b-result-card h4{margin:.65rem 0;color:#1c3835;font-size:1.15rem;font-weight:900}
      .mb2b-result-card p{white-space:pre-wrap;color:#55645c;font-size:.88rem;line-height:1.65}
      .mb2b-result-meta{color:#66746b;font-size:.78rem;font-weight:750}
      .mb2b-retry{margin-left:.5rem;border:0;background:none;color:#244d45;font:inherit;font-weight:900;text-decoration:underline;cursor:pointer}
      @media(max-width:640px){.mb2b-controls,.mb2b-formgrid,.mb2b-result-grid{grid-template-columns:1fr}.mb2b-wide,.mb2b-filter{grid-column:auto}.mb2b-ad{display:block}.mb2b-ad-actions{margin-top:.6rem}}
    `;
    document.head.append(style);
  };

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  const setNotice = (el, text, kind = "error") => {
    el.textContent = text;
    el.dataset.kind = kind;
    el.hidden = !text;
  };

  async function getJson(url) {
    const response = await fetch(url, { credentials: "include", headers: { Accept: "application/json" } });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `HTTP ${response.status}`);
    return payload;
  }

  async function postJson(data) {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${response.status}`);
    return payload;
  }

  function createEnhancement(main) {
    const anchorSection = main.querySelector('[aria-labelledby="submit-heading"]');
    if (!anchorSection || main.querySelector(`#${MOUNT_ID}`)) return;
    addStyles();
    const mount = make("section");
    mount.id = MOUNT_ID;
    mount.setAttribute("aria-label", "Mesteri hirdetés és kategóriaszűrés");
    anchorSection.insertAdjacentElement("afterend", mount);
    activeHost = mount;

    const wrap = make("div", "mb2b-wrap");
    const panel = make("div", "mb2b-panel");
    const heading = make("div", "mb2b-heading");
    const headerText = make("div");
    headerText.append(make("span", "mb2b-kicker", "Mestereknek · saját hirdetések"));
    headerText.append(make("h2", "", "Kategóriaszűrés és hirdetéskezelés"));
    heading.append(headerText);
    const login = document.createElement("a");
    login.className = "mb2b-login";
    login.href = `${BASE}/master/dashboard.php`;
    login.textContent = "Mesteri fiókba belépés";
    heading.append(login);
    panel.append(heading);

    const controls = make("div", "mb2b-controls");
    const filterLabel = make("label", "mb2b-filter");
    filterLabel.append(make("span", "mb2b-label", "Hirdetések szűrése kategóriánként"));
    const filter = make("select", "mb2b-select");
    filter.setAttribute("aria-label", "SQL kategóriák");
    filter.append(new Option("Kategóriák betöltése…", ""));
    filterLabel.append(filter);
    controls.append(filterLabel);
    panel.append(controls);

    const quotaNotice = make("div", "mb2b-notice");
    quotaNotice.setAttribute("role", "status");
    panel.append(quotaNotice);
    const status = make("div", "mb2b-notice");
    status.setAttribute("role", "status");
    status.hidden = true;
    panel.append(status);

    const loginPrompt = make("p", "", "A hirdetés feladásához jelentkezzen be a mesteri fiókjába.");
    loginPrompt.hidden = true;
    const form = make("form", "mb2b-form");
    form.noValidate = false;
    form.hidden = true;
    const formGrid = make("div", "mb2b-formgrid");
    const fields = {};
    const addField = (key, labelText, options = {}) => {
      const label = make("label", options.wide ? "mb2b-wide" : "");
      label.append(make("span", "mb2b-label", labelText));
      let input;
      if (options.multiline) {
        input = make("textarea", "mb2b-textarea");
      } else {
        input = make("input", "mb2b-input");
        input.type = options.type || "text";
      }
      input.name = key;
      input.required = true;
      if (options.min) input.minLength = options.min;
      if (options.max) input.maxLength = options.max;
      if (options.type === "email") input.autocomplete = "email";
      input.setAttribute("data-b2b-field", key);
      label.append(input);
      fields[key] = input;
      formGrid.append(label);
    };
    addField("title", "Hirdetés címe", { min: 2, max: 120 });
    addField("name", "Név / vállalkozás", { min: 2, max: 100 });
    addField("city", "Település", { min: 2, max: 100 });
    addField("email", "E-mail", { type: "email" });
    addField("phone", "Telefonszám", { min: 6, max: 35 });
    addField("description", "Részletes leírás (legalább 10 karakter)", { min: 10, max: 3000, multiline: true, wide: true });
    const consentLabel = make("label", "mb2b-consent mb2b-wide");
    const consent = make("input");
    consent.type = "checkbox";
    consent.required = true;
    consent.name = "consent";
    consentLabel.append(consent, make("span", "", "Hozzájárulok a megadott adatok hirdetésben történő megjelenítéséhez, és elfogadom a hirdetés szabályait."));
    formGrid.append(consentLabel);
    form.append(formGrid);
    const formActions = make("div", "mb2b-actions");
    const saveButton = make("button", "mb2b-button", "Hirdetés beküldése");
    saveButton.type = "submit";
    const cancelButton = make("button", "mb2b-button mb2b-button--quiet", "Szerkesztés megszakítása");
    cancelButton.type = "button";
    cancelButton.hidden = true;
    formActions.append(saveButton, cancelButton);
    form.append(formActions);
    panel.append(loginPrompt, form);

    const ownedTitle = make("h3", "mb2b-kicker", "Saját hirdetéseim");
    const ownedList = make("div", "mb2b-owned");
    panel.append(ownedTitle, ownedList);
    wrap.append(panel);
    const results = make("section", "mb2b-results");
    results.hidden = true;
    results.setAttribute("aria-live", "polite");
    wrap.append(results);
    mount.append(wrap);

    let categoryRows = [];
    let csrf = "";
    let account = null;
    let selectedCategory = "";
    let editingId = null;
    let context = null;
    let identityEmail = "";
    let categoriesAvailable = false;
    let categoriesLoading = true;

    const resetForm = () => {
      form.reset();
      editingId = null;
      cancelButton.hidden = true;
      saveButton.textContent = "Hirdetés beküldése";
    };
    cancelButton.addEventListener("click", resetForm);

    const updateFormEnabled = () => {
      const hasQuota = !!context && context.limit > context.used;
      const enabled = categoriesAvailable && !!account && (hasQuota || editingId !== null);
      form.hidden = !account;
      loginPrompt.hidden = !!account;
      for (const input of Object.values(fields)) input.disabled = !enabled;
      consent.disabled = !enabled;
      saveButton.disabled = !enabled;
      filter.disabled = !categoriesAvailable;
      if (categoriesLoading) {
        setNotice(quotaNotice, "A hirdetési kategóriák betöltése folyamatban…", "info");
      } else if (account && context) {
        if (context.limit === 0) {
          setNotice(quotaNotice, "AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ! Hirdetést kizárólag bejelentkezett mester adhat fel.");
        } else {
          setNotice(quotaNotice, `Csomagkeret: ${context.used} / ${context.limit} foglalt hirdetés. A függőben lévő és a jóváhagyott, még le nem járt hirdetések is beleszámítanak. ${context.tier === "profi" ? "Profi: legfeljebb 3." : "Maximalista: legfeljebb 15."}`, "good");
        }
        if (context.limit > 0 && context.used >= context.limit) {
          setNotice(quotaNotice, `Elérte a csomagkeretet (${context.used}/${context.limit}). A függőben lévő és jóváhagyott, még le nem járt hirdetések is foglalják a helyet.`);
          saveButton.disabled = !enabled;
        }
      } else if (!categoriesAvailable) {
        setNotice(quotaNotice, "A kategóriák SQL-forrása jelenleg nem érhető el. Hirdetésfeladás átmenetileg nem használható; a meglévő hirdetőtábla és a régi események továbbra is elérhetők.");
      } else {
        setNotice(quotaNotice, "Bejelentkezett mesterek Profi csomaggal legfeljebb 3, Maximalista csomaggal legfeljebb 15 hirdetést adhatnak fel. A függőben lévő és jóváhagyott hirdetések egyaránt beleszámítanak.", "good");
      }
    };

    const loadContext = async () => {
      try {
        const data = await getJson(`${ENDPOINT}?action=context`);
        if (data.ok !== true) throw new Error(data.error || "A fiókadatok nem érhetők el.");
        if (identityEmail !== (data.account?.email || "")) resetForm();
        identityEmail = data.account?.email || "";
        context = data;
        csrf = typeof data.csrf === "string" ? data.csrf : "";
        account = data.account?.role === "master" ? data.account : null;
        renderOwned();
      } catch (error) {
        context = null;
        account = null;
        ownedList.replaceChildren(make("p", "mb2b-notice", "A saját hirdetések és csomagkeret most nem tölthető be. Próbálja újra később."));
      }
      updateFormEnabled();
    };
    const refreshIdentity = () => {
      if (panel.isConnected && isTargetRoute()) void loadContext();
    };
    window.addEventListener("focus", refreshIdentity);
    window.addEventListener("pageshow", refreshIdentity);

    const renderOwned = () => {
      ownedList.replaceChildren();
      const ownAds = Array.isArray(context?.ads) ? context.ads : [];
      if (!account) {
        ownedList.append(make("p", "", "Saját hirdetései megtekintéséhez jelentkezzen be."));
        return;
      }
      if (!ownAds.length) {
        ownedList.append(make("p", "", "Még nincs saját hirdetése."));
        return;
      }
      ownAds.forEach((ad) => {
        const row = make("article", "mb2b-ad");
        const info = make("div");
        info.append(make("h3", "", String(ad.title || "Hirdetés")));
        const details = [ad.categoryName, ad.status === "pending" ? "Jóváhagyásra vár" : ad.status, ad.expiresAt ? `Lejárat: ${ad.expiresAt}` : ""].filter(Boolean).join(" · ");
        info.append(make("p", "", details || `Hirdetés #${ad.id}`));
        const actions = make("div", "mb2b-ad-actions");
        const edit = make("button", "mb2b-button mb2b-button--quiet", "Szerkesztés");
        edit.type = "button";
        edit.addEventListener("click", () => {
          const categoryKey = ad.categoryKey || ad.category_key || "";
          if (categoryKey) filter.value = categoryKey;
          selectedCategory = categoryKey;
          for (const key of Object.keys(fields)) fields[key].value = String(ad[key] ?? "");
          editingId = Number(ad.id);
          cancelButton.hidden = false;
          saveButton.textContent = "Módosítás mentése";
          form.hidden = false;
          updateFormEnabled();
          form.scrollIntoView({ behavior: "smooth", block: "center" });
          fields.title.focus();
        });
        const withdraw = make("button", "mb2b-button mb2b-button--quiet", "Visszavonás");
        withdraw.type = "button";
        withdraw.addEventListener("click", async () => {
          if (!window.confirm("Biztosan visszavonja ezt a hirdetést?")) return;
          withdraw.disabled = true;
          try {
            await postJson({ action: "withdraw", csrf, id: Number(ad.id) });
            resetForm();
            await Promise.all([loadContext(), refreshPublicResults()]);
            setNotice(status, "A hirdetést visszavontuk.", "good");
          } catch (error) {
            setNotice(status, error.message || "A visszavonás nem sikerült. Próbálja újra.");
            withdraw.disabled = false;
          }
        });
        actions.append(edit, withdraw);
        row.append(info, actions);
        ownedList.append(row);
      });
    };

    async function refreshPublicResults() {
      if (!selectedCategory || !categoriesAvailable) {
        results.hidden = true;
        results.replaceChildren();
        return;
      }
      results.hidden = false;
      results.replaceChildren(make("h3", "", "A kategória jóváhagyott hirdetései"), make("p", "", "Betöltés…"));
      try {
        const data = await getJson(`${ENDPOINT}?category=${encodeURIComponent(selectedCategory)}`);
        if (!Array.isArray(data.ads)) throw new Error("A hirdetések válasza hibás.");
        const category = categoryRows.find((row) => row.seed_key === selectedCategory);
        const title = make("h3", "", category ? `${category.name} · nyilvános hirdetések` : "Nyilvános hirdetések");
        const grid = make("div", "mb2b-result-grid");
        if (!data.ads.length) grid.append(make("p", "", "Ebben a kategóriában még nincs jóváhagyott hirdetés."));
        data.ads.forEach((ad) => {
          const card = make("article", "mb2b-result-card");
          card.append(make("span", "mb2b-result-meta", `${ad.categoryGroup || category?.main_block || "Szakmai hirdetés"} · ${ad.categoryName || category?.name || ""}`));
          card.append(make("h4", "", String(ad.title || "")));
          card.append(make("p", "", String(ad.description || "")));
          const meta = [ad.name, ad.city].filter(Boolean).join(" · ");
          if (meta) card.append(make("p", "mb2b-result-meta", meta));
          const contacts = make("p", "mb2b-result-meta");
          if (ad.email) {
            const mail = document.createElement("a");
            mail.href = `mailto:${String(ad.email).replace(/[\r\n]/g, "")}`;
            mail.textContent = String(ad.email);
            contacts.append(mail);
          }
          if (ad.phone) {
            if (contacts.childNodes.length) contacts.append(document.createTextNode(" · "));
            const phone = document.createElement("a");
            phone.href = `tel:${String(ad.phone).replace(/[^\d+]/g, "")}`;
            phone.textContent = String(ad.phone);
            contacts.append(phone);
          }
          if (contacts.childNodes.length) card.append(contacts);
          grid.append(card);
        });
        results.replaceChildren(title, grid);
      } catch (error) {
        const retry = make("button", "mb2b-retry", "Újrapróbálom");
        retry.type = "button";
        retry.addEventListener("click", refreshPublicResults);
        const message = make("p", "mb2b-notice", error.message || "A kategória hirdetései nem tölthetők be.");
        message.append(retry);
        results.replaceChildren(make("h3", "", "A kategória hirdetései"), message);
      }
    }

    filter.addEventListener("change", () => {
      selectedCategory = filter.value;
      void refreshPublicResults();
    });

    async function loadCategories() {
      filter.dataset.loading = "true";
      categoriesLoading = true;
      updateFormEnabled();
      try {
        const data = await getJson(`${ENDPOINT}?action=categories`);
        if (data.ok !== true || !Array.isArray(data.categories)) throw new Error(data.error || "A kategóriák nem tölthetők be.");
        categoryRows = data.categories;
        categoriesAvailable = categoryRows.length === 60;
        filter.replaceChildren(new Option("Válasszon kategóriát…", ""));
        if (categoriesAvailable) {
          const groups = new Map();
          categoryRows.slice().sort((a, b) => Number(a.sort_order) - Number(b.sort_order)).forEach((category) => {
            const groupName = String(category.main_block || "Egyéb");
            let group = groups.get(groupName);
            if (!group) {
              group = document.createElement("optgroup");
              group.label = groupName;
              groups.set(groupName, group);
              filter.append(group);
            }
            group.append(new Option(String(category.name), String(category.seed_key)));
          });
        } else {
          filter.replaceChildren(new Option("SQL kategóriák átmenetileg nem érhetők el", ""));
        }
        filter.dataset.loading = "false";
        categoriesLoading = false;
        updateFormEnabled();
        if (categoriesAvailable) setNotice(status, "");
        else setNotice(status, `A kategóriák SQL-forrása 60 helyett ${categoryRows.length} elemet adott; hirdetésfeladás biztonsági okból kikapcsolva.`);
      } catch (error) {
        categoriesAvailable = false;
        categoriesLoading = false;
        filter.replaceChildren(new Option("SQL kategóriák nem érhetők el", ""));
        filter.dataset.loading = "false";
        updateFormEnabled();
        setNotice(status, "A központi SQL-kategóriatár nem érhető el. A hirdetésfeladás az SQL-bekötés és a 60 kategória ellenőrzött importja után válik használhatóvá.", "error");
        const retry = make("button", "mb2b-retry", "Kategóriák újratöltése");
        retry.type = "button";
        retry.addEventListener("click", loadCategories);
        status.append(retry);
      }
    }
    void loadCategories();

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!categoriesAvailable || !account || !csrf || !selectedCategory) {
        setNotice(status, "Kategória, bejelentkezés és érvényes fiók szükséges a mentéshez.");
        return;
      }
      const data = {
        action: "save",
        csrf,
        categoryKey: selectedCategory,
        title: fields.title.value.trim(),
        description: fields.description.value.trim(),
        name: fields.name.value.trim(),
        city: fields.city.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        consent: consent.checked,
      };
      if (editingId !== null) data.id = editingId;
      if (!form.reportValidity()) return;
      if (data.description.length < 10 || data.description.length > 3000 ||
          data.title.length < 2 || data.title.length > 120 ||
          data.name.length < 2 || data.name.length > 100 ||
          data.city.length < 2 || data.city.length > 100 ||
          data.phone.length < 6 || data.phone.length > 35) {
        setNotice(status, "Ellenőrizze a kötelező mezők hosszát, majd próbálja újra.");
        return;
      }
      saveButton.disabled = true;
      setNotice(status, "Mentés folyamatban…", "good");
      try {
        await postJson(data);
        resetForm();
        await Promise.all([loadContext(), refreshPublicResults()]);
        setNotice(status, "A hirdetés mentve. Jóváhagyás után jelenik meg a nyilvános táblán.", "good");
      } catch (error) {
        setNotice(status, error.message || "A mentés nem sikerült. A kitöltött mezők megmaradtak.");
      } finally {
        updateFormEnabled();
      }
    });
    void loadContext();
  }

  const findAndEnhance = () => {
    if (!isTargetRoute()) {
      const existing = document.getElementById(MOUNT_ID);
      if (existing) existing.hidden = true;
      activeHost = null;
      return;
    }
    const existing = document.getElementById(MOUNT_ID);
    if (existing) existing.hidden = false;
    const main = Array.from(document.querySelectorAll("main")).find((node) =>
      node.querySelector('[aria-labelledby="submit-heading"]') &&
      node.querySelector("#temak") &&
      node.querySelector("#hirdetesek")
    );
    if (!main) return;
    // The deployed legacy bundle keeps the original board. Update only its
    // outdated package wording; never hide existing sections or examples.
    if (!main.dataset.b2bCopyUpdated) {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        node.nodeValue = node.nodeValue
          .replace(/kizárólag Maximalista csomaggal/g, "Profi vagy Maximalista csomaggal")
          .replace(/csak Maximalista csomaggal/g, "Profi vagy Maximalista csomaggal")
          .replace(/^Maximalista csomag$/, "Profi / Maximalista csomag");
      }
      main.dataset.b2bCopyUpdated = "true";
    }
    if (activeHost && !activeHost.isConnected) activeHost = null;
    if (!main.querySelector(`#${MOUNT_ID}`)) createEnhancement(main);
  };

  const init = () => {
    if (observer) return;
    findAndEnhance();
    observer = new MutationObserver((records) => {
      const relevant = records.some((record) => Array.from(record.addedNodes).some((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return false;
        return node.matches("main,[aria-labelledby='submit-heading']") ||
          !!node.querySelector("main [aria-labelledby='submit-heading']");
      }));
      if (relevant) findAndEnhance();
    });
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", findAndEnhance);
    window.addEventListener("hashchange", findAndEnhance);
    const push = history.pushState;
    history.pushState = function (...args) {
      const result = push.apply(this, args);
      queueMicrotask(findAndEnhance);
      return result;
    };
    const replace = history.replaceState;
    history.replaceState = function (...args) {
      const result = replace.apply(this, args);
      queueMicrotask(findAndEnhance);
      return result;
    };
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
