import { useState } from "react";
import { Link } from "wouter";
import { County, COUNTY_PATHS } from "./hungaryData";

const CATEGORIES = [
  {
    id: "haz",
    label: "Ház & Lakás",
    description: "Belsőépítészet, felújítás, karbantartás",
    trades: ["Villanyszerelő", "Vízszerelő", "Festő", "Kőműves", "Ács", "Burkoló", "Asztalos", "Gáz-fűtésszerelő"],
    emoji: "🏠",
    outerColor: "#1e3a8a",
    ringColor: "rgba(30,58,138,0.3)",
    link: "/szakmesterek?category=haz",
    gradient: "from-[#1e3a8a] to-[#1e40af]",
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    description: "Szerviz, karosszéria, fényezés, gumi",
    trades: ["Autószerelő", "Karosszériás", "Autóvillamossági", "Gumiszerelő", "Autófényező", "Diagnosztika"],
    emoji: "🚗",
    outerColor: "#c2410c",
    ringColor: "rgba(249,115,22,0.3)",
    link: "/szakmesterek?category=auto",
    gradient: "from-[#c2410c] to-[#f97316]",
  },
  {
    id: "egyeb",
    label: "Egyéb Szolgáltatás",
    description: "IT, kertész, takarítás, kozmetika, sport",
    trades: ["IT Szakember", "Kertész", "Takarító", "Masszőr", "Varrónő", "Tanár/Edző", "Fotós"],
    emoji: "⚙️",
    outerColor: "#065f46",
    ringColor: "rgba(5,150,105,0.3)",
    link: "/szakmesterek?category=egyeb",
    gradient: "from-[#065f46] to-[#059669]",
  },
];

export function HungaryMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const hoveredCounty = COUNTY_PATHS.find((c) => c.id === hovered);
  const selectedCounty = COUNTY_PATHS.find((c) => c.id === selected);
  const displayCounty = selectedCounty || hoveredCounty;

  const sorted = [...COUNTY_PATHS].sort((a, b) => b.masters - a.masters);

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Interaktív térkép
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Keressen szakembert a közelében!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            Vigye az egeret egy megyére, vagy kattintson rá a szakemberek megtekintéséhez!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* LEFT: Hungary Map */}
          <div>
            <div className="bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe] rounded-2xl p-3 shadow-inner relative">
              <svg viewBox="0 0 900 500" className="w-full drop-shadow-sm" style={{ maxHeight: "340px" }}>
                <rect width="900" height="500" fill="transparent" />
                {COUNTY_PATHS.map((county) => {
                  const isHovered = hovered === county.id;
                  const isSelected = selected === county.id;
                  return (
                    <path
                      key={county.id}
                      d={county.d}
                      fill={isSelected ? "#f59e0b" : isHovered ? "#fde68a" : "#60a5fa"}
                      stroke="#fff"
                      strokeWidth={isSelected || isHovered ? 2 : 1}
                      strokeLinejoin="round"
                      style={{
                        cursor: "pointer",
                        transition: "fill 0.12s ease",
                        filter: isSelected
                          ? "drop-shadow(0 0 6px rgba(245,158,11,0.6))"
                          : isHovered
                          ? "drop-shadow(0 0 4px rgba(251,191,36,0.5))"
                          : "none",
                      }}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                    />
                  );
                })}
                {/* Budapest highlight dot — real coords ~19.04°E 47.50°N → x≈394, y≈196 */}
                <circle cx="394" cy="196" r="5" fill="#f97316" stroke="white" strokeWidth="2" style={{ pointerEvents: "none" }} />
              </svg>
              <div className="flex items-center gap-4 mt-2 px-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#60a5fa] inline-block" /> Megye</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#fde68a] inline-block" /> Kurzor</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> Kijelölve</span>
              </div>
            </div>

            {/* County info */}
            <div className="mt-3 min-h-[64px] bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white transition-all duration-300">
              {displayCounty ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayCounty.name}</div>
                    <div className="text-blue-200 text-sm">megye</div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-[#fbbf24]">{displayCounty.masters}</div>
                    <div className="text-blue-200 text-xs">szakmester</div>
                  </div>
                  <Link href={`/szakmesterek?county=${displayCounty.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap">
                      Megnézem →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                  Vigye az egeret egy megyére, vagy kattintson rá a szakemberek megtekintéséhez!
                </p>
              )}
            </div>

            {/* Top counties table */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#1e3a8a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest">
                🏆 Szakmester Ranglista — Top 5 megye
              </div>
              <table className="w-full">
                <tbody>
                  {sorted.slice(0, 5).map((county, i) => (
                    <tr
                      key={county.id}
                      className={`border-b last:border-0 cursor-pointer transition-colors ${
                        hovered === county.id || selected === county.id ? "bg-amber-50" : "hover:bg-blue-50"
                      }`}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                    >
                      <td className="px-4 py-3 w-8">
                        <span className={`font-black text-base ${i === 0 ? "text-[#f97316]" : i === 1 ? "text-gray-400" : i === 2 ? "text-amber-600" : "text-gray-300"}`}>
                          {i + 1}.
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-gray-800 text-sm">{county.name}</td>
                      <td className="px-4 py-3 text-right font-black text-[#1e3a8a] text-sm">{county.masters} mester</td>
                      <td className="px-4 py-3 w-24">
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div
                            className="bg-[#1e3a8a] h-1.5 rounded-full"
                            style={{ width: `${(county.masters / sorted[0].masters) * 100}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT: Category icons */}
          <div>
            <h3 className="text-xl font-black text-[#0f1f4a] mb-5">Keresés kategória szerint</h3>
            <div className="flex flex-col gap-4">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-200 ${
                      active ? "border-[#f97316] shadow-xl shadow-orange-100" : "border-gray-100 hover:border-blue-200 hover:shadow-md"
                    }`}
                    onClick={() => setActiveCategory(active ? null : cat.id)}
                  >
                    <div className={`bg-gradient-to-r ${cat.gradient} p-5 flex items-center gap-5`}>
                      <div className="relative flex-shrink-0">
                        <div
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)" }}
                        >
                          <div
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{ background: "rgba(255,255,255,0.20)", border: "2px solid rgba(255,255,255,0.4)" }}
                          >
                            <div className="w-12 h-12 rounded-full bg-white/30 flex items-center justify-center text-3xl">
                              {cat.emoji}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-white flex-1">
                        <div className="text-xl font-black">{cat.label}</div>
                        <div className="text-white/80 text-sm mt-0.5">{cat.description}</div>
                        <div className="text-white/60 text-xs mt-1">{cat.trades.length} szakma elérhető</div>
                      </div>
                      <div className={`text-white/70 text-xl transition-transform duration-200 ${active ? "rotate-180" : ""}`}>▾</div>
                    </div>

                    {active && (
                      <div className="bg-white p-5">
                        <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">
                          Szakmák ebben a kategóriában:
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {cat.trades.map((trade) => (
                            <Link key={trade} href={`/szakmesterek?search=${encodeURIComponent(trade)}`}>
                              <span className="bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] text-sm font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors border border-blue-100">
                                {trade}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link href={cat.link}>
                          <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black py-2.5 rounded-xl transition-colors text-sm">
                            Összes {cat.label} szakember →
                          </button>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick search box */}
            <div className="mt-6 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-5 text-white">
              <div className="text-sm font-black uppercase tracking-widest text-blue-300 mb-1">Gyors keresés</div>
              <div className="text-lg font-black mb-3">Nem találja a szakmát?</div>
              <Link href="/szakmesterek">
                <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black py-3 rounded-xl transition-colors">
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
