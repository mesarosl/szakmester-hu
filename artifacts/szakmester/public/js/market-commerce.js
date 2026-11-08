(() => {
  "use strict";
  if (window.__szakmesterMarketCommerceLoaded) return;
  window.__szakmesterMarketCommerceLoaded = true;

  const market = document.getElementById("master-market");
  const detail = document.getElementById("market-product-detail");
  const dashboard = document.getElementById("master-suite");
  if (!market && !detail && !dashboard) return;
  const commerceEndpoint = market?.dataset.commerceEndpoint || detail?.dataset.commerceEndpoint
    || (() => {
      const url = new URL(dashboard.dataset.endpoint, location.href);
      return `${url.origin}${url.pathname.replace(/master-suite\.php$/, "market-commerce.php")}`;
    })();
  const base = market?.dataset.base ?? detail?.dataset.base ?? (() => {
    const url = new URL(dashboard.dataset.endpoint, location.href);
    return url.pathname.replace(/\/php\/master-suite\.php$/, "");
  })();
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const money = (cents) => `${new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 }).format(Math.round(Number(cents) / 100 || 0))} Ft`;
  const date = (seconds) => {
    const value = Number(seconds);
    return value > 0 ? new Intl.DateTimeFormat("hu-HU", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Budapest" }).format(new Date(value * 1000)) : "—";
  };
  const safeLocalDate = (value) => {
    if (!value) return "";
    const dateValue = new Date(value);
    if (Number.isNaN(dateValue.getTime())) return "";
    const parts = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(dateValue);
    const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}`;
  };
  const requestKey = () => {
    if (crypto.randomUUID) return crypto.randomUUID().replaceAll("-", "");
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  };
  let csrf = "";
  let account = null;
  let accountKey = "";
  let checkoutDraft = {};
  const newCheckoutDraft = (nextAccount) => {
    const savedAddress = String(nextAccount?.savedAddress || "");
    const hasSavedAddress = nextAccount?.addressComplete === true;
    return {
      buyerName: String(nextAccount?.name || ""),
      buyerPhone: String(nextAccount?.phone || ""),
      addressMode: hasSavedAddress ? "saved" : "other",
      address: savedAddress,
      otherAddress: hasSavedAddress ? "" : savedAddress,
      note: "",
      fulfillment: "courier",
      consent: false
    };
  };
  const pendingRequestKeys = new Map();
  async function pendingKey(fingerprint) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fingerprint));
    const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const storageKey = `szakmester-market-pending-${accountKey}-${hash}`;
    const saved = sessionStorage.getItem(storageKey);
    const key = /^[a-f0-9]{32}$/.test(saved || "") ? saved : requestKey();
    // Persist only an opaque digest and request ID, never checkout contact fields.
    sessionStorage.setItem(storageKey, key);
    return { key, storageKey };
  }
  let products = new Map();
  let orders = { sellerOrders: [], buyerOrders: [] };
  let loading = false;
  let errorMessage = "";
  const cartKey = "szakmester-market-cart-v1";
  const readCart = () => {
    try {
      const data = JSON.parse(sessionStorage.getItem(cartKey) || "[]");
      return Array.isArray(data) ? data.filter((item) => item && /^[a-f\d]{32}$/i.test(String(item.id)) && Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0) : [];
    } catch (_) { return []; }
  };
  let cart = readCart();
  const saveCart = () => sessionStorage.setItem(cartKey, JSON.stringify(cart.map(({ id, variantId, quantity, title, variant, price, unit, trade_type, shippingFee, sellerKey, madeToOrder, shippingQuote }) => ({ id, variantId, quantity, title, variant, price, unit, trade_type, shippingFee, sellerKey, madeToOrder, shippingQuote }))));
  const productId = (value) => /^[a-f\d]{32}$/i.test(String(value || ""));
  const root = document.createElement("div");
  root.id = "market-commerce-ui";
  root.innerHTML = `<button class="sm-commerce-cart-trigger" type="button" aria-expanded="false" aria-controls="sm-commerce-panel"><span>Kosár / Rendelés</span><b data-cart-count>0</b></button><aside class="sm-commerce-panel" id="sm-commerce-panel" hidden aria-label="Kosár és rendelés"><div class="sm-commerce-panel-head"><div><p class="sm-eyebrow">Szakmester piactér</p><h2>Kosár / Rendelés</h2></div><button class="sm-commerce-close" type="button" aria-label="Bezárás">×</button></div><div data-commerce-body></div></aside>`;
  let inlineCart = null;
  const marketTools = market?.querySelector(".sm-market-tools");
  if (marketTools) {
    const inlineCartRow = document.createElement("div");
    inlineCartRow.className = "sm-commerce-inline-cart-row";
    inlineCartRow.innerHTML = `<button class="sm-commerce-inline-cart" type="button" aria-expanded="false" aria-controls="sm-commerce-panel">Kosár megnyitása · <strong data-inline-cart-count>0</strong> tétel</button>`;
    marketTools.after(inlineCartRow);
    inlineCart = inlineCartRow.querySelector("button");
  }
  const mobileCartViewport = window.matchMedia("(max-width: 767px)");
  function placeCommerceCart() {
    if (market && mobileCartViewport.matches) {
      root.dataset.mobileMarketCart = "true";
      (market.matches("main") ? market : market.querySelector("main") || market).prepend(root);
    } else {
      delete root.dataset.mobileMarketCart;
      document.body.append(root);
    }
  }
  placeCommerceCart();
  if (mobileCartViewport.addEventListener) mobileCartViewport.addEventListener("change", placeCommerceCart);
  else mobileCartViewport.addListener(placeCommerceCart);
  const body = root.querySelector("[data-commerce-body]");
  const panel = root.querySelector(".sm-commerce-panel");
  const trigger = root.querySelector(".sm-commerce-cart-trigger");

  async function api(action = "") {
    const response = await fetch(commerceEndpoint, { credentials: "include", headers: { Accept: "application/json" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "A piactéri adatok nem érhetők el.");
    csrf = data.csrf || "";
    const nextAccount = data.account || null;
    const nextAccountKey = nextAccount ? String(nextAccount.id || nextAccount.email || "signed-in") : "";
    if (accountKey !== nextAccountKey) {
      accountKey = nextAccountKey;
      checkoutDraft = newCheckoutDraft(nextAccount);
      errorMessage = "";
      orders = { sellerOrders: [], buyerOrders: [] };
      pendingRequestKeys.clear();
    }
    account = nextAccount;
    orders = { sellerOrders: Array.isArray(data.sellerOrders) ? data.sellerOrders : [], buyerOrders: Array.isArray(data.buyerOrders) ? data.buyerOrders : [] };
    return data;
  }
  async function post(payload) {
    if (!csrf) await api();
    const response = await fetch(commerceEndpoint, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf, Accept: "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || (response.status === 401 ? "Jelentkezz be ellenőrzött fiókkal az ajánlatkéréshez." : "A művelet nem sikerült. Próbáld újra."));
    return data;
  }
  function productById(id) {
    return products.get(String(id)) || null;
  }
  function variantById(product, id) {
    return (Array.isArray(product?.variants) ? product.variants : []).find((item) => String(item.id) === String(id)) || null;
  }
  function cartLineMarkup(line, index) {
    const rental = line.trade_type === "rental";
    return `<article class="sm-commerce-line"><div><strong>${esc(line.title)}</strong><span>${esc(line.variant || (rental ? "Bérleti ajánlat" : "Alapváltozat"))}</span><small>${money(Number(line.price) * 100)}${rental ? ` / ${line.unit === "hour" ? "óra" : "nap"}` : " / db"}</small></div><div class="sm-commerce-line-controls"><button type="button" aria-label="Mennyiség csökkentése" data-cart-step="${index}" data-step="-1">−</button><output>${Number(line.quantity)}</output><button type="button" aria-label="Mennyiség növelése" data-cart-step="${index}" data-step="1">+</button><button type="button" class="sm-commerce-remove" data-cart-remove="${index}">Eltávolítás</button></div></article>`;
  }
  function renderBasket() {
    const count = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    trigger.querySelector("[data-cart-count]").textContent = String(count);
    if (inlineCart) inlineCart.querySelector("[data-inline-cart-count]").textContent = String(count);
    const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const shipping = new Map();
    cart.forEach((item) => {
      const seller = String(item.sellerKey || item.id);
      shipping.set(seller, Math.max(shipping.get(seller) || 0, Number(item.shippingFee) || 0));
    });
    const shippingTotal = [...shipping.values()].reduce((sum, value) => sum + value, 0);
    const hasRental = cart.some((item) => item.trade_type === "rental");
    const hasSale = cart.some((item) => item.trade_type !== "rental");
    const savedAddress = String(account?.savedAddress || "");
    const hasSavedAddress = account?.addressComplete === true;
    const addressMode = checkoutDraft.addressMode === "saved" && hasSavedAddress ? "saved" : "other";
    const submitLabel = hasRental
      ? (hasSale ? "Rendelési lapok és bérlési igény elküldése" : "Bérlési igény elküldése")
      : "Rendelési lapok elküldése";
    const routingNoun = hasRental
      ? (hasSale ? "rendelési lapot vagy bérlési igényt" : "bérlési igényt")
      : "rendelési lapot";
    const loginNotice = account
      ? `<p class="sm-commerce-account">Bejelentkezve: <strong>${esc(account.name || account.email || "ellenőrzött fiók")}</strong></p>`
      : `<div class="sm-notice warn">Az ajánlat elküldéséhez ellenőrzött bejelentkezés szükséges. <a href="${esc(base)}/registration.php?country=hu&amp;role=megrendelo">Megrendelői regisztráció</a> · <a href="${esc(base)}/master/dashboard.php">Meglévő mesteri belépés</a></div>`;
    const history = account ? `<section class="sm-commerce-history"><h3>Korábbi ajánlatok</h3>${orders.buyerOrders.length ? orders.buyerOrders.map(orderMarkup).join("") : `<p class="sm-commerce-muted">Még nincs elküldött ajánlatod.</p>`}</section>` : "";
    body.innerHTML = `${errorMessage ? `<div class="sm-notice error" role="alert">${esc(errorMessage)}</div>` : ""}${loginNotice}${cart.length ? `<div class="sm-commerce-lines">${cart.map(cartLineMarkup).join("")}</div><div class="sm-commerce-total"><span>Termékek részösszege</span><strong>${money(subtotal * 100)}</strong><span>Szállítási becslés (eladónként)</span><strong>${money(shippingTotal * 100)}</strong><span>Ajánlat végösszege · becslés</span><strong>${money((subtotal + shippingTotal) * 100)}</strong></div><p class="sm-commerce-muted">A szállítás becslése eladónként a tételek legmagasabb szállítási díjával készül. A végleges díjat a hirdetővel egyeztetheted.</p><form class="sm-commerce-checkout" data-commerce-checkout><fieldset class="sm-commerce-fields" ${account ? "" : "disabled"}><h3>Rendelés adatai</h3><label class="sm-field"><span>Név</span><input name="buyerName" autocomplete="name" required maxlength="160" value="${esc(checkoutDraft.buyerName || "")}"></label><label class="sm-field"><span>Telefonszám</span><input name="buyerPhone" type="tel" autocomplete="tel" required maxlength="60" value="${esc(checkoutDraft.buyerPhone || "")}"></label><label class="sm-field sm-commerce-email"><span>E-mail-cím a fiókból</span><input type="email" value="${esc(account?.email || "")}" readonly aria-readonly="true"></label><fieldset class="sm-commerce-address-choice"><legend>Szállítási cím</legend><label class="sm-commerce-address-option"><input type="radio" name="addressMode" value="saved" ${addressMode === "saved" ? "checked" : ""} ${hasSavedAddress ? "" : "disabled"}><span><strong>Fiókban megadott cím</strong><small>${esc(savedAddress || "A fiókban még nincs megadott cím.")}</small></span></label><label class="sm-commerce-address-option"><input type="radio" name="addressMode" value="other" ${addressMode === "other" ? "checked" : ""}><span><strong>Másik szállítási cím</strong></span></label></fieldset><p class="sm-commerce-saved-address" data-saved-address ${addressMode === "saved" ? "" : "hidden"}><strong>Fiókban megadott cím</strong><span>${esc(savedAddress || "A fiókban nincs teljes cím.")}</span></p><label class="sm-field sm-commerce-other-address" data-other-address ${addressMode === "other" ? "" : "hidden"}><span>Másik szállítási cím</span><textarea name="otherAddress" autocomplete="street-address" rows="2" maxlength="500">${esc(checkoutDraft.otherAddress ?? "")}</textarea></label><label class="sm-field"><span>Megjegyzés</span><textarea name="note" rows="2" maxlength="1500">${esc(checkoutDraft.note || "")}</textarea></label>${hasRental ? `<fieldset class="sm-commerce-period"><legend>Bérlés kívánt időszaka</legend><label class="sm-field"><span>Kezdete</span><input type="datetime-local" name="from" required value="${esc(checkoutDraft.from || "")}"></label><label class="sm-field"><span>Vége</span><input type="datetime-local" name="to" required value="${esc(checkoutDraft.to || "")}"></label><p class="sm-field-hint">Az időpontokat Budapest helyi ideje szerint add meg. Ez csak bérleti igény, nem visszaigazolt foglalás.</p></fieldset>` : ""}<p class="sm-commerce-routing-note">Minden eladó kizárólag a saját tételeihez tartozó ${routingNoun} kapja meg, az Ön kapcsolattartási adataival és a kiválasztott szállítási címmel. Másik cím választásakor a fiókban mentett cím nem módosul.</p><label class="sm-commerce-consent"><input name="consent" type="checkbox" required ${checkoutDraft.consent ? "checked" : ""}><span>Hozzájárulok, hogy a név, telefonszám, e-mail-cím, cím, megjegyzés és a kiválasztott tételek az érintett hirdető mesterekhez továbbítódjanak. Minden eladó csak a saját tételeihez tartozó adatokat kapja meg.</span></label></fieldset><button class="sm-button" type="submit" ${account ? "" : "disabled"}>${esc(submitLabel)}</button><p class="sm-field-hint">Nincs online fizetés. Az egyeztetés és fizetés külön, közvetlenül a hirdetővel történik.</p></form>` : `<div class="sm-commerce-empty"><strong>A kosár még üres</strong><p>Válassz egy hirdetést a piactéren, majd add a kosárhoz.</p></div>`}${history}`;
    configureFulfillment();
    updateAddressDisplay();
  }
  function configureFulfillment() {
    const form = body.querySelector("[data-commerce-checkout]");
    if (!form) return;
    if (cart.some(item => item.shippingQuote === true)) {
      const allOwn = cart.every(item => item.madeToOrder === true);
      const field = document.createElement("label");
      field.className = "sm-field";
      field.innerHTML = `<span>Átvétel</span><select name="fulfillment"><option value="courier">Futár – díja külön egyeztetendő</option>${allOwn ? '<option value="pickup">Személyes átvétel – futárdíj nélkül</option>' : ""}</select>`;
      form.querySelector(".sm-commerce-fields").prepend(field);
      const select = field.querySelector("select");
      select.value = allOwn && checkoutDraft.fulfillment === "pickup" ? "pickup" : "courier";
      select.addEventListener("change", () => {
        checkoutDraft.fulfillment = select.value;
        updateAddressDisplay();
        const quote = select.value !== "pickup";
        const totals = body.querySelector(".sm-commerce-total");
        totals.querySelectorAll("strong")[1].textContent = quote ? "Külön egyeztetendő futárdíj" : "0 Ft";
        totals.querySelectorAll("span")[2].textContent = quote
          ? "Termékek és ismert díjak – futárdíj nélkül" : "Személyes átvétel · termékek összege";
      });
      select.dispatchEvent(new Event("change"));
    }
  }
  function updateAddressDisplay() {
    const form = body.querySelector("[data-commerce-checkout]");
    if (!form) return;
    const selectedMode = form.querySelector('[name="addressMode"]:checked')?.value;
    const mode = selectedMode === "saved" && account?.addressComplete === true
      ? "saved" : "other";
    const fulfillment = form.querySelector('[name="fulfillment"]')?.value || "courier";
    checkoutDraft.fulfillment = fulfillment;
    checkoutDraft.addressMode = mode;
    const saved = form.querySelector("[data-saved-address]");
    const other = form.querySelector("[data-other-address]");
    const otherAddress = form.querySelector('[name="otherAddress"]');
    if (saved) saved.hidden = mode !== "saved";
    if (other) other.hidden = mode !== "other";
    if (otherAddress) {
      otherAddress.required = mode === "other" && fulfillment !== "pickup";
    }
  }
  function orderMarkup(order) {
    const items = Array.isArray(order.items) ? order.items.map((item) => `${esc(item.title)} ${esc(item.variant || "")} × ${Number(item.quantity)}`).join(", ") : "";
    return `<article class="sm-commerce-order"><div class="sm-item-top"><strong>${order.kind === "rental" ? "Bérleti igény" : "Rendelési lap"} · #${esc(String(order.id).slice(0,8))}</strong><span class="sm-pill">${esc(statusLabel(order.status))}</span></div><p>${items}</p><p class="sm-meta">${date(order.createdAt)} · ${money(order.totalCents)}${order.shippingQuote ? " + külön egyeztetendő futárdíj" : ""} · ${esc(deliveryLabel(order.delivery))}</p>${order.delivery === "failed" ? `<button type="button" class="sm-button secondary" data-commerce-retry="${esc(order.id)}">Értesítés újraküldése</button>` : ""}</article>`;
  }
  const statusLabel = (v) => ({ requested:"Visszaigazolásra vár", confirmed:"Eladó által megerősítve", cancelled:"Visszavonva", completed:"Teljesítve" }[v] || v);
  const deliveryLabel = (v) => ({pending:"E-mail továbbításra vár",sending:"E-mail küldése folyamatban",sent:"A levelezőszerver átvette",failed:"Az e-mail továbbítása sikertelen"}[v] || v);
  function openPanel() {
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    inlineCart?.setAttribute("aria-expanded", "true");
    document.body.classList.add("sm-commerce-open");
    renderBasket();
  }
  function closePanel() {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    inlineCart?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("sm-commerce-open");
  }
  function addProduct(product, variantId, quantity) {
    if (!product || Number(product.commerceVersion) !== 1 || !productId(product.id)) {
      errorMessage = "Ehhez a régi hirdetéshez nem érhető el a kosár.";
      openPanel();
      return;
    }
    const variant = variantById(product, variantId);
    if (Array.isArray(product.variants) && product.variants.length && !variant) {
      errorMessage = "Válassz érvényes termékváltozatot.";
      openPanel();
      return;
    }
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const available = Number(variant ? variant.stock : product.stock);
    if (product.madeToOrder !== true && (!Number.isFinite(available) || available <= 0 || qty + Number(cart.find((item) => item.id === String(product.id) && String(item.variantId || "") === String(variant?.id || ""))?.quantity || 0) > available)) {
      errorMessage = "A kért mennyiség nem érhető el a megadott készletből.";
      openPanel();
      return;
    }
    const key = `${product.id}:${variant?.id || ""}`;
    const existing = cart.find((item) => `${item.id}:${item.variantId || ""}` === key);
    const snapshot = {
      id: String(product.id), variantId: variant?.id || "", quantity: qty,
      title: String(product.title || ""), variant: variant ? [variant.size, variant.color].filter(Boolean).join(" · ") : "",
      price: Number(product.price) || 0, trade_type: product.trade_type === "rental" ? "rental" : "sale",
      unit: product.rentalUnit === "hour" ? "hour" : "day", shippingFee: Number(product.shippingFee) || 0,
      sellerKey: String(product.sellerKey || product.id),
      madeToOrder: product.madeToOrder === true, shippingQuote: product.shippingQuote === true,
    };
    if (existing) {
      existing.quantity += qty;
      existing.sellerKey = snapshot.sellerKey;
    } else cart.push(snapshot);
    saveCart();
    errorMessage = "";
    renderBasket();
    trigger.classList.add("is-updated");
    window.setTimeout(() => trigger.classList.remove("is-updated"), 320);
    if (snapshot.trade_type === "rental") openPanel();
  }
  function detailProduct() {
    const node = document.getElementById("market-product-json");
    if (!node) return null;
    try { return JSON.parse(node.textContent || "null"); } catch (_) { return null; }
  }
  function registerProducts(list) {
    (Array.isArray(list) ? list : []).forEach((product) => {
      if (product && product.id) products.set(String(product.id), product);
    });
  }
  async function refreshData() {
    try {
      await api();
      errorMessage = "";
    } catch (error) {
      errorMessage = error.message;
    }
    renderBasket();
  }
  document.addEventListener("click", async (event) => {
    const cartButton = event.target.closest(".sm-commerce-cart-trigger, .sm-commerce-inline-cart");
    if (cartButton) {
      if (cartButton.matches(".sm-commerce-inline-cart")) openPanel();
      else panel.hidden ? openPanel() : closePanel();
      if (!panel.hidden) await refreshData();
      return;
    }
    if (event.target.closest(".sm-commerce-close")) { closePanel(); return; }
    const add = event.target.closest("[data-market-add]");
    if (add) {
      const id = add.dataset.marketAdd;
      const card = add.closest("[data-product-id]");
      const select = card?.querySelector(`[data-market-variant="${CSS.escape(id)}"]`);
      const qty = card?.querySelector(`[data-market-quantity="${CSS.escape(id)}"]`)?.value;
      addProduct(productById(id), select?.value || "", qty);
      return;
    }
    const detailAdd = event.target.closest("[data-detail-add]");
    if (detailAdd) {
      const product = detailProduct();
      addProduct(product, detail?.querySelector("[data-detail-variant]")?.value || "", detail?.querySelector("[data-detail-quantity]")?.value);
      return;
    }
    const remove = event.target.closest("[data-cart-remove]");
    if (remove) {
      cart.splice(Number(remove.dataset.cartRemove), 1);
      saveCart();
      renderBasket();
      return;
    }
    const step = event.target.closest("[data-cart-step]");
    if (step) {
      const line = cart[Number(step.dataset.cartStep)];
      if (line) {
        line.quantity = Math.min(999, Math.max(1, Number(line.quantity) + Number(step.dataset.step)));
        saveCart();
        renderBasket();
      }
      return;
    }
  });
  root.addEventListener("input", (event) => {
    const form = event.target.closest("[data-commerce-checkout]");
    if (!form || !event.target.name) return;
    checkoutDraft[event.target.name] = event.target.type === "checkbox" ? event.target.checked : event.target.value;
  });
  root.addEventListener("change", (event) => {
    if (event.target.name === "addressMode") {
      checkoutDraft.addressMode = event.target.value;
      if (event.target.value === "saved") checkoutDraft.address = String(account?.savedAddress || "");
      updateAddressDisplay();
    } else if (event.target.name === "consent") {
      checkoutDraft.consent = event.target.checked;
    }
  });
  root.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-commerce-checkout]");
    if (!form) return;
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    const submitText = submit?.textContent || "Rendelési lapok elküldése";
    const values = new FormData(form);
    if (!account) {
      errorMessage = "Jelentkezz be ellenőrzött fiókkal az ajánlatkérés elküldéséhez.";
      renderBasket();
      return;
    }
    if (!values.has("consent")) {
      errorMessage = "Az adattovábbításhoz szükséges hozzájárulás nélkül az ajánlat nem küldhető el.";
      renderBasket();
      return;
    }
    const hasRental = cart.some((item) => item.trade_type === "rental");
    const addressMode = String(values.get("addressMode") || checkoutDraft.addressMode || "other");
    const address = addressMode === "saved"
      ? String(account.savedAddress || "").trim()
      : String(values.get("otherAddress") || "").trim();
    if (addressMode === "saved" && account.addressComplete !== true) {
      errorMessage = "A fiókban nincs teljes szállítási cím. Válassz másik címet.";
      renderBasket();
      return;
    }
    if (String(values.get("fulfillment") || "courier") !== "pickup" && !address) {
      errorMessage = "Add meg a szállítási címet, vagy válaszd a fiókban megadott teljes címet.";
      renderBasket();
      return;
    }
    let period = null;
    if (hasRental) {
      const from = String(values.get("from") || "");
      const to = String(values.get("to") || "");
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(to) || to <= from) {
        errorMessage = "A bérlés végének a kezdés után kell lennie.";
        renderBasket();
        return;
      }
      period = { from, to };
    }
    submit.disabled = true;
    submit.textContent = hasRental
      ? (cart.some((item) => item.trade_type !== "rental") ? "Rendelési lapok és bérlési igény küldése…" : "Bérlési igény küldése…")
      : "Rendelési lapok küldése…";
    try {
      let deliveryWarning = false;
      const groups = [cart.filter((item) => item.trade_type === "sale"), ...cart.filter((item) => item.trade_type === "rental").map((item) => [item])];
      for (const group of groups) {
        if (!group.length) continue;
        const kind = group[0].trade_type;
        const lines = group.map((item) => ({ id: item.id, variantId: item.variantId || "", quantity: Number(item.quantity) }));
        const fingerprint = JSON.stringify([kind, lines, values.get("buyerName"), values.get("buyerPhone"), addressMode, address, values.get("note"), values.get("fulfillment"), period]);
        const pending = await pendingKey(fingerprint);
        const key = pendingRequestKeys.get(fingerprint) || pending.key;
        pendingRequestKeys.set(fingerprint, key);
        const response = await post({
          action: "submit", requestKey: key, kind,
          buyerName: String(values.get("buyerName") || "").trim(), buyerPhone: String(values.get("buyerPhone") || "").trim(),
          addressMode, address, note: String(values.get("note") || "").trim(),
          fulfillment: String(values.get("fulfillment") || "courier"),
          consent: true, items: lines, ...(kind === "rental" ? period : {})
        });
        pendingRequestKeys.delete(fingerprint);
        sessionStorage.removeItem(pending.storageKey);
        const sentSet = new Set(group.map((item) => `${item.id}:${item.variantId || ""}`));
        cart = cart.filter((item) => !sentSet.has(`${item.id}:${item.variantId || ""}`));
        saveCart();
        deliveryWarning ||= response.allSent === false;
      }
      checkoutDraft = newCheckoutDraft(account);
      await refreshData();
      errorMessage = deliveryWarning ? "Az ajánlat rögzült, de legalább egy értesítő e-mail kézbesítése sikertelen. Az állapot a megrendeléseknél látható." : "";
      renderBasket();
    } catch (error) {
      const actualError = error.message;
      if (cart.length) await refreshData();
      errorMessage = actualError;
      renderBasket();
    } finally {
      if (form.isConnected && submit) {
        submit.disabled = false;
        submit.textContent = submitText;
      }
    }
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !panel.hidden) closePanel(); });

  function renderSellerDashboard(context) {
    if (!dashboard) return;
    document.getElementById("sm-market-seller-orders")?.remove();
    if (!context) return;
    window.__szakmesterDashboardContext = context;
    document.getElementById("sm-market-seller-orders")?.remove();
    if (!context.account || !context.verifiedMaster) return;
    const grant = context.marketGrant || {};
    const section = document.createElement("section");
    section.id = "sm-market-seller-orders";
    section.className = "sm-commerce-seller-section";
    const ordersToShow = orders.sellerOrders;
    section.innerHTML = `<p class="sm-eyebrow">Webshop és bérlés</p><h2>Beérkező ajánlatok</h2>${errorMessage ? `<div class="sm-notice error" role="alert">${esc(errorMessage)}</div>` : ""}${!grant.enabled ? `<div class="sm-notice warn">Új piactéri hirdetésekhez kérd a tulajdonostól a webshop-jogosultság hozzárendelését.</div>` : ""}${ordersToShow.length ? `<div class="sm-list">${ordersToShow.map((order) => {
      const allowed = order.status === "requested" ? `<button type="button" class="sm-button" data-order-status="confirmed" data-order-id="${esc(order.id)}">Megerősítés</button><button type="button" class="sm-button secondary" data-order-status="cancelled" data-order-id="${esc(order.id)}">Elutasítás</button>` : order.status === "confirmed" ? `<button type="button" class="sm-button" data-order-status="completed" data-order-id="${esc(order.id)}">Teljesített</button><button type="button" class="sm-button secondary" data-order-status="cancelled" data-order-id="${esc(order.id)}">Lemondás</button>` : "";
      return `<article class="sm-item"><div class="sm-item-top"><div><h3>${order.kind === "rental" ? "Bérleti igény" : "Eladási ajánlat"} · #${esc(String(order.id).slice(0, 8))}</h3><p>${(order.items || []).map((item) => `${esc(item.title)}${item.variant ? ` · ${esc(item.variant)}` : ""} × ${Number(item.quantity)}`).join(", ")}</p></div><span class="sm-pill ${order.status === "confirmed" ? "live" : ""}">${esc(statusLabel(order.status))}</span></div><p class="sm-meta">${date(order.createdAt)} · ${money(order.totalCents)} · értesítés: ${esc(deliveryLabel(order.delivery || "pending"))}</p><p>${esc(order.customer?.name || "")} · ${esc(order.customer?.phone || "")} · ${esc(order.customer?.email || "")}<br>${esc(order.customer?.address || "")}</p>${order.period ? `<p>Bérleti időszak: ${date(order.period.from)} – ${date(order.period.to)}</p>` : ""}${order.customer?.note ? `<p>Megjegyzés: ${esc(order.customer.note)}</p>` : ""}<div class="sm-button-row">${allowed}${order.delivery === "failed" ? `<button type="button" class="sm-button secondary" data-commerce-retry="${esc(order.id)}">Értesítés újraküldése</button>` : ""}</div></article>`;
    }).join("")}</div>` : `<div class="sm-empty"><strong>Még nincs beérkező ajánlat</strong>Az új eladási és bérleti megkeresések itt jelennek meg.</div>`}`;
    const host = document.getElementById("suite-panel");
    if (host) host.append(section);
  }
  async function loadSeller() {
    if (!dashboard) return;
    try {
      await api();
      renderSellerDashboard(window.__szakmesterDashboardContext || null);
    } catch (error) {
      const host = document.getElementById("suite-panel");
      if (host && window.__szakmesterDashboardContext?.account) {
        document.getElementById("sm-market-seller-orders")?.remove();
        const section = document.createElement("section");
        section.id = "sm-market-seller-orders";
        section.className = "sm-commerce-seller-section";
        section.innerHTML = `<h2>Beérkező ajánlatok</h2><div class="sm-notice error" role="alert">${esc(error.message)} <button type="button" class="sm-button secondary" data-seller-retry>Újrapróbálás</button></div>`;
        host.append(section);
      }
    }
  }
  document.addEventListener("click", async (event) => {
    if (event.target.closest("[data-seller-retry]")) { loadSeller(); return; }
    const retry = event.target.closest("[data-commerce-retry]");
    if (retry) {
      try {
        const data = await post({ action: "retry", id: retry.dataset.commerceRetry });
        await refreshData();
        errorMessage = data.allSent ? "" : "Az újraküldés nem érkezett meg minden címzetthez.";
        renderSellerDashboard(window.__szakmesterDashboardContext || null);
      } catch (error) {
        errorMessage = error.message;
        renderSellerDashboard(window.__szakmesterDashboardContext || null);
      }
      return;
    }
    const statusButton = event.target.closest("[data-order-status]");
    if (statusButton) {
      try {
        await post({ action: "status", id: statusButton.dataset.orderId, status: statusButton.dataset.orderStatus });
        await refreshData();
        errorMessage = "";
        renderSellerDashboard(window.__szakmesterDashboardContext || null);
      } catch (error) {
        errorMessage = error.message;
        renderSellerDashboard(window.__szakmesterDashboardContext || null);
      }
    }
  });
  window.addEventListener("szakmester:dashboard-context", (event) => {
    window.__szakmesterDashboardContext = event.detail?.context || null;
    if (window.__szakmesterDashboardContext?.account) loadSeller();
    else renderSellerDashboard(null);
  });
  window.addEventListener("szakmester:dashboard-rendered", (event) => {
    const context = event.detail?.context;
    if (!context?.account) {
      renderSellerDashboard(null);
      return;
    }
    const contextKey = String(context.account.id || context.account.email || "");
    if (accountKey && contextKey === accountKey) renderSellerDashboard(context);
  });
  window.addEventListener("szakmester:market-products", (event) => {
    registerProducts(event.detail?.products);
  });
  registerProducts(detailProduct() ? [detailProduct()] : []);
  renderBasket();
  if (dashboard) loadSeller();
  if (market || detail) refreshData();
})();
