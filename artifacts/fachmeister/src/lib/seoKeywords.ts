import { ALL_CATEGORIES } from "@/lib/categories";

/**
 * German-language category wording and general search-phrase ideas for fachmeister.eu.
 * These are descriptive SEO suggestions, not Google Ads keywords or targeting data.
 */
const CATEGORY_PHRASE_MODIFIERS = [
  (category: string) => category,
  (category: string) => `Anbieter für ${category}`,
  (category: string) => `Dienstleistung: ${category}`,
  (category: string) => `Angebot für ${category}`,
  (category: string) => `${category} in der Nähe`,
  (category: string) => `Kontakt zu ${category}`,
  (category: string) => `Informationen zu ${category}`,
  (category: string) => `Preis für ${category}`,
  (category: string) => `lokaler Anbieter für ${category}`,
  (category: string) => `${category} finden`,
  (category: string) => `${category} gesucht`,
  (category: string) => `Beratung zu ${category}`,
];

const categoryLabelById = new Map(
  ALL_CATEGORIES.map(({ id, label }) => [id.toLocaleLowerCase("de"), label] as const),
);

// Keep identifiers used by earlier callers, resolving them to the current German category labels.
const LEGACY_CATEGORY_ID_ALIASES: Record<string, string> = {
  villanyszerelo: "villanyszerelo",
  vizvezetekszerelo: "vizvezetekszerelo",
  gazszerelo: "gazszerelo",
  komuves: "komuves",
  vakolo: "vakolo",
  gipszkartonos: "gipszkartonos",
  festo: "festo",
  tapetazo: "tapetazo",
  burkolo: "burkolo",
  padlos: "padlos",
  acs: "acs",
  tetofedo: "tetofedo",
  szigetelo: "szigetelo",
  asztalos: "asztalos",
  lakatos: "lakatos",
  riaszto: "riaszto",
  klima: "klima",
  napelem: "napelem",
  medence: "medence",
  kutfuras: "kutfuras",
  beepitebutor: "beepitebutor",
  garazskapu: "garazskapu",
  ablakcsere: "ablakcsere",
  lomtalanitasa: "lomtalanitaas",
  fakivagas: "fakivagas",
  tuzifa: "tuzifa",
  takaritas: "takaritas",
  kertesz: "kertesz",
  belsepitesz: "belsoepitesz",
  vizzigeteles: "vizszigete",
  autoszerelo: "autoszerelo",
  autofenyezo: "autofenyezo",
  autokarpitos: "autokarpitos",
  gumis: "gumiszereolo",
  keziauto: "kezi-automoso",
  autobonto: "autobonto",
  autovillamos: "autovillamossag",
  autouvegcsere: "autouveq",
  klimatoltes: "klimatoltes",
  futomumunka: "futomubeallit",
  vontas: "vontatо",
  autodiagnosztika: "diagnosztika",
  muszakivizsga: "muszaki",
  teherauto: "teherszereleo",
  fodrasz: "fodrasz",
  kormos: "kormos",
  muszempilla: "muszempilla",
  kozmetikus: "kozmetikus",
  sminktetovalas: "sminktetovaalt",
  tetovalas: "tetovalo",
  masszor: "masszor",
  szemelyi: "szem-edzo",
  joga: "yoga",
  kutyaszalon: "kutyaszalon",
  allatsetalas: "allatsitater",
  babysitter: "babysitter",
  idosgondozo: "idos-gondozo",
  viraguzlet: "viraguzlet",
  szallitas: "szallitas",
  szakacs: "szakacs",
  rendezveny: "rendezvenyszervez",
  eskuvo: "eskuvoszervező",
  fotos: "fotos-videos",
  zeneszmusikus: "zenész-dj",
  fordito: "fordito",
  konyvelo: "konyvelo",
  ugyved: "ugyved",
  informatikus: "informatikus",
  kozossegiMedia: "koz-media",
  varrono: "varrono",
  nyelvtanar: "nyelvtanar",
  pincer: "pincer",
  kisuzlet: "kisuzlet",
  egyeb: "egyeb-svc",
};
const legacyCategoryIdByNormalized = new Map(
  Object.entries(LEGACY_CATEGORY_ID_ALIASES).map(([legacyId, currentId]) => [
    legacyId.toLocaleLowerCase("de"),
    currentId,
  ] as const),
);

function getCategoryLabel(categoryOrSlug: string): string {
  const normalized = categoryOrSlug.trim().toLocaleLowerCase("de");
  const currentId = legacyCategoryIdByNormalized.get(normalized) ?? normalized;
  return categoryLabelById.get(currentId.toLocaleLowerCase("de")) ?? categoryOrSlug.trim();
}

function getPhrasesForCategory(category: string): string[] {
  return [...new Set(CATEGORY_PHRASE_MODIFIERS.map((modifier) => modifier(category)))];
}

