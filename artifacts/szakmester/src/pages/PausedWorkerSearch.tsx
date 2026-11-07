import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Clock3, MapPin, RotateCcw, Search, SlidersHorizontal, UsersRound } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { resolveCategoryLabel } from "@/lib/categories-live";
import { useWorkerProfessionGroups as useCategoryGroups } from "@/lib/worker-professions-live";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { HU_SETTLEMENTS } from "@/lib/hu-settlements";
import { WorkerSeekerPresentation } from "@/components/WorkerSeekerPresentation";
import "./PausedWorkerSearch.css";

const counties = [...new Set(HU_SETTLEMENTS.map((settlement) => settlement.county))]
  .sort((a, b) => a.localeCompare(b, "hu"));

const workTypes = [
  { id: "full", label: "Teljes munkaidő" },
  { id: "part", label: "Részmunkaidő" },
  { id: "occasional", label: "Alkalmi munka" },
  { id: "side", label: "Másodállás" },
] as const;
const workerStatuses = [
  { id: "other", label: "Egyéb" },
  { id: "student", label: "Tanuló" },
  { id: "retired", label: "Nyugdíjas" },
] as const;
type WorkType = typeof workTypes[number]["id"];
type WorkerStatus = typeof workerStatuses[number]["id"];
type ProfessionMode = "desired" | "experience";
type Country = { code: string; name: string };
import { WorkerQuizResults, type WorkerQuizResult } from "@/components/WorkerQuizResults";

type PublicLanguage = { code: string; spoken?: string; written?: string; listening?: string; reading?: string; motherTongue?: boolean };
type PublicAvailability = { day: number; slots: Array<{ from: string; to: string }> };
type PublicContact = {
  country: string; consent: boolean; email?: string; phone?: string; whatsapp?: string; viber?: string; social?: string[];
};
type PublicAdvertiserDetails = {
  publicName?: string; age?: number; timezone?: string; availability?: PublicAvailability[];
  languages?: PublicLanguage[]; contacts?: PublicContact[];
};
type PublicWorker = {
  id: string | number;
  displayName: string;
  county: string;
  categorySlugs: string[];
  subcategories: Array<{ parentSlug?: string; slug: string; name?: string }> | string[];
  workTypes: WorkType[];
  workerStatus: WorkerStatus;
  workCountries: string[];
  workCounties: string[];
  bio?: string;
  publicBio?: string;
  experienceDescription?: string;
  desiredCategorySlugs?: string[];
  experienceCategorySlugs?: string[];
  availability?: PublicAvailability[] | string;
  advertiserDetails?: PublicAdvertiserDetails;
  age?: number;
  avatarUrl?: string;
  quizResults?: WorkerQuizResult[];
};
type SearchState = {
  category: string;
  subcategory: string;
  county: string;
  country: string;
  workTypes: WorkType[];
  workerStatus: string;
  search: string;
  professionMode: ProfessionMode;
};
type SearchResponse = { items: PublicWorker[]; total: number };

declare global {
  interface Window {
    PublicWorkerSearchModeEvent?: (mode: ProfessionMode) => void;
    AdvertiserDetails?: {
      renderPublic: (host: HTMLElement, details: PublicAdvertiserDetails, locale: string) => void;
    };
  }
}

let advertiserDetailsAssets: Promise<void> | null = null;
function ensureAdvertiserDetailsAssets(): Promise<void> {
  if (window.AdvertiserDetails) return Promise.resolve();
  if (!advertiserDetailsAssets) {
    advertiserDetailsAssets = new Promise((resolve, reject) => {
      const base = import.meta.env.BASE_URL;
      const href = `${base}css/advertiser-details-v1.css`;
      if (![...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some((link) => link.href === new URL(href, location.href).href)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.append(link);
      }
      const script = document.createElement("script");
      script.src = `${base}js/advertiser-details-v1.js`;
      script.async = true;
      script.onload = () => window.AdvertiserDetails ? resolve() : reject(new Error("Advertiser details unavailable"));
      script.onerror = () => reject(new Error("Advertiser details unavailable"));
      document.head.append(script);
    });
  }
  return advertiserDetailsAssets;
}

function safeWorkerAvatar(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.href);
    const expectedLocalPath = `${import.meta.env.BASE_URL}php/worker-photo.php`.replace(/\/{2,}/g, "/");
    const exactPhotoEndpoint = url.pathname === "/php/worker-photo.php" || url.pathname === expectedLocalPath;
    if (url.username || url.password || url.hash) return "";
    const trustedPhotoOrigin = url.origin === "https://www.szakmester.hu" || url.origin === window.location.origin;
    if (exactPhotoEndpoint && trustedPhotoOrigin && url.searchParams.size === 1 &&
      /^[1-9]\d{0,17}$/.test(url.searchParams.get("id") || "")) return url.href;
    const staticIcon = url.origin === window.location.origin && !url.search &&
      /^\/images\/[A-Za-z0-9._/-]+\.(?:svg|png|webp)$/i.test(url.pathname) && !url.pathname.includes("..");
    return staticIcon ? url.href : "";
  } catch {
    return "";
  }
}

