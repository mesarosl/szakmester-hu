(function () {
  "use strict";

  var app = document.getElementById("sos-app");
  if (!app) return;
  var endpoint = app.dataset.endpoint;
  var csrf = "";
  var context = null;
  var alertsById = new Map();
  var knownAlertIds = null;
  var pollingTimer = null;
  var inboxBusy = false;
  var standbyBusy = false;
  var dispatchBusy = false;
  var shareBusy = false;
  var $ = function (selector) { return app.querySelector(selector); };
  var form = $("#sos-request-form");
  var dispatchButton = $("#sos-dispatch");
  var errorBox = $("#sos-form-error");
  var resultBox = $("#sos-dispatch-result");

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function showError(target, message) {
    target.textContent = message;
    target.hidden = false;
  }

  function hideError(target) {
    target.hidden = true;
    target.textContent = "";
  }

  function formValues() {
    var data = new FormData(form);
    return {
      category: String(data.get("category") || "").trim(),
      province: String(data.get("province") || "").trim(),
      city: String(data.get("city") || "").trim(),
      description: String(data.get("description") || "").trim(),
      contactName: String(data.get("contactName") || "").trim(),
      contactPhone: String(data.get("contactPhone") || "").trim(),
      lat: String(data.get("lat") || "").trim(),
      lng: String(data.get("lng") || "").trim(),
      consent: Boolean(data.get("consent"))
    };
  }

  function categoryName(key) {
    var option = $("#sos-category").querySelector('option[value="' + CSS.escape(String(key)) + '"]');
    return option ? option.textContent.trim() : String(key || "");
  }

  function setMasterStatus(message, state) {
    var node = $("#sos-master-status");
    node.textContent = message;
    node.classList.toggle("is-connected", state === "connected");
    node.classList.toggle("is-error", state === "error");
    var dot = document.createElement("i");
    node.prepend(dot);
  }

  function endpointFor(action) {
    var url = new URL(endpoint, window.location.href);
    url.searchParams.set("action", action);
    return url.toString();
  }

  async function request(action, options) {
    options = options || {};
    var headers = { "Accept": "application/json" };
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      headers["X-CSRF-Token"] = csrf;
    }
    var response;
    try {
      response = await fetch(endpointFor(action), {
        method: options.method || "GET",
        credentials: "include",
        headers: headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body)
      });
    } catch (error) {
      throw new Error("Nem sikerült kapcsolódni. Ellenőrizd a kapcsolatot, majd próbáld újra.");
    }
    var payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("A szerver válasza nem olvasható. Kérjük, próbáld meg később.");
    }
    if (!response.ok || !payload || payload.ok !== true) {
      if (options.refreshCsrf !== false && response.status === 403) {
        try { await loadContext(true); } catch (ignore) {}
      }
      throw new Error(payload && payload.error ? payload.error : "A kérés nem sikerült. Próbáld újra.");
    }
    if (payload.csrf) csrf = payload.csrf;
    return payload;
  }

  function setDispatchBusy(busy) {
    dispatchBusy = busy;
    dispatchButton.disabled = busy;
    dispatchButton.querySelector(".sos-button-label").textContent = busy ? "Bejelentés küldése…" : "Bejelentés küldése mestereknek";
  }

  form.addEventListener("input", function (event) {
    if (event.target.id === "sos-description") {
      $("#sos-description-count").textContent = event.target.value.length + " / 1800";
    }
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (dispatchBusy) return;
    hideError(errorBox);
    resultBox.hidden = true;
    var values = formValues();
    if (!form.reportValidity()) return;
    if (!values.lat || !values.lng) {
      showError(errorBox, "A belső, távolság alapján történő bejelentéshez pontos szélességi és hosszúsági koordináta szükséges. Kérj helyzetet a gombbal, vagy add meg kézzel. A közvetlen megosztáshoz nem kell koordináta.");
      $("#sos-lat").focus();
      return;
    }
    setDispatchBusy(true);
    try {
      var response = await request("dispatch", { method: "POST", body: values });
      resultBox.classList.toggle("is-empty", Number(response.recipientCount) === 0);
      resultBox.innerHTML = Number(response.recipientCount) === 0
        ? "<b>Bejelentés rögzítve · 0 egyező mester</b>Jelenleg nincs egyező, aktív készenléti mester a rendszerben. A bejelentés nem garantál választ vagy kiszállást."
        : "<b>Bejelentés rögzítve · " + escapeHtml(response.recipientCount) + " mester értesítve</b>A jelzés belső inbox értesítéseket hozott létre. Telefonhívás, SMS vagy e-mail nem történt.";
      resultBox.hidden = false;
      if (response.expiresAt) {
        var expiry = document.createElement("span");
        expiry.textContent = " Lejárat: " + new Date(response.expiresAt * 1000).toLocaleString("hu-HU");
        resultBox.appendChild(expiry);
      }
    } catch (error) {
      showError(errorBox, error.message);
    } finally {
      setDispatchBusy(false);
    }
  });

  $("#sos-locate").addEventListener("click", function () {
    var status = $("#sos-location-status");
    if (!navigator.geolocation) {
      status.textContent = "Ez a böngésző nem támogatja a helyzetmeghatározást. Add meg kézzel a koordinátákat.";
      return;
    }
    status.textContent = "Helyzet lekérése folyamatban…";
    navigator.geolocation.getCurrentPosition(function (position) {
      $("#sos-lat").value = Number(position.coords.latitude).toFixed(6);
      $("#sos-lng").value = Number(position.coords.longitude).toFixed(6);
      status.textContent = "Koordináták betöltve. Ellenőrizd, hogy a helyszínt jelölik-e.";
    }, function (error) {
      var messages = {
        1: "A helyzetmeghatározáshoz nem kaptunk engedélyt. Add meg kézzel a koordinátákat.",
        2: "A pontos hely most nem érhető el. Próbáld újra, vagy add meg kézzel a koordinátákat.",
        3: "A helyzet lekérése időtúllépés miatt leállt. Próbáld újra, vagy add meg kézzel a koordinátákat."
      };
      status.textContent = messages[error.code] || "Nem sikerült meghatározni a helyzetet. A koordináták kézzel is megadhatók.";
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
  });

  function buildShareText() {
    var values = formValues();
    var lines = [
      "Sürgős szakipari segítségkérés – Szakmester.hu",
      "Hiba: " + (values.category ? categoryName(values.category) : "nincs kiválasztva"),
      "Helyszín: " + [values.province, values.city].filter(Boolean).join(", "),
      "Leírás: " + (values.description || "nincs megadva")
    ];
    if (values.contactName) lines.push("Kapcsolattartó: " + values.contactName);
    if (values.contactPhone) lines.push("Telefonszám: " + values.contactPhone);
    return lines.join("\n");
  }

  document.querySelectorAll("[data-share]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (shareBusy) return;
      var message = buildShareText();
      var encoded = encodeURIComponent(message);
      var target = button.dataset.share === "whatsapp"
        ? "https://wa.me/?text=" + encoded
        : "viber://forward?text=" + encoded;
      $("#sos-share-status").textContent = "Az alkalmazás megnyílik, de címzettet neked kell választanod és a küldést meg kell erősítened.";
      window.open(target, "_blank", "noopener,noreferrer");
    });
  });

  var nativeShareButton = $("#sos-native-share");
  if (navigator.share) {
    nativeShareButton.hidden = false;
    nativeShareButton.addEventListener("click", async function () {
      if (shareBusy) return;
      shareBusy = true;
      nativeShareButton.disabled = true;
      try {
        await navigator.share({ title: "Sürgős szakipari segítségkérés", text: buildShareText() });
        $("#sos-share-status").textContent = "A megosztási felület bezárult. A küldést te erősítetted meg az alkalmazásban.";
      } catch (error) {
        if (error.name !== "AbortError") $("#sos-share-status").textContent = "A megosztás most nem sikerült. Próbáld a WhatsApp vagy Viber üzenet-összeállítást.";
      } finally {
        shareBusy = false;
        nativeShareButton.disabled = false;
      }
    });
  }

  function standbyPayload(enabled) {
    return {
      enabled: enabled,
      categories: Array.from(app.querySelectorAll('input[name="standbyCategory"]:checked')).map(function (input) { return input.value; }),
      lat: $("#sos-master-lat").value.trim(),
      lng: $("#sos-master-lng").value.trim()
    };
  }

  function applyStandby(standby) {
    var toggle = $("#sos-standby-toggle");
    var expiry = $("#sos-standby-expiry");
    standby = standby || {};
    toggle.checked = Boolean(standby.enabled);
    expiry.textContent = standby.enabled && standby.expiresAt
      ? "Aktív eddig: " + new Date(standby.expiresAt * 1000).toLocaleString("hu-HU")
      : "Jelenleg kikapcsolva";
    var selected = new Set(Array.isArray(standby.categories) ? standby.categories : []);
    app.querySelectorAll('input[name="standbyCategory"]').forEach(function (input) { input.checked = selected.has(input.value); });
    if (standby.lat !== null && standby.lat !== undefined) $("#sos-master-lat").value = standby.lat;
    if (standby.lng !== null && standby.lng !== undefined) $("#sos-master-lng").value = standby.lng;
  }

  function renderAlerts(alerts) {
    var list = $("#sos-inbox-list");
    if (!Array.isArray(alerts) || alerts.length === 0) {
      list.innerHTML = '<p class="sos-inbox-empty">Nincs megjeleníthető bejövő jelzés.</p>';
      return;
    }
    alertsById.clear();
    alerts.forEach(function (alert) { alertsById.set(String(alert.id), alert); });
    list.innerHTML = alerts.map(function (alert) {
      var id = escapeHtml(alert.id);
      var status = String(alert.status || "pending");
      var safeStatus = escapeHtml({pending:"Új riasztás",accepted:"Elfogadva",declined:"Elutasítva"}[status] || "Ismeretlen állapot");
      var category = escapeHtml(categoryName(alert.category));
      var place = [alert.city, alert.province].filter(Boolean).map(escapeHtml).join(", ");
      var distance = alert.distanceKm === null || alert.distanceKm === undefined ? "" : escapeHtml(alert.distanceKm) + " km";
      var created = alert.createdAt ? escapeHtml(new Date(alert.createdAt * 1000).toLocaleString("hu-HU")) : "";
      var expires = alert.expiresAt ? "Lejárat: " + escapeHtml(new Date(alert.expiresAt * 1000).toLocaleString("hu-HU")) : "";
      var contact = [alert.contactName, alert.contactPhone].filter(Boolean).map(escapeHtml);
      var isPending = status === "pending";
      return '<article class="sos-alert-card" data-alert-id="' + id + '">' +
        '<div class="sos-alert-top"><span class="sos-alert-category">' + category + '</span><span class="sos-alert-distance">' + distance + '</span></div>' +
        '<div class="sos-alert-place">' + place + '</div>' +
        '<p class="sos-alert-description">' + escapeHtml(alert.description || "") + '</p>' +
        '<div class="sos-alert-meta"><span>' + created + '</span><span>' + expires + '</span><span>Állapot: ' + safeStatus + '</span></div>' +
        (contact.length ? '<div class="sos-alert-contact">' + contact.map(function (item) { return '<span>' + item + '</span>'; }).join("") + '</div>' : "") +
        (isPending ? '<div class="sos-alert-actions"><button type="button" data-respond="accepted" data-id="' + id + '">Elfogadom</button><button type="button" data-respond="declined" data-id="' + id + '">Elutasítom</button></div>' : '<div class="sos-alert-state">Válasz rögzítve: ' + safeStatus + '</div>') +
        '</article>';
    }).join("");
  }

  function notifyNewAlerts(alerts) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    alerts.forEach(function (alert) {
      var id = String(alert.id);
      if (knownAlertIds && !knownAlertIds.has(id)) {
        var title = categoryName(alert.category) || "Új SOS bejelentés";
        var location = [alert.city, alert.province].filter(Boolean).join(", ");
        try {
          var notification = new Notification("Új bejelentés · " + title, { body: location || "Új jelzés érkezett a mester inboxba." });
          notification.onclick = function () { window.focus(); notification.close(); };
        } catch (error) {}
      }
    });
  }

  function updateNotificationControl() {
    var control = $("#sos-notification-optin");
    if (!("Notification" in window) || !context || !context.authenticated) {
      control.hidden = true;
      return;
    }
    control.hidden = Notification.permission === "granted" || Notification.permission === "denied";
    $("#sos-notification-enable").textContent = Notification.permission === "default" ? "Engedélyezés" : "Értesítések nem engedélyezettek";
  }

  $("#sos-notification-enable").addEventListener("click", async function () {
    if (!("Notification" in window) || !context || !context.authenticated) return;
    try {
      await Notification.requestPermission();
      updateNotificationControl();
    } catch (error) {
      $("#sos-notification-optin").hidden = true;
    }
  });

  async function loadInbox() {
    if (!context || !context.authenticated || inboxBusy || document.visibilityState === "hidden") return;
    inboxBusy = true;
    try {
      var payload = await request("inbox");
      var alerts = Array.isArray(payload.alerts) ? payload.alerts : [];
      notifyNewAlerts(alerts);
      knownAlertIds = new Set(alerts.map(function (alert) { return String(alert.id); }));
      renderAlerts(alerts);
      $("#sos-inbox-updated").textContent = "Frissítve: " + new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });
      setMasterStatus("Inbox friss", "connected");
    } catch (error) {
      $("#sos-inbox-list").innerHTML = '<p class="sos-inbox-empty">' + escapeHtml(error.message) + '</p>';
      setMasterStatus("Inbox nem elérhető", "error");
    } finally {
      inboxBusy = false;
    }
  }

  async function respondToAlert(button) {
    if (button.disabled) return;
    var card = button.closest(".sos-alert-card");
    var id = button.dataset.id;
    var decision = button.dataset.respond;
    var buttons = card.querySelectorAll("button[data-respond]");
    buttons.forEach(function (item) { item.disabled = true; });
    try {
      await request("respond", { method: "POST", body: { id: id, decision: decision } });
      await loadInbox();
    } catch (error) {
      showError($("#sos-master-error"), error.message);
      buttons.forEach(function (item) { item.disabled = false; });
    }
  }

  $("#sos-inbox-list").addEventListener("click", function (event) {
    var button = event.target.closest("button[data-respond]");
    if (button) respondToAlert(button);
  });

  app.querySelectorAll("#sos-standby-categories input, #sos-master-lat, #sos-master-lng").forEach(function (field) {
    field.addEventListener("change", function () {
      $("#sos-save-standby").disabled = standbyBusy || !context || !context.canStandby;
    });
  });

  $("#sos-save-standby").addEventListener("click", async function () {
    if (standbyBusy || !context || !context.canStandby) return;
    hideError($("#sos-master-error"));
    var enabled = $("#sos-standby-toggle").checked;
    var body = standbyPayload(enabled);
    if (enabled && (!body.categories.length || !body.lat || !body.lng)) {
      showError($("#sos-master-error"), "A készenlét bekapcsolásához válassz legalább egy kategóriát, és adj meg pontos koordinátákat.");
      return;
    }
    standbyBusy = true;
    var button = $("#sos-save-standby");
    button.disabled = true;
    button.textContent = "Mentés…";
    try {
      var response = await request("standby", { method: "POST", body: body });
      applyStandby(response.standby || {});
      context.standby = response.standby || {};
      button.textContent = "Mentve";
      window.setTimeout(function () { button.innerHTML = 'Készenléti beállítás mentése <span aria-hidden="true">→</span>'; }, 1500);
    } catch (error) {
      showError($("#sos-master-error"), error.message);
    } finally {
      standbyBusy = false;
      button.disabled = !context.canStandby;
    }
  });

  $("#sos-standby-toggle").addEventListener("change", function () {
    if (!context || !context.canStandby) return;
    if (this.checked) {
      $("#sos-standby-expiry").textContent = "Bekapcsolás mentésre vár (legfeljebb 12 óra)";
    } else {
      $("#sos-standby-expiry").textContent = "Kikapcsolás mentésre vár";
    }
    $("#sos-save-standby").disabled = standbyBusy || !context.canStandby;
  });

  $("#sos-inbox-refresh").addEventListener("click", function () { loadInbox(); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (pollingTimer) window.clearInterval(pollingTimer);
      pollingTimer = null;
    } else if (context && context.authenticated) {
      loadInbox();
      startPolling();
    }
  });
  window.addEventListener("focus", function () {
    if (context && context.authenticated && document.visibilityState === "visible") loadInbox();
  });

  function startPolling() {
    if (pollingTimer) window.clearInterval(pollingTimer);
    if (context && context.authenticated && document.visibilityState === "visible") {
      pollingTimer = window.setInterval(loadInbox, 30000);
    }
  }

  $("#sos-context-retry").addEventListener("click", function () { loadContext(false); });

  async function loadContext(silent) {
    if (!silent) {
      $("#sos-context-error").hidden = true;
      setMasterStatus("Kapcsolódás…", "idle");
    }
    try {
      context = await request("context");
      if (context.csrf) csrf = context.csrf;
      if (context.authenticated) {
        $("#sos-master-guest").hidden = true;
        $("#sos-master-auth").hidden = false;
        var accountName = context.account && context.account.name ? context.account.name : "Mesterfiók";
        $("#sos-master-name").textContent = accountName;
        $("#sos-master-avatar").textContent = accountName.trim().charAt(0).toLocaleUpperCase("hu-HU") || "M";
        var canStandby = context.canStandby === true;
        $("#sos-standby-toggle").disabled = !canStandby;
        $("#sos-save-standby").disabled = !canStandby;
        $("#sos-approval-note").hidden = canStandby;
        $("#sos-standby-categories").classList.toggle("is-disabled", !canStandby);
        app.querySelectorAll("#sos-standby-categories input, #sos-master-lat, #sos-master-lng").forEach(function (field) { field.disabled = !canStandby; });
        applyStandby(context.standby);
        updateNotificationControl();
        setMasterStatus(canStandby ? "Mesterfelület aktív" : "Jóváhagyás szükséges", canStandby ? "connected" : "idle");
        if (context.standby && context.standby.enabled) {
          $("#sos-standby-toggle").checked = true;
        }
        await loadInbox();
        startPolling();
      } else {
        $("#sos-master-auth").hidden = true;
        $("#sos-master-guest").hidden = false;
        setMasterStatus("Belépés szükséges", "idle");
      }
    } catch (error) {
      $("#sos-context-error").hidden = false;
      $("#sos-context-error").querySelector("p").textContent = error.message;
      setMasterStatus("Nem elérhető", "error");
    }
  }

  $("#sos-login-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    var button = event.currentTarget.querySelector("button");
    var errors = $("#sos-login-error");
    hideError(errors);
    button.disabled = true;
    try {
      await request("login", { method: "POST", body: {
        email: $("#sos-login-email").value.trim(),
        password: $("#sos-login-password").value, csrfToken: csrf
      }});
      $("#sos-login-password").value = "";
      await loadContext(false);
    } catch (error) { showError(errors, error.message); }
    finally { button.disabled = false; }
  });
  $("#sos-logout").addEventListener("click", async function () {
    try {
      await request("logout", { method: "POST", body: {csrfToken: csrf} });
      if (pollingTimer) window.clearInterval(pollingTimer);
      pollingTimer = null;
      knownAlertIds = null;
      $("#sos-inbox-list").textContent = "";
      await loadContext(false);
    } catch (error) { setMasterStatus(error.message, "error"); }
  });
  loadContext(false);
}());
