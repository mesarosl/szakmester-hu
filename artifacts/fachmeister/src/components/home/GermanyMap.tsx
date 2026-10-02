import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";
import { Building2, Car, Briefcase } from "lucide-react";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { DE_MAP_SOURCE, DE_MAP_VIEWBOX, DE_STATE_PATHS } from "./deData";
import "./MapCategoryPicker.css";

function TradeIcon({ id, label }: { id: string; label: string }) {
  return (
    <Link className="fach-map-category-picker__trade" href={countryPath("de", "/categories")}>
      <div className="fach-map-category-picker__tile">
        <span className="fach-map-category-picker__icon"><CategoryIcon id={id} size={18} stroke="#333" strokeWidth={1.5} /></span>
        <span className="fach-map-category-picker__label">
          {label}
        </span>
      </div>
    </Link>
  );
}

export function GermanyMap({
  selectedRegion: externalSelectedRegion,
  onRegionSelect,
}: {
  selectedRegion?: string | null;
  onRegionSelect?: (region: string) => void;
} = {}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [localSelected, setLocalSelected] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"haz" | "auto" | "egyeb">("haz");

  const selected = externalSelectedRegion === undefined
    ? localSelected
    : DE_STATE_PATHS.find((state) => state.id === externalSelectedRegion || state.name === externalSelectedRegion)?.id ?? null;
  const hoveredState  = DE_STATE_PATHS.find((s) => s.id === hovered);
  const selectedState = DE_STATE_PATHS.find((s) => s.id === selected);
  const displayState  = selectedState || hoveredState;

  function toggleState(stateId: string) {
    const state = DE_STATE_PATHS.find((candidate) => candidate.id === stateId);
    if (!state) return;
    if (onRegionSelect) {
      onRegionSelect(state.name);
    } else {
      setLocalSelected((current) => current === state.id ? null : state.id);
    }
  }

  function clearSelection() {
    if (onRegionSelect && selectedState) {
      onRegionSelect(selectedState.name);
    } else {
      setLocalSelected(null);
    }
  }

  function stateFill(state: (typeof DE_STATE_PATHS)[0]) {
    if (selected === state.id) return "#FFCE00";
    if (hovered  === state.id) return "#fde68a";
    return "#d8e4ff";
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
  }[] = [
    {
      id: "haz",
      label: "Haus & Wohnung",
      short: "Haus",
      Icon: Building2,
      trades: HAZ_TRADES,
      activeGrad: "from-[#1e3a8a] to-[#2563eb]",
      activeBorder: "border-[#1e3a8a]",
      activeText: "#1e3a8a",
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
    },
  ];
  const currentTab = TABS.find((t) => t.id === activeTab)!;

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center mb-10">
          <div className="inline-block bg-gray-100 text-gray-800 text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            🇩🇪 Deutschland — Bundesländer-Karte
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Gewerke für jedes Bundesland
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Wählen Sie ein Bundesland, um die Region hervorzuheben. Profile und Inserate sind derzeit pausiert.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* LEFT: SVG Map */}
          <div>
            <div className="rounded-2xl overflow-hidden shadow-inner bg-gradient-to-br from-[#eff6ff] to-[#dbeafe] p-4 border border-[#bfdbfe]">
              <svg
                viewBox={DE_MAP_VIEWBOX}
                className="w-full max-h-[500px]"
                style={{ display: "block" }}
                >
                <title>Bundesländer Deutschlands</title>
                <desc>
                  Verwaltungsgrenzen: {DE_MAP_SOURCE.name}. Lizenz: {DE_MAP_SOURCE.license}.
                </desc>
                {/* Paths */}
                {DE_STATE_PATHS.map((state) => (
                  <path
                    key={state.id}
                    d={state.d}
                    fill={stateFill(state)}
                    stroke={stateStroke(state)}
                    strokeWidth={selected === state.id ? 2.5 : hovered === state.id ? 2 : 1.5}
                    style={{ cursor: "pointer", transition: "fill 0.15s" }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Bundesland ${state.name}`}
                    aria-pressed={selected === state.id}
                    onMouseEnter={() => setHovered(state.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(state.id)}
                    onBlur={() => setHovered(null)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleState(state.id);
                      } else if (event.key === "Escape") {
                        setHovered(null);
                        clearSelection();
                      }
                    }}
                    onClick={() => toggleState(state.id)}
                  />
                ))}
                {/* Labels — tiny city-states get leader lines */}
                {DE_STATE_PATHS.map((state) => {
                  const isSelected = selected === state.id;
                  const isHovered  = hovered  === state.id;

                  // Tiny city-states: render dot + offset label
                  const tinyStates: Record<string, [number, number]> = {
                    berlin:  [452, 220],
                    hamburg: [247, 145],
                    bremen:  [130, 187],
                  };
                  // Brandenburg centroid overlaps Berlin — push it left/up
                  const labelOverrides: Record<string, [number, number]> = {
                    brandenburg: [350, 232],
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
                        fontSize={isTiny ? 8 : state.name.length > 15 ? 7 : state.name.length > 10 ? 8 : 10}
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                        fill="white"
                        stroke="white"
                        strokeWidth={3}
                        strokeLinejoin="round"
                        paintOrder="stroke"
                      >
                        {state.name}
                      </text>
                      {/* Label */}
                      <text
                        x={textPos[0]} y={textPos[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={isTiny ? 8 : state.name.length > 15 ? 7 : state.name.length > 10 ? 8 : 10}
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                        fill={isSelected ? "#FFCE00" : isHovered ? "#1a1a1a" : "#1a1a1a"}
                      >
                        {state.name}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Legend */}
              <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block bg-[#d8e4ff]" />
                    Bundesland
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
            <div className="mt-3 bg-gradient-to-r from-[#1e3a8a] to-[#1e40af] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {displayState ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayState.name}</div>
                    <div className="text-gray-300 text-xs">Bundesland in Deutschland</div>
                  </div>
                  <Link href={countryPath("de", "/categories")}>
                    <button className="bg-[#FFCE00] hover:bg-yellow-300 text-[#1a1a1a] font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Gewerke ansehen →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-gray-400 text-sm text-center py-1.5">
                  Wählen Sie ein Bundesland, um die Region hervorzuheben.
                </p>
              )}
            </div>

            {/* Country regions */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#1e3a8a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                Alle 16 Bundesländer
              </div>
              <table className="w-full">
                <tbody>
                  {DE_STATE_PATHS.map((state) => {
                    return (
                      <tr
                        key={state.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === state.id || selected === state.id ? "bg-yellow-50" : "hover:bg-gray-50"
                        }`}
                        onMouseEnter={() => setHovered(state.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => toggleState(state.id)}
                      >
                        <td className="py-2.5 pl-4 font-semibold text-gray-800 text-sm">
                          🇩🇪 {state.name}
                        </td>
                        <td className="px-4 py-2.5 text-right text-gray-500 text-xs whitespace-nowrap">
                          Katalog verfügbar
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
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Gewerke im Katalog</h3>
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
                      Auswahl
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
                    Beispiele
                  </span>
                </div>
                <Link href={countryPath("de", "/categories")}>
                  <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">Alle →</span>
                </Link>
              </div>
              <details className="fach-map-category-picker" data-testid="map-category-picker">
                <summary>Alle {currentTab.trades.length} Gewerke in {currentTab.label} anzeigen</summary>
                <div className="fach-map-category-picker__list" aria-label={`${currentTab.label}: alle Gewerke`}>
                  {currentTab.trades.map((t) => (
                    <TradeIcon key={t.id} id={t.id} label={t.label} />
                  ))}
                </div>
              </details>
              <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">Der vollständige Länderkatalog umfasst 142 Gewerke und 103 Unterkategorien.</span>
                <Link href={countryPath("de", "/categories")}>
                  <button
                    type="button"
                    className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                    style={{ background: currentTab.activeText }}
                  >
                    Gesamten Katalog →
                  </button>
                </Link>
              </div>
            </div>

            <div className="mt-3 bg-gradient-to-r from-[#1e3a8a] to-[#1e40af] rounded-2xl p-4 text-white flex items-center gap-4">
              <div className="flex-1">
                <div className="text-sm font-black mb-0.5">Beruf nicht gefunden?</div>
                <div className="text-blue-200 text-xs">142 Gewerke und 103 Unterkategorien im veröffentlichten Katalog.</div>
              </div>
              <Link href={countryPath("de", "/categories")}>
                <button className="bg-[#FFCE00] hover:bg-yellow-300 text-[#1a1a1a] font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg">
                  Katalog ansehen
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
