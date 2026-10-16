/* Review-account adapter; deliberately unavailable to real account sessions. */
(() => {
  "use strict";
  const form = document.querySelector("szakmester-registration-form");
  if (!form || !window.SzakmesterDoorTools || !document.getElementById("account-preview")?.contains(form)) return;
  const names = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  let mounted = null, mountedRoot = null;
  const readData = () => {
    if (form.state?.account?.id !== "DEMO-NEM-VALODI-FIOK" || form.state.application?.status !== "approved") {
      throw Error("A saját adatos matricák a jóváhagyott mintafiókban érhetők el.");
    }
    const listing = form.state.draft?.listings?.[0] || {};
    const media = [...(form.state.localMedia || []), ...(form.state.media || [])].find(item => item.kind === "logo");
    const selected = new Set(listing.categorySlugs || []);
    const masterData = {
      name: String(listing.displayName || "").trim() || "A vállalkozás neve nincs megadva",
      profession: (form.state.categories || []).filter(item => selected.has(item.slug)).map(item => item.name).join(", "),
      logo: media?.url || null,
      qrCodeText: "",
      colors: listing.colors || null,
    };
    return {
      ...masterData,
      days: names.map((name, index) => {
        const row = listing.openingHours?.find((row, position) => Number(row.day ?? position) === index);
        return { name, start: row?.from || "", end: row?.to || "", closed: !row || row.closed === true };
      }),
    };
  };
  const sync = () => {
    const root = form.querySelector("[data-imported-door-account]");
    if (root === mountedRoot) return;
    mounted?.close();
    mounted = null;
    mountedRoot = root;
    if (!root) return;
    if (form.state?.account?.id !== "DEMO-NEM-VALODI-FIOK" || form.state.application?.status !== "approved") {
      root.textContent = "Az ajtómatricák a jóváhagyott mintafiókban jelennek meg. Válasszon jóváhagyott állapotot a bemutató beállításainál.";
      return;
    }
    try {
      mounted = window.SzakmesterDoorTools.mount({
        root, readData, compact: true, mode: "demo",
        brandLogoUrl: window.SzakmesterDoorBrandLogo,
        qrSvg: () => window.SzakmesterDoorTools.qrFromData(window.SzakmesterDoorBrandLogo),
      });
    } catch (error) { root.textContent = error.message; }
  };
  new MutationObserver(sync).observe(form, { childList: true, subtree: true });
  sync();
})();
