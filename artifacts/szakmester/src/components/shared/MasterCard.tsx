import { useState } from "react";
import { MapPin, Star, Eye, Globe, Phone, MessageCircle, Facebook, Instagram } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Master } from "@workspace/api-client-react";
import { Link } from "wouter";

function getCategoryInfo(category: string): { emoji: string; bg: string; ring: string } {
  const map: Record<string, { emoji: string; bg: string; ring: string }> = {
    "Villanyszerelő":      { emoji: "⚡", bg: "linear-gradient(135deg,#f97316,#fb923c)", ring: "#fed7aa" },
    "Vízszerelő":          { emoji: "🔧", bg: "linear-gradient(135deg,#0ea5e9,#38bdf8)", ring: "#bae6fd" },
    "Festő":               { emoji: "🖌️", bg: "linear-gradient(135deg,#8b5cf6,#a78bfa)", ring: "#ddd6fe" },
    "Kőműves":             { emoji: "🏗️", bg: "linear-gradient(135deg,#78716c,#a8a29e)", ring: "#e7e5e4" },
    "Ács":                 { emoji: "🔨", bg: "linear-gradient(135deg,#b45309,#d97706)", ring: "#fde68a" },
    "Burkoló":             { emoji: "🏠", bg: "linear-gradient(135deg,#dc6b19,#f97316)", ring: "#fed7aa" },
    "Kertész":             { emoji: "🌿", bg: "linear-gradient(135deg,#16a34a,#22c55e)", ring: "#bbf7d0" },
    "Autószerelő":         { emoji: "🚗", bg: "linear-gradient(135deg,#1e3a8a,#2563eb)", ring: "#bfdbfe" },
    "Gáz-fűtésszerelő":   { emoji: "🔥", bg: "linear-gradient(135deg,#dc2626,#ef4444)", ring: "#fecaca" },
    "Asztalos":            { emoji: "🪵", bg: "linear-gradient(135deg,#92400e,#b45309)", ring: "#fde68a" },
    "Gépész":              { emoji: "⚙️", bg: "linear-gradient(135deg,#374151,#6b7280)", ring: "#e5e7eb" },
    "Tetőfedő":            { emoji: "🏚️", bg: "linear-gradient(135deg,#4f46e5,#6366f1)", ring: "#c7d2fe" },
  };
  return map[category] ?? { emoji: "🛠️", bg: "linear-gradient(135deg,#1e3a8a,#1e40af)", ring: "#bfdbfe" };
}

function CategoryHouseIcon({ category }: { category: string }) {
  const { emoji, bg } = getCategoryInfo(category);
  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden" style={{ background: bg }}>
      {/* Big ghost house in the background */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.12]"
        viewBox="0 0 240 180"
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          d="M120,12 L8,88 L40,88 L40,168 L96,168 L96,118 L144,118 L144,168 L200,168 L200,88 L232,88 Z"
          fill="white"
        />
        {/* Door */}
        <rect x="104" y="118" width="32" height="50" rx="16" fill="white" opacity="0.6" />
        {/* Window left */}
        <rect x="52" y="104" width="28" height="24" rx="4" fill="white" opacity="0.5" />
        {/* Window right */}
        <rect x="160" y="104" width="28" height="24" rx="4" fill="white" opacity="0.5" />
      </svg>

      {/* Centered icon: outer ring → inner ring → emoji */}
      <div className="relative z-10 flex items-center justify-center">
        <div
          className="w-[76px] h-[76px] rounded-full flex items-center justify-center"
          style={{ background: "rgba(255,255,255,0.18)", border: "2.5px solid rgba(255,255,255,0.45)" }}
        >
          <div
            className="w-[56px] h-[56px] rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.28)", border: "2.5px solid rgba(255,255,255,0.60)" }}
          >
            <span className="text-[28px] leading-none select-none">{emoji}</span>
          </div>
        </div>
      </div>

      {/* Category label ribbon at bottom */}
      <div className="absolute bottom-0 left-0 right-0 py-1.5 px-3 text-center"
           style={{ background: "rgba(0,0,0,0.30)", backdropFilter: "blur(4px)" }}>
        <span className="text-white text-[11px] font-black uppercase tracking-wider">{category}</span>
      </div>
    </div>
  );
}

