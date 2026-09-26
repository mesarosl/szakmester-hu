import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { COUNTY_PATHS } from "./hungaryData";
import { useCategoryGroups } from "@/lib/categories-live";
import { CategoryGlyph } from "@/components/categories/CategoryGlyph";

/* ─── Sub-components ─────────────────────────────────────────────── */

function TradeIcon({ id, label, emoji, paused = false }: { id: string; label: string; emoji: string; paused?: boolean }) {
  return (
    <Link href={paused ? `/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/${id}` : `/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester?search=${encodeURIComponent(label)}`}>
      <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200 border-2 bg-white"
          style={{ borderColor: "#1e3a8a33" }}
        >
          <CategoryGlyph icon={emoji} size={27} className="text-[27px]" />
        </div>
        <span className="text-[10px] font-semibold text-gray-600 text-center leading-tight max-w-[64px] group-hover:text-[#1e3a8a] transition-colors">
          {label}
        </span>
      </div>
    </Link>
  );
}

/* CategoryGroup eltávolítva — tab-alapú design váltotta fel */

/* ─── Main Component ─────────────────────────────────────────────── */

export function HungaryMap({ paused = false }: { paused?: boolean }) {
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("haz");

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
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">

        {/* ── Section header ── */}
        <div className="text-center mb-10">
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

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
                    />
                  );
                })}
                {/* Budapest dot */}
                <circle cx="394" cy="196" r="7" fill="#f97316" stroke="white" strokeWidth="2.5" style={{ pointerEvents: "none" }} />
                <circle cx="394" cy="196" r="12" fill="none" stroke="#f97316" strokeWidth="1.5" opacity="0.5" style={{ pointerEvents: "none" }} />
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

          {/* RIGHT: Tab-alapú kategória választó */}
          <div className="flex flex-col gap-0">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Keresés szakma szerint</h3>

            {/* Tab gombsor */}
            {(() => {
              const tabStyles: Record<string, {
                label: string;
                short: string;
                Icon: ElementType;
                activeGrad: string;
                activeBorder: string;
                activeText: string;
              }> = {
                haz: {
                  label: "Ház & Lakás",
                  short: "Ház és Lakás",
                  Icon: Building2,
                  activeGrad: "from-[#1e3a8a] to-[#1e40af]",
                  activeBorder: "border-[#1e3a8a]",
                  activeText: "#1e3a8a",
                },
                auto: {
                  label: "Autó & Jármű",
                  short: "Autó",
                  Icon: Car,
                  activeGrad: "from-[#c2410c] to-[#f97316]",
                  activeBorder: "border-[#c2410c]",
                  activeText: "#c2410c",
                },
                egyeb: {
                  label: "Egyéb",
                  short: "Egyéb",
                  Icon: Briefcase,
                  activeGrad: "from-[#065f46] to-[#059669]",
                  activeBorder: "border-[#065f46]",
                  activeText: "#065f46",
                },
              };
              const TABS = groups.map((group) => {
                const style = tabStyles[group.id] ?? {
                  label: group.label,
                  short: group.label,
                  Icon: Briefcase,
                  activeGrad: "from-[#065f46] to-[#059669]",
                  activeBorder: "border-[#065f46]",
                  activeText: "#065f46",
                };
                return {
                  ...style,
                  id: group.id,
                  label: group.label,
                  trades: group.items,
                  count: group.items.length,
                };
              });

              const current = TABS.find((t) => t.id === activeTab) ?? TABS[0];

              return (
                categoriesLoading ? (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-6 text-center text-sm font-semibold text-[#1e3a8a]" role="status">
                    Kategóriák betöltése…
                  </div>
                ) : categoriesError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm font-semibold text-red-700" role="alert">
                    A kategóriák betöltése sikertelen: {categoriesError}
                  </div>
                ) : !current ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                    Nincsenek elérhető kategóriák.
                  </div>
                ) : (
                <>
                  {/* Tab gombok */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {TABS.map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 transition-all duration-200 font-bold text-sm cursor-pointer
                            ${isActive
                              ? `bg-gradient-to-b ${tab.activeGrad} text-white ${tab.activeBorder} shadow-md scale-[1.03]`
                              : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:shadow-sm"
                            }`}
                        >
                          <tab.Icon className="w-5 h-5" strokeWidth={2} />
                          <span className="text-xs font-black leading-tight">{tab.short}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-400"}`}>
                            {tab.count} szakma
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Ikonrács panel */}
                  <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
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

                    {/* Ikonok */}
                    <div className="bg-white px-4 py-4">
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-x-2 gap-y-3">
                        {current.trades.map((t) => (
                          <TradeIcon key={t.id} id={t.id} label={t.label} emoji={t.emoji} paused={paused} />
                        ))}
                      </div>
                    </div>

                    {/* CTA alul */}
                    <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                      <span className="text-xs text-gray-400 font-medium">
                         {paused ? "Kattintson egy szakmára a leírás megtekintéséhez" : "Kattintson egy szakmára a mesterek kereséséhez"}
                      </span>
                       <Link href={paused ? "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai" : "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"}>
                        <button
                          type="button"
                          className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                          style={{ background: current.activeText }}
                        >
                          Összes {current.label} →
                        </button>
                      </Link>
                    </div>
                  </div>

                  {/* Nem találja a szakmát */}
                  <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-4 text-white flex items-center gap-4">
                    <div className="flex-1">
                      <div className="text-sm font-black mb-0.5">Nem találja a szakmát?</div>
                      <div className="text-blue-300 text-xs">Böngésszen az aktuális szakmakategóriák között</div>
                    </div>
                     <Link href={paused ? "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai" : "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"}>
                      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg shadow-orange-900/30">
                        🔍 Böngészés
                      </button>
                    </Link>
                  </div>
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
