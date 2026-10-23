export type EmploymentMode = "seekers" | "offers";
export type WorkType = "full" | "part" | "occasional" | "side";

export type Filters = {
  county: string;
  city: string;
  category: string;
  subcategory: string;
  professionMode: "desired" | "experience";
  workType: string;
  workerStatus: string;
  country: string;
  workCounty: string;
  search: string;
};

export type CategoryOption = { slug: string; name: string };
export type SubcategoryOption = { parentSlug: string; slug: string; name: string };
export type CityOption = { name: string; county: string };
export type SearchOptions = {
  counties: string[];
  cities: CityOption[];
  categories: CategoryOption[];
  subcategories: SubcategoryOption[];
};

export type PublicContacts = { phone?: string; email?: string };
export type EmploymentItem = {
  id: string;
  country?: string;
  title?: string;
  displayName?: string;
  company?: string;
  description?: string;
  county?: string;
  city?: string;
  categorySlugs?: string[];
  experienceCategorySlugs?: string[];
  experienceDescription?: string;
  subcategories?: SubcategoryOption[];
  workTypes?: WorkType[];
  workerStatus?: string;
  workCountries?: string[];
  workCounties?: string[];
  publicContacts?: PublicContacts;
  publishedAt?: string;
  expiresAt?: string;
  positions?: number;
  avatarUrl?: string;
  href?: string;
  isTest?: boolean;
  isFictional?: boolean;
};

export type SearchStats = {
  total: number;
  newCount: number;
  demoCount: number;
  topCity: { name: string; count: number } | null;
  workTypes: Partial<Record<WorkType, number>>;
  countyCounts: Record<string, number>;
};

export type SearchResponse = {
  ok: true;
  country: "AT";
  mode: EmploymentMode;
  items: EmploymentItem[];
  total: number;
  hasMore: boolean;
  nextOffset: number;
  stats: SearchStats;
  options: SearchOptions;
};

export type OwnOffer = {
  id: string;
  title: string;
  status: string;
  expiresAt?: string;
};

export type OfferDraft = {
  title: string;
  company: string;
  description: string;
  county: string;
  city: string;
  category: string;
  subcategory: string;
  workType: "" | "full" | "part" | "occasional";
  positions: string;
  phone: string;
  email: string;
  expiresAt: string;
  consent: boolean;
};

export type WorkCountry = { code: string; name: string };

export type OfferAccountContext = {
  ok: true;
  country: "AT";
  authenticated: boolean;
  accountKey: string | null;
  csrf: string;
  offers: OwnOffer[];
  loginUrl: string;
};

export type OfferSubmitPayload = {
  action: "submit";
  title: string;
  company: string;
  description: string;
  city: string;
  county: string;
  category: string;
  subcategory: string;
  workType: Exclude<OfferDraft["workType"], "">;
  positions: number;
  phone: string;
  email: string;
  consent: boolean;
  expiresAt: string;
};

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  full: "Vollzeit",
  part: "Teilzeit",
  occasional: "Gelegentlich",
  side: "Nebenbeschäftigung",
};

export const WORK_TYPE_FILTER_OPTIONS: Array<{ value: WorkType; label: string }> = [
  { value: "full", label: "Vollzeit" },
  { value: "part", label: "Teilzeit" },
  { value: "occasional", label: "Gelegentlich" },
  { value: "side", label: "Nebenbeschäftigung" },
];

export const WORKER_STATUS_OPTIONS = [
  { value: "student", label: "In Ausbildung" },
  { value: "retired", label: "Pensioniert" },
  { value: "other", label: "Sonstiger Status" },
];

export const OFFER_STATUS_LABELS: Record<string, string> = {
  pending: "Prüfung ausstehend",
  approved: "Freigegeben",
  rejected: "Abgelehnt",
  hidden: "Nicht öffentlich",
  withdrawn: "Zurückgezogen",
};

export const EMPTY_SEARCH_OPTIONS: SearchOptions = {
  counties: [],
  cities: [],
  categories: [],
  subcategories: [],
};

export const emptyFilters = (): Filters => ({
  county: "",
  city: "",
  category: "",
  subcategory: "",
  professionMode: "desired",
  workType: "",
  workerStatus: "",
  country: "",
  workCounty: "",
  search: "",
});

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isTextArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

export function formatNumber(value: unknown): string {
  return Number.isFinite(Number(value)) ? new Intl.NumberFormat("de-AT").format(Number(value)) : "–";
}

