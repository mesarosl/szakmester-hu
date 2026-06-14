import { useState } from "react";
import { MapPin, Phone, Mail, Eye, ChevronRight, Star, X, ArrowLeft, Facebook, Instagram, Globe, CheckCircle } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import type { Master } from "@workspace/api-client-react";

const CATEGORY_STYLES: Record<string, { emoji: string; bg: string; color: string; gradient: string }> = {
  "Villanyszerelő":    { emoji: "⚡", bg: "#fff7ed", color: "#c2410c", gradient: "linear-gradient(135deg,#f97316,#fb923c)" },
  "Vízszerelő":        { emoji: "🚿", bg: "#eff6ff", color: "#1d4ed8", gradient: "linear-gradient(135deg,#0ea5e9,#38bdf8)" },
  "Vízvezeték-szerelő":{ emoji: "🔧", bg: "#eff6ff", color: "#1d4ed8", gradient: "linear-gradient(135deg,#0ea5e9,#38bdf8)" },
  "Festő-mázoló":      { emoji: "🖌️", bg: "#faf5ff", color: "#7e22ce", gradient: "linear-gradient(135deg,#8b5cf6,#a78bfa)" },
  "Kőműves":           { emoji: "🧱", bg: "#f0fdf4", color: "#15803d", gradient: "linear-gradient(135deg,#16a34a,#22c55e)" },
  "Ács-tetőfedő":      { emoji: "🪚", bg: "#fff7ed", color: "#b45309", gradient: "linear-gradient(135deg,#d97706,#fbbf24)" },
  "Burkoló":           { emoji: "🪟", bg: "#f0f9ff", color: "#0369a1", gradient: "linear-gradient(135deg,#0284c7,#38bdf8)" },
  "Asztalos":          { emoji: "🪵", bg: "#fdf4ff", color: "#7e22ce", gradient: "linear-gradient(135deg,#9333ea,#c084fc)" },
  "Gáz-fűtésszerelő": { emoji: "🔥", bg: "#fff1f2", color: "#be123c", gradient: "linear-gradient(135deg,#dc2626,#f87171)" },
  "Gipszkartonos":     { emoji: "🏗️", bg: "#f0fdf4", color: "#166534", gradient: "linear-gradient(135deg,#15803d,#4ade80)" },
  "Kertész":           { emoji: "🌿", bg: "#f0fdf4", color: "#15803d", gradient: "linear-gradient(135deg,#16a34a,#86efac)" },
  "Klímaszerelő":      { emoji: "❄️", bg: "#eff6ff", color: "#0369a1", gradient: "linear-gradient(135deg,#0284c7,#7dd3fc)" },
  "Autószerelő":       { emoji: "🔧", bg: "#fef2f2", color: "#b91c1c", gradient: "linear-gradient(135deg,#dc2626,#f87171)" },
  "Lakatos":           { emoji: "🔩", bg: "#f1f5f9", color: "#334155", gradient: "linear-gradient(135deg,#475569,#94a3b8)" },
  "Tetőfedő":          { emoji: "🏠", bg: "#fef9c3", color: "#a16207", gradient: "linear-gradient(135deg,#ca8a04,#fde047)" },
  "Informatikus":      { emoji: "💻", bg: "#f0f9ff", color: "#0c4a6e", gradient: "linear-gradient(135deg,#0369a1,#38bdf8)" },
};

function getCat(category: string) {
  return CATEGORY_STYLES[category] ?? { emoji: "🛠️", bg: "#f1f5f9", color: "#1e3a8a", gradient: "linear-gradient(135deg,#1e3a8a,#1e40af)" };
}

