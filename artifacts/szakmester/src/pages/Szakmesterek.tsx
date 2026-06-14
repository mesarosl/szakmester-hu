import { useState } from "react";
import { useListMasters, useListCategories } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdBanner } from "@/components/home/AdBanner";
import { Search, MapPin, SlidersHorizontal, UserCheck, ChevronRight, Star } from "lucide-react";
import { Link } from "wouter";

const CATEGORY_ICONS: Record<string, string> = {
  "villanyszerelo": "⚡", "vizszerelo": "🔧", "festo": "🖌️", "komuves": "🧱",
  "acs": "🪚", "burkolo": "🪟", "asztalos": "🪵", "gazfutes": "🔥",
  "gipszkartonos": "🏗️", "tetofedo": "🏠", "epitesz": "📐", "takaritas": "🧹",
  "autoszereolo": "🚗", "autofenyezo": "🎨", "karosszeria": "🔨", "gumiszereolo": "🛞",
  "kertesz": "🌿", "it": "💻", "masseur": "💆", "fotografus": "📷",
};

const RADIUS_OPTIONS = [
  { label: "10 km", value: "10" },
  { label: "30 km", value: "30" },
  { label: "60 km", value: "60" },
  { label: "100 km", value: "100" },
  { label: "Egész ország", value: "all" },
];

export function Szakmesterek() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [radius, setRadius] = useState("60");

  const { data: categories = [] } = useListCategories();
  const { data: masters = [], isLoading } = useListMasters({
    search: search || undefined,
    city: city || undefined,
    category: category !== "all" ? category : undefined,
  });

  const resetFilters = () => { setSearch(""); setCity(""); setCategory("all"); setRadius("60"); };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero header ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 60%,#1e40af 100%)" }}
      >
        {/* dot grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <UserCheck className="w-4 h-4 text-[#f97316]" />
              <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Szakmester Kereső</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
              Találja meg a tökéletes szakembert!
            </h1>
            <p className="text-blue-200 text-base max-w-xl mx-auto">
              Több ezer ellenőrzött mester — villanyszerelőtől az ácsmesterig, 60 km-es körzetben
            </p>
          </div>

          {/* Search bar */}
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-4 md:p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Szakma, név..."
                className="pl-9 h-11 border-gray-200"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Település..."
                className="pl-9 h-11 border-gray-200"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <Select value={radius} onValueChange={setRadius}>
              <SelectTrigger className="h-11 border-gray-200">
                <SelectValue placeholder="Körzet" />
              </SelectTrigger>
              <SelectContent>
                {RADIUS_OPTIONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              className="h-11 rounded-xl font-black text-sm text-white px-4 transition-all hover:brightness-110 shadow-lg"
              style={{ background: "linear-gradient(90deg,#f97316,#ea6c0a)" }}
            >
              <Search className="w-4 h-4 inline mr-2" /> Keresés
            </button>
          </div>

          {/* Stats row */}
          <div className="flex justify-center gap-8 mt-6 text-center">
            {[
              { val: "2 688+", label: "regisztrált mester" },
              { val: "12", label: "szakma kategória" },
              { val: "60 km", label: "körzet szűrő" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category quick-filter ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setCategory("all")}
              className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                category === "all"
                  ? "bg-[#0f1f4a] text-white shadow"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              🔍 Összes
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.slug === category ? "all" : c.slug)}
                className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  category === c.slug
                    ? "bg-[#f97316] text-white shadow"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span>{CATEGORY_ICONS[c.slug] || "🔧"}</span> {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Results — 2/3 */}
        <div className="flex-1 min-w-0">
          {/* Results header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-[#0f1f4a]">
                {isLoading ? "Betöltés..." : `${masters.length} szakembert találtunk`}
                {city && <span className="text-[#f97316]"> — {city}</span>}
              </h2>
              {(search || city || category !== "all") && (
                <button onClick={resetFilters} className="text-xs text-gray-400 hover:text-[#f97316] mt-0.5 transition-colors">
                  × Szűrők törlése
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {radius !== "all" ? `${radius} km körzetben` : "Egész ország"}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : masters.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {masters.map((master) => (
                <MasterCard key={master.id} master={master} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">Nincs találat</h3>
              <p className="text-gray-400 text-sm mb-4">Próbáljon más keresőszót, vagy bővebb körzetet!</p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#f97316] text-white font-bold rounded-xl text-sm hover:bg-[#ea6c0a] transition-all"
              >
                Szűrők törlése
              </button>
            </div>
          )}
        </div>

        {/* Sidebar — 1/3 */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* Registration CTA */}
            <div
              className="rounded-2xl p-6 text-white text-center"
              style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
            >
              <div className="text-4xl mb-3">👷</div>
              <h3 className="font-black text-lg mb-1">Ön is szakmester?</h3>
              <p className="text-blue-200 text-xs mb-4 leading-relaxed">
                Regisztráljon ingyen! Csak a nevét és 1-2 szakmáját teszi nyilvánossá.
              </p>
              <Link href="/hirdetesfeladasa">
                <button className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] font-black text-sm text-[#0f1f4a] transition-all">
                  Profil létrehozása →
                </button>
              </Link>
              <div className="mt-3 flex justify-center gap-4 text-xs text-blue-300">
                <span>✓ Ingyenes</span>
                <span>✓ Privát adatok</span>
                <span>✓ Törölhető</span>
              </div>
            </div>

            {/* Top reviews */}
            <div className="bg-white rounded-2xl border p-5">
              <h4 className="font-black text-[#0f1f4a] mb-3 text-sm flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#fbbf24] fill-[#fbbf24]" /> Legutóbbi értékelések
              </h4>
              {[
                { name: "Kovács M.", text: "Gyors és precíz munka, ajánlom!", stars: 5, trade: "Villanyszerelő" },
                { name: "Tóth A.", text: "Megbízható, pontos, korrekt ár.", stars: 5, trade: "Kőműves" },
                { name: "Nagy B.", text: "Profin oldotta meg a problémát.", stars: 4, trade: "Vízszerelő" },
              ].map((r) => (
                <div key={r.name} className="border-t pt-3 mt-3 first:border-t-0 first:pt-0 first:mt-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-gray-800">{r.name}</span>
                    <span className="text-[10px] text-gray-400">{r.trade}</span>
                  </div>
                  <div className="flex gap-0.5 mb-1">
                    {Array.from({ length: r.stars }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 text-[#fbbf24] fill-[#fbbf24]" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 italic">„{r.text}"</p>
                </div>
              ))}
            </div>

            {/* Ad banner */}
            <AdBanner variant="skyscraper" />
          </div>
        </div>
      </div>
    </div>
  );
}