function publicWorkerAge(worker: PublicWorker): number | null {
  const age = Number.isInteger(worker.advertiserDetails?.age) ? worker.advertiserDetails?.age : worker.age;
  return Number.isInteger(age) && (age as number) >= 16 && (age as number) <= 99 ? age as number : null;
}

function readQuery(): URLSearchParams {
  if (typeof window === "undefined") return new URLSearchParams();
  const hashQuery = window.location.hash.indexOf("?");
  return new URLSearchParams(hashQuery === -1 ? window.location.search : window.location.hash.slice(hashQuery + 1));
}

function searchFromUrl(): SearchState {
  const query = readQuery();
  const requestedTypes = (query.get("workType") || "").split(",").filter((value): value is WorkType =>
    workTypes.some((item) => item.id === value));
  return {
    category: query.get("category") || "",
    subcategory: query.get("subcategory") || "",
    county: counties.includes(query.get("county") || "") ? query.get("county") || "" : "",
    country: query.get("country") || "",
    workTypes: requestedTypes,
    workerStatus: workerStatuses.some((item) => item.id === query.get("workerStatus"))
      ? query.get("workerStatus") || "" : "",
    search: (query.get("search") || "").slice(0, 120),
    professionMode: (query.get("professionMode") || query.get("filterType")) === "experience" ? "experience" : "desired",
  };
}

