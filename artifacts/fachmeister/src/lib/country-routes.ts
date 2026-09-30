export type PublicCountry = "at" | "de";

const LOCALIZED_SECTIONS: Record<string, string> = {
  categories: "gewerke",
  jobs: "auftraege",
  "worker-search": "arbeitssuchende",
  info: "informationen",
  ads: "werbung",
  legal: "rechtliches",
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
  impressum: "legal",
  datenschutz: "legal",
  agb: "legal",
  "cookie-richtlinien": "legal",
};

export function normalizeCountrySection(segment: string): string {
  return SECTION_ALIASES[segment] ?? segment;
}

export function countrySectionPath(country: PublicCountry, section: string): string {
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
  return `${section}${segments.length ? `/${segments.join("/")}` : ""}${query ? `?${query}` : ""}`;
}