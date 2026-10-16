/* Ephemeral, same-origin bridge for the isolated review only. Never saves account data. */
(() => {
  "use strict";
  const names = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  const form = document.querySelector("szakmester-registration-form");
  const channelName = (token) => `szakmester-print-review-${token}`;
  const safeLogo = (value) => {
    if (typeof value !== "string") return null;
    try {
      const url = new URL(value, location.href);
      return ["http:", "https:", "blob:"].includes(url.protocol) && url.origin === location.origin ? url.href : null;
    } catch { return null; }
  };

  if (form) {
    if (form.__printReviewBridgeInstalled) return;
    form.__printReviewBridgeInstalled = true;
    form.addEventListener("click", (event) => {
      const action = event.target.closest('[data-action="ad-print"]');
      const link = event.target.closest('a[href]');
      let destination = action ? new URL("print/latvanyterv.html#doors", location.href) : null;
      if (link) {
        const target = new URL(link.href, location.href);
        if (target.origin === location.origin && target.pathname === new URL("print/latvanyterv.html", location.href).pathname) destination = target;
      }
      if (!destination) return;
      // This script is deliberately unavailable to real accounts.
      if (form.state?.account?.id !== "DEMO-NEM-VALODI-FIOK" || !document.getElementById("account-preview")?.contains(form)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (form.state.application?.status !== "approved") {
        window.alert("Saját adatokkal a jóváhagyott hirdetés nyomtatványa nyitható meg. A bemutató beállításainál válassza a jóváhagyott mintafiókot.");
        return;
      }
      if (typeof BroadcastChannel !== "function") {
        window.alert("A hirdetés adatainak átvitelét ez a böngésző nem támogatja. A külön látványterv közvetlenül továbbra is megtekinthető.");
        return;
      }
      const account = form.state.account;
      const token = crypto.randomUUID();
      const channel = new BroadcastChannel(channelName(token));
      const timer = setTimeout(() => channel.close(), 60000);
      channel.onmessage = (event) => {
        if (event.data?.type !== "request") return;
        if (form.state.account !== account || form.state.application?.status !== "approved") {
          channel.postMessage({ type: "unavailable" });
        } else {
          const listing = form.state.draft?.listings?.[0] || {};
          const media = [...(form.state.localMedia || []), ...(form.state.media || [])].find((item) => item.kind === "logo");
          // Public print fields only: never copy contact, billing, session or account identifiers.
          channel.postMessage({ type: "listing", payload: {
            displayName: String(listing.displayName || "").slice(0, 160),
            days: names.map((name, day) => {
              const row = listing.openingHours?.find((row, index) => Number(row.day ?? index) === day);
              const time = (value) => /^\d{2}:\d{2}$/.test(value || "") ? value : "";
              return { name, closed: !row || row.closed === true, start: time(row?.from), end: time(row?.to) };
            }),
            logoUrl: safeLogo(media?.url),
          } });
        }
        clearTimeout(timer);
        setTimeout(() => channel.close(), 250);
      };
      destination.searchParams.set("reviewPrint", token);
      window.open(destination.href, "_blank", "noopener");
    }, true);
    return;
  }

  const token = new URLSearchParams(location.search).get("reviewPrint");
  if (!token || !/^[a-f0-9-]{36}$/i.test(token)) return;
  const status = document.createElement("div");
  status.className = "notice";
  status.setAttribute("role", "status");
  status.textContent = "A nyomtatványhoz a megnyitott mintahirdetés adatait vesszük át…";
  (document.querySelector(".notice") || document.querySelector("main"))?.after(status);
  if (typeof BroadcastChannel !== "function") {
    status.textContent = "Az adatátvitel itt nem támogatott. A kitalált látványminta látható, nem a saját hirdetés adatai.";
    return;
  }
  const channel = new BroadcastChannel(channelName(token));
  const timer = setTimeout(() => {
    status.textContent = "A mintafiók adatai nem érkeztek meg. Nyissa meg újra a fiók Nyomtatási galéria gombjával. Jelenleg a kitalált látványminta látható.";
    channel.close();
  }, 12000);
  channel.onmessage = (event) => {
    clearTimeout(timer);
    const message = event.data;
    if (message?.type === "listing" && typeof window.applyDoorListingPreview === "function" && window.applyDoorListingPreview(message.payload)) {
      status.textContent = "A megnyitott mintahirdetés neve, napi nyitvatartása és feltöltött logója került a matricákra. A QR-kód továbbra is bemutatókód; valódi hirdetést nem publikálunk.";
    } else {
      status.textContent = "A hirdetés adatai nem vehetők át. A kitalált látványminta látható, nem saját nyomtatvány.";
    }
    channel.close();
  };
  channel.postMessage({ type: "request" });
})();
