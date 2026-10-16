(function (root) {
  "use strict";
  const color = (value, fallback) => /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
  function normalize(response, index = 0) {
    const listings = response?.draft?.listings;
    if (!Array.isArray(listings) || !listings[index]) throw Error("Hiányzik a kiválasztott mintaadatlap.");
    const listing = listings[index];
    return {
      ...listing,
      primaryColor: color(listing.primaryColor, "#F1C40F"),
      secondaryColor: color(listing.secondaryColor, "#1A1A1A"),
      openingHours: Array.from({ length: 7 }, (_, day) => {
        const row = (listing.openingHours || []).find(item => item.day === day);
        return row && /^\d{2}:\d{2}$/.test(row.from) && /^\d{2}:\d{2}$/.test(row.to)
          ? { ...row, day } : { day, closed: true, from: "", to: "" };
      })
    };
  }
  function month(year, index) {
    if (!Number.isInteger(year) || year < 1900 || year > 2200) throw Error("Az év 1900 és 2200 között választható.");
    return {
      offset: (new Date(year, index, 1).getDay() + 6) % 7,
      days: new Date(year, index + 1, 0).getDate()
    };
  }
  function fit(width, height, maxWidth, maxHeight) {
    if (![width, height, maxWidth, maxHeight].every(n => Number.isFinite(n) && n > 0)) throw Error("Érvénytelen nyomtatási méret.");
    const scale = Math.min(maxWidth / width, maxHeight / height);
    return { width: width * scale, height: height * scale };
  }
  function previewUrl(href, master) {
    const url = new URL("./index.html", href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("master", String(master + 1));
    url.searchParams.set("view", "profile");
    return url.href;
  }
  root.MasterKitCore = { normalize, month, fit, previewUrl, color };
})(globalThis);
