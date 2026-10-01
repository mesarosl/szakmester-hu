import { useState } from "react";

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

/* The map is a regional orientation aid only; no unverified local counts. */
function regionFill(
  _name: string,
  hovered: string | null,
  selected: string | null,
): string {
  if (selected === _name) return "#e3a052";
  if (hovered === _name) return "#f2c98c";
  return "#7890a3";
}

/* ── Map wrapper ────────────────────────────────────────────────────── */
interface MapProps {
  viewBox: string;
  regions: { id: string; d: string; labelX: number; labelY: number }[];
  hovered: string | null;
  selected: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  formatRegion: (id: string) => string;
  labels: { chooseRegion: string; selected: string };
}

function RegionMap({ viewBox, regions, hovered, selected, onHover, onSelect, formatRegion, labels }: MapProps) {
  return (
    <svg
      viewBox={viewBox}
      className="w-full h-auto relative z-10"
      style={{ maxHeight: "340px" }}
    >
      {regions.map((r) => {
        const isHovered = hovered === r.id;
        const isSelected = selected === r.id;
        return (
          <path
            key={r.id}
            d={r.d}
            fill={regionFill(r.id, hovered, selected)}
            stroke="#0d1117"
            strokeWidth={isSelected || isHovered ? 2 : 0.8}
            strokeLinejoin="round"
            role="button"
            tabIndex={0}
            aria-label={`${selected === r.id ? labels.selected : labels.chooseRegion}: ${formatRegion(r.id)}`}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(r.id);
              }
            }}
            style={{
              cursor: "pointer",
              transition: "fill 0.15s ease",
              filter: isSelected
                ? "drop-shadow(0 0 8px rgba(245,158,11,0.7))"
                : isHovered
                ? "drop-shadow(0 0 5px rgba(251,191,36,0.5))"
                : "none",
            }}
            onMouseEnter={() => onHover(r.id)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onSelect(r.id)}
          ><title>{formatRegion(r.id)}</title></path>
        );
      })}
      {regions.map((r) => (
        <text
          key={`lbl-${r.id}`}
          x={r.labelX}
          y={r.labelY}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{
            fontSize: "8px",
            fill: selected === r.id || hovered === r.id ? "#0f1f4a" : "#fff",
            fontFamily: "Inter, sans-serif",
            fontWeight: "700",
            pointerEvents: "none",
            textShadow: "0 1px 2px rgba(0,0,0,0.7)",
          }}
        >
          {formatRegion(r.id).length > 14 ? formatRegion(r.id).slice(0, 13) + "…" : formatRegion(r.id)}
        </text>
      ))}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════
   CROATIA (HR) — 21 županije
