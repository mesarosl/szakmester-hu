import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, ArrowUpDown, BriefcaseBusiness, BookOpen, Car, ChevronRight, CircleAlert, Compass, House, Mail, MapPin, RotateCcw, Search, ShieldCheck, SlidersHorizontal, Users, Wrench } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { childCategories, parentCategories } from "@/data/country-taxonomy";
import { countryPath, normalizeCountrySection, type PublicCountry } from "@/lib/country-routes";
import { getCategoryKeywords, getCountryCategoryImage, getCountryCategoryLocalization, getCountryParentGroupId, groupCountryCategories, type CategoryLocalization, type CountryCategoryGroup, type CountryCategoryGroupId } from "@/lib/country-category-content";
import { getCountryInfoPage, type CountryInfoPageContent, type CountryInfoSection } from "@/lib/country-info-content";
import { CategoryIcon } from "@/lib/categoryIcons";
import { useCountryPublicFeed, type CountryFeedType, type SafeCountryListing } from "@/hooks/useCountryPublicFeed";
import { mergeCountryQueries } from "@/lib/country-public-query";
import { AT_BUNDESLAENDER, DE_AT_SETTLEMENTS } from "@/lib/de-at-settlements";
import "@/country-parity.css";

type Country = PublicCountry;
type ListingOrder = "newest" | "oldest";
type CountryListingFilters = {
  category: string;
  categoryGroup: string;
  subcategory: string;
  county: string;
  postcode: string;
  street: string;
  city: string;
  order: ListingOrder;
  country: string;
  workType: string;
  workerStatus: string;
};
type ParentCategory = (typeof parentCategories)[number];
type ChildCategory = (typeof childCategories)[number];
type DisplayParent = ParentCategory & { label: string };
type DisplayChild = ChildCategory & { label: string };
type CategoryGroup = CountryCategoryGroup<DisplayParent>;

const parents = parentCategories;
const children = childCategories;

type CatalogSearchResult = {
  parent: ParentCategory;
  child?: ChildCategory;
  label: string;
  localization?: CategoryLocalization;
  group: CountryCategoryGroupId;
};

function isCountryInfoSection(section: string): section is CountryInfoSection {
  return ["about", "tips", "contact", "info", "ads", "legal"].includes(section);
}

