(() => {
  "use strict";
  const root = document.querySelector("body[data-role]");
  if (!root) return;
  const role = root.dataset.role || "master";
  const endpoint = new URL("./php/email-registration-api.php", window.location.href);
  endpoint.searchParams.set("role", role);
  endpoint.searchParams.set("country", "hu");
  const statusBox = document.getElementById("registration-status");
  const startPanel = document.getElementById("registration-start");
  const loginPanel = document.getElementById("login-panel");
  const completePanel = document.getElementById("complete-panel");
  const accountPanel = document.getElementById("account-panel");
  const tokenPanel = document.getElementById("token-panel");
  let csrfToken = "";
  let account = null;
  let packageAccess = null;
  let packageAccessEpoch = 0;
  let profile = null;
  let registrationEnabled = true;
  let busy = false;
  let selectedAvatar = "";
  let photoData = "";
  let photoObjectUrl = "";
  let profileFormDirty = false;
  let profileAvatar = "";
  let profilePhotoData = "";
  let activitySelectedKind = "master";
  let activityLoaded = false;
  const url = new URL(window.location.href);
  const privateTokens = {
    email_start: url.searchParams.get("email_start") || "",
    password_confirm: url.searchParams.get("password_confirm") || "",
    password_reset: url.searchParams.get("password_reset") || "",
    email_change: url.searchParams.get("email_change") || ""
  };
  const hasPrivateToken = Object.values(privateTokens).some(Boolean);
  if (hasPrivateToken) {
    ["email_start", "password_confirm", "password_reset", "email_change"].forEach((key) => url.searchParams.delete(key));
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }
  const demo = new URLSearchParams(window.location.search).get("view") === "form" && !hasPrivateToken;
  const errorCopy = {
    INPUT: "Ellenőrizze a megadott adatokat, majd próbálja újra.",
    BIRTH: "Adjon meg érvényes születési dátumot.",
    PHOTO: "A profilkép nem megfelelő. JPG, PNG vagy WEBP képet válasszon, legfeljebb 2 MB méretben.",
    LOGIN: "A belépés nem sikerült. Ellenőrizze az e-mail-címet vagy telefonszámot és a jelszót.",
    PHONE_IN_USE: "Ezt a telefonszámot már egy másik fiók használja. Adjon meg másik telefonszámot.",
    PASSWORD: "A jelenlegi jelszó nem megfelelő. Ellenőrizze, majd próbálja újra.",
    TOKEN: "A biztonsági hivatkozás érvénytelen vagy lejárt. Kérjen új levelet.",
    MAIL: "A levelet most nem sikerült elküldeni. Próbálja meg később.",
    LIMIT: "Túl sok próbálkozás történt. Várjon egy kicsit, majd próbálja újra.",
    CSRF: "A biztonsági ellenőrzés nem sikerült. Frissítse az oldalt, és próbálja újra.",
    STORAGE: "A mentés átmenetileg nem sikerült. Próbálja meg később.",
    TOO_EARLY: "A jelszó-visszaállító hivatkozás még nem érvényes.",
    NETWORK: "Nem sikerült kapcsolódni. Ellenőrizze az internetkapcsolatot, majd próbálja újra."
  };
  const showMessage = (message, kind = "info") => {
    statusBox.textContent = message;
    statusBox.dataset.kind = kind;
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  const clearMessage = () => { statusBox.textContent = ""; statusBox.removeAttribute("data-kind"); };
  const setBusy = (value) => {
    busy = value;
    document.querySelectorAll("#profile-edit-form input,#profile-edit-form select").forEach((input) => { input.disabled = value; });
    document.querySelectorAll("button[type=submit],#logout-button").forEach((button) => {
      button.disabled = value || (!registrationEnabled && Boolean(button.closest("#start-form"))) || (demo && Boolean(button.closest("#complete-form")));
    });
  };
  const jsonRequest = async (action, payload = null, allowRetry = true) => {
    const requestUrl = new URL(endpoint.href);
    requestUrl.searchParams.set("action", action);
    const options = payload === null
      ? { method: "GET", credentials: "same-origin", cache: action === "photo" ? "no-store" : "no-cache" }
      : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken }, body: JSON.stringify({ action, ...payload }) };
    if (payload === null) requestUrl.searchParams.set("action", action);
    let response;
    try { response = await fetch(requestUrl.href, options); }
    catch (_) { throw new Error("NETWORK"); }
    let data;
    try { data = await response.json(); } catch (_) { throw new Error(response.status === 403 ? "CSRF" : "STORAGE"); }
    if (response.status === 403 && data.code === "CSRF" && payload !== null && allowRetry) {
      // CSRF is rejected before any mutation; never retry an uncertain write.
      await loadStatus();
      return jsonRequest(action, payload, false);
    }
    if (!response.ok || data.ok === false) {
      const failure = new Error(data.code || (response.status === 403 ? "CSRF" : "STORAGE"));
      failure.details = data;
      throw failure;
    }
    if (data.csrfToken) csrfToken = data.csrfToken;
    return data;
  };
  const formObject = (form) => Object.fromEntries(new FormData(form).entries());
  const validateInlineForm = (form, action) => {
    const inlineError = document.getElementById(form.id + "-error");
    if (inlineError) inlineError.textContent = "";
    const fail = (msg, focusEl) => {
      if (inlineError) inlineError.textContent = msg;
      showMessage(msg, "error");
      if (focusEl && typeof focusEl.focus === "function") focusEl.focus();
      return false;
    };
    if (action === "start") {
      const emailEl = form.elements.email;
      const emailVal = (emailEl?.value || "").trim();
      if (!emailVal) return fail("Kérjük, adja meg az e-mail-címét.", emailEl);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) return fail("Kérjük, adjon meg egy érvényes e-mail-címet (pl. nev@pelda.hu).", emailEl);
      const consentEl = form.elements.consent;
      if (consentEl && !consentEl.checked) return fail("A továbblépéshez el kell fogadnia az adatvédelmi tájékoztatót.", consentEl);
      return true;
    }
    if (action === "login") {
      const idEl = form.elements.identifier;
      const pwEl = form.elements.password;
      if (!(idEl?.value || "").trim()) return fail("Kérjük, adja meg az e-mail-címét vagy telefonszámát.", idEl);
      if (!(pwEl?.value || "")) return fail("Kérjük, adja meg a jelszavát.", pwEl);
      return true;
    }
    return form.reportValidity();
  };
  const submitAction = async (form, action, payloadFn, onSuccess) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (busy || !validateInlineForm(form, action)) return;
      clearMessage(); setBusy(true);
      try { const result = await jsonRequest(action, payloadFn(form)); if (result.csrfToken) csrfToken = result.csrfToken; if (onSuccess) await onSuccess(result); }
      catch (error) {
        const msg = errorCopy[error.message] || errorCopy.STORAGE;
        const inlineError = document.getElementById(form.id + "-error");
        if (inlineError) inlineError.textContent = msg;
        showMessage(msg, "error");
      }
      finally { setBusy(false); }
    });
  };
  const showView = (view) => {
    [startPanel, loginPanel, completePanel, accountPanel, tokenPanel].forEach((panel) => { panel.hidden = panel !== view; });
  };
  const appendOption = (select, value, label) => {
    const option = document.createElement("option"); option.value = value; option.textContent = label; select.append(option);
  };
  const initDateAndCountries = () => {
    const form = document.getElementById("complete-form");
    const year = form.elements.birthYear; const month = form.elements.birthMonth; const day = form.elements.birthDay;
    const now = new Date();
    for (let y = now.getFullYear(); y >= now.getFullYear() - 110; y -= 1) appendOption(year, String(y), String(y));
    for (let m = 1; m <= 12; m += 1) appendOption(month, String(m).padStart(2, "0"), new Intl.DateTimeFormat("hu", { month: "long" }).format(new Date(2020, m - 1, 1)));
    const updateDays = () => {
      const previous = day.value; day.replaceChildren(new Option("Nap", ""));
      const count = year.value && month.value ? new Date(Number(year.value), Number(month.value), 0).getDate() : 31;
      for (let d = 1; d <= count; d += 1) appendOption(day, String(d).padStart(2, "0"), String(d));
      if (Number(previous) <= count) day.value = previous;
    };
    year.addEventListener("change", updateDays); month.addEventListener("change", updateDays); updateDays();
    const countryCodes = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW XK".split(" ");
    const regionNames = new Intl.DisplayNames(["hu"], { type: "region" });
    const countries = countryCodes.map((code) => [code, regionNames.of(code) || code]);
    const country = form.elements.residenceCountry;
    countries.sort((a,b) => a[1].localeCompare(b[1], "hu"));
    countries.forEach(([code,name]) => appendOption(country, code, name));
    country.value = "HU";
  };
  const iconShapes = [
    '<path d="M12 2 14.7 8l6.5.6-4.9 4.3 1.5 6.4-5.8-3.4-5.8 3.4 1.5-6.4-4.9-4.3L9.3 8z"/>',
    '<path d="M4 5h16v14H4z"/><path d="m4 15 5-5 3 3 3-4 5 6"/>',
    '<path d="M5 19V9l7-5 7 5v10z"/><path d="M9 19v-6h6v6"/>',
    '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4"/>',
    '<path d="M4 20 18 4l2 2L6 22z"/><path d="m12 11 4 4"/>',
    '<circle cx="12" cy="12" r="8"/><path d="m8 13 2.5 2.5L16 9"/>',
    '<path d="M4 18h16M6 18V8l6-4 6 4v10"/><path d="M9 18v-5h6v5"/>',
    '<path d="M5 5h14v14H5z"/><path d="M8 9h8M8 12h8M8 15h5"/>',
    '<path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="m8 12 2.5 2.5L16 9"/>',
    '<path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="8"/>',
    '<path d="M5 19 12 5l7 14M8 14h8"/>',
    '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    '<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    '<path d="M12 3v18M7 7l5-4 5 4M7 17l5 4 5-4"/>',
    '<path d="M5 20 12 4l7 16M8 14h8M10 9h4"/>',
    '<path d="M4 17h16l-2-8H6z"/><path d="M8 9V6h8v3M8 17v3m8-3v3"/>',
    '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
    '<path d="M4 20h16M6 20V8l6-4 6 4v12M9 20v-6h6v6"/>',
    '<path d="M12 3 4 7v5c0 5 3 8 8 9 5-1 8-4 8-9V7z"/><path d="M9 12h6"/>',
    '<path d="M3 12h18M12 3v18"/><path d="m7 7 10 10m0-10L7 17"/>'
  ];
  const facePalette = [["#f2c8a5","#49382f","#7d9b82"],["#dba77d","#352d2b","#c46c55"],["#f0d2b5","#5b453b","#718ba0"],["#bd805d","#292826","#d1a24c"],["#e7b99a","#55443a","#926e94"]];
  const svg = (kind, index) => {
    const colors = facePalette[index % facePalette.length];
    const hairStyle = Math.floor(index / facePalette.length);
    const hair = [
      '<path d="M8 13C8 2 24 2 24 13l-4-5-8 2z"/>',
      '<path d="M7 25V12C7 1 25 1 25 12v13l-5-2V12l-5-4-4 5v10z"/>',
      '<path d="M8 12C8 2 24 2 24 12l-5-4-4 3-3-2z"/><path d="M12 19q4-4 8 0l-4-1z"/>',
      '<path d="M7 14C5 4 12 1 16 4c7-3 12 5 8 10l-5-5-8 2z"/><circle cx="9" cy="7" r="3"/><circle cx="23" cy="7" r="3"/>'
    ][hairStyle];
    const body = kind === "icon"
      ? `<g fill="none" stroke="#315c43" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${iconShapes[index]}</g>`
      : `<circle cx="16" cy="16" r="15" fill="${colors[2]}"/><path d="M5 31c1-7 6-10 11-10s10 3 11 10" fill="#edf3e9"/><rect x="13" y="20" width="6" height="6" fill="${colors[0]}"/><ellipse cx="16" cy="15" rx="8" ry="9" fill="${colors[0]}"/><g fill="${colors[1]}">${hair}</g><ellipse cx="13" cy="15" rx="1" ry="1.1" fill="#263c32"/><ellipse cx="19" cy="15" rx="1" ry="1.1" fill="#263c32"/><path d="M14 20q2 2 4 0" fill="none" stroke="#8c5949" stroke-width="1"/>`;
    return `<svg viewBox="0 0 32 32" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${kind === "icon" ? '<rect x="1" y="1" width="30" height="30" rx="5" fill="#eef5e9"/>' : ""}${body}</svg>`;
  };
  const createChoices = (kind, holder, prefix, label) => {
    for (let i = 1; i <= 20; i += 1) {
      const id = `${prefix}-${i}`;
      const choice = document.createElement("label"); choice.className = "avatar-choice";
      const input = document.createElement("input"); input.type = "radio"; input.name = "avatar-choice"; input.value = id; input.setAttribute("aria-label", `${label} ${i}`);
      input.addEventListener("change", () => { selectedAvatar = id; photoData = ""; document.getElementById("avatar-id").value = id; document.getElementById("avatar-error").textContent = ""; document.getElementById("photo-preview").hidden = true; });
      choice.append(input); choice.insertAdjacentHTML("beforeend", svg(kind, i - 1)); holder.append(choice);
    }
  };
  const initAvatar = () => {
    createChoices("icon", document.getElementById("avatar-icons"), "icon", "Ikon");
    createChoices("face", document.getElementById("avatar-faces"), "face", "Illusztrált arc");
    const panels = { icons: document.getElementById("avatar-icons"), faces: document.getElementById("avatar-faces"), upload: document.getElementById("avatar-upload") };
    document.querySelectorAll("[data-avatar-tab]").forEach((tab) => tab.addEventListener("click", () => {
      document.querySelectorAll("[data-avatar-tab]").forEach((t) => t.classList.toggle("is-active", t === tab));
      Object.entries(panels).forEach(([key, panel]) => { panel.hidden = key !== tab.dataset.avatarTab; });
    }));
    document.getElementById("photo-file").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0]; if (!file) return;
      const error = document.getElementById("avatar-error");
      if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) { error.textContent = errorCopy.PHOTO; event.target.value = ""; return; }
      try {
        photoData = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
        selectedAvatar = "photo"; document.getElementById("avatar-id").value = "photo"; error.textContent = "";
        document.querySelectorAll('input[name="avatar-choice"]').forEach((el) => { el.checked = false; });
        const preview = document.getElementById("photo-preview"); preview.src = photoData; preview.hidden = false;
        document.getElementById("photo-name").textContent = file.name;
      } catch (_) { error.textContent = errorCopy.PHOTO; }
    });
  };
  const accountTabNames = ["profile","ads","b2b","shop","rental","tools","results"];
  const packageTabNames = ["b2b","shop","rental"];
  const tabAllowed = (name) => !packageTabNames.includes(name) || packageAccess?.services?.[name] === true;
  const renderPackageAccess = () => {
    packageTabNames.forEach((name) => {
      const allowed = tabAllowed(name);
      const tab = document.getElementById(`tab-${name}`);
      tab.disabled = !allowed;
      tab.setAttribute("aria-disabled", String(!allowed));
      tab.title = allowed ? "" : "A csomaghoz tartozó aktív jogosultság vagy külön főadmin-keret szükséges.";
      document.querySelectorAll(`#panel-${name} a.service-link`).forEach((link) => {
        // Public browsing is not a paid account capability.
        if ((link.getAttribute("href") || link.dataset.accessHref || "").includes("premium-shop/index.php")) return;
        if (!allowed && link.hasAttribute("href")) { link.dataset.accessHref = link.getAttribute("href"); link.removeAttribute("href"); }
        if (allowed && link.dataset.accessHref) link.setAttribute("href", link.dataset.accessHref);
        link.setAttribute("aria-disabled", String(!allowed)); link.tabIndex = allowed ? 0 : -1;
      });
    });
    const names = { minimalista: "Minimalista", profi: "Profi", maximalista: "Maximalista" };
    const note = document.getElementById("account-package-status");
    if (note) note.textContent = packageAccess
      ? names[packageAccess.activePlan]
        ? `Aktív csomag: ${names[packageAccess.activePlan]}. B2B-keret: ${packageAccess.rules.b2b}. Webshop: ${packageAccess.services.shop ? packageAccess.saleLimit + " termék" : "nem aktív"}. Bérbeadás: ${packageAccess.services.rental ? packageAccess.rentalLimit + " hirdetés" : "nem aktív"}.`
        : "Még nincs aktív, jóváhagyott szakembercsomagja. A csomaghoz kötött fülek inaktívak; a saját profil és hirdetései továbbra is elérhetők."
      : "Csomagjogosultságok ellenőrzése. Az ellenőrzésig a csomaghoz kötött fülek inaktívak.";
    const selected = accountTabNames.find((name) => document.getElementById(`tab-${name}`).getAttribute("aria-selected") === "true");
    if (selected && !tabAllowed(selected)) activateAccountTab("profile");
  };
  const loadPackageAccess = async () => {
    const ownerId = account?.id, epoch = ++packageAccessEpoch;
    packageAccess = null; renderPackageAccess();
    if (!ownerId) return;
    try {
      const response = await fetch(new URL("../php/account-entitlements.php", endpoint), { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok || data.accountId !== ownerId) throw Error("ACCESS");
      if (epoch !== packageAccessEpoch || account?.id !== ownerId) return;
      packageAccess = data.access; renderPackageAccess();
    } catch (_) {
      if (epoch !== packageAccessEpoch || account?.id !== ownerId) return;
      document.getElementById("account-package-status").textContent = "A csomagjogosultságok most nem ellenőrizhetők. A védett fülek inaktívak; próbálja újra az oldal frissítésével.";
    }
  };
  const activateAccountTab = (name, persist = true, focus = false) => {
    if (!accountTabNames.includes(name)) name = "profile";
    if (!tabAllowed(name)) name = "profile";
    accountTabNames.forEach((key) => {
      const tab = document.getElementById(`tab-${key}`);
      const panel = document.getElementById(`panel-${key}`);
      const active = key === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    });
    if (persist) persistAccountState(name, activitySelectedKind);
    if (focus) document.getElementById(`tab-${name}`).focus();
  };
  const initAccountTabs = () => {
    const hashState = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const queryTab = new URLSearchParams(window.location.search).get("accountTab");
    const hashTab = hashState.get("account-tab");
    const hashKind = hashState.get("activity-kind");
    if (["master","job","worker"].includes(hashKind)) activitySelectedKind = hashKind;
    const initial = accountTabNames.includes(hashTab) ? hashTab : accountTabNames.includes(queryTab) ? queryTab : "profile";
    accountTabNames.forEach((name) => {
      const tab = document.getElementById(`tab-${name}`);
      tab.addEventListener("click", () => activateAccountTab(name));
      tab.addEventListener("keydown", (event) => {
        const enabledTabs = accountTabNames.filter(tabAllowed);
        const current = enabledTabs.indexOf(name);
        let next = current;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % enabledTabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + enabledTabs.length) % enabledTabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = enabledTabs.length - 1;
        else return;
        event.preventDefault();
        const target = enabledTabs[next];
        activateAccountTab(target, true, true);
      });
    });
    activateAccountTab(initial, false);
  };
  const initProfileEditor = () => {
    const form = document.getElementById("profile-edit-form");
    const country = form.elements.residenceCountry;
    Array.from(document.querySelector("#complete-form [name=residenceCountry]").options).slice(1).forEach((option) => appendOption(country, option.value, option.textContent));
    const makeProfileChoices = (kind, holder, prefix, label) => {
      for (let i = 1; i <= 20; i += 1) {
        const id = `${prefix}-${i}`;
        const choice = document.createElement("label"); choice.className = "avatar-choice";
        const input = document.createElement("input"); input.type = "radio"; input.name = "profile-avatar-choice"; input.value = id; input.setAttribute("aria-label", `${label} ${i}`);
        input.addEventListener("change", () => {
          profileAvatar = id; profilePhotoData = "";
          document.getElementById("profile-avatar-id").value = id;
          document.getElementById("profile-avatar-error").textContent = "";
          document.getElementById("profile-photo-preview").hidden = true;
          document.getElementById("profile-photo-current").hidden = true;
          profileFormDirty = true;
        });
        choice.append(input); choice.insertAdjacentHTML("beforeend", svg(kind, i - 1)); holder.append(choice);
      }
    };
    makeProfileChoices("icon", document.getElementById("profile-avatar-icons"), "icon", "Ikon");
    makeProfileChoices("face", document.getElementById("profile-avatar-faces"), "face", "Illusztrált arc");
    const panels = { icons: document.getElementById("profile-avatar-icons"), faces: document.getElementById("profile-avatar-faces"), upload: document.getElementById("profile-avatar-upload") };
    document.querySelectorAll("[data-profile-avatar-tab]").forEach((tab) => tab.addEventListener("click", () => {
      document.querySelectorAll("[data-profile-avatar-tab]").forEach((item) => item.classList.toggle("is-active", item === tab));
      Object.entries(panels).forEach(([key, panel]) => { panel.hidden = key !== tab.dataset.profileAvatarTab; });
    }));
    document.getElementById("profile-photo-file").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0]; if (!file) return;
      const error = document.getElementById("profile-avatar-error");
      if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) { error.textContent = errorCopy.PHOTO; event.target.value = ""; return; }
      try {
        const photoOwner = account?.id;
        const selectedPhoto = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
        if (!photoOwner || account?.id !== photoOwner) return;
        profilePhotoData = selectedPhoto;
        profileAvatar = "photo"; document.getElementById("profile-avatar-id").value = "photo"; error.textContent = "";
        form.querySelectorAll('input[name="profile-avatar-choice"]').forEach((input) => { input.checked = false; });
        const preview = document.getElementById("profile-photo-preview"); preview.src = profilePhotoData; preview.hidden = false;
        document.getElementById("profile-photo-current").hidden = true;
        document.getElementById("profile-photo-name").textContent = file.name;
        profileFormDirty = true;
      } catch (_) { error.textContent = errorCopy.PHOTO; }
    });
    form.addEventListener("input", () => { profileFormDirty = true; });
    form.addEventListener("change", () => { profileFormDirty = true; });
  };
  const renderProfile = () => {
    const details = document.getElementById("profile-details"); details.replaceChildren();
    const avatarBox = document.getElementById("account-selected-avatar");
    const avatarMatch = /^(icon|face)-([1-9]|1[0-9]|20)$/.exec(profile?.avatarId || "");
    avatarBox.hidden = !avatarMatch;
    avatarBox.innerHTML = avatarMatch ? svg(avatarMatch[1], Number(avatarMatch[2])-1) : "";
    const values = [
      ["E-mail-cím", account && account.email], ["Keresztnév", profile && profile.firstName], ["Vezetéknév", profile && profile.lastName],
      ["Születési dátum", profile && profile.birthDate], ["Lakóhely országa", profile && profile.residenceCountry],
      ["Megye", profile && profile.county], ["Település", profile && profile.city], ["Közterület", profile && profile.street],
      ["Házszám", profile && profile.houseNumber], ["Telefonszám", profile && profile.phone], ["Profilkép", profile && profile.avatarId]
    ];
    values.forEach(([label,value]) => {
      const row = document.createElement("div"); const dt = document.createElement("dt"); const dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value === null || value === undefined || value === "" ? "Nincs megadva" : String(value); row.append(dt,dd); details.append(row);
    });
    document.getElementById("account-email-heading").textContent = account && account.email ? account.email : "Fiókadatok";
    const phone = document.querySelector("#phone-form [name=phone]");
    if (document.activeElement !== phone) phone.value = profile && profile.phone ? profile.phone : "";
    const editor = document.getElementById("profile-edit-form");
    if (profile && editor && !profileFormDirty && !editor.contains(document.activeElement)) {
      ["firstName","lastName","birthDate","residenceCountry","county","city","street","houseNumber","phone"].forEach((key) => {
        if (editor.elements[key]) editor.elements[key].value = profile[key] || "";
      });
      profileAvatar = profile.avatarId || "";
      document.getElementById("profile-avatar-id").value = profileAvatar;
      editor.querySelectorAll('input[name="profile-avatar-choice"]').forEach((input) => { input.checked = input.value === profileAvatar; });
      document.getElementById("profile-photo-current").hidden = !profile.hasPhoto;
      document.getElementById("profile-photo-name").textContent = "A jelenlegi profilkép megtartható.";
      document.getElementById("profile-photo-preview").hidden = true;
      document.getElementById("profile-avatar-error").textContent = "";
    }
  };
  const resultText = (item) => {
    const date = item.completedAt ? new Date(item.completedAt).toLocaleString("hu-HU") : "Dátum nincs megadva";
    return `Szakmester.hu – gyakorlóteszt eredmény\nKategória: ${item.title || item.category || "Nincs megadva"}\nTeszt: ${item.label || "Nincs megadva"}\nEredmény: ${item.score ?? "–"} / ${item.total ?? "–"} (${item.percentage ?? "–"}%)\nTeljesítve: ${date}\n\nAz online gyakorlóteszt nem minősül képesítésnek vagy hivatalos vizsgának.`;
  };
  const renderResults = (results) => {
    const list = document.getElementById("results-list"); list.replaceChildren();
    // Saved private results are independent of optional public visibility.
    const saved = results;
    if (!saved.length) { const empty = document.createElement("p"); empty.className = "empty-results"; empty.textContent = "Még nincs mentett gyakorlóteszt-eredménye."; list.append(empty); return; }
    saved.forEach((item) => {
      const card = document.createElement("article"); card.className = "result-card";
      const info = document.createElement("div"); const title = document.createElement("h3"); title.textContent = item.label || item.category || "Gyakorlóteszt";
      const meta = document.createElement("p"); meta.className = "result-meta"; meta.textContent = `${item.title || item.category || "Kategória nincs megadva"} · ${item.completedAt ? new Date(item.completedAt).toLocaleString("hu-HU") : "Dátum nincs megadva"}`;
      info.append(title,meta);
      const score = document.createElement("strong"); score.className = "result-score"; score.textContent = `${item.score ?? "–"} / ${item.total ?? "–"}${item.percentage != null ? ` · ${item.percentage}%` : ""}`;
      const actions = document.createElement("div"); actions.className = "result-actions";
      const download = document.createElement("button"); download.type = "button"; download.textContent = "Eredmény letöltése"; download.addEventListener("click", () => {
        const blob = new Blob([resultText(item)], { type: "text/plain;charset=utf-8" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `gyakorlo-eredmeny-${item.attemptId || "sajat"}.txt`; link.click(); URL.revokeObjectURL(link.href);
      });
      const share = document.createElement("button"); share.type = "button"; share.textContent = "Megosztás"; share.addEventListener("click", async () => {
        if (!navigator.share) { showMessage("Az eszközön nem érhető el a megosztás. Az eredményt letöltheti szövegfájlként.", "info"); return; }
        try { await navigator.share({ title: "Gyakorlóteszt eredmény", text: resultText(item) }); } catch (error) { if (error.name !== "AbortError") showMessage("A megosztás nem sikerült.", "error"); }
      });
      actions.append(download,share); card.append(info,score,actions); list.append(card);
    });
  };
  const loadResults = async () => {
    const ownerId = account?.id;
    const data = await jsonRequest("results");
    if (!ownerId || account?.id !== ownerId || accountPanel.hidden) return;
    renderResults(Array.isArray(data.results) ? data.results : []);
  };
  const activityKinds = {
    master: { title: "Szakember / Cég", fullTitle: "Szakember / Cég regisztráció", href: "/mester-adatlap-feladas.php", action: "Szakember / Cég hirdetése" },
    job: { title: "Munkák / feladatok", fullTitle: "Megbízás / Feladat hirdetése", href: "/munka-feladas.php", action: "Új feladat feladása" },
    worker: { title: "Álláskereső", fullTitle: "Álláskeresői profil / Hirdetés", href: "/munkakereso-jelentkezes.php", action: "Álláskeresői hirdetés feladása" }
  };
  const activityKindOrder = ["master", "job", "worker"];
  const persistAccountState = (outer = "ads", kind = activitySelectedKind) => {
    const safeOuter = accountTabNames.includes(outer) ? outer : "profile";
    const safeKind = activityKindOrder.includes(kind) ? kind : "master";
    window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}#account-tab=${safeOuter}&activity-kind=${safeKind}`);
  };
  const activateActivityKind = (kind, persist = true, focus = false) => {
    if (!activityKindOrder.includes(kind)) kind = "master";
    activitySelectedKind = kind;
    activityKindOrder.forEach((key) => {
      const tab = document.getElementById(`activity-tab-${key}`);
      const panel = document.getElementById(`activity-panel-${key}`);
      if (!tab || !panel) return;
      const active = key === kind;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
    });
    if (persist) persistAccountState("ads", kind);
    if (focus) document.getElementById(`activity-tab-${kind}`)?.focus();
  };
  const initActivityTabs = () => {
    const tablist = document.getElementById("activity-kind-tabs");
    const panels = document.getElementById("activity-kind-panels");
    activityKindOrder.forEach((kind) => {
      const config = activityKinds[kind];
      const tab = document.createElement("button");
      tab.type = "button"; tab.id = `activity-tab-${kind}`; tab.className = `activity-kind-tab activity-kind-${kind}`;
      tab.dataset.kind = kind; tab.setAttribute("role", "tab"); tab.setAttribute("aria-controls", `activity-panel-${kind}`);
      const label = document.createElement("span"); label.textContent = config.title;
      const count = document.createElement("span"); count.id = `activity-count-${kind}`; count.className = "activity-kind-count"; count.textContent = "0"; count.setAttribute("aria-label", "Hirdetések száma");
      tab.append(label, count);
      tab.addEventListener("click", () => activateActivityKind(kind));
      tab.addEventListener("keydown", (event) => {
        const current = activityKindOrder.indexOf(kind);
        let next = current;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % activityKindOrder.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + activityKindOrder.length) % activityKindOrder.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = activityKindOrder.length - 1;
        else return;
        event.preventDefault();
        activateActivityKind(activityKindOrder[next], true, true);
      });
      tablist.append(tab);
      const panel = document.createElement("section");
      panel.id = `activity-panel-${kind}`; panel.className = `activity-kind-panel activity-${kind}`;
      panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", tab.id); panel.tabIndex = 0;
      const loading = document.createElement("p"); loading.className = "activity-pending"; loading.textContent = "A hirdetési adatok betöltése folyamatban.";
      panel.append(loading); panels.append(panel);
    });
    activateActivityKind(activitySelectedKind, false);
  };
  const renderActivityGroups = (groups) => {
    const labels = { pending: "Jóváhagyásra vár", approved: "Jóváhagyott", rejected: "Elutasított", draft: "Piszkozat", suspended: "Szüneteltetett", excluded: "Kizárt", deleted: "Törölt" };
    activityKindOrder.forEach((kind) => {
      const group = groups.find((row) => row && row.kind === kind);
      const config = activityKinds[kind];
      const panel = document.getElementById(`activity-panel-${kind}`);
      const items = Array.isArray(group?.items) ? group.items : [];
      const countValue = Number(group?.count);
      const count = Number.isFinite(countValue) && group?.count !== null && group?.count !== undefined ? countValue : items.length;
      document.getElementById(`activity-count-${kind}`).textContent = String(count);
      document.getElementById(`activity-tab-${kind}`).setAttribute("aria-label", `${config.title}, ${count} hirdetés`);
      panel.replaceChildren();
      if (!group) {
        const unavailable = document.createElement("p"); unavailable.className = "activity-group-error"; unavailable.textContent = "A kategória adatai nem érhetők el. Próbálja meg frissíteni."; panel.append(unavailable);
      } else {
        if (group.error) {
          const error = document.createElement("p"); error.className = "activity-group-error"; error.textContent = String(group.error); panel.append(error);
        }
        const summary = document.createElement("p"); summary.className = "activity-kind-summary";
        summary.textContent = `${count} hirdetés · ${Number(group.publishedCount) || 0} nyilvános · ${Number(group.placementCount) || 0} megjelenési hely`;
        panel.append(summary);
        items.forEach((item) => {
          const entry = document.createElement("article"); entry.className = "activity-entry";
          const title = document.createElement("strong"); title.textContent = item.title || "Cím nélküli hirdetés"; entry.append(title);
          const status = document.createElement("p"); status.textContent = labels[item.status] || "Ellenőrzés alatt"; entry.append(status);
          if (typeof item.editUrl === "string" && item.editUrl.startsWith("/hirdetes-szerkesztes.php?")) {
            const edit = document.createElement("a"); edit.href = item.editUrl; edit.textContent = "Szerkesztés / javítás"; entry.append(edit);
          }
          for (const place of Array.isArray(item.placements) ? item.placements : []) {
            if (typeof place.url !== "string" || !place.url.startsWith("/") || place.url.startsWith("//")) continue;
            const link = document.createElement("a"); link.href = place.url; link.textContent = "Megtekintés: " + (place.label || "Hirdetés"); entry.append(link);
          }
          panel.append(entry);
        });
        if (!items.length && !group.error) {
          const empty = document.createElement("p"); empty.className = "activity-empty"; empty.textContent = "Ebben a hirdetéstípusban még nincs saját hirdetése."; panel.append(empty);
        }
      }
      const create = document.createElement("a"); create.href = config.href; create.className = "activity-create"; create.textContent = config.action; panel.append(create);
    });
    activityLoaded = true;
    activateActivityKind(activitySelectedKind, false);
  };
  const loadActivity = async () => {
    const status = document.getElementById("activity-load-status");
    const refresh = document.getElementById("refresh-account-activity");
    const ownerId = account?.id;
    status.textContent = "Saját hirdetéseinek betöltése…"; refresh.disabled = true;
    try {
      const response = await fetch(new URL("../php/account-activity.php", endpoint), { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok || data.account?.id !== ownerId || !Array.isArray(data.groups)) throw Error("ACTIVITY");
      if (account?.id !== ownerId || accountPanel.hidden) return;
      renderActivityGroups(data.groups);
      status.textContent = activityLoaded ? "A hirdetési adatok frissültek." : "";
    } catch (_) {
      if (account?.id === ownerId) status.textContent = "A hirdetések most nem tölthetők be. A megjelenített adatok változatlanok; Frissítés gombbal újrapróbálhatja.";
    } finally { refresh.disabled = false; }
  };
  document.getElementById("refresh-account-activity").addEventListener("click", loadActivity);
  window.addEventListener("pageshow", () => { if (account && !accountPanel.hidden) { loadActivity(); loadPackageAccess(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && account && !accountPanel.hidden) loadPackageAccess(); });
  const showAccount = async (success = false) => {
    const ownerId = account?.id;
    showView(accountPanel); renderProfile();
    await loadActivity();
    if (!ownerId || account?.id !== ownerId || accountPanel.hidden) return;
    const photoBox = document.getElementById("account-photo");
    photoBox.hidden = !(profile && profile.hasPhoto);
    if (profile && profile.hasPhoto) {
      try {
        const photoUrl = new URL(endpoint.href); photoUrl.searchParams.set("action", "photo");
        const photoResponse = await fetch(photoUrl.href, { credentials: "same-origin", cache: "no-store" });
        if (account?.id !== ownerId || accountPanel.hidden) return;
        if (photoResponse.ok && photoResponse.headers.get("content-type")?.startsWith("image/")) {
          if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
          photoObjectUrl = URL.createObjectURL(await photoResponse.blob());
            document.getElementById("account-photo-image").src = photoObjectUrl;
            const currentHolder = document.getElementById("profile-photo-current");
            currentHolder.replaceChildren();
            const currentImage = document.createElement("img");
            currentImage.className = "profile-avatar-current";
            currentImage.alt = "Jelenlegi privát profilkép";
            currentImage.src = photoObjectUrl;
            currentHolder.append(currentImage);
            if (!profileFormDirty && profile.avatarId === "photo") currentHolder.hidden = false;
        } else photoBox.hidden = true;
      } catch (_) { photoBox.hidden = true; }
    }
    if (success) showMessage("Sikeres regisztráció. Fiókja elkészült, a mentett adatok ezen az oldalon tekinthetők meg.", "success");
    try { await loadResults(); } catch (error) { const list = document.getElementById("results-list"); list.innerHTML = ""; const retry = document.createElement("button"); retry.type = "button"; retry.className = "button button-secondary"; retry.textContent = "Eredmények újrapróbálása"; retry.addEventListener("click", () => loadResults().catch(() => showMessage(errorCopy.STORAGE, "error"))); list.append(retry); }
  };
  const clearPrivateAccountUi = () => {
    packageAccess = null; ++packageAccessEpoch; renderPackageAccess();
    profileFormDirty = false; profilePhotoData = ""; profileAvatar = "";
    document.getElementById("profile-edit-form").reset();
    document.getElementById("profile-photo-preview").removeAttribute("src");
    document.getElementById("profile-photo-preview").hidden = true;
    document.getElementById("profile-photo-current").replaceChildren();
    document.getElementById("profile-photo-current").hidden = true;
    document.getElementById("account-photo-image").removeAttribute("src");
    document.getElementById("account-photo").hidden = true;
    document.getElementById("account-selected-avatar").replaceChildren();
    document.getElementById("profile-details").replaceChildren();
    document.getElementById("results-list").replaceChildren();
    activityLoaded = false;
    activityKindOrder.forEach((kind) => {
      document.getElementById(`activity-panel-${kind}`)?.replaceChildren();
      const count = document.getElementById(`activity-count-${kind}`);
      if (count) count.textContent = "0";
    });
    if (photoObjectUrl) { URL.revokeObjectURL(photoObjectUrl); photoObjectUrl = ""; }
  };
  const loadStatus = async () => {
    const data = await jsonRequest("status");
    csrfToken = data.csrfToken || csrfToken;
    registrationEnabled = data.registrationEnabled !== false;
    const nextAccount = data.account || null;
    if (nextAccount?.role === "megrendelo" && !demo && !Object.values(privateTokens).some(Boolean)) {
      window.location.replace(new URL("registration.php?country=hu&role=megrendelo", window.location.href));
      return;
    }
    if (account?.id !== nextAccount?.id) clearPrivateAccountUi();
    account = nextAccount; profile = data.profile || null;
    packageAccess = null; ++packageAccessEpoch; renderPackageAccess();
    if (account) void loadPackageAccess();
    if (demo) { showView(completePanel); document.getElementById("demo-warning").hidden = false; document.querySelector("#complete-form button[type=submit]").disabled = true; document.querySelectorAll("#complete-form input,#complete-form select").forEach((el) => { el.disabled = true; }); return; }
    if (account) { await showAccount(false); return; }
    if (privateTokens.email_start) { showView(completePanel); return; }
    showView(new URLSearchParams(location.search).get("mode")==="login" ? loginPanel : startPanel);
    const submit = document.querySelector("#start-form button[type=submit]");
    submit.disabled = !registrationEnabled;
    if (!registrationEnabled) showMessage("Az új regisztráció indítása jelenleg szünetel. Kérjük, látogasson vissza később.", "info");
  };
  const initToken = () => {
    const active = privateTokens.password_confirm ? "password_confirm" : privateTokens.password_reset ? "password_reset" : privateTokens.email_change ? "email_change" : "";
    if (active) {
      showView(tokenPanel);
      if (active === "password_confirm") {
        document.getElementById("token-title").textContent = "Jelszó-visszaállítás megerősítése";
        document.getElementById("token-form").hidden = true;
        document.getElementById("reset-confirm-copy").hidden = false;
        document.getElementById("reset-confirm-copy").textContent = role === "master"
          ? "Szakember-fiókoknál a jelszó-visszaállítást először megerősítjük. A megerősítés után elküldött jelszócsere-hivatkozás 35 perc elteltével használható."
          : "Erősítse meg a jelszó-visszaállítási kérelmet.";
        document.getElementById("reset-confirm-button").hidden = false;
        return active;
      }
      const emailChange = active === "email_change";
      document.getElementById("token-title").textContent = emailChange ? "E-mail-cím megerősítése" : "Új jelszó beállítása";
      const fields = document.querySelectorAll("#token-form input");
      if (emailChange) {
        document.getElementById("token-form").hidden = true;
        document.getElementById("reset-confirm-copy").hidden = false;
        document.getElementById("reset-confirm-copy").textContent = "A hivatkozásra kattintva megerősítheti az új e-mail-címét.";
        const confirmButton = document.getElementById("reset-confirm-button");
        confirmButton.hidden = false;
        confirmButton.textContent = "E-mail-cím megerősítése";
      }
      return active;
    }
    return "";
  };
  document.getElementById("show-login").addEventListener("click", (event) => {
    event.preventDefault();
    clearMessage();
    const err = document.getElementById("start-form-error"); if (err) err.textContent = "";
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("country", "hu");
    nextUrl.searchParams.set("role", role);
    nextUrl.searchParams.set("mode", "login");
    window.history.replaceState({}, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
    showView(loginPanel);
  });
  document.getElementById("show-start").addEventListener("click", (event) => {
    event.preventDefault();
    clearMessage();
    const err = document.getElementById("login-form-error"); if (err) err.textContent = "";
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("country", "hu");
    nextUrl.searchParams.set("role", role);
    nextUrl.searchParams.delete("mode");
    window.history.replaceState({}, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
    showView(startPanel);
  });
  const showResetLink = document.getElementById("show-reset");
  const guestResetPanel = document.getElementById("guest-reset-panel");
  if (showResetLink && guestResetPanel) {
    showResetLink.addEventListener("click", (event) => {
      event.preventDefault();
      clearMessage();
      const willOpen = guestResetPanel.hidden;
      guestResetPanel.hidden = !willOpen;
      showResetLink.setAttribute("aria-expanded", willOpen ? "true" : "false");
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("country", "hu");
      nextUrl.searchParams.set("role", role);
      nextUrl.searchParams.set("mode", willOpen ? "reset" : "login");
      window.history.replaceState({}, "", nextUrl.pathname + nextUrl.search + nextUrl.hash);
      showView(loginPanel);
    });
  }
  submitAction(document.getElementById("start-form"), "start", (form) => ({ email: form.elements.email.value.trim(), consent: form.elements.consent.checked }), async () => {
    await loadStatus();
    showMessage("Ha a megadott cím fogadhat regisztrációs levelet, hamarosan megérkezik. Kérjük, ellenőrizze a beérkező leveleket és a levélszemét mappát.", "success");
    document.getElementById("start-form").reset();
  });
  submitAction(document.getElementById("login-form"), "login", (form) => ({ identifier: form.elements.identifier.value.trim(), password: form.elements.password.value }), async () => { await loadStatus(); });
  document.getElementById("complete-form").addEventListener("submit", async (event) => {
    event.preventDefault(); const form = event.currentTarget;
    if (demo || busy || !form.reportValidity()) return;
    const error = document.getElementById("avatar-error");
    if (!selectedAvatar) { error.textContent = "Válasszon egy ikont, illusztrált arcot vagy saját profilképet."; return; }
    const password = form.elements.password.value;
    if (password.length < 12) { form.elements.password.setCustomValidity("A jelszó legalább 12 karakter legyen."); form.reportValidity(); form.elements.password.setCustomValidity(""); return; }
    if (password !== form.elements.confirm.value) { showMessage("A két jelszó nem egyezik.", "error"); return; }
    const birthDate = `${form.elements.birthYear.value}-${form.elements.birthMonth.value}-${form.elements.birthDay.value}`;
    const payload = { token: privateTokens.email_start, password, firstName: form.elements.firstName.value.trim(), lastName: form.elements.lastName.value.trim(), birthDate, residenceCountry: form.elements.residenceCountry.value, county: form.elements.county.value.trim(), city: form.elements.city.value.trim(), street: form.elements.street.value.trim(), houseNumber: form.elements.houseNumber.value.trim(), phone: form.elements.phone.value.trim(), avatarId: selectedAvatar };
    if (selectedAvatar === "photo") payload.photoData = photoData;
    clearMessage(); setBusy(true);
    try { await jsonRequest("complete", payload); privateTokens.email_start = ""; await loadStatus(); if (account) { await showAccount(true); } }
    catch (failure) { showMessage(errorCopy[failure.message] || errorCopy.STORAGE, "error"); }
    finally { setBusy(false); }
  });
  submitAction(document.getElementById("phone-form"), "profile", (form) => ({ phone: form.elements.phone.value.trim() }), async () => { await loadStatus(); showMessage("A telefonszám mentése sikerült.", "success"); });
  submitAction(document.getElementById("profile-edit-form"), "profile-save", (form) => {
    const payload = {
      firstName: form.elements.firstName.value.trim(),
      lastName: form.elements.lastName.value.trim(),
      birthDate: form.elements.birthDate.value,
      residenceCountry: form.elements.residenceCountry.value,
      county: form.elements.county.value.trim(),
      city: form.elements.city.value.trim(),
      street: form.elements.street.value.trim(),
      houseNumber: form.elements.houseNumber.value.trim(),
      phone: form.elements.phone.value.trim(),
      avatarId: profileAvatar || profile?.avatarId || ""
    };
    if (payload.avatarId === "photo" && profilePhotoData) payload.photoData = profilePhotoData;
    return payload;
  }, async () => {
    profileFormDirty = false;
    profilePhotoData = "";
    document.getElementById("profile-edit-form").reset();
    await loadStatus();
    showMessage("A profiladatok mentése sikerült.", "success");
  });
  document.getElementById("password-change-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy || !form.reportValidity()) return;
    if (form.elements.password.value.length < 12) { showMessage("Az új jelszó legalább 12 karakter legyen.", "error"); return; }
    if (form.elements.password.value !== form.elements.confirm.value) { showMessage("A két új jelszó nem egyezik.", "error"); return; }
    clearMessage(); setBusy(true);
    try {
      await jsonRequest("password-change", { currentPassword: form.elements.currentPassword.value, password: form.elements.password.value });
      form.reset();
      showMessage("A jelszó módosítása sikerült. Ez a munkamenet aktív maradt; a többi munkamenet kijelentkezett.", "success");
    } catch (error) { showMessage(errorCopy[error.message] || errorCopy.STORAGE, "error"); }
    finally { setBusy(false); }
  });
  submitAction(document.getElementById("reset-request-form"), "reset-request", () => ({ email: account && account.email }), async () => { await loadStatus(); showMessage(account && account.role === "master" ? "Ha a fiókhoz tartozó cím fogadhat levelet, elküldtük a jelszó-visszaállítás megerősítő hivatkozását. A visszaállító link a megerősítés után 35 perccel válik elérhetővé." : "Ha a fiókhoz tartozó cím fogadhat levelet, elküldtük a jelszó-visszaállító hivatkozást.", "success"); });
  submitAction(document.getElementById("email-change-form"), "email-change", (form) => ({ email: form.elements.email.value.trim(), password: form.elements.password.value }), async () => { await loadStatus(); document.getElementById("email-change-form").reset(); showMessage("Ha az új cím használható, elküldtük a megerősítő levelet. A címváltás csak a levélben található hivatkozással fejeződik be.", "success"); });
  document.getElementById("logout-button").addEventListener("click", async () => {
    if (busy) return; setBusy(true);
    try { await jsonRequest("logout", {}); clearPrivateAccountUi(); account = null; profile = null; showView(startPanel); showMessage("Sikeresen kilépett.", "success"); }
    catch (error) { showMessage(errorCopy[error.message] || errorCopy.STORAGE, "error"); }
    finally { setBusy(false); }
  });
  document.getElementById("token-form").addEventListener("submit", async (event) => {
    event.preventDefault(); const form = event.currentTarget;
    if (busy || !form.reportValidity()) return;
    const active = privateTokens.password_reset ? "password_reset" : "email_change";
    if (active === "email_change") {
      setBusy(true);
      try { await jsonRequest("email-confirm", { token: privateTokens.email_change }); privateTokens.email_change = ""; await loadStatus(); showMessage("Az e-mail-cím megerősítése sikerült. Lépjen be az új címével.", "success"); showView(loginPanel); }
      catch (error) { showMessage(errorCopy[error.message] || errorCopy.STORAGE, "error"); }
      finally { setBusy(false); }
      return;
    }
    if (form.elements.password.value !== form.elements.confirm.value) { showMessage("A két jelszó nem egyezik.", "error"); return; }
    setBusy(true);
    try { await jsonRequest("reset", { token: privateTokens.password_reset, password: form.elements.password.value }); privateTokens.password_reset = ""; await loadStatus(); showMessage("A jelszó módosítása sikerült. Most már beléphet.", "success"); showView(loginPanel); }
    catch (error) { showMessage(error.message === "TOO_EARLY" && error.details && error.details.notBefore ? `A jelszó-visszaállító hivatkozás még nem érvényes. Próbálja újra ekkor: ${new Date(error.details.notBefore).toLocaleString("hu-HU")}.` : errorCopy[error.message] || errorCopy.STORAGE, "error"); }
    finally { setBusy(false); }
  });
  document.getElementById("reset-confirm-button").addEventListener("click", async () => {
    if (busy) return; setBusy(true); clearMessage();
    try {
      if (privateTokens.email_change) {
        await jsonRequest("email-confirm", { token: privateTokens.email_change });
        privateTokens.email_change = "";
        await loadStatus();
        showMessage("Az e-mail-cím megerősítése sikerült. Lépjen be az új címével.", "success");
        showView(loginPanel);
        return;
      }
      const result = await jsonRequest("reset-confirm", { token: privateTokens.password_confirm });
      privateTokens.password_confirm = "";
      await loadStatus();
      const notBefore = result.notBefore ? new Date(result.notBefore).toLocaleString("hu-HU") : "";
      showMessage(result.message || (notBefore ? `A megerősítés sikerült. A jelszócsere hivatkozás ekkortól használható: ${notBefore}.` : "A megerősítés sikerült. A további teendőkről e-mailben értesítjük."), "success");
      showView(tokenPanel);
      document.getElementById("reset-confirm-button").hidden = true;
    } catch (error) { showMessage(errorCopy[error.message] || errorCopy.STORAGE, "error"); }
    finally { setBusy(false); }
  });
  submitAction(document.getElementById("guest-reset-form"), "reset-request", (form) => ({email:form.elements.email.value.trim()}), async () => {
    showMessage("Ha a megadott címhez tartozik fiók, elküldtük a jelszó megújításához szükséges levelet.", "success");
  });
  initDateAndCountries(); initAvatar(); initAccountTabs(); initActivityTabs(); initProfileEditor();
  const tokenAction = initToken();
  loadStatus().then(() => {
    if (tokenAction) { showView(tokenPanel); return; }
    if (new URLSearchParams(window.location.search).get("mode") === "reset") {
      showView(loginPanel);
      if (guestResetPanel) guestResetPanel.hidden = false;
      if (showResetLink) showResetLink.setAttribute("aria-expanded", "true");
    }
  }).catch((error) => {
    showMessage(errorCopy[error.message] || errorCopy.STORAGE, "error");
    showView(startPanel);
  });
})();