export function MasterCard({ master }: { master: Master }) {
  const [showContact, setShowContact] = useState(false);
  const { ring } = getCategoryInfo(master.category);

  return (
    <div
      className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col"
      style={{ border: `1.5px solid ${ring}` }}
    >
      {/* Header image / avatar */}
      <div className="h-48 relative overflow-hidden">
        {master.image ? (
          <>
            <img
              src={master.image}
              alt={master.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* dark overlay on hover */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
          </>
        ) : (
          <CategoryHouseIcon category={master.category} />
        )}

        {/* Rating badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-md text-sm font-bold text-amber-500 border border-amber-100">
          <Star className="w-3.5 h-3.5 fill-current" />
          <span>4.9</span>
        </div>

        {/* Verified badge */}
        <div className="absolute top-3 left-3 bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide shadow">
          ✓ Ellenőrzött
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-black text-[#0f1f4a] line-clamp-1 group-hover:text-[#1e3a8a] transition-colors">
          {master.name}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#f97316]" />
          <span className="line-clamp-1">{master.city}, {master.county} megye</span>
        </div>

        {/* Social + web links */}
        <div className="mt-4 flex items-center gap-1.5">
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-[#1877f2] flex items-center justify-center hover:opacity-85 transition-opacity shadow-sm"
            title="Facebook"
          >
            <Facebook className="w-4 h-4 text-white fill-white" />
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-85 transition-opacity shadow-sm"
            style={{ background: "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}
            title="Instagram"
          >
            <Instagram className="w-4 h-4 text-white" />
          </a>
          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-black flex items-center justify-center hover:opacity-80 transition-opacity shadow-sm"
            title="TikTok"
          >
            <SiTiktok className="w-3.5 h-3.5 text-white" />
          </a>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-[#1e3a8a] flex items-center justify-center hover:bg-[#1e40af] transition-colors shadow-sm"
            title="Weboldal"
          >
            <Globe className="w-4 h-4 text-white" />
          </a>
          <div className="ml-auto flex items-center gap-1 text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full border">
            <Eye className="w-3 h-3" />
            <span>{master.views.toLocaleString("hu-HU")}</span>
          </div>
        </div>

        {/* Contact drawer */}
        {showContact && (
          <div className="mt-3 p-3.5 bg-blue-50 rounded-xl border border-blue-100 space-y-2">
            <div className="text-[11px] font-black text-[#1e3a8a] uppercase tracking-wider mb-1">Direkt kapcsolat:</div>
            <a
              href="tel:+36306547123"
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#f97316] transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#f97316]/10 flex items-center justify-center">
                <Phone className="w-3.5 h-3.5 text-[#f97316]" />
              </div>
              0630 654 7123
            </a>
            <a
              href="mailto:info@szakmester.hu"
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#f97316] transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#f97316]/10 flex items-center justify-center">
                <MessageCircle className="w-3.5 h-3.5 text-[#f97316]" />
              </div>
              Üzenet küldése
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 mt-auto flex gap-2.5">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 border-[#1e3a8a]/30 text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold text-xs h-9 transition-colors"
          onClick={() => setShowContact(!showContact)}
        >
          <Phone className="w-3.5 h-3.5 mr-1" />
          {showContact ? "Bezárás" : "Kapcsolat"}
        </Button>
        <Link href={`/szakmesterek/${master.id}`} className="flex-1">
          <Button
            size="sm"
            className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-xs h-9 shadow-md shadow-orange-200"
          >
            Profil →
          </Button>
        </Link>
      </div>
    </div>
  );
}
