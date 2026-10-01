import type { PublicCountry } from "@/lib/country-routes";
import { COUNTRY_PARENT_GROUP_BY_SOURCE_ID, COUNTRY_PARENT_GROUP_COUNTS, type CountryCategoryGroupId } from "@/data/country-category-groups";
export type { CountryCategoryGroupId } from "@/data/country-category-groups";

export type CategoryLocalization = {
  title?: string;
  lead?: string;
  description?: string;
  shortDescription?: string;
  longDescription?: string;
  fullDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string | string[];
  image?: string;
  imageUrl?: string;
  coverImage?: string;
};

export type CategoryLocalizationFile = Record<string, unknown>;

const localizationFiles = import.meta.glob<CategoryLocalizationFile>(
  "/src/data/category-localizations/*.json",
  { eager: true, import: "default" },
);

const EMPTY_LOCALIZATIONS: CategoryLocalizationFile = {};

function getLocalizedEntry(file: CategoryLocalizationFile, kind: "parents" | "children", id: number): CategoryLocalization | undefined {
  const collections = kind === "parents"
    ? [file.parents, file.parentCategories, file.categories]
    : [file.children, file.childCategories, file.subcategories, file.categories];
  for (const collection of collections) {
    let entry: unknown;
    if (Array.isArray(collection)) {
      entry = collection.find((candidate) => candidate && typeof candidate === "object"
        && Number((candidate as Record<string, unknown>).id ?? (candidate as Record<string, unknown>).categoryId) === id);
    } else if (collection && typeof collection === "object") {
      const record = collection as Record<string, unknown>;
      entry = record[id] ?? record[String(id)];
    }
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    const text = (value: unknown) => typeof value === "string" ? value : undefined;
    const seo = record.seo && typeof record.seo === "object" ? record.seo as Record<string, unknown> : {};
    const rawKeywords = record.keywords ?? record.searchKeywords;
    const keywords = typeof rawKeywords === "string" || (Array.isArray(rawKeywords) && rawKeywords.every(value => typeof value === "string"))
      ? rawKeywords as string | string[]
      : undefined;
    return {
      title: text(record.title) ?? text(record.label),
      lead: text(record.lead),
      description: text(record.description) ?? text(record.fullDescription) ?? text(record.longDescription) ?? text(record.content),
      shortDescription: text(record.shortDescription) ?? text(record.summary) ?? text(record.excerpt),
      longDescription: text(record.longDescription),
      fullDescription: text(record.fullDescription),
      seoTitle: text(record.seoTitle) ?? text(record.metaTitle) ?? text(seo.title),
      seoDescription: text(record.seoDescription) ?? text(record.metaDescription) ?? text(seo.description),
      keywords,
      image: text(record.image) ?? text(record.imageUrl) ?? text(record.coverImage),
      imageUrl: text(record.imageUrl),
      coverImage: text(record.coverImage),
    };
  }
  return undefined;
}

export function getCountryCategoryLocalization(
  country: PublicCountry,
  kind: "parents" | "children",
  id: number,
): CategoryLocalization | undefined {
  const filePath = Object.keys(localizationFiles).find((path) => path.endsWith(`/${country}.json`));
  const file = filePath ? localizationFiles[filePath] : EMPTY_LOCALIZATIONS;
  return file ? getLocalizedEntry(file, kind, id) : undefined;
}

export function getCategoryKeywords(localization?: CategoryLocalization): string[] {
  if (!localization?.keywords) return [];
  return Array.isArray(localization.keywords)
    ? localization.keywords
    : localization.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean);
}

export type CountryCategoryGroup<T> = {
  id: CountryCategoryGroupId;
  label: string;
  items: T[];
};

export function getCountryParentGroupId(id: number): CountryCategoryGroupId {
  const group = COUNTRY_PARENT_GROUP_BY_SOURCE_ID[id];
  if (!group) throw new Error(`Country parent source ID ${id} is missing from the reviewed group baseline.`);
  return group;
}

const GROUPS: Array<{ id: CountryCategoryGroupId; label: string }> = [
  { id: "haz", label: "Haus & Wohnung" },
  { id: "auto", label: "Auto & Fahrzeug" },
  { id: "egyeb", label: "Sonstige Dienstleistungen" },
];

/** Group by the audited baseline source IDs and sort labels for the selected country. */
export function groupCountryCategories<T extends { id: number; [key: string]: unknown }>(
  items: T[],
  country: PublicCountry,
): CountryCategoryGroup<T>[] {
  const collator = new Intl.Collator(country === "at" ? "de-AT" : "de-DE", { sensitivity: "base" });
  const result = GROUPS.map(({ id, label }) => ({
    id,
    label,
    items: items
      .filter((item) => getCountryParentGroupId(item.id) === id)
      .sort((a, b) => collator.compare(String(a[country] ?? ""), String(b[country] ?? ""))),
  }));
  if (
    items.length !== 142
    || result.some((group) => group.items.length !== COUNTRY_PARENT_GROUP_COUNTS[group.id])
  ) {
    throw new Error("Country taxonomy grouping no longer matches the reviewed 50/20/72 parent baseline.");
  }
  return result;
}

export function getCountryCategoryImage(slug: string, group: CountryCategoryGroupId, localizedImage?: string): string {
  if (localizedImage && (localizedImage.startsWith("/images/") || localizedImage.startsWith("https://"))) {
    if (/^https:\/\//i.test(localizedImage)) return localizedImage;
    const artifactBase = import.meta.env.BASE_URL.replace(/\/+$/, "");
    return `${artifactBase}${localizedImage}`;
  }
  const source = slug.toLocaleLowerCase("hu");
  let image = "";
  if (group === "auto" || /auto|kocsi|gumi|karossz|motor|kerekpar|teherauto|kamion/.test(source)) {
    image = "/images/tippek/autojavitas-tipp-sajatkezujavitas-szakember.png";
  } else if (/villany|elektrom|napelem/.test(source)) {
    image = "/images/tippek/villanyszerelo-tipp-szakember-valasztas.png";
  } else if (/viz|gaz|futes|klima|csatorna|dugulas|gepeszet/.test(source)) {
    image = "/images/tippek/vizszerelo-tipp-csap-vizrendszer.png";
  } else if (/festo|festes|mazolo|tapet|burkolo|padlo|parketta/.test(source)) {
    image = "/images/tippek/festes-mazolas-tipp-alapozo-technika.png";
  } else if (/acs|teto|asztalos|fa-|fa_|komuves|epit|beton|szigetel|ablak|ajto/.test(source)) {
    image = "/images/tippek/acs-tetofedes-tipp-tetofujitas-ellenorzes.png";
  } else if (/kert|fuves|ontoz|medence|fa-kivag|gepi-funyiras/.test(source)) {
    image = "/images/tippek/kerteszet-tipp-kerti-munka-novenygondozas.png";
  } else if (/takarit|haztart|szonyeg|karpit/.test(source)) {
    image = "/images/tippek/takaritas-tipp-hazi-profitakaritas-modszerek.png";
  } else {
    image = group === "egyeb" ? "/images/hero-3-960.webp" : "/images/hero-1-960.webp";
  }
  const artifactBase = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return `${artifactBase}${image}`;
}
