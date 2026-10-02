import { useState } from "react";
import geographicData from "./geodata.json";

interface CountryRegionMapProps {
  countryCode: string;
  onRegionSelect: (region: string) => void;
  selectedRegion: string | null;
  formatRegion?: (region: string) => string;
  labels?: Partial<{
    legend: string;
    hover: string;
    selected: string;
    chooseRegion: string;
    mapUnavailable: (countryCode: string) => string;
  }>;
}

type MapUnit = { id: string; d: string; sourceId?: string | number; sourceUrl?: string };
type MapRegion = { id: string; labelX: number; labelY: number; units: MapUnit[] };
type MapDataset = {
  source: {
    name: string;
    url: string;
    license: string;
    licenseUrl: string;
    sourceDetails?: string;
    snapshot?: string;
  };
  sourceUnitCounts: number;
  bbox: number[];
  viewBox: string;
  regions: MapRegion[];
};

const MAP_DATA = geographicData as Record<string, MapDataset>;

/* Stable public region/filter IDs; source boundary units are documented below. */
export const COUNTRY_MAP_REGION_IDS = {
  si: MAP_DATA.si.regions.map(({ id }) => id),
  hr: MAP_DATA.hr.regions.map(({ id }) => id),
  rs: MAP_DATA.rs.regions.map(({ id }) => id),
  ba: MAP_DATA.ba.regions.map(({ id }) => id),
  me: MAP_DATA.me.regions.map(({ id }) => id),
  mk: MAP_DATA.mk.regions.map(({ id }) => id),
} as const;

type HoveredUnit = { regionId: string; unitId: string; label: string } | null;

function regionFill(isHovered: boolean, isSelected: boolean) {
  if (isSelected) return "#e3a052";
  if (isHovered) return "#f2c98c";
  return "#7890a3";
}

interface MapProps {
  viewBox: string;
  regions: MapRegion[];
  hovered: HoveredUnit;
  selected: string | null;
  onHover: (unit: HoveredUnit) => void;
  onSelect: (id: string) => void;
  formatRegion: (id: string) => string;
  labels: { chooseRegion: string; selected: string; mapName: string };
}

function RegionMap({
  viewBox,
  regions,
  hovered,
  selected,
  onHover,
  onSelect,
  formatRegion,
  labels,
}: MapProps) {
  return (
    <svg
      viewBox={viewBox}
      className="relative z-10 h-auto w-full"
      style={{ maxHeight: "340px" }}
      role="group"
      aria-label={labels.mapName}
    >
      {regions.map((region) => {
        const isSelected = selected === region.id;
        const label = formatRegion(region.id);
        return (
          <g key={region.id}>
            {region.units.map((unit) => {
              const unitLabel = formatRegion(unit.id);
              const isHovered = hovered?.regionId === region.id && hovered.unitId === unit.id;
              const unitIsSelected = isSelected;
              return (
                <path
                  key={unit.id}
                  d={unit.d}
                  fill={regionFill(isHovered, unitIsSelected)}
                  fillRule="evenodd"
                  stroke="#0d1117"
                  strokeWidth={unitIsSelected || isHovered ? 2 : 0.8}
                  strokeLinejoin="round"
                  role="button"
                  tabIndex={0}
                  aria-pressed={unitIsSelected}
                  aria-label={`${unitIsSelected ? labels.selected : labels.chooseRegion}: ${unitLabel}`}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(region.id);
                    } else if (event.key === "Escape") {
                      onHover(null);
                    }
                  }}
                  style={{
                    cursor: "pointer",
                    transition: "fill 0.15s ease",
                    filter: unitIsSelected
                      ? "drop-shadow(0 0 8px rgba(245,158,11,0.7))"
                      : isHovered
                        ? "drop-shadow(0 0 5px rgba(251,191,36,0.5))"
                        : "none",
                  }}
                  onMouseEnter={() => onHover({ regionId: region.id, unitId: unit.id, label: unitLabel })}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover({ regionId: region.id, unitId: unit.id, label: unitLabel })}
                  onBlur={() => onHover(null)}
                  onClick={() => onSelect(region.id)}
                >
                  <title>{unitLabel}</title>
                </path>
              );
            })}
            <text
              x={region.labelX}
              y={region.labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              style={{
                fontSize: label.length > 15 ? "7px" : label.length > 10 ? "8px" : "9px",
                fill: isSelected || hovered?.regionId === region.id ? "#0f1f4a" : "#fff",
                fontFamily: "Inter, sans-serif",
                fontWeight: "700",
                pointerEvents: "none",
                textShadow: "0 1px 2px rgba(0,0,0,0.8)",
              }}
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function CountryRegionMap({
  countryCode,
  onRegionSelect,
  selectedRegion,
  formatRegion,
  labels,
}: CountryRegionMapProps) {
  const [hovered, setHovered] = useState<HoveredUnit>(null);
  const dataset = MAP_DATA[countryCode];
  const localizeRegion = formatRegion ?? ((region: string) => region);
  const text = {
    legend: labels?.legend ?? "Regija",
    hover: labels?.hover ?? "Pokazivač miša",
    selected: labels?.selected ?? "Odabrano",
    chooseRegion: labels?.chooseRegion ?? "Odaberite regiju",
    mapName: labels?.legend ?? `Regionalna karta ${countryCode.toUpperCase()}`,
  };
  const tooltipRegion = hovered?.label ?? (selectedRegion ? localizeRegion(selectedRegion) : null);

  if (!dataset) {
    const unavailable =
      labels?.mapUnavailable?.(countryCode) ??
      `Karta za ${countryCode.toUpperCase()} nije još dostupna.`;
    return (
      <p className="p-4 text-center text-sm text-white/60" role="status">
        {unavailable}
      </p>
    );
  }

  return (
    <div className="relative">
      <RegionMap
        viewBox={dataset.viewBox}
        regions={dataset.regions}
        hovered={hovered}
        selected={selectedRegion}
        onHover={setHovered}
        onSelect={onRegionSelect}
        formatRegion={localizeRegion}
        labels={{ chooseRegion: text.chooseRegion, selected: text.selected, mapName: text.mapName }}
      />
      {tooltipRegion && (
        <div className="mt-1 rounded-lg bg-white/10 px-2 py-1 text-center">
          <span className="text-xs font-bold text-white" role="status" aria-live="polite">
            {tooltipRegion}
          </span>
        </div>
      )}
      <div className="mt-2 flex items-center justify-between px-1 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "#7890a3" }} />
          {text.legend}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-[#fde68a]" />
          {text.hover}&nbsp;
          <span className="inline-block h-3 w-3 rounded-full bg-[#f59e0b]" />
          {text.selected}
        </span>
      </div>
    </div>
  );
}