══════════════════════════════════════════════════════════════════ */
const HR_REGIONS = [
  { id: "Grad Zagreb",                  d: "M 215 145 L 245 140 L 250 165 L 220 170 Z",                                                     labelX: 233, labelY: 155 },
  { id: "Zagrebačka",                   d: "M 170 125 L 215 120 L 220 170 L 250 165 L 245 195 L 200 200 L 165 175 Z",                        labelX: 205, labelY: 160 },
  { id: "Krapinsko-zagorska",           d: "M 175 95 L 215 90 L 215 120 L 175 125 Z",                                                        labelX: 195, labelY: 107 },
  { id: "Varaždinska",                  d: "M 215 85 L 255 82 L 255 100 L 215 105 Z",                                                         labelX: 235, labelY: 93 },
  { id: "Koprivničko-križevačka",       d: "M 255 82 L 310 78 L 315 105 L 255 105 Z",                                                         labelX: 285, labelY: 92 },
  { id: "Međimurska",                   d: "M 215 65 L 255 62 L 255 82 L 215 82 Z",                                                           labelX: 235, labelY: 73 },
  { id: "Bjelovarsko-bilogorska",       d: "M 255 105 L 315 105 L 320 140 L 255 145 Z",                                                       labelX: 288, labelY: 122 },
  { id: "Virovitičko-podravska",        d: "M 315 78 L 370 80 L 370 115 L 315 115 Z",                                                         labelX: 343, labelY: 97 },
  { id: "Požeško-slavonska",            d: "M 315 140 L 370 138 L 375 170 L 315 172 Z",                                                       labelX: 345, labelY: 155 },
  { id: "Brodsko-posavska",             d: "M 315 172 L 390 168 L 390 195 L 315 198 Z",                                                       labelX: 352, labelY: 183 },
  { id: "Osječko-baranjska",            d: "M 370 80 L 445 85 L 450 140 L 375 145 Z",                                                         labelX: 410, labelY: 112 },
  { id: "Vukovarsko-srijemska",         d: "M 390 168 L 450 162 L 455 195 L 390 198 Z",                                                       labelX: 423, labelY: 179 },
  { id: "Sisačko-moslavačka",           d: "M 165 175 L 245 195 L 250 230 L 220 250 L 165 235 Z",                                            labelX: 208, labelY: 215 },
  { id: "Karlovačka",                   d: "M 130 175 L 165 175 L 165 235 L 145 255 L 110 235 L 100 210 Z",                                  labelX: 136, labelY: 213 },
  { id: "Ličko-senjska",               d: "M 100 210 L 145 255 L 150 300 L 120 320 L 85 290 L 75 250 L 80 215 Z",                           labelX: 108, labelY: 270 },
  { id: "Zadarska",                     d: "M 110 290 L 155 275 L 185 295 L 175 330 L 130 335 L 105 320 Z",                                  labelX: 145, labelY: 308 },
  { id: "Šibensko-kninska",            d: "M 155 275 L 200 265 L 215 285 L 185 310 L 175 295 Z",                                             labelX: 185, labelY: 288 },
  { id: "Splitsko-dalmatinska",        d: "M 180 295 L 290 270 L 310 295 L 270 330 L 195 335 Z",                                             labelX: 245, labelY: 305 },
  { id: "Dubrovačko-neretvanska",      d: "M 290 295 L 350 290 L 360 318 L 295 322 Z",                                                       labelX: 325, labelY: 306 },
  { id: "Primorsko-goranska",          d: "M 70 215 L 100 210 L 80 265 L 50 260 L 40 235 Z",                                                 labelX: 68, labelY: 240 },
  { id: "Istarska",                    d: "M 30 225 L 70 215 L 50 260 L 20 265 Z",                                                           labelX: 43, labelY: 242 },
];

/* ══════════════════════════════════════════════════════════════════
   SERBIA (RS) — 5 grouped regions
══════════════════════════════════════════════════════════════════ */
const RS_REGIONS = [
  { id: "Vojvodina",                        d: "M 80 30 L 310 30 L 320 130 L 75 135 Z",                             labelX: 198, labelY: 82 },
  { id: "Beograd",                          d: "M 160 135 L 220 130 L 225 175 L 160 178 Z",                         labelX: 193, labelY: 155 },
  { id: "Šumadija i Zapadna Srbija",       d: "M 75 135 L 160 178 L 165 260 L 80 265 L 60 200 Z",                  labelX: 108, labelY: 202 },
  { id: "Južna i Istočna Srbija",         d: "M 220 130 L 350 135 L 345 270 L 165 260 L 160 178 L 225 175 Z",      labelX: 268, labelY: 205 },
  { id: "Kosovo",                           d: "M 175 265 L 295 262 L 300 330 L 175 335 Z",                         labelX: 237, labelY: 298 },
];

/* ══════════════════════════════════════════════════════════════════
   SLOVENIA (SI) — 12 statistical regions
══════════════════════════════════════════════════════════════════ */
const SI_REGIONS = [
  { id: "Pomurska",                d: "M 370 20 L 460 18 L 465 60 L 370 65 Z",                   labelX: 418, labelY: 40 },
  { id: "Podravska",               d: "M 285 30 L 370 25 L 370 70 L 280 72 Z",                   labelX: 328, labelY: 48 },
  { id: "Koroška",                 d: "M 205 45 L 285 40 L 285 75 L 205 80 Z",                   labelX: 245, labelY: 60 },
  { id: "Savinjska",               d: "M 205 80 L 320 75 L 325 120 L 205 125 Z",                 labelX: 265, labelY: 100 },
  { id: "Zasavska",                d: "M 185 100 L 205 95 L 210 125 L 185 128 Z",                labelX: 197, labelY: 112 },
  { id: "Posavska",                d: "M 285 118 L 370 115 L 375 145 L 285 148 Z",               labelX: 330, labelY: 131 },
  { id: "Jugovzhodna Slovenija",   d: "M 205 125 L 360 120 L 365 200 L 205 205 Z",               labelX: 285, labelY: 163 },
  { id: "Primorsko-notranjska",    d: "M 100 140 L 205 135 L 210 200 L 100 205 Z",               labelX: 155, labelY: 170 },
  { id: "Osrednjeslovenska",       d: "M 155 90 L 205 85 L 208 135 L 155 138 Z",                 labelX: 182, labelY: 112 },
  { id: "Gorenjska",               d: "M 100 55 L 205 50 L 208 90 L 100 92 Z",                   labelX: 155, labelY: 71 },
  { id: "Goriška",                 d: "M 30 85 L 100 80 L 100 165 L 30 168 Z",                   labelX: 65, labelY: 124 },
  { id: "Obalno-kraška",           d: "M 30 168 L 100 165 L 95 215 L 30 215 Z",                  labelX: 63, labelY: 190 },
];

