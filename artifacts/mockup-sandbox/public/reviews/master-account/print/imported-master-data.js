/* Read-only adapter: existing account storage stays the source of truth. */
(() => {
  "use strict";
  const names = ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"];
  function hoursRow(value, index) {
    if (typeof value !== "string" || !value.trim()) throw Error(`${names[index]} nyitvatartása hiányzik.`);
    if (/^(zárva|zarva|closed|geschlossen)$/iu.test(value.trim())) {
      return { name: names[index], closed: true, start: "", end: "" };
    }
    const match = value.trim().match(/^([01]\d|2[0-3]):([0-5]\d)\s*[-–—]\s*([01]\d|2[0-3]):([0-5]\d)$/u);
    if (!match) throw Error(`${names[index]} nyitvatartása hibás (például 07:00 - 19:00).`);
    return { name: names[index], closed: false, start: `${match[1]}:${match[2]}`, end: `${match[3]}:${match[4]}` };
  }
  function fromMasterData(data) {
    if (!data || typeof data.name !== "string" || !data.name.trim()) throw Error("A mester neve hiányzik.");
    const profession = typeof data.profession === "string" ? data.profession.trim().slice(0, 160) : "";
    const days = Array.isArray(data.days) ? data.days : names.map((_, index) =>
      hoursRow(index < 5 ? data.hours?.workingDays : index === 5 ? data.hours?.saturday : data.hours?.sunday, index));
    let qrCodeText = "";
    if (data.qrCodeText) {
      const url = new URL(data.qrCodeText);
      if (url.protocol !== "https:" || url.username || url.password || url.hash || url.href.length > 1000) {
        throw Error("A QR-kódhoz biztonságos, nyilvános HTTPS-adatlapcím szükséges.");
      }
      qrCodeText = url.href;
    }
    const logo = data.logoUrl ?? data.logo ?? null;
    // The emoji in the supplied example is a placeholder, never an uploaded image.
    const logoUrl = typeof logo === "string" && /^(?:https?:|\/|\.\/|\.\.\/|blob:|data:image\/)/i.test(logo) ? logo : null;
    return { ...data, name: data.name.trim().slice(0, 160), profession, days, logoUrl, qrCodeText };
  }
  function fromAccountStatus(status, country = "HU", categories = []) {
    if (!status?.account) throw Error("A mentett adatokhoz jelentkezzen be a saját mesterfiókjába.");
    const listing = status.draft?.listings?.find(item => item.country === country);
    if (!listing) throw Error("Ehhez az országhoz még nincs mentett hirdetési adat.");
    const selected = new Set(listing.categorySlugs || []);
    const profession = categories.filter(item => selected.has(item.slug)).map(item => item.name).join(", ");
    if (selected.size && !profession) throw Error("A mentett szakmák helyi neve nem tölthető be.");
    const media = (status.media || []).find(item => item.kind === "logo"
      && (!listing.mediaIds?.length || listing.mediaIds.includes(item.id)));
    const days = names.map((name, index) => {
      const row = listing.openingHours?.find((item, position) => Number(item.day ?? position) === index);
      if (!row) throw Error(`${name} mentett nyitvatartása hiányzik.`);
      return { name, closed: row.closed === true, start: row.from || "", end: row.to || "" };
    });
    // The status endpoint currently explicitly pauses publication and supplies no
    // verified public-profile URL. Do not invent one from owner IDs or draft data.
    const timeText = row => row.closed ? "ZÁRVA" : `${row.start} - ${row.end}`;
    const weekdays = days.slice(0, 5).map(timeText);
    return fromMasterData({
      name: listing.displayName || "", profession, logo: media?.url || null,
      qrCodeText: "", days, printable: false,
      colors: listing.colors || null,
      hours: {
        workingDays: weekdays.every(value => value === weekdays[0]) ? weekdays[0] : null,
        saturday: timeText(days[5]), sunday: timeText(days[6]),
      },
    });
  }
  async function load({ endpoint, categoriesUrl, country = "HU" }) {
    const service = new URL(endpoint, location.href), catalog = new URL(categoriesUrl, location.href);
    if (service.origin !== location.origin || catalog.origin !== location.origin) throw Error("A fiókadatokat csak a saját oldal szolgáltatásából lehet lekérni.");
    const response = await fetch(service, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
    if (!response.ok) throw Error("A mentett mesteradatok nem tölthetők be. Ellenőrizze a belépést.");
    const status = await response.json();
    if (!status.account) throw Error("Előbb jelentkezzen be a saját mesterfiókjába az éles oldalon.");
    const categoryResponse = await fetch(catalog, { credentials: "same-origin", cache: "no-store" });
    if (!categoryResponse.ok) throw Error("A szakmanevek nem tölthetők be.");
    const categories = await categoryResponse.json();
    if (!Array.isArray(categories)) throw Error("A szakmanévlista hibás.");
    return fromAccountStatus(status, country, categories);
  }
  window.SzakmesterMasterData = { fromMasterData, fromAccountStatus, load };
})();
