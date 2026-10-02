export type PublicCountry = "at" | "de";

const LOCALIZED_SECTIONS: Record<string, string> = {
  categories: "gewerke",
  jobs: "auftraege",
  "worker-search": "arbeitssuchende",
  info: "informationen",
  ads: "werbung",
  legal: "rechtliches",
  "masters-search": "fachbetriebssuche",
  fachbetriebssuche: "fachbetriebssuche",
  meister: "fachbetriebssuche",
  meistersuche: "fachbetriebssuche",
  about: "ueber-uns",
  "ueber-uns": "ueber-uns",
  "uber-uns": "ueber-uns",
  tips: "tipps-tricks",
  "tipps-tricks": "tipps-tricks",
  contact: "kontakt",
  kontakt: "kontakt",
  berufe: "gewerke",
  jobborse: "auftraege",
  werbematerialien: "werbung",
  "inserat-aufgeben": "informationen",
  gewerke: "gewerke",
  auftraege: "auftraege",
  arbeitssuchende: "arbeitssuchende",
  informationen: "informationen",
  werbung: "werbung",
  rechtliches: "rechtliches",
  impressum: "impressum",
  datenschutz: "datenschutz",
  agb: "agb",
  "cookie-richtlinien": "cookie-richtlinien",
  meisteranzeigen: "meisteranzeigen",
  webshop: "webshop",
};

const SECTION_ALIASES: Record<string, string> = {
  categories: "categories",
  gewerke: "categories",
  jobs: "jobs",
  auftraege: "jobs",
  "worker-search": "worker-search",
  arbeitssuchende: "worker-search",
  info: "info",
  informationen: "info",
  ads: "ads",
  werbung: "ads",
  legal: "legal",
  rechtliches: "legal",
  "masters-search": "masters-search",
  fachbetriebssuche: "masters-search",
  meister: "masters-search",
  meistersuche: "masters-search",
  about: "about",
  "ueber-uns": "about",
  "uber-uns": "about",
  tips: "tips",
  "tipps-tricks": "tips",
  contact: "contact",
  kontakt: "contact",
  berufe: "categories",
  jobborse: "jobs",
  werbematerialien: "ads",
  preise: "ads",
  "inserat-aufgeben": "info",
  impressum: "legal",
  datenschutz: "legal",
  agb: "legal",
  "cookie-richtlinien": "legal",
  nutzungsbedingungen: "legal",
  cookies: "legal",
  privacy: "legal",
  terms: "legal",
  imprint: "legal",
  meisteranzeigen: "meisteranzeigen",
  webshop: "webshop",
};

const LOCALIZED_DETAIL_SEGMENTS: Record<string, string> = {
  agb: "nutzungsbedingungen",
  terms: "nutzungsbedingungen",
  nutzungsbedingungen: "nutzungsbedingungen",
  privacy: "datenschutz",
  datenschutz: "datenschutz",
  cookies: "cookies",
  "cookie-richtlinien": "cookies",
  imprint: "impressum",
  impressum: "impressum",
  "impressum-und-anbieterangaben": "impressum",
};

export function normalizeCountrySection(segment: string): string {
  return SECTION_ALIASES[segment] ?? segment;
}

export function countrySectionPath(country: PublicCountry, section: string): string {
  if (section === "preise") return `/${country}/preise`;
  const normalized = normalizeCountrySection(section);
  const localized = LOCALIZED_SECTIONS[normalized] ?? LOCALIZED_SECTIONS[section] ?? section;
  return `/${country}/${localized}`;
}

/** Build canonical German country URLs from internal names or legacy English route segments. */
export function countryPath(country: PublicCountry, path: string): string {
  const [pathname, query = ""] = path.split("?", 2);
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "at" || segments[0] === "de") segments.shift();
  if (segments.length === 0) return `/${country}${query ? `?${query}` : ""}`;

  const section = countrySectionPath(country, segments.shift()!);
  const details = segments.map((segment) => LOCALIZED_DETAIL_SEGMENTS[segment] ?? segment);
  return `${section}${details.length ? `/${details.join("/")}` : ""}${query ? `?${query}` : ""}`;
}