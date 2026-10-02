import { useState } from "react";
import type { ElementType } from "react";
import { Link, useLocation } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { EuropeMap as EuropeMapSvg, LOCAL_MARKET_PATHS } from "@/components/EuropeMap";
import { PLATFORM_COUNTRIES, PlatformCountry } from "@/lib/europe-countries";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CountryRegionMap } from "./countryMaps";

/* ─── Sub-components ─────────────────────────────────────────────── */

function TradeIcon({ id, label }: { id: string; label: string }) {
  return (
    <Link href={`/majstori?search=${encodeURIComponent(label)}`}>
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

/* ─── Available pages/platforms list below map ───────────────────── */
const COUNTRY_DESTINATIONS = PLATFORM_COUNTRIES.filter((country) => country.isActive || country.comingSoon);

/* ─── Countries that support drill-down ─────────────────────────── */
const DRILLDOWN_CODES = new Set(["hr", "rs", "si", "ba", "me", "mk"]);

/* ─── Main Component ─────────────────────────────────────────────── */

export function EuropeMap() {
  const [, setLocation] = useLocation();
  const [selectedCountry, setSelectedCountry] = useState<PlatformCountry | null>(null);
  const [activeTab, setActiveTab] = useState<"haz" | "auto" | "egyeb">("haz");
  const [mapView, setMapView] = useState<"europe" | "country">("europe");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  function handleCountryClick(country: PlatformCountry) {
    if (LOCAL_MARKET_PATHS[country.code]) {
      setSelectedCountry(country);
      if (DRILLDOWN_CODES.has(country.code)) {
        setMapView("country");
        setSelectedRegion(null);
      }
      return;
    }
    if (country.isActive) {
      window.open(country.url, "_blank", "noopener noreferrer");
    } else if (country.comingSoon) {
      setSelectedCountry(country);
      if (DRILLDOWN_CODES.has(country.code)) {
        setMapView("country");
        setSelectedRegion(null);
      }
      // No toast for coming-soon countries — we drill down instead
    }
  }

  function handleBackToEurope() {
    setMapView("europe");
    setSelectedRegion(null);
  }

  function handleRegionSelect(region: string) {
    setSelectedRegion(region);
    const marketPaths: Record<string, string> = {
      hr: "/hrvatska/majstori",
      si: "/slovenija/mojstri",
      rs: "/srbija/majstori",
      ba: "/bosna/majstori",
      me: "/crna-gora/majstori",
      mk: "/makedonija/majstori",
    };
    const marketPath = marketPaths[selectedCountry?.code ?? "hr"] ?? "/hrvatska/majstori";
    const params = new URLSearchParams({ region });
    if (selectedCountry?.code === "rs") {
      try {
        const script = window.localStorage.getItem("mojmajstor:serbian-script");
        if (script === "lat" || script === "cyr") params.set("script", script);
      } catch { /* The map remains usable when storage is unavailable. */ }
    }
    setLocation(`${marketPath}?${params.toString()}`);
  }

  /* ── Dynamic header text ── */
  const headerBadge =
    mapView === "europe"
      ? "Interaktivna karta Europe"
      : `${selectedCountry?.flag ?? ""} ${selectedCountry?.nameLocal ?? ""}`;

  const headerTitle =
    mapView === "europe"
      ? "Pronađite majstora u vašem kraju!"
      : "Odaberite regiju / županiju";

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">

        {/* ── Section header ── */}
        <div className="text-center mb-10">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            {headerBadge}
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            {headerTitle}
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            {mapView === "europe"
              ? "Kliknite na zemlju — odmah vidite dostupne majstore"
              : "Kliknite na regiju da vidite majstore u tom području"}
          </p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* LEFT: Map panel */}
          <div>
            {/* Back button — only visible in country drill-down view */}
            {mapView === "country" && (
              <button
                onClick={handleBackToEurope}
                className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0f1f4a] hover:text-[#f97316] transition-colors"
              >
                ← Natrag na kartu Europe
              </button>
            )}

            <div
              className="rounded-2xl p-4 shadow-inner relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#0d1f35 0%,#0f2847 60%,#0d1f35 100%)" }}
            >
              {/* Subtle dot grid */}
              <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                  backgroundImage: "radial-gradient(circle, #f97316 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />

              {mapView === "europe" ? (
                <>
                  <EuropeMapSvg onCountryClick={handleCountryClick} />

                  {/* Legend */}
                  <div className="flex items-center justify-between mt-2 px-1 text-xs text-gray-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#f97316" }} />
                        Dostupna stranica
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "rgba(249,115,22,0.28)" }} />
                        Uskoro
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#1e2a3a" }} />
                      Nedostupno
                    </span>
                  </div>
                </>
              ) : (
                <CountryRegionMap
                  countryCode={selectedCountry?.code ?? ""}
                  onRegionSelect={handleRegionSelect}
                  selectedRegion={selectedRegion}
                />
              )}
            </div>

            {/* Selected country / region info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {mapView === "country" ? (
                selectedRegion ? (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-lg font-black">
                        {selectedCountry?.flag} {selectedRegion}
                      </div>
                      <div className="text-blue-200 text-xs">{selectedCountry?.nameHr}</div>
                    </div>
                    <Link href={`/majstori?county=${encodeURIComponent(selectedRegion)}`}>
                      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                        Pronađi majstore →
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-blue-200 text-sm text-center py-1.5">
                      {selectedCountry?.flag} {selectedCountry?.nameHr} — odaberite regiju
                    </p>
                    {selectedCountry && LOCAL_MARKET_PATHS[selectedCountry.code] && (
                      <Link href={LOCAL_MARKET_PATHS[selectedCountry.code]} className="shrink-0 rounded-lg border border-white/25 px-3 py-2 text-xs font-bold text-white hover:bg-white/10">
                        Otvori stranicu
                      </Link>
                    )}
                  </div>
                )
              ) : selectedCountry ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{selectedCountry.flag} {selectedCountry.nameHr}</div>
                    <div className="text-blue-200 text-xs">{selectedCountry.nameLocal}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-orange-300 text-xs font-mono">{selectedCountry.platform}</div>
                  </div>
                  {selectedCountry.isActive ? (
                    <a href={selectedCountry.url} target="_blank" rel="noopener noreferrer">
                      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                        Posjeti →
                      </button>
                    </a>
                  ) : LOCAL_MARKET_PATHS[selectedCountry.code] ? (
                    <Link href={LOCAL_MARKET_PATHS[selectedCountry.code]} className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Otvori stranicu →
                    </Link>
                  ) : (
                    <span className="bg-white/10 text-white/60 text-xs rounded-lg px-3 py-2">
                      Uskoro
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                  🗺️ Kliknite na zemlju da vidite platformu za majstore!
                </p>
              )}
            </div>

            <Link
              href="/hrvatska"
              className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-[#173c77] transition-colors hover:bg-blue-100"
              data-testid="link-country-portals"
            >
              <span>Pregledajte lokalne stranice za Hrvatsku, Sloveniju, Srbiju, BiH, Crnu Goru i Makedoniju</span>
              <span aria-hidden="true">→</span>
            </Link>

            {/* Active countries scroll list */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#0f1f4a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                <span aria-hidden="true">🌍</span> Dostupne platforme i lokalne stranice
              </div>
              <div className="flex overflow-x-auto gap-2 p-3 scrollbar-thin">
                {COUNTRY_DESTINATIONS.map((country) => {
                  const hasLocalPage = Boolean(LOCAL_MARKET_PATHS[country.code]);
                  const available = country.isActive || hasLocalPage;
                  return (
                  <button
                    key={country.code}
                    onClick={() => handleCountryClick(country)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all whitespace-nowrap text-sm font-semibold shrink-0 ${
                      selectedCountry?.code === country.code
                        ? "border-[#f97316] bg-orange-50 text-[#f97316]"
                        : available
                        ? "border-[#1e3a8a] text-[#1e3a8a] hover:bg-blue-50"
                        : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-base">{country.flag}</span>
                    <span>{country.nameHr}</span>
                    {available && <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />}
                    {hasLocalPage && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 rounded font-bold">stranica</span>}
                    {country.isActive && !hasLocalPage && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 rounded font-bold">platforma</span>}
                    {country.comingSoon && !available && (
                      <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 rounded font-bold">uskoro</span>
                    )}
                  </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Tab-based category selector */}
          <div className="flex flex-col gap-0">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Pretraži po zanatu</h3>

            {/* Tab section */}
            {(() => {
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
                  label: "Kuća & Stan",
                  short: "Kuća",
                  Icon: Building2,
                  trades: HAZ_TRADES,
                  activeGrad: "from-[#1e3a8a] to-[#1e40af]",
                  activeBorder: "border-[#1e3a8a]",
                  activeText: "#1e3a8a",
                  count: HAZ_TRADES.length,
                },
                {
                  id: "auto",
                  label: "Auto & Vozila",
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
                  label: "Ostalo",
                  short: "Ostalo",
                  Icon: Briefcase,
                  trades: EGYEB_TRADES,
                  activeGrad: "from-[#065f46] to-[#059669]",
                  activeBorder: "border-[#065f46]",
                  activeText: "#065f46",
                  count: EGYEB_TRADES.length,
                },
              ];

              const current = TABS.find((t) => t.id === activeTab)!;

              return (
                <>
                  {/* Tab buttons */}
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
                            {tab.count} zanata
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Icon grid panel */}
                  <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Panel header */}
                    <div
                      className={`flex items-center justify-between px-4 py-3 bg-gradient-to-r ${current.activeGrad}`}
                    >
                      <div className="flex items-center gap-2">
                        <current.Icon className="w-5 h-5 text-white" strokeWidth={2} />
                        <span className="text-white font-black text-base">{current.label}</span>
                        <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {current.count} zanata
                        </span>
                      </div>
                      <Link href={`/majstori`}>
                        <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">
                          Svi →
                        </span>
                      </Link>
                    </div>

                    {/* Icons */}
                    <div className="bg-white px-4 py-4">
                      <div className="grid grid-cols-4 sm:grid-cols-5 gap-x-2 gap-y-3">
                        {current.trades.map((t) => (
                          <TradeIcon key={t.id} id={t.id} label={t.label} />
                        ))}
                      </div>
                    </div>

                    {/* CTA bottom */}
                    <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                      <span className="text-xs text-gray-400 font-medium">
                        Kliknite na zanat da pronađete majstore
                      </span>
                      <Link href="/majstori">
                        <button
                          type="button"
                          className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                          style={{ background: current.activeText }}
                        >
                          Svi {current.label} →
                        </button>
                      </Link>
                    </div>
                  </div>

                  {/* Can't find a trade */}
                  <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-4 text-white flex items-center gap-4">
                    <div className="flex-1">
                      <div className="text-sm font-black mb-0.5">Ne možete pronaći zanat?</div>
                      <div className="text-blue-300 text-xs">74+ zanata – sigurno ćete naći što tražite</div>
                    </div>
                    <Link href="/majstori">
                      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg shadow-orange-900/30">
                        🔍 Pretraži
                      </button>
                    </Link>
                  </div>
                </>
              );
            })()}
          </div>

        </div>
      </div>
    </section>
  );
}