/* ─── Full-screen detail overlay (like TippekTrukkok ArticleDetail) ─── */
export function MasterDetail({ master, onClose }: { master: Master; onClose: () => void }) {
  const cat = getCat(master.category);
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center overflow-y-auto py-8 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero gradient header */}
        <div className="relative h-56 rounded-t-3xl overflow-hidden flex items-center justify-center" style={{ background: cat.gradient }}>
          {/* Ghost house SVG background */}
          <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid meet">
            <path d="M200,20 L20,130 L60,130 L60,200 L150,200 L150,155 L250,155 L250,200 L340,200 L340,130 L380,130 Z" fill="white"/>
          </svg>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/30 hover:bg-black/50 text-white rounded-full px-3 py-1.5 text-sm font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Vissza
          </button>

          {/* Emoji + verified */}
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-lg" style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)" }}>
              {cat.emoji}
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-green-500 text-white text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Ellenőrzött mester
              </span>
              <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3 fill-current text-yellow-300" /> 4.9
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-7 pt-6 pb-8 space-y-5">
          {/* Title + category */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-[11px] font-black px-3 py-1 rounded-full"
                style={{ background: cat.bg, color: cat.color }}
              >
                {master.category}
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Eye className="w-3 h-3" /> {master.views.toLocaleString("hu-HU")} megtekintés
              </span>
            </div>
            <h2 className="text-2xl font-black text-[#0f1f4a] leading-tight">{master.name}</h2>
            <div className="flex items-center gap-1 mt-1.5 text-gray-500 text-sm">
              <MapPin className="w-4 h-4 text-[#f97316] shrink-0" />
              <span>{master.city}, {master.county} megye</span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-gray-700 leading-relaxed text-sm">{master.description}</p>
          </div>

          {/* Contact section */}
          <div className="rounded-2xl border-2 p-5 space-y-3" style={{ borderColor: cat.color + "40", background: cat.bg }}>
            <h3 className="font-black text-base" style={{ color: cat.color }}>📞 Közvetlen elérhetőség</h3>
            <a
              href={`tel:${master.phone ?? "+36306547123"}`}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: cat.color }}>
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Telefon</div>
                <div className="font-black text-gray-800 group-hover:text-[#f97316] transition-colors">
                  {master.phone ?? "+36 30 654 7123"}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            <a
              href={`mailto:${master.email ?? "info@szakmester.hu"}`}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: cat.color }}>
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Email</div>
                <div className="font-black text-gray-800 group-hover:text-[#f97316] transition-colors">
                  {master.email ?? "info@szakmester.hu"}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
          </div>

          {/* Social links */}
          <div>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-3">Közösségi média</h3>
            <div className="flex gap-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1877f2] text-white text-sm font-bold hover:opacity-90 transition-opacity">
                <Facebook className="w-4 h-4 fill-white" /> Facebook
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                style={{ background: "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}>
                <Instagram className="w-4 h-4" /> Instagram
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:opacity-80 transition-opacity">
                <SiTiktok className="w-3.5 h-3.5" /> TikTok
              </a>
            </div>
          </div>

          {/* CTA */}
          <div className="rounded-2xl p-5 text-white text-center" style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}>
            <p className="font-black text-base mb-1">Megtalálta a megfelelő szakembert?</p>
            <p className="text-blue-200 text-sm mb-3">Hívja fel azonnal vagy küldjön üzenetet!</p>
            <a
              href={`tel:${master.phone ?? "+36306547123"}`}
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl text-sm transition-all shadow-lg"
            >
              📞 Hívás most →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Compact list card (Munkabörze stílus) ─── */
export function MasterCard({ master, onClick }: { master: Master; onClick?: () => void }) {
  const [showContact, setShowContact] = useState(false);
  const cat = getCat(master.category);

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col cursor-pointer group"
      onClick={onClick}
    >
      {/* Top colour strip */}
      <div className="h-1.5 rounded-t-2xl" style={{ background: cat.color }} />

      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-start gap-3">
          {/* Emoji badge */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform"
            style={{ background: cat.bg }}
          >
            {cat.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-baseline gap-0 bg-[#0f1f4a] rounded px-1.5 py-0.5 mb-1">
              <span className="text-[#f97316] font-black text-[10px] uppercase tracking-tight">SZAK</span>
              <span className="text-white font-black text-[8px] uppercase tracking-tight">MESTER</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <MapPin className="w-3 h-3 text-[#f97316] shrink-0" />
              <span className="font-semibold truncate">{master.city}, {master.county}</span>
            </div>
          </div>
          {/* Category pill */}
          <span
            className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0"
            style={{ background: cat.bg, color: cat.color }}
          >
            {master.category}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-500 text-xs leading-relaxed line-clamp-3 flex-1">
          {master.description}
        </p>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> {master.views.toLocaleString("hu-HU")}
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9
          </span>
          <span className="ml-auto text-green-600 font-bold text-[10px] bg-green-50 px-2 py-0.5 rounded-full">
            ✓ Aktív
          </span>
        </div>

        {/* Contact reveal */}
        {showContact && (
          <div
            className="rounded-xl border p-3 space-y-2 text-xs"
            style={{ background: cat.bg, borderColor: cat.color + "30" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-black uppercase tracking-wider text-[10px]" style={{ color: cat.color }}>
              Közvetlen elérhetőség:
            </div>
            <a
              href={`tel:${master.phone ?? "+36306547123"}`}
              className="flex items-center gap-2 font-semibold text-gray-700 hover:text-[#f97316] transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#f97316]/15 flex items-center justify-center">
                <Phone className="w-3 h-3 text-[#f97316]" />
              </div>
              {master.phone ?? "+36 30 654 7123"}
            </a>
            <a
              href={`mailto:${master.email ?? "info@szakmester.hu"}`}
              className="flex items-center gap-2 font-semibold text-gray-700 hover:text-[#f97316] transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#f97316]/15 flex items-center justify-center">
                <Mail className="w-3 h-3 text-[#f97316]" />
              </div>
              {master.email ?? "info@szakmester.hu"}
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex gap-2" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setShowContact(!showContact)}
          className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl border-2 font-bold text-xs transition-all"
          style={showContact
            ? { background: cat.color, color: "white", borderColor: cat.color }
            : { background: "white", color: cat.color, borderColor: cat.color + "50" }
          }
        >
          <Phone className="w-3.5 h-3.5" />
          {showContact ? "Bezárás" : "Kapcsolat"}
        </button>
        <button
          className="flex-1 flex items-center justify-center gap-1 h-9 rounded-xl font-bold text-xs text-white transition-all hover:brightness-110 shadow-sm"
          style={{ background: cat.color }}
          onClick={onClick}
        >
          Profil <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
