import { ListingAdsAfter, useListingBanners } from "@/components/ads/BannerSlot";
import { useState, useRef, useEffect, Fragment } from "react";
import { useSeo } from "@/hooks/useSeo";
import { SzakmesterBenefits } from "@/components/szakmester/SzakmesterBenefits";
import { useListMasters } from "@workspace/api-client-react";
import { MasterCard, MasterDetail } from "@/components/shared/MasterCard";
import type { Master } from "@workspace/api-client-react";
import { Search, MapPin, UserCheck, ChevronDown, X } from "lucide-react";
import { Link } from "wouter";
import { useCategoryGroups } from "@/lib/categories-live";
import { CategoryGlyph } from "@/components/categories/CategoryGlyph";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { HU_SETTLEMENTS, searchSettlements } from "@/lib/hu-settlements";
import { HungaryMap } from "@/components/home/HungaryMap";
import { canonicalCountyName } from "@/hooks/useMapActivity";

/* ── Location search dropdown ────────────────────────── */
function LocationPicker({ value, onChange }: {
  value: string;
  onChange: (city: string, display: string) => void;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = searchSettlements(query, 10);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        placeholder="Helység vagy irányítószám..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full pl-9 pr-8 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
      />
      {query && (
        <button
          onClick={() => { setQuery(""); onChange("", ""); }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
          {filtered.map((loc) => (
            <button
              key={loc.zip + loc.label}
              onClick={() => {
                setQuery(loc.label);
                onChange(loc.label.startsWith('Budapest') ? 'Budapest' : loc.label, loc.label);
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-left transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
              <div>
                <span className="text-sm font-semibold text-gray-800">{loc.label}</span>
                <span className="ml-2 text-xs text-gray-400">{loc.zip}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.length >= 2 && filtered.length === 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-sm text-gray-400">
          Nincs találat — próbáljon más helységet
        </div>
      )}
    </div>
  );
}

/* ── Category group selector ─────────────────────────── */
function CategorySelector({ groups, loading, error, selectedGroup, selectedCategory, onGroupChange, onCategoryChange }: {
  groups: {
    id: string;
    label: string;
    emoji: string;
    color: string;
    bg: string;
    categories: { slug: string; name: string; emoji: string }[];
  }[];
  loading: boolean;
  error: string | null;
  selectedGroup: string | null;
  selectedCategory: string | null;
  onGroupChange: (g: string | null) => void;
  onCategoryChange: (c: string | null) => void;
}) {
  const activeGroup = groups.find((g) => g.id === selectedGroup);

  return (
    <div className="flex flex-col gap-3">
      {loading ? (
        <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-[#1e3a8a]" role="status">
          Kategóriák betöltése…
        </p>
      ) : error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          A kategóriák betöltése sikertelen: {error}
        </p>
      ) : (
        <>
          {/* Group buttons */}
          <div className="flex gap-2 flex-wrap">
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  if (selectedGroup === g.id) {
                    onGroupChange(null);
                    onCategoryChange(null);
                  } else {
                    onGroupChange(g.id);
                    onCategoryChange(null);
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border-2"
                style={
                  selectedGroup === g.id
                    ? { background: g.color, color: "white", borderColor: g.color }
                    : { background: g.bg, color: g.color, borderColor: g.color + "50" }
                }
              >
                <span className="text-lg">{g.emoji}</span>
                {g.label}
                <ChevronDown
                  className="w-3.5 h-3.5 transition-transform"
                  style={{ transform: selectedGroup === g.id ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              </button>
            ))}
            {(selectedGroup || selectedCategory) && (
              <button
                onClick={() => { onGroupChange(null); onCategoryChange(null); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
              >
                <X className="w-3 h-3" /> Törlés
              </button>
            )}
          </div>

          {/* Sub-categories */}
          {activeGroup && (
            <div
              className="rounded-2xl border-2 p-4"
              style={{ borderColor: activeGroup.color + "30", background: activeGroup.bg }}
            >
              <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: activeGroup.color }}>
                {activeGroup.emoji} {activeGroup.label} — válasszon kategóriát
              </p>
              <div className="flex flex-wrap gap-2">
                {activeGroup.categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => onCategoryChange(selectedCategory === cat.slug ? null : cat.slug)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-all border"
                    style={
                      selectedCategory === cat.slug
                        ? { background: activeGroup.color, color: "white", borderColor: activeGroup.color }
                        : { background: "white", color: activeGroup.color, borderColor: activeGroup.color + "40" }
                    }
                  >
                    <CategoryGlyph icon={cat.emoji} size={16} /> {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface PublicSubcategory {
  slug: string;
  name: string;
  parentSlug: string;
}

/* ── Main page ───────────────────────────────────────── */
export function Szakmesterek() {
  const listingAds = useListingBanners();
  const { groups: liveGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const counties = [...new Set(HU_SETTLEMENTS.map((s) => s.county))].sort((a, b) => a.localeCompare(b, "hu"));
  const categoryGroups = liveGroups.map((group) => ({
    ...group,
    categories: group.items.map((item) => ({
      slug: item.id,
      name: item.label,
      emoji: item.emoji,
    })),
  }));
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [county, setCounty] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [street, setStreet] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [urlSubcategory, setUrlSubcategory] = useState<string | null>(null);
  const [subcategories, setSubcategories] = useState<PublicSubcategory[]>([]);
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(false);
  const [subcategoriesError, setSubcategoriesError] = useState<string | null>(null);
  const [subcategoryRetry, setSubcategoryRetry] = useState(0);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);

  useEffect(() => {
    if (categoriesLoading) return;
    const query = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
    const slug = query.get("category");
    setUrlSubcategory(query.get("subcategory"));
    setCounty(canonicalCountyName(query.get("county") ?? ""));
    setSearch(query.get("search") ?? "");
    const group = categoryGroups.find((g) => g.categories.some((c) => c.slug === slug));
    if (group && slug) {
      setSelectedGroup(group.id);
      setSelectedCategory(slug);
    }
  }, [categoriesLoading, liveGroups]);

  useEffect(() => {
    if (!selectedCategory) {
      setSubcategories([]);
      setSubcategoriesLoading(false);
      setSubcategoriesError(null);
      setSelectedSubcategory(null);
      return;
    }
    const controller = new AbortController();
    setSubcategories([]);
    setSubcategoriesLoading(true);
    setSubcategoriesError(null);
    const endpoint = `${import.meta.env.BASE_URL}php/subcategories.php`;
    fetch(`${endpoint}?parent=${encodeURIComponent(selectedCategory)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<PublicSubcategory[]>;
      })
      .then((items) => {
        if (!Array.isArray(items) || items.some((item) => item.parentSlug !== selectedCategory || typeof item.slug !== "string" || typeof item.name !== "string")) {
          throw new Error("Érvénytelen alkategória-adatok");
        }
        setSubcategories(items);
        setSelectedSubcategory((current) => {
          const candidate = current ?? urlSubcategory;
          return candidate && items.some((item) => item.slug === candidate) ? candidate : null;
        });
      })
      .catch((requestError) => {
        if (requestError instanceof Error && requestError.name === "AbortError") return;
        setSubcategoriesError(requestError instanceof Error ? requestError.message : "Ismeretlen hiba");
        setSelectedSubcategory(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setSubcategoriesLoading(false);
      });
    return () => controller.abort();
  }, [selectedCategory, urlSubcategory, subcategoryRetry]);

  /* ── Dinamikus SEO — szűrő alapján ── */
  const activeGroupData = categoryGroups.find((g) => g.id === selectedGroup);
  const activeCategoryData = activeGroupData?.categories.find((c) => c.slug === selectedCategory);
  const activeCategoryLabel = activeCategoryData?.name ?? selectedCategory ?? null;
  const activeSubcategory = subcategories.find((subcategory) => subcategory.slug === selectedSubcategory);

  const seoTitle = activeCategoryLabel
    ? `${activeCategoryLabel} szakember keresés${city ? ` – ${city}` : ""} | SZAKMESTER.HU`
    : city
      ? `Szakember keresés – ${city} | SZAKMESTER.HU`
      : "Szakmester kereső – Találjon megbízható szakembert közelében | SZAKMESTER.HU";

  const seoDesc = activeCategoryLabel
    ? `Keressen megbízható ${activeCategoryLabel} szakembert${city ? ` ${city}ban/ben` : " Magyarország bármely városában"}! Ellenőrzött mesterek, ingyenes ajánlatkérés. Szakmester.hu`
    : city
      ? `Megbízható szakemberek ${city}ban és környékén – villanyszerelő, kőműves, festő, vízszerelő és más szakma. Szakmester.hu`
      : "Keressen villanyszerelőt, vízszerelőt, kőművest, festőt, asztalost, kertészt és más szakembert Magyarország bármely városában! Szűrjön helység és szakma szerint. Ingyenes regisztráció szakmestereknek.";

  const seoKeywords = [
    ...(activeCategoryLabel ? [
      `${activeCategoryLabel} kereső`,
      `${activeCategoryLabel} szakember`,
      `megbízható ${activeCategoryLabel}`,
      `${activeCategoryLabel} árajánlat`,
      `${activeCategoryLabel} munkák`,
      ...(city ? [`${activeCategoryLabel} ${city}`, `${activeCategoryLabel} ${city}ban`] : []),
    ] : []),
    ...(city ? [`szakember ${city}`, `mester ${city}`, `${city} felújítás`] : []),
    "jó mesterek", "top mesterek", "ügyes mesterek", "olcsó mesterek", "jó szaki", "jószaki",
    "Magyarország top mesterei", "Magyarország legjobb mesterei", "megbízható mesterek",
    "profi mesterek", "minőségi szakemberek", "ellenőrzött mesterek", "tapasztalt mesteremberek",
    "mesterember kereső", "mesteremberkereső", "szakikereső", "szakikeresés",
    "legolcsóbb szakember", "olcsó mesterember", "olcsó szaki", "kedvező áron szakember",
    "gyors szakember", "helyi mesterember", "közeli szakember",
    "szakmester kereső", "villanyszerelő Budapest", "vízszerelő Debrecen", "festő Győr", "kőműves Pécs",
    "asztalos Miskolc", "kertész Szeged", "burkoló Veszprém", "gipszkartonos Nyíregyháza",
    "autószerelő Szombathely", "gázszerelő Kecskemét", "tetőfedő Eger", "klímaszerelő Győr",
    "mester Budapest", "szaki Budapest", "mester Debrecen", "szaki Pécs", "mester Győr",
    "szakember keresés Magyarország", "megbízható mester", "helyi szakember",
    "ingyenes szakember keresés", "felújítás mester", "lakásfelújítás szakember",
    "mesteremberportál", "szakiportál", "szakmester.hu",
  ].join(", ");

  useSeo({
    title: seoTitle,
    description: seoDesc,
    keywords: seoKeywords,
    canonical: MASTER_BASE_PATH,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": activeCategoryLabel ? `${activeCategoryLabel} kereső – szakmester.hu` : "Szakmester kereső – szakmester.hu",
      "description": "Magyarország legnagyobb szakember-kereső portálja. Villanyszerelőtől az ácsmesterig minden szakma, minden városban.",
      "url": `https://www.szakmester.hu${MASTER_BASE_PATH}`,
      "publisher": {
        "@type": "Organization",
        "name": "szakmester.hu",
        "telephone": "+36306547123",
        "email": "info@szakmester.hu",
        "url": "https://www.szakmester.hu",
        "logo": "https://www.szakmester.hu/favicon.svg",
      },
      "mainEntity": {
        "@type": "ItemList",
        "name": activeCategoryLabel ? `${activeCategoryLabel} szakemberek Magyarországon` : "Szakemberek Magyarországon",
        "description": "Regisztrált szakmesterek listája: villanyszerelők, kőművesek, festők, vízszerelők és más szakemberek Magyarország minden városából",
      },
    },
  });

  const { data: allMasters = [], isLoading } = useListMasters({
    search: search || undefined,
    city: city || undefined,
    category: selectedCategory || undefined,
  });
  const masters = allMasters.filter((master) => {
    const profile = master as Master & { zipCode?: string | null; zip_code?: string | null; publicStreet?: string | null };
    if (selectedSubcategory) {
      const children = (master as Master & { subcategories?: PublicSubcategory[] }).subcategories;
      if (!Array.isArray(children) || !children.some((child) => child.parentSlug === selectedCategory && child.slug === selectedSubcategory)) return false;
    }
    if (county && master.county.toLocaleLowerCase("hu") !== county.toLocaleLowerCase("hu")) return false;
    if (zipCode && !(profile.zipCode ?? profile.zip_code ?? "").startsWith(zipCode)) return false;
    if (street && !(profile.publicStreet ?? "").toLocaleLowerCase("hu").includes(street.trim().toLocaleLowerCase("hu"))) return false;
    return true;
  });

  const resetFilters = () => {
    setSearch("");
    setCity("");
    setCounty("");
    setZipCode("");
    setStreet("");
    setSelectedGroup(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setUrlSubcategory(null);
  };

  const hasFilter = search || city || county || zipCode || street || selectedGroup || selectedCategory || selectedSubcategory;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Master detail overlay ── */}
      {selectedMaster && (
        <MasterDetail master={selectedMaster} onClose={() => setSelectedMaster(null)} />
      )}

      {/* ── Hero header ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{
          backgroundImage: "url('/images/hero-collage.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,rgba(15,31,74,0.88) 0%,rgba(30,58,138,0.82) 60%,rgba(30,64,175,0.80) 100%)" }} />
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <UserCheck className="w-4 h-4 text-[#f97316]" />
              <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Szakmester Kereső</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
              Találja meg a tökéletes szakembert!
            </h1>
            <p data-finder-slogan="true" className="mb-2 text-xl text-[#fbbf24]" style={{ fontFamily: "'Dancing Script', cursive" }}>Dolgozzunk együtt!</p>
            <p className="text-blue-200 text-base max-w-xl mx-auto">
              Keressen szakembert szakma és helyszín szerint — villanyszerelőtől az ácsmesterig.
            </p>
          </div>

          {/* Search form */}
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Name / keyword search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Szakma, mester neve..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
                />
              </div>
              {/* Location picker */}
              <LocationPicker value="" onChange={(c) => setCity(c)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="text-xs font-semibold text-gray-700">Megye
                <select aria-label="Megye" value={county} onChange={(e) => setCounty(e.target.value)} className="mt-1 w-full h-11 rounded-xl border border-gray-200 px-3 text-sm">
                  <option value="">Minden megye</option>
                  {counties.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-gray-700">Irányítószám
                <input aria-label="Irányítószám" inputMode="numeric" maxLength={4} value={zipCode} onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Pl. 1051" className="mt-1 w-full h-11 rounded-xl border border-gray-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-semibold text-gray-700">Utcanév
                <input aria-label="Utcanév" value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Csak nyilvános utcával" className="mt-1 w-full h-11 rounded-xl border border-gray-200 px-3 text-sm" />
              </label>
            </div>

            {/* Category selector */}
            <CategorySelector
              groups={categoryGroups}
              loading={categoriesLoading}
              error={categoriesError}
              selectedGroup={selectedGroup}
              selectedCategory={selectedCategory}
              onGroupChange={setSelectedGroup}
              onCategoryChange={(category) => { setSelectedCategory(category); setSelectedSubcategory(null); setUrlSubcategory(null); }}
            />
            {selectedCategory && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <label htmlFor="master-subcategory-filter" className="block text-xs font-bold text-[#0f1f4a] mb-2">Konkrét szakmai specialitás</label>
                {subcategoriesLoading ? (
                  <p role="status" className="text-sm text-gray-500">Alkategóriák betöltése...</p>
                ) : subcategoriesError ? (
                  <div role="alert" className="text-sm text-red-700">
                    <p>Az alkategóriák betöltése sikertelen: {subcategoriesError}</p>
                    <button type="button" data-testid="button-retry-public-subcategories" onClick={() => setSubcategoryRetry((value) => value + 1)} className="mt-1 font-bold underline">Újrapróbálom</button>
                  </div>
                ) : subcategories.length === 0 ? (
                  <p className="text-sm text-gray-500">Ehhez a kategóriához nincs külön alkategória-szűrő.</p>
                ) : (
                  <select id="master-subcategory-filter" data-testid="select-master-subcategory" value={selectedSubcategory ?? ""} onChange={(event) => setSelectedSubcategory(event.target.value || null)} className="w-full h-11 rounded-xl border border-blue-200 bg-white px-3 text-sm">
                    <option value="">Minden szakmai specialitás</option>
                    {subcategories.map((subcategory) => <option key={subcategory.slug} value={subcategory.slug}>{subcategory.name}</option>)}
                  </select>
                )}
                <p className="mt-2 text-[11px] text-gray-500">A kiválasztott alkategória csak az adott konkrét munkát vállaló mestereket mutatja.</p>
              </div>
            )}

            {/* Search button */}
            <button
              className="w-full h-11 rounded-xl font-black text-sm text-white transition-all hover:brightness-110 shadow-lg flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(90deg,#f97316,#ea6c0a)" }}
            >
              <Search className="w-4 h-4" /> Keresés
            </button>
          </div>

        </div>
      </div>

      <div className="w-full">
        <HungaryMap masterOverview compact selectedCounty={county} onCountyChange={setCounty} />
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Active filters bar */}
          {hasFilter && (
            <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-white rounded-xl border">
              <span className="text-xs text-gray-400 font-bold">Szűrők:</span>
              {city && (
                <span className="flex items-center gap-1 bg-blue-50 text-[#1e3a8a] text-xs font-bold px-2 py-1 rounded-full border border-blue-200">
                  <MapPin className="w-3 h-3" /> {city}
                </span>
              )}
              {county && <span className="text-xs font-bold text-[#1e3a8a]">{county} megye</span>}
              {zipCode && <span className="text-xs font-bold text-[#1e3a8a]">{zipCode}</span>}
              {street && <span className="text-xs font-bold text-[#1e3a8a]">{street}</span>}
              {activeGroupData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData.bg, color: activeGroupData.color }}
                >
                  {activeGroupData.emoji} {activeGroupData.label}
                </span>
              )}
              {activeCategoryData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData?.color, color: "white" }}
                >
                  <CategoryGlyph icon={activeCategoryData.emoji} size={16} /> {activeCategoryData.name}
                </span>
              )}
              {activeSubcategory && (
                <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                  {activeSubcategory.name}
                </span>
              )}
              <button
                onClick={resetFilters}
                className="ml-auto text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Összes törlése
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-black text-[#0f1f4a]">
              {isLoading ? "Betöltés..." : `${masters.length} szakembert találtunk`}
              {city && <span className="text-[#f97316]"> — {city}</span>}
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-56 bg-gray-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : masters.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {masters.map((master, index) => (
                <Fragment key={master.id}>
                  <MasterCard master={master} onClick={() => setSelectedMaster(master)} />
                  <ListingAdsAfter index={index} total={masters.length} ads={listingAds} />
                </Fragment>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">Nincs találat</h3>
              <p className="text-gray-400 text-sm mb-4">Próbáljon más helységet vagy kategóriát!</p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#f97316] text-white font-bold rounded-xl text-sm hover:bg-[#ea6c0a] transition-all"
              >
                Szűrők törlése
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 shrink-0" id="sidebar-col">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* Registration CTA */}
            <div
              className="rounded-2xl p-6 text-white text-center"
              style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
            >
              <div className="text-4xl mb-3">👷</div>
              <h3 className="font-black text-lg mb-1">Ön is szakmester?</h3>
              <p className="text-blue-200 text-xs mb-4 leading-relaxed">
                Regisztráljon ingyen! Csak a nevét és 1-2 szakmáját teszi nyilvánossá.
              </p>
              <Link href="/hirdetesfeladasa">
                <button className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] font-black text-sm text-[#0f1f4a] transition-all">
                  Profil létrehozása →
                </button>
              </Link>
              <div className="mt-3 flex justify-center gap-4 text-xs text-blue-300">
                <span>✓ Ingyenes</span>
                <span>✓ Privát</span>
                <span>✓ Törölhető</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <SzakmesterBenefits />
    </div>
  );
}
