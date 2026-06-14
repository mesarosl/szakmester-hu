import { useState } from "react";
import { Search, Clock, Tag, ChevronRight, BookOpen, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";

const CATEGORIES = [
  { label: "Villanyszerelés", emoji: "⚡" },
  { label: "Vízszerelés", emoji: "🚿" },
  { label: "Festés-mázolás", emoji: "🖌️" },
  { label: "Kőműves munkák", emoji: "🧱" },
  { label: "Ács-tetőfedés", emoji: "🏠" },
  { label: "Autójavítás", emoji: "🚗" },
  { label: "Kertészet", emoji: "🌿" },
  { label: "Takarítás", emoji: "🧹" },
  { label: "Videó & Marketing", emoji: "🎬" },
];

const ARTICLES = [
  {
    id: 1,
    title: "Hogyan válasszunk megbízható villanyszerelőt?",
    excerpt: "A villanyszerelő kiválasztásánál az engedélyeken kívül figyeljen a referenciákra és a biztosításra is. Mutatjuk a legfontosabb szempontokat!",
    category: "Villanyszerelés",
    readTime: "5 perc",
    date: "2024. május 12.",
    emoji: "⚡",
    featured: true,
    img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=800&q=80",
    color: "from-orange-500 to-amber-400",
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
    img: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-500 to-cyan-400",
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
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80",
    color: "from-purple-500 to-violet-400",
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
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
    color: "from-gray-600 to-slate-500",
  },
  {
    id: 5,
    title: "Tetőfelújítás előtt: ellenőrző lista szakértőktől",
    excerpt: "Mielőtt az ácsmesternek szólna, ezeket nézze át saját maga is! Időt és pénzt spórolhat meg.",
    category: "Ács-tetőfedés",
    readTime: "8 perc",
    date: "2024. április 20.",
    emoji: "🏠",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    color: "from-red-500 to-rose-400",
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
    img: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-600 to-cyan-500",
  },
  {
    id: 7,
    title: "Tavaszi kert előkészítése: a profi kertészek titkai",
    excerpt: "Mit kell elvégezni márciusban, hogy nyáron tökéletes legyen a kert? Lépésről lépésre, képekkel.",
    category: "Kertészet",
    readTime: "6 perc",
    date: "2024. március 10.",
    emoji: "🌿",
    featured: false,
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
    color: "from-green-500 to-emerald-400",
  },
  {
    id: 8,
    title: "10 tipp a takarékos fűtési szezonra",
    excerpt: "A gázárak emelkedésével egyre fontosabb, hogyan fűtjük az otthonunkat okosan. Szakértői tanácsok.",
    category: "Villanyszerelés",
    readTime: "7 perc",
    date: "2024. február 20.",
    emoji: "⚡",
    featured: false,
    img: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
    color: "from-orange-500 to-amber-400",
  },
  {
    id: 9,
    title: "Hogyan tisztítsuk a járólapokat profi módon?",
    excerpt: "A megfelelő tisztítószer és technika megválasztásával megduplázódhat az élettartama. Profi tippek.",
    category: "Takarítás",
    readTime: "4 perc",
    date: "2024. január 30.",
    emoji: "🧹",
    featured: false,
    img: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=800&q=80",
    color: "from-teal-500 to-cyan-400",
  },
  {
    id: 10,
    title: "Hogyan forgasson profi bemutatkozó videót egyedül, okostelefonnal?",
    excerpt: "A megbízók 73%-a megnéz legalább egy videót, mielőtt szakembert hív — derül ki a Szakmester.hu saját felméréséből. Ha nincs videód a profilodon, versenytársaid előnyt élveznek. A jó hír: nem kell kamera, stáb vagy drága szoftver. Egy modern okostelefon, egy stabilizátor és néhány alapszabály elég a meggyőző eredményhez. Ebben a cikkben megmutatjuk, milyen fényviszonyok között érdemes forgatni, hogyan állítsd be a hátteret, mit mondj az első 10 másodpercben, és hogyan szerkeszd össze 30 percen belül. Bónusz: 5 mondatból álló szkript sablon, amit azonnal használhatsz.",
    category: "Videó & Marketing",
    readTime: "8 perc",
    date: "2025. március 4.",
    emoji: "🎬",
    featured: true,
    img: "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-600 to-sky-400",
  },
  {
    id: 11,
    title: "Rövid videó vs. hosszú bemutató: melyik hoz több ügyfelet szakembereknek?",
    excerpt: "A TikTok és az Instagram Reels forradalmasította az online marketing szabályait — még a szakmunkák piacán is. Sokan gondolják, hogy egy 60 másodperces videó nem elég egy felújítási projekt bemutatásához, de az adatok mást mondanak. Az elemzések alapján a 15–45 másodperces videók 3,4-szer több profilmegtekintést generálnak, mint a 3 percnél hosszabb bemutatkozók. Ebben a cikkben megtudja, mikor éri meg rövid before-after klipet posztolni, mikor kellenek részletes oktatóvideók, hogyan ossza el a tartalmakat a különböző platformokon, és milyen időpontokban érdemes publikálni, hogy a legtöbb szakemberkereső meglássa. Konkrét adatokkal, valódi szakmester-fiókokból vett példákkal.",
    category: "Videó & Marketing",
    readTime: "10 perc",
    date: "2025. február 18.",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-700 to-indigo-500",
  },
  {
    id: 12,
    title: "5 videóötlet, ami minden szakembernek működik — napi 1 óra alatt elkészíthető",
    excerpt: "Nem kell minden nap új ötletet kitalálni a közösségi médiához. A legjobb szakember-profillal rendelkezők visszatérő tartalomtípusokat használnak — olyan formátumokat, amelyeket újra és újra el lehet készíteni, mégis mindig frissnek hatnak. Bemutatjuk az 5 legjobban teljesítő videóformátumot: (1) Before-after: a munka előtt és utána 15 másodpercben; (2) \"Ezt ne csinálja\" típusú figyelmeztető klip; (3) Szerszám bemutatás: miért érdemes profira bízni; (4) Ügyfél reakciója az elkészült munkára; (5) Egy nap a szakember életéből — time-lapse. Mindegyikhez megadjuk a pontos forgatókönyvet, a javasolt zenét, és a közzétételhez ajánlott feliratokat.",
    category: "Videó & Marketing",
    readTime: "7 perc",
    date: "2025. január 29.",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80",
    color: "from-sky-500 to-blue-400",
  },
];

export function TippekTrukkok() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = ARTICLES.filter((a) => {
    const matchSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-16 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-4">
            <BookOpen className="w-4 h-4 text-[#fbbf24]" />
            <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Szakmai Tudástár</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Tippek &amp; Trükkök</h1>
          <p className="text-blue-200 text-base mb-8 max-w-2xl mx-auto">
            Hasznos tanácsok házigazdáknak és szakembereknek egyaránt. Ismerje meg a szakma fortélyait!
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Keressen cikkek között..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 text-base rounded-2xl bg-white text-gray-900 border-none shadow-xl"
            />
          </div>
          {/* Stats */}
          <div className="flex justify-center gap-8 mt-8 text-center">
            {[
              { val: `${ARTICLES.length}+`, label: "cikk" },
              { val: "8", label: "kategória" },
              { val: "Ingyenes", label: "olvasás" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category pills ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all ${
              !activeCategory ? "bg-[#0f1f4a] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            🔍 Összes
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                activeCategory === cat.label
                  ? "bg-[#f97316] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Featured articles (large cards) ── */}
        {featured.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#f97316]" /> Kiemelt cikkek
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featured.map((article) => (
                <div
                  key={article.id}
                  className="group cursor-pointer rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 bg-white"
                >
                  {/* Photo */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={article.img}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${article.color} opacity-60`} />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#f97316] text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                        ⭐ Kiemelt
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-2">
                      <span className="text-2xl">{article.emoji}</span>
                      <span className="text-white font-bold text-xs bg-black/30 px-2 py-0.5 rounded-full">{article.category}</span>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-5">
                    <h3 className="font-black text-gray-900 text-base leading-snug mb-2 group-hover:text-[#1e3a8a] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                      <span className="flex items-center gap-1 text-[#1e3a8a] font-bold group-hover:gap-2 transition-all">
                        Elolvasom <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── All articles grid ── */}
        {rest.length > 0 && (
          <div>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4">
              {featured.length > 0 ? "További cikkek" : "Cikkek"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((article) => (
                <div
                  key={article.id}
                  className="group cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden"
                >
                  {/* Photo */}
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={article.img}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                      <span className="text-xl">{article.emoji}</span>
                      <span className="text-white text-[10px] font-bold">{article.category}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-black text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-[#1e3a8a] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-gray-500 text-xs line-clamp-2 mb-3">{article.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                      <span className="flex items-center gap-1 text-[#1e3a8a] font-semibold">
                        Olvasás <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-xl font-bold">Nincs találat</p>
            <p className="text-sm mt-2">Próbáljon más keresőszót!</p>
          </div>
        )}

        {/* ── Newsletter CTA ── */}
        <div
          className="mt-12 rounded-3xl p-8 text-white text-center"
          style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
        >
          <div className="text-4xl mb-3">📬</div>
          <h3 className="text-2xl font-black mb-2">Értesüljön az új cikkekről!</h3>
          <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
            Hetente egyszer küldünk hasznos tippeket — spammentesen, csak a lényeg.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
            <Input placeholder="email@pelda.hu" className="flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/50 rounded-xl" />
            <button className="px-6 py-2.5 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black rounded-xl transition-all shrink-0">
              Feliratkozom
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
