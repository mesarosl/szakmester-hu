import { useSeo } from "@/hooks/useSeo";
import { AustriaMap } from "@/components/home/AustriaMap";
import { AdBanner } from "@/components/home/AdBanner";
import { Link } from "wouter";
import { AT_BUNDESLAENDER } from "@/lib/de-at-settlements";
import { MapPin, ChevronRight } from "lucide-react";

export function Austria() {
  useSeo({
    title: "Handwerker in Österreich finden — FACHMEISTER.EU",
    description: "Alle 9 Bundesländer Österreichs auf einen Blick. Finden Sie den besten Elektriker, Installateur, Maler oder Maurer in Ihrer Nähe — Wien, Graz, Linz, Salzburg und überall in Österreich.",
    keywords: "handwerker österreich, elektriker wien, installateur graz, maler linz, handwerker salzburg, fachmeister österreich",
    canonical: "/at",
  });

  return (
    <div className="flex flex-col w-full">
      {/* ── Hero ─────────────────────────────────────────── */}
      <div
        className="relative py-16 overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #8b0000 0%, #c8102e 50%, #e63950 100%)",
        }}
      >
        {/* AT flag stripe decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-white" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-white" />
        </div>

        <div className="container mx-auto px-4 relative">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 mb-6">
              <span className="text-5xl">🇦🇹</span>
              <div className="text-left">
                <div className="text-xs font-black uppercase tracking-widest text-red-200">Handwerker-Portal</div>
                <div className="text-2xl font-black">Österreich</div>
              </div>
            </div>

            <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-sm">
              Handwerker in Österreich
            </h1>
            <p className="text-red-100 text-lg max-w-2xl mx-auto mb-8">
              Alle 9 Bundesländer — Wien bis Vorarlberg. Finden Sie den besten Handwerker in Ihrer Nähe.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/fachleute?country=AT">
                <button className="bg-white text-[#c8102e] font-black px-8 py-3.5 rounded-xl hover:bg-red-50 transition-colors shadow-lg text-base">
                  🔍 Alle Handwerker in AT
                </button>
              </Link>
              <Link href="/inserat-aufgeben">
                <button className="bg-white/10 border-2 border-white/40 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-white/20 transition-colors text-base">
                  + Inserat aufgeben
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Breadcrumb ───────────────────────────────────── */}
      <div className="bg-gray-50 border-b border-gray-100">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-[#c8102e] transition-colors">Startseite</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-[#c8102e]">🇦🇹 Österreich</span>
          </div>
        </div>
      </div>

      {/* ── Stats strip ──────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#8b0000] to-[#c8102e] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { value: "9", label: "Bundesländer" },
              { value: "740+", label: "Handwerker" },
              { value: "74+", label: "Berufskategorien" },
              { value: "100%", label: "Kostenlos suchen" },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-3xl font-black text-white">{value}</div>
                <div className="text-red-200 text-xs font-semibold uppercase tracking-wide mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Interactive SVG Map ───────────────────────────── */}
      <AustriaMap />

      {/* ── Ad Banner ────────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ── All Bundesländer grid ─────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-block bg-[#c8102e]/10 text-[#c8102e] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              Alle Bundesländer
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a]">
              Handwerker nach Region suchen
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AT_BUNDESLAENDER.map((bl) => {
              const slug = bl.bundesland.toLowerCase()
                .replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue")
                .replace(/\s+/g,"-");
              return (
                <Link key={bl.bundesland} href={`/fachleute?county=${slug}&country=AT`}>
                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-[#c8102e]/30 transition-all duration-200 cursor-pointer group">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🇦🇹</span>
                        <div>
                          <div className="font-black text-[#0f1f4a] group-hover:text-[#c8102e] transition-colors">
                            {bl.bundesland}
                          </div>
                          <div className="text-xs text-gray-400">{bl.cities.length} Orte verfügbar</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#c8102e] transition-colors" />
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      {bl.cities.slice(0, 4).map((city) => (
                        <span key={city} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {city}
                        </span>
                      ))}
                      {bl.cities.length > 4 && (
                        <span className="text-xs text-gray-400">+{bl.cities.length - 4} mehr</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-[#8b0000] to-[#c8102e] text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="text-5xl mb-4">🇦🇹</div>
          <h2 className="text-3xl font-black mb-4">Als Handwerker in Österreich registrieren?</h2>
          <p className="text-red-200 mb-8 max-w-xl mx-auto">
            Werden Sie Teil von Österreichs größtem Handwerker-Verzeichnis. Kostenlose Registrierung, sofortige Sichtbarkeit.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/registrierung/handwerker">
              <button className="bg-white text-[#c8102e] font-black px-8 py-3.5 rounded-xl hover:bg-red-50 transition-colors shadow-lg">
                Jetzt kostenlos registrieren →
              </button>
            </Link>
            <Link href="/">
              <button className="bg-white/10 border-2 border-white/40 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-white/20 transition-colors">
                Auch Deutschland anzeigen 🇩🇪
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
