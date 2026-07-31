import { useState } from "react";
import type { ElementType } from "react";
import { Link } from "wouter";
import { Building2, Car, Briefcase } from "lucide-react";
import { HAZ_TRADES, AUTO_TRADES, EGYEB_TRADES } from "@/lib/categories";
import { CategoryIcon } from "@/lib/categoryIcons";
import { AT_BUNDESLAENDER, DE_BUNDESLAENDER } from "@/lib/de-at-settlements";

/* ─── Sub-components ─────────────────────────────────────────────── */

function TradeIcon({ id, label }: { id: string; label: string }) {
  return (
    <Link href={`/fachleute?search=${encodeURIComponent(label)}`}>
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

/* ─── Region block for clickable map ─────────────────────────────── */
interface RegionBlock {
  id: string;
  name: string;
  country: "AT" | "DE";
  count: number;
}

const AT_REGIONS: RegionBlock[] = AT_BUNDESLAENDER.map((bl) => ({
  id: bl.bundesland.toLowerCase().replace(/[äöü]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue" }[c] ?? c)).replace(/\s+/g, "-"),
  name: bl.bundesland,
  country: "AT",
  count: Math.floor(Math.random() * 80 + 20),
}));

const DE_REGIONS: RegionBlock[] = DE_BUNDESLAENDER.map((bl) => ({
  id: bl.bundesland.toLowerCase().replace(/[äöü]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue" }[c] ?? c)).replace(/\s+/g, "-"),
  name: bl.bundesland,
  country: "DE",
  count: Math.floor(Math.random() * 200 + 50),
}));

const ALL_REGIONS: RegionBlock[] = [...AT_REGIONS, ...DE_REGIONS];

/* ─── Main Component ─────────────────────────────────────────────── */

export function AustriaGermanyMap() {
  const [selected, setSelected] = useState<RegionBlock | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"haz" | "auto" | "egyeb">("haz");

  const atTop = [...AT_REGIONS].sort((a, b) => b.count - a.count);
  const deTop = [...DE_REGIONS].sort((a, b) => b.count - a.count);

  function blockStyle(region: RegionBlock) {
    const isSelected = selected?.id === region.id;
    const isHovered = hovered === region.id;
    if (isSelected) return { background: "#f59e0b", color: "#fff", borderColor: "#d97706" };
    if (isHovered) return { background: "#fde68a", color: "#1e3a8a", borderColor: "#fbbf24" };
    return region.country === "AT"
      ? { background: "#bfdbfe", color: "#1e3a8a", borderColor: "#93c5fd" }
      : { background: "#dbeafe", color: "#1e40af", borderColor: "#93c5fd" };
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">

        {/* ── Section header ── */}
        <div className="text-center mb-10">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Interaktive Karte
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Finden Sie Handwerker in Ihrer Nähe!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm">
            Klicken Sie auf ein Bundesland — sehen Sie sofort die lokalen Handwerker
          </p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* LEFT: Interactive region blocks */}
          <div>
            <div
              className="rounded-2xl p-5 shadow-inner relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#dbeafe 0%,#eff6ff 60%,#bfdbfe 100%)" }}
            >
              {/* Austria */}
              <div className="mb-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🇦🇹</span>
                  <span className="font-black text-[#0f1f4a] text-sm uppercase tracking-widest">Österreich</span>
                  <span className="text-xs text-gray-400">(9 Bundesländer)</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {AT_REGIONS.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      className="rounded-lg border-2 px-2 py-2 text-[11px] font-bold cursor-pointer transition-all duration-150 text-center leading-tight"
                      style={blockStyle(region)}
                      onMouseEnter={() => setHovered(region.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected?.id === region.id ? null : region)}
                    >
                      {region.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-blue-200 my-4" />

              {/* Germany */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">🇩🇪</span>
                  <span className="font-black text-[#0f1f4a] text-sm uppercase tracking-widest">Deutschland</span>
                  <span className="text-xs text-gray-400">(16 Bundesländer)</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {DE_REGIONS.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      className="rounded-lg border-2 px-1.5 py-2 text-[10px] font-bold cursor-pointer transition-all duration-150 text-center leading-tight"
                      style={blockStyle(region)}
                      onMouseEnter={() => setHovered(region.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected?.id === region.id ? null : region)}
                    >
                      {region.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center justify-between mt-3 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#bfdbfe" }} />
                    Österreich
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#dbeafe" }} />
                    Deutschland
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block bg-[#fde68a]" />
                  Hover &nbsp;
                  <span className="w-3 h-3 rounded-full inline-block bg-[#f59e0b]" />
                  Ausgewählt
                </span>
              </div>
            </div>

            {/* Region info bar */}
            <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white min-h-[68px] transition-all duration-200">
              {selected ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{selected.name}</div>
                    <div className="text-blue-200 text-xs">{selected.country === "AT" ? "🇦🇹 Österreich" : "🇩🇪 Deutschland"} — Bundesland</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-[#fbbf24]">{selected.count}</div>
                    <div className="text-blue-200 text-xs">Handwerker</div>
                  </div>
                  <Link href={`/fachleute?county=${selected.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors shadow">
                      Anzeigen →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                  🗺️ Klicken Sie auf ein Bundesland, um lokale Handwerker anzuzeigen!
                </p>
              )}
            </div>

            {/* Top 5 regions */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#0f1f4a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest flex items-center gap-2">
                <span>🏆</span> Top 5 Bundesländer — Handwerker
              </div>
              <table className="w-full">
                <tbody>
                  {[...ALL_REGIONS].sort((a, b) => b.count - a.count).slice(0, 5).map((region, i) => {
                    const rankColors = ["text-[#f97316]", "text-gray-400", "text-amber-600", "text-gray-300", "text-gray-200"];
                    const maxCount = ALL_REGIONS.reduce((m, r) => Math.max(m, r.count), 0);
                    const pct = Math.round((region.count / maxCount) * 100);
                    const barColors = ["bg-[#f97316]", "bg-gray-400", "bg-amber-500", "bg-gray-300", "bg-gray-200"];
                    return (
                      <tr
                        key={region.id}
                        className={`border-b last:border-0 cursor-pointer transition-colors ${
                          hovered === region.id || selected?.id === region.id ? "bg-amber-50" : "hover:bg-blue-50"
                        }`}
                        onMouseEnter={() => setHovered(region.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setSelected(selected?.id === region.id ? null : region)}
                      >
                        <td className="px-4 py-2.5 w-8">
                          <span className={`font-black text-base ${rankColors[i]}`}>{i + 1}.</span>
                        </td>
                        <td className="py-2.5 font-semibold text-gray-800 text-sm">
                          {region.country === "AT" ? "🇦🇹" : "🇩🇪"} {region.name}
                        </td>
                        <td className="px-4 py-2.5 text-right font-black text-[#1e3a8a] text-sm whitespace-nowrap">
                          {region.count} Handwerker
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

          {/* RIGHT: Tab-based category selector */}
          <div className="flex flex-col gap-0">
            <h3 className="text-xl font-black text-[#0f1f4a] mb-4">Suche nach Gewerk</h3>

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
                  label: "Haus & Wohnung",
                  short: "Haus",
                  Icon: Building2,
                  trades: HAZ_TRADES,
                  activeGrad: "from-[#1e3a8a] to-[#1e40af]",
                  activeBorder: "border-[#1e3a8a]",
                  activeText: "#1e3a8a",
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
                            {tab.count} Berufe
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Icon grid panel */}
                  <div className="rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Panel header */}
                    <div className={`flex items-center justify-between px-4 py-3 bg-gradient-to-r ${current.activeGrad}`}>
                      <div className="flex items-center gap-2">
                        <current.Icon className="w-5 h-5 text-white" strokeWidth={2} />
                        <span className="text-white font-black text-base">{current.label}</span>
                        <span className="bg-white/20 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                          {current.count} Berufe
                        </span>
                      </div>
                      <Link href={`/fachleute`}>
                        <span className="text-white/80 text-[11px] font-semibold hover:text-white transition-colors">
                          Alle →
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

                    {/* CTA below */}
                    <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 flex items-center justify-between">
                      <span className="text-xs text-gray-400 font-medium">
                        Klicken Sie auf einen Beruf zum Suchen
                      </span>
                      <Link href="/fachleute">
                        <button
                          type="button"
                          className="text-xs font-black px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                          style={{ background: current.activeText }}
                        >
                          Alle {current.label} →
                        </button>
                      </Link>
                    </div>
                  </div>

                  {/* Beruf nicht gefunden */}
                  <div className="mt-3 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-4 text-white flex items-center gap-4">
                    <div className="flex-1">
                      <div className="text-sm font-black mb-0.5">Beruf nicht gefunden?</div>
                      <div className="text-blue-300 text-xs">74+ Berufe — Ihr Fachmann ist dabei</div>
                    </div>
                    <Link href="/fachleute">
                      <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap shadow-lg shadow-orange-900/30">
                        🔍 Durchsuchen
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