/* ══════════════════════════════════════════════════════════════════
   BOSNIA (BA) — cantons/entities
══════════════════════════════════════════════════════════════════ */
const BA_REGIONS = [
  { id: "Una-sanska",             d: "M 30 80 L 130 75 L 135 155 L 30 160 Z",                    labelX: 83, labelY: 117 },
  { id: "Posavska kanton",        d: "M 190 40 L 290 38 L 292 75 L 190 78 Z",                    labelX: 241, labelY: 57 },
  { id: "Tuzlanski",              d: "M 240 75 L 340 72 L 345 130 L 240 133 Z",                  labelX: 293, labelY: 101 },
  { id: "Zeničko-dobojski",       d: "M 150 115 L 245 112 L 248 175 L 148 178 Z",                labelX: 198, labelY: 145 },
  { id: "Bosansko-podrinjski",    d: "M 310 128 L 370 125 L 372 175 L 310 178 Z",                labelX: 341, labelY: 151 },
  { id: "Srednjobosanski",        d: "M 100 155 L 200 150 L 205 215 L 98 218 Z",                 labelX: 152, labelY: 184 },
  { id: "Herceg-bosanski",        d: "M 60 215 L 195 210 L 200 280 L 62 282 Z",                  labelX: 130, labelY: 247 },
  { id: "Sarajevski",             d: "M 240 175 L 320 172 L 322 218 L 240 220 Z",                labelX: 281, labelY: 196 },
  { id: "Republika Srpska",       d: "M 130 50 L 460 45 L 465 230 L 200 235 L 195 280 L 135 285 L 130 155 Z", labelX: 320, labelY: 140 },
  { id: "Brčko",                  d: "M 290 55 L 340 53 L 342 82 L 290 84 Z",                   labelX: 316, labelY: 68 },
];

/* ══════════════════════════════════════════════════════════════════
   MONTENEGRO (ME) — 4 regions
══════════════════════════════════════════════════════════════════ */
const ME_REGIONS = [
  { id: "Sjeverni",    d: "M 60 20 L 280 18 L 285 120 L 58 125 Z",          labelX: 172, labelY: 71 },
  { id: "Centralni",  d: "M 60 125 L 250 120 L 255 190 L 58 193 Z",         labelX: 157, labelY: 157 },
  { id: "Primorski",  d: "M 20 185 L 140 190 L 138 245 L 18 248 Z",         labelX: 79,  labelY: 217 },
  { id: "Južni",      d: "M 140 190 L 255 188 L 258 250 L 142 252 Z",       labelX: 199, labelY: 220 },
];

/* ══════════════════════════════════════════════════════════════════
   NORTH MACEDONIA (MK) — 8 planning regions
══════════════════════════════════════════════════════════════════ */
const MK_REGIONS = [
  { id: "Vardar",           d: "M 175 120 L 305 118 L 308 195 L 173 198 Z",        labelX: 240, labelY: 157 },
  { id: "Istočen",          d: "M 305 70 L 430 68 L 432 195 L 305 198 Z",          labelX: 368, labelY: 132 },
  { id: "Jugozapaden",      d: "M 30 155 L 175 152 L 178 285 L 28 288 Z",          labelX: 103, labelY: 220 },
  { id: "Jugoistočen",      d: "M 175 195 L 310 192 L 312 285 L 173 288 Z",        labelX: 243, labelY: 240 },
  { id: "Pelagonija",       d: "M 80 250 L 230 248 L 232 330 L 78 333 Z",          labelX: 155, labelY: 290 },
  { id: "Polog",             d: "M 30 60 L 175 58 L 178 155 L 28 158 Z",           labelX: 103, labelY: 108 },
  { id: "Severoistochen",    d: "M 175 40 L 305 38 L 308 120 L 173 122 Z",         labelX: 240, labelY: 80 },
  { id: "Skopje",            d: "M 175 120 L 240 118 L 242 160 L 173 162 Z",       labelX: 208, labelY: 140 },
];

