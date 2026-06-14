import { useState } from "react";
import { Link } from "wouter";

interface County {
  id: string;
  name: string;
  masters: number;
  d: string;
}

const COUNTIES: County[] = [
  { id: "gyor-moson-sopron", name: "Győr-Moson-Sopron", masters: 145, d: "M 45,100 L 242,65 L 278,90 L 265,202 L 155,218 L 45,185 Z" },
  { id: "komaron-esztergom", name: "Komárom-Esztergom", masters: 89, d: "M 278,90 L 395,68 L 408,115 L 395,202 L 265,202 Z" },
  { id: "nograd", name: "Nógrád", masters: 52, d: "M 408,98 L 498,68 L 535,85 L 525,178 L 432,180 Z" },
  { id: "borsod-abauj-zemplen", name: "Borsod-Abaúj-Zemplén", masters: 134, d: "M 535,75 L 732,55 L 792,95 L 762,218 L 612,232 L 525,175 Z" },
  { id: "szabolcs-szatmar-bereg", name: "Szabolcs-Szatmár-Bereg", masters: 112, d: "M 732,55 L 858,85 L 855,215 L 762,218 L 732,95 Z" },
  { id: "vas", name: "Vas", masters: 78, d: "M 45,185 L 155,218 L 158,338 L 78,362 L 45,332 Z" },
  { id: "veszprem", name: "Veszprém", masters: 95, d: "M 155,218 L 395,202 L 415,288 L 305,345 L 158,338 Z" },
  { id: "fejer", name: "Fejér", masters: 108, d: "M 395,202 L 492,202 L 502,308 L 418,350 L 305,345 L 415,288 Z" },
  { id: "heves", name: "Heves", masters: 68, d: "M 432,178 L 525,175 L 538,268 L 492,272 L 462,258 L 435,220 Z" },
  { id: "budapest", name: "Budapest", masters: 245, d: "M 468,207 L 496,202 L 502,235 L 480,248 L 464,235 Z" },
  { id: "pest", name: "Pest", masters: 187, d: "M 492,202 L 612,178 L 638,288 L 600,380 L 492,380 L 502,308 Z" },
  { id: "zala", name: "Zala", masters: 72, d: "M 45,332 L 78,362 L 118,452 L 75,462 L 45,452 Z" },
  { id: "somogy", name: "Somogy", masters: 88, d: "M 78,362 L 158,338 L 305,345 L 355,438 L 250,468 L 118,452 Z" },
  { id: "tolna", name: "Tolna", masters: 65, d: "M 418,350 L 502,308 L 512,440 L 392,462 L 355,438 Z" },
  { id: "baranya", name: "Baranya", masters: 92, d: "M 355,438 L 392,462 L 445,488 L 295,488 L 250,468 Z" },
  { id: "jasz-nagykun-szolnok", name: "Jász-Nagykun-Szolnok", masters: 98, d: "M 492,272 L 600,268 L 618,380 L 492,380 Z" },
  { id: "bacs-kiskun", name: "Bács-Kiskun", masters: 115, d: "M 492,380 L 618,380 L 642,475 L 445,488 L 512,440 Z" },
  { id: "hajdu-bihar", name: "Hajdú-Bihar", masters: 122, d: "M 638,188 L 798,188 L 818,295 L 758,270 L 618,285 L 638,288 Z" },
  { id: "bekes", name: "Békés", masters: 87, d: "M 618,285 L 758,270 L 778,378 L 730,358 L 618,378 Z" },
  { id: "csongrad-csanad", name: "Csongrád-Csanád", masters: 95, d: "M 618,378 L 730,358 L 758,478 L 642,475 Z" },
];

const CATEGORIES = [
  {
    id: "haz",
    label: "Ház & Lakás",
    description: "Belsőépítészet, felújítás, karbantartás",
    trades: ["Villanyszerelő", "Vízszerelő", "Festő", "Kőműves", "Ács", "Burkoló", "Asztalos"],
    icon: (
      <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
        <polygon points="40,8 75,38 65,38 65,72 50,72 50,52 30,52 30,72 15,72 15,38 5,38" fill="currentColor" />
        <circle cx="40" cy="46" r="14" fill="white" opacity="0.2" />
        <text x="40" y="51" textAnchor="middle" fontSize="16" fill="white">⚡</text>
      </svg>
    ),
    color: "from-[#1e3a8a] to-[#1e40af]",
    link: "/szakmesterek?category=haz",
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    description: "Szerviz, karosszéria, villamos",
    trades: ["Autószerelő", "Karosszéria", "Autóvillamossági", "Gumiszerelő", "Autófényező"],
    icon: (
      <svg viewBox="0 0 80 55" className="w-full h-full" fill="none">
        <rect x="5" y="18" width="70" height="25" rx="4" fill="currentColor" />
        <rect x="15" y="8" width="50" height="18" rx="4" fill="currentColor" opacity="0.8" />
        <circle cx="20" cy="46" r="9" fill="white" opacity="0.15" stroke="white" strokeWidth="2" />
        <circle cx="60" cy="46" r="9" fill="white" opacity="0.15" stroke="white" strokeWidth="2" />
        <rect x="30" y="22" width="20" height="10" rx="2" fill="white" opacity="0.3" />
      </svg>
    ),
    color: "from-[#c2410c] to-[#f97316]",
    link: "/szakmesterek?category=auto",
  },
  {
    id: "egyeb",
    label: "Egyéb",
    description: "IT, kertészet, takarítás, kozmetika",
    trades: ["IT Szakember", "Kertész", "Takarító", "Festőművész", "Varrónő", "Masszőr"],
    icon: (
      <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
        <circle cx="40" cy="40" r="35" fill="currentColor" />
        <circle cx="40" cy="40" r="22" fill="white" opacity="0.15" />
        <text x="40" y="47" textAnchor="middle" fontSize="22" fill="white">⋯</text>
      </svg>
    ),
    color: "from-[#065f46] to-[#059669]",
    link: "/szakmesterek?category=egyeb",
  },
];

