(() => {
  "use strict";

  const app = document.getElementById("account-app");
  if (!app) return;

  const role = app.dataset.role;
  if (role !== "master" && role !== "megrendelo") return;
  const tabs = document.getElementById("account-tabs");
  const forms = {
    register: document.getElementById("account-register"),
    login: document.getElementById("account-login"),
    "reset-request": document.getElementById("account-reset-request"),
    reset: document.getElementById("account-reset"),
    verify: document.getElementById("account-verify"),
  };
  const messageNode = document.getElementById("account-message");
  const errorNode = document.getElementById("account-error");
  const session = document.getElementById("account-session");
  const sessionStatus = document.getElementById("account-session-status");
  let csrf = "";
  let verifyToken = "";
  let resetToken = "";
  let busy = false;

  function showMessage(text) {
    messageNode.textContent = text;
    messageNode.hidden = !text;
    errorNode.textContent = "";
    errorNode.hidden = true;
  }

  function showError(text) {
    errorNode.textContent = text;
    errorNode.hidden = !text;
    messageNode.textContent = "";
    messageNode.hidden = true;
  }

  function modeSet(mode) {
    for (const [name, form] of Object.entries(forms)) form.hidden = name !== mode;
    tabs.hidden = false;
    tabs.querySelectorAll("[data-mode]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    });
  }

  function setBusy(form, value) {
    busy = value;
    form.querySelectorAll('button[type="submit"]').forEach((button) => { button.disabled = value; });
  }

  async function readJson(response) {
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "A kérést nem sikerült feldolgozni. Próbáld újra később.");
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("A szerver érvénytelen választ adott.");
    return result;
  }

  async function statusRequest() {
    const response = await fetch(`/php/worker-account.php?action=status&role=${encodeURIComponent(role)}`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const result = await readJson(response);
    csrf = typeof result.csrfToken === "string" ? result.csrfToken : "";
    const account = result.account && typeof result.account === "object" ? result.account : null;
    if (result.authenticated === true && account && account.verified === true && typeof account.email === "string") {
      forms.register.hidden = true;
      forms.login.hidden = true;
      forms["reset-request"].hidden = true;
      forms.reset.hidden = true;
      forms.verify.hidden = true;
      tabs.hidden = true;
      session.hidden = false;
      sessionStatus.textContent = `Az e-mail-cím megerősített, a fiók ellenőrzött. Fiók: ${account.email}`;
      return true;
    }
    return false;
  }

  async function accountRequest(action, payload = {}) {
    if (!csrf) throw new Error("A biztonsági token nem érhető el. Frissítsd az oldalt, majd próbáld újra.");
    const response = await fetch(`/php/worker-account.php?action=${encodeURIComponent(action)}&role=${encodeURIComponent(role)}`, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf, Accept: "application/json" },
      body: JSON.stringify({ ...payload, csrfToken: csrf }),
    });
    const result = await readJson(response);
    if (typeof result.csrfToken === "string") csrf = result.csrfToken;
    return result;
  }

  function normalized(data, name) {
    return String(data.get(name) || "").trim();
  }

  async function onSubmit(event, mode) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    showMessage("");
    showError("");
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const password = String(data.get("password") || "");
    if ((mode === "register" || mode === "reset") &&
      password !== String(data.get("passwordConfirm") || "")) {
      showError("A két jelszó nem egyezik.");
      form.elements.passwordConfirm.focus();
      return;
    }
    setBusy(form, true);
    try {
      if (mode === "register") {
        await accountRequest("register", {
          firstName: normalized(data, "firstName"),
          lastName: normalized(data, "lastName"),
          email: normalized(data, "email").toLowerCase(),
          password,
          ...(normalized(data, "phone") ? { phone: normalized(data, "phone") } : {}),
          ...(normalized(data, "county") ? { county: normalized(data, "county") } : {}),
          ...(normalized(data, "city") ? { city: normalized(data, "city") } : {}),
        });
        form.reset();
        modeSet("verify");
        showMessage("Ha létrehozható a fiók, megerősítő e-mail érkezik. Ha nem kapsz levelet, újra próbálhatod ugyanazzal a jelszóval, beléphetsz meglévő fiókodba, vagy kérhetsz jelszó-visszaállítást.");
      } else if (mode === "login") {
        await accountRequest("login", { email: normalized(data, "email").toLowerCase(), password });
        if (await statusRequest()) {
          showMessage("Beléptél az ellenőrzött fiókba.");
        } else {
          modeSet("verify");
          showMessage("A fiók e-mail-címe még nincs megerősítve. Nyisd meg a megerősítő e-mailt.");
        }
      } else if (mode === "reset-request") {
        await accountRequest("reset-request", { email: normalized(data, "email").toLowerCase() });
        form.reset();
        showMessage("Ha ehhez az e-mail-címhez tartozik fiók, elküldtük a jelszó-visszaállítás lépéseit.");
      } else if (mode === "reset") {
        await accountRequest("reset", { token: resetToken || normalized(data, "token"), newPassword: password });
        resetToken = "";
        form.reset();
        modeSet("login");
        showMessage("A jelszót megváltoztattuk. Jelentkezz be az új jelszóval.");
      } else {
        await accountRequest("verify", { token: verifyToken || normalized(data, "token") });
        verifyToken = "";
        const verified = await statusRequest();
        modeSet("login");
        showMessage(verified
          ? "Az e-mail-cím megerősítése sikeres. A fiók ellenőrzött, be vagy jelentkezve."
          : "A megerősítési kérést feldolgoztuk. Jelentkezz be, majd ellenőrizd, hogy a fiók e-mail-címe megerősítettként jelenik-e meg.");
      }
    } catch (error) {
      showError(error instanceof Error ? error.message : "Nem sikerült feldolgozni a kérést.");
    } finally {
      setBusy(form, false);
    }
  }

  tabs.addEventListener("click", (event) => {
    const button = event.target.closest("[data-mode]");
    if (!button) return;
    session.hidden = true;
    modeSet(button.dataset.mode);
    showMessage("");
    showError("");
  });
  for (const [mode, form] of Object.entries(forms)) {
    form.addEventListener("submit", (event) => { void onSubmit(event, mode); });
  }
  document.getElementById("account-logout").addEventListener("click", async () => {
    try {
      await accountRequest("logout");
      await statusRequest();
      session.hidden = true;
      modeSet("login");
      showMessage("Kiléptél a fiókból.");
    } catch (error) {
      showError(error instanceof Error ? error.message : "Nem sikerült kilépni.");
    }
  });

  const query = new URLSearchParams(window.location.search);
  verifyToken = query.get("worker_verify") || "";
  resetToken = query.get("worker_reset") || "";
  if (verifyToken || resetToken) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("worker_verify");
    cleanUrl.searchParams.delete("worker_reset");
    window.history.replaceState(null, "", cleanUrl);
  }

  statusRequest().then((authenticated) => {
    if (verifyToken) {
      forms.verify.elements.token.value = verifyToken;
      modeSet("verify");
      showMessage("Erősítsd meg az e-mail-címedet a megerősítő hivatkozással.");
      session.hidden = true;
    } else if (resetToken) {
      forms.reset.elements.token.value = resetToken;
      modeSet("reset");
      showMessage("Add meg az új jelszavadat.");
      session.hidden = true;
    } else if (authenticated) {
      return;
    }
  }).catch((error) => {
    showError(error instanceof Error ? error.message : "A fiók állapotát nem sikerült betölteni.");
  });
})();