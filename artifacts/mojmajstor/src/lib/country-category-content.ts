import type { CountryLocale } from "@/lib/country-catalogue";

export type CategoryEditorialCopy = {
  description?: string;
  shortDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string;
};

export type CategoryLocalizationCatalogue = {
  parents: Record<string, CategoryEditorialCopy>;
  children: Record<string, CategoryEditorialCopy>;
};

const localeFile: Record<CountryLocale, string> = {
  si: "si",
  hr: "hr",
  ba: "ba",
  "rs-lat": "rsLat",
  "rs-cyr": "rsCyr",
  me: "me",
  mk: "mk",
};

const localizationModules = import.meta.glob<CategoryLocalizationCatalogue>(
  "./category-localizations/*.json",
  { eager: true, import: "default" },
);

const catalogues = Object.fromEntries(
  Object.entries(localeFile).map(([locale, file]) => [
    locale,
    localizationModules[`./category-localizations/${file}.json`],
  ]),
) as Partial<Record<CountryLocale, CategoryLocalizationCatalogue>>;

export function resolveCategoryCopy(
  locale: CountryLocale,
  level: "parent" | "child",
  id: number,
): CategoryEditorialCopy | undefined {
  return catalogues[locale]?.[level === "parent" ? "parents" : "children"][String(id)];
}