function writeSearchToUrl(search: SearchState) {
  const query = new URLSearchParams();
  // Keep the explicit quiz entry while worker-search filters synchronize the preview URL.
  if (new URLSearchParams(window.location.search).get("teszt") === "logic") {
    query.set("teszt", "logic");
  }
  for (const key of ["category", "subcategory", "county", "country", "workerStatus", "search", "professionMode"] as const) {
    const value = search[key];
    if (value) query.set(key, value);
  }
  if (search.workTypes.length) query.set("workType", search.workTypes.join(","));
  const suffix = query.size ? `?${query.toString()}` : "";
  const routeHash = window.location.hash.split("?")[0];
  if (routeHash.startsWith("#/")) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${routeHash}${suffix}`);
  } else {
    window.history.replaceState(null, "", `${window.location.pathname}${suffix}${window.location.hash}`);
  }
}

function isWorker(value: unknown): value is PublicWorker {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (typeof row.id === "string" || typeof row.id === "number") &&
    typeof row.displayName === "string" && row.displayName.trim().length > 0 &&
    typeof row.county === "string" &&
    Array.isArray(row.categorySlugs) && row.categorySlugs.every((slug) => typeof slug === "string") &&
    Array.isArray(row.subcategories) && row.subcategories.every((item) =>
      typeof item === "string" ||
      (item !== null && typeof item === "object" &&
        typeof (item as Record<string, unknown>).slug === "string" &&
        ((item as Record<string, unknown>).name === undefined || typeof (item as Record<string, unknown>).name === "string") &&
        ((item as Record<string, unknown>).parentSlug === undefined || typeof (item as Record<string, unknown>).parentSlug === "string"))
    ) &&
    Array.isArray(row.workTypes) && row.workTypes.every((type) => workTypes.some((item) => item.id === type)) &&
    workerStatuses.some((item) => item.id === row.workerStatus) &&
    Array.isArray(row.workCountries) && row.workCountries.every((country) => typeof country === "string") &&
    Array.isArray(row.workCounties) && row.workCounties.every((county) => typeof county === "string") &&
    (row.bio === undefined || typeof row.bio === "string") &&
    (row.publicBio === undefined || typeof row.publicBio === "string") &&
    (row.experienceDescription === undefined || typeof row.experienceDescription === "string") &&
    (row.desiredCategorySlugs === undefined || Array.isArray(row.desiredCategorySlugs) && row.desiredCategorySlugs.every((slug) => typeof slug === "string")) &&
    (row.experienceCategorySlugs === undefined || Array.isArray(row.experienceCategorySlugs) && row.experienceCategorySlugs.every((slug) => typeof slug === "string")) &&
    (row.avatarUrl === undefined || typeof row.avatarUrl === "string");
}

export function PausedWorkerSearch() {
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [filters, setFilters] = useState<SearchState>(searchFromUrl);
  const [selectedWorker, setSelectedWorker] = useState<PublicWorker | null>(null);
  const detailDialogRef = useRef<HTMLDialogElement>(null);
  const advertiserDetailsHostRef = useRef<HTMLDivElement>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryError, setCountryError] = useState<string | null>(null);
  const [subcategories, setSubcategories] = useState<Array<{ slug: string; name: string }>>([]);
  const [subcategoryLoading, setSubcategoryLoading] = useState(false);
  const [subcategoryError, setSubcategoryError] = useState(false);
  const [workers, setWorkers] = useState<PublicWorker[]>([]);
  const [total, setTotal] = useState(0);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [linkedProfession] = useState(() => readQuery().get("profession"));
  useEffect(() => {
    const bridge = (mode: ProfessionMode) => setFilters((current) => ({ ...current, professionMode: mode }));
    window.PublicWorkerSearchModeEvent = bridge;
    return () => {
      if (window.PublicWorkerSearchModeEvent === bridge) delete window.PublicWorkerSearchModeEvent;
    };
  }, []);
  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selectedWorker && !dialog.open) dialog.showModal();
    else if (!selectedWorker && dialog.open) dialog.close();
  }, [selectedWorker]);
  useEffect(() => {
    if (!selectedWorker) return;
    let active = true;
    const host = advertiserDetailsHostRef.current;
    if (!host) return;
    const source = selectedWorker.advertiserDetails;
    if (!source && publicWorkerAge(selectedWorker) === null && !Array.isArray(selectedWorker.availability)) return;
    const publicDetails: PublicAdvertiserDetails = {
      ...(typeof source?.publicName === "string" ? { publicName: source.publicName } : {}),
      ...(publicWorkerAge(selectedWorker) !== null ? { age: publicWorkerAge(selectedWorker) as number } : {}),
      ...(typeof source?.timezone === "string" ? { timezone: source.timezone } : {}),
      ...(Array.isArray(source?.availability) ? { availability: source.availability } :
        Array.isArray(selectedWorker.availability) ? { availability: selectedWorker.availability } : {}),
      ...(Array.isArray(source?.languages) ? { languages: source.languages } : {}),
      ...(Array.isArray(source?.contacts) ? { contacts: source.contacts.filter((contact) => contact?.consent === true) } : {}),
    };
    host.replaceChildren();
    void ensureAdvertiserDetailsAssets().then(() => {
      if (active && host.isConnected && window.AdvertiserDetails) {
        window.AdvertiserDetails.renderPublic(host, publicDetails, "hu");
      }
    }).catch(() => {
      if (active && host.isConnected) host.textContent = "A nyilvános nyelvi és kapcsolati adatok most nem tölthetők be.";
    });
    return () => { active = false; };
  }, [selectedWorker]);
  useEffect(() => {
    if (!linkedProfession) return;
    let active = true;
    type LinkRow = { slug: string; parentSlug?: string; urlSlugs?: Record<string, string> };
    Promise.all(["data/worker-professions.json", "data/worker-profession-specialties.json"].map(async path => {
      const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { cache: "no-store" });
      if (!response.ok) throw new Error("A szakmai hivatkozás nem tölthető be.");
      const rows: unknown = await response.json();
      if (!Array.isArray(rows)) throw new Error("Hibás szakmai hivatkozás.");
      return rows as LinkRow[];
    })).then(([rows, children]) => {
      const matches = (row: LinkRow) => row.slug === linkedProfession || Object.values(row.urlSlugs || {}).includes(linkedProfession);
      const parent = rows.find(matches), child = parent ? undefined : children.find(matches);
      const category = parent?.slug || child?.parentSlug;
      if (active && category) setFilters(current => ({ ...current, category, subcategory: child?.slug || "" }));
    }).catch(() => { if (active) setResultsError("A szakmai hivatkozás nem tölthető be."); });
    return () => { active = false; };
  }, [linkedProfession]);
  const categories = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const countryNames = useMemo(() => new Map(countries.map((country) => [country.code, country.name])), [countries]);
  const selectedCategory = categories.find((category) => category.id === filters.category);

  useSeo({
    title: "Állásbörze | Szakmester.hu",
    description: "Munkát kereső emberek jóváhagyott profiljai szűrhetők szakma, munkavégzési hely és munkaidő szerint.",
    canonical: "/allasborze-allashirdetesek-allas-kereses",
  });

  useEffect(() => {
    let active = true;
    const loadCountries = async () => {
      setCountryError(null);
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/work-countries.json`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && typeof item.code === "string" && /^[A-Z]{2}$/.test(item.code) &&
          typeof item.name === "string" && item.name.trim()
        )) throw new Error("Hibás országlista");
        if (active) setCountries(data as Country[]);
      } catch {
        if (active) setCountryError("Az országlista nem tölthető be.");
      }
    };
    void loadCountries();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const updateFromBrowser = () => setFilters(searchFromUrl());
    window.addEventListener("popstate", updateFromBrowser);
    window.addEventListener("hashchange", updateFromBrowser);
    return () => {
      window.removeEventListener("popstate", updateFromBrowser);
      window.removeEventListener("hashchange", updateFromBrowser);
    };
  }, []);

  useEffect(() => {
    writeSearchToUrl(filters);
  }, [filters]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    if (!filters.category) {
      setSubcategories([]);
      setSubcategoryError(false);
      setSubcategoryLoading(false);
      setFilters((current) => current.subcategory ? { ...current, subcategory: "" } : current);
      return () => controller.abort();
    }
    setSubcategoryLoading(true);
    setSubcategoryError(false);
    fetch(`${import.meta.env.BASE_URL}php/worker-profession-specialties.php?parent=${encodeURIComponent(filters.category)}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && item.parentSlug === filters.category && typeof item.slug === "string" && typeof item.name === "string"
        )) throw new Error("Hibás alkategóriaadat");
        return data as Array<{ slug: string; name: string }>;
      })
      .then((data) => {
        if (!active) return;
        setSubcategories(data);
        setFilters((current) => current.subcategory && !data.some((item) => item.slug === current.subcategory)
          ? { ...current, subcategory: "" } : current);
        setSubcategoryLoading(false);
      })
      .catch(() => {
        if (!active || controller.signal.aborted) return;
        setSubcategories([]);
        setSubcategoryError(true);
        setSubcategoryLoading(false);
      });
    return () => { active = false; controller.abort(); };
  }, [filters.category]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setResultsLoading(true);
      setResultsError(null);
      const query = new URLSearchParams();
      if (filters.category) query.set("category", filters.category);
      if (filters.subcategory) query.set("subcategory", filters.subcategory);
      if (filters.county) query.set("county", filters.county);
      if (filters.country) query.set("country", filters.country);
      if (filters.workTypes.length) query.set("workType", filters.workTypes.join(","));
      if (filters.workerStatus) query.set("workerStatus", filters.workerStatus);
      if (filters.search.trim()) query.set("search", filters.search.trim());
      query.set("professionMode", filters.professionMode);
      query.set("filterType", filters.professionMode);
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}php/public-workers.php?${query.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload: unknown = await response.json();
        if (!payload || typeof payload !== "object") throw new Error("Hibás válasz");
        const data = payload as Record<string, unknown>;
        if (!Array.isArray(data.items) || !data.items.every(isWorker) ||
          typeof data.total !== "number" || !Number.isInteger(data.total) || data.total < 0) {
          throw new Error("Hibás profiladat");
        }
        if (!controller.signal.aborted) {
          setWorkers(data.items);
          setTotal(data.total);
          setResultsLoading(false);
        }
      } catch {
        if (controller.signal.aborted) return;
        setWorkers([]);
        setTotal(0);
        setResultsError("A munkakeresői profilokat most nem sikerült betölteni. Próbálja újra később.");
        setResultsLoading(false);
      }
    }, filters.search.trim() ? 300 : 0);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [filters]);

  const conditions = [
    ...(selectedCategory ? [selectedCategory.label] : []),
    ...(filters.subcategory ? [subcategories.find((item) => item.slug === filters.subcategory)?.name || filters.subcategory] : []),
    ...(filters.county ? [`Munkavégzés megye: ${filters.county}`] : []),
    ...(filters.country ? [countryNames.get(filters.country) || filters.country] : []),
    ...(filters.category ? [filters.professionMode === "desired" ? "Keresett szakma" : "Tapasztalati szakma"] : []),
    ...workTypes.filter((item) => filters.workTypes.includes(item.id)).map((item) => item.label),
    ...(filters.workerStatus ? [workerStatuses.find((item) => item.id === filters.workerStatus)?.label || ""] : []),
    ...(filters.search.trim() ? [`Keresés: ${filters.search.trim()}`] : []),
  ].filter(Boolean);

  function setFilter<K extends keyof SearchState>(key: K, value: SearchState[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function toggleWorkType(id: WorkType) {
    setFilters((current) => ({
      ...current,
      workTypes: current.workTypes.includes(id)
        ? current.workTypes.filter((type) => type !== id)
        : [...current.workTypes, id],
    }));
  }

  function resetFilters() {
    setFilters({ category: "", subcategory: "", county: "", country: "", workTypes: [], workerStatus: "", search: "", professionMode: "desired" });
  }

  function retrySearch() {
    setFilters((current) => ({ ...current }));
  }

  return (
    <main className="worker-search">
      <header className="worker-search__hero">
        <div className="worker-search__container">
          <Link href={CATEGORY_BASE_PATH} className="worker-search__back" data-testid="link-back-categories">
            <ArrowLeft size={16} aria-hidden="true" /> Kategóriák böngészése
          </Link>
          <div className="worker-search__hero-grid">
            <div>
              <p className="worker-search__eyebrow"><span /> SZAKMESTER.HU / ÁLLÁSBÖRZE</p>
              <h1 data-testid="text-worker-search-heading">Találja meg<br /><em>a megfelelő embert.</em></h1>
              <p className="worker-search__lead">Keressen jóváhagyott munkakeresői profilokat szakma, vállalt helyszín és munkarend szerint.</p>
              <p className="worker-search__free"><strong>0 Ft</strong><span>A munkát kereső hirdetése és munkakeresése díjmentes. A nyilvános megjelenés jelenleg szünetel.</span></p>
            </div>
            <div className="worker-search__hero-aside" aria-hidden="true">
              <span className="worker-search__hero-aside-index">01 / MUNKAKERESŐK</span>
              <div className="worker-search__hero-aside-symbol"><UsersRound size={43} strokeWidth={1.3} /></div>
              <span className="worker-search__hero-aside-caption">KIZÁRÓLAG<br />JÓVÁHAGYOTT PROFILOK.</span>
            </div>
          </div>
        </div>
      </header>

      <div className="worker-search__container worker-search__body">
        <section className="worker-search__panel" aria-labelledby="worker-filters-title">
          <div className="worker-search__panel-heading">
            <div className="worker-search__title-wrap">
              <span className="worker-search__title-icon"><SlidersHorizontal size={21} aria-hidden="true" /></span>
              <div><p className="worker-search__kicker">KERESÉSI SZEMPONTOK</p><h2 id="worker-filters-title">Kit keres?</h2></div>
            </div>
            <span className="worker-search__pause-badge"><span /> Csak jóváhagyott profilok</span>
          </div>

          <div className="worker-search__form">
            <div className="worker-search__row worker-search__row--primary">
              <div className="worker-search__field">
                <label htmlFor="worker-category">Szakmai kategória</label>
                {categoriesLoading ? <div className="worker-search__skeleton" role="status">Kategóriák betöltése…</div> :
                  categoriesError ? <div className="worker-search__category-error" role="alert">{categoriesError}</div> :
                    <select id="worker-category" value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value, subcategory: "" }))} data-testid="select-category">
                      <option value="">Bármely kategória</option>
                      {groups.map((group) => <optgroup key={group.id} label={group.label}>
                        {group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                      </optgroup>)}
                    </select>}
              </div>
              <div className="worker-search__field">
                <label htmlFor="worker-subcategory">Alkategória</label>
                {subcategoryError ? <p className="worker-search__category-error" role="alert">Az alkategóriák nem tölthetők be. Válasszon másik kategóriát vagy próbálja újra később.</p> :
                  <select id="worker-subcategory" value={filters.subcategory} onChange={(event) => setFilter("subcategory", event.target.value)}
                    disabled={!filters.category || subcategoryLoading || subcategories.length === 0} data-testid="select-subcategory">
                    <option value="">{!filters.category ? "Előbb válasszon kategóriát" : subcategoryLoading ? "Betöltés…" : subcategories.length ? "Bármely alkategória" : "Nincs alkategória"}</option>
                    {subcategories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>}
              </div>
            </div>

            <div className="worker-search__row worker-search__row--profession-mode">
              <div className="worker-search__field">
                <label htmlFor="worker-profession-mode">A kiválasztott szakma típusa</label>
                <select id="worker-profession-mode" data-worker-profession-mode value={filters.professionMode}
                  onChange={(event) => setFilter("professionMode", event.target.value === "experience" ? "experience" : "desired")}>
                  <option value="desired">Jövőben keresett munkák</option>
                  <option value="experience">Korábban végzett munkák</option>
                </select>
              </div>
            </div>
            <div className="worker-search__divider" />

            <div className="worker-search__row worker-search__row--primary">
              <div className="worker-search__field">
                <label htmlFor="worker-county">Hol szeretne dolgozni? Megye</label>
                <div className="worker-search__select-wrap worker-search__select-wrap--icon">
                  <MapPin size={17} aria-hidden="true" />
                  <select id="worker-county" value={filters.county} onChange={(event) => setFilter("county", event.target.value)} data-testid="select-county">
                    <option value="">Bármely megye</option>
                    {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </div>
              </div>
              <div className="worker-search__field">
                <label htmlFor="worker-country">Vállal munkát ebben az országban</label>
                <select id="worker-country" value={filters.country} onChange={(event) => setFilter("country", event.target.value)} data-testid="select-country">
                  <option value="">{countryError ? "Az országlista nem érhető el" : "Bármely ország"}</option>
                  {countries.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
                </select>
                {countryError && <p className="worker-search__validation" role="alert">{countryError}</p>}
              </div>
            </div>

            <div className="worker-search__divider" />

            <div className="worker-search__row worker-search__row--details">
              <fieldset className="worker-search__group">
                <legend>Munkavégzés formája</legend>
                <p className="worker-search__hint">Több feltétel is választható.</p>
                <div className="worker-search__choices">
                  {workTypes.map((item) => <button key={item.id} type="button" className="worker-search__choice"
                    aria-pressed={filters.workTypes.includes(item.id)} onClick={() => toggleWorkType(item.id)} data-testid={`button-work-${item.id}`}>
                    <span className="worker-search__check" aria-hidden="true" />{item.label}
                  </button>)}
                </div>
              </fieldset>
              <div className="worker-search__field">
                <label htmlFor="worker-status">Munkakereső státusza</label>
                <select id="worker-status" value={filters.workerStatus} onChange={(event) => setFilter("workerStatus", event.target.value)} data-testid="select-worker-status">
                  <option value="">Mindegy</option>
                  {workerStatuses.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </div>
            </div>

            <div className="worker-search__divider" />

            <div className="worker-search__field worker-search__keyword">
              <label htmlFor="worker-search-term">Kulcsszó</label>
              <div className="worker-search__keyword-wrap"><Search size={17} aria-hidden="true" />
                <input id="worker-search-term" type="search" maxLength={120} value={filters.search}
                  onChange={(event) => setFilter("search", event.target.value)} placeholder="Szakma, bemutatkozás vagy tapasztalat"
                  data-testid="input-worker-search" />
              </div>
            </div>
            <p className="worker-search__privacy-note"><Clock3 size={16} aria-hidden="true" /> A találatok kizárólag a munkakereső kifejezett hozzájárulásával közzétett, admin által jóváhagyott profilokat tartalmazzák. Elérhetőséget nem jelenítünk meg.</p>
          </div>

          <div className="worker-search__summary">
            <div className="worker-search__summary-copy">
              <p className="worker-search__kicker">MEGADOTT FELTÉTELEK</p>
              {conditions.length ? <div className="worker-search__tags" data-testid="list-selected-conditions">
                {conditions.map((condition, index) => <span key={`${condition}-${index}`}>{condition}</span>)}
              </div> : <p className="worker-search__summary-empty">Még nincs kiválasztott feltétel.</p>}
            </div>
            <button type="button" className="worker-search__reset" onClick={resetFilters} data-testid="button-reset-filters">
              <RotateCcw size={15} aria-hidden="true" /> Szűrők törlése
            </button>
          </div>
        </section>

        <section className="worker-search__results" aria-labelledby="worker-results-title">
          <div className="worker-search__results-heading">
            <div><p className="worker-search__kicker">MUNKAKERESŐI PROFILOK</p><h2 id="worker-results-title">Találatok {resultsLoading ? "" : `(${total})`}</h2></div>
            <span><UsersRound size={16} aria-hidden="true" /> Jóváhagyott profilok</span>
          </div>
          {resultsLoading ? <p className="worker-search__result-state" role="status">A jóváhagyott profilok betöltése…</p> :
            resultsError ? <div className="worker-search__result-state worker-search__result-state--error" role="alert">
              <p>{resultsError}</p><button type="button" onClick={retrySearch}>Újrapróbálkozás</button>
            </div> :
              workers.length === 0 ? <div className="worker-search__result-state" role="status">
                <BriefcaseBusiness size={25} aria-hidden="true" /><p>{conditions.length ? "A megadott feltételekkel jelenleg nincs jóváhagyott munkakereső profil." : "Jelenleg nincs megjeleníthető munkakeresői profil."}</p>
              </div> : <div className="worker-search__cards" data-testid="list-worker-results">
                {workers.map((worker) => {
                  const professionSlugs = filters.professionMode === "desired"
                    ? (worker.desiredCategorySlugs ?? worker.categorySlugs)
                    : (worker.experienceCategorySlugs ?? worker.categorySlugs);
                  const avatarUrl = safeWorkerAvatar(worker.avatarUrl);
                  const publicAge = publicWorkerAge(worker);
                  return (
                    <article className="worker-search__card" key={worker.id} data-testid="card-worker-result"
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest("a,button,input,select,textarea,summary,[role='button']")) return;
                        setSelectedWorker(worker);
                      }}>
                      <div className="worker-search__card-heading"><span className="worker-search__avatar" aria-hidden="true">
                        {avatarUrl ? <img src={avatarUrl} alt="" loading="lazy" decoding="async" /> : worker.displayName.slice(0, 1).toLocaleUpperCase("hu")}
                      </span>
                        <div><h3>{worker.displayName}{publicAge !== null ? ` · ${publicAge} éves` : ""}</h3><p>{professionSlugs.map((slug) => resolveCategoryLabel(slug, groups)).join(" · ")}</p></div>
                      </div>
                       {worker.subcategories.length > 0 && <p className="worker-search__card-copy">{worker.subcategories.map((item) => typeof item === "string" ? item : item.name || item.slug).join(" · ")}</p>}
                      {(worker.publicBio || worker.bio) && <p className="worker-search__card-copy">{worker.publicBio || worker.bio}</p>}
                      {worker.experienceDescription && <p className="worker-search__card-copy">{worker.experienceDescription}</p>}
                      <WorkerQuizResults results={worker.quizResults} />
                      <div className="worker-search__card-tags">
                        {worker.workTypes.map((type) => <span key={type}>{workTypes.find((item) => item.id === type)?.label || type}</span>)}
                        {workerStatuses.find((item) => item.id === worker.workerStatus)?.label && <span>{workerStatuses.find((item) => item.id === worker.workerStatus)?.label}</span>}
                        {worker.workCountries.map((code) => <span key={code}>{countryNames.get(code) || code}</span>)}
                        {worker.workCounties.map((name) => <span key={name}>{name} megye</span>)}
                      </div>
                      <button type="button" className="worker-search__open-ad" onClick={() => setSelectedWorker(worker)} aria-haspopup="dialog">Teljes hirdetés</button>
                    </article>
                  );
                })}
              </div>}
          {total > workers.length && <p className="worker-search__results-more">Az API a {total} találatból {workers.length} profilt adott vissza.</p>}
        </section>

        <section className="worker-search__availability" role="note">
          <span className="worker-search__availability-icon"><Clock3 size={25} strokeWidth={1.7} aria-hidden="true" /></span>
          <div><p className="worker-search__kicker">ADATVÉDELEM</p><h2>Csak jóváhagyott, hozzájárulással közzétett profilok</h2>
            <p>A teljes név, telefonszám, e-mail-cím, lakóhely és más kapcsolattartási adat nem jelenik meg a keresőben.</p></div>
           <button type="button" onClick={() => document.getElementById("worker-category")?.focus()} className="worker-search__browse" data-testid="link-browse-categories">
             Szakma választása a keresőben <ArrowRight size={17} aria-hidden="true" />
           </button>
        </section>
        <div className="worker-search__guide"><WorkerSeekerPresentation /></div>
      </div>
      <dialog ref={detailDialogRef} className="worker-search__detail-dialog" aria-labelledby="worker-public-detail-title"
        onCancel={() => setSelectedWorker(null)} onClose={() => setSelectedWorker(null)}
        onClick={(event) => { if (event.target === event.currentTarget) detailDialogRef.current?.close(); }}>
        {selectedWorker && <div className="worker-search__detail-inner">
          <button type="button" className="worker-search__detail-close" onClick={() => detailDialogRef.current?.close()}>Bezárás</button>
          <p className="worker-search__kicker">JÓVÁHAGYOTT MUNKAKERESŐI PROFIL</p>
          <h2 id="worker-public-detail-title">{selectedWorker.displayName}</h2>
          {safeWorkerAvatar(selectedWorker.avatarUrl) && <img className="worker-search__detail-photo" src={safeWorkerAvatar(selectedWorker.avatarUrl)} alt={selectedWorker.displayName} />}
           <section><h3>Jövőben keresett munkák</h3><p>{(selectedWorker.desiredCategorySlugs ?? selectedWorker.categorySlugs).map((slug) => resolveCategoryLabel(slug, groups)).join(" · ") || "Nincs megadva"}</p></section>
           <section><h3>Korábban végzett munkák</h3><p>{(selectedWorker.experienceCategorySlugs ?? []).map((slug) => resolveCategoryLabel(slug, groups)).join(" · ") || "Nincs megadva"}</p></section>
          {selectedWorker.subcategories.length > 0 && <section><h3>Szakterületek</h3><p>{selectedWorker.subcategories.map((item) => typeof item === "string" ? item : item.name || item.slug).join(" · ")}</p></section>}
          {(selectedWorker.publicBio || selectedWorker.bio) && <section><h3>Bemutatkozás</h3><p className="worker-search__detail-copy">{selectedWorker.publicBio || selectedWorker.bio}</p></section>}
          {selectedWorker.experienceDescription && <section><h3>Tapasztalat</h3><p className="worker-search__detail-copy">{selectedWorker.experienceDescription}</p></section>}
          {typeof selectedWorker.availability === "string" && <section><h3>Elérhetőség</h3><p>{selectedWorker.availability}</p></section>}
          <section><h3>Munkavállalás</h3><p>{[
            ...selectedWorker.workTypes.map((type) => workTypes.find((item) => item.id === type)?.label || type),
            ...selectedWorker.workCountries.map((code) => countryNames.get(code) || code),
            ...selectedWorker.workCounties.map((county) => `${county} megye`),
            ...(workerStatuses.find((item) => item.id === selectedWorker.workerStatus)?.label
              ? [workerStatuses.find((item) => item.id === selectedWorker.workerStatus)?.label as string] : []),
            ...(selectedWorker.county ? [`Lakómegye: ${selectedWorker.county}`] : []),
          ].join(" · ") || "Nincs megadva"}</p></section>
          <div ref={advertiserDetailsHostRef} className="worker-search__advertiser-details" />
          <WorkerQuizResults results={selectedWorker.quizResults} />
        </div>}
      </dialog>
    </main>
  );
}