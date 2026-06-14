import { useState } from "react";
import { Search, Clock, Tag, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const CATEGORIES = ["Villanyszerelés", "Vízszerelés", "Festés-mázolás", "Kőműves munkák", "Ács-tetőfedés", "Autójavítás", "Kertészet", "Takarítás"];

const ARTICLES = [
  {
    id: 1,
    title: "Hogyan válasszunk megbízható villanyszerelőt?",
    excerpt: "A villanyszerelő kiválasztásánál az engedélyeken kívül figyeljen a referenciákra és a biztosításra is.",
    category: "Villanyszerelés",
    readTime: "5 perc",
    date: "2024. május 12.",
    emoji: "⚡",
    featured: true,
  },
  {
    id: 2,
    title: "5 jel, hogy a csap cseréjén túl nagyobb problémája van",
    excerpt: "Ha a csap cseréje után sem szűnik meg a nyomásesés, érdemes az egész vízrendszert átvizsgálni.",
    category: "Vízszerelés",
    readTime: "4 perc",
    date: "2024. május 8.",
    emoji: "🚿",
    featured: false,
  },
  {
    id: 3,
    title: "Festés előtt: minden amit tudni kell az alapozásról",
    excerpt: "A jó festés titka az alapozás. Nézze meg, mikor és mivel érdemes alapozni különböző felületeken.",
    category: "Festés-mázolás",
    readTime: "6 perc",
    date: "2024. május 3.",
    emoji: "🖌️",
    featured: true,
  },
  {
    id: 4,
    title: "Repedések a falon: mikor kell aggódni?",
    excerpt: "Nem minden repedés jelent statikai problémát. Mutatjuk, melyik az, amin érdemes dolgozni és mikor kell szakembert hívni.",
    category: "Kőműves munkák",
    readTime: "7 perc",
    date: "2024. április 28.",
    emoji: "🧱",
    featured: false,
  },
  {
    id: 5,
    title: "Tetőfelújítás előtt: ellenőrző lista",
    excerpt: "Mielőtt az ácsmesternek szólna, ezeket nézze át saját maga is! Időt és pénzt spórolhat meg.",
    category: "Ács-tetőfedés",
    readTime: "8 perc",
    date: "2024. április 20.",
    emoji: "🏠",
    featured: false,
  },
  {
    id: 6,
    title: "Autójavítás: mit csinálhat saját maga és mit bízzon szakemberre?",
    excerpt: "Kerékcsere, olajcsere – ezeket még megpróbálhatja. De az ABS és a fékrendszer már nem az Ön asztala.",
    category: "Autójavítás",
    readTime: "5 perc",
    date: "2024. április 15.",
    emoji: "🚗",
    featured: true,
  },
];

export function TippekTrukkok() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = ARTICLES.filter((a) => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-black mb-4">Tippek &amp; Trükkök</h1>
          <p className="text-blue-200 text-lg mb-8 max-w-2xl mx-auto">
            Hasznos tanácsok házigazdáknak és szakembereknek egyaránt. 
            Ismerje meg a szakma fortélyait!
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Keressen cikkek között..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 text-base rounded-full bg-white text-gray-900 border-none shadow-lg"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              !activeCategory ? "bg-[#1e3a8a] text-white" : "bg-white text-gray-600 border hover:border-[#1e3a8a]"
            }`}
          >
            Összes
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activeCategory === cat ? "bg-[#1e3a8a] text-white" : "bg-white text-gray-600 border hover:border-[#1e3a8a]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <div
              key={article.id}
              className={`bg-white rounded-xl shadow-sm border hover:shadow-md transition-all cursor-pointer group overflow-hidden ${
                article.featured ? "ring-2 ring-[#f97316]" : ""
              }`}
            >
              {article.featured && (
                <div className="bg-[#f97316] text-white text-xs font-bold uppercase tracking-widest px-4 py-1 text-center">
                  Kiemelt cikk
                </div>
              )}
              <div className="p-6">
                <div className="text-4xl mb-4">{article.emoji}</div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-blue-50 text-[#1e3a8a] text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {article.category}
                  </span>
                  <span className="text-gray-400 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {article.readTime}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#1e3a8a] transition-colors leading-tight">
                  {article.title}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-4">{article.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{article.date}</span>
                  <span className="flex items-center gap-1 text-[#1e3a8a] font-semibold group-hover:gap-2 transition-all">
                    Olvasás <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-xl font-semibold">Nincs találat</p>
            <p className="text-sm mt-2">Próbáljon más keresőszót!</p>
          </div>
        )}
      </div>
    </div>
  );
}
