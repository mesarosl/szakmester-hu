(() => {
  "use strict";
  const panel = document.getElementById("adr-invoice-panel");
  if (!panel) return;
  const native = panel.dataset.mode !== "nexus";
  const rows = document.getElementById("adr-invoice-rows");
  const notice = document.getElementById("adr-invoice-notice");
  const refresh = document.getElementById("adr-invoice-refresh");
  let csrf = "", sequence = 0, selectedCountry = "", pendingSend = false;
  const country = () => native ? document.getElementById("adr-invoice-country")?.value || panel.dataset.country || "hu" : document.getElementById("country-select")?.value || "hu";
  const element = (tag, text, cls) => {
    const el = document.createElement(tag); el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const url = (send, code) => {
    const u = new URL(location.href);
    if (native) { u.searchParams.set("tab", "masters"); u.searchParams.set("billing_api", send ? "send" : "list"); u.searchParams.set("invoice_country", code); }
    else { u.searchParams.set("action", send ? "invoice-send" : "invoice-list"); u.searchParams.set("country", code); }
    return u;
  };
  const request = async (send, code, id) => {
    const response = await fetch(url(send, code), {
      method: send ? "POST" : "GET", cache: "no-store", credentials: "same-origin",
      headers: { Accept: "application/json", ...(send ? { "Content-Type": "application/json", "X-CSRF-Token": csrf } : {}) },
      ...(send ? { body: JSON.stringify({ country: code, id }) } : {}),
    });
    const data = await response.json();
    if (!response.ok || data.ok !== true) throw new Error(data.error || "A számlázás most nem érhető el.");
    if (data.country !== code) throw new Error("Az országazonosító nem egyezik.");
    if (typeof data.csrf === "string") csrf = data.csrf;
    return data;
  };
  const badge = () => {
    const b = element("span", "🟢 KISZÁMLÁZVA (ZÖLD)");
    Object.assign(b.style, { display: "inline-block", padding: "8px 12px", background: "#047857", color: "white" });
    b.title = "A számlázási adatokat az SMTP átvette; ez nem számlakiállítási igazolás.";
    return b;
  };
  async function load() {
    const current = ++sequence, code = country();
    selectedCountry = code; csrf = ""; rows.replaceChildren(); refresh.disabled = true;
    notice.textContent = "Számlázási adatok betöltése…";
    try {
      if (!native) {
        const authUrl = new URL(location.href); authUrl.searchParams.delete("action"); authUrl.searchParams.set("country", code);
        const authResponse = await fetch(authUrl, { headers: { Accept: "application/json" }, credentials: "same-origin", cache: "no-store" });
        const auth = await authResponse.json();
        if (!authResponse.ok || !auth.authenticated || typeof auth.csrf !== "string") throw new Error("Tulajdonosi belépés szükséges.");
        if (current !== sequence || country() !== code) return;
        csrf = auth.csrf;
      }
      const data = await request(false, code);
      if (current !== sequence || country() !== code) return;
      const profiles = Array.isArray(data.profiles) ? data.profiles : [];
      notice.textContent = profiles.length ? `${code.toUpperCase()}: ${profiles.length} fizetős mester-adatlap.`
        : "A számlázási nyilvántartásban ehhez az országhoz még nincs rögzített fizetős mester-adatlap.";
      if (!data.smtp_ready) notice.textContent += " Az ország Loopia SMTP-beállítása még hiányos.";
      for (const profile of profiles) {
        const row = element("article", "", "data-panel");
        Object.assign(row.style, { padding: "12px", marginTop: "12px", border: "1px solid #888" });
        row.append(element("strong", `${code.toUpperCase()} · ${profile.company_name || "Hiányzó cégnév"} · ${profile.id}`));
        row.append(element("p", `REKLÁM KEZDETE: ${profile.approved_at || "Nincs hiteles időpont"} · REKLÁM VÉGE: ${profile.expires_at || "Nincs hiteles lejárat"}`));
        const control = element("div", "");
        if (profile.invoice_status === "green") control.append(badge());
        else {
          const button = element("button", "📥 SZÁMLA KIADÁSA (PIROS)", "button btn btn-danger");
          button.type = "button"; button.disabled = !data.smtp_ready || !profile.can_send;
          Object.assign(button.style, { background: "#b91c1c", color: "#fff", padding: "8px 12px", border: "0" });
          button.addEventListener("click", async () => {
            if (button.disabled || selectedCountry !== code || country() !== code || current !== sequence) return;
            pendingSend = true; button.disabled = true; notice.textContent = "Számlázási adatok küldése…";
            try {
              const result = await request(true, code, String(profile.id));
              if (current !== sequence || country() !== code) return;
              if (result.invoice_status !== "green") throw new Error("Az SMTP-átvétel nincs igazolva.");
              control.replaceChildren(badge());
              notice.textContent = result.message || "A korábbi sikeres adatküldés már rögzítve van; nem küldtük újra.";
            } catch (error) {
              if (current !== sequence || country() !== code) return;
              notice.textContent = `${error.message} A frissítés előtt nem küldjük újra.`;
              // Keep disabled after an uncertain send. Refetch reveals authoritative retry permission.
            } finally { pendingSend = false; }
          });
          control.append(button);
        }
        row.append(control);
        for (const issue of profile.issues || []) row.append(element("p", issue));
        rows.append(row);
      }
    } catch (error) { if (current === sequence) { rows.replaceChildren(); notice.textContent = error.message; } }
    finally { if (current === sequence) refresh.disabled = false; }
  }
  refresh.addEventListener("click", load);
  const refreshIfVisible = () => { if (!pendingSend && rows.childElementCount && !panel.hidden && !panel.closest(".is-hidden") && !document.hidden) void load(); };
  window.addEventListener("focus", refreshIfVisible);
  setInterval(refreshIfVisible, 60000);
  document.getElementById("adr-invoice-country")?.addEventListener("change", () => { ++sequence; csrf = ""; rows.replaceChildren(); notice.textContent = "Az ország változott. Töltse be a kiválasztott ország számlázási adatait."; });
  if (!native) {
    document.getElementById("country-select")?.addEventListener("change", () => { ++sequence; csrf = ""; rows.replaceChildren(); notice.textContent = "Az ország változott. Töltse be a kiválasztott ország számlázási adatait."; });
    document.getElementById("country-strip")?.addEventListener("click", () => { ++sequence; csrf = ""; rows.replaceChildren(); notice.textContent = "Töltse be a kiválasztott ország számlázási adatait."; });
    document.getElementById("logout-button")?.addEventListener("click", () => { ++sequence; csrf = ""; rows.replaceChildren(); notice.textContent = ""; refresh.disabled = false; });
  }
})();
