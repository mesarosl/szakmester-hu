import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { AT_STATE_PATHS } from "./atData";
import { DE_STATE_PATHS } from "./deData";

/* ─── Trade icon ────────────────────────────────────────────── */
function TradeIcon({ id, label, country }: { id: string; label: string; country: "AT" | "DE" }) {
  return (
    <Link href={`/meister?suche=${encodeURIComponent(label)}&land=${country}`}>
      <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200 border-2 bg-white"
          style={{ borderColor: "#1e3a8a33" }}
        >
          <CategoryIcon id={id} size={26} stroke="#1e3a8a" strokeWidth={1.5} />
        </div>
        <span className="text-[10px] font-semibold text-gray-600 text-center leading-tight max-w-[64px] group-hover:text-[#1e3a8a] transition-colors">
          {label}
        </span>
      </div>
    </Link>
  );
}

/* ─── Main Component ─────────────────────────────────────────── */
export function AustriaGermanyMap() {
  const [activeCountry, setActiveCountry] = useState<"AT" | "DE">("AT");
  const [hovered,  setHovered]  = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"haz" | "auto" | "egyeb">("haz");

  const paths = activeCountry === "AT" ? AT_STATE_PATHS : DE_STATE_PATHS;
  const sorted = [...paths].sort((a, b) => b.masters - a.masters);
  const maxMasters = sorted[0]?.masters ?? 1;

  const hoveredRegion  = paths.find((s) => s.id === hovered);
  const selectedRegion = paths.find((s) => s.id === selected);
  const displayRegion  = selectedRegion || hoveredRegion;

  /* Reset hover/selection when switching country */
  function switchCountry(c: "AT" | "DE") {
    setActiveCountry(c);
    setHovered(null);
    setSelected(null);
  }

  /* ── Fill colours ───────────────────────────── */
  function regionFill(state: (typeof paths)[0]) {
    if (selected === state.id) return activeCountry === "AT" ? "#c8102e" : "#FFCE00";
    if (hovered  === state.id) return "#fde68a";
    const ratio = state.masters / maxMasters;
    if (activeCountry === "AT") {
      const r = Math.round(245 - ratio * (245 - 200));
      const g = Math.round(245 - ratio * (245 - 16));
      const b = Math.round(245 - ratio * (245 - 46));
      return `rgb(${r},${g},${b})`;
    } else {
      // Sky blue (#bfdbfe) → vivid blue (#2563eb) — never goes to dark/black
      const r = Math.round(191 - ratio * 154);
      const g = Math.round(219 - ratio * 120);
      const b = Math.round(254 - ratio * 19);
      return `rgb(${r},${g},${b})`;
    }
  }

  function regionStroke(state: (typeof paths)[0]) {
    if (selected === state.id) return activeCountry === "AT" ? "#7f0018" : "#b8860b";
    return "#fff";
  }

  /* ── Category tabs ──────────────────────────── */
  const TABS: {
    id: "haz" | "auto" | "egyeb";
    label: string;
    short: string;
    Icon: ElementType;
    trades: typeof HAZ_TRADES;
    activeGrad: string;
    activeBorder: string;
    activeText: string;
    count: number;
  }[] = [
    {
      id: "haz", label: "Haus & Wohnung", short: "Haus", Icon: Building2,
      trades: HAZ_TRADES,
      activeGrad: "from-[#1e3a8a] to-[#1e40af]", activeBorder: "border-[#1e3a8a]",
      activeText: "#1e3a8a", count: HAZ_TRADES.length,
    },
    {
      id: "auto", label: "Auto & Fahrzeug", short: "Auto", Icon: Car,
      trades: AUTO_TRADES,
      activeGrad: "from-[#c2410c] to-[#f97316]", activeBorder: "border-[#c2410c]",
      activeText: "#c2410c", count: AUTO_TRADES.length,
    },
    {
      id: "egyeb", label: "Sonstiges", short: "Sonstiges", Icon: Briefcase,
      trades: EGYEB_TRADES,
      activeGrad: "from-[#065f46] to-[#059669]", activeBorder: "border-[#065f46]",
      activeText: "#065f46", count: EGYEB_TRADES.length,
    },
  ];
  const currentTab = TABS.find((t) => t.id === activeTab)!;

  /* ── SVG label helpers ──────────────────────── */
  const deTinyStates: Record<string, [number, number]> = {
    berlin:  [510, 295],
    hamburg: [305, 220],
    bremen:  [240, 255],
  };
  const deLabelOverrides: Record<string, [number, number]> = {
    brandenburg: [520, 310],
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">

        {/* ── Section header ── */}
        <div className="text-center mb-8">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Interaktive Karte
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Finden Sie Handwerker in Ihrer Nähe!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Klicken Sie auf ein Bundesland — sehen Sie sofort die lokalen Handwerker
          </p>

          {/* Country toggle */}
          <div className="inline-flex items-center gap-1 bg-gray-100 rounded-xl p-1 mt-5">
            <button
              type="button"
              onClick={() => switchCountry("AT")}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all duration-200 ${
                activeCountry === "AT"
                  ? "bg-gradient-to-r from-[#8b0000] to-[#c8102e] text-white shadow-md"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <span className="text-lg">🇦🇹</span> Österreich
            </button>
            <button
              type="button"
              onClick={() => switchCountry("DE")}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all duration-200 ${
                activeCountry === "DE"
                  ? "bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] text-white shadow-md"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              <span className="text-lg">🇩🇪</span> Deutschland
            </button>
          </div>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* LEFT: SVG Map */}
          <div>
            <div
              className="rounded-2xl overflow-hidden shadow-inner p-4 border transition-colors duration-300"
              style={{
                background: activeCountry === "AT"
                  ? "linear-gradient(135deg,#fef2f2 0%,#fff5f5 100%)"
                  : "linear-gradient(135deg,#eff6ff 0%,#dbeafe 100%)",
                borderColor: activeCountry === "AT" ? "#fecaca" : "#bfdbfe",
              }}
            >
              {activeCountry === "AT" ? (
                <svg viewBox="0 0 700 280" className="w-full" style={{ display: "block" }}>
                  {AT_STATE_PATHS.map((s) => (
                    <path key={s.id} d={s.d}
                      fill={regionFill(s)} stroke={regionStroke(s)}
                      strokeWidth={selected === s.id ? 2.5 : hovered === s.id ? 2 : 1.5}
                      style={{ cursor: "pointer", transition: "fill 0.15s" }}
                      onMouseEnter={() => setHovered(s.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === s.id ? null : s.id)}
                    />
                  ))}
                  {AT_STATE_PATHS.map((s) => {
                    const cx = s.id === "vorarlberg" ? s.cx + 30 : s.cx;
                    return (
                      <g key={`lbl-${s.id}`} style={{ pointerEvents: "none" }}>
                        <text x={cx} y={s.cy} textAnchor="middle" dominantBaseline="middle"
                          fontSize={9} fontWeight="700" fontFamily="system-ui,sans-serif"
                          fill="white" stroke="white" strokeWidth={3} strokeLinejoin="round" paintOrder="stroke">
                          {s.label}
                        </text>
                        <text x={cx} y={s.cy} textAnchor="middle" dominantBaseline="middle"
                          fontSize={9} fontWeight="700" fontFamily="system-ui,sans-serif"
                          fill={selected === s.id ? "#fff" : "#1a1a1a"}>
                          {s.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <svg viewBox="0 0 700 800" className="w-full max-h-[420px]" style={{ display: "block" }}>
                  {DE_STATE_PATHS.map((s) => (
                    <path key={s.id} d={s.d}
                      fill={regionFill(s)} stroke={regionStroke(s)}
                      strokeWidth={selected === s.id ? 2.5 : hovered === s.id ? 2 : 1.5}
                      style={{ cursor: "pointer", transition: "fill 0.15s" }}
                      onMouseEnter={() => setHovered(s.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === s.id ? null : s.id)}
                    />
                  ))}
                  {DE_STATE_PATHS.map((s) => {
                    const isTiny = s.id in deTinyStates;
                    const textPos = deTinyStates[s.id] || deLabelOverrides[s.id] || [s.cx, s.cy];
                    return (
                      <g key={`lbl-${s.id}`} style={{ pointerEvents: "none" }}>
                        {isTiny && (
                          <>
                            <line x1={s.cx} y1={s.cy} x2={textPos[0]} y2={textPos[1]} stroke="#999" strokeWidth={0.8} />
                            <circle cx={s.cx} cy={s.cy} r={3} fill="#555" />
                          </>
                        )}
                        <text x={textPos[0]} y={textPos[1]} textAnchor="middle" dominantBaseline="middle"
                          fontSize={isTiny ? 8 : 10} fontWeight="700" fontFamily="system-ui,sans-serif"
                          fill="white" stroke="white" strokeWidth={3} strokeLinejoin="round" paintOrder="stroke">
                          {s.label}
                        </text>
                        <text x={textPos[0]} y={textPos[1]} textAnchor="middle" dominantBaseline="middle"
                          fontSize={isTiny ? 8 : 10} fontWeight="700" fontFamily="system-ui,sans-serif"
                          fill={selected === s.id ? "#FFCE00" : "#1a1a1a"}>
                          {s.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Legend */}
              <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  {activeCountry === "AT" ? (
                    <>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block bg-[#f5a0a8]" />Wenige</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block bg-[#c8102e]" />Viele</span>
                    </>
                  ) : (
                    <>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block bg-[#dbeafe]" />Wenige</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm inline-block bg-[#1e3a8a]" />Viele</span>
                    </>
                  )}
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />Hover &nbsp;
                  <span className="w-3 h-3 rounded-full inline-block" style={{ background: activeCountry === "AT" ? "#c8102e" : "#FFCE00" }} />Ausgewählt
                </span>
              </div>
            </div>

            {/* Region info bar */}
            <div
              className="mt-3 rounded-xl p-4 text-white min-h-[68px] transition-all duration-200"
              style={{
                background: activeCountry === "AT"
                  ? "linear-gradient(to right,#8b0000,#c8102e)"
                  : "linear-gradient(to right,#1e3a8a,#1e40af)",
              }}
            >
              {displayRegion ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayRegion.name}</div>
                    <div className="text-xs opacity-70">
                      {activeCountry === "AT" ? "🇦🇹 Österreich" : "🇩🇪 Deutschland"} — Bundesland
                    </div>
                  </div>
                  <div className="text-center">
                    <div
                      className="text-3xl font-black"
                      style={{ color: activeCountry === "AT" ? "#fbbf24" : "#FFCE00" }}
                    >
                      {displayRegion.masters}
                    </div>
                    <div className="text-xs opacity-70">Handwerker</div>
                  </div>
                  <Link href={`/meister?bundesland=${displayRegion.id}&land=${activeCountry}`}>
                    <button
                      className="font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow"
                      style={{
                        background: activeCountry === "AT" ? "#fff" : "#FFCE00",
                        color: activeCountry === "AT" ? "#c8102e" : "#1a1a1a",
                      }}
                    >
                      Anzeigen →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-center py-1.5 opacity-70">
                  🗺️ Klicken Sie auf ein Bundesland, um lokale Handwerker anzuzeigen!
                </p>
              )}
            </div>

            {/* Top 5 */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div
                className="text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2"
                style={{ background: activeCountry === "AT" ? "#8b0000" : "#1e3a8a" }}
              >
                <span>🏆</span> Top 5 Bundesländer — Handwerker
              </div>
              <table className="w-full">
                <tbody>
                  {sorted.slice(0, 5).map((state, i) => {
                    const rankColors = activeCountry === "AT"
                      ? ["text-[#c8102e]","text-gray-400","text-amber-600","text-gray-300","text-gray-200"]
                      : ["text-[#FFCE00]","text-gray-400","text-amber-600","text-gray-300","text-gray-200"];
                    const barColors  = activeCountry === "AT"
                      ? ["bg-[#c8102e]","bg-gray-400","bg-amber-500","bg-gray-300","bg-gray-200"]
                      : ["bg-[#FFCE00]","bg-gray-400","bg-amber-500","bg-gray-300","bg-gray-200"];
                    const pct = Math.round((state.masters / maxMasters) * 100);
                    const hoverBg = activeCountry === "AT" ? "bg-red-50" : "bg-yellow-50";
                    return (
                      <tr
                        key={state.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === state.id || selected === state.id ? hoverBg : "hover:bg-gray-50"
                        }`}
                        onMouseEnter={() => setHovered(state.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setSelected(selected === state.id ? null : state.id)}
                      >
                        <td className="px-4 py-2.5 w-8">
                          <span className={`font-black text-base ${rankColors[i]}`}>{i + 1}.</span>
                        </td>
                        <td className="py-2.5 font-semibold text-gray-800 text-sm">
                          {activeCountry === "AT" ? "🇦🇹" : "🇩🇪"} {state.name}
                        </td>
                        <td className="px-4 py-2.5 text-right font-black text-sm whitespace-nowrap"
                          style={{ color: activeCountry === "AT" ? "#c8102e" : "#333" }}>
                          {state.masters} Handwerker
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
              <div className="px-4 py-2 border-t bg-gray-50 text-center">
                <Link href={activeCountry === "AT" ? "/at" : "/de"}>
                  <span className="text-xs font-bold text-[#1e3a8a] hover:underline">
                    Alle {activeCountry === "AT" ? "österreichischen" : "deutschen"} Bundesländer →
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT: Category selector */}
          <div className="flex flex-col gap-0">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Suche nach Gewerk</h3>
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
                      {tab.count} Berufe
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className={`flex items-center justify-between px-4 py-3 bg-gradient-to-r ${currentTab.activeGrad}`}>
                <div className="flex items-center gap-2">
                  <currentTab.Icon className="w-5 h-5 text-white" strokeWidth={2} />
                  <span className="text-white font-black text-base">{currentTab.label}</span>
                  <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                    {currentTab.count} Berufe
                  </span>
                </div>
                <Link href={`/meister?land=${activeCountry}`}>
                  <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">Alle →</span>
                </Link>
              </div>
              <div className="bg-white px-4 py-4">
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-x-2 gap-y-3">
                  {currentTab.trades.map((t) => (
                    <TradeIcon key={t.id} id={t.id} label={t.label} country={activeCountry} />
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">Klicken Sie auf einen Beruf zum Suchen</span>
                <Link href={`/meister?land=${activeCountry}`}>
                  <button
                    type="button"
                    className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                    style={{ background: currentTab.activeText }}
                  >
                    Alle {currentTab.label} →
                  </button>
                </Link>
              </div>
            </div>

            <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-4 text-white flex items-center gap-4">
              <div className="flex-1">
                <div className="text-sm font-black mb-0.5">Beruf nicht gefunden?</div>
                <div className="text-blue-300 text-xs">74+ Berufe — Ihr Fachmann ist dabei</div>
              </div>
              <Link href={`/meister?land=${activeCountry}`}>
                <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg shadow-orange-900/30">
                  🔍 Durchsuchen
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
