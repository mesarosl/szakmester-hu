import { useState, useRef, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useListMasters, useListCategories } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { AdBanner } from "@/components/home/AdBanner";
import { Search, MapPin, UserCheck, Star, ChevronDown, X } from "lucide-react";
import { Link } from "wouter";

/* ── Hungarian cities + postal codes ────────────────── */
const LOCATIONS = [
  // Budapest kerületek
  { label: "Budapest I. kerület (Várnegyed)", zip: "1011", city: "Budapest" },
  { label: "Budapest II. kerület (Pesthidegkút)", zip: "1021", city: "Budapest" },
  { label: "Budapest III. kerület (Óbuda)", zip: "1031", city: "Budapest" },
  { label: "Budapest IV. kerület (Újpest)", zip: "1041", city: "Budapest" },
  { label: "Budapest V. kerület (Belváros)", zip: "1051", city: "Budapest" },
  { label: "Budapest VI. kerület (Terézváros)", zip: "1061", city: "Budapest" },
  { label: "Budapest VII. kerület (Erzsébetváros)", zip: "1071", city: "Budapest" },
  { label: "Budapest VIII. kerület (Józsefváros)", zip: "1081", city: "Budapest" },
  { label: "Budapest IX. kerület (Ferencváros)", zip: "1091", city: "Budapest" },
  { label: "Budapest X. kerület (Kőbánya)", zip: "1101", city: "Budapest" },
  { label: "Budapest XI. kerület (Újbuda)", zip: "1111", city: "Budapest" },
  { label: "Budapest XII. kerület (Hegyvidék)", zip: "1121", city: "Budapest" },
  { label: "Budapest XIII. kerület (Angyalföld)", zip: "1131", city: "Budapest" },
  { label: "Budapest XIV. kerület (Zugló)", zip: "1141", city: "Budapest" },
  { label: "Budapest XV. kerület (Rákospalota)", zip: "1151", city: "Budapest" },
  { label: "Budapest XVI. kerület (Mátyásföld)", zip: "1161", city: "Budapest" },
  { label: "Budapest XVII. kerület (Rákosmente)", zip: "1171", city: "Budapest" },
  { label: "Budapest XVIII. kerület (Pestszentlőrinc)", zip: "1181", city: "Budapest" },
  { label: "Budapest XIX. kerület (Kispest)", zip: "1191", city: "Budapest" },
  { label: "Budapest XX. kerület (Pesterzsébet)", zip: "1201", city: "Budapest" },
  { label: "Budapest XXI. kerület (Csepel)", zip: "1211", city: "Budapest" },
  { label: "Budapest XXII. kerület (Budafok)", zip: "1221", city: "Budapest" },
  { label: "Budapest XXIII. kerület (Soroksár)", zip: "1239", city: "Budapest" },
  // Nagyvárosok
  { label: "Debrecen", zip: "4024", city: "Debrecen" },
  { label: "Miskolc", zip: "3525", city: "Miskolc" },
  { label: "Pécs", zip: "7621", city: "Pécs" },
  { label: "Győr", zip: "9021", city: "Győr" },
  { label: "Nyíregyháza", zip: "4400", city: "Nyíregyháza" },
  { label: "Kecskemét", zip: "6000", city: "Kecskemét" },
  { label: "Székesfehérvár", zip: "8000", city: "Székesfehérvár" },
  { label: "Szombathely", zip: "9700", city: "Szombathely" },
  { label: "Szolnok", zip: "5000", city: "Szolnok" },
  { label: "Tatabánya", zip: "2800", city: "Tatabánya" },
  { label: "Kaposvár", zip: "7400", city: "Kaposvár" },
  { label: "Érd", zip: "2030", city: "Érd" },
  { label: "Veszprém", zip: "8200", city: "Veszprém" },
  { label: "Zalaegerszeg", zip: "8900", city: "Zalaegerszeg" },
  { label: "Eger", zip: "3300", city: "Eger" },
  { label: "Sopron", zip: "9400", city: "Sopron" },
  { label: "Baja", zip: "6500", city: "Baja" },
  { label: "Békéscsaba", zip: "5600", city: "Békéscsaba" },
  { label: "Salgótarján", zip: "3100", city: "Salgótarján" },
  { label: "Szekszárd", zip: "7100", city: "Szekszárd" },
  { label: "Hódmezővásárhely", zip: "6800", city: "Hódmezővásárhely" },
  { label: "Dunaújváros", zip: "2400", city: "Dunaújváros" },
  { label: "Gödöllő", zip: "2100", city: "Gödöllő" },
  { label: "Budaörs", zip: "2040", city: "Budaörs" },
  { label: "Szentendre", zip: "2000", city: "Szentendre" },
  { label: "Vác", zip: "2600", city: "Vác" },
  { label: "Esztergom", zip: "2500", city: "Esztergom" },
  { label: "Komárom", zip: "2900", city: "Komárom" },
  { label: "Mosonmagyaróvár", zip: "9200", city: "Mosonmagyaróvár" },
  { label: "Pápa", zip: "8500", city: "Pápa" },
  { label: "Siófok", zip: "8600", city: "Siófok" },
  { label: "Szombathely", zip: "9700", city: "Szombathely" },
  { label: "Szeged", zip: "6720", city: "Szeged" },
];

