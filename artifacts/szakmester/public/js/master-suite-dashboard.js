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
  const entryQuery = new URLSearchParams(window.location.search);
  const entrySection = entryQuery.get("section");
  let activeTab = ["sos", "brigades", "products"].includes(entrySection) ? entrySection : "sos";
  let busy = false;
  let searchTimer = 0;
  let formDirty = false;
  const categoryCache = new Map();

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
    const type = product.trade_type === "rental" ? `Bérlés · ${product.rentalUnit === "hour" ? "óradíj" : "napidíj"}` : "Eladó termék";
    const status = product.published ? "Közzétéve" : "Piszkozat";
    const approved = Boolean(context?.verifiedMaster);
    const canManage = approved && Boolean(context?.marketGrant?.enabled);
    const actions = approved ? `<div class="sm-button-row">${canManage ? `<button class="sm-button secondary" type="button" data-action="product-edit" data-id="${esc(product.id)}">Szerkesztés</button>` : ""}${product.published ? `<button class="sm-button secondary" type="button" data-action="product-publish" data-id="${esc(product.id)}" data-published="false">Visszavonás</button>` : canManage ? `<button class="sm-button" type="button" data-action="product-publish" data-id="${esc(product.id)}" data-published="true">Közzététel</button>` : ""}<button class="sm-button danger" type="button" data-action="product-delete" data-id="${esc(product.id)}">Törlés</button></div>` : "";
     const images = Array.isArray(product.images) ? product.images : [];
     const imageMarkup = images.length ? `<div class="sm-seller-images" aria-label="Hirdetés képei">${images.map((image) => `<img src="${esc(image.url)}" alt="${esc(image.name || product.title)}" loading="lazy">`).join("")}</div>` : "";
      return `<article class="sm-item"><div class="sm-item-top"><div><h3>${esc(product.title)}</h3><p>${esc(product.description || "Leírás nélkül")}</p><div class="sm-button-row"><span class="sm-pill">${type}</span><span class="sm-pill ${product.published ? "live" : "draft"}">${status}</span><span class="sm-pill ${product.available ? "live" : "unavailable"}">${product.available ? "Elérhető" : "Nem elérhető"}</span></div></div><span class="sm-price">${money(product.price)}${product.trade_type === "rental" ? `<small> / ${product.rentalUnit === "hour" ? "óra" : "nap"}</small>` : ""}</span></div>${imageMarkup}<p class="sm-meta">Frissítve: ${date(product.updatedAt)}</p>${actions}</article>`;
  }

  async function getCategories(tradeType) {
    if (categoryCache.has(tradeType)) return categoryCache.get(tradeType);
    const transactionType = tradeType === "rental" ? "RENTAL" : "SALE";
    const request = fetch(`${endpoint}?action=categories&transaction_type=${transactionType}`, { credentials: "include", headers: { Accept: "application/json" } })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) throw new Error(data.error || "A kategóriák most nem érhetők el.");
        return Array.isArray(data.categories) ? data.categories : [];
      })
      .catch((error) => {
        categoryCache.delete(tradeType);
        throw error;
      });
    categoryCache.set(tradeType, request);
    return request;
  }

  async function populateProductCategories(form, wantedKey = "") {
    const select = form.querySelector("[data-category-select]");
    const feedback = form.querySelector("[data-category-state]");
    if (!select || !feedback) return;
    form.querySelector("[data-category-retry]")?.remove();
    const type = form.querySelector('[name="trade_type"]').value;
    const categoryKeyExists = form.dataset.hasCategory === "true";
    const photosExist = form.dataset.hasImages === "true";
    const canUseLegacyFallback = context?.catalogRequired === false && !categoryKeyExists && !photosExist;
    const setLegacyFallback = (enabled) => {
      const categoryInput = form.querySelector("[data-category-select]");
      const imageInput = form.querySelector('[name="images[]"]');
      const categoryNotice = form.querySelector("[data-catalog-notice]");
      form.dataset.legacyFallback = String(enabled);
      if (enabled) {
        categoryInput?.removeAttribute("required");
        imageInput?.removeAttribute("required");
        if (imageInput) imageInput.disabled = true;
        if (categoryNotice) {
          categoryNotice.className = "sm-notice warn sm-catalog-fallback";
          categoryNotice.textContent = "Szöveges örökölt mód: az új kategória- és fotófeltöltési folyamat a központi SQL-kapcsolat beállítására vár. Most a meglévő szöveges hirdetésmezőket mentheted; kategóriát nem helyettesítünk kitalált listával.";
        }
      } else {
        if (imageInput) imageInput.disabled = false;
        if (categoryNotice) {
          categoryNotice.className = "";
          categoryNotice.textContent = "";
        }
        if (!form.dataset.editId || photosExist || categoryKeyExists) categoryInput?.setAttribute("required", "");
        else categoryInput?.removeAttribute("required");
        if ((!form.dataset.editId || photosExist || categoryKeyExists) && form.dataset.existingImages !== "true") imageInput?.setAttribute("required", "");
        else imageInput?.removeAttribute("required");
      }
    };
    const requestId = String(Number(select.dataset.requestId || 0) + 1);
    select.dataset.requestId = requestId;
    select.disabled = true;
    select.innerHTML = `<option value="">Kategóriák betöltése…</option>`;
    feedback.textContent = "Kategóriák betöltése…";
    feedback.className = "sm-field-hint";
    try {
      const categories = await getCategories(type);
      if (!select.isConnected || select.dataset.requestId !== requestId) return;
      setLegacyFallback(canUseLegacyFallback && categories.length === 0);
      const legacyWithoutCategory = form.dataset.legacyNoCategory === "true";
      const options = categories.map((category) => `<option value="${esc(category.seed_key)}">${esc(category.name)}</option>`).join("");
      select.innerHTML = `${legacyWithoutCategory ? `<option value="">Régi hirdetés — kategória nélkül</option>` : `<option value="">Válassz kategóriát</option>`}${options}`;
      if (wantedKey && categories.some((category) => String(category.seed_key) === String(wantedKey))) select.value = wantedKey;
      else if (legacyWithoutCategory && !wantedKey) select.value = "";
      else select.value = "";
      select.disabled = categories.length === 0 && !legacyWithoutCategory;
      feedback.textContent = categories.length ? "A kategóriát a központi SQL-katalógus biztosítja." : "Ehhez a típushoz jelenleg nincs elérhető kategória.";
    } catch (error) {
      if (!select.isConnected || select.dataset.requestId !== requestId) return;
      setLegacyFallback(canUseLegacyFallback);
      select.innerHTML = `<option value="">Kategória nem érhető el</option>`;
      select.disabled = true;
      feedback.textContent = `A központi kategóriák nem érhetők el: ${error.message} A kitöltött mezők megmaradtak; próbáld újra később.`;
      feedback.className = "sm-field-hint sm-category-error";
      feedback.insertAdjacentHTML("afterend", `<button class="sm-button secondary" type="button" data-category-retry>Újrapróbálás</button>`);
    }
  }

  function paintImagePreviews(form) {
    const input = form.querySelector('[name="images[]"]');
    const preview = form.querySelector("[data-image-preview]");
    if (!input || !preview) return;
    const selected = [...input.files];
    const retained = form.dataset.existingImages === "true" && selected.length === 0;
    if (!selected.length) {
      preview.innerHTML = retained ? `<p class="sm-field-hint">A meglévő képek megmaradnak. Új képek kiválasztásával a teljes képsor lecserélhető.</p>` : `<p class="sm-field-hint">Válassz 1–3 JPG, JPEG vagy PNG képet (legfeljebb 8 MiB / kép).</p>`;
      return;
    }
    preview.innerHTML = selected.map((file) => {
      const objectUrl = URL.createObjectURL(file);
      return `<figure><img src="${objectUrl}" alt="Kiválasztott kép: ${esc(file.name)}"><figcaption>${esc(file.name)}</figcaption></figure>`;
    }).join("");
  }

  function productForm(product = null) {
    const editing = Boolean(product);
    const photos = Array.isArray(product?.images) ? product.images : [];
    const hasImages = photos.length >= 1 && photos.length <= 3;
    const hasCategory = Boolean(product?.category_key || product?.categoryKey);
    const photosExist = photos.length > 0;
    return `<form class="sm-form" data-form="product-save" data-edit-id="${editing ? esc(product.id) : ""}" data-legacy-no-category="${editing && !hasCategory ? "true" : "false"}" data-existing-images="${hasImages ? "true" : "false"}" data-has-images="${photosExist ? "true" : "false"}" data-has-category="${hasCategory ? "true" : "false"}" data-legacy-fallback="false"><h3>${editing ? "Hirdetés szerkesztése" : "Új hirdetés"}</h3><div data-catalog-notice role="status"></div>
      <div class="sm-field"><label for="product-title">Megnevezés</label><input id="product-title" name="title" maxlength="180" required value="${esc(product?.title || "")}"></div>
      <div class="sm-field"><label for="product-description">Leírás</label><textarea id="product-description" name="description" maxlength="3000">${esc(product?.description || "")}</textarea></div>
       <div class="sm-row"><div class="sm-field"><label for="trade-type">Hirdetés típusa</label><select id="trade-type" name="trade_type"><option value="sale" ${product?.trade_type !== "rental" ? "selected" : ""}>Eladó termék</option><option value="rental" ${product?.trade_type === "rental" ? "selected" : ""}>Bérelhető gép/szerszám</option></select></div>
       <div class="sm-field"><label for="product-price" id="price-label">${product?.trade_type === "rental" ? (product?.rentalUnit === "hour" ? "Óradíj (Ft)" : "Napidíj (Ft)") : "Ár (Ft)"}</label><input id="product-price" name="price" type="number" min="0" step="1" inputmode="numeric" required value="${product ? esc(product.price) : ""}"></div></div>
      <div class="sm-field"><label for="product-category">Kategória${editing && !hasCategory ? " (régi hirdetésnél nem kötelező)" : ""}</label><select id="product-category" name="category_key" data-category-select ${!editing || hasCategory ? "required" : ""}><option value="">Kategóriák betöltése…</option></select><span class="sm-field-hint" data-category-state role="status">A központi kategóriák betöltése…</span></div>
      <div class="sm-field"><label for="product-images">Termékfotók${editing && hasImages ? " (megtarthatod vagy lecserélheted)" : ""}</label><input id="product-images" name="images[]" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple ${!editing || (!hasImages && !(editing && !hasCategory && !photosExist)) ? "required" : ""} aria-describedby="product-image-help"><span class="sm-field-hint" id="product-image-help">${editing && hasImages ? "Ha új képeket választasz, 1–3 fájlt adj meg. A meglévő képek fájlválasztás nélkül megmaradnak." : editing && !hasCategory && !photosExist ? "Ez régi, kép nélküli hirdetés. Választhatsz 1–3 képet, vagy a kategória és képmező érintetlenül hagyásával szerkesztheted tovább." : "Legalább 1, legfeljebb 3 JPG/JPEG/PNG/WebP kép, legfeljebb 8 MiB fájlonként. A képek optimalizált WebP-formátumban kerülnek mentésre."}</span><div class="sm-image-preview" data-image-preview aria-live="polite"></div>${photosExist ? `<div class="sm-existing-images" aria-label="Jelenlegi képek">${photos.map((image) => `<img src="${esc(image.url)}" alt="${esc(image.name || product.title)}" loading="lazy">`).join("")}</div>` : ""}</div>
      <div class="sm-field"><label><input type="checkbox" name="available" ${product?.available !== false ? "checked" : ""}> Jelenleg elérhető</label><span class="sm-field-hint">Az elérhetőség a közzétételtől külön állapot.</span></div>
      <div class="sm-row"><div class="sm-field"><label for="public-name">Nyilvános név</label><input id="public-name" name="publicName" maxlength="120" required value="${esc(product?.publicName || context?.account?.name || "")}"></div>
      <div class="sm-field"><label for="public-phone">Nyilvános telefonszám</label><input id="public-phone" name="publicPhone" type="tel" maxlength="40" required value="${esc(product?.publicPhone || "")}"></div></div>
      <h4 class="sm-commerce-form-heading">Webshop és bérlés adatai</h4>
      <div class="sm-row"><div class="sm-field"><label for="product-stock">Készlet / elérhető mennyiség</label><input id="product-stock" name="stock" type="number" min="0" step="1" value="${esc(product?.stock ?? 0)}"></div><div class="sm-field"><label for="product-prev-price">Korábbi ár (Ft, opcionális)</label><input id="product-prev-price" name="previousPrice" type="number" min="0" step="1" value="${esc(product?.previousPrice ?? "")}"></div></div>
      <div class="sm-row"><div class="sm-field"><label for="product-shipping">Szállítási díj (Ft)</label><input id="product-shipping" name="shippingFee" type="number" min="0" step="1" value="${esc(product?.shippingFee ?? 0)}"></div><div class="sm-field"><label for="product-rental-unit">Bérleti díj egysége</label><select id="product-rental-unit" name="rentalUnit"><option value="day" ${product?.rentalUnit !== "hour" ? "selected" : ""}>Nap</option><option value="hour" ${product?.rentalUnit === "hour" ? "selected" : ""}>Óra</option></select></div></div>
      <div class="sm-row"><div class="sm-field"><label for="product-model">Modell</label><input id="product-model" name="model" maxlength="160" value="${esc(product?.model || "")}"></div><div class="sm-field"><label for="product-dimensions">Méretek</label><input id="product-dimensions" name="dimensions" maxlength="160" value="${esc(product?.dimensions || "")}"></div></div>
      <div class="sm-row"><div class="sm-field"><label for="product-warranty">Garancia</label><input id="product-warranty" name="warranty" maxlength="160" value="${esc(product?.warranty || "")}"></div><div class="sm-field"><label for="product-carrier">Szállító</label><input id="product-carrier" name="carrier" maxlength="160" value="${esc(product?.carrier || "")}"></div></div>
      <div class="sm-row"><div class="sm-field"><label for="product-arrival">Várható érkezés</label><input id="product-arrival" name="arrival" maxlength="160" value="${esc(product?.arrival || "")}"></div><div class="sm-field"><label for="product-video">Videó URL (YouTube / Vimeo HTTPS)</label><input id="product-video" name="videoUrl" type="url" maxlength="500" value="${esc(product?.videoUrl || "")}"></div></div>
      <div class="sm-field"><label for="product-variants">Változatok (soronként: méret; szín; készlet)</label><textarea id="product-variants" name="variantRows" rows="4" placeholder="M; fekete; 4">${(Array.isArray(product?.variants) ? product.variants : []).map((variant) => `${variant.size || ""}; ${variant.color || ""}; ${variant.stock ?? 0}`).join("\n")}</textarea><span class="sm-field-hint">Példa: M; fekete; 4. A szerver véglegesíti és ellenőrzi a változatokat.</span></div>
       ${editing && product.published ? notice("warn", "A mentés módosítja a közzétett hirdetést; a rendszer a módosított hirdetést visszavonja. Mentés után újra közzé kell tenned.") : ""}
      <div class="sm-button-row"><button class="sm-button" type="submit">${editing ? "Módosítás mentése" : "Piszkozat létrehozása"}</button><button class="sm-button secondary" type="button" data-action="product-cancel">Mégse</button></div><div data-form-error></div></form>`;
  }

  function productsView() {
    const products = Array.isArray(context?.products) ? context.products : [];
    const grant = context?.marketGrant || {};
    const marketAccess = Boolean(context?.verifiedMaster && grant.enabled);
    const totalLimit = Number(grant.saleLimit || 0) + Number(grant.rentalLimit || 0);
    const saleCount = products.filter((product) => product.trade_type !== "rental").length;
    const rentalCount = products.filter((product) => product.trade_type === "rental").length;
    const restriction = !context?.account ? `${notice("warn", "A hirdetéskezeléshez jelentkezz be a mesterfiókoddal.")}${signInMarkup()}` : !context.verifiedMaster ? notice("warn", "A webshop kezelése jóváhagyott mesterfiókhoz érhető el.") : !grant.enabled ? notice("warn", "A webshop-hozzáférés még nincs hozzárendelve. Kérd a tulajdonostól a piactéri jogosultság aktiválását; itt nincs automatikus kvóta.") : "";
    return `<p class="sm-eyebrow">03 / Hirdetések</p><h2>Gép- és Eszközbérlet Kezelés</h2><p class="sm-panel-lead">Kezeld saját eladó és bérelhető hirdetéseidet. Az ajánlatkérés nem jelent automatikus foglalást vagy online fizetést.</p>${restriction}
      ${context?.account && context.verifiedMaster ? `<div class="sm-item-top"><div><h3>Saját hirdetéseid</h3><p>A közzétett és piszkozat állapot, valamint az elérhetőség külön látható.</p></div><span class="sm-pill">${products.length} · eladó ${saleCount}${grant.enabled ? `/${Number(grant.saleLimit)}` : ""} · bérlés ${rentalCount}${grant.enabled ? `/${Number(grant.rentalLimit)}` : ""}</span></div>${marketAccess ? (saleCount >= Number(grant.saleLimit) && rentalCount >= Number(grant.rentalLimit) ? notice("warn", "A beállított eladó és bérleti keretek beteltek.") : productForm()) : ""}<div class="sm-list">${products.map(productCard).join("") || `<div class="sm-empty"><strong>Még nincs saját hirdetésed</strong>${marketAccess ? "Az első eladó terméked vagy bérleti ajánlatod piszkozatként indul." : "Saját hirdetéseid a jogosultság hozzárendelése után jelennek meg."}</div>`}</div>` : ""}`;
  }

  function render() {
    accountHeader();
    tabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.tab === activeTab)));
    if (!context) return;
    panel.innerHTML = activeTab === "sos" ? sosView() : activeTab === "brigades" ? brigadesView() : productsView();
    panel.querySelectorAll('form[data-form="product-save"]').forEach((form) => {
      const product = context?.products?.find((item) => String(item.id) === form.dataset.editId);
      const entryType = entryQuery.get("type");
      if (!product && ["sale", "rental"].includes(entryType)) {
        const tradeType = form.querySelector('[name="trade_type"]');
        if (tradeType) tradeType.value = entryType;
        const priceLabel = form.querySelector("#price-label");
        if (priceLabel) priceLabel.textContent = entryType === "rental"
          ? (form.querySelector('[name="rentalUnit"]')?.value === "hour" ? "Óradíj (Ft)" : "Napidíj (Ft)")
          : "Ár (Ft)";
      }
      populateProductCategories(form, product?.category_key || product?.categoryKey || "");
      paintImagePreviews(form);
    });
    if (panel.dataset.flash) {
      panel.insertAdjacentHTML("afterbegin", notice("success", panel.dataset.flash));
      delete panel.dataset.flash;
    }
    window.dispatchEvent(new CustomEvent("szakmester:dashboard-rendered", { detail: { context } }));
  }

  async function refresh({ preserveFocus = false } = {}) {
    try {
      const next = await getContext();
      const accessChanged = !context || next.account?.id !== context.account?.id
        || next.verifiedMaster !== context.verifiedMaster || next.maximalista !== context.maximalista
        || JSON.stringify(next.marketGrant || {}) !== JSON.stringify(context.marketGrant || {});
      context = next;
      if (accessChanged || !(preserveFocus && (busy || formDirty || panel.contains(document.activeElement)))) render();
      window.__szakmesterDashboardContext = context;
      window.dispatchEvent(new CustomEvent("szakmester:dashboard-context", { detail: { context, endpoint } }));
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

  async function saveProduct(form, formData) {
    if (busy) return;
    const files = [...(form.querySelector('[name="images[]"]')?.files || [])];
    const editing = Boolean(form.dataset.editId);
    const legacyNoCategory = form.dataset.legacyNoCategory === "true";
    const retainingThreeImages = form.dataset.existingImages === "true" && files.length === 0;
    const legacyFallback = form.dataset.legacyFallback === "true";
    if ((!legacyFallback && !editing && files.length < 1) || files.length > 3) {
      showError("Legalább 1, legfeljebb 3 képet válassz ki.", form);
      return;
    }
    for (const file of files) {
      if (!/^image\/(jpeg|png)$/.test(file.type) || !/\.(jpe?g|png)$/i.test(file.name)) {
        showError("Csak JPG, JPEG vagy PNG formátumú kép tölthető fel.", form);
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        showError(`A(z) „${file.name}” fájl nagyobb 8 MiB-nál.`, form);
        return;
      }
    }
    const categoryKey = String(formData.get("category_key") || "").trim();
    const categoryRequired = !legacyFallback && (!editing || !legacyNoCategory || form.dataset.hasImages === "true");
    if (categoryRequired && !categoryKey) {
      showError("Válassz kategóriát a hirdetéshez.", form);
      return;
    }
    const values = {
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      trade_type: String(formData.get("trade_type") || "sale"),
      price: String(Number(formData.get("price"))),
      available: formData.has("available") ? "true" : "false",
      publicName: String(formData.get("publicName") || "").trim(),
      publicPhone: String(formData.get("publicPhone") || "").trim(),
      category_key: categoryKey,
      stock: String(formData.get("stock") || "0"),
      previousPrice: String(formData.get("previousPrice") || ""),
      shippingFee: String(formData.get("shippingFee") || "0"),
      model: String(formData.get("model") || "").trim(),
      dimensions: String(formData.get("dimensions") || "").trim(),
      warranty: String(formData.get("warranty") || "").trim(),
      carrier: String(formData.get("carrier") || "").trim(),
      arrival: String(formData.get("arrival") || "").trim(),
      videoUrl: String(formData.get("videoUrl") || "").trim(),
      rentalUnit: String(formData.get("rentalUnit") || "day"),
      variantRows: String(formData.get("variantRows") || "")
    };
    if (!editing) {
      const grant = context?.marketGrant || {};
      if (!context?.verifiedMaster || !grant.enabled) {
        showError("Új hirdetéshez jóváhagyott mesterfiók és aktív piactéri jogosultság szükséges.", form);
        return;
      }
      const rental = values.trade_type === "rental";
      const count = (context.products || []).filter((item) => (item.trade_type === "rental") === rental).length;
      const limit = Number(rental ? grant.rentalLimit : grant.saleLimit);
      if (count >= limit) {
        showError(`A(z) ${rental ? "bérleti" : "eladó"} hirdetések beállított kerete betelt (${limit}).`, form);
        return;
      }
    }
    if (form.dataset.editId) values.id = form.dataset.editId;

    // Legacy listings without a category or photos retain their original JSON save path.
    const legacyEditable = editing && legacyNoCategory && form.dataset.hasImages !== "true";
    if (((legacyFallback && !editing) || legacyEditable) && !categoryKey && !files.length) {
      const legacyValues = { ...values, price: Number(values.price), available: values.available === "true" };
      delete legacyValues.category_key;
      await mutate({ action: "product-save", ...legacyValues }, editing ? "A hirdetés módosításai elmentve." : "A piszkozat létrejött.", form);
      return;
    }
    if (!legacyFallback && !retainingThreeImages && files.length < 1) {
      showError("Ehhez a hirdetéshez válassz 1–3 képet, vagy tartsd meg a meglévő képeket.", form);
      return;
    }
    busy = true;
    const submit = form.querySelector('button[type="submit"]');
    const oldText = submit?.textContent;
    if (submit) { submit.disabled = true; submit.textContent = "Feltöltés…"; }
    try {
      if (!context?.csrf) throw new Error("A biztonsági token nem érhető el. Töltsd újra a felületet.");
      const body = new FormData();
      Object.entries(values).forEach(([key, value]) => body.set(key, value));
      files.forEach((file) => body.append("images[]", file, file.name));
      const url = new URL(endpoint, window.location.href);
      url.searchParams.set("action", "product-save");
      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "X-CSRF-Token": context.csrf, Accept: "application/json" },
        body
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || (response.status === 503 ? "A központi kategória-adatbázis nem érhető el. A hirdetés és a képek nem vesztek el; próbáld újra." : "A hirdetés vagy a képfeltöltés nem sikerült. A kitöltött adatok megmaradtak."));
      panel.dataset.flash = editing ? "A hirdetés módosításai elmentve." : "A piszkozat létrejött.";
      await refresh();
    } catch (error) {
      showError(error.message, form);
    } finally {
      busy = false;
      if (submit?.isConnected) { submit.disabled = false; submit.textContent = oldText; }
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
      saveProduct(form, formData);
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
    if (event.target.matches('[name="images[]"]')) {
      const form = event.target.closest('form[data-form="product-save"]');
      const files = [...event.target.files];
      if (files.length > 3) {
        event.target.setCustomValidity("Legfeljebb 3 képet válassz ki.");
        event.target.reportValidity();
      } else {
        event.target.setCustomValidity("");
      }
      if (form) paintImagePreviews(form);
    }
    formDirty = true;
    if (event.target.id === "trade-type") {
      const label = panel.querySelector("#price-label");
      if (label) label.textContent = event.target.value === "rental" ? (panel.querySelector('[name="rentalUnit"]')?.value === "hour" ? "Óradíj (Ft)" : "Napidíj (Ft)") : "Ár (Ft)";
      const form = event.target.closest('form[data-form="product-save"]');
      if (form) populateProductCategories(form);
    }
    if (event.target.name === "rentalUnit") {
      const type = event.target.closest('form[data-form="product-save"]')?.querySelector('[name="trade_type"]')?.value;
      const label = panel.querySelector("#price-label");
      if (type === "rental" && label) label.textContent = event.target.value === "hour" ? "Óradíj (Ft)" : "Napidíj (Ft)";
    }
  });

  panel.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (button.hasAttribute("data-category-retry")) {
      const form = button.closest('form[data-form="product-save"]');
      const type = form?.querySelector('[name="trade_type"]')?.value;
      if (form && type) {
        button.remove();
        populateProductCategories(form, form.dataset.editId ? (context.products.find((item) => String(item.id) === form.dataset.editId)?.category_key || context.products.find((item) => String(item.id) === form.dataset.editId)?.categoryKey || "") : "");
      }
      return;
    }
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
      if (!context?.verifiedMaster || !context?.marketGrant?.enabled) {
        showError("A hirdetés szerkesztéséhez aktív piactéri jogosultság szükséges.");
        return;
      }
      const product = context.products.find((item) => String(item.id) === button.dataset.id);
      if (!product) return;
      panel.querySelector(".sm-form[data-form=product-save]")?.remove();
      const formMarkup = productForm(product);
      const firstList = panel.querySelector(".sm-list");
      if (firstList) firstList.insertAdjacentHTML("beforebegin", formMarkup);
      const form = panel.querySelector('form[data-form="product-save"]');
      if (form) {
        populateProductCategories(form, product.category_key || product.categoryKey || "");
        paintImagePreviews(form);
      }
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
        if (!context?.verifiedMaster || !context?.marketGrant?.enabled) {
          showError("A hirdetés közzétételéhez aktív piactéri jogosultság szükséges.");
          return;
        }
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