/* ── Allgemeine Suchbegriffs-Ideen je Kategorie ─────────────── */
export const PROFESSION_KEYWORDS: Record<string, string[]> = Object.fromEntries(
  [
    ...ALL_CATEGORIES.map(({ id, label }) => [id, getPhrasesForCategory(label)] as const),
    ...Object.entries(LEGACY_CATEGORY_ID_ALIASES).map(([legacyId, currentId]) => {
      const label = categoryLabelById.get(currentId.toLocaleLowerCase("de"));
      return [legacyId, getPhrasesForCategory(label ?? "Fachkraft")] as const;
    }),
  ],
);

/* ── Zehn erste Suchbegriffs-Ideen ──────────────────────────── */
export function getTopAdKeywords(slug: string): string[] {
  const keywords = PROFESSION_KEYWORDS[slug];
  return keywords ? keywords.slice(0, 10) : [];
}

/* ── Alle Suchbegriffs-Ideen einer Kategorie ────────────────── */
export function getAllAdKeywords(slug: string): string[] {
  return PROFESSION_KEYWORDS[slug] ?? [];
}

/* ── Suchbegriffe für Kategorie und optionalen Ort ──────────── */
export function getCategoryKeywords(
  categoryOrSlug: string,
  city?: string,
  county?: string,
): string {
  const category = getCategoryLabel(categoryOrSlug);
  const base = getPhrasesForCategory(category);
  const locationPhrases = [
    ...(city ? [`${category} in ${city}`, `Anbieter für ${category} in ${city}`] : []),
    ...(county ? [`${category} in ${county}`, `Anbieter für ${category} in ${county}`] : []),
  ];
  return [...new Set([...base, ...locationPhrases])].join(", ");
}

/* ── Beschreibung für ein Fachkräfteprofil ──────────────────── */
export function getMasterDescription(
  name: string,
  category: string,
  city: string,
  county?: string,
  bio?: string,
): string {
  const location = [city, county].filter(Boolean).join(", ");
  const introduction = `Profil von ${name}: ${getCategoryLabel(category)}${location ? ` in ${location}` : ""}.`;
  const summary = bio ? ` ${bio.slice(0, 100).replace(/\s+$/, "")}${bio.length > 100 ? "…" : ""}` : "";
  return `${introduction}${summary} Weitere Informationen auf fachmeister.eu.`.trim();
}

/* ── Beschreibung für ein Stellen- oder Auftragsinserat ───── */
export function getJobDescription(
  title: string,
  category: string,
  city: string,
  county?: string,
  description?: string,
): string {
  const location = [city, county].filter(Boolean).join(", ");
  const introduction = `${title} – ${getCategoryLabel(category)}${location ? ` in ${location}` : ""}.`;
  const summary = description
    ? ` ${description.slice(0, 120).replace(/\s+$/, "")}${description.length > 120 ? "…" : ""}`
    : "";
  return `${introduction}${summary} Inserat auf fachmeister.eu.`.trim();
}

/* ── Alternativtext für Bilder ─────────────────────────────── */
export function getImageAlt(
  type: "master" | "job" | "category",
  name: string,
  category?: string,
  city?: string,
): string {
  const categoryLabel = category ? getCategoryLabel(category) : "";
  if (type === "master") {
    return `Profilbild von ${name}${categoryLabel ? `, ${categoryLabel}` : ""}${city ? ` in ${city}` : ""} | fachmeister.eu`;
  }
  if (type === "job") {
    return `Bild zu ${name}${categoryLabel ? ` – ${categoryLabel}` : ""}${city ? ` in ${city}` : ""} | fachmeister.eu`;
  }
  return `${name} – Kategorie auf fachmeister.eu`;
}

/* ── Allgemeine Begriffe rund um die Jobbörse ──────────────── */
export function getMunkaborzeKeywords(): string {
  const categoryIdeas = ALL_CATEGORIES.map(({ label }) => `Aufträge für ${label}`);
  return [
    "Stellenangebote für Fachkräfte",
    "Aufträge für Fachkräfte",
    "Inserat für Handwerksleistungen",
    "Dienstleister in der Nähe finden",
    ...categoryIdeas,
  ].join(", ");
}

/* ── Suchbegriffe für die Fachkräftesuche ───────────────────── */
export function getSzakmesterekKeywords(activeCategory?: string, activeCity?: string): string {
  const category = activeCategory ? getCategoryLabel(activeCategory) : "";
  const location = activeCity?.trim();
  const activeTerms = category
    ? getPhrasesForCategory(category).concat(location
      ? [`${category} in ${location}`, `Anbieter für ${category} in ${location}`]
      : [])
    : [];
  const base = [
    "Fachkräfte finden",
    "Dienstleister in der Nähe",
    "Anbieter für Handwerksleistungen",
    ...ALL_CATEGORIES.map(({ label }) => `Anbieter für ${label}`),
  ];
  return [...new Set([...activeTerms, ...base])].join(", ");
}