/* ── Category groups (matching HungaryMap) ───────────── */
const CATEGORY_GROUPS = [
  {
    id: "haz",
    label: "Ház & Lakás",
    emoji: "🏠",
    color: "#1e3a8a",
    bg: "#eff6ff",
    categories: [
      { slug: "villanyszerelo", name: "Villanyszerelő", emoji: "⚡" },
      { slug: "vizszerelo", name: "Vízszerelő", emoji: "🚿" },
      { slug: "festo", name: "Festő", emoji: "🖌️" },
      { slug: "komuves", name: "Kőműves", emoji: "🧱" },
      { slug: "acs", name: "Ács", emoji: "🪚" },
      { slug: "burkolo", name: "Burkoló", emoji: "🪟" },
      { slug: "asztalos", name: "Asztalos", emoji: "🪵" },
      { slug: "gazfutes", name: "Gáz-fűtés", emoji: "🔥" },
      { slug: "gipszkartonos", name: "Gipszkartonos", emoji: "🏗️" },
      { slug: "tetofedo", name: "Tetőfedő", emoji: "🏠" },
      { slug: "epitesz", name: "Építész", emoji: "📐" },
      { slug: "takaritas", name: "Takarítás", emoji: "🧹" },
    ],
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    emoji: "🚗",
    color: "#b91c1c",
    bg: "#fef2f2",
    categories: [
      { slug: "autoszereolo", name: "Autószerelő", emoji: "🔧" },
      { slug: "autofenyezo", name: "Autófényező", emoji: "🎨" },
      { slug: "karosszeria", name: "Karosszéria", emoji: "🚗" },
      { slug: "gumiszereolo", name: "Gumiszerelő", emoji: "🛞" },
      { slug: "autovillamossag", name: "Autóvillamosság", emoji: "⚡" },
      { slug: "diagnosztika", name: "Diagnosztika", emoji: "🔍" },
    ],
  },
  {
    id: "egyeb",
    label: "Egyéb",
    emoji: "📦",
    color: "#15803d",
    bg: "#f0fdf4",
    categories: [
      { slug: "kertesz", name: "Kertész", emoji: "🌿" },
      { slug: "it", name: "IT Szakember", emoji: "💻" },
      { slug: "masseur", name: "Masszőr", emoji: "💆" },
      { slug: "edzo", name: "Edző / Tanár", emoji: "🏋️" },
      { slug: "fotografus", name: "Fotós", emoji: "📷" },
      { slug: "varrono", name: "Varrónő", emoji: "🪡" },
    ],
  },
];

