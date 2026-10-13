(() => {
  "use strict";

  const accountPanel = document.getElementById("worker-auth");
  const profileForm = document.getElementById("worker-registration");
  if (!accountPanel || !profileForm) return;

  const authMessage = document.getElementById("worker-auth-message");
  const authError = document.getElementById("worker-auth-error");
  const formMessage = document.getElementById("worker-form-message");
  const formError = document.getElementById("worker-form-error");
  const loginForm = document.getElementById("worker-login");
  const registerForm = document.getElementById("worker-register");
  const resetRequestForm = document.getElementById("worker-reset-request");
  const resetForm = document.getElementById("worker-reset");
  const verifyForm = document.getElementById("worker-verify");
  const authActions = document.getElementById("worker-auth-actions");
  const session = document.getElementById("worker-session");
  const sessionName = document.getElementById("worker-session-name");
  const submitButton = document.getElementById("worker-submit");
  const categoryHost = document.getElementById("worker-desired-categories");
  const advertiserDetailsHost = document.getElementById("worker-advertiser-details");
  const experienceHost = document.getElementById("worker-experience-categories");
  const countryHost = document.getElementById("worker-countries");
  const countyHost = document.getElementById("worker-counties");
  const countySection = document.getElementById("worker-counties-field");
  const translationHost = document.getElementById("worker-translation-fields");
  const subcategoryHost = document.getElementById("worker-subcategories");
  const iconHost = document.getElementById("worker-icon-grid");
  const photoInput = document.getElementById("worker-photo");
  const clearPhotoButton = document.getElementById("worker-clear-photo");
  const photoStatus = document.getElementById("worker-photo-status");
  const displayNameWrap = document.getElementById("worker-display-name-wrap");
  const bioInput = profileForm.elements.bio;
  const bioCount = document.getElementById("worker-bio-count");
  const counties = [
    "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén", "Budapest",
    "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
    "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
    "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
  ];
  const groups = [
    ["haz", "Ház & Lakás"],
    ["auto", "Autó & Jármű"],
    ["egyeb", "Egyéb szolgáltatások"],
  ];
  const supportedCountries = [
    ["HU", "Magyarország"],
    ["AT", "Ausztria"],
    ["DE", "Németország"],
  ];
  const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
  const icons = [
    ["worker-01", "🛠️", "Szerszámok"],
    ["worker-02", "🔨", "Kalapács"],
    ["worker-03", "🧰", "Szerszámosláda"],
    ["worker-04", "💼", "Táska"],
    ["worker-05", "🧑‍🔧", "Szerelő"],
    ["worker-06", "👷", "Munkavédelmi sisak"],
    ["worker-07", "👩‍🏭", "Szakmunka"],
    ["worker-08", "🚜", "Munkagép"],
    ["worker-09", "⚡", "Villany"],
    ["worker-10", "🔧", "Villáskulcs"],
    ["worker-11", "🪚", "Fűrész"],
    ["worker-12", "🧹", "Tisztítás"],
    ["worker-13", "🚗", "Autó"],
    ["worker-14", "🌱", "Kert"],
    ["worker-15", "🍽️", "Vendéglátás"],
    ["worker-16", "💻", "Számítógép"],
    ["worker-17", "📦", "Raktár"],
    ["worker-18", "🧵", "Kézimunka"],
    ["worker-19", "🏠", "Otthon"],
    ["worker-20", "⭐", "Csillag"],
  ];
  const search = new URLSearchParams(window.location.search);
  let csrf = "";
  let identity = null;
  let categories = [];
  let photoId = "";
  let loadingLists = false;
  let submitting = false;
  let uploadingPhoto = false;
  let advertiserDetailsEditor = null;
  let advertiserAccountKey = null;

  function clearAccountScopedProfile() {
    profileForm.reset();
    profileForm.querySelectorAll('input[name="categorySlugs"], input[name="experienceCategorySlugs"], input[name="workCountries"], input[name="workCounties"], input[name="subcategories"]').forEach((input) => { input.checked = false; });
    subcategoryHost.replaceChildren();
    translationHost.replaceChildren();
    countySection.hidden = true;
    photoId = "";
    photoInput.value = "";
    clearPhotoButton.hidden = true;
    photoStatus.textContent = "";
    setIconSelection(icons[0][0]);
    updateAnonymousMode();
    updateBioCounter();
  }

  function notifyAdvertiserAccountChanged(id) {
    const next = typeof id === "string" && id ? id : "";
    if (advertiserAccountKey === null) {
      advertiserAccountKey = next;
      if (!next) return;
    } else if (advertiserAccountKey === next) return;
    if (advertiserAccountKey !== null) clearAccountScopedProfile();
    advertiserAccountKey = next;
    window.dispatchEvent(new Event("advertiser-account-changed"));
  }

  if (advertiserDetailsHost && window.AdvertiserDetails) {
    advertiserDetailsEditor = window.AdvertiserDetails.mount(advertiserDetailsHost, {
      locale: "hu",
      country: "HU",
      role: "worker",
      endpoint: "/php/advertiser-details.php?country=hu&role=worker",
    });
  } else if (advertiserDetailsHost) {
    advertiserDetailsHost.textContent = "A nyelvi adatlap nem tölthető be. Frissítsd az oldalt, és próbáld újra.";
  }

  function clearAuthLink(parameter) {
    search.delete(parameter);
    const url = new URL(window.location.href);
    url.searchParams.delete(parameter);
    window.history.replaceState(null, "", url);
  }

  function setMessage(node, text) {
    node.textContent = text;
    node.hidden = !text;
  }

  function authNotice(text) {
    setMessage(authError, "");
    setMessage(authMessage, text);
  }

  function authFailure(text) {
    setMessage(authMessage, "");
    setMessage(authError, text);
  }

  function formNotice(text) {
    setMessage(formError, "");
    setMessage(formMessage, text);
  }

  function formFailure(text) {
    setMessage(formMessage, "");
    setMessage(formError, text);
    if (text) formError.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function setAuthBusy(form, busy) {
    form.querySelectorAll('button[type="submit"]').forEach((button) => {
      button.disabled = busy;
    });
  }

  function addCheck(container, name, value, label, className = "") {
    const wrapper = document.createElement("label");
    if (className) wrapper.className = className;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = name;
    input.value = value;
    wrapper.append(input, document.createTextNode(` ${label}`));
    container.append(wrapper);
    return input;
  }

  function checkedValues(name) {
    return [...profileForm.querySelectorAll(`input[name="${name}"]:checked`)]
      .map((input) => input.value);
  }

  function selectedCountryCodes() {
    return checkedValues("workCountries");
  }

  function updateBioCounter() {
    const length = [...bioInput.value].length;
    bioCount.textContent = `${length} / 800 karakter${length < 200 ? ` · még ${200 - length} szükséges` : ""}`;
  }

  bioInput.addEventListener("input", updateBioCounter);
  updateBioCounter();

  function setAuthMode(mode) {
    const forms = {
      login: loginForm,
      register: registerForm,
      "reset-request": resetRequestForm,
      reset: resetForm,
      verify: verifyForm,
    };
    for (const [key, form] of Object.entries(forms)) form.hidden = key !== mode;
    authActions.hidden = mode === "verify" || mode === "reset";
    authActions.querySelectorAll("button").forEach((button) => {
      const active = button.dataset.authMode === mode;
      button.setAttribute("aria-pressed", String(active));
    });
    authFailure("");
    authNotice("");
  }

  authActions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-auth-mode]");
    if (button) setAuthMode(button.dataset.authMode);
  });

  async function readJson(response) {
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(typeof result.error === "string" ? result.error : "A kérést nem sikerült feldolgozni. Próbáld újra később.");
    }
    if (!result || typeof result !== "object" || Array.isArray(result)) {
      throw new Error("A szerver érvénytelen választ adott.");
    }
    return result;
  }

  async function accountRequest(action, payload = {}) {
    const response = await fetch(`/php/worker-account.php?action=${encodeURIComponent(action)}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
      body: JSON.stringify({ ...payload, csrfToken: csrf }),
      cache: "no-store",
    });
    return readJson(response);
  }

  function currentDisplayName() {
    const account = identity;
    if (!account || typeof account !== "object") return "";
    return String(account.displayName || account.firstName || "").trim();
  }

  function showAuthenticated(result) {
    identity = result.account && typeof result.account === "object" ? result.account : null;
    queueMicrotask(() => { loadReferences().catch(() => {}); });
    if (!identity || identity.verified !== true || typeof identity.email !== "string" || !identity.email.trim()) {
      throw new Error("A fiók személyes adatai nem olvashatók be. Jelentkezz be újra.");
    }
    session.hidden = false;
    loginForm.hidden = true;
    registerForm.hidden = true;
    resetRequestForm.hidden = true;
    resetForm.hidden = true;
    verifyForm.hidden = true;
    authActions.hidden = true;
    authNotice("");
    const name = currentDisplayName();
    sessionName.textContent = `${name ? `${name} · ` : ""}${identity.email}`;
    document.getElementById("worker-account-identity").textContent = name
      ? `Fióknév: ${name} · ${identity.email} (privát adat)`
      : `Fiókhoz tartozó e-mail-cím: ${identity.email} (privát adat)`;
    if (typeof identity.county === "string") profileForm.elements.county.value = identity.county;
    if (typeof identity.city === "string") profileForm.elements.city.value = identity.city;
    profileForm.hidden = false;
    submitButton.disabled = !csrf || !loadingLists;
  }

  function showSignedOut() {
    identity = null;
    queueMicrotask(() => { referenceGallery.replaceChildren(); referenceOwner = ""; });
    session.hidden = true;
    profileForm.hidden = true;
    authActions.hidden = false;
    if (search.has("worker_verify")) {
      verifyForm.elements.token.value = search.get("worker_verify") || "";
      setAuthMode("verify");
      authNotice("Erősítsd meg az e-mail-címedet a levélben kapott hivatkozással vagy kóddal.");
    } else if (search.has("worker_reset")) {
      resetForm.dataset.token = search.get("worker_reset") || "";
      setAuthMode("reset");
      authNotice("Add meg az új jelszavadat.");
    } else {
      setAuthMode("login");
    }
  }

  async function refreshSession() {
    const response = await fetch("/php/worker-account.php?action=status", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Accept": "application/json" },
    });
    const result = await readJson(response);
    csrf = typeof result.csrfToken === "string" ? result.csrfToken : "";
    if (search.has("worker_verify") || search.has("worker_reset")) {
      showSignedOut();
      notifyAdvertiserAccountChanged("");
      return false;
    }
    if (result.authenticated === true) {
      if (result.account?.verified !== true) {
        showSignedOut();
        setAuthMode("verify");
        authNotice("Erősítsd meg az e-mail-címedet a fiók használata előtt.");
        notifyAdvertiserAccountChanged("");
        return false;
      }
      notifyAdvertiserAccountChanged(typeof result.account?.id === "string" ? result.account.id : result.account?.email);
      showAuthenticated(result);
      return true;
    }
    showSignedOut();
    notifyAdvertiserAccountChanged("");
    return false;
  }

  async function handleAuthForm(form, action, getPayload, successText) {
    const submit = form.querySelector('button[type="submit"]');
    formFailure("");
    authFailure("");
    if (!form.reportValidity()) return;
    setAuthBusy(form, true);
    submit.dataset.originalText ||= submit.textContent;
    submit.textContent = "Egy pillanat…";
    try {
      const result = await accountRequest(action, getPayload());
      if (typeof result.csrfToken === "string") csrf = result.csrfToken;
      if (action === "register" || action === "verify" || action === "login" || action === "reset") {
        if (action === "register") {
          setAuthMode("verify");
          authNotice(result.message || successText);
        } else if (action === "verify") {
          clearAuthLink("worker_verify");
          const authenticated = await refreshSession();
          if (authenticated) {
            await loadLists();
            authNotice(result.message || successText);
          } else {
            setAuthMode("login");
            authNotice(result.message || "Az e-mail-címed megerősítettük. Most már bejelentkezhetsz.");
          }
        } else if (action === "reset") {
          form.reset();
          resetForm.dataset.token = "";
          clearAuthLink("worker_reset");
          const authenticated = await refreshSession();
          await loadLists();
          if (!authenticated) setAuthMode("login");
          authNotice(result.message || successText);
        } else {
          await refreshSession();
          await loadLists();
          authNotice(result.message || successText);
        }
        form.reset();
      } else {
        authNotice(result.message || successText);
        form.reset();
      }
    } catch (error) {
      authFailure(error.message || "Nem sikerült feldolgozni a kérést.");
    } finally {
      setAuthBusy(form, false);
      submit.textContent = submit.dataset.originalText;
    }
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(loginForm);
    void handleAuthForm(loginForm, "login", () => ({
      email: String(data.get("email") || "").trim().toLowerCase(),
      password: String(data.get("password") || ""),
    }), "Sikeres belépés.");
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!registerForm.reportValidity()) return;
    const data = new FormData(registerForm);
    const password = String(data.get("password") || "");
    if (password !== String(data.get("passwordConfirm") || "")) {
      authFailure("A két jelszó nem egyezik.");
      registerForm.elements.passwordConfirm.focus();
      return;
    }
    void handleAuthForm(registerForm, "register", () => ({
      email: String(data.get("email") || "").trim().toLowerCase(),
      firstName: String(data.get("firstName") || "").trim(),
      lastName: String(data.get("lastName") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      county: String(data.get("county") || ""),
      city: String(data.get("city") || "").trim(),
      password,
    }), "Ellenőrizd az e-mail-fiókodat a megerősítő levélért.");
  });

  resetRequestForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(resetRequestForm);
    void handleAuthForm(resetRequestForm, "reset-request", () => ({
      email: String(data.get("email") || "").trim().toLowerCase(),
    }), "Ha a címhez tartozik fiók, küldünk egy visszaállító levelet.");
  });

  resetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!resetForm.reportValidity()) return;
    const data = new FormData(resetForm);
    const password = String(data.get("password") || "");
    if (password !== String(data.get("passwordConfirm") || "")) {
      authFailure("A két jelszó nem egyezik.");
      resetForm.elements.passwordConfirm.focus();
      return;
    }
    void handleAuthForm(resetForm, "reset", () => ({
      token: resetForm.dataset.token || "",
      newPassword: password,
    }), "A jelszavad megváltozott. Most már bejelentkezhetsz.");
  });

  verifyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(verifyForm);
    void handleAuthForm(verifyForm, "verify", () => ({
      token: String(data.get("token") || "").trim(),
    }), "Az e-mail-címedet megerősítettük. Jelentkezz be.");
  });

  document.getElementById("worker-logout").addEventListener("click", async () => {
    authFailure("");
    try {
      await accountRequest("logout");
      profileForm.reset();
      profileForm.querySelectorAll('input[name="categorySlugs"], input[name="experienceCategorySlugs"], input[name="workCountries"], input[name="workCounties"], input[name="subcategories"]').forEach((input) => { input.checked = false; });
      subcategoryHost.replaceChildren();
      translationHost.replaceChildren();
      countySection.hidden = true;
      photoId = "";
      photoInput.value = "";
      clearPhotoButton.hidden = true;
      photoStatus.textContent = "";
      setIconSelection(icons[0][0]);
      updateAnonymousMode();
      updateBioCounter();
      csrf = "";
      showSignedOut();
      notifyAdvertiserAccountChanged("");
      authNotice("Kiléptél a fiókból.");
    } catch (error) {
      authFailure(error.message || "Nem sikerült kilépni.");
    }
  });

  function updateAnonymousMode() {
    const named = profileForm.querySelector('input[name="visibilityMode"]:checked')?.value === "named";
    displayNameWrap.hidden = !named;
    profileForm.elements.displayName.required = named;
    if (!named) profileForm.elements.displayName.value = "";
  }

  profileForm.querySelectorAll('input[name="visibilityMode"]').forEach((input) => {
    input.addEventListener("change", updateAnonymousMode);
  });
  updateAnonymousMode();

  function setIconSelection(iconId) {
    const radio = iconHost.querySelector(`input[name="iconId"][value="${CSS.escape(iconId)}"]`);
    if (radio) radio.checked = true;
    photoId = "";
    photoInput.value = "";
    photoStatus.textContent = "";
    clearPhotoButton.hidden = true;
    [...iconHost.querySelectorAll("input[name=iconId]")].forEach((item) => {
      item.disabled = false;
      item.closest("label").classList.remove("is-disabled");
    });
  }

  function buildIcons() {
    iconHost.replaceChildren();
    for (const [id, emoji, label] of icons) {
      const wrapper = document.createElement("label");
      wrapper.className = "register-icon";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "iconId";
      input.value = id;
      input.required = id === icons[0][0];
      const symbol = document.createElement("span");
      symbol.className = "register-icon__symbol";
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = emoji;
      const caption = document.createElement("span");
      caption.className = "register-icon__name";
      caption.textContent = label;
      wrapper.append(input, symbol, caption);
      iconHost.append(wrapper);
    }
    iconHost.addEventListener("change", (event) => {
      if (event.target.name === "iconId") setIconSelection(event.target.value);
    });
  }

  buildIcons();

  async function uploadPhoto(file, reference = false) {
    if (!identity || !csrf) throw new Error("A fénykép feltöltéséhez előbb jelentkezz be.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Csak JPG, PNG vagy WebP kép fogadható el.");
    }
    if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
      throw new Error("A kép mérete legfeljebb 2 MB lehet.");
    }
    const body = new FormData();
    body.append("photo", file, file.name);
    body.append("imageMetadata", JSON.stringify({
      countryCode: selectedCountryCodes()[0],
      province: profileForm.elements.county.value,
      city: profileForm.elements.city.value.trim(),
      category: checkedValues("categorySlugs")[0] || "",
      user_name: profileForm.elements.displayName.value.trim(),
      visibilityMode: profileForm.querySelector('input[name="visibilityMode"]:checked')?.value,
    }));
    const response = await fetch("/php/worker-photo.php" + (reference ? "?kind=reference" : ""), {
      method: "POST",
      credentials: "same-origin",
      headers: { "X-CSRF-Token": csrf },
      body,
      cache: "no-store",
    });
    const result = await readJson(response);
    if (typeof result.photoId !== "string" || !result.photoId.trim()) {
      throw new Error("A képfeltöltés érvénytelen választ adott.");
    }
    return result.photoId;
  }

  // Optional private work references use the same authenticated optimizer and opaque IDs.
  const referencePanel = document.createElement("section");
  referencePanel.className = "worker-private-references";
  referencePanel.innerHTML = '<h3>Referenciaképek — privát tárhely</h3><p>A képek nem kerülnek automatikusan a nyilvános adatlapra. JPG, PNG vagy WebP; képenként legfeljebb 2 MB.</p><input type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Privát referenciaképek feltöltése"><div class="worker-reference-gallery"></div><p class="worker-reference-message" role="status"></p>';
  profileForm.appendChild(referencePanel);
  const referenceGallery = referencePanel.querySelector(".worker-reference-gallery");
  const referenceMessage = referencePanel.querySelector(".worker-reference-message");
  let referenceOwner = "";
  async function loadReferences() {
    const owner = identity?.id || "";
    if (owner !== referenceOwner) { referenceGallery.replaceChildren(); referenceOwner = owner; }
    if (!owner) return;
    const response = await fetch("/php/worker-photo.php?references=1", { cache:"no-store" });
    const result = await readJson(response);
    if ((identity?.id || "") !== owner) return;
    referenceGallery.replaceChildren();
    for (const row of result.items || []) {
      const image = document.createElement("img");
      image.src = row.url;
      image.alt = "Saját privát referenciakép";
      image.width = 100; image.height = 100;
      image.style.cssText = "object-fit:cover;border-radius:8px;margin:8px";
      const item = document.createElement("div");
      item.appendChild(image);
      const remove = document.createElement("button");
      remove.type = "button"; remove.textContent = "Törlés";
      remove.addEventListener("click",async()=>{
        if(!confirm("A privát referenciakép törlése nem állítható vissza. Törlöd?"))return;
        remove.disabled=true;
        try{
          const body=new FormData();body.append("photoId",row.photoId);
          await readJson(await fetch("/php/worker-photo.php?action=remove-reference",{
            method:"POST",headers:{"X-CSRF-Token":csrf},body,
          }));
          await loadReferences();
        }catch(error){referenceMessage.textContent=error.message;remove.disabled=false;}
      });
      item.appendChild(remove);referenceGallery.appendChild(item);
    }
  }
  referencePanel.querySelector("input").addEventListener("change", async (event) => {
    const input = event.target;
    const owner = identity?.id;
    input.disabled = true;
    try {
      for (const file of input.files || []) {
        if (!owner || identity?.id !== owner) throw new Error("A fiók megváltozott. Indítsd újra a feltöltést.");
        await uploadPhoto(file, true);
      }
      referenceMessage.textContent = "A referenciaképeket privát módon elmentettük.";
      await loadReferences();
    } catch (error) { referenceMessage.textContent = error.message || "A feltöltés nem sikerült."; }
    finally { input.value = ""; input.disabled = false; }
  });
  referencePanel.addEventListener("pointerenter", () => { loadReferences().catch(() => {}); }, {once:true});

  photoInput.addEventListener("change", async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    formFailure("");
    const previousPhotoId = photoId;
    if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
      photoInput.value = "";
      formFailure(previousPhotoId
        ? "A kiválasztott új kép legfeljebb 2 MB lehet; feltöltése nem indult el, a korábban feltöltött kép maradt kiválasztva."
        : "A kiválasztott kép legfeljebb 2 MB lehet; a feltöltés nem indult el.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      photoInput.value = "";
      formFailure(previousPhotoId
        ? "Csak JPG, PNG vagy WebP képet válassz; feltöltése nem indult el, a korábban feltöltött kép maradt kiválasztva."
        : "Csak JPG, PNG vagy WebP képet válassz; a feltöltés nem indult el.");
      return;
    }
    uploadingPhoto = true;
    submitButton.disabled = true;
    photoStatus.textContent = "Kép feltöltése biztonságos tárolásba…";
    [...iconHost.querySelectorAll("input[name=iconId]")].forEach((item) => {
      item.disabled = true;
      item.closest("label").classList.add("is-disabled");
    });
    try {
      photoId = await uploadPhoto(file);
      [...iconHost.querySelectorAll("input[name=iconId]")].forEach((item) => { item.checked = false; });
      photoStatus.textContent = "A kép feltöltve. A fénykép lesz a profilképed.";
      clearPhotoButton.hidden = false;
    } catch (error) {
      photoId = previousPhotoId;
      photoInput.value = "";
      clearPhotoButton.hidden = !photoId;
      [...iconHost.querySelectorAll("input[name=iconId]")].forEach((item) => {
        item.disabled = Boolean(photoId);
        item.closest("label").classList.toggle("is-disabled", Boolean(photoId));
      });
      photoStatus.textContent = photoId ? "A korábban feltöltött kép maradt kiválasztva." : "";
      formFailure(error.message || "A képet nem sikerült feltölteni.");
    } finally {
      uploadingPhoto = false;
      submitButton.disabled = !identity || !csrf || !loadingLists || submitting;
    }
  });

  clearPhotoButton.addEventListener("click", () => {
    photoId = "";
    photoInput.value = "";
    clearPhotoButton.hidden = true;
    photoStatus.textContent = "";
    [...iconHost.querySelectorAll("input[name=iconId]")].forEach((item) => {
      item.disabled = false;
      item.closest("label").classList.remove("is-disabled");
    });
    iconHost.querySelector('input[name="iconId"]').checked = true;
  });

  const countySelect = profileForm.elements.county;
  for (const county of counties) countySelect.add(new Option(county, county));
  const registrationCountySelect = registerForm.elements.county;
  for (const county of counties) registrationCountySelect.add(new Option(county, county));
  async function loadSubcategories(parent) {
    const response = await fetch(`/php/worker-profession-specialties.php?parent=${encodeURIComponent(parent)}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    const result = await readJson(response);
    if (!Array.isArray(result) || !result.every((item) =>
      item && item.parentSlug === parent && typeof item.slug === "string" && typeof item.name === "string")) {
      throw new Error("A kiválasztott alkategóriákat nem sikerült betölteni.");
    }
    return result;
  }

  async function updateSubcategories() {
    subcategoryHost.replaceChildren();
    const selected = checkedValues("categorySlugs");
    if (!selected.length) return;
    subcategoryHost.setAttribute("aria-busy", "true");
    try {
      for (const parent of selected) {
        const row = categories.find((item) => item.slug === parent);
        if (!row) continue;
        const options = await loadSubcategories(parent);
        if (!options.length) continue;
        const fieldset = document.createElement("fieldset");
        fieldset.className = "register-options register-options--scroll";
        const legend = document.createElement("legend");
        legend.textContent = `Alkategóriák · ${row.name}`;
        fieldset.append(legend);
        const grid = document.createElement("div");
        grid.className = "register-check-grid";
        for (const item of options) addCheck(grid, "subcategories", `${parent}:${item.slug}`, item.name);
        fieldset.append(grid);
        subcategoryHost.append(fieldset);
      }
    } catch (error) {
      formFailure(error.message || "Az alkategóriák nem tölthetők be.");
    } finally {
      subcategoryHost.removeAttribute("aria-busy");
    }
  }

  function buildCategoryChecks() {
    categoryHost.replaceChildren();
    experienceHost.replaceChildren();
    for (const [group, label] of groups) {
      const grouped = categories.filter((row) => row.isActive && row.group === group);
      if (!grouped.length) continue;
      const desired = document.createElement("div");
      const desiredHeading = document.createElement("h3");
      desiredHeading.textContent = label;
      desired.append(desiredHeading);
      const desiredGrid = document.createElement("div");
      desiredGrid.className = "register-check-grid";
      for (const row of grouped) addCheck(desiredGrid, "categorySlugs", row.slug, row.name);
      desired.append(desiredGrid);
      categoryHost.append(desired);

      const previous = document.createElement("div");
      const previousHeading = document.createElement("h3");
      previousHeading.textContent = label;
      previous.append(previousHeading);
      const previousGrid = document.createElement("div");
      previousGrid.className = "register-check-grid";
      for (const row of grouped) addCheck(previousGrid, "experienceCategorySlugs", row.slug, row.name);
      previous.append(previousGrid);
      experienceHost.append(previous);
    }
    categoryHost.addEventListener("change", (event) => {
      if (event.target.name === "categorySlugs") void updateSubcategories();
    });
  }

  function buildCountries(countryRows) {
    countryHost.replaceChildren();
    const available = new Map(countryRows.map((row) => [row.code, row.name]));
    const unsupported = supportedCountries.filter(([code]) => !available.has(code));
    if (unsupported.length) throw new Error("A támogatott célországok listája nem érhető el. Próbáld újra később.");
    for (const [code, defaultLabel] of supportedCountries) {
      addCheck(countryHost, "workCountries", code, available.get(code) || defaultLabel);
    }
    countryHost.addEventListener("change", updateCountryFields);
  }

  function updateCountryFields() {
    const selected = new Set(selectedCountryCodes());
    countySection.hidden = !selected.has("HU");
    if (!selected.has("HU")) countyHost.querySelectorAll("input").forEach((input) => { input.checked = false; });
    translationHost.replaceChildren();
    for (const code of ["AT", "DE"]) {
      if (!selected.has(code)) continue;
      const countryName = supportedCountries.find(([id]) => id === code)[1];
      const label = document.createElement("label");
      label.className = "register-block register-translation";
      label.htmlFor = `worker-translation-${code.toLowerCase()}`;
      label.append(document.createTextNode(`${countryName} – német nyelvű bemutatkozás`));
      const textarea = document.createElement("textarea");
      textarea.id = `worker-translation-${code.toLowerCase()}`;
      textarea.name = `localizedBio-${code}`;
      textarea.rows = 5;
      textarea.minLength = 200;
      textarea.maxLength = 800;
      textarea.required = true;
      textarea.setAttribute("aria-describedby", `${textarea.id}-help`);
      textarea.placeholder = "Írd le németül, milyen munkát keresel és miben van tapasztalatod.";
      label.append(textarea);
      const help = document.createElement("small");
      help.id = `${textarea.id}-help`;
      help.textContent = "200–800 karakter. A tartalom csak jóváhagyás után jelenhet meg.";
      translationHost.append(label, help);
    }
  }

  countyHost.replaceChildren();
  for (const county of counties) addCheck(countyHost, "workCounties", county, county);

  async function loadLists() {
    if (loadingLists) return;
    loadingLists = true;
    submitButton.disabled = true;
    try {
      const [categoryResponse, countryResponse] = await Promise.all([
        fetch("/php/worker-professions.php", { cache: "no-store" }),
        fetch("/data/work-countries.json", { cache: "no-store" }),
      ]);
      if (!categoryResponse.ok || !countryResponse.ok) {
        throw new Error("A szakmák vagy az országok listája nem tölthető be. Frissítsd az oldalt.");
      }
      const [categoryRows, countryRows] = await Promise.all([categoryResponse.json(), countryResponse.json()]);
      if (!Array.isArray(categoryRows) || !categoryRows.length || !Array.isArray(countryRows) || !countryRows.length ||
        !categoryRows.every((row) => row && typeof row.slug === "string" && typeof row.name === "string" && typeof row.isActive === "boolean") ||
        !countryRows.every((row) => row && typeof row.code === "string" && typeof row.name === "string")) {
        throw new Error("A választható szakmák vagy országok adatai hibásak.");
      }
      categories = categoryRows.sort((a, b) =>
        (a.sortOrder || 0) - (b.sortOrder || 0) || a.name.localeCompare(b.name, "hu"));
      buildCategoryChecks();
      buildCountries(countryRows);
      loadingLists = true;
      submitButton.disabled = !identity || !csrf || uploadingPhoto || submitting;
      return true;
    } catch (error) {
      loadingLists = false;
      submitButton.disabled = true;
      authFailure(error.message || "A szakmák vagy országok betöltése sikertelen.");
      return false;
    }
  }

  function validateProfile() {
    const chosenWork = checkedValues("categorySlugs");
    const experience = checkedValues("experienceCategorySlugs");
    const workTypes = checkedValues("workTypes");
    const workCountries = selectedCountryCodes();
    const subcategoryCount = checkedValues("subcategories").length;
    const mode = profileForm.querySelector('input[name="visibilityMode"]:checked')?.value;
    if (!identity || !csrf) return "Jelentkezz be ellenőrzött munkakeresői fiókkal.";
    if (typeof identity.firstName !== "string" || !identity.firstName.trim() ||
      typeof identity.lastName !== "string" || !identity.lastName.trim() ||
      typeof identity.email !== "string" || !identity.email.trim()) {
      return "A fiókban hiányzik a valós neved vagy e-mail-címed. Frissítsd a fiókadataidat.";
    }
    if (workTypes.length === 0) return "Válassz legalább egy munkavégzési formát.";
    if (chosenWork.length === 0 || chosenWork.length > 20) return "Válassz legalább egy keresett szakmai kategóriát (legfeljebb 20-at).";
    if (experience.length > 20) return "Legfeljebb 20 korábbi munkakategória választható.";
    if (subcategoryCount > 60) return "Legfeljebb 60 alkategória választható.";
    if (workCountries.length === 0) return "Válassz legalább egy célországot.";
    if (mode !== "anonymous" && mode !== "named") return "Válaszd ki, névtelenül vagy választott névvel jelenj meg.";
    if (mode === "named") {
      const publicName = profileForm.elements.displayName.value.trim();
      if (!publicName) return "Adj meg egy keresztnevet vagy becenevet a nyilvános megjelenéshez.";
      const nameTokens = new Set(publicName.toLocaleLowerCase("hu").split(/[^0-9\p{L}]+/u).filter((token) => token.length > 1));
      const surnameTokens = identity.lastName.toLocaleLowerCase("hu").split(/[^0-9\p{L}]+/u).filter((token) => token.length > 1);
      if (surnameTokens.some((token) => nameTokens.has(token))) {
        return "A nyilvános névbe ne írd bele a vezetéknevedet.";
      }
    }
    const age = Number(profileForm.elements.age.value);
    if (!Number.isInteger(age) || age < 16 || age > 99) return "Adj meg 16 és 99 közötti egész életkort.";
    const bioLength = [...bioInput.value.trim()].length;
    if (bioLength < 200 || bioLength > 800) return "A bemutatkozás legalább 200, legfeljebb 800 karakter lehet.";
    if (workCountries.includes("AT") && [...(profileForm.elements["localizedBio-AT"]?.value || "").trim()].length < 200) {
      return "Ausztriai megjelenéshez legalább 200 karakteres német bemutatkozás szükséges.";
    }
    if (workCountries.includes("DE") && [...(profileForm.elements["localizedBio-DE"]?.value || "").trim()].length < 200) {
      return "Németországi megjelenéshez legalább 200 karakteres német bemutatkozás szükséges.";
    }
    if (workCountries.some((country) => !supportedCountries.some(([code]) => code === country))) {
      return "A kiválasztott célország jelenleg nem támogatott.";
    }
    if (!profileForm.elements.publicSearchConsent.checked) return "A profil megjelenítéséhez el kell fogadnod a hozzájárulást.";
    if (!photoId && !profileForm.querySelector('input[name="iconId"]:checked')) return "Válassz egy profilikont vagy tölts fel egy képet.";
    return "";
  }

  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting || uploadingPhoto || !loadingLists) return;
    formNotice("");
    formFailure("");
    if (!profileForm.reportValidity()) return;
    const validationError = validateProfile();
    if (validationError) {
      formFailure(validationError);
      return;
    }
    if (profileForm.elements.website.value) return;

    const workCountries = selectedCountryCodes();
    const categorySlugs = checkedValues("categorySlugs");
    const rawSubcategories = checkedValues("subcategories");
    const payload = {
      firstName: identity.firstName.trim(),
      lastName: identity.lastName.trim(),
      email: identity.email.trim().toLowerCase(),
      phone: profileForm.elements.phone.value.trim(),
      county: profileForm.elements.county.value,
      city: profileForm.elements.city.value.trim(),
      visibilityMode: profileForm.querySelector('input[name="visibilityMode"]:checked').value,
      displayName: profileForm.elements.displayName.value.trim(),
      age: Number(profileForm.elements.age.value),
      categorySlugs,
      experienceCategorySlugs: checkedValues("experienceCategorySlugs"),
      subcategories: rawSubcategories.map((value) => {
        const [parentSlug, slug] = value.split(":");
        return { parentSlug, slug };
      }),
      workTypes: checkedValues("workTypes"),
      workerStatus: profileForm.elements.workerStatus.value,
      careerChange: profileForm.elements.careerChange.checked,
      workCountries,
      workCounties: workCountries.includes("HU") ? checkedValues("workCounties") : [],
      bio: bioInput.value.trim(),
      localizedBios: Object.fromEntries(
        ["AT", "DE"].filter((code) => workCountries.includes(code)).map((code) => [
          code,
          profileForm.elements[`localizedBio-${code}`].value.trim(),
        ]),
      ),
      advertiserDetails: advertiserDetailsEditor ? advertiserDetailsEditor.getValue() : { version: 1, languages: [], contacts: [] },
      publicSearchConsent: profileForm.elements.publicSearchConsent.checked,
      website: "",
    };
    if (photoId) payload.photoId = photoId;
    else payload.iconId = profileForm.querySelector('input[name="iconId"]:checked').value;

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Profil küldése…";
    try {
      const response = await fetch("/php/worker-profile-submit-v1.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      const result = await readJson(response);
      profileForm.hidden = true;
      setMessage(formMessage, "");
      const success = document.getElementById("worker-success");
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "start" });
      authNotice(result.message || "A profilod adminisztrátori ellenőrzésre vár.");
    } catch (error) {
      formFailure(error.message || "A profilbeküldés sikertelen. Próbáld újra később.");
    } finally {
      submitting = false;
      submitButton.textContent = "Profil elküldése admin-jóváhagyásra";
      submitButton.disabled = !identity || !csrf || !loadingLists || uploadingPhoto;
    }
  });

  async function start() {
    try {
      await refreshSession();
    } catch (error) {
      showSignedOut();
      authFailure(error.message || "A fiók állapotát nem sikerült betölteni. Frissítsd az oldalt.");
    }
    const loaded = await loadLists();
    if (!loaded) return;
    if (identity) submitButton.disabled = !csrf;
  }

  void start();
})();