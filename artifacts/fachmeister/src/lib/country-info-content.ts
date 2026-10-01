import type { PublicCountry } from "@/lib/country-routes";
import { COUNTRY_INFO_CONTENT, type CountryInfoPage, type CountryInfoPageKey } from "@/data/country-info-content";

export type CountryInfoSection = "about" | "tips" | "contact" | "info" | "ads" | "legal";
export type CountryInfoBlock = {
  title?: string;
  heading?: string;
  body?: string;
  text?: string;
  paragraphs?: string[];
};
export type CountryInfoPageContent = Omit<CountryInfoPage, "sections"> & {
  sections: CountryInfoBlock[];
  intro?: string;
  description?: string;
  body?: string;
  paragraphs?: string[];
  seoTitle?: string;
  seoDescription?: string;
  email?: string;
  emailDeliveryVerified?: boolean;
  emailSource?: string;
  phone?: string;
  address?: string;
};

const PAGE_KEYS: Partial<Record<CountryInfoSection, CountryInfoPageKey>> = {
  about: "about",
  contact: "contact",
  info: "information",
  ads: "advertising",
};

export function getCountryInfoPage(
  country: PublicCountry,
  section: CountryInfoSection,
  detailSlug?: string,
): string | CountryInfoPageContent | undefined {
  const locale = country === "at" ? "de-AT" : "de-DE";
  const data = COUNTRY_INFO_CONTENT[locale];
  if (section === "tips") return undefined;
  if (section === "legal") {
    const detailKeys: Record<string, CountryInfoPageKey> = {
      agb: "terms",
      terms: "terms",
      datenschutz: "privacy",
      privacy: "privacy",
      cookies: "cookies",
      "cookie-richtlinien": "cookies",
      nutzungsbedingungen: "terms",
      impressum: "imprint",
      imprint: "imprint",
    };
    if (detailSlug && detailKeys[detailSlug]) return data.pages[detailKeys[detailSlug]];
    const legalKeys: CountryInfoPageKey[] = ["terms", "privacy", "cookies", "imprint"];
    const legalPages = legalKeys.map((key) => data.pages[key]);
    return {
      title: `Rechtliche Informationen für ${data.labels.country}`,
      lead: "Die folgenden Länderhinweise geben den aktuellen Veröffentlichungsstand wieder. Noch offene Betreiberangaben bleiben ausdrücklich als offen gekennzeichnet.",
      sections: legalPages.flatMap((page) => [
        { title: page.title, paragraphs: [page.lead] },
        ...page.sections,
      ]),
    };
  }
  const pageKey = PAGE_KEYS[section];
  if (!pageKey) return undefined;
  const page = data.pages[pageKey];
  return section === "contact"
    ? { ...page, email: data.contact.publicEmail, emailDeliveryVerified: data.contact.emailDeliveryVerified, emailSource: data.contact.emailSource }
    : page;
}
