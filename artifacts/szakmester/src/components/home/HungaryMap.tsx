import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useCategoryGroups } from "@/lib/categories-live";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { canonicalCountyName, useMapActivity, type MapTotals } from "@/hooks/useMapActivity";
import { COUNTY_PATHS } from "./hungaryData";
import type { Master } from "@workspace/api-client-react";

type HungaryMapProps = {
  paused?: boolean;
  compact?: boolean;
  masterOverview?: boolean;
  selectedCounty?: string;
  onCountyChange?: (county: string) => void;
  masterRecords?: Master[];
  masterRecordsReady?: boolean;
  masterRecordsError?: boolean;
  onMasterRecordsRetry?: () => void;
  filterSearchText?: string;
  filterPostcode?: string;
  filterCategoryGroup?: string | null;
  filterCategory?: string | null;
  filterSubcategory?: string | null;
  onFilterSearchTextChange?: (value: string) => void;
  onFilterPostcodeChange?: (value: string) => void;
  onFilterCategoryGroupChange?: (value: string | null) => void;
  onFilterCategoryChange?: (value: string | null) => void;
  onFilterSubcategoryChange?: (value: string | null) => void;
};

export function HungaryMap({ paused = false, compact = false, masterOverview = false, selectedCounty: controlledCounty, onCountyChange, masterRecords = [], masterRecordsReady = true, masterRecordsError = false, onMasterRecordsRetry, filterSearchText: controlledSearchText, filterPostcode: controlledPostcode, filterCategoryGroup: controlledCategoryGroup, filterCategory: controlledCategory, filterSubcategory: controlledSubcategory, onFilterSearchTextChange, onFilterPostcodeChange, onFilterCategoryGroupChange, onFilterCategoryChange, onFilterSubcategoryChange }: HungaryMapProps) {
  const { data, loading, error, retry } = useMapActivity(masterOverview);
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [internalCounty, setInternalCounty] = useState("");
  const [localSearchText, setLocalSearchText] = useState("");
  const [localCategory, setLocalCategory] = useState("");
  const [localSubcategory, setLocalSubcategory] = useState("");
  const [localCategoryGroup, setLocalCategoryGroup] = useState("");
  const [localPostcode, setLocalPostcode] = useState("");
  const searchText = controlledSearchText ?? localSearchText;
  const category = controlledCategory === undefined ? localCategory : controlledCategory ?? "";
  const subcategory = controlledSubcategory === undefined ? localSubcategory : controlledSubcategory ?? "";
  const categoryGroup = controlledCategoryGroup === undefined ? localCategoryGroup : controlledCategoryGroup ?? "";
  const postcode = controlledPostcode ?? localPostcode;
  const setSearchText = (value: string) => { setLocalSearchText(value); onFilterSearchTextChange?.(value); };
  const setCategory = (value: string) => { setLocalCategory(value); onFilterCategoryChange?.(value || null); };
  const setSubcategory = (value: string) => { setLocalSubcategory(value); onFilterSubcategoryChange?.(value || null); };
  const setCategoryGroup = (value: string) => { setLocalCategoryGroup(value); onFilterCategoryGroupChange?.(value || null); };
  const setPostcode = (value: string) => { setLocalPostcode(value); onFilterPostcodeChange?.(value); };
  const [subcategories, setSubcategories] = useState<Array<{ slug: string; name: string }>>([]);
  const selectedCounty = canonicalCountyName(controlledCounty === undefined ? internalCounty : controlledCounty);
  const groupsCategories = useMemo(() => groups.flatMap((group) => group.items.map((item) => ({ ...item, groupId: group.id }))), [groups]);
  const activeCategory = groupsCategories.find((item) => item.id === category);
  const countyRecord = data?.counties.find((entry) => canonicalCountyName(entry.county) === selectedCounty);
  const totals = selectedCounty ? countyRecord : data?.totals;
  const masterStats = data?.masterStats;
  const masterCounty = masterStats?.counties.find((entry) => canonicalCountyName(entry.county) === selectedCounty);
  const normalizePlace = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("hu").replace(/[^a-z0-9]/g, "");
  const cityKey = (value: string) => normalizePlace(value).startsWith("budapest") ? "budapest" : normalizePlace(value);
  const matchingCountyRecords = (county: string) => masterRecords.filter((master) => canonicalCountyName(master.county) === canonicalCountyName(county));
  const masterMapRows: Array<{ name: string; city?: string; count: number; population?: number }> | undefined = selectedCounty
    ? masterCounty?.largestCities.map((city) => ({
      name: city.city,
      count: matchingCountyRecords(selectedCounty).filter((master) => cityKey(master.city) === cityKey(city.city)).length,
      population: city.population,
    }))
    : masterStats?.counties.map((county) => {
      const grouped = new Map<string, { city: string; count: number }>();
      matchingCountyRecords(county.county).forEach((master) => {
        const key = cityKey(master.city);
        const current = grouped.get(key);
        if (current) current.count += 1;
        else grouped.set(key, { city: key === "budapest" ? "Budapest" : master.city, count: 1 });
      });
      const leader = [...grouped.values()].sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, "hu"))[0];
      return { name: county.county, city: leader?.city ?? "Nincs hirdetés", count: leader?.count ?? 0 };
    });
  const mapTotal = selectedCounty ? matchingCountyRecords(selectedCounty).length : masterRecords.length;
  const now = Date.now();
  const latestCutoff = now - 7 * 24 * 60 * 60 * 1000;
  const latestAds = masterRecords.filter((master) => {
    const record = master as Master & { approvedAt?: string; publishedAt?: string; firstPublishedAt?: string; isTest?: boolean; isFictional?: boolean; isRealMember?: boolean; countInRealStatistics?: boolean; kind?: string };
    if (record.kind === "platform" || record.isTest || record.isFictional || record.isRealMember === false || record.countInRealStatistics === false) return false;
    const timestamp = Date.parse(record.firstPublishedAt || record.publishedAt || record.approvedAt || "");
    return Number.isFinite(timestamp) && timestamp >= latestCutoff && timestamp <= now;
  }).sort((a, b) => {
    const date = (master: Master) => {
      const record = master as Master & { approvedAt?: string; publishedAt?: string; firstPublishedAt?: string };
      return Date.parse(record.firstPublishedAt || record.publishedAt || record.approvedAt || "") || 0;
    };
    return date(b) - date(a);
  });

  useEffect(() => {
    let active = true;
    setSubcategory("");
    setSubcategories([]);
    if (!category) return () => { active = false; };
    fetch(`${import.meta.env.BASE_URL}php/subcategories.php?parent=${encodeURIComponent(category)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Alkategóriák nem érhetők el");
        const result = await response.json() as Array<{ slug: string; name: string }>;
        if (active && Array.isArray(result)) setSubcategories(result);
      })
      .catch(() => { if (active) setSubcategories([]); });
    return () => { active = false; };
  }, [category]);

  const selectCounty = (county: string) => {
    const canonical = canonicalCountyName(county);
    const next = selectedCounty === canonical ? "" : canonical;
    setInternalCounty(next);
    onCountyChange?.(next);
  };

  const searchHref = () => {
    const params = new URLSearchParams();
    if (selectedCounty) params.set("county", selectedCounty);
    if (searchText.trim()) params.set("search", searchText.trim());
    if (category) params.set("category", category);
    if (categoryGroup) params.set("categoryGroup", categoryGroup);
    if (postcode) params.set("postcode", postcode);
    if (subcategory) params.set("subcategory", subcategory);
    const query = params.toString();
    return query ? `${MASTER_BASE_PATH}?${query}` : MASTER_BASE_PATH;
  };

  function countyFill(county: (typeof COUNTY_PATHS)[number], index: number) {
    if (selectedCounty === canonicalCountyName(county.name)) return "#1e3a8a";
    const activity = data?.counties.find((item) => canonicalCountyName(item.county) === canonicalCountyName(county.name));
    const masterActivity = masterStats?.counties.find((item) => canonicalCountyName(item.county) === canonicalCountyName(county.name));
    const countForMap = masterOverview ? matchingCountyRecords(county.name).length : activity?.masters;
    const max = Math.max(1, ...(masterOverview
      ? COUNTY_PATHS.map((item) => matchingCountyRecords(item.name).length)
      : (data?.counties.map((item) => item.masters) ?? [])));
    if (masterOverview && !masterRecordsReady) return index % 2 ? "#a9c7ef" : "#8db5e8";
    if (masterOverview) {
      const ratio = (countForMap ?? 0) / max;
      const r = Math.round(147 - ratio * 117);
      const g = Math.round(197 - ratio * 139);
      const b = Math.round(253 - ratio * 115);
      return `rgb(${r},${g},${b})`;
    }
    if (!activity || loading) return index % 2 ? "#a9c7ef" : "#8db5e8";
    const ratio = (countForMap ?? 0) / max;
    const r = Math.round(147 - ratio * 117);
    const g = Math.round(197 - ratio * 139);
    const b = Math.round(253 - ratio * 115);
    return `rgb(${r},${g},${b})`;
  }

  const statLabels: Array<[keyof MapTotals, string]> = [
    ["masters", "Összes hirdetés"],
    ["workers", "Összes munkakereső"],
    ["jobs", "Összes feltett munka"],
  ];

  return (
    <section data-hu-map-react data-hu-search-snapshot-ready={masterRecordsReady ? "true" : "false"} className={masterOverview ? "w-full py-4" : compact ? "py-5" : "py-12 bg-white"}>
      <div className={masterOverview ? "w-full px-3 sm:px-5 lg:px-8" : compact ? "w-full" : "container mx-auto px-4"}>
        {!compact && (
          <div className="text-center mb-8">
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">Interaktív térkép</div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">{paused ? "Szakmák Magyarországon" : "Keressen szakembert a közelében!"}</h2>
            <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">{paused ? "Böngéssze Magyarország megyéit." : "Válasszon megyét, majd állítsa be a keresés feltételeit."}</p>
          </div>
        )}
        <div className={masterOverview ? "grid grid-cols-1 lg:grid-cols-[minmax(270px,.82fr)_minmax(0,1.18fr)] gap-4 items-start" : compact ? "grid grid-cols-1 lg:grid-cols-[1fr_0.9fr] gap-4 items-start" : "grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"}>
          <div>
            <div className={`rounded-2xl ${compact ? "p-2" : "p-4"} shadow-inner relative overflow-hidden`} style={{ background: "linear-gradient(135deg,#dbeafe 0%,#eff6ff 60%,#bfdbfe 100%)" }}>
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #1e3a8a 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
              <svg viewBox="0 0 900 500" className="w-full relative z-10" style={{ height: masterOverview ? "clamp(210px,25vw,300px)" : undefined, aspectRatio: "900 / 500", maxHeight: masterOverview ? "300px" : compact ? "220px" : "320px" }} aria-label="Magyarország megyéi">
                {COUNTY_PATHS.map((county, index) => {
                  const countyName = canonicalCountyName(county.name);
                  const isSelected = selectedCounty === countyName;
                  return <path key={county.id} d={county.d} role="button" tabIndex={0} aria-label={countyName} aria-pressed={isSelected} fill={countyFill(county, index)} stroke="white" strokeWidth={isSelected ? 2.5 : 1.2} strokeLinejoin="round" style={{ cursor: "pointer", transition: "fill 0.15s ease" }} onClick={() => selectCounty(countyName)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectCounty(countyName); } }} />
                })}
                <circle cx="394" cy="196" r="7" fill="#1e3a8a" stroke="white" strokeWidth="2.5" style={{ pointerEvents: "none" }} />
              </svg>
            </div>
            {error && (
              <div role="alert" className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <span>A térképadatok betöltése nem sikerült.</span><button type="button" onClick={retry} className="font-bold underline">Újrapróbálom</button>
              </div>
            )}
          </div>

          <div data-hu-master-map-summary className="flex min-w-0 flex-col gap-3">
            {masterOverview ? (
              <section className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-6 shadow-sm" aria-label="Nyilvános mesterhirdetések területi összesítése">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-l-4 border-[#f97316] bg-slate-50 px-4 py-3">
                  <span className="font-bold text-[#0f1f4a]">Nyilvános mesterhirdetések</span>
                  {!masterRecordsReady ? <div className="h-9 w-20 animate-pulse rounded bg-blue-100" aria-label="A szűrt hirdetések betöltése" /> :
                    masterRecordsError ?
                      <button type="button" onClick={onMasterRecordsRetry} className="text-sm font-bold text-rose-700 underline">Nem elérhető · Újrapróbálom</button> :
                      <strong data-testid="hu-map-filtered-count" data-hu-filtered-count className="text-3xl font-black tabular-nums text-[#f97316]">{mapTotal.toLocaleString("hu-HU")}</strong>}
                </div>
                {!loading && !error && masterStats && masterStats.demoTotal > 0 && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Az összes hirdetésből {masterStats.demoTotal.toLocaleString("hu-HU")} teszt-hirdetés; ezek a nyilvános kínálat részei, nem valódi regisztrációk.
                  </p>
                )}
                <section className="mt-4 border-t border-slate-200 pt-3" aria-labelledby="hu-map-latest-title">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 id="hu-map-latest-title" className="m-0 text-base font-black text-[#0f1f4a]">Legújabb hirdetések az elmúlt 7 napból</h3>
                     <span data-testid="hu-seven-day-count" data-hu-seven-day-count aria-live="polite" className="text-xs font-bold text-slate-500">{masterRecordsError ? "A friss hirdetések nem érhetők el" : masterRecordsReady ? `${latestAds.length} jóváhagyott hirdetés` : "Hirdetések betöltése…"}</span>
                  </div>
                  {!masterRecordsReady && !masterRecordsError ? <div data-testid="hu-recent-ads-loading" className="mt-2 h-12 animate-pulse rounded-lg bg-slate-100" role="status" aria-label="A legfrissebb hirdetések betöltése" /> : masterRecordsError ? <button type="button" onClick={onMasterRecordsRetry} className="mt-2 text-xs font-bold text-rose-700 underline">Újrapróbálom</button> : (
                    <ul data-testid="hu-recent-ads" data-hu-recent-ads className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {latestAds.length ? latestAds.slice(0, 4).map((master) => {
                        const record = master as Master & { approvedAt?: string; firstPublishedAt?: string; publishedAt?: string };
                        const stamp = record.firstPublishedAt || record.publishedAt || record.approvedAt || "";
                        return <li key={master.id} className="min-w-0 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                          <strong className="block truncate text-[#0f1f4a]">{master.name} · {master.category}</strong>
                          <span className="block truncate text-slate-500">{master.city}{stamp ? ` · ${new Intl.DateTimeFormat("hu-HU", { month: "short", day: "numeric" }).format(Date.parse(stamp))}` : ""}</span>
                        </li>;
                      }) : <li role="status" className="text-xs text-slate-500">A kiválasztott szűrőkkel az elmúlt 7 napban nem jelent meg jóváhagyott hirdetés.</li>}
                    </ul>
                  )}
                </section>
                <h3 className="mt-5 mb-2 text-lg font-black text-[#0f1f4a]">
                  {selectedCounty ? `${selectedCounty} megye · 5 legnépesebb település` : "Megyénként a legtöbb hirdetéssel rendelkező település"}
                </h3>
                {loading ? (
                  <div className="space-y-2" role="status" aria-label="A települési összesítés betöltése">
                    {[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-blue-50" />)}
                  </div>
                ) : masterRecordsError ? (
                  <p role="alert" className="rounded-lg bg-rose-50 px-3 py-4 text-sm font-semibold text-rose-700">A szűrt hirdetési adatok nem érhetők el. <button type="button" onClick={onMasterRecordsRetry} className="underline">Újrapróbálom</button></p>
                ) : !masterRecordsReady ? (
                  <div className="space-y-2" role="status" aria-label="A települési összesítés betöltése">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-blue-50" />)}</div>
                ) : error || !masterStats || !masterMapRows ? (
                  <p role="status" className="rounded-lg bg-slate-50 px-3 py-4 text-sm font-semibold text-slate-500">A települési hirdetési adatok jelenleg nem érhetők el.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead><tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                        <th scope="col" className="py-2 pr-3">{selectedCounty ? "Település" : "Megye"}</th>
                        {!selectedCounty && <th scope="col" className="py-2 pr-3">Vezető település</th>}
                        {selectedCounty && <th scope="col" className="py-2 pr-3 text-right">Népesség</th>}
                        <th scope="col" className="py-2 text-right">Hirdetés</th>
                      </tr></thead>
                      <tbody>{masterMapRows.map((row) => (
                        <tr key={row.name} className="border-b border-slate-100 last:border-0">
                          {!selectedCounty ? <>
                            <th scope="row" className="py-2.5 pr-3 text-left font-bold text-[#0f1f4a]">{row.name}</th>
                            <td className="py-2.5 pr-3 text-slate-700">{row.city ?? "Nincs adat"}</td>
                          </> : <>
                            <th scope="row" className="py-2.5 pr-3 text-left font-bold text-[#0f1f4a]">{row.name}</th>
                            <td className="py-2.5 pr-3 text-right tabular-nums text-slate-600">{row.population?.toLocaleString("hu-HU") ?? "—"}</td>
                          </>}
                          <td className="py-2.5 text-right font-black tabular-nums text-[#f97316]">{row.count.toLocaleString("hu-HU")}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
                {selectedCounty && masterStats?.populationSource && (
                  <p className="mt-3 text-xs text-slate-500">
                    Településnépesség forrása: <a className="font-semibold text-[#1e3a8a] underline" href={masterStats.populationSource.url} target="_blank" rel="noreferrer">{masterStats.populationSource.url}</a>
                    {" · "}{masterStats.populationSource.date}
                  </p>
                )}
              </section>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {statLabels.map(([key, label]) => (
                  <div key={key} className="rounded-xl border border-blue-100 bg-white px-3 py-3 text-center shadow-sm">
                    <div className="text-[11px] leading-tight font-bold text-slate-500">{label}</div>
                    {loading ? <div className="mx-auto mt-2 h-7 w-14 animate-pulse rounded bg-blue-100" aria-label="Betöltés" /> : error || !totals ? <div className="mt-2 text-sm font-semibold text-slate-400">Nem elérhető</div> : <div className="mt-1 text-2xl font-black text-[#0f1f4a]">{totals[key].toLocaleString("hu-HU")}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {!paused && (
          <form className="mt-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm" onSubmit={(event) => { event.preventDefault(); window.location.assign(searchHref()); }}>
            <h3 className="mb-3 text-lg font-black text-[#0f1f4a]">Gyors keresés</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <label className="text-xs font-semibold text-slate-600">Megye
                <select value={selectedCounty} onChange={(event) => { setInternalCounty(event.target.value); onCountyChange?.(event.target.value); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="">Országosan</option>{COUNTY_PATHS.map((county) => <option key={county.id} value={canonicalCountyName(county.name)}>{canonicalCountyName(county.name)}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Irányítószám
                <input data-testid="master-map-postcode" data-hu-postcode-filter value={postcode} inputMode="numeric" maxLength={4} onChange={(event) => setPostcode(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Pl. 1051" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-600">Keresőszó
                <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Szakma, név..." className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-600">Szakcsoport
                <select data-testid="master-map-category-group" data-hu-category-group-filter value={categoryGroup} onChange={(event) => { setCategoryGroup(event.target.value); setCategory(""); setSubcategory(""); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="">Minden szakcsoport</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Kategória
                <select data-testid="master-map-category" data-hu-category-filter value={category} onChange={(event) => { setCategory(event.target.value); setSubcategory(""); }} disabled={categoriesLoading || Boolean(categoriesError)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="">{categoriesLoading ? "Betöltés..." : "Minden kategória"}</option>{groups.filter((group) => !categoryGroup || group.id === categoryGroup).map((group) => <optgroup key={group.id} label={group.label}>{group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>)}
                </select>
                <span data-testid="master-map-category-count" data-hu-selected-category-count aria-live="polite" className="mt-1 block min-h-4 text-[11px] text-slate-500">
                  {masterRecordsError ? "A szűrt találatok nem érhetők el" : masterRecordsReady && category ? `${masterRecords.length} mester a kiválasztott kategóriában` : masterRecordsReady && categoryGroup ? `${masterRecords.length} mester a kiválasztott szakcsoportban` : !masterRecordsReady ? "A szűrt találatok betöltése…" : ""}
                </span>
              </label>
              <label className="text-xs font-semibold text-slate-600">Alkategória
                <select data-testid="master-map-subcategory" data-hu-subcategory-filter value={subcategory} onChange={(event) => setSubcategory(event.target.value)} disabled={!activeCategory} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:bg-slate-50">
                  <option value="">Minden specialitás</option>{subcategories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
              </label>
            </div>
            {categoriesError && <p role="alert" className="mt-2 text-xs text-red-700">A kategóriák nem érhetők el: {categoriesError}</p>}
            <button type="submit" className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#f97316] px-4 text-sm font-black text-white hover:bg-[#ea6c0a]"><Search className="h-4 w-4" />Keresés a mesterek között</button>
          </form>
        )}
      </div>
    </section>
  );
}
