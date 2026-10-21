import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useCategoryGroups } from "@/lib/categories-live";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { canonicalCountyName, useMapActivity, type MapTotals } from "@/hooks/useMapActivity";
import { COUNTY_PATHS } from "./hungaryData";

type HungaryMapProps = {
  paused?: boolean;
  compact?: boolean;
  masterOverview?: boolean;
  selectedCounty?: string;
  onCountyChange?: (county: string) => void;
};

export function HungaryMap({ paused = false, compact = false, masterOverview = false, selectedCounty: controlledCounty, onCountyChange }: HungaryMapProps) {
  const { data, loading, error, retry } = useMapActivity(masterOverview);
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [internalCounty, setInternalCounty] = useState("");
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [subcategories, setSubcategories] = useState<Array<{ slug: string; name: string }>>([]);
  const selectedCounty = canonicalCountyName(controlledCounty === undefined ? internalCounty : controlledCounty);
  const groupsCategories = useMemo(() => groups.flatMap((group) => group.items.map((item) => ({ ...item, groupId: group.id }))), [groups]);
  const activeCategory = groupsCategories.find((item) => item.id === category);
  const countyRecord = data?.counties.find((entry) => canonicalCountyName(entry.county) === selectedCounty);
  const totals = selectedCounty ? countyRecord : data?.totals;
  const masterStats = data?.masterStats;
  const masterCounty = masterStats?.counties.find((entry) => canonicalCountyName(entry.county) === selectedCounty);
  const masterMapRows: Array<{ name: string; city?: string; count: number; population?: number }> | undefined = selectedCounty
    ? masterCounty?.largestCities.map((city) => ({ name: city.city, count: city.count, population: city.population }))
    : masterStats?.counties.map((county) => ({
      name: county.county,
      city: county.leadingCity?.city ?? "Nincs hirdetés",
      count: county.leadingCity?.count ?? county.total,
    }));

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
    if (subcategory) params.set("subcategory", subcategory);
    const query = params.toString();
    return query ? `${MASTER_BASE_PATH}?${query}` : MASTER_BASE_PATH;
  };

  function countyFill(county: (typeof COUNTY_PATHS)[number], index: number) {
    if (selectedCounty === canonicalCountyName(county.name)) return "#f59e0b";
    const activity = data?.counties.find((item) => canonicalCountyName(item.county) === canonicalCountyName(county.name));
    const masterActivity = masterStats?.counties.find((item) => canonicalCountyName(item.county) === canonicalCountyName(county.name));
    const countForMap = masterOverview ? masterActivity?.total : activity?.masters;
    const max = Math.max(1, ...(masterOverview
      ? (masterStats?.counties.map((item) => item.total) ?? [])
      : (data?.counties.map((item) => item.masters) ?? [])));
    if (!activity || loading) return index % 2 ? "#a9c7ef" : "#8db5e8";
    const ratio = (countForMap ?? 0) / max;
    const r = Math.round(191 - ratio * 161);
    const g = Math.round(219 - ratio * 161);
    const b = Math.round(254 - ratio * 116);
    return `rgb(${r},${g},${b})`;
  }

  const statLabels: Array<[keyof MapTotals, string]> = [
    ["masters", "Összes hirdetés"],
    ["workers", "Összes munkakereső"],
    ["jobs", "Összes feltett munka"],
  ];

  return (
    <section data-hu-map-react style={masterOverview ? {width:"calc(100vw - 32px)",maxWidth:"none",marginLeft:"calc(50% - 50vw + 16px)"} : undefined} className={masterOverview ? "w-full py-5" : compact ? "py-5" : "py-12 bg-white"}>
      <div className={masterOverview ? "w-full px-3 sm:px-5 lg:px-8" : compact ? "w-full" : "container mx-auto px-4"}>
        {!compact && (
          <div className="text-center mb-8">
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">Interaktív térkép</div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">{paused ? "Szakmák Magyarországon" : "Keressen szakembert a közelében!"}</h2>
            <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">{paused ? "Böngéssze Magyarország megyéit." : "Válasszon megyét, majd állítsa be a keresés feltételeit."}</p>
          </div>
        )}
        <div className={masterOverview ? "grid grid-cols-1 gap-4 items-start" : compact ? "grid grid-cols-1 lg:grid-cols-[1fr_0.9fr] gap-4 items-start" : "grid grid-cols-1 lg:grid-cols-2 gap-6 items-start"}>
          <div>
            <div className={`rounded-2xl ${compact ? "p-2" : "p-4"} shadow-inner relative overflow-hidden`} style={{ background: "linear-gradient(135deg,#dbeafe 0%,#eff6ff 60%,#bfdbfe 100%)" }}>
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #1e3a8a 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
              <svg viewBox="0 0 900 500" className="w-full relative z-10" style={{ height: masterOverview ? "auto" : undefined, aspectRatio: masterOverview ? "900 / 500" : undefined, maxHeight: masterOverview ? "none" : compact ? "220px" : "320px" }} aria-label="Magyarország megyéi">
                {COUNTY_PATHS.map((county, index) => {
                  const countyName = canonicalCountyName(county.name);
                  const isSelected = selectedCounty === countyName;
                  return <path key={county.id} d={county.d} role="button" tabIndex={0} aria-label={countyName} aria-pressed={isSelected} fill={countyFill(county, index)} stroke="white" strokeWidth={isSelected ? 2.5 : 1.2} strokeLinejoin="round" style={{ cursor: "pointer", transition: "fill 0.15s ease" }} onClick={() => selectCounty(countyName)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectCounty(countyName); } }} />
                })}
                <circle cx="394" cy="196" r="7" fill="#f97316" stroke="white" strokeWidth="2.5" style={{ pointerEvents: "none" }} />
              </svg>
            </div>
            {error && (
              <div role="alert" className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <span>A térképadatok betöltése nem sikerült.</span><button type="button" onClick={retry} className="font-bold underline">Újrapróbálom</button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {masterOverview ? (
              <section className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-6 shadow-sm" aria-label="Nyilvános mesterhirdetések területi összesítése">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-l-4 border-[#f97316] bg-slate-50 px-4 py-3">
                  <span className="font-bold text-[#0f1f4a]">Nyilvános mesterhirdetések</span>
                  {loading ? <div className="h-9 w-20 animate-pulse rounded bg-blue-100" aria-label="Betöltés" /> :
                    error || !masterStats || (selectedCounty && !masterCounty) ?
                      <span className="text-sm font-semibold text-slate-400">Nem elérhető</span> :
                      <strong className="text-3xl font-black tabular-nums text-[#f97316]">{(selectedCounty ? masterCounty?.total ?? 0 : masterStats.total).toLocaleString("hu-HU")}</strong>}
                </div>
                {!loading && !error && masterStats && masterStats.demoTotal > 0 && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Az összes hirdetésből {masterStats.demoTotal.toLocaleString("hu-HU")} teszt-hirdetés; ezek a nyilvános kínálat részei, nem valódi regisztrációk.
                  </p>
                )}
                <h3 className="mt-5 mb-2 text-lg font-black text-[#0f1f4a]">
                  {selectedCounty ? `${selectedCounty} megye · 5 legnépesebb település` : "Megyénként a legtöbb hirdetéssel rendelkező település"}
                </h3>
                {loading ? (
                  <div className="space-y-2" role="status" aria-label="A települési összesítés betöltése">
                    {[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-blue-50" />)}
                  </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="text-xs font-semibold text-slate-600">Megye
                <select value={selectedCounty} onChange={(event) => { setInternalCounty(event.target.value); onCountyChange?.(event.target.value); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="">Országosan</option>{COUNTY_PATHS.map((county) => <option key={county.id} value={canonicalCountyName(county.name)}>{canonicalCountyName(county.name)}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Keresőszó
                <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Szakma, név..." className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-600">Kategória
                <select value={category} onChange={(event) => { setCategory(event.target.value); setSubcategory(""); }} disabled={categoriesLoading || Boolean(categoriesError)} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">
                  <option value="">{categoriesLoading ? "Betöltés..." : "Minden kategória"}</option>{groups.map((group) => <optgroup key={group.id} label={group.label}>{group.items.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Alkategória
                <select value={subcategory} onChange={(event) => setSubcategory(event.target.value)} disabled={!activeCategory} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm disabled:bg-slate-50">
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
