import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { COUNTY_PATHS } from "./hungaryData";

/* ─── Trade definitions ──────────────────────────────────────────── */
const HAZ_TRADES = [
  { id: "villany",   label: "Villanyszerelő",    emoji: "⚡", color: "#f97316" },
  { id: "viz",       label: "Vízszerelő",         emoji: "🚿", color: "#0ea5e9" },
  { id: "festo",     label: "Festő",              emoji: "🖌️", color: "#8b5cf6" },
  { id: "komuves",   label: "Kőműves",            emoji: "🧱", color: "#92400e" },
  { id: "acs",       label: "Ács",                emoji: "🪚", color: "#b45309" },
  { id: "burkolo",   label: "Burkoló",            emoji: "🏠", color: "#dc6b19" },
  { id: "asztalos",  label: "Asztalos",           emoji: "🪵", color: "#78350f" },
  { id: "gaz",       label: "Gáz-fűtés",         emoji: "🔥", color: "#dc2626" },
  { id: "gipsz",     label: "Gipszkartonozó",     emoji: "📐", color: "#475569" },
  { id: "teto",      label: "Tetőfedő",           emoji: "⛺", color: "#4f46e5" },
  { id: "epitesz",   label: "Építész",            emoji: "📏", color: "#0f766e" },
  { id: "takari",    label: "Takarítás",          emoji: "🧹", color: "#059669" },
];

const AUTO_TRADES = [
  { id: "autoszer",  label: "Autószerelő",        emoji: "🔧", color: "#1e3a8a" },
  { id: "fenyezo",   label: "Autófényező",         emoji: "🎨", color: "#c2410c" },
  { id: "karossz",   label: "Karosszériás",        emoji: "🚗", color: "#374151" },
  { id: "gumi",      label: "Gumiszerelő",         emoji: "🛞", color: "#1f2937" },
  { id: "autovillany",label: "Autóvillamossági",   emoji: "🔌", color: "#7c3aed" },
  { id: "diagno",    label: "Diagnosztika",        emoji: "🔍", color: "#0369a1" },
];

const EGYEB_TRADES = [
  { id: "kertesz",   label: "Kertész",            emoji: "🌿", color: "#16a34a" },
  { id: "it",        label: "IT Szakember",        emoji: "💻", color: "#0891b2" },
  { id: "masszor",   label: "Masszőr",             emoji: "💆", color: "#db2777" },
  { id: "edzo",      label: "Edző / Tanár",        emoji: "🏋️", color: "#ea580c" },
  { id: "fotos",     label: "Fotós",               emoji: "📷", color: "#7c3aed" },
  { id: "varronő",   label: "Varrónő",             emoji: "🧵", color: "#be185d" },
];

/* ─── Sub-components ─────────────────────────────────────────────── */

function TradeIcon({ label, emoji, color }: { label: string; emoji: string; color: string }) {
  return (
    <Link href={`/szakmesterek?search=${encodeURIComponent(label)}`}>
      <div className="flex flex-col items-center gap-1.5 group cursor-pointer">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200 border-2"
          style={{
            background: `${color}18`,
            borderColor: `${color}40`,
          }}
        >
          <span>{emoji}</span>
        </div>
        <span className="text-[10px] font-semibold text-gray-600 text-center leading-tight max-w-[64px] group-hover:text-gray-900 transition-colors">
          {label}
        </span>
      </div>
    </Link>
  );
}

function CategoryGroup({
  title,
  icon: Icon,
  color,
  gradient,
  trades,
}: {
  title: string;
  icon: ElementType;
  color: string;
  gradient: string;
  trades: { id: string; label: string; emoji: string; color: string }[];
}) {
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3"
        style={{ background: gradient }}
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.20)" }}
        >
          <Icon className="w-5 h-5 text-white" strokeWidth={1.8} />
        </div>
        <div className="text-white">
          <div className="font-black text-base leading-tight">{title}</div>
          <div className="text-white/70 text-[11px]">{trades.length} szakma elérhető</div>
        </div>
        <Link href={`/szakmesterek`} className="ml-auto">
          <span
            className="text-[11px] font-bold px-3 py-1 rounded-full cursor-pointer transition-all"
            style={{ background: "rgba(255,255,255,0.22)", color: "white" }}
          >
            Mind →
          </span>
        </Link>
      </div>
      {/* Icon grid */}
      <div className="bg-white px-4 py-4">
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {trades.map((t) => (
            <TradeIcon key={t.id} label={t.label} emoji={t.emoji} color={t.color} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */

export function HungaryMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const hoveredCounty  = COUNTY_PATHS.find((c) => c.id === hovered);
  const selectedCounty = COUNTY_PATHS.find((c) => c.id === selected);
  const displayCounty  = selectedCounty || hoveredCounty;

  const sorted   = [...COUNTY_PATHS].sort((a, b) => b.masters - a.masters);
  const maxMasters = sorted[0]?.masters ?? 1;

  /* Heatmap fill: more masters = deeper navy */
  function countyFill(county: (typeof COUNTY_PATHS)[0]) {
    if (selected === county.id) return "#f59e0b";
    if (hovered  === county.id) return "#fde68a";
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
            Keressen szakembert a közelében!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Kattintson egy megyére — azonnal látja a helyi mestereket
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
              <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-500">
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
              </div>
            </div>

            {/* County info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {displayCounty ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayCounty.name}</div>
                    <div className="text-blue-200 text-xs">megye</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-[#fbbf24]">{displayCounty.masters}</div>
                    <div className="text-blue-200 text-xs">szakmester</div>
                  </div>
                  <Link href={`/szakmesterek?county=${displayCounty.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Megnézem →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                  🗺️ Kattintson egy megyére a helyi szakemberek megtekintéséhez!
                </p>
              )}
            </div>

            {/* Top 5 counties ranking */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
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
            </div>
          </div>

          {/* RIGHT: Category + Trade icons */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-black text-[#0f1f4a]">Keresés szakma szerint</h3>

            <CategoryGroup
              title="Ház & Lakás"
              icon={Building2}
              color="#1e3a8a"
              gradient="linear-gradient(135deg,#1e3a8a,#1e40af)"
              trades={HAZ_TRADES}
            />

            <CategoryGroup
              title="Autó & Jármű"
              icon={Car}
              color="#c2410c"
              gradient="linear-gradient(135deg,#c2410c,#f97316)"
              trades={AUTO_TRADES}
            />

            <CategoryGroup
              title="Egyéb Szolgáltatás"
              icon={Briefcase}
              color="#065f46"
              gradient="linear-gradient(135deg,#065f46,#059669)"
              trades={EGYEB_TRADES}
            />

            {/* Quick search */}
            <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-5 text-white">
              <div className="text-sm font-black uppercase tracking-widest text-blue-300 mb-1">Gyors keresés</div>
              <div className="text-lg font-black mb-3">Nem találja a szakmát?</div>
              <Link href="/szakmesterek">
                <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black py-3 rounded-xl transition-colors shadow-lg shadow-orange-900/30">
                  🔍 Összes szakember böngészése →
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
