/* Explicit public-country scope: no Italy and no other products. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CountryRegistrationContext = api;
})(typeof window === "undefined" ? globalThis : window, function () {
  "use strict";
  const roles = {
    hu: ["regisztracio", "mester", "munkas", "megrendelo"],
    de: ["registrierung", "handwerker", "arbeiter", "auftraggeber"],
    nl: ["registratie", "vakman", "werkzoekende", "opdrachtgever"],
    ro: ["inregistrare", "meserias", "lucrator", "client"],
    pl: ["rejestracja", "fachowiec", "pracownik", "zlecajacy"],
    south: ["registracija", "majstor", "radnik", "narudzba"],
  };
  const families = {
    szakmester: { host: "szakmester.hu", brand: "SZAKMESTER.HU", markets: [["hu", "", "hu", "Magyarország"]] },
    fachmeister: { host: "fachmeister.eu", brand: "FACHMEISTER.EU", markets: [["at", "/at", "de", "Ausztria"], ["de", "/de", "de", "Németország"]] },
    mojmajstor: { host: "mojmajstor.eu", brand: "MOJMAJSTOR.EU", markets: [
      ["hr", "/hrvatska", "hr", "Horvátország"], ["si", "/slovenija", "sl", "Szlovénia"],
      ["rs", "/srbija", "sr", "Szerbia"], ["ba", "/bosna", "bs", "Bosznia-Hercegovina"],
      ["me", "/crna-gora", "sr", "Montenegró"], ["mk", "/makedonija", "mk", "Észak-Macedónia"],
    ] },
    werkbijons: { host: "werkbijons.eu", brand: "WERKBIJONS.EU", markets: [["nl", "", "nl", "Hollandia"]] },
    masterbun: { host: "masterbun.ro", brand: "MASTERBUN.RO", markets: [["ro", "", "ro", "Románia"]] },
    dobrymistrz: { host: "dobrymistrz.pl", brand: "DOBRYMISTRZ.PL", markets: [["pl", "", "pl", "Lengyelország"]] },
  };
  function resolve(location, base) {
    const host = location.hostname.replace(/^www\./, "");
    const familyKey = Object.keys(families).find(key => families[key].host === host)
      || Object.keys(families).find(key => base.pathname === "/" + key + "/" || base.pathname.startsWith("/" + key + "/"));
    if (!familyKey) return null;
    const family = families[familyKey];
    const previewPrefix = host === family.host ? "" : "/" + familyKey;
    let nativePath = location.pathname.slice(previewPrefix.length).replace(/\/+$/, "") || "/";
    let route = location.hash.startsWith("#/") ? location.hash.slice(1).split("?")[0].replace(/\/+$/, "") : nativePath;
    const market = family.markets.find(row => row[1] && (route === row[1] || route.startsWith(row[1] + "/")))
      || family.markets.find(row => row[1] && (nativePath === row[1] || nativePath.startsWith(row[1] + "/")))
      || family.markets.find(row => !row[1]);
    if (!market) return null; // Country hubs are not implicit country signup pages.
    if (market[1] && route.startsWith(market[1])) route = route.slice(market[1].length) || "/";
    const definition = roles[market[2]] || roles.south;
    if (!route.startsWith("/" + definition[0])) return null;
    const parts = route.split("/").filter(Boolean);
    if (parts.length > 2 || parts[0] !== definition[0]) return null;
    const index = definition.slice(1).indexOf(parts[1]);
    if (parts[1] && index < 0) return null;
    let locale = market[2];
    const script = new URLSearchParams(location.search).get("script")
      || new URLSearchParams(location.hash.split("?")[1] || "").get("script");
    if (market[0] === "rs" && script === "cyr") locale = "sr-Cyrl";
    const link = slug => base.pathname + (locale === "sr-Cyrl" ? "?script=cyr" : "") + "#"+market[1]+"/"+definition[0]+(slug ? "/"+slug : "");
    return { family: familyKey, market: market[0], locale, brand: family.brand,
      role: index < 0 ? null : ["master", "worker", "customer"][index],
      links: { master: link(definition[1]), worker: link(definition[2]), customer: link(definition[3]) },
      backendAvailable: false };
  }
  return { families, roles, resolve };
});