export function HungaryMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const hoveredCounty = COUNTIES.find((c) => c.id === hovered);
  const selectedCounty = COUNTIES.find((c) => c.id === selected);
  const displayCounty = selectedCounty || hoveredCounty;

  const sorted = [...COUNTIES].sort((a, b) => b.masters - a.masters);

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center mb-10">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Szakmester kereső
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Keressen szakembert a közelében!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            Kattintson a térképen a county-ra, vagy válasszon kategóriát a gyors kereséshez.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* LEFT: Hungary map */}
          <div>
            <div className="bg-gradient-to-br from-[#e8f0fe] to-[#dbeafe] rounded-2xl p-4 shadow-inner">
              <svg
                viewBox="0 0 900 500"
                className="w-full"
                style={{ maxHeight: "380px" }}
              >
                {COUNTIES.map((county) => {
                  const isHovered = hovered === county.id;
                  const isSelected = selected === county.id;
                  return (
                    <path
                      key={county.id}
                      d={county.d}
                      fill={isSelected ? "#f59e0b" : isHovered ? "#fbbf24" : "#3b82f6"}
                      stroke="white"
                      strokeWidth={isSelected || isHovered ? 2.5 : 1.5}
                      style={{
                        cursor: "pointer",
                        transition: "fill 0.15s ease",
                        filter: isSelected || isHovered ? "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" : "none",
                      }}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                    />
                  );
                })}
              </svg>
            </div>

            {/* County info below map */}
            <div className="mt-3 min-h-[60px] bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white transition-all">
              {displayCounty ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-black">{displayCounty.name}</div>
                    <div className="text-blue-200 text-sm">megye</div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-[#fbbf24]">{displayCounty.masters}</div>
                    <div className="text-blue-200 text-sm">szakmester</div>
                  </div>
                  <Link href={`/szakmesterek?county=${displayCounty.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors">
                      Megnézem →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1">
                  Vigye az egeret egy megyére a részletek megtekintéséhez, vagy kattintson rá!
                </p>
              )}
            </div>

            {/* Top counties table */}
            <div className="mt-4 bg-gray-50 rounded-xl overflow-hidden border">
              <div className="bg-[#1e3a8a] text-white text-xs font-bold uppercase px-4 py-2 tracking-widest">
                Szakmester ranglista (Top 5 megye)
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {sorted.slice(0, 5).map((county, i) => (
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
                        <span className={`font-black text-base ${i === 0 ? "text-[#f97316]" : "text-gray-400"}`}>
                          {i + 1}.
                        </span>
                      </td>
                      <td className="px-2 py-2.5 font-semibold text-gray-800">{county.name}</td>
                      <td className="px-4 py-2.5 text-right font-black text-[#1e3a8a]">{county.masters} mester</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT: Category icons */}
          <div>
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Válasszon kategóriát</h3>
            <div className="flex flex-col gap-4">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                      active ? "border-[#f97316] shadow-lg shadow-orange-100" : "border-gray-200 hover:border-blue-300"
                    }`}
                    onClick={() => setActiveCategory(active ? null : cat.id)}
                  >
                    <div className={`bg-gradient-to-r ${cat.color} p-5 flex items-center gap-5`}>
                      <div className="w-16 h-16 text-white shrink-0">
                        {cat.icon}
                      </div>
                      <div className="text-white">
                        <div className="text-xl font-black">{cat.label}</div>
                        <div className="text-white/80 text-sm">{cat.description}</div>
                      </div>
                      <div className="ml-auto text-white/60 text-2xl">
                        {active ? "▲" : "▼"}
                      </div>
                    </div>

                    {active && (
                      <div className="bg-white p-5">
                        <div className="text-sm font-bold text-gray-600 uppercase tracking-widest mb-3">
                          Szakmák ebben a kategóriában:
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {cat.trades.map((trade) => (
                            <Link key={trade} href={`/szakmesterek?search=${encodeURIComponent(trade)}`}>
                              <span className="bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] text-sm font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors border border-blue-200">
                                {trade}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link href={cat.link}>
                          <button className="w-full bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold py-3 rounded-xl transition-colors">
                            Összes {cat.label} szakmester →
                          </button>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick search */}
            <div className="mt-6 bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-6 text-white">
              <div className="text-lg font-black mb-1">60 km-es körzet</div>
              <div className="text-blue-200 text-sm mb-4">
                A geolokációs keresővel megtalálja a legközelebb lévő szakembereket.
              </div>
              <Link href="/szakmesterek">
                <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                  📍 Keresés a közelben
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
