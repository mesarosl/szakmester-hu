import { useState } from "react";
import type React from "react";
import { MapPin, Phone, Mail, Eye, ChevronRight, Star, X, ArrowLeft, Facebook, Instagram, Globe, CheckCircle, Youtube } from "lucide-react";
import { CategoryIcon } from "@/lib/categoryIcons";
import { SiTiktok } from "react-icons/si";
import type { Master } from "@workspace/api-client-react";
import { ShareButtons } from "./ShareButtons";

function toTelHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}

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
  "Autófényező":       { emoji: "🎨", bg: "#fef2f2", color: "#b91c1c", gradient: "linear-gradient(135deg,#dc2626,#f87171)" },
  "Karosszéria":       { emoji: "🚗", bg: "#fef2f2", color: "#b91c1c", gradient: "linear-gradient(135deg,#dc2626,#f87171)" },
  "Gumiszerelő":       { emoji: "🛞", bg: "#f1f5f9", color: "#334155", gradient: "linear-gradient(135deg,#475569,#94a3b8)" },
  "Lakatos":           { emoji: "🔩", bg: "#f1f5f9", color: "#334155", gradient: "linear-gradient(135deg,#475569,#94a3b8)" },
  "Tetőfedő":          { emoji: "🏠", bg: "#fef9c3", color: "#a16207", gradient: "linear-gradient(135deg,#ca8a04,#fde047)" },
  "Informatikus":      { emoji: "💻", bg: "#f0f9ff", color: "#0c4a6e", gradient: "linear-gradient(135deg,#0369a1,#38bdf8)" },
};

/* Display localized labels while keeping the stored category identifiers intact. */
const CATEGORY_LABELS: Record<string, string> = {
  "Villanyszerelő": "Elektriker",
  "Vízszerelő": "Installateur",
  "Vízvezeték-szerelő": "Klempner",
  "Festő-mázoló": "Maler und Lackierer",
  "Kőműves": "Maurer",
  "Ács-tetőfedő": "Zimmerer und Dachdecker",
  "Burkoló": "Fliesenleger",
  "Asztalos": "Tischler",
  "Gáz-fűtésszerelő": "Gas- und Heizungsinstallateur",
  "Gipszkartonos": "Trockenbauer",
  "Kertész": "Gärtner",
  "Klímaszerelő": "Klimatechniker",
  "Autószerelő": "Kfz-Mechaniker",
  "Autófényező": "Autolackierer",
  "Karosszéria": "Karosseriebauer",
  "Gumiszerelő": "Reifendienst",
  "Lakatos": "Schlosser",
  "Tetőfedő": "Dachdecker",
  "Informatikus": "IT-Fachkraft",
};

function getCategoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category;
}