export function formatDate(value: string | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("de-AT", { dateStyle: "medium", timeZone: "Europe/Vienna" }).format(date);
}

export function viennaDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function addCalendarDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function initialDraft(): OfferDraft {
  const today = viennaDateString();
  return {
    title: "",
    company: "",
    description: "",
    county: "",
    city: "",
    category: "",
    subcategory: "",
    workType: "",
    positions: "1",
    phone: "",
    email: "",
    expiresAt: addCalendarDays(today, 30),
    consent: false,
  };
}

export function parseSearchResponse(value: unknown, expectedMode: EmploymentMode): SearchResponse {
  if (!isRecord(value) || value.ok !== true || value.country !== "AT" || value.mode !== expectedMode ||
      !Array.isArray(value.items) || !Number.isInteger(value.total) || !isRecord(value.stats) ||
      !isRecord(value.options) || !Number.isInteger(value.nextOffset) || typeof value.hasMore !== "boolean") {
    throw new Error("Die österreichische Suche hat keine gültigen Ergebnisse geliefert.");
  }
  const options = value.options;
  const stats = value.stats;
  if (!isTextArray(options.counties) || !Array.isArray(options.cities) ||
      !Array.isArray(options.categories) || !Array.isArray(options.subcategories) ||
      !Number.isFinite(Number(stats.total)) || !isRecord(stats.countyCounts) ||
      !isRecord(stats.workTypes)) {
    throw new Error("Die Suchfilter oder die österreichische Übersicht sind unvollständig.");
  }
  const items = value.items.flatMap((entry): EmploymentItem[] => {
    if (!isRecord(entry) || (typeof entry.id !== "string" && typeof entry.id !== "number")) return [];
    return [{
      id: String(entry.id),
      country: typeof entry.country === "string" ? entry.country : undefined,
      title: typeof entry.title === "string" ? entry.title : undefined,
      displayName: typeof entry.displayName === "string" ? entry.displayName : undefined,
      company: typeof entry.company === "string" ? entry.company : undefined,
      description: typeof entry.description === "string" ? entry.description : undefined,
      county: typeof entry.county === "string" ? entry.county : undefined,
      city: typeof entry.city === "string" ? entry.city : undefined,
      categorySlugs: isTextArray(entry.categorySlugs) ? entry.categorySlugs : [],
      experienceCategorySlugs: isTextArray(entry.experienceCategorySlugs) ? entry.experienceCategorySlugs : [],
      experienceDescription: typeof entry.experienceDescription === "string" ? entry.experienceDescription : undefined,
      subcategories: Array.isArray(entry.subcategories) ? entry.subcategories.filter(isRecord).flatMap((child) =>
        typeof child.parentSlug === "string" && typeof child.slug === "string" && typeof child.name === "string"
          ? [{ parentSlug: child.parentSlug, slug: child.slug, name: child.name }]
          : []) : [],
      workTypes: isTextArray(entry.workTypes) ? entry.workTypes.filter((type): type is WorkType =>
        type === "full" || type === "part" || type === "occasional" || type === "side") : [],
      workerStatus: typeof entry.workerStatus === "string" ? entry.workerStatus : undefined,
      workCountries: isTextArray(entry.workCountries) ? entry.workCountries : [],
      workCounties: isTextArray(entry.workCounties) ? entry.workCounties : [],
      publicContacts: isRecord(entry.publicContacts) ? {
        phone: typeof entry.publicContacts.phone === "string" ? entry.publicContacts.phone : undefined,
        email: typeof entry.publicContacts.email === "string" ? entry.publicContacts.email : undefined,
      } : undefined,
      publishedAt: typeof entry.publishedAt === "string" ? entry.publishedAt : undefined,
      expiresAt: typeof entry.expiresAt === "string" ? entry.expiresAt : undefined,
      positions: Number.isFinite(Number(entry.positions)) ? Number(entry.positions) : undefined,
      avatarUrl: typeof entry.avatarUrl === "string" ? entry.avatarUrl : undefined,
      href: typeof entry.href === "string" ? entry.href : undefined,
      isTest: entry.isTest === true,
      isFictional: entry.isFictional === true,
    }];
  });
  const cities = options.cities.flatMap((entry): CityOption[] => {
    if (!isRecord(entry) || typeof entry.name !== "string" || typeof entry.county !== "string") return [];
    return [{ name: entry.name, county: entry.county }];
  });
  const categories = options.categories.flatMap((entry): CategoryOption[] => {
    if (!isRecord(entry) || typeof entry.slug !== "string" || typeof entry.name !== "string") return [];
    return [{ slug: entry.slug, name: entry.name }];
  });
  const subcategories = options.subcategories.flatMap((entry): SubcategoryOption[] => {
    if (!isRecord(entry) || typeof entry.parentSlug !== "string" || typeof entry.slug !== "string" || typeof entry.name !== "string") return [];
    return [{ parentSlug: entry.parentSlug, slug: entry.slug, name: entry.name }];
  });
  const topCity = isRecord(stats.topCity) && typeof stats.topCity.name === "string"
    ? { name: stats.topCity.name, count: Number(stats.topCity.count) || 0 }
    : null;
  return {
    ok: true,
    country: "AT",
    mode: expectedMode,
    items,
    total: Number(value.total),
    hasMore: value.hasMore,
    nextOffset: Number(value.nextOffset),
    stats: {
      total: Number(stats.total) || 0,
      newCount: Number(stats.newCount) || 0,
      demoCount: Number(stats.demoCount) || 0,
      topCity,
      workTypes: stats.workTypes as SearchStats["workTypes"],
      countyCounts: stats.countyCounts as Record<string, number>,
    },
    options: { counties: options.counties, cities, categories, subcategories },
  };
}