function normalizedSearchText(value: string): string {
  return value.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const WORK_TYPE_LABELS: Record<string, string> = {
  full: "Vollzeit",
  part: "Teilzeit",
  occasional: "Gelegentlich",
  side: "Nebenberuflich",
};
const WORKER_STATUS_LABELS: Record<string, string> = {
  other: "Sonstiges",
  student: "Studierend",
  retired: "Im Ruhestand",
};
const workTypeOptions = Object.entries(WORK_TYPE_LABELS);
const workerStatusOptions = Object.entries(WORKER_STATUS_LABELS);
const EMPTY_LISTING_FILTERS: CountryListingFilters = {
  category: "",
  categoryGroup: "",
  subcategory: "",
  county: "",
  postcode: "",
  street: "",
  city: "",
  order: "newest",
  country: "",
  workType: "",
  workerStatus: "",
};

function readCountryListingFilters(search: URLSearchParams, country: Country): CountryListingFilters {
  const category = search.get("category") ?? "";
  const subcategory = search.get("subcategory") ?? "";
  const selectedParent = parents.find((item) => String(item.id) === category);
  return {
    category: selectedParent ? category : "",
    categoryGroup: country === "at" && ["haz", "auto", "egyeb"].includes(search.get("categoryGroup") ?? "")
      ? search.get("categoryGroup")! : "",
    subcategory: selectedParent && children.some((item) =>
      String(item.id) === subcategory && item.parentId === selectedParent.id,
    ) ? subcategory : "",
    county: search.get("county") ?? "",
    postcode: search.get("postcode") ?? "",
    street: search.get("street") ?? "",
    city: search.get("city") ?? "",
    order: search.get("order") === "oldest" ? "oldest" : "newest",
    country: ["AT", "DE"].includes(search.get("country") ?? "") ? search.get("country")! : "",
    workType: workTypeOptions.some(([value]) => value === search.get("workType"))
      ? search.get("workType")! : "",
    workerStatus: workerStatusOptions.some(([value]) => value === search.get("workerStatus"))
      ? search.get("workerStatus")! : "",
  };
}

function localizedWorkType(value?: string): string | undefined {
  return value ? WORK_TYPE_LABELS[value] : undefined;
}

function localizedWorkerStatus(value?: string): string | undefined {
  return value ? WORKER_STATUS_LABELS[value] : undefined;
}

function safeListingImageUrl(value?: string): string | undefined {
  if (!value) return undefined;
  if (value.startsWith("/") && !value.startsWith("//")) {
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    return `${base}${value}`;
  }
  return /^https:\/\//i.test(value) ? value : undefined;
}

function categoryGroupId(item: ParentCategory): CountryCategoryGroupId {
  return getCountryParentGroupId(item.id);
}

function categoryTextMatches(
  label: string,
  localization: CategoryLocalization | undefined,
  query: string,
): boolean {
  const searchable = [
    label,
    localization?.description ?? "",
    localization?.shortDescription ?? "",
    ...getCategoryKeywords(localization),
  ].join(" ");
  return normalizedSearchText(searchable).includes(normalizedSearchText(query.trim()));
}

function buildCategorySearchResults(query: string, country: Country): CatalogSearchResult[] {
  const results: CatalogSearchResult[] = [];
  for (const parent of parents) {
    const parentLabel = parent[country];
    const parentLocalization = getCountryCategoryLocalization(country, "parents", parent.id);
    if (categoryTextMatches(parentLabel, parentLocalization, query)) {
      results.push({
        parent,
        label: parentLabel,
        localization: parentLocalization,
        group: categoryGroupId(parent),
      });
    }
    for (const child of children.filter(candidate => candidate.parentId === parent.id)) {
      const childLabel = child[country];
      const localization = getCountryCategoryLocalization(country, "children", child.id);
      if (categoryTextMatches(childLabel, localization, query)) {
        results.push({ parent, child, label: childLabel, localization, group: categoryGroupId(parent) });
      }
    }
  }
  return results.sort((a, b) => a.label.localeCompare(b.label, country === "at" ? "de-AT" : "de-DE", { sensitivity: "base" }));
}


function assertCatalogueIntegrity() {
  if (parents.length !== 142 || children.length !== 103) {
    throw new Error(`Country catalogue expected 142 parent and 103 child categories; found ${parents.length}/${children.length}`);
  }
  const parentSlugs = new Set(parents.map(item => item.slug));
  const parentIds = new Set(parents.map(item => item.id));
  if (parentSlugs.size !== parents.length) throw new Error("Country catalogue has duplicate parent slugs");
  if (parentIds.size !== parents.length) throw new Error("Country catalogue has duplicate parent IDs");
  if (new Set(children.map(item => item.slug)).size !== children.length) throw new Error("Country catalogue has duplicate child slugs");
  if (new Set(children.map(item => item.id)).size !== children.length) throw new Error("Country catalogue has duplicate child IDs");
  if (children.some(item => !parentIds.has(item.parentId))) throw new Error("Country catalogue child references an unknown parent ID");
  if ([...parents, ...children].some(item => !item.de || !item.at || !item.slug)) throw new Error("Country catalogue contains an empty market label or slug");
}

assertCatalogueIntegrity();

function buildGroups(country: Country): CategoryGroup[] {
  return groupCountryCategories(parents, country).map(group => ({
    ...group,
    items: group.items.map(item => ({ ...item, label: item[country] })),
  }));
}

function localizedSlug(label: string, id: number) {
  const readable = label
    .toLocaleLowerCase("de")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${readable || "gewerk"}--${id}`;
}

export function parentPathSlug(item: ParentCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

export function childPathSlug(item: ChildCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

const COPY = {
  at: {
    country: "Österreich", countryCode: "AT", heading: "Gute Arbeit beginnt mit dem richtigen Fachbetrieb.",
    intro: "Fachbetriebssuche, Aufträge und Arbeitsuchendenprofile für Österreich – mit regionalen Filtern, Gewerken und persönlichen Kontoeinstellungen.",
    search: "Fachbetrieb suchen", categories: "Gewerke entdecken", jobs: "Aufträge & Jobs", workers: "Arbeitssuchende",
    homeLine: "Von Wien bis Vorarlberg – Gewerke und Informationen für Österreich.",
    unavailable: "Für diese Auswahl gibt es derzeit keine freigegebenen Einträge.", detail: "Öffentliche Profile und Anzeigen erscheinen nach Prüfung und Freigabe.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der österreichische Gewerke-Katalog umfasst lokal bezeichnete Kategorien, Unterkategorien und redaktionell hinterlegte Beschreibungen.",
    jobsIntro: "Durchsuchen Sie Aufträge und Jobangebote in Österreich. Filtern Sie nach Gewerk und Einsatzort und öffnen Sie passende Einträge für weitere Details.",
    workerIntro: "Finden Sie Arbeitsuchendenprofile in Österreich nach Gewerk, Region und Verfügbarkeit.",
    registerNote: "Erstellen Sie ein Konto, um Profilangaben zu verwalten. Öffentliche Angaben werden erst nach Prüfung freigegeben.",
    prices: "Tarife und Leistungen finden Sie in der aktuellen Länderübersicht. Es werden keine Umrechnungen oder zusätzlichen Preise angenommen.",
    contact: "Kontaktieren Sie uns für allgemeine Fragen zur Plattform.",
    button: "Österreich entdecken", locale: "de-AT",
  },
  de: {
    country: "Deutschland", countryCode: "DE", heading: "Finden Sie den passenden Fachbetrieb für Ihr Vorhaben.",
    intro: "Fachbetriebssuche, Aufträge und Arbeitsuchendenprofile für Deutschland – mit regionalen Filtern, Gewerken und persönlichen Kontoeinstellungen.",
    search: "Fachbetrieb finden", categories: "Gewerke entdecken", jobs: "Aufträge & Stellen", workers: "Arbeitssuchende",
    homeLine: "Von Hamburg bis München – Gewerke und Informationen für Deutschland.",
    unavailable: "Für diese Auswahl gibt es derzeit keine freigegebenen Einträge.", detail: "Öffentliche Profile und Anzeigen erscheinen nach Prüfung und Freigabe.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der deutsche Gewerke-Katalog umfasst lokal bezeichnete Kategorien, Unterkategorien und redaktionell hinterlegte Beschreibungen.",
    jobsIntro: "Durchsuchen Sie Aufträge und Stellenangebote in Deutschland. Filtern Sie nach Gewerk und Einsatzort und öffnen Sie passende Einträge für weitere Details.",
    workerIntro: "Finden Sie Arbeitsuchendenprofile in Deutschland nach Gewerk, Region und Verfügbarkeit.",
    registerNote: "Erstellen Sie ein Konto, um Profilangaben zu verwalten. Öffentliche Angaben werden erst nach Prüfung freigegeben.",
    prices: "Tarife und Leistungen finden Sie in der aktuellen Länderübersicht. Es werden keine Umrechnungen oder zusätzlichen Preise angenommen.",
    contact: "Kontaktieren Sie uns für allgemeine Fragen zur Plattform.",
    button: "Deutschland entdecken", locale: "de-DE",
  },
} as const;
type CountryCopy = typeof COPY.de | typeof COPY.at;

function scoped(country: Country, path: string) {
  return countryPath(country, path);
}

function NotReady({ title, detail, country }: { title: string; detail: string; country: Country }) {
  return (
    <section className="rounded-2xl border border-[#dce4e8] bg-white px-6 py-9 shadow-[0_12px_35px_rgba(24,43,55,.05)]" role="status" data-testid="status-public-content">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-[#1e3a8a]"><CircleAlert aria-hidden="true" /></span>
        <h2 className="text-xl font-bold text-[#0f1f4a]">{title}</h2>
        <p className="mt-2 leading-7 text-[#64748b]">{detail}</p>
        <Link href={scoped(country, "/categories")} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]" data-testid="link-view-categories">
          Gewerke ansehen <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function CountryPublicPages() {
  const [location, setLocation] = useLocation();
  const browserSearch = useSearch();
  const routeSearch = useMemo(() => mergeCountryQueries(location, browserSearch), [location, browserSearch]);
  const country: Country = location.startsWith("/at") ? "at" : "de";
  const text = COPY[country];
  const segments = location.split("?")[0].split("/").filter(Boolean);
  const rawSection = segments[1] ?? "home";
  const section = normalizeCountrySection(rawSection);
  const isPricePage = rawSection === "preise";
  const slug = segments[2] ?? "";
  const subslug = segments[3] ?? "";
  const isListingsSection = section === "masters-search" || section === "jobs" || section === "worker-search";
  const isRolePage = section === "info" && ["fachkraefte", "arbeitssuche", "auftrag"].includes(slug);
  const isServicePage = section === "meisteranzeigen" || section === "webshop";
  const roleTitle = slug === "fachkraefte" ? "Für Fachkräfte" : slug === "arbeitssuche" ? "Für Arbeitssuchende" : slug === "auftrag" ? "Für Auftraggeber" : "";
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [listingFilters, setListingFilters] = useState<CountryListingFilters>(EMPTY_LISTING_FILTERS);
  const [workerProfessionMode, setWorkerProfessionMode] = useState<"desired" | "experience">("desired");
  useEffect(() => {
    const requestedCategory = routeSearch.get("category") ?? "";
    const categoryIsListingFilter = parents.some((item) => String(item.id) === requestedCategory);
    const legacySearch = section === "categories" || !isListingsSection || !categoryIsListingFilter
      ? routeSearch.get("category") ?? ""
      : "";
    setQuery(routeSearch.get("q") ?? legacySearch);
    setRegion(routeSearch.get("region") ?? "");
    setListingFilters(isListingsSection ? readCountryListingFilters(routeSearch, country) : EMPTY_LISTING_FILTERS);
    setWorkerProfessionMode(routeSearch.get("professionMode") === "experience" ? "experience" : "desired");
  }, [routeSearch, section, isListingsSection, country]);
  useEffect(() => {
    const workerWindow = window as Window & { PublicWorkerSearchModeEvent?: (mode: string) => void };
    workerWindow.PublicWorkerSearchModeEvent = (mode) => setWorkerProfessionMode(mode === "experience" ? "experience" : "desired");
    return () => { delete workerWindow.PublicWorkerSearchModeEvent; };
  }, []);
  const categories = useMemo(() => buildGroups(country), [country]);
  const feedType: CountryFeedType = section === "jobs" ? "jobs" : section === "worker-search" ? "workers" : "masters";
  const requestedListingId = isListingsSection && routeSearch.has("id") ? routeSearch.get("id") ?? "" : undefined;
  const validRequestedListingId = requestedListingId !== undefined && /^[1-9]\d{0,17}$/.test(requestedListingId);
  const feed = useCountryPublicFeed(country, feedType, isListingsSection);
  const detailListing = validRequestedListingId && !feed.isLoading && !feed.error
    ? feed.items.find(item => item.id === requestedListingId)
    : undefined;
  const filteredListings = useMemo(() => {
    const queryNeedle = normalizedSearchText(query.trim());
    const regionNeedle = normalizedSearchText(region.trim());
    return feed.items.filter(item => {
      const textContent = normalizedSearchText([
        item.title, item.category ?? "", item.subcategory ?? "", item.summary ?? "",
        localizedWorkType(item.workType) ?? "", localizedWorkerStatus(item.workerStatus) ?? "", ...item.skills,
      ].join(" "));
      const locationContent = normalizedSearchText([item.city ?? "", item.county ?? ""].join(" "));
      const listingCategory = listingFilters.category
        ? parents.find((parent) => String(parent.id) === listingFilters.category)
        : undefined;
      const listingSubcategory = listingFilters.subcategory && listingCategory
        ? children.find((child) =>
          String(child.id) === listingFilters.subcategory && child.parentId === listingCategory.id,
        )
        : undefined;
      const categoryNeedle = listingCategory ? normalizedSearchText(listingCategory[country]) : "";
      const subcategoryNeedle = listingSubcategory ? normalizedSearchText(listingSubcategory[country]) : "";
       const professionText = workerProfessionMode === "experience"
         ? normalizedSearchText([item.skills.join(" "), item.summary ?? "", item.title].join(" "))
         : normalizedSearchText([item.category ?? "", item.subcategory ?? "", item.title, item.summary ?? ""].join(" "));
        const groupLabels = country === "at" && listingFilters.categoryGroup
          ? parents
            .filter((parent) => getCountryParentGroupId(parent.id) === listingFilters.categoryGroup)
            .map((parent) => normalizedSearchText(parent[country]))
          : [];
       return (!queryNeedle || textContent.includes(queryNeedle)) &&
        (!regionNeedle || locationContent.includes(regionNeedle)) &&
         (country !== "at" || !listingFilters.categoryGroup || groupLabels.some(label => professionText.includes(label))) &&
         (!categoryNeedle || professionText.includes(categoryNeedle)) &&
         (!subcategoryNeedle || professionText.includes(subcategoryNeedle)) &&
        (!listingFilters.county || normalizedSearchText(item.county ?? "") === normalizedSearchText(listingFilters.county)) &&
        (!listingFilters.city || normalizedSearchText(item.city ?? "").includes(normalizedSearchText(listingFilters.city))) &&
        (feedType !== "workers" || !listingFilters.country || listingFilters.country === country.toUpperCase()) &&
        (feedType !== "workers" || !listingFilters.workType || item.workType === listingFilters.workType) &&
        (feedType !== "workers" || !listingFilters.workerStatus || item.workerStatus === listingFilters.workerStatus);
    });
  }, [feed.items, query, region, listingFilters, country, feedType, workerProfessionMode]);
  const category = parents.find(item => item.slug === slug || parentPathSlug(item, country) === slug);
  const categoryLabel = category?.[country] ?? "";
  const parentGroup = categories.find(group => group.items.some(item => item.id === category?.id));
  const categoryGroup = parentGroup?.label ?? "";
  const parentLocalization = category ? getCountryCategoryLocalization(country, "parents", category.id) : undefined;
  const subcategories: DisplayChild[] = category
    ? children
      .filter(item => item.parentId === category.id)
      .map(item => ({ ...item, label: item[country] }))
      .sort((a, b) => a.label.localeCompare(b.label, country === "at" ? "de-AT" : "de-DE", { sensitivity: "base" }))
    : [];
  const subcategory = category ? subcategories.find(item => item.slug === subslug || childPathSlug(item, country) === subslug) : undefined;
  const childLocalization = subcategory ? getCountryCategoryLocalization(country, "children", subcategory.id) : undefined;
  const detailLocalization = childLocalization ?? parentLocalization;
  const canonicalPath = section === "categories" && category
    ? scoped(country, `/categories/${parentPathSlug(category, country)}${subcategory ? `/${childPathSlug(subcategory, country)}` : ""}`)
    : isListingsSection && validRequestedListingId
      ? scoped(country, `/${section}?id=${encodeURIComponent(requestedListingId!)}`)
    : isPricePage
      ? scoped(country, "/preise")
    : section === "home"
      ? `/${country}`
      : scoped(country, `/${section}${slug ? `/${slug}` : ""}${subslug ? `/${subslug}` : ""}`);
  const infoPage = isCountryInfoSection(section) ? getCountryInfoPage(country, section, slug) : undefined;
  const infoPageTitle = isRolePage ? roleTitle : typeof infoPage === "string" ? undefined : infoPage?.title;
  const infoPageSeoTitle = isRolePage ? roleTitle : typeof infoPage === "string" ? undefined : infoPage?.seoTitle;
  const infoPageSeoDescription = isRolePage ? `Informationen und Kontozugang für ${roleTitle.toLocaleLowerCase("de")} in ${text.country}.` : typeof infoPage === "string" ? undefined : infoPage?.seoDescription;
  const infoPageLead = typeof infoPage === "string" ? infoPage : infoPage?.lead ?? infoPage?.intro;
  const title = section === "categories" ? "Gewerke und Kategorien" :
    section === "masters-search" ? "Fachbetriebssuche" :
    section === "jobs" ? text.jobs : section === "worker-search" ? text.workers :
    isRolePage ? roleTitle :
    section === "meisteranzeigen" ? "Meisteranzeigen" : section === "webshop" ? "Online-Marktplatz und Vermietung" :
    section === "ads" ? isPricePage ? "Preise & Werbemöglichkeiten" : infoPageTitle ?? text.ads : section === "info" ? infoPageTitle ?? text.info :
    section === "about" ? infoPageTitle ?? "Über Fachmeister" :
    section === "tips" ? infoPageTitle ?? "Tipps & Tricks" :
    section === "contact" ? infoPageTitle ?? "Kontakt" :
    section === "legal" ? infoPageTitle ?? "Rechtliche Informationen" : "Fachmeister";
  const detailLabel = subcategory?.label ?? categoryLabel;
  const seoTitle = detailLocalization?.seoTitle
    ? `${detailLocalization.seoTitle} | Fachmeister`
    : infoPageSeoTitle
      ? `${infoPageSeoTitle} | Fachmeister`
      : infoPageTitle
        ? `${infoPageTitle} | Fachmeister`
    : detailLabel
      ? `${detailLabel} in ${text.country} | Fachmeister`
      : `${title} in ${text.country} | Fachmeister`;
  const seoDescription = detailLocalization?.seoDescription
    ?? detailLocalization?.shortDescription
    ?? detailLocalization?.lead
    ?? infoPageSeoDescription
    ?? infoPageLead
    ?? (detailLabel
      ? `${detailLabel}: Informationen aus dem veröffentlichten Gewerke-Katalog für ${text.country}.`
      : `${title} für ${text.country}. Öffentliche Informationen und vorhandene Gewerke; Einträge erscheinen erst nach redaktioneller Freigabe.`);
  const seoKeywords = getCategoryKeywords(detailLocalization).join(", ");
  const listingKind = feedType === "masters" ? "Fachbetrieb" : feedType === "jobs" ? "Auftrag" : "Gesuch";
  const pageSeoTitle = detailListing
    ? `${detailListing.title} – ${listingKind} in ${text.country} | Fachmeister`
    : seoTitle;
  const pageSeoDescription = detailListing?.summary
    ?? (detailListing ? `${detailListing.title}: freigegebener öffentlicher ${listingKind.toLocaleLowerCase("de")} für ${text.country}.` : seoDescription);

  useSeo({
    title: pageSeoTitle,
    description: pageSeoDescription,
    keywords: seoKeywords || undefined,
    canonical: canonicalPath,
    noindex: requestedListingId !== undefined && !detailListing,
  });

  const appendFilterState = (params: URLSearchParams, destinationCountry: Country = country) => {
    if (listingFilters.category) params.set("category", listingFilters.category);
    if (country === "at" && listingFilters.categoryGroup) params.set("categoryGroup", listingFilters.categoryGroup);
    if (listingFilters.subcategory) params.set("subcategory", listingFilters.subcategory);
    if (listingFilters.county) params.set("county", listingFilters.county);
    if (listingFilters.postcode) params.set("postcode", listingFilters.postcode);
    if (listingFilters.street) params.set("street", listingFilters.street);
    if (listingFilters.city) params.set("city", listingFilters.city);
    if (listingFilters.order !== "newest") params.set("order", listingFilters.order);
    if (listingFilters.country) {
      params.set(
        "country",
        listingFilters.country === country.toUpperCase() ? destinationCountry.toUpperCase() : listingFilters.country,
      );
    }
    if (listingFilters.workType) params.set("workType", listingFilters.workType);
    if (listingFilters.workerStatus) params.set("workerStatus", listingFilters.workerStatus);
  };
  const appendCurrentSearch = (params: URLSearchParams, destinationCountry: Country = country) => {
    if (query.trim()) params.set("q", query.trim());
    if (region.trim()) params.set("region", region.trim());
    if (isListingsSection) appendFilterState(params, destinationCountry);
  };
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    appendCurrentSearch(params);
    const destination = isListingsSection ? `/${section}` : "/masters-search";
    setLocation(`${scoped(country, destination)}${params.size ? `?${params.toString()}` : ""}`);
  };
  const submitListingFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    appendCurrentSearch(params);
    setLocation(`${scoped(country, `/${section}`)}${params.size ? `?${params.toString()}` : ""}`);
  };
  const resetListingFilters = () => {
    setQuery("");
    setRegion("");
    setListingFilters(EMPTY_LISTING_FILTERS);
    setLocation(scoped(country, `/${section}`));
  };
  const updateListingFilter = (key: keyof CountryListingFilters, value: string) => {
    setListingFilters((current) => {
      if (key === "category") return { ...current, category: value, categoryGroup: "", subcategory: "" };
      if (key === "categoryGroup") return { ...current, category: "", categoryGroup: value, subcategory: "" };
      if (key === "subcategory") return { ...current, subcategory: value };
      if (key === "county") return { ...current, county: value };
      if (key === "postcode") return { ...current, postcode: value };
      if (key === "street") return { ...current, street: value };
      if (key === "city") return { ...current, city: value };
      if (key === "order") return { ...current, order: value === "oldest" ? "oldest" : "newest" };
      if (key === "country") return { ...current, country: value };
      if (key === "workType") return { ...current, workType: value };
      if (key === "workerStatus") return { ...current, workerStatus: value };
      return current;
    });
  };
  const listingUrl = (id?: string) => {
    const params = new URLSearchParams(routeSearch);
    for (const key of ["q", "category", "subcategory", "region", "county", "postcode", "street", "city", "order", "country", "workType", "workerStatus", "id"]) {
      params.delete(key);
    }
    if (country === "at") params.delete("categoryGroup");
    appendCurrentSearch(params);
    if (id) params.set("id", id);
    const search = params.toString();
    return scoped(country, `/${section}${search ? `?${search}` : ""}`);
  };
  const hasActiveListingFilters = Boolean(
    query.trim() || region.trim() || listingFilters.category || listingFilters.categoryGroup || listingFilters.subcategory ||
    listingFilters.county || listingFilters.city ||
    listingFilters.country || listingFilters.workType || listingFilters.workerStatus ||
    (section === "jobs" && listingFilters.order !== "newest"),
  );
  const hasFiltersToReset = hasActiveListingFilters ||
    Boolean(listingFilters.postcode.trim() || listingFilters.street.trim());

  const searchResults = section === "categories" && !slug && query.trim()
    ? buildCategorySearchResults(query, country)
    : [];
  const heroHeading = section === "categories" && detailLabel ? detailLabel :
    section === "masters-search" ? "Fachbetriebssuche" :
    section === "home" ? text.heading : title;
  const roleIntros: Record<string, string> = {
    fachkraefte: `Fachbetriebe in ${text.country}: Profilangaben, Anzeigen und fachliche Informationen.`,
    arbeitssuche: `Arbeitsuchende in ${text.country}: Suche, Berufswerkzeuge und private Testergebnisse.`,
    auftrag: `Informationen für Auftraggeber in ${text.country}. Neue Aufträge können derzeit nicht öffentlich eingereicht werden.`,
  };
  const heroIntro = isRolePage ? roleIntros[slug]
    : detailLabel && section === "categories"
    ? detailLocalization?.shortDescription ?? detailLocalization?.lead ?? text.homeLine
    : infoPageLead ?? (section === "home" ? text.intro : text.homeLine);
  const showHeroSearch = section === "home" || (section === "categories" && !slug);
  const heroBackHref = section === "categories" && slug
    ? countryPath(country, subslug && category ? `/categories/${parentPathSlug(category, country)}` : "/categories")
    : isListingsSection ? countryPath(country, "/categories")
    : section === "home" ? undefined
    : countryPath(country, "/");
  const heroBackLabel = section === "categories" && slug
    ? subslug && category ? categoryLabel : "Alle Gewerke"
    : isListingsSection ? "Kategorien durchsuchen"
    : "Zur Startseite";

  return (
    <main className={`country-public-main min-h-[70vh] bg-[#f8fafc] text-[#0f1f4a]${section === "worker-search" ? " worker-search" : ""}${country === "at" ? " country-public-main--at" : ""}`}>
      {section !== "worker-search" && <section className={`country-public-hero country-public-hero--${section}${section === "jobs" ? " job-live__hero" : ""} relative overflow-hidden bg-[#0f1f4a] text-white`}>
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-20">
          <div className="min-w-0">
            {heroBackHref && <Link href={heroBackHref} className="country-public-back"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />{heroBackLabel}</Link>}
            <p className="country-public-eyebrow"><span /> FACHMEISTER.EU <i /> {section === "jobs" ? "AUFTRÄGE & JOBS" : section === "worker-search" ? "ARBEITSSUCHENDE" : section === "masters-search" ? "FACHBETRIEBE" : section === "categories" ? "GEWERKE" : text.country.toLocaleUpperCase("de")}</p>
            <h1 className="min-w-0 max-w-3xl [overflow-wrap:anywhere]">{section === "masters-search" ? <>Den passenden Fachbetrieb<br /><em>in Ihrer Nähe finden.</em></> : section === "jobs" ? <>Der nächste Auftrag<br /><em>beginnt mit Details.</em></> : section === "worker-search" ? <>Finden Sie<br /><em>passende Fachkräfte.</em></> : heroHeading}</h1>
            <p className="country-public-hero__lead">{section === "masters-search"
              ? `Wählen Sie ein Gewerk und eine Region. Öffentliche Fachbetriebsprofile für ${text.country} werden erst nach Prüfung freigeschaltet.`
              : section === "jobs"
                ? `Finden Sie veröffentlichte Aufträge nach Gewerk und Einsatzgebiet. Prüfen Sie Umfang, Ort und Zeitraum, bevor Sie Kontakt aufnehmen.`
                  : heroIntro}</p>
            {showHeroSearch && <form onSubmit={submitSearch} className="mt-8 grid gap-2 rounded-xl bg-white p-2 shadow-xl sm:grid-cols-[1fr_1fr_auto]" role="search" aria-label={`Suche in ${text.country}`}>
              <label className="flex items-center gap-2 px-3">
                <Search className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
                <span className="sr-only">{text.search}</span>
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Gewerk oder Tätigkeit" className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#0f1f4a] outline-none placeholder:text-[#94a3b8]" data-testid="input-trade-search" />
              </label>
              <label className="flex items-center gap-2 border-t border-[#e9eeeb] px-3 sm:border-l sm:border-t-0">
                <MapPin className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
                <span className="sr-only">{text.regional}</span>
                <input value={region} onChange={e => setRegion(e.target.value)} placeholder={text.regional} className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#0f1f4a] outline-none placeholder:text-[#94a3b8]" data-testid="input-region-search" />
              </label>
              <button className="min-h-11 rounded-lg bg-[#f97316] px-5 text-sm font-bold text-white hover:bg-[#ea580c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]" data-testid="button-search">{text.submit}</button>
            </form>}
            {showHeroSearch && <p className="mt-3 text-xs text-slate-300">{text.registerNote}</p>}
          </div>
          <div className="hidden md:block">
            {isListingsSection ? <div className={`country-search-drawing country-search-drawing--${section}`} aria-hidden="true"><span className="country-search-drawing__grid" /><span className="country-search-drawing__ring country-search-drawing__ring--outer" /><span className="country-search-drawing__ring country-search-drawing__ring--inner" /><span className="country-search-drawing__mark">{section === "jobs" ? "02 / JOBS" : section === "worker-search" ? "03 / PROFIL" : "01 / SUCHE"}</span><span className="country-search-drawing__caption">GEPRÜFT. REGIONAL. TRANSPARENT.</span></div>
              : <div className="country-public-art"><img src={`${import.meta.env.BASE_URL}images/country-hero-masters.jpg`} alt="" /><span>{section === "categories" ? <>Gewerke.<br/>Regional gedacht.</> : section === "ads" ? "Information.<br/>Klar kommuniziert." : "Handwerk.<br/>Regional gedacht."}</span></div>}
          </div>
        </div>
      </section>}

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
            <nav aria-label="Breadcrumb" className="country-breadcrumb"><Link href={countryPath(country, "/")}>Startseite</Link>{section !== "home" && <><ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /><Link href={countryPath(country, section === "categories" ? "/categories" : isRolePage ? "/info" : `/${section}`)}>{section === "categories" ? text.categories : isRolePage ? text.info : title}</Link></>}{section === "categories" && slug && category && <><ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /><span>{subcategory?.label ?? categoryLabel}</span></>}{isRolePage && slug && <><ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /><span>{title}</span></>}</nav>

        {section === "home" && <>
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Wrench, title: text.categories, description: text.categoriesIntro, href: "/categories" },
              { icon: BriefcaseBusiness, title: text.jobs, description: text.jobsIntro, href: "/jobs" },
              { icon: Users, title: text.workers, description: text.workerIntro, href: "/worker-search" },
            ].map(({ icon: Icon, title: cardTitle, description, href }) => <Link key={href} href={scoped(country, href)} className="group rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-[0_5px_20px_rgba(24,43,55,.035)] hover:-translate-y-0.5 hover:shadow-lg" data-testid={`card-country-${href.slice(1)}`}><Icon className="mb-5 h-5 w-5 text-[#f97316]" aria-hidden="true" /><h2 className="font-bold">{cardTitle}</h2><p className="mt-2 text-sm leading-6 text-[#64748b]">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1e3a8a]">Öffnen <ChevronRight className="h-4 w-4" aria-hidden="true" /></span></Link>)}
          </div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Der Überblick</p><h2 className="mt-1 text-2xl font-semibold">{text.categories}</h2></div><Link href={scoped(country, "/categories")} className="inline-flex items-center gap-2 text-sm font-bold text-[#1e3a8a]">Alle Gewerke <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
          <CategoryGroups groups={categories.map(group => ({ ...group, items: group.items.slice(0, 5) }))} country={country} />
          <div className="mt-10 grid gap-5 rounded-xl bg-[#eff6ff] p-6 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">Ein transparenter Start</p><h2 className="mt-1 text-xl font-semibold">Noch im Aufbau – ohne erfundene Profile oder Kennzahlen.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#475569]">Kategorien sind zum Stöbern da. Inserate, Profile und Anmeldungen erscheinen erst, wenn sie für diesen Markt geprüft und freigegeben sind.</p></div><Link href={scoped(country, "/info")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#1e3a8a] px-4 text-sm font-bold text-[#1e3a8a] hover:bg-white">Mehr erfahren <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
        </>}

        {section === "categories" && !slug && <section className="country-category-index">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Katalog</p>
          <h2 className="mt-2 text-3xl font-semibold">{text.categories}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-[#64748b]">{text.categoriesIntro}</p>
          <p className="mt-3 text-sm font-semibold text-[#1e3a8a]" data-testid="text-taxonomy-count">{parents.length} Gewerke · {children.length} Unterkategorien</p>
          <label className="mt-7 flex max-w-xl items-center gap-3 rounded-lg border border-[#dbe3ed] bg-white px-4">
            <Search className="h-4 w-4 text-[#1e3a8a]" aria-hidden="true" /><span className="sr-only">Gewerk suchen</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Gewerk filtern…" className="h-12 flex-1 bg-transparent text-sm outline-none" data-testid="input-filter-categories" />
          </label>
          {query && <p className="mt-3 text-sm text-[#64748b]" role="status">{searchResults.length} passende Katalogeinträge</p>}
          {query ? (
            <CatalogSearchResults country={country} results={searchResults} query={query} />
          ) : (
            <div className="mt-8 space-y-10">{categories.map(group => (
              <CategoryGroups key={group.id} groups={[group]} country={country} />
            ))}</div>
          )}
        </section>}

        {section === "categories" && slug && !subslug && category && <section className="country-category-detail">
          <div className="country-category-detail__layout">
          <div className="overflow-hidden rounded-xl border border-[#dfe6e1] bg-white">
            <CountryCategoryImage
              src={getCountryCategoryImage(category.slug, parentGroup?.id ?? "egyeb", parentLocalization?.image)}
              fallbackSrc={getCountryCategoryImage(category.slug, parentGroup?.id ?? "egyeb")}
              alt={`${categoryLabel} in ${text.country}`}
              label={categoryLabel}
              iconId={category.slug}
            />
            <div className="p-6 md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">{categoryGroup}</p>
            <h2 className="mt-2 text-3xl font-semibold">Über {categoryLabel}</h2>
            {parentLocalization?.description
              ? <div className="mt-4 max-w-3xl whitespace-pre-line leading-7 text-[#64748b]">{parentLocalization.description}</div>
              : <MissingLocalizedDescription />}
            {getCategoryKeywords(parentLocalization).length > 0 && <div className="mt-5 flex flex-wrap gap-2" aria-label="Schlagwörter">{getCategoryKeywords(parentLocalization).map(keyword => <span key={keyword} className="rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#1e3a8a]">{keyword}</span>)}</div>}
            <div className="mt-8 border-t border-[#e2e8f0] pt-6">
              <h3 className="font-bold">Unterkategorien <span className="text-sm font-medium text-[#64748b]">({subcategories.length})</span></h3>
              {subcategories.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">{subcategories.map(item => {
                const localized = getCountryCategoryLocalization(country, "children", item.id);
                return <li key={item.id}>
                <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}/${childPathSlug(item, country)}`)} className="flex min-h-14 flex-col justify-center rounded-lg bg-[#eff6ff] px-4 py-3 text-sm font-semibold text-[#1e3a8a] hover:bg-[#dbeafe]" data-testid={`link-subcategory-${item.id}`}><span className="flex items-center justify-between gap-3">{item.label}<ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" /></span>{(localized?.shortDescription || localized?.lead) && <span className="mt-1 text-xs font-normal leading-5 text-[#64748b]">{localized.shortDescription ?? localized.lead}</span>}</Link>
                </li>; })}</ul> : <p className="mt-2 text-sm leading-6 text-[#64748b]">Für dieses Gewerk sind im veröffentlichten Katalog keine Unterkategorien gelistet.</p>}
            </div>
            <Link href={scoped(country, `/masters-search?q=${encodeURIComponent(categoryLabel)}`)} className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a]">Fachbetriebe suchen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
          <aside className="country-category-context">
            <span className="country-editorial-kicker">{text.country} · Gewerk</span>
            <h3>In diesem Gewerk</h3>
            <p>{subcategories.length} veröffentlichte Unterkategorien im Katalog.</p>
            <Link href={scoped(country, `/masters-search?q=${encodeURIComponent(categoryLabel)}`)} className="country-category-context__action">Fachbetriebe suchen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <div className="country-category-context__meta"><span>Katalogeintrag</span><strong>{categoryLabel}</strong><span>Regionale Profile</span><strong>Nur nach Freigabe</strong></div>
            <Link href={scoped(country, "/categories")} className="country-text-link"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />Alle Gewerke</Link>
          </aside>
          </div>
        </section>}

        {section === "categories" && slug && subslug && category && subcategory && <section className="country-category-detail">
          <div className="country-category-detail__layout">
          <div className="overflow-hidden rounded-xl border border-[#dfe6e1] bg-white">
            <CountryCategoryImage
              src={getCountryCategoryImage(category.slug, parentGroup?.id ?? "egyeb", childLocalization?.image ?? parentLocalization?.image)}
              fallbackSrc={getCountryCategoryImage(category.slug, parentGroup?.id ?? "egyeb")}
              alt={`${subcategory.label} in ${text.country}`}
              label={subcategory.label}
              iconId={category.slug}
            />
            <div className="p-6 md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-[#f97316]">{categoryGroup}</p>
            <h2 className="mt-2 text-3xl font-semibold">Über {subcategory.label}</h2>
            <p className="mt-2 text-sm text-[#64748b]">Oberkategorie: <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}`)} className="font-semibold text-[#1e3a8a] underline underline-offset-2">{categoryLabel}</Link></p>
            {childLocalization?.description
              ? <div className="mt-4 max-w-3xl whitespace-pre-line leading-7 text-[#64748b]">{childLocalization.description}</div>
              : <MissingLocalizedDescription />}
            {getCategoryKeywords(childLocalization).length > 0 && <div className="mt-5 flex flex-wrap gap-2" aria-label="Schlagwörter">{getCategoryKeywords(childLocalization).map(keyword => <span key={keyword} className="rounded-full bg-[#eff6ff] px-3 py-1 text-xs font-semibold text-[#1e3a8a]">{keyword}</span>)}</div>}
            <Link href={scoped(country, `/masters-search?q=${encodeURIComponent(subcategory.label)}`)} className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a]">Fachbetriebe suchen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
          <aside className="country-category-context">
            <span className="country-editorial-kicker">Unterkategorie</span><h3>{subcategory.label}</h3>
            <p>Dieses Thema gehört zum Gewerk <strong>{categoryLabel}</strong> in {text.country}.</p>
            <Link href={scoped(country, `/masters-search?q=${encodeURIComponent(subcategory.label)}`)} className="country-category-context__action">Fachbetriebe suchen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <div className="country-category-context__meta"><span>Oberkategorie</span><Link href={scoped(country, `/categories/${parentPathSlug(category, country)}`)}>{categoryLabel} ↗</Link><span>Weitere Unterkategorien</span><strong>{subcategories.length - 1} im Katalog</strong></div>
            <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}`)} className="country-text-link"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />Zur Oberkategorie</Link>
          </aside>
          </div>
        </section>}

        {section === "categories" && slug && (!category || (subslug && !subcategory)) && <div className="max-w-4xl"><NotReady country={country} title="Kategorie nicht gefunden" detail="Diese Bezeichnung ist im veröffentlichten Katalog nicht enthalten." /></div>}
        {isListingsSection && <CountryListingsPage
          type={feedType}
          country={country}
          items={filteredListings}
          feedItems={feed.items}
          total={feed.total}
          submissionsPaused={feed.submissionsPaused}
          isLoading={feed.isLoading}
          error={feed.error}
          onRetry={feed.retry}
          query={query}
          region={region}
          onQueryChange={setQuery}
          onRegionChange={setRegion}
          categories={categories}
          filters={listingFilters}
          onFilterChange={updateListingFilter}
          onSubmitFilters={submitListingFilters}
          onResetFilters={resetListingFilters}
          hasActiveFilters={hasActiveListingFilters}
          hasFiltersToReset={hasFiltersToReset}
          detailItems={feed.items}
          detailId={requestedListingId}
          backHref={listingUrl()}
          detailHref={listingUrl}
          text={text}
        />}
        {isCountryInfoSection(section) && <CountryEditorialPage country={country} section={section} detailSlug={slug} content={infoPage} title={title} leadAtHero={Boolean(infoPageLead)} fallback={{ intro: text.intro, prices: text.prices, contact: text.contact, registerNote: text.registerNote }} />}
        {isServicePage && <CountryServiceLauncher country={country} section={section} countryName={text.country} />}
        {!["home", "categories", "masters-search", "jobs", "worker-search", "about", "tips", "contact", "ads", "info", "legal", "meisteranzeigen", "webshop"].includes(section) && <NotReady country={country} title="Diese Seite ist nicht verfügbar" detail="Der angeforderte Bereich ist nicht Teil der veröffentlichten Länder-Navigation." />}
      </div>
    </main>
  );
}

function CategoryGroups({ groups, country }: { groups: CategoryGroup[]; country: Country }) {
  const groupIcons = { haz: House, auto: Car, egyeb: BookOpen };
  return <div className="grid gap-6 lg:grid-cols-3">{groups.map(group => {
    const GroupIcon = groupIcons[group.id];
    return <section key={group.id} className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-[0_5px_20px_rgba(24,43,55,.035)]">
      <header className="flex items-center gap-3 border-b border-[#e2e8f0] bg-[#eff6ff] px-5 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#1e3a8a]"><GroupIcon className="h-5 w-5" aria-hidden="true" /></span>
        <div><h3 className="font-bold text-[#0f1f4a]">{group.label}</h3><p className="mt-0.5 text-xs text-[#64748b]">{group.items.length} Gewerke im Katalog</p></div>
      </header>
      <ul className="divide-y divide-[#f1f5f9] px-3 py-2">{group.items.map(item => {
        const localization = getCountryCategoryLocalization(country, "parents", item.id);
        const childCount = children.filter(child => child.parentId === item.id).length;
        return <li key={item.id}>
          <Link href={scoped(country, `/categories/${parentPathSlug(item, country)}`)} className="group flex min-h-14 items-center gap-3 rounded-lg px-3 py-2 hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-[#1e3a8a]" data-testid={`link-category-${item.id}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff]"><CategoryIcon id={item.slug} label={item.label} size={19} stroke="#1e3a8a" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-[#334155] group-hover:text-[#1e3a8a]">{item.label}</span>{(localization?.shortDescription || localization?.lead) && <span className="mt-0.5 block line-clamp-2 text-xs leading-5 text-[#64748b]">{localization.shortDescription ?? localization.lead}</span>}</span>
            <span className="flex shrink-0 items-center gap-1 text-[11px] text-[#94a3b8]">{childCount > 0 ? childCount : ""}<ChevronRight className="h-4 w-4" aria-hidden="true" /></span>
          </Link>
        </li>;
      })}</ul>
    </section>;
  })}</div>;
}