/* ── Location search dropdown ────────────────────────── */
function LocationPicker({ value, onChange }: {
  value: string;
  onChange: (city: string, display: string) => void;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = query.length >= 2
    ? LOCATIONS.filter(
        (l) =>
          l.label.toLowerCase().includes(query.toLowerCase()) ||
          l.zip.includes(query)
      ).slice(0, 10)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        placeholder="Helység vagy irányítószám..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-full pl-9 pr-8 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
      />
      {query && (
        <button
          onClick={() => { setQuery(""); onChange("", ""); }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
          {filtered.map((loc) => (
            <button
              key={loc.zip + loc.label}
              onClick={() => {
                setQuery(loc.label);
                onChange(loc.city, loc.label);
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-left transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
              <div>
                <span className="text-sm font-semibold text-gray-800">{loc.label}</span>
                <span className="ml-2 text-xs text-gray-400">{loc.zip}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {open && query.length >= 2 && filtered.length === 0 && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-sm text-gray-400">
          Nincs találat — próbáljon más helységet
        </div>
      )}
    </div>
  );
}

/* ── Category group selector ─────────────────────────── */
function CategorySelector({ selectedGroup, selectedCategory, onGroupChange, onCategoryChange }: {
  selectedGroup: string | null;
  selectedCategory: string | null;
  onGroupChange: (g: string | null) => void;
  onCategoryChange: (c: string | null) => void;
}) {
  const activeGroup = CATEGORY_GROUPS.find((g) => g.id === selectedGroup);

  return (
    <div className="flex flex-col gap-3">
      {/* Group buttons */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORY_GROUPS.map((g) => (
          <button
            key={g.id}
            onClick={() => {
              if (selectedGroup === g.id) {
                onGroupChange(null);
                onCategoryChange(null);
              } else {
                onGroupChange(g.id);
                onCategoryChange(null);
              }
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border-2"
            style={
              selectedGroup === g.id
                ? { background: g.color, color: "white", borderColor: g.color }
                : { background: g.bg, color: g.color, borderColor: g.color + "50" }
            }
          >
            <span className="text-lg">{g.emoji}</span>
            {g.label}
            <ChevronDown
              className="w-3.5 h-3.5 transition-transform"
              style={{ transform: selectedGroup === g.id ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>
        ))}
        {(selectedGroup || selectedCategory) && (
          <button
            onClick={() => { onGroupChange(null); onCategoryChange(null); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
          >
            <X className="w-3 h-3" /> Törlés
          </button>
        )}
      </div>

      {/* Sub-categories */}
      {activeGroup && (
        <div
          className="rounded-2xl border-2 p-4"
          style={{ borderColor: activeGroup.color + "30", background: activeGroup.bg }}
        >
          <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: activeGroup.color }}>
            {activeGroup.emoji} {activeGroup.label} — válasszon kategóriát
          </p>
          <div className="flex flex-wrap gap-2">
            {activeGroup.categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => onCategoryChange(selectedCategory === cat.slug ? null : cat.slug)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold transition-all border"
                style={
                  selectedCategory === cat.slug
                    ? { background: activeGroup.color, color: "white", borderColor: activeGroup.color }
                    : { background: "white", color: activeGroup.color, borderColor: activeGroup.color + "40" }
                }
              >
                <span>{cat.emoji}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main page ───────────────────────────────────────── */
export function Szakmesterek() {
  useSeo({
    title: "Szakmester kereső – Találjon megbízható szakembert közelében",
    description: "Böngésszen Magyarország legjobb szakemberei között! Villanyszerelők, vízszerelők, festők, kőművesek és sok más szakma. Szűrés helység és szakma szerint.",
    keywords: "szakmester kereső, villanyszerelő Budapest, vízszerelő Debrecen, festő Győr, kőműves szakember keresés, megbízható mester",
    canonical: "/szakmesterek",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "SearchResultsPage",
      "name": "Szakmester kereső",
      "description": "Keresési eredmények: szakemberek Magyarországon",
      "url": "https://www.szakmester.hu/szakmesterek"
    }
  });
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: masters = [], isLoading } = useListMasters({
    search: search || undefined,
    city: city || undefined,
    category: selectedCategory || undefined,
  });

  const resetFilters = () => {
    setSearch("");
    setCity("");
    setSelectedGroup(null);
    setSelectedCategory(null);
  };

  const hasFilter = search || city || selectedGroup || selectedCategory;

  const activeGroupData = CATEGORY_GROUPS.find((g) => g.id === selectedGroup);
  const activeCategoryData = activeGroupData?.categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero header ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 60%,#1e40af 100%)" }}
      >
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
              Több ezer ellenőrzött mester — villanyszerelőtől az ácsmesterig, az Ön közelében
            </p>
          </div>

          {/* Search form */}
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Name / keyword search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Szakma, mester neve..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 h-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/30"
                />
              </div>
              {/* Location picker */}
              <LocationPicker value="" onChange={(c) => setCity(c)} />
            </div>

            {/* Category selector */}
            <CategorySelector
              selectedGroup={selectedGroup}
              selectedCategory={selectedCategory}
              onGroupChange={setSelectedGroup}
              onCategoryChange={setSelectedCategory}
            />

            {/* Search button */}
            <button
              className="w-full h-11 rounded-xl font-black text-sm text-white transition-all hover:brightness-110 shadow-lg flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(90deg,#f97316,#ea6c0a)" }}
            >
              <Search className="w-4 h-4" /> Keresés
            </button>
          </div>

          {/* Stats row */}
          <div className="flex justify-center gap-8 mt-6 text-center">
            {[
              { val: "2 688+", label: "regisztrált mester" },
              { val: "3", label: "főkategória" },
              { val: "24", label: "alkategória" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Active filters bar */}
          {hasFilter && (
            <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-white rounded-xl border">
              <span className="text-xs text-gray-400 font-bold">Szűrők:</span>
              {city && (
                <span className="flex items-center gap-1 bg-blue-50 text-[#1e3a8a] text-xs font-bold px-2 py-1 rounded-full border border-blue-200">
                  <MapPin className="w-3 h-3" /> {city}
                </span>
              )}
              {activeGroupData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData.bg, color: activeGroupData.color }}
                >
                  {activeGroupData.emoji} {activeGroupData.label}
                </span>
              )}
              {activeCategoryData && (
                <span
                  className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full"
                  style={{ background: activeGroupData?.color, color: "white" }}
                >
                  {activeCategoryData.emoji} {activeCategoryData.name}
                </span>
              )}
              <button
                onClick={resetFilters}
                className="ml-auto text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Összes törlése
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-black text-[#0f1f4a]">
              {isLoading ? "Betöltés..." : `${masters.length} szakembert találtunk`}
              {city && <span className="text-[#f97316]"> — {city}</span>}
            </h2>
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
              <p className="text-gray-400 text-sm mb-4">Próbáljon más helységet vagy kategóriát!</p>
              <button
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#f97316] text-white font-bold rounded-xl text-sm hover:bg-[#ea6c0a] transition-all"
              >
                Szűrők törlése
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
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
                <span>✓ Privát</span>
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
