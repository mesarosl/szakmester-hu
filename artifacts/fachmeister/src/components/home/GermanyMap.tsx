import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { DE_STATE_PATHS } from "./deData";

function TradeIcon({ id, label }: { id: string; label: string }) {
  return (
    <Link href={`/fachleute?search=${encodeURIComponent(label)}&country=DE`}>
      <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200 border-2 bg-white"
          style={{ borderColor: "#00000033" }}
        >
          <CategoryIcon id={id} size={26} stroke="#333" strokeWidth={1.5} />
        </div>
        <span className="text-[10px] font-semibold text-gray-600 text-center leading-tight max-w-[64px] group-hover:text-gray-900 transition-colors">
          {label}
        </span>
      </div>
    </Link>
  );
}

export function GermanyMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"haz" | "auto" | "egyeb">("haz");

  const hoveredState  = DE_STATE_PATHS.find((s) => s.id === hovered);
  const selectedState = DE_STATE_PATHS.find((s) => s.id === selected);
  const displayState  = selectedState || hoveredState;

  const sorted     = [...DE_STATE_PATHS].sort((a, b) => b.masters - a.masters);
  const maxMasters = sorted[0]?.masters ?? 1;

  function stateFill(state: (typeof DE_STATE_PATHS)[0]) {
    if (selected === state.id) return "#FFCE00";
    if (hovered  === state.id) return "#fde68a";
    const ratio = state.masters / maxMasters;
    // Light grey → deep charcoal (German flag black)
    const r = Math.round(220 - ratio * (220 - 50));
    const g = Math.round(220 - ratio * (220 - 50));
    const b = Math.round(220 - ratio * (220 - 50));
    return `rgb(${r},${g},${b})`;
  }

  function stateStroke(state: (typeof DE_STATE_PATHS)[0]) {
    if (selected === state.id) return "#b8860b";
    return "#fff";
  }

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
      id: "haz",
      label: "Haus & Wohnung",
      short: "Haus",
      Icon: Building2,
      trades: HAZ_TRADES,
      activeGrad: "from-[#1a1a1a] to-[#3a3a3a]",
      activeBorder: "border-[#1a1a1a]",
      activeText: "#1a1a1a",
      count: HAZ_TRADES.length,
    },
    {
      id: "auto",
      label: "Auto & Fahrzeug",
      short: "Auto",
      Icon: Car,
      trades: AUTO_TRADES,
      activeGrad: "from-[#c2410c] to-[#f97316]",
      activeBorder: "border-[#c2410c]",
      activeText: "#c2410c",
      count: AUTO_TRADES.length,
    },
    {
      id: "egyeb",
      label: "Sonstiges",
      short: "Sonstiges",
      Icon: Briefcase,
      trades: EGYEB_TRADES,
      activeGrad: "from-[#065f46] to-[#059669]",
      activeBorder: "border-[#065f46]",
      activeText: "#065f46",
      count: EGYEB_TRADES.length,
    },
  ];
  const currentTab = TABS.find((t) => t.id === activeTab)!;

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center mb-10">
          <div className="inline-block bg-gray-100 text-gray-800 text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            🇩🇪 Deutschland — Handwerker-Karte
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Handwerker in Ihrem Bundesland
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Klicken Sie auf ein Bundesland — sehen Sie sofort die lokalen Handwerker
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* LEFT: SVG Map */}
          <div>
            <div className="rounded-2xl overflow-hidden shadow-inner bg-gradient-to-br from-gray-50 to-white p-4 border border-gray-200">
              <svg
                viewBox="0 0 700 800"
                className="w-full max-h-[500px]"
                style={{ display: "block" }}
              >
                {/* Paths */}
                {DE_STATE_PATHS.map((state) => (
                  <path
                    key={state.id}
                    d={state.d}
                    fill={stateFill(state)}
                    stroke={stateStroke(state)}
                    strokeWidth={selected === state.id ? 2.5 : hovered === state.id ? 2 : 1.5}
                    style={{ cursor: "pointer", transition: "fill 0.15s" }}
                    onMouseEnter={() => setHovered(state.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => setSelected(selected === state.id ? null : state.id)}
                  />
                ))}
                {/* Labels — tiny city-states get leader lines */}
                {DE_STATE_PATHS.map((state) => {
                  const isSelected = selected === state.id;
                  const isHovered  = hovered  === state.id;

                  // Tiny city-states: render dot + offset label
                  const tinyStates: Record<string, [number, number]> = {
                    berlin:  [510, 295],
                    hamburg: [305, 220],
                    bremen:  [240, 255],
                  };
                  // Brandenburg centroid overlaps Berlin — push it left/up
                  const labelOverrides: Record<string, [number, number]> = {
                    brandenburg: [520, 310],
                  };

                  const isTiny = state.id in tinyStates;
                  const textPos = tinyStates[state.id] || labelOverrides[state.id] || [state.cx, state.cy];

                  return (
                    <g key={`lbl-${state.id}`} style={{ pointerEvents: "none" }}>
                      {/* Leader dot for tiny city-states */}
                      {isTiny && (
                        <>
                          <line
                            x1={state.cx} y1={state.cy}
                            x2={textPos[0]} y2={textPos[1]}
                            stroke="#999" strokeWidth={0.8}
                          />
                          <circle cx={state.cx} cy={state.cy} r={3} fill="#555" />
                        </>
                      )}
                      {/* White halo */}
                      <text
                        x={textPos[0]} y={textPos[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={isTiny ? 8 : 10}
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                        fill="white"
                        stroke="white"
                        strokeWidth={3}
                        strokeLinejoin="round"
                        paintOrder="stroke"
                      >
                        {state.label}
                      </text>
                      {/* Label */}
                      <text
                        x={textPos[0]} y={textPos[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={isTiny ? 8 : 10}
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                        fill={isSelected ? "#FFCE00" : isHovered ? "#1a1a1a" : "#1a1a1a"}
                      >
                        {state.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Legend */}
              <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block bg-[#dcdcdc]" />
                    Wenige
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block bg-[#323232]" />
                    Viele
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />
                  Hover &nbsp;
                  <span className="w-3 h-3 rounded-full inline-block bg-[#FFCE00]" />
                  Ausgewählt
                </span>
              </div>
            </div>

            {/* State info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#1a1a1a] to-[#333] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {displayState ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayState.name}</div>
                    <div className="text-gray-400 text-xs">🇩🇪 Deutschland — Bundesland</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-[#FFCE00]">{displayState.masters}</div>
                    <div className="text-gray-400 text-xs">Handwerker</div>
                  </div>
                  <Link href={`/fachleute?county=${displayState.id}&country=DE`}>
                    <button className="bg-[#FFCE00] hover:bg-yellow-300 text-[#1a1a1a] font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Anzeigen →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-gray-400 text-sm text-center py-1.5">
                  🗺️ Klicken Sie auf ein Bundesland, um lokale Handwerker anzuzeigen!
                </p>
              )}
            </div>

            {/* Top 5 */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#1a1a1a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                <span>🏆</span> Top 5 Bundesländer — Handwerker
              </div>
              <table className="w-full">
                <tbody>
                  {sorted.slice(0, 5).map((state, i) => {
                    const rankColors = ["text-[#FFCE00]", "text-gray-400", "text-amber-600", "text-gray-300", "text-gray-200"];
                    const barColors  = ["bg-[#FFCE00]", "bg-gray-400", "bg-amber-500", "bg-gray-300", "bg-gray-200"];
                    const pct = Math.round((state.masters / maxMasters) * 100);
                    return (
                      <tr
                        key={state.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === state.id || selected === state.id ? "bg-yellow-50" : "hover:bg-gray-50"
                        }`}
                        onMouseEnter={() => setHovered(state.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setSelected(selected === state.id ? null : state.id)}
                      >
                        <td className="px-4 py-2.5 w-8">
                          <span className={`font-black text-base ${rankColors[i]}`}>{i + 1}.</span>
                        </td>
                        <td className="py-2.5 font-semibold text-gray-800 text-sm">
                          🇩🇪 {state.name}
                        </td>
                        <td className="px-4 py-2.5 text-right font-black text-gray-800 text-sm whitespace-nowrap">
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
                <Link href="/fachleute?country=DE">
                  <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">Alle →</span>
                </Link>
              </div>
              <div className="bg-white px-4 py-4">
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-x-2 gap-y-3">
                  {currentTab.trades.map((t) => (
                    <TradeIcon key={t.id} id={t.id} label={t.label} />
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">Klicken Sie auf einen Beruf zum Suchen</span>
                <Link href="/fachleute?country=DE">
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

            <div className="mt-3 bg-gradient-to-r from-[#1a1a1a] to-[#333] rounded-2xl p-4 text-white flex items-center gap-4">
              <div className="flex-1">
                <div className="text-sm font-black mb-0.5">Beruf nicht gefunden?</div>
                <div className="text-gray-400 text-xs">74+ Berufe — Ihr Handwerker in Deutschland ist dabei</div>
              </div>
              <Link href="/fachleute?country=DE">
                <button className="bg-[#FFCE00] hover:bg-yellow-300 text-[#1a1a1a] font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg">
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
