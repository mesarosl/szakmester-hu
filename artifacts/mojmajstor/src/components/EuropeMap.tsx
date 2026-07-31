import { useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { PLATFORM_COUNTRIES, PlatformCountry } from "@/lib/europe-countries";

// Free topojson from jsdelivr – loaded by the browser at runtime
const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Numeric ISO-3166 → alpha-2 mapping for European countries
const NUM_TO_A2: Record<number, string> = {
  8:   "al", 20:  "ad", 40:  "at", 56:  "be", 70:  "ba",
  100: "bg", 112: "by", 191: "hr", 196: "cy", 203: "cz",
  208: "dk", 233: "ee", 246: "fi", 250: "fr", 276: "de",
  300: "gr", 348: "hu", 372: "ie", 380: "it", 428: "lv",
  440: "lt", 442: "lu", 498: "md", 499: "me", 807: "mk",
  470: "mt", 528: "nl", 578: "no", 616: "pl", 620: "pt",
  642: "ro", 688: "rs", 703: "sk", 705: "si", 724: "es",
  752: "se", 756: "ch", 804: "ua", 826: "gb", 8:   "al",
  792: "tr", // Turkey (partial)
};

// Only show these countries on the map (skip Americas, Africa, Asia, etc.)
const EU_CODES = new Set(Object.keys(NUM_TO_A2).map(Number));

// Platform lookup: alpha-2 code → PlatformCountry
const platformMap = new Map(PLATFORM_COUNTRIES.map((c) => [c.code, c]));

interface Props {
  onCountryClick: (country: PlatformCountry) => void;
}

interface Tooltip {
  visible: boolean;
  x: number;
  y: number;
  country: PlatformCountry | null;
  name: string;
}

export function EuropeMap({ onCountryClick }: Props) {
  const [tooltip, setTooltip] = useState<Tooltip>({
    visible: false, x: 0, y: 0, country: null, name: "",
  });

  function getFill(code: string) {
    const p = platformMap.get(code);
    if (!p) return "#1e2a3a";           // inactive grey-blue
    if (p.isActive) return "#f97316";   // active orange
    if (p.comingSoon) return "rgba(249,115,22,0.38)"; // coming-soon translucent
    return "#1e2a3a";
  }

  function getStroke(code: string) {
    const p = platformMap.get(code);
    if (p?.isActive) return "#ea6c0a";
    if (p?.comingSoon) return "#f9731680";
    return "#0d1117";
  }

  function handleMove(
    evt: React.MouseEvent<SVGPathElement>,
    numCode: number,
    geoName: string,
  ) {
    const a2 = NUM_TO_A2[numCode];
    const country = a2 ? platformMap.get(a2) ?? null : null;
    const rect = (evt.currentTarget.closest("svg") as SVGSVGElement)
      ?.getBoundingClientRect();
    const x = evt.clientX - (rect?.left ?? 0);
    const y = evt.clientY - (rect?.top ?? 0);
    setTooltip({ visible: true, x, y, country, name: country?.nameLocal ?? geoName });
  }

  function handleLeave() {
    setTooltip((t) => ({ ...t, visible: false }));
  }

  function handleClick(numCode: number) {
    const a2 = NUM_TO_A2[numCode];
    if (!a2) return;
    const p = platformMap.get(a2);
    if (p) onCountryClick(p);
  }

  return (
    <div className="relative w-full select-none">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ center: [17, 51], scale: 780 }}
        width={620}
        height={520}
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies
              .filter((geo) => EU_CODES.has(Number(geo.id)))
              .map((geo) => {
                const numCode = Number(geo.id);
                const a2 = NUM_TO_A2[numCode] ?? "";
                const isPlatform = platformMap.has(a2);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getFill(a2)}
                    stroke={getStroke(a2)}
                    strokeWidth={0.6}
                    style={{
                      default: { outline: "none" },
                      hover: {
                        fill: isPlatform ? "#fde68a" : "#253545",
                        outline: "none",
                        cursor: isPlatform ? "pointer" : "default",
                      },
                      pressed: { outline: "none" },
                    }}
                    onMouseMove={(evt) => handleMove(evt, numCode, geo.properties?.name ?? "")}
                    onMouseLeave={handleLeave}
                    onClick={() => handleClick(numCode)}
                  />
                );
              })
          }
        </Geographies>
      </ComposableMap>

      {/* Floating tooltip */}
      {tooltip.visible && (
        <div
          className="pointer-events-none absolute z-50 rounded-xl border border-white/10 bg-[#0f1f4a]/95 px-3 py-2 text-white shadow-xl backdrop-blur-sm"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10, minWidth: 140 }}
        >
          {tooltip.country ? (
            <>
              <div className="text-base font-black leading-tight">
                {tooltip.country.flag} {tooltip.country.nameLocal}
              </div>
              <div className="text-[11px] text-blue-300">
                {tooltip.country.nameHr}
              </div>
              <div className="mt-1 text-[11px] font-mono text-orange-300">
                {tooltip.country.platform}
              </div>
              <div className="mt-1.5">
                {tooltip.country.isActive ? (
                  <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-400">
                    ● Aktivna
                  </span>
                ) : tooltip.country.comingSoon ? (
                  <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">
                    ◌ Uskoro
                  </span>
                ) : null}
              </div>
            </>
          ) : (
            <div className="text-[13px] text-gray-400">{tooltip.name}</div>
          )}
        </div>
      )}
    </div>
  );
}