export function safeInternalHref(value: string | undefined): string | null {
  if (!value || value.startsWith("//")) return null;
  try {
    const url = new URL(value, window.location.origin + import.meta.env.BASE_URL);
    if (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol)) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function offerFormError(draft: OfferDraft): string {
  if (draft.title.trim().length < 5 || draft.title.trim().length > 120) return "Die Berufsbezeichnung muss 5 bis 120 Zeichen lang sein.";
  if (draft.company.trim().length < 2 || draft.company.trim().length > 120) return "Der Arbeitgebername muss 2 bis 120 Zeichen lang sein.";
  if (draft.description.trim().length < 40 || draft.description.trim().length > 5000) return "Die Aufgabenbeschreibung muss 40 bis 5.000 Zeichen lang sein.";
  if (draft.city.trim().length < 2 || draft.city.trim().length > 100) return "Bitte geben Sie einen gültigen Arbeitsort an.";
  if (!draft.county || !draft.category || !draft.workType) return "Bitte wählen Sie Bundesland, Beruf und Beschäftigungsart.";
  const positions = Number(draft.positions);
  if (!Number.isInteger(positions) || positions < 1 || positions > 1000) return "Die Zahl der offenen Stellen muss zwischen 1 und 1.000 liegen.";
  if (draft.phone.trim().length > 40 || draft.email.trim().length > 254) return "Bitte prüfen Sie die Kontaktangaben.";
  if (!draft.phone.trim() && !draft.email.trim()) return "Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse an.";
  if (draft.phone.trim() && !/^\+?[0-9 ()/.-]{6,40}$/.test(draft.phone.trim())) return "Bitte prüfen Sie die Telefonnummer.";
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) return "Bitte prüfen Sie die E-Mail-Adresse.";
  if (!draft.consent) return "Bitte stimmen Sie der Veröffentlichung der angegebenen Unternehmens- und Kontaktdaten zu.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.expiresAt)) return "Bitte wählen Sie ein gültiges Ablaufdatum.";
  const today = viennaDateString();
  const selected = new Date(`${draft.expiresAt}T00:00:00Z`);
  const todayUtc = new Date(`${today}T00:00:00Z`);
  if (!Number.isFinite(selected.getTime()) || selected.toISOString().slice(0, 10) !== draft.expiresAt) return "Bitte wählen Sie ein gültiges Ablaufdatum.";
  const days = (selected.getTime() - todayUtc.getTime()) / 86_400_000;
  if (days < 0 || days > 90) return "Das Ablaufdatum muss zwischen heute und in 90 Tagen liegen.";
  return "";
}

export function itemCategories(item: EmploymentItem, mode: EmploymentMode, professionMode: Filters["professionMode"], options: SearchOptions): string[] {
  const slugs = mode === "seekers" && professionMode === "experience"
    ? item.experienceCategorySlugs ?? []
    : item.categorySlugs ?? [];
  return slugs.map((slug) => options.categories.find((category) => category.slug === slug)?.name ?? slug);
}