/**
 * The same fixed regional set used by each country's illustrated homepage map.
 * Keep public search filters tied to these local market regions, not to the
 * places mentioned in whatever happens to be present in the listings feed.
 */
export const COUNTRY_MAP_REGION_IDS = {
  si: SI_REGIONS.map(({ id }) => id),
  hr: HR_REGIONS.map(({ id }) => id),
  rs: RS_REGIONS.map(({ id }) => id),
  ba: BA_REGIONS.map(({ id }) => id),
  me: ME_REGIONS.map(({ id }) => id),
  mk: MK_REGIONS.map(({ id }) => id),
} as const;

/* ── Default fallback: button grid ──────────────────────────────── */
function RegionButtonGrid({
  countryCode,
  onRegionSelect,
  selectedRegion,
  formatRegion,
  labels,
}: CountryRegionMapProps) {
  const placeholders = ["Regija 1", "Regija 2", "Regija 3", "Regija 4", "Regija 5", "Regija 6"];
  const unavailable = labels?.mapUnavailable?.(countryCode) ?? `Karta za ${countryCode.toUpperCase()} nije još dostupna — odaberite regiju:`;
  return (
    <div className="p-4">
      <p className="text-white/60 text-sm mb-3 text-center">
        {unavailable}
      </p>
      <div className="grid grid-cols-3 gap-2">
            {placeholders.map((raw) => {
              const r = formatRegion?.(raw) ?? raw;
              return (
          <button
            key={r}
                onClick={() => onRegionSelect(raw)}
            className={`px-3 py-2 rounded-lg text-sm font-bold border transition-all ${
              selectedRegion === r
                ? "bg-[#f59e0b] border-[#f59e0b] text-white"
                : "bg-white/10 border-white/20 text-white hover:bg-white/20"
            }`}
          >
            {r}
          </button>
              );
            })}
      </div>
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────── */
export function CountryRegionMap({
  countryCode,
  onRegionSelect,
  selectedRegion,
  formatRegion,
  labels,
}: CountryRegionMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  let regions: { id: string; d: string; labelX: number; labelY: number }[] | null = null;
  let viewBox = "0 0 500 350";

  switch (countryCode) {
    case "hr":
      regions = HR_REGIONS;
      viewBox = "0 0 500 350";
      break;
    case "rs":
      regions = RS_REGIONS;
      viewBox = "0 0 500 350";
      break;
    case "si":
      regions = SI_REGIONS;
      viewBox = "0 0 500 300";
      break;
    case "ba":
      regions = BA_REGIONS;
      viewBox = "0 0 500 350";
      break;
    case "me":
      regions = ME_REGIONS;
      viewBox = "0 0 400 300";
      break;
    case "mk":
      regions = MK_REGIONS;
      viewBox = "0 0 500 350";
      break;
  }

  /* Tooltip state */
  const tooltipRegion = hovered ?? selectedRegion;
  const localizeRegion = formatRegion ?? ((region:string) => region);
  const text = {
    legend: labels?.legend ?? "Regija",
    hover: labels?.hover ?? "Pokazivač miša",
    selected: labels?.selected ?? "Odabrano",
    chooseRegion: labels?.chooseRegion ?? "Odaberite regiju",
    mapUnavailable: labels?.mapUnavailable,
  };

  if (!regions) {
    return (
      <RegionButtonGrid
        countryCode={countryCode}
        onRegionSelect={onRegionSelect}
        selectedRegion={selectedRegion}
        formatRegion={formatRegion}
        labels={labels}
      />
    );
  }

  return (
    <div className="relative">
      <RegionMap
        viewBox={viewBox}
        regions={regions}
        hovered={hovered}
        selected={selectedRegion}
        onHover={setHovered}
        onSelect={onRegionSelect}
        formatRegion={localizeRegion}
        labels={{ chooseRegion: text.chooseRegion, selected: text.selected }}
      />

      {/* Hover tooltip */}
      {tooltipRegion && (
        <div className="mt-1 px-2 py-1 bg-white/10 rounded-lg text-center">
          <span className="text-white text-xs font-bold" role="status" aria-live="polite">{localizeRegion(tooltipRegion)}</span>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#7890a3" }} />
            {text.legend}
          </span>
        </div>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />
          {text.hover}&nbsp;
          <span className="w-3 h-3 rounded-full inline-block bg-[#f59e0b]" />
          {text.selected}
        </span>
      </div>
    </div>
  );
}
