import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase, ChevronDown } from "lucide-react";
import { COUNTY_PATHS } from "./hungaryData";
import { useCategoryGroups } from "@/mirror/primary/lib/categories-live";
import { CategoryGlyph } from "@/mirror/primary/components/categories/CategoryGlyph";

/* ─── Sub-components ─────────────────────────────────────────────── */

function TradeLink({ id, label, emoji, paused = false }: { id: string; label: string; emoji: string; paused?: boolean }) {
  return (
    <Link
      href={paused ? `/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/${id}` : `/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?search=${encodeURIComponent(label)}`}
      className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 text-sm font-semibold leading-tight text-[#0f1f4a] transition-colors hover:border-blue-200 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
    >
      <CategoryGlyph icon={emoji} size={19} className="shrink-0 text-[19px]" />
      <span>{label}</span>
    </Link>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */

export function RomaniaMap({ paused = false }: { paused?: boolean }) {
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState("haz");
  const [showAllTrades, setShowAllTrades] = useState(false);

  const hoveredCounty  = COUNTY_PATHS.find((c) => c.id === hovered);
  const selectedCounty = COUNTY_PATHS.find((c) => c.id === selected);
  const displayCounty  = selectedCounty || hoveredCounty;

  const sorted   = [...COUNTY_PATHS].sort((a, b) => b.masters - a.masters);
  const maxMasters = sorted[0]?.masters ?? 1;

  /* Heatmap fill: more masters = deeper navy on the active site only. */
  function countyFill(county: (typeof COUNTY_PATHS)[0]) {
    if (selected === county.id) return "#f59e0b";
    if (hovered  === county.id) return "#fde68a";
    if (paused) return "#1e3a8a";
    const ratio = county.masters / maxMasters;
    // interpolate #bfdbfe → #1e3a8a
    const r = Math.round(191 - ratio * (191 - 30));
    const g = Math.round(219 - ratio * (219 - 58));
    const b = Math.round(254 - ratio * (254 - 138));
    return `rgb(${r},${g},${b})`;
  }

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">

        {/* ── Section header ── */}
        <div className="text-center mb-8">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Interaktív térkép
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            {paused ? "Szakmák Magyarországon" : "Keressen szakembert a közelében!"}
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            {paused ? "Böngéssze a megyéket és a szakmakategóriákat. A nyilvános hirdetések jelenleg szünetelnek." : "Kattintson egy megyére — azonnal látja a helyi mestereket"}
          </p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* LEFT: Map */}
          <div>
            <div
              className="rounded-2xl p-4 shadow-inner relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#dbeafe 0%,#eff6ff 60%,#bfdbfe 100%)" }}
            >
              {/* Subtle grid lines for map feel */}
              <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                  backgroundImage: "radial-gradient(circle, #1e3a8a 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />

              <svg
                viewBox="0 0 900 500"
                aria-description="Limite administrative: geoBoundaries ROU ADM1, CC BY 4.0, https://www.geoboundaries.org/"
                className="w-full relative z-10"
                style={{ maxHeight: "320px" }}
              >
                {COUNTY_PATHS.map((county) => {
                  const isHovered  = hovered  === county.id;
                  const isSelected = selected === county.id;
                  return (
                    <path
                      key={county.id}
                      d={county.d}
                      role="button"
                      tabIndex={0}
                      aria-label={county.name}
                      aria-pressed={isSelected}
                      fill={countyFill(county)}
                      stroke="#ffffff"
                      strokeWidth={isSelected || isHovered ? 2.5 : 1.2}
                      strokeLinejoin="round"
                      style={{
                        cursor: "pointer",
                        transition: "fill 0.15s ease",
                        filter: isSelected
                          ? "drop-shadow(0 0 8px rgba(245,158,11,0.7))"
                          : isHovered
                          ? "drop-shadow(0 0 5px rgba(251,191,36,0.5))"
                          : "none",
                      }}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                      onFocus={() => setHovered(county.id)}
                      onBlur={() => setHovered(null)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelected(selected === county.id ? null : county.id);
                        }
                      }}
                    />
                  );
                })}
                {/* Budapest dot */}
                <circle cx={COUNTY_PATHS.find(c => c.id === "b")?.cx} cy={COUNTY_PATHS.find(c => c.id === "b")?.cy} r="7" fill="#f97316" stroke="white" strokeWidth="2.5" style={{ pointerEvents: "none" }} />
                <circle cx={COUNTY_PATHS.find(c => c.id === "b")?.cx} cy={COUNTY_PATHS.find(c => c.id === "b")?.cy} r="12" fill="none" stroke="#f97316" strokeWidth="1.5" opacity="0.5" style={{ pointerEvents: "none" }} />
              </svg>

              {/* Legend */}
              {!paused && <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#bfdbfe" }} />
                    Kevesebb mester
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#1e3a8a" }} />
                    Több mester
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />
                  Kurzor &nbsp;
                  <span className="w-3 h-3 rounded-full inline-block bg-[#f59e0b]" />
                  Kijelölve
                </span>
              </div>}
            </div>

            {/* County info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {displayCounty ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayCounty.name}</div>
                    <div className="text-blue-200 text-xs">megye</div>
                  </div>
                   {!paused && <div className="text-center">
                    <div className="text-3xl font-black text-[#fbbf24]">{displayCounty.masters}</div>
                    <div className="text-blue-200 text-xs">szakmester</div>
                   </div>}
                   {paused && <span className="text-blue-200 text-xs">A hirdetések jelenleg szünetelnek.</span>}
                   <Link href={paused ? "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai" : `/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?county=${displayCounty.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                       {paused ? "Kategóriák →" : "Megnézem →"}
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                   🗺️ Kattintson egy megyére a térkép böngészéséhez!
                </p>
              )}
            </div>

            {/* Ranking is based on historical example counts and is not shown while listings are paused. */}
            {!paused && <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#0f1f4a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                <span>🏆</span> Szakmester Ranglista — Top 5 megye
              </div>
              <table className="w-full">
                <tbody>
                  {sorted.slice(0, 5).map((county, i) => {
                    const rankColors = ["text-[#f97316]", "text-gray-400", "text-amber-600", "text-gray-300", "text-gray-200"];
                    const pct = Math.round((county.masters / maxMasters) * 100);
                    const barColors = ["bg-[#f97316]", "bg-gray-400", "bg-amber-500", "bg-gray-300", "bg-gray-200"];
                    return (
                      <tr
                        key={county.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === county.id || selected === county.id
                            ? "bg-amber-50"
                            : "hover:bg-blue-50"
                        }`}
                        onMouseEnter={() => setHovered(county.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setSelected(selected === county.id ? null : county.id)}
                      >
                        <td className="px-4 py-2.5 w-8">
                          <span className={`font-black text-base ${rankColors[i]}`}>{i + 1}.</span>
                        </td>
                        <td className="py-2.5 font-semibold text-gray-800 text-sm">{county.name}</td>
                        <td className="px-4 py-2.5 text-right font-black text-[#1e3a8a] text-sm whitespace-nowrap">
                          {county.masters} mester
                        </td>
                        <td className="px-4 py-2.5 w-20">
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div className={`${barColors[i]} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>}
          </div>

          {/* RIGHT: összecsukható kategóriák, változatlan admin-sorrendben */}
          <div className="flex flex-col gap-0">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-2">Keresés szakma szerint</h3>
            <p className="mb-4 text-sm text-slate-500">Az első szakmák már láthatók. Válasszon főcsoportot, vagy nyissa meg a teljes listát.</p>

            {/* Tab gombsor */}
            {(() => {
              const tabStyles: Record<string, {
                label: string;
                short: string;
                Icon: ElementType;
                activeGrad: string;
                activeBorder: string;
              }> = {
                haz: {
                  label: "Ház & Lakás",
                  short: "Ház és Lakás",
                  Icon: Building2,
                  activeGrad: "from-[#1e3a8a] to-[#1e40af]",
                  activeBorder: "border-[#1e3a8a]",
                },
                auto: {
                  label: "Autó & Jármű",
                  short: "Autó",
                  Icon: Car,
                  activeGrad: "from-[#c2410c] to-[#f97316]",
                  activeBorder: "border-[#c2410c]",
                },
                egyeb: {
                  label: "Egyéb",
                  short: "Egyéb",
                  Icon: Briefcase,
                  activeGrad: "from-[#065f46] to-[#059669]",
                  activeBorder: "border-[#065f46]",
                },
              };
              const TABS = groups.map((group) => {
                const style = tabStyles[group.id] ?? {
                  label: group.label,
                  short: group.label,
                  Icon: Briefcase,
                  activeGrad: "from-[#065f46] to-[#059669]",
                  activeBorder: "border-[#065f46]",
                };
                return {
                  ...style,
                  id: group.id,
                  label: group.label,
                  trades: group.items,
                  count: group.items.length,
                };
              });

              const current = TABS.find((t) => t.id === openGroup) ?? TABS[0];

              return (
                categoriesLoading ? (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-6 text-center text-sm font-semibold text-[#1e3a8a]" role="status">
                    Kategóriák betöltése…
                  </div>
                ) : categoriesError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm font-semibold text-red-700" role="alert">
                    A kategóriák betöltése sikertelen: {categoriesError}
                  </div>
                ) : !TABS.length ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                    Nincsenek elérhető kategóriák.
                  </div>
                ) : (
                <>
                  {/* Tab gombok */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {TABS.map((tab) => {
                      const isActive = current?.id === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => { setOpenGroup(tab.id); setShowAllTrades(false); }}
                          aria-expanded={isActive}
                          aria-controls="home-category-panel"
                          className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl border-2 transition-colors duration-200 font-bold text-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500
                            ${isActive
                              ? `bg-gradient-to-b ${tab.activeGrad} text-white ${tab.activeBorder} shadow-md`
                              : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:shadow-sm"
                            }`}
                        >
                          <tab.Icon className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                          <span className="text-xs font-black leading-tight">{tab.short}<span className="block text-[10px] opacity-75">{tab.count} szakma</span></span>
                          <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isActive ? "rotate-180" : ""}`} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Ikonrács panel */}
                  {current ? <div id="home-category-panel" className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Panel fejléc */}
                    <div
                      className={`flex items-center justify-between px-4 py-3 bg-gradient-to-r ${current.activeGrad}`}
                    >
                      <div className="flex items-center gap-2">
                        <current.Icon className="w-5 h-5 text-white" strokeWidth={2} />
                        <span className="text-white font-black text-base">{current.label}</span>
                        <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {current.count} szakma
                        </span>
                      </div>
                      <Link href={paused ? "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai" : "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"}>
                        <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">
                          Összes →
                        </span>
                      </Link>
                    </div>

                    {/* Sűrűbb, olvasható szakmalista az eredeti hivatkozásokkal */}
                    <div className="bg-white p-3">
                      <div id="home-trade-links" className="grid grid-cols-2 gap-1.5">
                        {(showAllTrades ? current.trades : current.trades.slice(0, 8)).map((t) => (
                          <TradeLink key={t.id} id={t.id} label={t.label} emoji={t.emoji} paused={paused} />
                        ))}
                      </div>
                      {current.count > 8 && (
                        <button
                          type="button"
                          aria-expanded={showAllTrades}
                          aria-controls="home-trade-links"
                          onClick={() => setShowAllTrades((value) => !value)}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2.5 text-sm font-bold text-[#1e3a8a] transition-colors hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
                        >
                          {showAllTrades ? "Csak az első 8 szakma" : `Mind a ${current.count} szakma megjelenítése`}
                          <ChevronDown className={`h-4 w-4 transition-transform ${showAllTrades ? "rotate-180" : ""}`} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div> : <div id="home-category-panel" className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600" role="status">
                    Válasszon egy főcsoportot; a szakmák csak akkor foglalnak helyet, amikor megnyitja őket.
                  </div>}
                  <Link
                    href={paused ? "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai" : "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"}
                    className="mt-3 inline-flex self-start text-sm font-bold text-[#1e3a8a] hover:underline"
                  >
                    Az összes szakmakategória →
                  </Link>
                </>
                )
              );
            })()}
          </div>

        </div>
      </div>
    </section>
  );
}
