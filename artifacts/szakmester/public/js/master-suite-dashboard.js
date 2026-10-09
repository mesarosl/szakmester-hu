(() => {
  "use strict";
  const root = document.getElementById("master-suite");
  if (!root) return;
  const endpoint = root.dataset.endpoint;
  const sosEndpoint = root.dataset.sosEndpoint;
  const panel = document.getElementById("suite-panel");
  const accountStatus = document.getElementById("suite-account-status");
  const tabs = [...root.querySelectorAll("[data-tab]")];
  let context = null;
  let activeTab = "sos";
  let busy = false;
  let searchTimer = 0;
  let formDirty = false;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const date = (epoch) => {
    const parsed = Number(epoch);
    if (!Number.isFinite(parsed) || parsed <= 0) return "—";
    return new Intl.DateTimeFormat("hu-HU", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(parsed * 1000));
  };
  const money = (amount) => `${new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 }).format(Number(amount) || 0)} Ft`;
  const activeTabName = () => ({ sos: "SOS Szolgálat Beállítások", brigades: "Mestercsapat / Brigád Alapítása", products: "Gép- és Eszközbérlet Kezelés" })[activeTab];

  async function getContext() {
    const response = await fetch(`${endpoint}?action=context`, { credentials: "include", headers: { Accept: "application/json" } });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "A fiókadatok most nem érhetők el.");
    return data;
  }

  function accountHeader() {
    if (!context) return;
    formDirty = false;
    if (context.account) {
      accountStatus.textContent = `${context.account.name || "Mesterfiók"} · ${context.verifiedMaster ? "jóváhagyott mester" : "fiók"}`;
      accountStatus.classList.toggle("is-ready", Boolean(context.verifiedMaster));
    } else {
      accountStatus.textContent = "Nincs bejelentkezve";
      accountStatus.classList.remove("is-ready");
    }
  }

  function notice(kind, text) {
    return `<div class="sm-notice ${kind}" role="${kind === "error" ? "alert" : "status"}">${esc(text)}</div>`;
  }

  function signInMarkup() {
    if (context?.account) return `<div class="sm-item-top"><div><h3>Bejelentkezve: ${esc(context.account.name || "Mesterfiók")}</h3><p>A mesterfiók műveletei a meglévő Szakmester belépést használják.</p></div><button class="sm-button secondary" type="button" data-action="logout">Kilépés</button></div>`;
    return `<form class="sm-form sm-login" data-form="login"><h3>Belépés meglévő mesterfiókkal</h3><div class="sm-field"><label for="suite-email">E-mail-cím</label><input id="suite-email" name="email" type="email" autocomplete="username" required></div><div class="sm-field"><label for="suite-password">Jelszó</label><input id="suite-password" name="password" type="password" autocomplete="current-password" required></div><button class="sm-button" type="submit">Belépés</button><div data-form-error></div></form>`;
  }

  function sosView() {
    return `<p class="sm-eyebrow">01 / Készenlét és bejövő jelzések</p><h2>SOS Szolgálat Beállítások</h2>
      <p class="sm-panel-lead">Az alábbi, meglévő SOS-felület tartalmazza a valódi készenléti és inbox-vezérlőket. A beállításokat itt, a központi rendszerben módosíthatod.</p>
      ${notice("info", "A segítségkérések bármikor beküldhetők. A 60 km-es körzeti értesítés jelenleg a megfelelő mesterek belső inboxába érkezik; a készenlét önkéntes vállalás, legfeljebb 12 órára, és nem garantál választ vagy kiszállást. A Viber/WhatsApp megosztásnál te választod ki a címzettet. Automatikus telefonhívás, SMS vagy közösségi üzenetküldés nincs.")}
      ${context?.account ? "" : notice("warn", "A beágyazott inbox használatához jelentkezz be a megszokott mesterfiókoddal.")}
      <iframe class="sm-sos-frame" title="Szakmester SOS — mesteri készenlét és inbox" src="${esc(root.dataset.sosUrl)}"></iframe>`;
  }

  function accessRestriction() {
    if (!context?.account) return `${notice("warn", "A brigád- és hirdetéskezeléshez jelentkezz be a mesterfiókoddal.")}${signInMarkup()}`;
    if (!context.maximalista) return `${notice("warn", "A brigádkeresés, meghívás és gép-/eszközhirdetések a Maximalista csomag részei. A csomaghoz kapcsolódó jogosultságot itt nem lehet megvásárolni vagy módosítani. A jóváhagyott mesterek SOS-beállításai továbbra is elérhetők a SOS Szolgálat fülön.")}${signInMarkup()}`;
    return signInMarkup();
  }

  function brigadesView() {
    const brigades = Array.isArray(context?.brigades) ? context.brigades : [];
    const invites = Array.isArray(context?.invitations) ? context.invitations : [];
    const incoming = invites.filter((invite) => invite.toId === context?.account?.id && invite.status === "pending");
    const outgoing = invites.filter((invite) => invite.fromId === context?.account?.id);
    const ownBrigades = brigades.map((brigade) => {
      const isLeader = brigade.leaderId === context?.account?.id;
      const members = (brigade.memberNames || []).map(esc).join(", ");
      return `<article class="sm-item" data-brigade="${esc(brigade.id)}"><div class="sm-item-top"><div><h3>${esc(brigade.name)}</h3><p>${isLeader ? "Brigádvezető" : "Tag"} · ${esc(members || "Még nincs további tag")}</p><span class="sm-meta">Alapítva: ${date(brigade.createdAt)}</span></div><span class="sm-pill ${brigade.active ? "live" : ""}">${brigade.active ? "Aktív" : "Lezárt"}</span></div><div class="sm-button-row" style="margin-top:13px">${isLeader ? `<button class="sm-button danger" type="button" data-action="brigade-close" data-id="${esc(brigade.id)}">Brigád lezárása</button>` : `<button class="sm-button secondary" type="button" data-action="brigade-leave" data-id="${esc(brigade.id)}">Kilépés a brigádból</button>`}</div></article>`;
    }).join("");
    const inviteMarkup = incoming.map((invite) => `<article class="sm-item"><div class="sm-item-top"><div><h3>${esc(invite.brigadeName)}</h3><p>Brigádmeghívó</p><span class="sm-meta">${date(invite.createdAt)} · Lejárat: ${date(invite.expiresAt)}</span></div><span class="sm-pill">Meghívás</span></div><div class="sm-button-row" style="margin-top:12px"><button class="sm-button" type="button" data-action="invitation-respond" data-id="${esc(invite.id)}" data-decision="accepted">Elfogadás</button><button class="sm-button secondary" type="button" data-action="invitation-respond" data-id="${esc(invite.id)}" data-decision="declined">Elutasítás</button></div></article>`).join("");
    return `<p class="sm-eyebrow">02 / Közös munka</p><h2>Mestercsapat / Brigád Alapítása</h2><p class="sm-panel-lead">A saját csapataidat és meghívóidat itt követheted. Új brigád alapítása, mesterek keresése és meghívása a Maximalista csomag része.</p>${accessRestriction()}
      ${context?.account && context.verifiedMaster ? `<div class="sm-item"><div class="sm-item-top"><div><h3>Brigádok, amelyekhez csatlakoztál</h3><p>Vezetőként kezelheted, tagként bármikor elhagyhatod az aktív brigádot.</p></div><span class="sm-pill">${brigades.length} csapat</span></div></div><div class="sm-list" style="margin-top:12px">${ownBrigades || `<div class="sm-empty"><strong>Még nem csatlakoztál brigádhoz</strong>${context.maximalista ? "Alapíts csapatot vagy fogadj el egy meghívást." : "Elfogadott meghívások után a csapataid itt jelennek meg."}</div>`}</div>` : ""}
      ${context?.account && context.maximalista ? `<form class="sm-form" data-form="brigade-create"><h3>Új brigád</h3><div class="sm-field"><label for="brigade-name">Brigád neve</label><input id="brigade-name" name="name" maxlength="120" required placeholder="Például: villanyszerelő csapat"></div><button class="sm-button" type="submit">Brigád létrehozása</button><div data-form-error></div></form>
      <div class="sm-form"><h3>Mester keresése meghíváshoz</h3><div class="sm-field"><label for="master-search">Név vagy szakma</label><input id="master-search" type="search" autocomplete="off" placeholder="Kezdj el gépelni…"><span class="sm-field-hint">Csak jelenleg jóváhagyott mesterek találhatók. Telefonszám és e-mail-cím nem jelenik meg.</span></div><div id="master-search-results" class="sm-list"><div class="sm-empty">Írj be legalább két karaktert a kereséshez.</div></div><div data-form-error></div></div>
      ${outgoing.length ? `<h3 style="margin:24px 0 10px">Kimenő meghívók</h3><div class="sm-list">${outgoing.map((invite) => `<article class="sm-item"><div class="sm-item-top"><div><h3>${esc(invite.brigadeName)}</h3><p>Meghívás elküldve · ${date(invite.createdAt)}</p></div><span class="sm-pill ${invite.status === "accepted" ? "live" : invite.status === "pending" ? "draft" : ""}">${invite.status === "accepted" ? "Elfogadva" : invite.status === "pending" ? "Válaszra vár" : invite.status === "declined" ? "Elutasítva" : esc(invite.status)}</span></div></article>`).join("")}</div>` : ""}` : ""}
      ${context?.account && context.verifiedMaster && incoming.length ? `<h3 style="margin:24px 0 10px">Beérkező meghívók</h3><div class="sm-list">${inviteMarkup}</div>` : ""}`;
  }

  function productCard(product) {
    const type = product.trade_type === "rental" ? "Bérlés · napi díj" : "Eladó termék";
    const status = product.published ? "Közzétéve" : "Piszkozat";
    const approved = Boolean(context?.verifiedMaster);
    const canManage = approved && Boolean(context?.maximalista);
    const actions = approved ? `<div class="sm-button-row">${canManage ? `<button class="sm-button secondary" type="button" data-action="product-edit" data-id="${esc(product.id)}">Szerkesztés</button>` : ""}${product.published ? `<button class="sm-button secondary" type="button" data-action="product-publish" data-id="${esc(product.id)}" data-published="false">Visszavonás</button>` : canManage ? `<button class="sm-button" type="button" data-action="product-publish" data-id="${esc(product.id)}" data-published="true">Közzététel</button>` : ""}<button class="sm-button danger" type="button" data-action="product-delete" data-id="${esc(product.id)}">Törlés</button></div>` : "";
    return `<article class="sm-item"><div class="sm-item-top"><div><h3>${esc(product.title)}</h3><p>${esc(product.description || "Leírás nélkül")}</p><div class="sm-button-row"><span class="sm-pill">${type}</span><span class="sm-pill ${product.published ? "live" : "draft"}">${status}</span><span class="sm-pill ${product.available ? "live" : "unavailable"}">${product.available ? "Elérhető" : "Nem elérhető"}</span></div></div><span class="sm-price">${money(product.price)}${product.trade_type === "rental" ? "<small> / nap</small>" : ""}</span></div><p class="sm-meta">Frissítve: ${date(product.updatedAt)}</p>${actions}</article>`;
  }

  function productForm(product = null) {
    const editing = Boolean(product);
    return `<form class="sm-form" data-form="product-save" data-edit-id="${editing ? esc(product.id) : ""}"><h3>${editing ? "Hirdetés szerkesztése" : "Új hirdetés"}</h3>
      <div class="sm-field"><label for="product-title">Megnevezés</label><input id="product-title" name="title" maxlength="180" required value="${esc(product?.title || "")}"></div>
      <div class="sm-field"><label for="product-description">Leírás</label><textarea id="product-description" name="description" maxlength="3000">${esc(product?.description || "")}</textarea></div>
      <div class="sm-row"><div class="sm-field"><label for="trade-type">Hirdetés típusa</label><select id="trade-type" name="trade_type"><option value="sale" ${product?.trade_type !== "rental" ? "selected" : ""}>Eladó termék</option><option value="rental" ${product?.trade_type === "rental" ? "selected" : ""}>Bérelhető gép/szerszám</option></select></div>
      <div class="sm-field"><label for="product-price" id="price-label">${product?.trade_type === "rental" ? "Napi díj (Ft)" : "Ár (Ft)"}</label><input id="product-price" name="price" type="number" min="0" step="1" inputmode="numeric" required value="${product ? esc(product.price) : ""}"></div></div>
      <div class="sm-field"><label><input type="checkbox" name="available" ${product?.available !== false ? "checked" : ""}> Jelenleg elérhető</label><span class="sm-field-hint">Az elérhetőség a közzétételtől külön állapot.</span></div>
      <div class="sm-row"><div class="sm-field"><label for="public-name">Nyilvános név</label><input id="public-name" name="publicName" maxlength="120" required value="${esc(product?.publicName || context?.account?.name || "")}"></div>
      <div class="sm-field"><label for="public-phone">Nyilvános telefonszám</label><input id="public-phone" name="publicPhone" type="tel" maxlength="40" required value="${esc(product?.publicPhone || "")}"></div></div>
      ${editing && product.published ? notice("warn", "A mentés módosítja a közzétett hirdetést; a rendszer a módosított hirdetést visszavonja. Mentés után újra közzé kell tenned.") : ""}
      <div class="sm-button-row"><button class="sm-button" type="submit">${editing ? "Módosítás mentése" : "Piszkozat létrehozása"}</button><button class="sm-button secondary" type="button" data-action="product-cancel">Mégse</button></div><div data-form-error></div></form>`;
  }

  function productsView() {
    const products = Array.isArray(context?.products) ? context.products : [];
    const limit = Number(context?.quota) || 50;
    return `<p class="sm-eyebrow">03 / Hirdetések</p><h2>Gép- és Eszközbérlet Kezelés</h2><p class="sm-panel-lead">Kezeld saját hirdetéseidet. Legfeljebb ${limit} termék vagy bérleti ajánlat tartható nyilván; az új hirdetés piszkozatként készül.</p>${accessRestriction()}
      ${context?.account && context.verifiedMaster && !context.maximalista ? notice("warn", "A Maximalista hozzáférés jelenleg nem aktív. Új hirdetést nem hozhatsz létre, a meglévő hirdetéseidet nem szerkesztheted és nem teheted közzé újra. Saját hirdetésed visszavonása és törlése továbbra is elérhető.") : ""}
      ${context?.account && context.verifiedMaster ? `<div class="sm-item-top"><div><h3>Saját hirdetéseid</h3><p>A közzétett és piszkozat állapot, valamint az elérhetőség külön látható.</p></div><span class="sm-pill">${products.length}${context.maximalista ? ` / ${limit}` : ""}</span></div>${context.maximalista ? products.length >= limit ? notice("warn", `Elérted az ${limit} hirdetéses keretet. Új hirdetést most nem lehet létrehozni.`) : productForm() : ""}<div class="sm-list">${products.map(productCard).join("") || `<div class="sm-empty"><strong>Még nincs saját hirdetésed</strong>${context.maximalista ? "Az első eladó terméked vagy bérleti ajánlatod piszkozatként indul." : "Jelenleg nincs olyan saját hirdetésed, amelyet vissza kellene vonnod vagy törölnöd."}</div>`}</div>` : ""}`;
  }

  function render() {
    accountHeader();
    tabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.tab === activeTab)));
    if (!context) return;
    panel.innerHTML = activeTab === "sos" ? sosView() : activeTab === "brigades" ? brigadesView() : productsView();
    if (panel.dataset.flash) {
      panel.insertAdjacentHTML("afterbegin", notice("success", panel.dataset.flash));
      delete panel.dataset.flash;
    }
  }

  async function refresh({ preserveFocus = false } = {}) {
    try {
      const next = await getContext();
      const accessChanged = !context || next.account?.id !== context.account?.id
        || next.verifiedMaster !== context.verifiedMaster || next.maximalista !== context.maximalista;
      context = next;
      if (accessChanged || !(preserveFocus && (busy || formDirty || panel.contains(document.activeElement)))) render();
      return true;
    } catch (error) {
      if (!context) {
        panel.innerHTML = `<div class="sm-error-view">${notice("error", error.message)}<button class="sm-button" type="button" data-action="retry">Újrapróbálás</button></div>`;
        accountStatus.textContent = "A fiókadatok nem érhetők el";
      } else {
        showError(error.message);
      }
      return false;
    }
  }

  function showError(message, target = panel) {
    const place = target.querySelector("[data-form-error]") || target;
    place.innerHTML = notice("error", message);
    if (/csrf|token|lejárt|unauthor/i.test(message)) {
      place.insertAdjacentHTML("beforeend", `<button class="sm-button secondary" type="button" data-action="retry">Újratöltés</button>`);
    }
  }

  async function post(payload) {
    if (!context?.csrf) throw new Error("A biztonsági token nem érhető el. Töltsd újra a felületet.");
    const url = new URL(endpoint, window.location.href);
    url.searchParams.set("action", payload.action);
    const response = await fetch(url, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", "X-CSRF-Token": context.csrf, Accept: "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || (response.status === 401 || response.status === 403 ? "A CSRF token lejárt vagy hiányzik. Töltsd újra a felületet." : "A művelet nem sikerült. Próbáld újra."));
  }

  async function accountAction(action, credentials = {}) {
    const response = await fetch(`${sosEndpoint}?action=${encodeURIComponent(action)}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": context.csrf, Accept: "application/json" },
      body: JSON.stringify({ ...credentials, csrfToken: context.csrf })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || (response.status === 401 || response.status === 403 ? "A CSRF token lejárt vagy hiányzik. Töltsd újra a felületet." : "A fiókművelet nem sikerült."));
  }

  async function mutate(payload, successText, target = panel) {
    if (busy) return;
    busy = true;
    const submit = target.querySelector('button[type="submit"]');
    const submitText = submit?.textContent;
    if (submit) { submit.disabled = true; submit.textContent = "Folyamatban…"; }
    try {
      await post(payload);
      panel.dataset.flash = successText;
      await refresh();
    } catch (error) { showError(error.message, target); }
    finally {
      busy = false;
      if (submit?.isConnected) { submit.disabled = false; submit.textContent = submitText; }
    }
  }

  async function searchMasters(query) {
    const resultBox = panel.querySelector("#master-search-results");
    if (!resultBox || query.length < 2) {
      if (resultBox) resultBox.innerHTML = `<div class="sm-empty">Írj be legalább két karaktert a kereséshez.</div>`;
      return;
    }
    resultBox.innerHTML = `<div class="sm-skeleton"></div>`;
    try {
      const response = await fetch(`${endpoint}?action=search&q=${encodeURIComponent(query)}`, { credentials: "include", headers: { Accept: "application/json" } });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "A mesterek keresése nem sikerült.");
      if (!data.masters?.length) {
        resultBox.innerHTML = `<div class="sm-empty"><strong>Nincs találat</strong>Ehhez a névhez vagy szakmához nem találtunk jelenleg jóváhagyott mestert.</div>`;
        return;
      }
      resultBox.innerHTML = data.masters.map((master) => `<article class="sm-item"><div class="sm-item-top"><div><h3>${esc(master.name)}</h3><p>${esc(master.trade || "Jóváhagyott mester")}</p></div><button class="sm-button" type="button" data-action="invite-target" data-target-id="${esc(master.id)}">Meghívás</button></div><div class="sm-invite-select" hidden><label class="sm-field"><span>Brigád kiválasztása</span><select data-invite-brigade>${(context.brigades || []).filter((b) => b.active && b.leaderId === context.account.id).map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join("")}</select></label><button class="sm-button secondary" type="button" data-action="send-invite" data-target-id="${esc(master.id)}">Meghívó küldése</button></div></article>`).join("");
    } catch (error) { resultBox.innerHTML = notice("error", error.message); }
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;
    render();
  }));

  panel.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    const formData = new FormData(form);
    if (form.dataset.form === "login") {
      const submit = form.querySelector('button[type="submit"]');
      if (submit) { submit.disabled = true; submit.textContent = "Belépés…"; }
      accountAction("login", { email: String(formData.get("email") || ""), password: String(formData.get("password") || "") })
        .then(async () => { panel.dataset.flash = "Sikeres belépés; a mesterfiók adatai frissültek."; await refresh(); })
        .catch((error) => showError(error.message, form))
        .finally(() => { if (submit) { submit.disabled = false; submit.textContent = "Belépés"; } });
    } else if (form.dataset.form === "brigade-create") {
      mutate({ action: "brigade-create", name: String(formData.get("name") || "").trim() }, "A brigád létrejött.", form);
    } else if (form.dataset.form === "product-save") {
      const payload = { action: "product-save", title: String(formData.get("title") || "").trim(), description: String(formData.get("description") || "").trim(), trade_type: formData.get("trade_type"), price: Number(formData.get("price")), available: formData.has("available"), publicName: String(formData.get("publicName") || "").trim(), publicPhone: String(formData.get("publicPhone") || "").trim() };
      if (form.dataset.editId) payload.id = form.dataset.editId;
      mutate(payload, form.dataset.editId ? "A hirdetés módosításai elmentve." : "A piszkozat létrejött.", form);
    }
  });

  panel.addEventListener("input", (event) => {
    formDirty = true;
    if (event.target.id !== "master-search") return;
    clearTimeout(searchTimer);
    const query = event.target.value.trim();
    searchTimer = setTimeout(() => searchMasters(query), 280);
  });

  panel.addEventListener("change", (event) => {
    formDirty = true;
    if (event.target.id === "trade-type") {
      const label = panel.querySelector("#price-label");
      if (label) label.textContent = event.target.value === "rental" ? "Napi díj (Ft)" : "Ár (Ft)";
    }
  });

  panel.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "retry") { context = null; panel.innerHTML = `<div class="sm-loader"><div class="sm-skeleton"></div></div>`; await refresh(); return; }
    if (action === "product-cancel") { render(); return; }
    if (action === "logout") {
      try {
        await accountAction("logout");
        panel.dataset.flash = "Kiléptél a mesterfiókból.";
        await refresh();
      } catch (error) { showError(error.message); }
      return;
    }
    if (action === "product-edit") {
      const product = context.products.find((item) => String(item.id) === button.dataset.id);
      if (!product) return;
      panel.querySelector(".sm-form[data-form=product-save]")?.remove();
      const formMarkup = productForm(product);
      const firstList = panel.querySelector(".sm-list");
      if (firstList) firstList.insertAdjacentHTML("beforebegin", formMarkup);
      panel.querySelector("#product-title")?.focus();
      return;
    }
    if (action === "product-delete") {
      if (!window.confirm("Törlöd ezt a hirdetést véglegesen? A művelet nem vonható vissza.")) return;
      await mutate({ action: "product-delete", id: button.dataset.id }, "A hirdetés törölve.");
      return;
    }
    if (action === "product-publish") {
      if (button.dataset.published === "true") {
        const product = context.products.find((item) => String(item.id) === button.dataset.id);
        const accepted = window.confirm(`Nyilvános közzététel: a hirdetésen szereplő név (${product?.publicName || "—"}) és telefonszám (${product?.publicPhone || "—"}) bárki számára látható lesz. Hozzájárulsz ehhez?`);
        if (!accepted) return;
        await mutate({ action: "product-publish", id: button.dataset.id, published: true, contactConsent: true }, "A hirdetés közzétéve; a megadott kapcsolati adatok nyilvánosak.");
      } else if (window.confirm("Visszavonod a hirdetést a nyilvános piactérről?")) {
        await mutate({ action: "product-publish", id: button.dataset.id, published: false, contactConsent: true }, "A hirdetés visszavonva.");
      }
      return;
    }
    if (action === "brigade-leave" || action === "brigade-close") {
      const isClose = action === "brigade-close";
      if (!window.confirm(isClose ? "Lezárod ezt a brigádot? A tagok számára megszűnik az aktív tagság." : "Kilépsz ebből a brigádból?")) return;
      await mutate({ action: isClose ? "brigade-close" : "brigade-leave", id: button.dataset.id }, isClose ? "A brigád lezárult." : "Kiléptél a brigádból.");
      return;
    }
    if (action === "invitation-respond") {
      await mutate({ action: "invitation-respond", id: button.dataset.id, decision: button.dataset.decision }, button.dataset.decision === "accepted" ? "Elfogadtad a meghívást." : "Elutasítottad a meghívást.");
      return;
    }
    if (action === "invite-target") {
      const card = button.closest(".sm-item");
      const select = card?.querySelector(".sm-invite-select");
      if (!context.brigades?.some((b) => b.active && b.leaderId === context.account.id)) {
        showError("Előbb hozz létre egy brigádot, vagy válassz olyan csapatot, amelynek te vagy a vezetője.");
        return;
      }
      if (select) select.hidden = !select.hidden;
      return;
    }
    if (action === "send-invite") {
      const card = button.closest(".sm-item");
      const brigadeId = card?.querySelector("[data-invite-brigade]")?.value;
      if (!brigadeId) { showError("Előbb hozz létre egy brigádot, amelybe meghívást küldhetsz."); return; }
      await mutate({ action: "brigade-invite", brigadeId, targetId: button.dataset.targetId }, "A brigádmeghívó elküldve.");
    }
  });

  refresh();
  window.setInterval(() => refresh({ preserveFocus: true }), 30000);
  window.addEventListener("focus", () => refresh({ preserveFocus: true }));
})();