/* Group icon mapping — which main group (Haus/Auto/Sonstige) does each category belong to */
const GROUP_MAP: Record<string, { icon: string; label: string; color: string }> = {
  // Haus & Wohnung (house icon SVG rendered inline)
  "Villanyszerelő":    { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Vízszerelő":        { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Vízvezeték-szerelő":{ icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Festő-mázoló":      { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Kőműves":           { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Ács-tetőfedő":      { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Burkoló":           { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Asztalos":          { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Gáz-fűtésszerelő": { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Gipszkartonos":     { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Klímaszerelő":      { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Lakatos":           { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  "Tetőfedő":          { icon: "haz", label: "Haus & Wohnung", color: "#1e3a8a" },
  // Auto & Fahrzeug
  "Autószerelő":       { icon: "auto", label: "Auto & Fahrzeug", color: "#b91c1c" },
  "Autófényező":       { icon: "auto", label: "Auto & Fahrzeug", color: "#b91c1c" },
  "Karosszéria":       { icon: "auto", label: "Auto & Fahrzeug", color: "#b91c1c" },
  "Gumiszerelő":       { icon: "auto", label: "Auto & Fahrzeug", color: "#b91c1c" },
  // Sonstige
  "Kertész":           { icon: "egyeb", label: "Sonstige", color: "#15803d" },
  "Informatikus":      { icon: "egyeb", label: "Sonstige", color: "#15803d" },
};

/* Renders the group icon (house / car / box) as a small SVG */
function GroupIcon({ group, size = 16 }: { group: string; size?: number }) {
  if (group === "haz") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/>
        <path d="M9 21V12h6v9"/>
      </svg>
    );
  }
  if (group === "auto") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17H3v-5l2-6h14l2 6v5h-2"/>
        <circle cx="7.5" cy="17.5" r="2.5"/>
        <circle cx="16.5" cy="17.5" r="2.5"/>
        <path d="M5 12h14"/>
      </svg>
    );
  }
  // egyeb — box
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/>
      <path d="M3 8l9 5 9-5"/>
      <path d="M12 13v8"/>
    </svg>
  );
}

/* Category-specific reference photos from Unsplash */
const REFERENCE_PHOTOS: Record<string, string[]> = {
  "Villanyszerelő": [
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  ],
  "Vízszerelő": [
    "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
  ],
  "Vízvezeték-szerelő": [
    "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
  ],
  "Festő-mázoló": [
    "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
  ],
  "Kőműves": [
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=600&q=80",
  ],
  "Ács-tetőfedő": [
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  ],
  "Burkoló": [
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80",
  ],
  "Asztalos": [
    "https://images.unsplash.com/photo-1588854337221-4cf9fa96059c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  ],
  "Gáz-fűtésszerelő": [
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  ],
  "Gipszkartonos": [
    "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  ],
  "Kertész": [
    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
  ],
  "Klímaszerelő": [
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=600&q=80",
  ],
  "Autószerelő": [
    "https://images.unsplash.com/photo-1632823471565-1ecdf5c6da12?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1580274455191-1c62238fa333?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80",
  ],
};

const DEFAULT_PHOTOS = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=600&q=80",
];

function getCat(category: string) {
  return CATEGORY_STYLES[category] ?? { emoji: "🛠️", bg: "#f1f5f9", color: "#1e3a8a", gradient: "linear-gradient(135deg,#1e3a8a,#1e40af)" };
}

function getPhotos(category: string) {
  return REFERENCE_PHOTOS[category] ?? DEFAULT_PHOTOS;
}

/* ─── Full-screen detail overlay ─── */
export function MasterDetail({ master, onClose }: { master: Master; onClose: () => void }) {
  const cat = getCat(master.category);
  const categoryLabel = getCategoryLabel(master.category);
  const photos = getPhotos(master.category);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center overflow-y-auto py-8 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero gradient header */}
        <div className="relative h-56 rounded-t-3xl overflow-hidden flex items-center justify-center" style={{ background: cat.gradient }}>
          <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid meet">
            <path d="M200,20 L20,130 L60,130 L60,200 L150,200 L150,155 L250,155 L250,200 L340,200 L340,130 L380,130 Z" fill="white"/>
          </svg>
          <button onClick={onClose} className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-all">
            <X className="w-5 h-5" />
          </button>
          <button onClick={onClose} className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/30 hover:bg-black/50 text-white rounded-full px-3 py-1.5 text-sm font-semibold transition-all">
            <ArrowLeft className="w-4 h-4" /> Zurück
          </button>
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)" }}>
              <CategoryIcon label={master.category} size={40} stroke="white" strokeWidth={1.5} />
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-green-500 text-white text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Geprüfter Fachmann
              </span>
              <span className="bg-white/20 text-white text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3 fill-current text-yellow-300" /> 4.9
              </span>
            </div>
          </div>
        </div>

        <div className="px-7 pt-6 pb-8 space-y-5">
          {/* Title */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              {/* FACH/MEISTER badge */}
              <div className="inline-flex items-baseline bg-[#0f1f4a] rounded px-2 py-1">
                <span className="text-[#f97316] font-black text-sm uppercase tracking-tight">FACH</span>
                <span className="text-white font-black text-[11px] uppercase tracking-tight">MEISTER</span>
              </div>
              <span className="text-[11px] font-black px-3 py-1 rounded-full" style={{ background: cat.bg, color: cat.color }}>
                {categoryLabel}
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1 ml-auto">
                <Eye className="w-3 h-3" /> {master.views.toLocaleString("de-DE")}
              </span>
            </div>
            <h2 className="text-2xl font-black text-[#0f1f4a] leading-tight">fachmeister.eu</h2>
            <div className="flex items-center gap-1 mt-1.5 text-gray-500 text-sm">
              <MapPin className="w-4 h-4 text-[#f97316] shrink-0" />
              <span>{master.city}{(master as any).zipCode ? ` (${(master as any).zipCode})` : ""}, {master.county}</span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-[#0f1f4a] leading-relaxed text-sm font-medium italic">
              „{master.description}"
            </p>
            <p className="text-[#f97316] font-black text-sm mt-2">— fachmeister.eu</p>
          </div>

          {/* Reference photos */}
          <div>
            <h3 className="text-sm font-black text-gray-600 uppercase tracking-wider mb-3 flex items-center gap-2">
              📸 Referenzarbeiten
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {photos.map((url, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={url}
                    alt={`Referenz ${i + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Contact section */}
          <div className="rounded-2xl border-2 p-5 space-y-3" style={{ borderColor: cat.color + "40", background: cat.bg }}>
            <h3 className="font-black text-base" style={{ color: cat.color }}>📞 Direkte Kontaktdaten</h3>
            {master.phone && (
            <a
              href={toTelHref(master.phone)}
              className="flex min-h-11 items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: cat.color }}>
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Telefon</div>
                <div className="font-black text-gray-800 group-hover:text-[#f97316] transition-colors">{master.phone}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            )}
            {(master as any).whatsapp && (
            <a
              href={`https://wa.me/${((master as any).whatsapp as string).replace(/[^0-9+]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#25d366]">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">WhatsApp</div>
                <div className="font-black text-gray-800 group-hover:text-[#25d366] transition-colors">{(master as any).whatsapp}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            )}
            {(master as any).viber && (
            <a
              href={`viber://chat?number=${((master as any).viber as string).replace(/[^0-9+]/g, '')}`}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#7360f2]">
                <Phone className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Viber</div>
                <div className="font-black text-gray-800 group-hover:text-[#7360f2] transition-colors">{(master as any).viber}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            )}
            {master.email && (
            <a
              href={`mailto:${master.email}`}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: cat.color }}>
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">E-Mail</div>
                <div className="font-black text-gray-800 group-hover:text-[#f97316] transition-colors">{master.email}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            )}
            {(master as any).website && (
            <a
              href={(master as any).website as string}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: cat.color }}>
                <Globe className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">Website</div>
                <div className="font-black text-gray-800 group-hover:text-[#f97316] transition-colors">{(master as any).website}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </a>
            )}
          </div>

          {/* Social + YouTube */}
          {(master.facebook || master.instagram || master.youtube || master.tiktok) && (
          <div>
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-wider mb-3">Social Media & Videos</h3>
            <div className="grid grid-cols-2 gap-2">
              {master.facebook && (
              <a href={master.facebook} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1877f2] text-white text-sm font-bold hover:opacity-90 transition-opacity">
                <Facebook className="w-4 h-4 fill-white" /> Facebook
              </a>
              )}
              {master.instagram && (
              <a href={master.instagram} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                style={{ background: "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}>
                <Instagram className="w-4 h-4" /> Instagram
              </a>
              )}
              {master.youtube && (
              <a href={master.youtube} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#ff0000] text-white text-sm font-bold hover:opacity-90 transition-opacity">
                <Youtube className="w-4 h-4" /> YouTube
              </a>
              )}
              {master.tiktok && (
              <a href={master.tiktok} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-black text-white text-sm font-bold hover:opacity-80 transition-opacity">
                <SiTiktok className="w-3.5 h-3.5" /> TikTok
              </a>
              )}
            </div>
          </div>
          )}

          {/* Share buttons */}
          <ShareButtons
            title={`${categoryLabel} – fachmeister.eu`}
            text={`${master.description.slice(0, 120)}... | ${master.city}, ${master.county}`}
            phone={"+43 650 963 6300"}
            url={`https://www.fachmeister.eu/#/fachleute/${master.id}`}
          />

          {/* CTA */}
          <div className="rounded-2xl p-5 text-white text-center" style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}>
            <p className="font-black text-base mb-1">Den richtigen Handwerker gefunden?</p>
            <p className="text-blue-200 text-sm mb-3">Rufen Sie sofort an oder registrieren Sie sich als Handwerker!</p>
            <div className="flex gap-3 justify-center">
              <a
                href="tel:+4312345678"
                className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-6 py-2.5 rounded-xl text-sm transition-all shadow-lg"
              >
                📞 Jetzt anrufen →
              </a>
              <a
                href="/jobborse"
                className="inline-block bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all"
              >
                Inserat aufgeben →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Hervorhebungs-Border-Logik ─── */
const DAILY_VIEW_THRESHOLD = 10;

function getHighlightStyle(master: Master): React.CSSProperties {
  const hc = (master as any).highlightColor as string | null | undefined;
  if (hc === "orange") {
    return { border: "3px solid #f97316", boxShadow: "0 0 0 1px #f97316, 0 4px 20px rgba(249,115,22,0.25)" };
  }
  if (hc === "blue") {
    return { border: "3px solid #1e3a8a", boxShadow: "0 0 0 1px #1e3a8a, 0 4px 20px rgba(30,58,138,0.25)" };
  }
  const dailyViews = (master as any).dailyViews as number ?? 0;
  if (!hc && dailyViews >= DAILY_VIEW_THRESHOLD) {
    return { border: "3px solid #eab308", boxShadow: "0 0 0 1px #eab308, 0 4px 20px rgba(234,179,8,0.25)" };
  }
  return { border: "1px solid #f3f4f6" };
}

function HighlightBadge({ master }: { master: Master }) {
  const hc = (master as any).highlightColor as string | null | undefined;
  if (hc === "orange") return <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600 uppercase tracking-wide">⭐ Hervorgehoben</span>;
  if (hc === "blue") return <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 uppercase tracking-wide">💎 Premium</span>;
  const dailyViews = (master as any).dailyViews as number ?? 0;
  if (!hc && dailyViews >= DAILY_VIEW_THRESHOLD) return <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 uppercase tracking-wide">🔥 Beliebt</span>;
  return null;
}

/* ─── Kompakte Listenkarte ─── */
export function MasterCard({ master, onClick }: { master: Master; onClick?: () => void }) {
  const [showContact, setShowContact] = useState(false);
  const cat = getCat(master.category);
  const categoryLabel = getCategoryLabel(master.category);
  const grp = GROUP_MAP[master.category];
  const highlightStyle = getHighlightStyle(master);

  return (
    <div
      className="bg-white rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col cursor-pointer group"
      style={highlightStyle}
      onClick={onClick}
    >
      {/* Top colour strip — coloured by group */}
      <div className="h-1.5 rounded-t-2xl" style={{ background: grp ? grp.color : cat.color }} />

      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-start gap-3">
          {/* Dual-icon badge: profession emoji + group icon overlay */}
          <div className="relative shrink-0 group-hover:scale-110 transition-transform">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center bg-white border border-gray-100"
            >
              <CategoryIcon label={master.category} size={26} stroke="#1e3a8a" strokeWidth={1.5} />
            </div>
            {grp && (
              <div
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                style={{ background: grp.color, color: "white" }}
                title={grp.label}
              >
                <GroupIcon group={grp.icon} size={13} />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="inline-flex items-baseline gap-0 bg-[#0f1f4a] rounded px-1.5 py-0.5 mb-1">
              <span className="text-[#f97316] font-black text-[10px] uppercase tracking-tight">FACH</span>
              <span className="text-white font-black text-[8px] uppercase tracking-tight">MEISTER</span>
            </div>
            <div className="font-black text-sm text-[#0f1f4a]">fachmeister.eu</div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <MapPin className="w-3 h-3 text-[#f97316] shrink-0" />
              <span className="font-semibold truncate">{master.city}, {master.county}</span>
            </div>
          </div>
          {/* Category pill with profession emoji */}
          <span className="flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 bg-white border border-[#1e3a8a40]" style={{ color: "#1e3a8a" }}>
            <CategoryIcon label={master.category} size={12} stroke="#1e3a8a" strokeWidth={2} />
            <span>{categoryLabel}</span>
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-500 text-xs leading-relaxed line-clamp-3 flex-1">
          {master.description}
        </p>

        {/* Contact info always visible */}
        <div className="flex flex-col gap-1 text-xs">
          <a href="tel:+436509636300" className="flex items-center gap-1.5 text-[#f97316] font-bold hover:underline" onClick={(e) => e.stopPropagation()}>
            <Phone className="w-3 h-3" /> +43 650 963 6300
          </a>
          <a href="mailto:info@fachmeister.eu" className="flex items-center gap-1.5 text-[#1e3a8a] font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
            <Mail className="w-3 h-3" /> info@fachmeister.eu
          </a>
          <a href="https://www.fachmeister.eu" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-400 hover:text-[#f97316] font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
            <Globe className="w-3 h-3" /> www.fachmeister.eu
          </a>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {master.views.toLocaleString("de-DE")}</span>
          <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9</span>
          <HighlightBadge master={master} />
          <span className="ml-auto text-green-600 font-bold text-[10px] bg-green-50 px-2 py-0.5 rounded-full">✓ Aktiv</span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex gap-2" onClick={(e) => e.stopPropagation()}>
        <button
          className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl border-2 font-bold text-xs transition-all"
          style={{ background: "white", color: cat.color, borderColor: cat.color + "60" }}
          onClick={() => setShowContact(!showContact)}
        >
          <Phone className="w-3.5 h-3.5" />
          Kontakt
        </button>
        <button
          className="flex-1 flex items-center justify-center gap-1 h-9 rounded-xl font-bold text-xs text-white transition-all hover:brightness-110 shadow-sm"
          style={{ background: cat.color }}
          onClick={onClick}
        >
          Ansehen <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