function MissingLocalizedDescription() {
  return null;
}

function CountryCategoryImage({
  src,
  fallbackSrc,
  alt,
  label,
  iconId,
}: {
  src: string;
  fallbackSrc: string;
  alt: string;
  label: string;
  iconId: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [imageUnavailable, setImageUnavailable] = useState(false);
  useEffect(() => {
    setCurrentSrc(src);
    setImageUnavailable(false);
  }, [src, fallbackSrc]);

  return <div className="relative h-52 overflow-hidden bg-[#e8eff7] md:h-72">
    {!imageUnavailable ? <img
      src={currentSrc}
      alt={alt}
      className="h-full w-full object-cover"
      width="1200"
      height="600"
      loading="eager"
      onError={() => {
        if (currentSrc !== fallbackSrc) setCurrentSrc(fallbackSrc);
        else setImageUnavailable(true);
      }}
    /> : <div role="img" aria-label={alt} className="country-public-placeholder relative flex h-full items-center overflow-hidden px-7 md:px-12">
      <div className="relative flex max-w-xl items-center gap-6">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-[#1e3a8a] shadow-sm md:h-24 md:w-24">
          <CategoryIcon id={iconId} label={label} size={48} stroke="#1e3a8a" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#f97316]">Fachmeister · Gewerke</p>
          <p className="mt-2 text-2xl font-semibold leading-tight text-[#0f1f4a] md:text-3xl">{label}</p>
          <p className="mt-2 text-sm text-[#475569]">Länderspezifische Informationen und Leistungen</p>
        </div>
      </div>
    </div>}
  </div>;
}

function CatalogSearchResults({
  country,
  results,
  query,
}: {
  country: Country;
  results: CatalogSearchResult[];
  query: string;
}) {
  if (!results.length) return <div className="mt-8 rounded-xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center">
    <Search className="mx-auto h-7 w-7 text-[#94a3b8]" aria-hidden="true" />
    <h3 className="mt-3 font-semibold">Keine passenden Katalogeinträge</h3>
    <p className="mt-1 text-sm text-[#64748b]">Für „{query}“ wurde in den freigegebenen Gewerken nichts gefunden.</p>
    <Link href={countryPath(country, "/categories")} className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#eff6ff] px-4 text-sm font-semibold text-[#1e3a8a]">Filter löschen</Link>
  </div>;

  return <ul className="mt-8 grid gap-4 md:grid-cols-2">
    {results.map(result => {
      const detailPath = `/categories/${parentPathSlug(result.parent, country)}${result.child ? `/${childPathSlug(result.child, country)}` : ""}`;
      const parentLabel = result.parent[country];
      return <li key={`${result.parent.id}-${result.child?.id ?? "parent"}`}>
        <Link href={countryPath(country, detailPath)} className="group flex h-full gap-4 rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-[0_4px_16px_rgba(24,43,55,.035)] transition-colors hover:border-[#93c5fd]" data-testid={`link-search-result-${result.child?.id ?? result.parent.id}`}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff]"><CategoryIcon id={result.parent.slug} label={parentLabel} size={21} stroke="#1e3a8a" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-[#64748b]">{result.group === "haz" ? "Haus & Wohnung" : result.group === "auto" ? "Auto & Fahrzeug" : "Weitere Dienstleistungen"}{result.child && ` · ${parentLabel}`}</span>
            <span className="mt-1 block font-bold text-[#0f1f4a] group-hover:text-[#1e3a8a]">{result.label}</span>
            {(result.localization?.shortDescription || result.localization?.lead) && <span className="mt-1 block text-sm leading-5 text-[#64748b]">{result.localization.shortDescription ?? result.localization.lead}</span>}
          </span>
          <ChevronRight className="mt-3 h-4 w-4 shrink-0 text-[#94a3b8]" aria-hidden="true" />
        </Link>
      </li>;
    })}
  </ul>;
}

function CountryListingsPage({
  type,
  country,
  items,
  feedItems,
  total,
  submissionsPaused,
  isLoading,
  error,
  onRetry,
  query,
  region,
  onQueryChange,
  onRegionChange,
  categories,
  filters,
  onFilterChange,
  onSubmitFilters,
  onResetFilters,
  hasActiveFilters,
  hasFiltersToReset,
  detailItems,
  detailId,
  backHref,
  detailHref,
  text,
}: {
  type: CountryFeedType;
  country: Country;
  items: SafeCountryListing[];
  feedItems: SafeCountryListing[];
  total: number;
  submissionsPaused: boolean;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  query: string;
  region: string;
  onQueryChange: (value: string) => void;
  onRegionChange: (value: string) => void;
  categories: CategoryGroup[];
  filters: CountryListingFilters;
  onFilterChange: (key: keyof CountryListingFilters, value: string) => void;
  onSubmitFilters: (event: FormEvent<HTMLFormElement>) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  hasFiltersToReset: boolean;
  detailItems: SafeCountryListing[];
  detailId?: string;
  backHref: string;
  detailHref: (id: string) => string;
  text: CountryCopy;
}) {
  const kind = type === "masters" ? "Fachbetriebe" : type === "jobs" ? "Aufträge" : "Arbeitssuchende";
  const noItemsCopy = type === "masters"
    ? "Für diesen Markt sind derzeit keine freigegebenen Fachbetriebe öffentlich gelistet."
    : type === "jobs"
      ? "Für diesen Markt sind derzeit keine freigegebenen Aufträge öffentlich gelistet."
      : "Für diesen Markt sind derzeit keine freigegebenen Profile Arbeitssuchender öffentlich gelistet.";
  const categoryFilter = parents.find((parent) => String(parent.id) === filters.category);
  const availableSubcategories = categoryFilter
    ? children
      .filter((child) => child.parentId === categoryFilter.id)
      .map((child) => ({ ...child, label: child[country] }))
      .sort((a, b) => a.label.localeCompare(b.label, country === "at" ? "de-AT" : "de-DE", { sensitivity: "base" }))
    : [];
  const locale = country === "at" ? "de-AT" : "de-DE";
  const countyOptions = [...new Set([
    ...feedItems.flatMap((item) => item.county ? [item.county] : []),
    ...(country === "at" ? AT_BUNDESLAENDER.map((item) => item.bundesland) : []),
  ])]
    .sort((a, b) => a.localeCompare(b, locale, { sensitivity: "base" }));
  const cityOptions = [...new Set([
    ...feedItems.flatMap((item) => item.city ? [item.city] : []),
    ...(country === "at" ? DE_AT_SETTLEMENTS.filter(item => item.country === "AT").map(item => item.label) : []),
  ])]
    .sort((a, b) => a.localeCompare(b, locale, { sensitivity: "base" }));
  const displayedItems = type === "jobs" && filters.order === "oldest" ? [...items].reverse() : items;
  const selectedGroupId = filters.categoryGroup || (categoryFilter ? getCountryParentGroupId(categoryFilter.id) : "");
  const selectedCategoryGroup = categories.find(group => group.id === selectedGroupId);
  if (detailId !== undefined) {
    return <CountryListingDetailPage
      type={type}
      id={detailId}
      items={detailItems}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      backHref={backHref}
      text={text}
    />;
  }
  return <section className={`country-listing-page${country === "at" ? " country-listing-page--at" : ""}`} aria-labelledby="country-listing-title">
    {type === "workers" ? <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-[#e87929]">Arbeitssuchende · {text.country}</p>
      <h2 id="country-listing-title" className="mt-2 text-3xl font-semibold">Wer sucht wen?</h2>
    </div> : <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Öffentlicher Länder-Feed</p>
        <h2 id="country-listing-title" className="mt-2 text-3xl font-semibold">{kind} in {text.country}</h2>
        <p className="mt-3 max-w-2xl leading-7 text-[#64748b]">
          Die Ergebnisse stammen aus dem freigegebenen Feed für {text.country}. Nutzen Sie die Filter, um passende Einträge zu finden.
        </p>
      </div>
      <aside className="h-fit rounded-xl border border-[#bfdbd9] bg-[#eef4f4] p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#10224e]" aria-hidden="true" />
          <div><h3 className="font-bold text-[#10224e]">{submissionsPaused ? "Einreichungsstatus" : "Feed-Status"}</h3><p className="mt-2 text-sm leading-6 text-[#475569]">{text.registerNote}</p></div>
        </div>
      </aside>
    </div>}

    <form onSubmit={onSubmitFilters} className={`mt-7 rounded-xl border border-[#e2e8f0] bg-white p-4 sm:p-5${type === "workers" ? " worker-search__panel" : ""}`}>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="flex min-h-12 items-center gap-3 rounded-lg border border-[#dbe3ea] px-3">
          <Search className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <span className="sr-only">In {kind} nach Gewerk oder Stichwort suchen</span>
          <input value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Gewerk oder Stichwort" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#94a3b8]" data-testid={`input-filter-${type}`} />
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-lg border border-[#dbe3ea] px-3">
          <MapPin className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <span className="sr-only">In {kind} nach Region oder Ort suchen</span>
        <input value={region} onChange={event => onRegionChange(event.target.value)} placeholder={type === "jobs" ? "Bundesland, Bezirk oder Ort" : text.regional} list={country === "at" ? "at-settlement-options" : undefined} className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#94a3b8]" data-testid={`input-region-${type}`} />
        {country === "at" && <datalist id="at-settlement-options">{DE_AT_SETTLEMENTS.filter(item => item.country === "AT").map(item => <option key={item.label} value={item.label} />)}</datalist>}
        </label>
        <p className="flex min-h-11 items-center px-3 text-sm font-semibold text-[#475569]" role="status" aria-live="polite">
          {isLoading ? "Feed wird geladen …" : error ? "Feed nicht verfügbar" : `${items.length} von ${total} Einträgen`}
        </p>
      </div>

      {country === "at" && <fieldset className="country-at-category-facets mt-5 border-t border-[#e2e8f0] pt-4">
        <legend className="px-1 text-sm font-bold text-[#0f1f4a]">Nach Gewerkegruppe stöbern</legend>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Gewerkegruppe auswählen">
          {categories.map(group => (
            <button
              key={group.id}
              type="button"
              aria-pressed={selectedGroupId === group.id}
              onClick={() => onFilterChange("categoryGroup", filters.categoryGroup === group.id ? "" : group.id)}
              className={`country-at-category-facet${selectedGroupId === group.id ? " is-selected" : ""}`}
              data-testid={`filter-category-group-${type}-${group.id}`}
            >
              {group.label}
            </button>
          ))}
        </div>
        {selectedCategoryGroup && <div className="country-at-category-facets__children" aria-label={`${selectedCategoryGroup.label}: Gewerke`}>
          {selectedCategoryGroup.items.map(parent => (
            <button
              key={parent.id}
              type="button"
              aria-pressed={filters.category === String(parent.id)}
              onClick={() => onFilterChange("category", filters.category === String(parent.id) ? "" : String(parent.id))}
              className={filters.category === String(parent.id) ? "is-selected" : ""}
              data-testid={`filter-parent-category-${type}-${parent.id}`}
            >
              {parent.label}
            </button>
          ))}
        </div>}
        <p className="mt-2 text-xs leading-5 text-[#64748b]">Die Gruppe und das Gewerk filtern den bestehenden, freigegebenen Feed. Unterkategorien können Sie darunter weiter eingrenzen.</p>
      </fieldset>}

      <div className="mt-5 border-t border-[#e2e8f0] pt-4">
        <h3 className="flex items-center gap-2 font-semibold text-[#0f1f4a]">
          <SlidersHorizontal className="h-4 w-4 text-[#1e3a8a]" aria-hidden="true" />
          Suche verfeinern
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Gewerk / Kategorie</span>
            <select
              id={type === "workers" ? "worker-category" : undefined}
              value={filters.category}
              onChange={(event) => onFilterChange("category", event.target.value)}
              className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
              data-testid={`filter-category-${type}`}
            >
              <option value="">Alle Gewerke</option>
              {categories.map((group) => <optgroup key={group.id} label={group.label}>
                {group.items.map((parent) => <option key={parent.id} value={String(parent.id)}>{parent.label}</option>)}
              </optgroup>)}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Unterkategorie</span>
            <select
              value={filters.subcategory}
              onChange={(event) => onFilterChange("subcategory", event.target.value)}
              disabled={!filters.category}
              className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm disabled:bg-[#f1f5f9] disabled:text-[#94a3b8]"
              data-testid={`filter-subcategory-${type}`}
            >
              <option value="">Alle Unterkategorien</option>
              {availableSubcategories.map((child) => <option key={child.id} value={String(child.id)}>{child.label}</option>)}
            </select>
          </label>

          {(type === "masters" || type === "jobs" || (type === "workers" && country === "at")) && <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>{country === "at" ? "Bundesland" : "Bundesland / Region"}</span>
            <select
              value={filters.county}
              onChange={(event) => onFilterChange("county", event.target.value)}
              className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
              data-testid={`filter-county-${type}`}
            >
              <option value="">Alle freigegebenen Regionen</option>
              {countyOptions.map((county) => <option key={county} value={county}>{county}</option>)}
            </select>
          </label>}

          {type === "masters" && <>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Postleitzahl · derzeit nicht verfügbar</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                autoComplete="off"
                value={filters.postcode}
                disabled
                aria-describedby="country-postcode-unavailable"
                placeholder="Der Feed stellt keine Postleitzahlen bereit"
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-[#f1f5f9] px-3 text-sm text-[#64748b] disabled:cursor-not-allowed"
                data-testid="filter-postcode-masters"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Straße · derzeit nicht verfügbar</span>
              <input
                type="search"
                maxLength={80}
                autoComplete="off"
                value={filters.street}
                disabled
                aria-describedby="country-postcode-unavailable"
                placeholder="Der Feed stellt keine Straßendaten bereit"
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-[#f1f5f9] px-3 text-sm text-[#64748b] disabled:cursor-not-allowed"
                data-testid="filter-street-masters"
              />
            </label>
            <p id="country-postcode-unavailable" role="status" className="self-end text-xs leading-5 text-[#64748b]">
              Postleitzahl- und Straßenfilter sind für {text.country} nicht verfügbar: Der freigegebene Länder-Feed enthält diese Angaben nicht. Eventuelle ältere URL-Werte bleiben aus Kompatibilitätsgründen erhalten, werden aber nicht ausgewertet.
            </p>
          </>}

          {type === "jobs" && <>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Ort / Stadt</span>
              <input
                type="search"
                list={`country-public-cities-${country}`}
                maxLength={100}
                value={filters.city}
                onChange={(event) => onFilterChange("city", event.target.value)}
                placeholder="Stadt oder Ort eingeben"
                className="min-h-11 rounded-lg border border-[#dbe3ea] px-3 text-sm"
                data-testid="filter-city-jobs"
              />
              <datalist id={`country-public-cities-${country}`}>
              {cityOptions.map((city) => <option key={city} value={city} />)}
              </datalist>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span className="flex items-center gap-1.5"><ArrowUpDown className="h-4 w-4 text-[#1e3a8a]" aria-hidden="true" />Ergebnisreihenfolge</span>
              <select
                value={filters.order}
                onChange={(event) => onFilterChange("order", event.target.value)}
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
                data-testid="filter-order-jobs"
              >
                <option value="newest">Feed-Reihenfolge</option>
                <option value="oldest">Umgekehrte Feed-Reihenfolge</option>
              </select>
              <span className="text-xs font-normal leading-5 text-[#64748b]">Die Freigabe enthält kein Veröffentlichungsdatum; sortiert wird nur die Reihenfolge des Länder-Feeds.</span>
            </label>
          </>}

          {type === "workers" && <>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Land des Länder-Feeds</span>
              <select
                value={filters.country}
                onChange={(event) => onFilterChange("country", event.target.value)}
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
                data-testid="filter-country-workers"
              >
                <option value="">Alle Länder-Feeds</option>
                <option value="AT">Österreich</option>
                {country === "de" && <option value="DE">Deutschland</option>}
              </select>
              <span className="text-xs font-normal leading-5 text-[#64748b]">Durchsucht ausschließlich den bereits geladenen Feed für {text.country}.</span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Beschäftigungsart</span>
              <select
                value={filters.workType}
                onChange={(event) => onFilterChange("workType", event.target.value)}
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
                data-testid="filter-work-type-workers"
              >
                <option value="">Alle Beschäftigungsarten</option>
                {workTypeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              <span>Status</span>
              <select
                value={filters.workerStatus}
                onChange={(event) => onFilterChange("workerStatus", event.target.value)}
                className="min-h-11 rounded-lg border border-[#dbe3ea] bg-white px-3 text-sm"
                data-testid="filter-worker-status-workers"
              >
                <option value="">Alle freigegebenen Statusangaben</option>
                {workerStatusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </>}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 text-sm font-semibold text-white hover:bg-[#0f1f4a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]" data-testid={`button-apply-filters-${type}`}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Filter anwenden
          </button>
          {hasFiltersToReset && <button type="button" onClick={onResetFilters} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#475569] hover:bg-[#f1f5f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]" data-testid={`button-reset-filters-${type}`}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Filter zurücksetzen
          </button>}
        </div>
      </div>
    </form>

    {isLoading && <div className="mt-6 grid gap-3" aria-label="Öffentliche Einträge werden geladen" aria-busy="true" data-testid="feed-loading">
      {[0, 1, 2].map(item => <div key={item} className="rounded-xl border border-[#e2e8f0] bg-white p-5"><div className="h-4 w-1/3 rounded bg-[#e2e8f0]" /><div className="mt-3 h-3 w-2/3 rounded bg-[#f1f5f9]" /><div className="mt-5 h-3 w-1/2 rounded bg-[#f1f5f9]" /></div>)}
    </div>}

    {!isLoading && error && <div className="mt-6 rounded-xl border border-[#fecaca] bg-[#fff7f7] p-6" role="alert" data-testid="feed-error">
      <div className="flex items-start gap-3"><CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#b91c1c]" aria-hidden="true" /><div><h3 className="font-semibold text-[#7f1d1d]">Einträge konnten nicht geladen werden</h3><p className="mt-1 text-sm leading-6 text-[#7f1d1d]">{error}</p><p className="mt-2 text-sm text-[#64748b]">Es werden keine Beispieldaten statt des Länder-Feeds angezeigt.</p><button type="button" onClick={onRetry} className="mt-4 min-h-11 rounded-lg bg-[#7f1d1d] px-4 text-sm font-bold text-white hover:bg-[#991b1b]" data-testid="button-retry-feed">Erneut versuchen</button></div></div>
    </div>}

    {!isLoading && !error && displayedItems.length > 0 && <ul className="mt-6 grid gap-4 md:grid-cols-2" data-testid={`feed-results-${type}`}>
      {displayedItems.map(item => <li key={item.id} className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-[0_4px_16px_rgba(24,43,55,.035)]">
        <div className="flex items-start gap-3">
          {safeListingImageUrl(item.imageUrl) && <img src={safeListingImageUrl(item.imageUrl)} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" loading="lazy" width="56" height="56" />}
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1e3a8a]">{type === "jobs" ? <BriefcaseBusiness className="h-5 w-5" aria-hidden="true" /> : type === "workers" ? <Users className="h-5 w-5" aria-hidden="true" /> : <Wrench className="h-5 w-5" aria-hidden="true" />}</span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-[#0f1f4a]"><Link href={detailHref(item.id)} className="hover:text-[#1e3a8a] hover:underline" aria-label={`${item.title} – Details ansehen`}>{item.title}<ArrowRight className="ml-1 inline h-4 w-4" aria-hidden="true" /></Link></h3>
            {(item.category || item.subcategory) && <p className="mt-1 text-sm font-medium text-[#1e3a8a]">{[item.category, item.subcategory].filter(Boolean).join(" · ")}</p>}
            {(item.city || item.county) && <p className="mt-2 flex items-center gap-1.5 text-sm text-[#64748b]"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{[item.city, item.county].filter(Boolean).join(", ")}</p>}
            {item.summary && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#475569]">{item.summary}</p>}
            {(localizedWorkType(item.workType) || localizedWorkerStatus(item.workerStatus)) && <div className="mt-3 flex flex-wrap gap-2">{localizedWorkType(item.workType) && <span className="rounded-full bg-[#eff6ff] px-2.5 py-1 text-xs font-semibold text-[#1e3a8a]">{localizedWorkType(item.workType)}</span>}{localizedWorkerStatus(item.workerStatus) && <span className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs text-[#475569]">{localizedWorkerStatus(item.workerStatus)}</span>}</div>}
            {item.skills.length > 0 && <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tätigkeitsschwerpunkte">{item.skills.map(skill => <li key={skill} className="rounded-full bg-[#f1f5f9] px-2.5 py-1 text-xs text-[#475569]">{skill}</li>)}</ul>}
          </div>
        </div>
      </li>)}
    </ul>}

    {!isLoading && !error && items.length === 0 && <div className="mt-6 rounded-xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center" role="status" data-testid="feed-empty">
      <Compass className="mx-auto h-7 w-7 text-[#94a3b8]" aria-hidden="true" />
      <h3 className="mt-3 font-semibold">{hasActiveFilters ? "Keine passenden Einträge" : "Keine öffentlichen Einträge"}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#64748b]">{hasActiveFilters ? "Ändern Sie die Suchbegriffe oder Filter. Es werden nur bereits freigegebene Einträge aus diesem Länder-Feed durchsucht." : noItemsCopy}</p>
      {hasActiveFilters && <button type="button" onClick={onResetFilters} className="mt-4 min-h-10 rounded-lg bg-[#eff6ff] px-4 text-sm font-semibold text-[#1e3a8a] hover:bg-[#dbeafe]">Filter zurücksetzen</button>}
    </div>}
  </section>;
}

function CountryListingDetailPage({
  type,
  id,
  items,
  isLoading,
  error,
  onRetry,
  backHref,
  text,
}: {
  type: CountryFeedType;
  id: string;
  items: SafeCountryListing[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  backHref: string;
  text: CountryCopy;
}) {
  const item = items.find(candidate => candidate.id === id);
  const backLabel = type === "masters" ? "Zur Fachbetriebssuche" : type === "jobs" ? "Zur Auftragsübersicht" : "Zur Suche nach Arbeitssuchenden";
  const imageUrl = item ? safeListingImageUrl(item.imageUrl) : undefined;
  return <section className="max-w-4xl" aria-label="Eintragsdetails">
    <Link href={backHref} className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#1e3a8a]">
      <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> {backLabel}
    </Link>
    {isLoading && <div className="rounded-xl border border-[#e2e8f0] bg-white p-6" aria-busy="true" data-testid="listing-detail-loading">
      <div className="h-5 w-2/5 rounded bg-[#e2e8f0]" /><div className="mt-5 h-32 rounded-lg bg-[#f1f5f9]" /><div className="mt-5 h-4 w-3/4 rounded bg-[#f1f5f9]" /><div className="mt-3 h-4 w-1/2 rounded bg-[#f1f5f9]" />
    </div>}
    {!isLoading && error && <div className="rounded-xl border border-[#fecaca] bg-[#fff7f7] p-6" role="alert" data-testid="listing-detail-error">
      <h2 className="text-xl font-bold text-[#7f1d1d]">Eintrag nicht verfügbar</h2>
      <p className="mt-2 text-sm leading-6 text-[#7f1d1d]">{error}</p>
      <p className="mt-2 text-sm text-[#64748b]">Der Eintrag wird nicht durch Beispieldaten ersetzt.</p>
      <button type="button" onClick={onRetry} className="mt-4 min-h-11 rounded-lg bg-[#7f1d1d] px-4 text-sm font-bold text-white hover:bg-[#991b1b]" data-testid="button-retry-detail">Erneut versuchen</button>
    </div>}
    {!isLoading && !error && !item && <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-7" role="status" data-testid="listing-detail-not-found">
      <h2 className="text-xl font-bold text-[#0f1f4a]">Eintrag nicht gefunden</h2>
      <p className="mt-2 leading-7 text-[#64748b]">Diese Kennung ist im aktuell freigegebenen öffentlichen Feed für {text.country} nicht verfügbar.</p>
    </div>}
    {!isLoading && !error && item && <article className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-[0_5px_20px_rgba(24,43,55,.035)]" data-testid="listing-detail">
      {imageUrl && <img src={imageUrl} alt={item.title} className="h-52 w-full object-cover md:h-72" width="1200" height="600" loading="eager" />}
      <div className="p-6 md:p-9">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">{type === "masters" ? "Freigegebener Fachbetrieb" : type === "jobs" ? "Freigegebener Auftrag" : "Freigegebenes Gesuch"}</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#0f1f4a]">{item.title}</h2>
        {(item.category || item.subcategory) && <p className="mt-3 text-sm font-semibold text-[#1e3a8a]">{[item.category, item.subcategory].filter(Boolean).join(" · ")}</p>}
        {(item.city || item.county) && <p className="mt-3 flex items-center gap-2 text-sm text-[#64748b]"><MapPin className="h-4 w-4" aria-hidden="true" />{[item.city, item.county].filter(Boolean).join(", ")}</p>}
        {item.summary && <p className="mt-5 whitespace-pre-line leading-7 text-[#475569]">{item.summary}</p>}
        {(localizedWorkType(item.workType) || localizedWorkerStatus(item.workerStatus)) && <dl className="mt-6 flex flex-wrap gap-3">
          {localizedWorkType(item.workType) && <div className="rounded-lg bg-[#eff6ff] px-4 py-3"><dt className="text-xs font-semibold text-[#64748b]">Arbeitsumfang</dt><dd className="mt-1 text-sm font-bold text-[#1e3a8a]">{localizedWorkType(item.workType)}</dd></div>}
          {localizedWorkerStatus(item.workerStatus) && <div className="rounded-lg bg-[#f1f5f9] px-4 py-3"><dt className="text-xs font-semibold text-[#64748b]">Status</dt><dd className="mt-1 text-sm font-bold text-[#334155]">{localizedWorkerStatus(item.workerStatus)}</dd></div>}
        </dl>}
        {item.skills.length > 0 && <section className="mt-7 border-t border-[#e2e8f0] pt-6">
          <h2 className="font-bold text-[#0f1f4a]">Tätigkeitsschwerpunkte</h2>
          <ul className="mt-3 flex flex-wrap gap-2">{item.skills.map(skill => <li key={skill} className="rounded-full bg-[#f1f5f9] px-3 py-1.5 text-sm text-[#475569]">{skill}</li>)}</ul>
        </section>}
      </div>
    </article>}
  </section>;
}

function CountryEditorialPage({
  country,
  section,
  detailSlug,
  content,
  title,
  leadAtHero,
  fallback,
}: {
  country: Country;
  section: CountryInfoSection;
  detailSlug: string;
  content: string | CountryInfoPageContent | undefined;
  title: string;
  leadAtHero: boolean;
  fallback: { intro: string; prices: string; contact: string; registerNote: string };
}) {
  const page: CountryInfoPageContent | undefined = typeof content === "string"
    ? { title, lead: content, sections: [], body: content }
    : content;
  const countryLabel = country === "at" ? "Österreich" : "Deutschland";
  if (section === "info" && ["fachkraefte", "arbeitssuche", "auftrag"].includes(detailSlug)) {
    return <CountryRoleLanding country={country} role={detailSlug} countryName={countryLabel} />;
  }
  const lead = page?.lead ?? page?.intro ?? page?.description;
  const bodyText = page?.body ?? (typeof content === "string" ? content : undefined);
  const paragraphs = page?.paragraphs ?? (bodyText ? bodyText.split(/\n{2,}/).filter(Boolean) : []);
  const sections = Array.isArray(page?.sections) ? page.sections : [];
  const fallbackParagraphs: Record<CountryInfoSection, string[]> = {
    about: [fallback.intro, "Fachmeister veröffentlicht die vorhandenen Gewerke für diesen Markt und trennt sie klar von freigegebenen Einträgen."],
    tips: [
      "Beschreiben Sie den gewünschten Arbeitsumfang möglichst konkret, bevor Sie Angebote vergleichen.",
      "Fragen Sie nach enthaltenen Leistungen, Material und möglichen Zusatzkosten, damit Angebote vergleichbar bleiben.",
      "Klären Sie Termin, Zugang zum Einsatzort und den nächsten Schritt schriftlich, bevor die Arbeit beginnt.",
    ],
    contact: [fallback.contact, fallback.registerNote],
    info: [fallback.intro, "Öffentliche Einträge werden ausschließlich aus dem freigegebenen Länder-Feed geladen. Fehlende Daten werden nicht durch Demo-Inhalte ersetzt.", fallback.registerNote],
    ads: [fallback.prices, "Neue Einreichungen und Anmeldungen bleiben bis zur Freigabe dieses Marktes pausiert.", fallback.contact],
    legal: [`Länderspezifische Rechtstexte für ${countryLabel} werden nur aus den redaktionell freigegebenen Länderinhalten veröffentlicht.`, "Eine zentrale Rechteseite wird nicht als länderspezifischer Rechtstext ausgegeben."],
  };
  const displayedParagraphs = paragraphs.length
    ? paragraphs
    : sections.length > 0 || lead
      ? []
      : fallbackParagraphs[section];
  const tipArticles = [
    { slug: "leistungsumfang", number: "01", title: "Den Leistungsumfang klar beschreiben", summary: fallbackParagraphs.tips[0], body: "Notieren Sie, was erledigt werden soll, welche Bereiche betroffen sind und welche Vorarbeiten bereits erfolgt sind. So lassen sich Rückfragen früh klären." },
    { slug: "angebote-vergleichen", number: "02", title: "Angebote vergleichbar machen", summary: fallbackParagraphs.tips[1], body: "Fragen Sie nach den enthaltenen Arbeiten, Material und möglichen Zusatzkosten. Vergleichen Sie nur Leistungen, die denselben Umfang abdecken." },
    { slug: "termin-abstimmen", number: "03", title: "Den nächsten Schritt festhalten", summary: fallbackParagraphs.tips[2], body: "Klären Sie Termin, Zugang zum Einsatzort und Zuständigkeiten. Halten Sie wichtige Absprachen schriftlich fest, bevor die Arbeit beginnt." },
  ];
  const selectedTip = tipArticles.find(article => article.slug === detailSlug);
  const sectionsMarkup = sections.map((block, index) => <section key={`${section}-section-${index}`} className="country-editorial-block">
    {(block.title || block.heading) && <h3>{block.title ?? block.heading}</h3>}
    {(block.paragraphs ?? [block.body ?? block.text].filter((part): part is string => Boolean(part))).map((paragraph, paragraphIndex) => <p key={`${index}-${paragraphIndex}`}>{paragraph}</p>)}
  </section>);
  return <article className={`country-editorial country-editorial--${section}`} data-testid={`country-page-${section}`}>
      {section === "tips" ? <section className="country-article-hub" aria-label="Praxiswissen">
      <div className="country-editorial-cover">
        <span className="country-editorial-kicker">Praxiswissen · {countryLabel}</span>
        <h2>{selectedTip?.title ?? "Tipps & Tricks fürs Handwerk"}</h2>
        <p>{selectedTip?.body ?? "Allgemeine Orientierung für die Planung und Abstimmung von Handwerksarbeiten. Für konkrete Projektentscheidungen ist der Einzelfall maßgeblich."}</p>
      </div>
      {selectedTip ? <div className="country-article-detail">
        <Link href={countryPath(country, "/tips")} className="country-text-link"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />Alle Tipps ansehen</Link>
        <p className="country-article-detail__index">HINWEIS {selectedTip.number} / 03</p>
        <h3>{selectedTip.title}</h3>
        <p>{selectedTip.body}</p>
        <Link href={countryPath(country, "/categories")} className="country-editorial-action">Passendes Gewerk finden <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div> : <div className="country-article-grid">
        {tipArticles.map(article => <Link key={article.slug} href={countryPath(country, `/tips/${article.slug}`)} className="country-article-card">
          <span>{article.number} <BookOpen className="h-4 w-4" aria-hidden="true" /></span><h3>{article.title}</h3><p>{article.summary}</p><strong>Hinweis lesen <ArrowRight className="h-4 w-4" aria-hidden="true" /></strong>
        </Link>)}
      </div>}
      <p className="country-article-note" role="note">Allgemeine Hinweise, keine Rechts-, Sicherheits- oder Fachberatung. Länderspezifische Regeln und individuelle Gegebenheiten sind gesondert zu prüfen.</p>
    </section> : section === "ads" ? <CountryAdvertisingPage country={country} countryName={countryLabel} lead={lead} paragraphs={displayedParagraphs} sectionsMarkup={sectionsMarkup} /> :
    section === "contact" ? <section className="country-contact-page">
      <div className="country-contact-page__intro"><span className="country-editorial-kicker">Kontakt · {countryLabel}</span><h2>Kontaktwege und aktueller Status</h2><p>{lead ?? fallback.contact}</p>
        <div className="country-contact-status"><CircleAlert className="h-5 w-5" aria-hidden="true" /><div><strong>Öffentliche Formulare sind pausiert.</strong><p>Für allgemeine Fragen nutzen Sie nur eine tatsächlich hinterlegte E-Mail-Adresse. Neue Registrierungen und Einreichungen sind derzeit nicht möglich.</p></div></div>
      </div>
      <aside className="country-contact-card"><p className="country-editorial-kicker">Erreichbarkeit</p><h3>Allgemeine Plattformfragen</h3>
        {page?.email ? <><p>Im lokalen Informationsstand ist folgende E-Mail hinterlegt:</p><a href={`mailto:${page.email}`}><Mail className="h-4 w-4" aria-hidden="true" />{page.email}</a>{page.emailDeliveryVerified === false && <small>Die Zustellbarkeit ist nicht unabhängig bestätigt. Diese Adresse bestätigt keine lokale Betreiberidentität.</small>}</>
          : <p role="status">Für {countryLabel} ist keine bestätigte lokale Kontaktadresse hinterlegt. Es werden hier keine Kontaktdaten erfunden.</p>}
        <Link href={countryPath(country, "/legal")} className="country-text-link">Rechtliche Informationen <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </aside>
    </section> : section === "legal" ? <section className="country-legal-page">
      <div className="country-editorial-cover country-editorial-cover--legal">
        <span className="country-editorial-kicker">Rechtliches · {countryLabel}</span><h2>{page?.title ?? title}</h2><p>{lead ?? "Länderspezifische Informationen und Veröffentlichungsstand."}</p>
      </div>
      <div className="country-legal-layout"><nav className="country-legal-index" aria-label="Rechtstexte">{[
        ["Nutzungsbedingungen", "terms"], ["Datenschutz", "privacy"], ["Cookie-Richtlinien", "cookies"], ["Impressum", "imprint"],
      ].map(([label, path]) => <Link key={path} href={countryPath(country, `/legal/${path}`)} aria-current={detailSlug === path ? "page" : undefined}>{label}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>)}</nav>
        <div className="country-legal-copy">
          {!leadAtHero && <h3>{page?.title ?? "Länderspezifische Rechtstexte"}</h3>}
          {displayedParagraphs.map((paragraph, index) => <p key={`legal-${index}`}>{paragraph}</p>)}
          {sectionsMarkup}
          {!page && <div className="country-info-callout" role="status"><CircleAlert className="h-5 w-5" aria-hidden="true" /><p>Für diesen Bereich liegen keine freigegebenen länderspezifischen Rechtstexte vor. Die Seite behauptet keine lokale Betreiber- oder Unternehmensangaben.</p></div>}
        </div>
      </div>
    </section> : <section className={`country-editorial-page country-editorial-page--${section}`}>
      <header className="country-editorial-cover">
        <span className="country-editorial-kicker">{section === "about" ? "Über Fachmeister" : section === "info" ? "So funktioniert die Plattform" : "Fachmeister · " + countryLabel}</span>
        {!leadAtHero && <h2>{page?.title ?? title}</h2>}
        {lead && !leadAtHero && <p>{lead}</p>}
      </header>
      <div className="country-editorial-body">
        {displayedParagraphs.map((paragraph, index) => <p key={`${section}-paragraph-${index}`}>{paragraph}</p>)}
        {sectionsMarkup}
        {section === "about" && <div className="country-about-steps">{[
          ["01", "Gewerke entdecken", "Der veröffentlichte Katalog bietet lokale Kategorien und Unterkategorien."],
          ["02", "Informationen prüfen", "Öffentliche Inhalte bleiben vom Status neuer Registrierungen getrennt."],
          ["03", "Freigaben abwarten", "Profile und Einreichungen erscheinen erst nach Prüfung und Freigabe."],
        ].map(([number, stepTitle, description]) => <div key={number}><span>{number}</span><h3>{stepTitle}</h3><p>{description}</p></div>)}</div>}
        {section === "info" && <div className="country-role-links">{[
          ["Für Fachkräfte", "/info/fachkraefte", "Fachbetriebskonto, Profilangaben und Anzeigen."],
          ["Für Arbeitssuchende", "/info/arbeitssuche", "Suche, berufliche Werkzeuge und Übungstests."],
          ["Für Auftraggeber", "/info/auftrag", "Aufträge finden und passende Gewerke auswählen."],
        ].map(([label, path, description]) => <Link key={path} href={countryPath(country, path)}><span>{label}</span><p>{description}</p><strong>Informationen ansehen <ArrowRight className="h-4 w-4" aria-hidden="true" /></strong></Link>)}</div>}
        {(section === "about" || section === "info") && <Link href={countryPath(country, "/categories")} className="country-editorial-action">Zum Gewerke-Katalog <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
      </div>
    </section>}
  </article>;
}

function CountryRoleLanding({ country, role, countryName }: { country: Country; role: string; countryName: string }) {
  const config = role === "fachkraefte"
    ? { title: "Fachkräfte", intro: `Fachbetriebskonto und Anzeigen für ${countryName}.`, action: "Fachbetriebskonto öffnen", href: "/konto?role=master", steps: [["Gewerk und Leistungen vorstellen", "Ergänzen Sie Kontaktdaten und die Leistungen Ihres Betriebs."], ["Entwurf bearbeiten", "Speichern Sie Angaben und setzen Sie die Bearbeitung später fort."], ["Profil prüfen lassen", "Öffentliche Angaben erscheinen nach Ihrer Einreichung und Freigabe."]] }
    : role === "arbeitssuche"
      ? { title: "Arbeitssuchende", intro: `Berufswerkzeuge und Arbeitssuche für ${countryName}.`, action: "Zum Bereich Arbeitssuchende", href: "/arbeitssuchende", steps: [["Beruf und Tätigkeit wählen", "Wählen Sie Ihr Gewerk und ergänzen Sie passende Schwerpunkte."], ["Lebenslauf erstellen", "Nutzen Sie den Editor und die vorhandenen Vorlagen."], ["Übungstest starten", "Trainieren Sie anonym oder speichern Sie Ergebnisse nach Anmeldung privat."]] }
      : { title: "Auftraggeber", intro: `Aufträge und Fachbetriebssuche für ${countryName}.`, action: "Aufträge ansehen", href: "/auftraege", steps: [["Vorhaben beschreiben", "Wählen Sie Gewerk, Ort und den gewünschten Arbeitsumfang."], ["Passende Betriebe finden", "Vergleichen Sie passende Fachbetriebe in Ihrer Region."], ["Details abstimmen", "Klären Sie Termin, Leistung und Kosten direkt mit dem Betrieb."]] };
  return <section className="country-role-page" data-testid={`country-role-${role}`}>
    <div className="country-role-page__cover"><span className="country-editorial-kicker">Fachmeister · {countryName}</span><h2>{config.title}</h2><p>{config.intro}</p></div>
    <div className="country-role-page__grid"><div className="country-role-steps">{config.steps.map(([step, description], index) => <article key={step}><span>0{index + 1}</span><h3>{step}</h3><p>{description}</p></article>)}</div>
      <aside className="country-role-status"><p className="country-editorial-kicker">IHR BEREICH</p><h3>Direkt weiter</h3><p>Öffnen Sie die passende Suche oder verwalten Sie Ihre Kontodaten. Private Angaben bleiben privat; öffentliche Profile werden vor der Freigabe geprüft.</p><Link href={countryPath(country, config.href)}>{config.action}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></aside>
    </div>
  </section>;
}

function CountryAdvertisingPage({ country, countryName, lead, paragraphs, sectionsMarkup }: {
  country: Country;
  countryName: string;
  lead?: string;
  paragraphs: string[];
  sectionsMarkup: ReactNode;
}) {
  return <section className="country-ads-page" data-testid="country-page-ads">
    <header className="country-ads-cover"><span className="country-editorial-kicker">Werbung · {countryName}</span><h2>Ihre Anzeige bei Fachmeister</h2><p>{lead ?? paragraphs[0] ?? "Anzeigen erscheinen an passenden Stellen im Fachmeister-Auftritt. Die Ausspielung nutzt das bestehende Anzeigen- und Kampagnensystem."}</p></header>
    {paragraphs.length > 1 && <div className="country-ads-intro">{paragraphs.slice(1).map((text, index) => <p key={index}>{text}</p>)}</div>}
    <section className="country-ads-formats"><div className="country-ads-section-head"><span className="country-editorial-kicker">01 / Ausspielung</span><h3>Werbeflächen im Seitenverlauf</h3><p>Die Anzeigenpositionen werden vom bestehenden Kampagnensystem befüllt und bleiben für den jeweiligen Markt und Inhalt kontextbezogen.</p></div>
      <div className="managed-banner-slot country-ad-slot" data-banner-studio-live="" data-slot-number="1" aria-label="Werbeplatzierung im oberen Inhaltsbereich" />
      <div className="managed-banner-slot country-ad-slot country-ad-slot--middle" data-banner-studio-live="" data-slot-number="2" aria-label="Werbeplatzierung im Seitenverlauf" />
      <div className="managed-banner-slot country-ad-slot" data-banner-studio-live="" data-slot-number="3" aria-label="Werbeplatzierung am Seitenende" />
    </section>
    <section className="country-ads-packages"><div><span className="country-editorial-kicker">02 / Kampagnenverwaltung</span><h3>Ein Motiv. Der passende Kontext.</h3><p>Das bestehende Kampagnensystem verwaltet Motive und Platzierungen. Werbeaufträge und bestätigte Konditionen klären Sie direkt mit dem Fachmeister-Team.</p></div><div className="country-ads-package-status">
      {["Motiv und Zielseite abstimmen", "Länder und Platzierung festlegen", "Ausspielung im System prüfen"].map((item, index) => <div key={item}><span>0{index + 1}</span><p><strong>{item}</strong><small>Vor Veröffentlichung gemeinsam abstimmen</small></p></div>)}
    </div></section>
    {sectionsMarkup && <div className="country-ads-editorial">{sectionsMarkup}</div>}
    <footer className="country-ads-contact"><div><span className="country-editorial-kicker">03 / Planung</span><h3>Platzierung abstimmen.</h3><p>Öffnen Sie die Preisübersicht oder kontaktieren Sie Fachmeister für eine konkrete Kampagnenanfrage.</p></div><div className="country-ads-contact__actions"><Link href={countryPath(country, "/preise")}>Preisübersicht <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><Link href={countryPath(country, "/kontakt")}>Kontakt <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div></footer>
  </section>;
}

function CountryServiceLauncher({ country, section, countryName }: { country: Country; section: string; countryName: string }) {
  const isShop = section === "webshop";
  const market = country.toUpperCase();
  const destination = `${import.meta.env.BASE_URL}${isShop ? "premium-shop/index.php" : "master/dashboard.php"}?country=${market}`;
  useEffect(() => { window.location.replace(destination); }, [destination]);
  return <section className="country-service-launcher" aria-live="polite">
    <span className="country-editorial-kicker">{isShop ? "Fachmeister-Marktplatz" : "Fachbetriebsbereich"} · {countryName}</span>
    <h2>{isShop ? "Zum Marktplatz." : "Zum Fachbetriebs-Dashboard."}</h2>
    <p>Der vorhandene Länderbereich wird geöffnet. Falls die Weiterleitung nicht startet, nutzen Sie den direkten Link.</p>
    <a href={destination}>{isShop ? "Marktplatz öffnen" : "Dashboard öffnen"} <ArrowRight aria-hidden="true" /></a>
  </section>;
}

function CountryServiceStatusPage({ country, section, countryName }: { country: Country; section: string; countryName: string }) {
  const isShop = section === "webshop";
  const title = isShop ? "Online-Marktplatz und Vermietung" : "Meisteranzeigen";
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [serviceGroup, setServiceGroup] = useState("all");
  const [productGroup, setProductGroup] = useState("home");
  const [productCategory, setProductCategory] = useState("all");
  const masterCategories = [
    { id: "team", label: "Team & Zusammenarbeit", description: "Mitarbeitende, Partnerbetriebe oder Unterstützung finden." },
    { id: "accommodation", label: "Unterkunft", description: "Übernachtungsmöglichkeiten rund um den Arbeitseinsatz." },
    { id: "events", label: "Termine & Veranstaltungen", description: "Fachtermine, Treffen und Weiterbildung im Blick." },
    { id: "tools", label: "Werkzeuge & Maschinen", description: "Arbeitsmittel und Maschinen im handwerklichen Umfeld." },
  ];
  const productGroups = [
    { id: "home", label: "Haus & Wohnung", icon: House, categories: ["Baustoffe", "Installationen", "Werkzeuge & Maschinen", "Wohnen & Einrichtung", "Farben & Oberflächen"] },
    { id: "auto", label: "Auto & Fahrzeug", icon: Car, categories: ["Ersatzteile", "Kfz-Werkzeuge", "Pflege & Reinigung", "Zubehör", "Reifen & Felgen"] },
    { id: "other", label: "Weitere Produkte", icon: Wrench, categories: ["Arbeitsschutz", "Garten & Außenbereich", "Betriebsbedarf", "Saisonales", "Arbeitskleidung"] },
  ];
  const selectedProductGroup = productGroups.find((group) => group.id === productGroup)!;
  const serviceGroupOptions = [
    { id: "all", label: "Alle" },
    { id: "home", label: "Haus & Wohnung" },
    { id: "auto", label: "Auto & Fahrzeug" },
    { id: "other", label: "Weitere Dienstleistungen" },
  ];
  const visibleProductGroups = productGroups.filter((group) => serviceGroup === "all" || group.id === serviceGroup);
  const selectedServiceGroup = serviceGroupOptions.find((group) => group.id === serviceGroup)?.label ?? "Alle";
  const visibleMasterCategories = masterCategories.filter((item) =>
    (activeCategory === "all" || activeCategory === item.id) &&
    `${item.label} ${item.description}`.toLocaleLowerCase("de").includes(query.trim().toLocaleLowerCase("de")),
  );
  const filteredProductCategories = selectedProductGroup.categories.filter((item) =>
    (productCategory === "all" || productCategory === item) &&
    item.toLocaleLowerCase("de").includes(query.trim().toLocaleLowerCase("de")),
  );
  const intro = isShop
    ? `Der Bereich für Online-Marktplatz und Vermietung in ${countryName} ist derzeit nicht eröffnet. Es werden keine Produkte, Preise oder Verfügbarkeiten behauptet.`
    : `Die Meisteranzeigen für ${countryName} sind vorbereitet, aber öffentliche Profile und neue Anzeigen sind derzeit pausiert.`;
  return <section className={`country-service-page country-service-page--${section}`}>
    <header className="country-service-page__cover">
      <span className="country-editorial-kicker">Fachmeister · {countryName} / {isShop ? "Fachbedarf" : "Für Fachbetriebe"}</span>
      <h2>{isShop ? <>Die Dinge, die <em>Arbeit möglich</em> machen.</> : <>Eine gute Arbeit. <em>Gute Verbindungen.</em></>}</h2>
      <p>{intro}</p>
      <div className="country-service-cover-note" role="status"><CircleAlert className="h-5 w-5" aria-hidden="true" />{isShop ? "Sortiment und Bestellungen noch nicht verfügbar" : "Neue Anzeigen pausiert · Freigegebene Inhalte ausschließlich aus dem Länder-Feed"}</div>
      <div className={`country-service-cover-art${isShop ? " is-shop" : ""}`} aria-hidden="true">
        <span className="country-service-cover-art__label">{isShop ? "FACHBEDARF / 01" : "MEISTERANZEIGEN / 01"}</span>
        <span className="country-service-cover-art__shape" />
        <span className="country-service-cover-art__stamp">{isShop ? "GUT SORTIERT." : "GEMEINSAM WEITER."}</span>
      </div>
    </header>
    <section className="country-service-browse" aria-labelledby="country-service-browse-title">
      <div className="country-service-section-head">
        <div><span className="country-editorial-kicker">{isShop ? "01 / Sortiment" : "01 / Themen"}</span><h3 id="country-service-browse-title">{isShop ? "Womit arbeiten Sie?" : "Was suchen Sie?"}</h3></div>
        <p>{isShop ? "Wählen Sie eine Produktgruppe und verfeinern Sie die Auswahl nach Kategorie." : "Die Themen sind vorbereitet. Veröffentlicht werden ausschließlich Anzeigen, die für diesen Markt freigegeben wurden."}</p>
      </div>
      <div className="country-service-workspace">
        <aside className="country-service-filters" aria-label={isShop ? "Filter für Online-Marktplatz und Vermietung" : "Anzeigenfilter"}>
          <label className="country-service-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Suchen</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isShop ? "Produktkategorie suchen" : "Thema oder Stichwort suchen"} /></label>
          {isShop ? <>
            <span className="country-service-filter-label">Produktgruppen</span>
            <div className="country-service-group-list" role="group" aria-label="Produktgruppe wählen">
              {visibleProductGroups.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={productGroup === id} onClick={() => { setProductGroup(id); setProductCategory("all"); }}>
                <Icon size={18} aria-hidden="true" /><span>{label}</span><ChevronRight size={16} aria-hidden="true" />
              </button>)}
            </div>
            <span className="country-service-filter-label">Kategorien / {selectedProductGroup.label}</span>
            <div className="country-service-sublist" role="group" aria-label={`${selectedProductGroup.label}: Kategorien`}>
              <button type="button" aria-pressed={productCategory === "all"} onClick={() => setProductCategory("all")}>Alle Kategorien</button>
              {selectedProductGroup.categories.map((item) => <button key={item} type="button" aria-pressed={productCategory === item} onClick={() => setProductCategory(item)}>{item}<ChevronRight size={15} aria-hidden="true" /></button>)}
            </div>
            <div className="country-service-independent">
              <span className="country-service-filter-label">Unabhängiger Filter</span><strong>Fachliche Hauptgruppe</strong>
              <p>Unabhängig von der gewählten Produktgruppe.</p>
              <div className="country-service-chips" role="group" aria-label="Fachliche Hauptgruppe">
                {serviceGroupOptions.map((item) => <button key={item.id} type="button" aria-pressed={serviceGroup === item.id} onClick={() => {
                  setServiceGroup(item.id);
                  if (item.id !== "all") setProductGroup(item.id);
                  setProductCategory("all");
                }}>{item.label}</button>)}
              </div>
            </div>
            <label className="country-service-company"><span className="country-service-filter-label">Nach Anbieter</span><strong>Unternehmen auswählen</strong><select id="country-service-company-select" disabled value="unavailable"><option value="unavailable">Derzeit kein Unternehmen verfügbar</option></select><small>Sobald geprüfte Händlerinformationen vorliegen, kann hier gefiltert werden.</small></label>
          </> : <>
            <span className="country-service-filter-label">Anzeigenthemen</span>
            <div className="country-service-group-list" role="group" aria-label="Anzeigenthema wählen">
              <button type="button" aria-pressed={activeCategory === "all"} onClick={() => setActiveCategory("all")}><Search size={18} aria-hidden="true" /><span>Alle Themen</span><ChevronRight size={16} aria-hidden="true" /></button>
              {masterCategories.map((item) => <button key={item.id} type="button" aria-pressed={activeCategory === item.id} onClick={() => setActiveCategory(item.id)}><BriefcaseBusiness size={18} aria-hidden="true" /><span>{item.label}</span><ChevronRight size={16} aria-hidden="true" /></button>)}
            </div>
            <div className="country-service-independent"><span className="country-service-filter-label">Veröffentlichung</span><strong>Prüfung vor Freigabe</strong><p>Inserate erscheinen erst, wenn sie redaktionell freigegeben sind.</p></div>
          </>}
        </aside>
        <div className="country-service-results">
          <div className="country-service-results__top"><div><span className="country-service-filter-label">{isShop ? "Katalog" : "Anzeigenbrett"}</span><strong>{isShop ? selectedProductGroup.label : "Meisteranzeigen"}</strong></div><span>{isShop ? "Noch nicht eröffnet" : "Einreichungen pausiert"}</span></div>
           {isShop && <div className="country-service-context" aria-live="polite"><span>Sortiment /</span><strong>{selectedProductGroup.label}</strong>{productCategory !== "all" && <><span>/</span><strong>{productCategory}</strong></>}<span className="country-service-context__separator">· Hauptgruppe: {selectedServiceGroup}</span></div>}
          {!isShop && <div className="country-service-topic-grid" aria-label="Anzeigenthemen">
            {visibleMasterCategories.map((item, index) => <button type="button" key={item.id} onClick={() => setActiveCategory(item.id)} className={`country-service-topic-card country-service-topic-card--${item.id}`}>
              <span>THEMA / 0{masterCategories.indexOf(item) + 1}</span><strong>{item.label}</strong><p>{item.description}</p><small>Freigegebene Anzeigen ansehen <ArrowRight size={14} aria-hidden="true" /></small><i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
            </button>)}
            {visibleMasterCategories.length === 0 && <div className="country-service-no-topic">Kein passendes Thema gefunden. Ändern Sie den Suchbegriff oder löschen Sie die Filter.</div>}
          </div>}
          {isShop && <div className="country-service-product-index" aria-live="polite">
            {filteredProductCategories.map((item) => <button key={item} type="button" aria-pressed={productCategory === item} onClick={() => setProductCategory(item)}><span>{item}</span><ChevronRight size={16} aria-hidden="true" /></button>)}
            {filteredProductCategories.length === 0 && <p>Keine passende Kategorie. Passen Sie die Suche oder Filter an.</p>}
          </div>}
          <div className="country-service-empty country-service-empty--designed" role="status">
            <div className="country-service-empty__art" aria-hidden="true"><span /><span /><span /></div>
            <span className="country-editorial-kicker">{isShop ? "Sortiment in Vorbereitung" : "Länder-Feed"}</span>
            <h4>{isShop ? "Noch keine Produkte gelistet." : "Noch keine Anzeigen freigegeben."}</h4>
            <p>{isShop ? "Für diesen Markt sind keine bestätigten Produkte, Händler oder Preise veröffentlicht. Es kann noch nichts bestellt werden." : "Es sind keine öffentlichen Beispieldatensätze hinterlegt. Angezeigt werden ausschließlich freigegebene Inserate aus dem Länder-Feed."}</p>
            <Link href={countryPath(country, "/contact")}>Fragen zum Plattformbereich? <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
    <footer className="country-service-bottom">
      <div><span className="country-editorial-kicker">Länderstatus · {countryName}</span><h3>{isShop ? "Einkauf und Bestellung sind noch nicht möglich." : "Einreichung und Veröffentlichung sind pausiert."}</h3><p>{isShop ? "Produktdaten, Händlerangaben und Preise erscheinen erst nach lokaler Freigabe." : "Es werden keine Anzeigen oder Kontakte erfunden. Vorhandene Einträge erscheinen ausschließlich nach Prüfung."}</p></div>
      <aside><span className="country-service-filter-label">Weitere Informationen</span><strong>{isShop ? "Tarif- und Werbeinformationen" : "Informationen für Fachbetriebe"}</strong><Link href={countryPath(country, isShop ? "/ads" : "/info/fachkraefte")}>{isShop ? "Plattformstatus ansehen" : "Status der Fachbetriebe"} <ArrowRight size={16} aria-hidden="true" /></Link></aside>
    </footer>
  </section>;
}