import { useState } from "react";
import { MapPin, Phone, Mail, Eye, ChevronRight } from "lucide-react";
import type { Master } from "@workspace/api-client-react";

const CATEGORY_STYLES: Record<string, { emoji: string; bg: string; color: string }> = {
  "Villanyszerelő":    { emoji: "⚡", bg: "#fff7ed", color: "#c2410c" },
  "Vízszerelő":        { emoji: "🚿", bg: "#eff6ff", color: "#1d4ed8" },
  "Festő-mázoló":      { emoji: "🖌️", bg: "#faf5ff", color: "#7e22ce" },
  "Kőműves":           { emoji: "🧱", bg: "#f0fdf4", color: "#15803d" },
  "Ács-tetőfedő":      { emoji: "🪚", bg: "#fff7ed", color: "#b45309" },
  "Burkoló":           { emoji: "🪟", bg: "#f0f9ff", color: "#0369a1" },
  "Asztalos":          { emoji: "🪵", bg: "#fdf4ff", color: "#7e22ce" },
  "Gáz-fűtésszerelő": { emoji: "🔥", bg: "#fff1f2", color: "#be123c" },
  "Gipszkartonos":     { emoji: "🏗️", bg: "#f0fdf4", color: "#166534" },
  "Kertész":           { emoji: "🌿", bg: "#f0fdf4", color: "#15803d" },
  "Klímaszerelő":      { emoji: "❄️", bg: "#eff6ff", color: "#0369a1" },
  "Autószerelő":       { emoji: "🔧", bg: "#fef2f2", color: "#b91c1c" },
  "Lakatos":           { emoji: "🔩", bg: "#f1f5f9", color: "#334155" },
  "Tetőfedő":          { emoji: "🏠", bg: "#fef9c3", color: "#a16207" },
  "Informatikus":      { emoji: "💻", bg: "#f0f9ff", color: "#0c4a6e" },
};

function getCat(category: string) {
  return CATEGORY_STYLES[category] ?? { emoji: "🛠️", bg: "#f1f5f9", color: "#1e3a8a" };
}

export function MasterCard({ master }: { master: Master }) {
  const [showContact, setShowContact] = useState(false);
  const cat = getCat(master.category);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col">
      {/* Top colour strip */}
      <div className="h-1.5 rounded-t-2xl" style={{ background: cat.color }} />

      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-start gap-3">
          {/* Emoji badge */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: cat.bg }}
          >
            {cat.emoji}
          </div>
          <div className="flex-1 min-w-0">
            {/* SZAK/MESTER logo badge */}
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
            <Eye className="w-3 h-3" /> {master.views.toLocaleString("hu-HU")} megtekintés
          </span>
          <span className="ml-auto text-green-600 font-bold text-[10px] bg-green-50 px-2 py-0.5 rounded-full">
            ✓ Aktív
          </span>
        </div>

        {/* Contact reveal */}
        {showContact && (
          <div className="rounded-xl border p-3 space-y-2 text-xs" style={{ background: cat.bg, borderColor: cat.color + "30" }}>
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
      <div className="px-5 pb-5 flex gap-2">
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
        >
          Profil <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
