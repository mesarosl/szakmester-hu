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
    title: "Schmiedeeisen-Designzaun",
    category: "Zaunbau",
    city: "Wien",
    master: "Hans Müller",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 2,
    title: "Holzlamellenzaun modern",
    category: "Zaunbau",
    city: "Graz",
    master: "Klaus Weber",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 3,
    title: "Modernes Stahltor mit Automatik",
    category: "Zaunbau",
    city: "Linz",
    master: "Peter Bauer",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 4,
    title: "Komplette Wohnzimmer-Renovierung",
    category: "Malerei",
    city: "Salzburg",
    master: "Stefan Huber",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 5,
    title: "Fassadenrenovierung Einfamilienhaus",
    category: "Maurer",
    city: "München",
    master: "Josef Wagner",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 6,
    title: "Keramik-Bodenfliesen Wohnzimmer",
    category: "Fliesenleger",
    city: "Stuttgart",
    master: "Georg Fischer",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 7,
    title: "Badezimmer komplett neu gefliest",
    category: "Fliesenleger",
    city: "Innsbruck",
    master: "Martin Gruber",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 8,
    title: "Küchen-Komplettumbau mit Einbauküche",
    category: "Tischler",
    city: "Hamburg",
    master: "Thomas Richter",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 9,
    title: "Dachziegel-Sanierung nach Sturm",
    category: "Dachdeckerei",
    city: "Innsbruck",
    master: "Franz Hofer",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1591588582259-e675bd2e6088?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 10,
    title: "Elektro-Komplettsanierung Haus",
    category: "Elektroinstallation",
    city: "Berlin",
    master: "Andreas Schmidt",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 11,
    title: "Gartenneugestaltung mit Bepflanzung",
    category: "Gartenbau",
    city: "Klagenfurt",
    master: "Robert Mayer",
    rating: 5.0,
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=700&q=80",
    span: "wide",
  },
  {
    id: 12,
    title: "Warmwasser-Leitungstausch komplett",
    category: "Sanitär",
    city: "Frankfurt",
    master: "Michael Klein",
    rating: 4.9,
    img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 13,
    title: "Gasheizung Austausch & Anschluss",
    category: "Gasinstallation",
    city: "Bregenz",
    master: "Werner Brunner",
    rating: 4.7,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: 14,
    title: "Terrassenüberdachung aus Holz",
    category: "Zimmerei",
    city: "Düsseldorf",
    master: "Karl Hoffmann",
    rating: 4.8,
    img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=500&q=80",
    span: "tall",
  },
  {
    id: 15,
    title: "Betonzaun mit Maschendraht",
    category: "Zaunbau",
    city: "Wels",
    master: "Gerhard Pichler",
    rating: 4.6,
    img: "https://images.unsplash.com/photo-1518005020951-eccb0de0b80d?auto=format&fit=crop&w=500&q=80",
  },
];

const CATEGORY_FILTERS = ["Alle", "Zaunbau", "Malerei", "Fliesenleger", "Tischler", "Gartenbau", "Elektroinstallation"];

export function WorkGallery() {
  const [active, setActive] = useState("Alle");

  const filtered =
    active === "Alle" ? WORK_PHOTOS : WORK_PHOTOS.filter((p) => p.category === active);

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
              Abgeschlossene Arbeiten
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a] leading-tight">
              Referenzfoto-Galerie
            </h2>
            <p className="text-gray-500 mt-1.5 text-sm max-w-lg">
              Echte Arbeiten von echten Handwerkern — vom Zaunbau bis zur Komplettsanierung
            </p>
          </div>
          <Link href="/meister">
            <button className="hidden md:flex items-center gap-1.5 border-2 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm">
              Alle Handwerker <ChevronRight className="w-4 h-4" />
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
          <Link href="/meister">
            <button className="bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black px-10 py-3.5 rounded-xl transition-colors text-base shadow-lg">
              Handwerker finden! →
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
