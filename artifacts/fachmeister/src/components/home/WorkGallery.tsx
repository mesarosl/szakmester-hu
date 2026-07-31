import { useState } from "react";
import { MapPin, Star, ChevronRight } from "lucide-react";
import { Link } from "wouter";

interface WorkPhoto {
  id: number;
  title: string;
  category: string;
  city: string;
  master: string;
  rating: number;
  img: string;
  span?: "wide" | "tall" | "normal";
}

const WORK_PHOTOS: WorkPhoto[] = [
  {
    id: 1,
    title: "Kovácsoltvas díszkerítés",
    category: "Kerítésépítés",
    city: "Budapest",
    master: "Kovács Péter",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 2,
    title: "Fa lamellás kerítés",
    category: "Kerítésépítés",
    city: "Győr",
    master: "Tóth Balázs",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 3,
    title: "Modern acél kerítés kaput",
    category: "Kerítésépítés",
    city: "Pécs",
    master: "Varga Zoltán",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 4,
    title: "Nappali teljes festés",
    category: "Festés",
    city: "Miskolc",
    master: "Horváth Csaba",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 5,
    title: "Ház homlokzat felújítás",
    category: "Kőműves",
    city: "Debrecen",
    master: "Szabó Imre",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 6,
    title: "Kerámia padlóburkolat",
    category: "Burkolás",
    city: "Székesfehérvár",
    master: "Molnár Gábor",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 7,
    title: "Fürdőszoba csempe",
    category: "Burkolás",
    city: "Kecskemét",
    master: "Kiss Attila",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 8,
    title: "Konyha felújítás komplett",
    category: "Asztalos",
    city: "Győr",
    master: "Fekete László",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 9,
    title: "Tető cserepezés javítás",
    category: "Tetőfedés",
    city: "Eger",
    master: "Papp Norbert",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1591588582259-e675bd2e6088?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 10,
    title: "Villanyszerelés teljes ház",
    category: "Villanyszerelés",
    city: "Nyíregyháza",
    master: "Takács Béla",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 11,
    title: "Kert kialakítás és növényültetés",
    category: "Kertészet",
    city: "Szombathely",
    master: "Balogh Mihály",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 12,
    title: "Hévíz csővezeték csere",
    category: "Vízszerelés",
    city: "Kaposvár",
    master: "Farkas Tibor",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 13,
    title: "Gázkazán csere és bekötés",
    category: "Gázszerelés",
    city: "Sopron",
    master: "Juhász Sándor",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 14,
    title: "Terasz faszerkezet építés",
    category: "Ácsmunka",
    city: "Veszprém",
    master: "Németh Róbert",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 15,
    title: "Betonkerítés drótszövettel",
    category: "Kerítésépítés",
    city: "Zalaegerszeg",
    master: "Oláh Ferenc",
    rating: 4.6,
    img: "https://images.unsplash.com/photo-1518005020951-eccb0de0b80d?auto=format&fit=crop&w=500&q=80",
  },
];

const CATEGORY_FILTERS = ["Mind", "Kerítésépítés", "Festés", "Burkolás", "Asztalos", "Kertészet", "Villanyszerelés"];

export function WorkGallery() {
  const [active, setActive] = useState("Mind");

  const filtered =
    active === "Mind" ? WORK_PHOTOS : WORK_PHOTOS.filter((p) => p.category === active);

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
              Elvégzett munkák
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a] leading-tight">
              Referencia fotógaléria
            </h2>
            <p className="text-gray-500 mt-1.5 text-sm max-w-lg">
              Valós munkák, valós szakemberektől — kerítésépítéstől a teljes lakásfelújításig
            </p>
          </div>
          <Link href="/szakmesterek">
            <button className="hidden md:flex items-center gap-1.5 border-2 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm">
              Összes szakember <ChevronRight className="w-4 h-4" />
            </button>
          </Link>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold border transition-all duration-150 ${
                active === cat
                  ? "bg-[#f97316] text-white border-[#f97316] shadow-md shadow-orange-200"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[#f97316] hover:text-[#f97316]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-like grid */}
        <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3 space-y-3">
          {filtered.map((photo) => (
            <WorkCard key={photo.id} photo={photo} />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/szakmesterek">
            <button className="bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black px-10 py-3.5 rounded-xl transition-colors text-base shadow-lg">
              Keresse a szakembert! →
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function WorkCard({ photo }: { photo: WorkPhoto }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="break-inside-avoid mb-3 relative rounded-2xl overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={photo.img}
        alt={photo.title}
        className={`w-full object-cover transition-transform duration-500 ${hovered ? "scale-105" : "scale-100"}`}
        loading="lazy"
        style={{ display: "block" }}
      />

      {/* Gradient overlay — always visible at bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

      {/* Category pill — top left */}
      <div className="absolute top-2.5 left-2.5">
        <span className="bg-[#f97316] text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide shadow">
          {photo.category}
        </span>
      </div>

      {/* Rating — top right */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-0.5 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full">
        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
        <span className="text-[11px] font-black text-gray-800">{photo.rating.toFixed(1)}</span>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <div className="text-white font-black text-sm leading-tight line-clamp-2 mb-1.5">
          {photo.title}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-white/70 text-[11px]">
            <MapPin className="w-3 h-3 text-[#f97316]" />
            {photo.city}
          </div>
          <div className="text-white/70 text-[11px] font-semibold truncate ml-2">
            {photo.master}
          </div>
        </div>
      </div>
    </div>
  );
}
