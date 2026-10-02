import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";
import { Building2, Car, Briefcase } from "lucide-react";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { AT_MAP_SOURCE, AT_MAP_VIEWBOX, AT_STATE_PATHS } from "./atData";
import "./MapCategoryPicker.css";

function TradeIcon({ id, label }: { id: string; label: string }) {
  return (
    <Link className="fach-map-category-picker__trade" href={countryPath("at", "/categories")}>
      <div className="fach-map-category-picker__tile">
        <span className="fach-map-category-picker__icon"><CategoryIcon id={id} size={18} stroke="#c8102e" strokeWidth={1.5} /></span>
        <span className="fach-map-category-picker__label">
          {label}
        </span>
      </div>
    </Link>
  );
}

export function AustriaMap({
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
    : AT_STATE_PATHS.find((state) => state.id === externalSelectedRegion || state.name === externalSelectedRegion)?.id ?? null;
  const hoveredState  = AT_STATE_PATHS.find((s) => s.id === hovered);
  const selectedState = AT_STATE_PATHS.find((s) => s.id === selected);
  const displayState  = selectedState || hoveredState;

  function toggleState(stateId: string) {
    const state = AT_STATE_PATHS.find((candidate) => candidate.id === stateId);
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

  function stateFill(state: (typeof AT_STATE_PATHS)[0]) {
    if (selected === state.id) return "#c8102e";
    if (hovered  === state.id) return "#fde68a";
    return "#f5cbd0";
  }

  function stateStroke(state: (typeof AT_STATE_PATHS)[0]) {
    if (selected === state.id) return "#7f0018";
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
      activeGrad: "from-[#c8102e] to-[#e63950]",
      activeBorder: "border-[#c8102e]",
      activeText: "#c8102e",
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
          <div className="inline-block bg-[#c8102e]/10 text-[#c8102e] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            🇦🇹 Österreich — Bundesländer-Karte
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
            <div className="rounded-2xl overflow-hidden shadow-inner bg-gradient-to-br from-[#fef2f2] to-[#fff5f5] p-4 border border-red-100">
              <svg
                viewBox={AT_MAP_VIEWBOX}
                className="w-full"
                style={{ display: "block" }}
              >
                <title>Bundesländer Österreichs</title>
                <desc>
                  Verwaltungsgrenzen: {AT_MAP_SOURCE.name}. Lizenz: {AT_MAP_SOURCE.license}.
                </desc>
                {/* Paths */}
                {AT_STATE_PATHS.map((state) => (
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
                {/* Labels */}
                {AT_STATE_PATHS.map((state) => {
                  const isSelected = selected === state.id;
                  const isHovered  = hovered  === state.id;
                  // Vorarlberg is very narrow (far west), offset its label
                  const cx = state.id === "vorarlberg" ? state.cx + 30 : state.cx;
                  const cy = state.id === "vorarlberg" ? state.cy : state.cy;
                  return (
                    <g
                      key={`lbl-${state.id}`}
                      style={{ pointerEvents: "none" }}
                    >
                      {/* White halo for legibility */}
                      <text
                        x={cx} y={cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={state.name.length > 13 ? 7 : state.name.length > 9 ? 8 : 9}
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
                      {/* Actual label */}
                      <text
                        x={cx} y={cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={state.name.length > 13 ? 7 : state.name.length > 9 ? 8 : 9}
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                        fill={isSelected ? "#fff" : isHovered ? "#7f0018" : "#1a1a1a"}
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
                    <span className="w-3 h-3 rounded-sm inline-block bg-[#f5cbd0]" />
                    Bundesland
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />
                  Hover &nbsp;
                  <span className="w-3 h-3 rounded-full inline-block bg-[#c8102e]" />
                  Ausgewählt
                </span>
              </div>
            </div>

            {/* State info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#8b0000] to-[#c8102e] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {displayState ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayState.name}</div>
                    <div className="text-red-200 text-xs">Bundesland in Österreich</div>
                  </div>
                  <Link href={countryPath("at", "/categories")}>
                    <button className="bg-white hover:bg-red-50 text-[#c8102e] font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Gewerke ansehen →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-red-200 text-sm text-center py-1.5">
                  Wählen Sie ein Bundesland, um die Region hervorzuheben.
                </p>
              )}
            </div>

            {/* Country regions */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#8b0000] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                Alle 9 Bundesländer
              </div>
              <table className="w-full">
                <tbody>
                  {AT_STATE_PATHS.map((state) => {
                    return (
                      <tr
                        key={state.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === state.id || selected === state.id ? "bg-red-50" : "hover:bg-red-50/30"
                        }`}
                        onMouseEnter={() => setHovered(state.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => toggleState(state.id)}
                      >
                        <td className="py-2.5 pl-4 font-semibold text-gray-800 text-sm">
                          🇦🇹 {state.name}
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
                <Link href={countryPath("at", "/categories")}>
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
                <Link href={countryPath("at", "/categories")}>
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

            <div className="mt-3 bg-gradient-to-r from-[#8b0000] to-[#c8102e] rounded-2xl p-4 text-white flex items-center gap-4">
              <div className="flex-1">
                <div className="text-sm font-black mb-0.5">Beruf nicht gefunden?</div>
                <div className="text-red-200 text-xs">142 Gewerke und 103 Unterkategorien im veröffentlichten Katalog.</div>
              </div>
              <Link href={countryPath("at", "/categories")}>
                <button className="bg-white hover:bg-red-50 text-[#c8102e] font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg">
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
