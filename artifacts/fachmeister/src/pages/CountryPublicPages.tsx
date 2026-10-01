import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, ArrowUpDown, BriefcaseBusiness, BookOpen, Car, ChevronRight, CircleAlert, Compass, House, Mail, MapPin, RotateCcw, Search, ShieldCheck, SlidersHorizontal, Users, Wrench } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { childCategories, parentCategories } from "@/data/country-taxonomy";
import { countryPath, normalizeCountrySection, type PublicCountry } from "@/lib/country-routes";
import { getCategoryKeywords, getCountryCategoryImage, getCountryCategoryLocalization, getCountryParentGroupId, groupCountryCategories, type CategoryLocalization, type CountryCategoryGroup, type CountryCategoryGroupId } from "@/lib/country-category-content";
import { getCountryInfoPage, type CountryInfoPageContent, type CountryInfoSection } from "@/lib/country-info-content";
import { CategoryIcon } from "@/lib/categoryIcons";
import { useCountryPublicFeed, type CountryFeedType, type SafeCountryListing } from "@/hooks/useCountryPublicFeed";
import { countryMarketSwitchSearch, mergeCountryQueries } from "@/lib/country-public-query";
import "@/country-parity.css";

type Country = PublicCountry;
type ListingOrder = "newest" | "oldest";
type CountryListingFilters = {
  category: string;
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

function readCountryListingFilters(search: URLSearchParams): CountryListingFilters {
  const category = search.get("category") ?? "";
  const subcategory = search.get("subcategory") ?? "";
  const selectedParent = parents.find((item) => String(item.id) === category);
  return {
    category: selectedParent ? category : "",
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

function parentPathSlug(item: ParentCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

function childPathSlug(item: ChildCategory, country: Country) {
  return localizedSlug(item[country], item.id);
}

const COPY = {
  at: {
    country: "Österreich", countryCode: "AT", heading: "Gute Arbeit beginnt mit dem richtigen Fachbetrieb.",
    intro: "Fachmeister bringt Auftraggeber und Fachkräfte in Österreich zusammen. Die öffentliche Plattform wird derzeit vorbereitet.",
    search: "Fachbetrieb suchen", categories: "Gewerke entdecken", jobs: "Aufträge & Jobs", workers: "Arbeitssuchende",
    homeLine: "Von Wien bis Vorarlberg – Gewerke und Informationen für Österreich.",
    unavailable: "Noch keine veröffentlichten Einträge", detail: "Profil- und Inseratsdaten werden erst angezeigt, wenn sie geprüft und für Österreich freigegeben sind.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der österreichische Gewerke-Katalog umfasst lokal bezeichnete Kategorien, Unterkategorien und redaktionell hinterlegte Beschreibungen.",
    jobsIntro: "Öffentliche Aufträge und Jobangebote aus dem freigegebenen österreichischen Länder-Feed. Neue Einreichungen bleiben pausiert.",
    workerIntro: "Hier erscheinen ausschließlich freigegebene Gesuche aus Österreich. Neue Registrierungen bleiben pausiert.",
    registerNote: "Registrierung und öffentliche Einreichungen sind derzeit nicht verfügbar.",
    prices: "Informationen zu Werbemöglichkeiten und Preisen erhalten Sie nach dem Start der österreichischen Plattform.",
    contact: "Kontaktieren Sie uns für allgemeine Fragen zur Plattform.",
    button: "Österreich entdecken", locale: "de-AT",
  },
  de: {
    country: "Deutschland", countryCode: "DE", heading: "Finden Sie den passenden Fachbetrieb für Ihr Vorhaben.",
    intro: "Fachmeister verbindet Auftraggeber und Fachkräfte in Deutschland. Die öffentliche Plattform wird derzeit vorbereitet.",
    search: "Fachbetrieb finden", categories: "Gewerke entdecken", jobs: "Aufträge & Stellen", workers: "Arbeitssuchende",
    homeLine: "Von Hamburg bis München – Gewerke und Informationen für Deutschland.",
    unavailable: "Derzeit keine veröffentlichten Einträge", detail: "Profil- und Inseratsdaten werden erst angezeigt, wenn sie geprüft und für Deutschland freigegeben sind.",
    regional: "Bundesland oder Ort", submit: "Suchen", info: "So funktioniert Fachmeister", ads: "Werbung & Informationen",
    about: "Über Fachmeister", legal: "Rechtliches", categoriesIntro: "Der deutsche Gewerke-Katalog umfasst lokal bezeichnete Kategorien, Unterkategorien und redaktionell hinterlegte Beschreibungen.",
    jobsIntro: "Öffentliche Aufträge und Stellenangebote aus dem freigegebenen deutschen Länder-Feed. Neue Einreichungen bleiben pausiert.",
    workerIntro: "Hier erscheinen ausschließlich freigegebene Gesuche aus Deutschland. Neue Registrierungen bleiben pausiert.",
    registerNote: "Registrierung und öffentliche Einreichungen sind derzeit nicht verfügbar.",
    prices: "Informationen zu Werbemöglichkeiten und Preisen erhalten Sie nach dem Start der deutschen Plattform.",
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
  const slug = segments[2] ?? "";
  const subslug = segments[3] ?? "";
  const isListingsSection = section === "masters-search" || section === "jobs" || section === "worker-search";
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [listingFilters, setListingFilters] = useState<CountryListingFilters>(EMPTY_LISTING_FILTERS);
  useEffect(() => {
    const requestedCategory = routeSearch.get("category") ?? "";
    const categoryIsListingFilter = parents.some((item) => String(item.id) === requestedCategory);
    const legacySearch = section === "categories" || !isListingsSection || !categoryIsListingFilter
      ? routeSearch.get("category") ?? ""
      : "";
    setQuery(routeSearch.get("q") ?? legacySearch);
    setRegion(routeSearch.get("region") ?? "");
    setListingFilters(isListingsSection ? readCountryListingFilters(routeSearch) : EMPTY_LISTING_FILTERS);
  }, [routeSearch, section, isListingsSection]);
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
      return (!queryNeedle || textContent.includes(queryNeedle)) &&
        (!regionNeedle || locationContent.includes(regionNeedle)) &&
        (!categoryNeedle || normalizedSearchText([item.category ?? "", item.title, item.summary ?? "", ...item.skills].join(" ")).includes(categoryNeedle)) &&
        (!subcategoryNeedle || normalizedSearchText([item.subcategory ?? "", item.title, item.summary ?? "", ...item.skills].join(" ")).includes(subcategoryNeedle)) &&
        (!listingFilters.county || normalizedSearchText(item.county ?? "") === normalizedSearchText(listingFilters.county)) &&
        (!listingFilters.city || normalizedSearchText(item.city ?? "").includes(normalizedSearchText(listingFilters.city))) &&
        (feedType !== "workers" || !listingFilters.country || listingFilters.country === country.toUpperCase()) &&
        (feedType !== "workers" || !listingFilters.workType || item.workType === listingFilters.workType) &&
        (feedType !== "workers" || !listingFilters.workerStatus || item.workerStatus === listingFilters.workerStatus);
    });
  }, [feed.items, query, region, listingFilters, country, feedType]);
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
    : section === "home"
      ? `/${country}`
      : scoped(country, `/${section}${slug ? `/${slug}` : ""}${subslug ? `/${subslug}` : ""}`);
  const infoPage = isCountryInfoSection(section) ? getCountryInfoPage(country, section, slug) : undefined;
  const infoPageTitle = typeof infoPage === "string" ? undefined : infoPage?.title;
  const infoPageSeoTitle = typeof infoPage === "string" ? undefined : infoPage?.seoTitle;
  const infoPageSeoDescription = typeof infoPage === "string" ? undefined : infoPage?.seoDescription;
  const infoPageLead = typeof infoPage === "string" ? infoPage : infoPage?.lead ?? infoPage?.intro;
  const title = section === "categories" ? "Gewerke und Kategorien" :
    section === "masters-search" ? "Fachbetriebssuche" :
    section === "jobs" ? text.jobs : section === "worker-search" ? text.workers :
    section === "ads" ? infoPageTitle ?? text.ads : section === "info" ? infoPageTitle ?? text.info :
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
      if (key === "category") return { ...current, category: value, subcategory: "" };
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
    appendCurrentSearch(params);
    if (id) params.set("id", id);
    const search = params.toString();
    return scoped(country, `/${section}${search ? `?${search}` : ""}`);
  };
  const hrefWithListingFilters = (market: Country, path: string) => {
    const targetSection = normalizeCountrySection(path.split("?")[0].split("/").filter(Boolean)[0] ?? "");
    const keepsFilters = isListingsSection && ["masters-search", "jobs", "worker-search"].includes(targetSection);
    const params = new URLSearchParams();
    if (keepsFilters) appendCurrentSearch(params);
    const suffix = params.size ? `?${params.toString()}` : "";
    return countryPath(market, `${path.split("?")[0]}${suffix}`);
  };
  const countryMenuHref = (market: Country) => {
    if (!isListingsSection) return `/${market}`;
    const params = new URLSearchParams();
    appendCurrentSearch(params, market);
    const compatibleParams = countryMarketSwitchSearch(params, country, market, section);
    const filters = compatibleParams.toString();
    return countryPath(market, `/${section}${filters ? `?${filters}` : ""}`);
  };

  const hasActiveListingFilters = Boolean(
    query.trim() || region.trim() || listingFilters.category || listingFilters.subcategory ||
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
  const heroIntro = detailLabel && section === "categories"
    ? detailLocalization?.shortDescription ?? detailLocalization?.lead ?? text.homeLine
    : infoPageLead ?? (section === "home" ? text.intro : text.homeLine);
  const showHeroSearch = section === "home" || section === "categories" || isListingsSection;

  return (
    <main className="country-public-main min-h-[70vh] bg-[#f8fafc] text-[#0f1f4a]">
      <section className="country-public-hero relative overflow-hidden bg-[#0f1f4a] text-white">
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_.8fr] md:items-center md:py-20">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-[#fbbf24]"><Compass className="h-4 w-4" aria-hidden="true" /> Fachmeister · {text.country}</p>
            <h1 className="min-w-0 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight [overflow-wrap:anywhere] md:text-6xl">{heroHeading}</h1>
            <p className="mt-5 min-w-0 max-w-2xl text-base leading-7 text-slate-200 [overflow-wrap:anywhere] md:text-lg">{heroIntro}</p>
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
            <div className="country-public-art">
              <img src={`${import.meta.env.BASE_URL}images/country-hero-masters.jpg`} alt="" />
              <span>Handwerk.<br />Regional gedacht.</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <nav aria-label="Länderseitennavigation" className="mb-9 flex flex-wrap gap-2">
          {[
            ["/", text.button], ["/categories", text.categories], ["/masters-search", "Fachbetriebssuche"],
            ["/jobs", text.jobs], ["/worker-search", text.workers], ["/tips", "Tipps & Tricks"],
            ["/meisteranzeigen", "Meisteranzeigen"], ["/webshop", "Webshop"],
            ["/about", "Über uns"], ["/contact", "Kontakt"], ["/ads", text.ads],
            ["/info", text.info], ["/legal", text.legal],
          ].map(([path, label]) => <Link key={path} href={hrefWithListingFilters(country, path)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${section === (path === "/" ? "home" : normalizeCountrySection(path.slice(1))) ? "border-[#1e3a8a] bg-[#1e3a8a] text-white" : "border-[#dbe3ed] bg-white text-[#334155] hover:border-[#1e3a8a] hover:text-[#1e3a8a]"}`} data-testid={`link-country-${path === "/" ? "home" : path.slice(1)}`}>{label}</Link>)}
          <span className="ml-auto flex items-center gap-1 rounded-full border border-[#dbe3ed] bg-white px-2 py-1 text-xs font-bold" aria-label="Länderauswahl">
            <Link href={countryMenuHref("at")} aria-current={country === "at" ? "page" : undefined} className={`rounded-full px-2 py-1 ${country === "at" ? "bg-[#eff6ff] text-[#1e3a8a]" : "text-[#64748b] hover:text-[#1e3a8a]"}`} data-testid="link-country-at">AT</Link>
            <Link href={countryMenuHref("de")} aria-current={country === "de" ? "page" : undefined} className={`rounded-full px-2 py-1 ${country === "de" ? "bg-[#eff6ff] text-[#1e3a8a]" : "text-[#64748b] hover:text-[#1e3a8a]"}`} data-testid="link-country-de">DE</Link>
            <Link href="/" className="rounded-full px-2 py-1 text-[#64748b] hover:text-[#1e3a8a]" data-testid="link-country-chooser">EU</Link>
          </span>
        </nav>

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

        {section === "categories" && !slug && <section>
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

        {section === "categories" && slug && !subslug && category && <section className="max-w-4xl">
          <Link href={scoped(country, "/categories")} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> Alle Gewerke</Link>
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
        </section>}

        {section === "categories" && slug && subslug && category && subcategory && <section className="max-w-4xl">
          <Link href={scoped(country, `/categories/${parentPathSlug(category, country)}`)} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"><ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> {categoryLabel}</Link>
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
        {!["home", "categories", "masters-search", "jobs", "worker-search", "about", "tips", "contact", "ads", "info", "legal"].includes(section) && <NotReady country={country} title="Diese Seite ist nicht verfügbar" detail="Der angeforderte Bereich ist nicht Teil der veröffentlichten Länder-Navigation." />}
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
  return <p className="mt-5 max-w-2xl rounded-lg border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-sm leading-6 text-[#64748b]">
    Eine ausführliche Länderbeschreibung ist in den redaktionellen Daten noch nicht hinterlegt. Bis dahin bleibt es bei der geprüften Katalogbezeichnung.
  </p>;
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
  const countyOptions = [...new Set(feedItems.flatMap((item) => item.county ? [item.county] : []))]
    .sort((a, b) => a.localeCompare(b, locale, { sensitivity: "base" }));
  const cityOptions = [...new Set(feedItems.flatMap((item) => item.city ? [item.city] : []))]
    .sort((a, b) => a.localeCompare(b, locale, { sensitivity: "base" }));
  const displayedItems = type === "jobs" && filters.order === "oldest" ? [...items].reverse() : items;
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
  return <section aria-labelledby="country-listing-title">
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">Öffentlicher Länder-Feed</p>
        <h2 id="country-listing-title" className="mt-2 text-3xl font-semibold">{kind} in {text.country}</h2>
        <p className="mt-3 max-w-2xl leading-7 text-[#64748b]">
          Die Ergebnisse stammen ausschließlich aus dem freigegebenen Feed für {text.country}. Neue Einreichungen und Anmeldungen bleiben pausiert.
        </p>
      </div>
      <aside className="h-fit rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <div><h3 className="font-bold text-[#0f1f4a]">{submissionsPaused ? "Einreichungen pausiert" : "Feed-Status"}</h3><p className="mt-2 text-sm leading-6 text-[#475569]">{text.registerNote}</p></div>
        </div>
      </aside>
    </div>

    <form onSubmit={onSubmitFilters} className="mt-7 rounded-xl border border-[#e2e8f0] bg-white p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="flex min-h-12 items-center gap-3 rounded-lg border border-[#dbe3ea] px-3">
          <Search className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <span className="sr-only">In {kind} nach Gewerk oder Stichwort suchen</span>
          <input value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Gewerk oder Stichwort" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#94a3b8]" data-testid={`input-filter-${type}`} />
        </label>
        <label className="flex min-h-12 items-center gap-3 rounded-lg border border-[#dbe3ea] px-3">
          <MapPin className="h-4 w-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <span className="sr-only">In {kind} nach Region oder Ort suchen</span>
          <input value={region} onChange={event => onRegionChange(event.target.value)} placeholder={type === "jobs" ? "Region oder Stadt" : text.regional} className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-[#94a3b8]" data-testid={`input-region-${type}`} />
        </label>
        <p className="flex min-h-11 items-center px-3 text-sm font-semibold text-[#475569]" role="status" aria-live="polite">
          {isLoading ? "Feed wird geladen …" : error ? "Feed nicht verfügbar" : `${items.length} von ${total} Einträgen`}
        </p>
      </div>

      <div className="mt-5 border-t border-[#e2e8f0] pt-4">
        <h3 className="flex items-center gap-2 font-semibold text-[#0f1f4a]">
          <SlidersHorizontal className="h-4 w-4 text-[#1e3a8a]" aria-hidden="true" />
          Suche verfeinern
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Gewerk / Kategorie</span>
            <select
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

          {(type === "masters" || type === "jobs") && <label className="flex flex-col gap-1.5 text-sm font-medium">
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
                <option value="DE">Deutschland</option>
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
  return <article className="max-w-4xl" data-testid={`country-page-${section}`}>
    <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-[0_5px_20px_rgba(24,43,55,.035)]">
      <div className="border-b border-[#e2e8f0] bg-[#eff6ff] px-6 py-7 md:px-8">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#f97316]">{section === "legal" ? "Länderinformationen" : section === "tips" ? "Praxiswissen" : "Fachmeister · " + countryLabel}</p>
        {!leadAtHero && <h2 className="mt-2 text-3xl font-semibold text-[#0f1f4a]">{section === "tips" ? "Drei einfache Ansätze" : page?.title ?? title}</h2>}
        {lead && !leadAtHero && <p className="mt-3 max-w-3xl text-base leading-7 text-[#475569]">{lead}</p>}
      </div>
      <div className="space-y-5 p-6 leading-7 text-[#475569] md:p-8">
        {displayedParagraphs.map((paragraph, index) => <p key={`${section}-paragraph-${index}`}>{paragraph}</p>)}
        {sections.map((block, index) => <section key={`${section}-section-${index}`} className="border-t border-[#e2e8f0] pt-5">
          {(block.title || block.heading) && <h3 className="mb-2 text-lg font-bold text-[#0f1f4a]">{block.title ?? block.heading}</h3>}
          {(block.paragraphs ?? [block.body ?? block.text].filter((part): part is string => Boolean(part))).map((paragraph, paragraphIndex) => <p key={`${index}-${paragraphIndex}`} className="mt-2">{paragraph}</p>)}
        </section>)}
        {section === "tips" && <Link href={countryPath(country, "/categories")} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a]"><BookOpen className="h-4 w-4" aria-hidden="true" />Gewerke-Katalog ansehen<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        {section === "ads" && <Link href={countryPath(country, "/contact")} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 font-semibold text-white hover:bg-[#0f1f4a]"><Mail className="h-4 w-4" aria-hidden="true" />Kontakt aufnehmen<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        {section === "info" && <Link href={countryPath(country, "/legal")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#1e3a8a]">Rechtliche Informationen<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        {section === "about" && <Link href={countryPath(country, "/categories")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#1e3a8a]">Zum Gewerke-Katalog<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        {section === "legal" && <nav className="border-t border-[#e2e8f0] pt-5" aria-label="Länderspezifische Rechtstexte">
          <p className="mb-3 text-sm font-bold text-[#0f1f4a]">{detailSlug ? "Weitere Rechtstexte" : "Einzelne Rechtstexte"}</p>
          <div className="grid gap-2 sm:grid-cols-2">{[
            ["Nutzungsbedingungen", "terms"], ["Datenschutz", "privacy"], ["Cookies", "cookies"], ["Impressum", "imprint"],
          ].map(([label, path]) => <Link key={path} href={countryPath(country, `/legal/${path}`)} className="flex min-h-11 items-center justify-between rounded-lg bg-[#eff6ff] px-4 text-sm font-semibold text-[#334155] hover:bg-[#dbeafe]">{label}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>)}</div>
        </nav>}
        {section === "contact" && page?.email && <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] p-4 text-sm text-[#713f12]">
          <p className="font-semibold">E-Mail laut vorhandenem Website-Konfigurationsstand</p>
          <a href={`mailto:${page.email}`} className="mt-2 inline-flex min-h-10 items-center gap-2 font-bold underline underline-offset-2"><Mail className="h-4 w-4" aria-hidden="true" />{page.email}</a>
          {page.emailDeliveryVerified === false && <p className="mt-1">Die Erreichbarkeit wurde nicht unabhängig bestätigt; die Adresse ist keine bestätigte Betreiberidentität.</p>}
        </div>}
      </div>
    </div>
  </article>;
}