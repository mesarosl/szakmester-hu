import { useState, useRef } from "react";
import { szApi, type SzMaster, type SzJob } from "../lib/api";

// ── LIGHTBOX ─────────────────────────────────────────────────────────────────
export function Lightbox({ images, index, onClose }: { images: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index);
  return (
    <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center" onClick={onClose}>
      <div className="relative max-w-4xl max-h-full p-4" onClick={e => e.stopPropagation()}>
        <img src={images[cur]} alt=""
          className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" />
        <div className="flex items-center justify-center gap-3 mt-4">
          {images.length > 1 && images.map((_, i) => (
            <button key={i} onClick={() => setCur(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === cur ? "bg-white scale-125" : "bg-white/40"}`} />
          ))}
        </div>
        <div className="absolute top-2 right-2 flex gap-2">
          <a href={images[cur]} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
            className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">
            🔗 Megnyitás
          </a>
          <button onClick={onClose}
            className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">
            ✕
          </button>
        </div>
        {images.length > 1 && cur > 0 && (
          <button onClick={e => { e.stopPropagation(); setCur(c => c - 1); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">‹</button>
        )}
        {images.length > 1 && cur < images.length - 1 && (
          <button onClick={e => { e.stopPropagation(); setCur(c => c + 1); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">›</button>
        )}
      </div>
    </div>
  );
}

// ── IMAGE STRIP ───────────────────────────────────────────────────────────────
export function ImageStrip({ images, onLightbox }: { images: string[]; onLightbox: (i: number) => void }) {
  if (images.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3 mb-1">
      {images.map((img, i) => (
        <button key={i} onClick={() => onLightbox(i)} className="relative group focus:outline-none">
          <img src={img} alt={`kép ${i + 1}`}
            className="w-32 h-32 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow cursor-zoom-in"
            onError={e => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Crect width='128' height='128' fill='%23f1f5f9'/%3E%3Ctext x='64' y='68' text-anchor='middle' fill='%2394a3b8' font-size='11'%3E❌ Hiba%3C/text%3E%3C/svg%3E"; }} />
          <span className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">🔍</span>
          </span>
        </button>
      ))}
    </div>
  );
}

// ── UPLOAD BUTTON ─────────────────────────────────────────────────────────────
export function UploadButton({ label, onUpload, multiple = false, size = "sm" }: {
  label: string; onUpload: (files: File[]) => Promise<void>; multiple?: boolean; size?: "sm" | "md";
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    try {
      await onUpload(files);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  const cls = size === "sm"
    ? "px-2.5 py-1 text-xs rounded-lg"
    : "px-3 py-1.5 text-sm rounded-lg";

  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handle} />
      <button onClick={() => ref.current?.click()} disabled={busy}
        className={`flex items-center gap-1.5 font-bold border transition-all disabled:opacity-50 ${cls} ${
          done ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-foreground border-border hover:bg-primary/10 hover:border-primary"
        }`}>
        {busy ? "⏳" : done ? "✓ Kész!" : `📤 ${label}`}
      </button>
    </>
  );
}

// ── KATEGÓRIA STÍLUSOK ────────────────────────────────────────────────────────
const CAT_STYLES: Record<string, { emoji: string; color: string; bg: string; grad: string }> = {
  "Villanyszerelő":     { emoji: "⚡", color: "#c2410c", bg: "#fff7ed", grad: "135deg,#f97316,#fb923c" },
  "Vízszerelő":         { emoji: "🚿", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Vízvezetékszerelő":  { emoji: "🔧", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Vízvezeték-szerelő": { emoji: "🔧", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Gázszerelő-fűtésszerelő": { emoji: "🔥", color: "#be123c", bg: "#fff1f2", grad: "135deg,#dc2626,#f87171" },
  "Festő-mázolő":       { emoji: "🖌️", color: "#7e22ce", bg: "#faf5ff", grad: "135deg,#8b5cf6,#a78bfa" },
  "Festő-mázoló":       { emoji: "🖌️", color: "#7e22ce", bg: "#faf5ff", grad: "135deg,#8b5cf6,#a78bfa" },
  "Kőműves":            { emoji: "🧱", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#22c55e" },
  "Ács-tetőfedő":       { emoji: "🪚", color: "#b45309", bg: "#fff7ed", grad: "135deg,#d97706,#fbbf24" },
  "Burkoló":            { emoji: "🪟", color: "#0369a1", bg: "#f0f9ff", grad: "135deg,#0284c7,#38bdf8" },
  "Burkoló-csempéző":   { emoji: "🪟", color: "#0369a1", bg: "#f0f9ff", grad: "135deg,#0284c7,#38bdf8" },
  "Asztalos":           { emoji: "🪵", color: "#7e22ce", bg: "#fdf4ff", grad: "135deg,#9333ea,#c084fc" },
  "Gipszkartonos":      { emoji: "🏗️", color: "#166534", bg: "#f0fdf4", grad: "135deg,#15803d,#4ade80" },
  "Gipszkartonozó":     { emoji: "📐", color: "#166534", bg: "#f0fdf4", grad: "135deg,#15803d,#4ade80" },
  "Kertész":            { emoji: "🌿", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#86efac" },
  "Kertész-tájrendező": { emoji: "🌿", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#86efac" },
  "Klímaszerelő":       { emoji: "❄️", color: "#0369a1", bg: "#eff6ff", grad: "135deg,#0284c7,#7dd3fc" },
  "Klíma-hőszivattyú":  { emoji: "❄️", color: "#0369a1", bg: "#eff6ff", grad: "135deg,#0284c7,#7dd3fc" },
  "Autószerelő":        { emoji: "🔧", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Autófényező-karosszériás": { emoji: "🎨", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Tetőfedő":           { emoji: "🏠", color: "#a16207", bg: "#fef9c3", grad: "135deg,#ca8a04,#fde047" },
  "Informatikus":       { emoji: "💻", color: "#0c4a6e", bg: "#f0f9ff", grad: "135deg,#0369a1,#38bdf8" },
  "Informatikus-webfejlesztő": { emoji: "💻", color: "#0c4a6e", bg: "#f0f9ff", grad: "135deg,#0369a1,#38bdf8" },
  "Fodrász":            { emoji: "✂️", color: "#7e22ce", bg: "#fdf4ff", grad: "135deg,#9333ea,#c084fc" },
  "Kutyaszalon-állatgondozás": { emoji: "🐕", color: "#854d0e", bg: "#fefce8", grad: "135deg,#ca8a04,#fde047" },
};
export function getCatStyle(cat: string) {
  return CAT_STYLES[cat] ?? { emoji: "🛠️", color: "#1e3a8a", bg: "#f1f5f9", grad: "135deg,#1e3a8a,#1e40af" };
}

// ── MASTER PREVIEW MODAL ──────────────────────────────────────────────────────
export function MasterPreviewModal({ master, onClose, onRefresh, onEdit }: {
  master: SzMaster; onClose: () => void; onRefresh?: () => void; onEdit?: () => void;
}) {
  const cat = getCatStyle(master.category);
  const [lb, setLb] = useState<number | null>(null);
  const imgs = master.image ? [master.image] : [];

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative my-auto" onClick={e => e.stopPropagation()}>
        {/* Fejléc */}
        <div className="relative h-52 rounded-t-3xl overflow-hidden flex items-center justify-center"
          style={{ background: `linear-gradient(${cat.grad})` }}>
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            {onEdit && (
              <button onClick={onEdit}
                className="bg-amber-400 hover:bg-amber-300 text-amber-900 rounded-full px-3 py-1.5 text-sm font-bold">
                ✏️ Szerkesztés
              </button>
            )}
            <button onClick={onClose}
              className="bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-bold">
              ✕ Bezárás
            </button>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-3">
            {master.image ? (
              <button onClick={() => setLb(0)} className="group">
                <img src={master.image} alt={master.name}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white/60 shadow-xl cursor-zoom-in group-hover:opacity-90 transition-opacity" />
              </button>
            ) : (
              <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl shadow-xl"
                style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)" }}>
                {cat.emoji}
              </div>
            )}
            <div className="text-center">
              <span className="bg-black/30 text-white/90 text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                #{master.id} · {master.category}
              </span>
            </div>
          </div>
          {/* Watermark */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
            <span className="bg-amber-400/90 text-amber-900 text-[10px] font-black px-3 py-1 rounded-full">
              👁️ ADMIN ELŐNÉZET — ahogy az oldalon jelenik meg
            </span>
          </div>
        </div>

        <div className="px-6 pt-5 pb-7 space-y-4">
          {/* Cím + badge */}
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <div className="inline-flex items-baseline bg-[#0f1f4a] rounded px-2 py-0.5">
                <span className="text-[#f97316] font-black text-xs">SZAK</span>
                <span className="text-white font-black text-[10px]">MESTER</span>
              </div>
              <span className="text-xs font-black px-2.5 py-1 rounded-full"
                style={{ background: cat.bg, color: cat.color }}>
                {cat.emoji} {master.category}
              </span>
              {master.isApproved
                ? <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">✅ Aktív</span>
                : <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-full">⏳ Várakozó</span>}
            </div>
            <h2 className="text-2xl font-black text-[#0f1f4a]">{master.name}</h2>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
              📍 {master.city}, {master.county}{master.zipCode ? ` (${master.zipCode})` : ""}
            </p>
          </div>

          {/* Kép + feltöltés */}
          <div>
            {imgs.length > 0 ? (
              <>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">📸 Profilkép / Logó</p>
                <ImageStrip images={imgs} onLightbox={i => setLb(i)} />
              </>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-sm text-muted-foreground">
                <span className="text-2xl">🖼️</span>
                <span>Nincs feltöltve profilkép / logó</span>
              </div>
            )}
            <div className="mt-2">
              <UploadButton label="Kép feltöltése" size="sm"
                onUpload={async files => {
                  await szApi.uploadMasterImage(master.id, files[0]!);
                  onRefresh?.();
                  onClose();
                }} />
            </div>
          </div>

          {/* Bemutatkozás */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wide mb-2">Bemutatkozás</p>
            <p className="text-[#0f1f4a] text-sm leading-relaxed">„{master.description}"</p>
          </div>

          {/* Kontakt */}
          <div className="rounded-2xl border-2 p-4 space-y-1.5"
            style={{ borderColor: cat.color + "40", background: cat.bg }}>
            <p className="font-black text-sm mb-2" style={{ color: cat.color }}>📞 Elérhetőség</p>
            {master.phone && <p className="text-sm font-bold text-gray-800">☎ {master.phone}</p>}
            {master.email && <p className="text-sm text-gray-700">✉ {master.email}</p>}
            {master.whatsapp && <p className="text-sm text-gray-700">💬 WhatsApp: {master.whatsapp}</p>}
            {master.viber && <p className="text-sm text-gray-700">📱 Viber: {master.viber}</p>}
          </div>

          {/* Social */}
          {(master.facebook || master.instagram || master.tiktok || master.youtube || master.website) && (
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Közösségi média</p>
              <div className="flex flex-wrap gap-2">
                {master.facebook && <a href={master.facebook} target="_blank" rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#1877f2] text-white text-xs font-bold">📘 Facebook</a>}
                {master.instagram && <a href={master.instagram} target="_blank" rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl text-white text-xs font-bold"
                  style={{ background: "linear-gradient(135deg,#f09433,#dc2743,#bc1888)" }}>📸 Instagram</a>}
                {master.tiktok && <a href={master.tiktok} target="_blank" rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-bold">🎵 TikTok</a>}
                {master.youtube && <a href={master.youtube} target="_blank" rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold">▶ YouTube</a>}
                {master.website && <a href={master.website} target="_blank" rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-gray-700 text-white text-xs font-bold">🌐 Weboldal</a>}
              </div>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
            ↑ Így jelenik meg a <strong>szakmester.hu</strong> oldalon ↑
          </p>
        </div>
      </div>
      {lb !== null && imgs.length > 0 && (
        <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />
      )}
    </div>
  );
}

// ── JOB PREVIEW MODAL ─────────────────────────────────────────────────────────
export function JobPreviewModal({ job, onClose, onRefresh, onEdit }: {
  job: SzJob; onClose: () => void; onRefresh?: () => void; onEdit?: () => void;
}) {
  const [lb, setLb] = useState<number | null>(null);

  function fmtDate(d: string | null | undefined) {
    if (!d) return "—";
    return new Date(d).toLocaleString("hu-HU", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative my-auto" onClick={e => e.stopPropagation()}>
        {/* Fejléc */}
        <div className="rounded-t-3xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-6 relative">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {onEdit && (
              <button onClick={onEdit}
                className="bg-amber-400 hover:bg-amber-300 text-amber-900 rounded-full px-3 py-1.5 text-sm font-bold">
                ✏️ Szerkesztés
              </button>
            )}
            <button onClick={onClose}
              className="bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">
              ✕ Bezárás
            </button>
          </div>
          <div className="mb-2 flex items-center gap-2">
            <span className="bg-amber-400/90 text-amber-900 text-[10px] font-black px-3 py-1 rounded-full">
              👁️ ADMIN ELŐNÉZET
            </span>
            {job.approvedAt
              ? <span className="bg-green-400/20 text-green-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-400/30">✅ Jóváhagyva</span>
              : <span className="bg-yellow-400/20 text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-yellow-400/30">⏳ Várakozó</span>}
          </div>
          <h2 className="text-xl font-black text-white">{job.title}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-blue-200 text-sm">
            <span>📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
            <span>📂 {job.category}</span>
            <span>🗓️ Feladva: {fmtDate(job.createdAt)}</span>
          </div>
        </div>

        <div className="px-6 pt-5 pb-7 space-y-4">
          {/* Képek LEGELÖL ha vannak */}
          {job.images.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                <span>⚠️</span>
                <span className="text-xs font-bold text-amber-800">
                  Ellenőrizd a képeket! — {job.images.length} db csatolva
                </span>
              </div>
              <ImageStrip images={job.images} onLightbox={i => setLb(i)} />
            </div>
          )}

          {/* Képfeltöltés */}
          <div className="flex items-center gap-2">
            <UploadButton label={`Képek feltöltése (max 3)`} multiple size="sm"
              onUpload={async files => {
                await szApi.uploadJobImages(job.id, files.slice(0, 3));
                onRefresh?.();
                onClose();
              }} />
            {job.images.length === 0 && (
              <span className="text-xs text-muted-foreground">Nincs kép csatolva</span>
            )}
          </div>

          {/* Hirdetés szövege */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Hirdetés szövege</p>
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{job.description}</p>
          </div>

          {/* Adatok */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Hirdető</p>
              <p className="text-sm font-bold text-gray-800">{job.posterName}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Kategória</p>
              <p className="text-sm font-bold text-gray-800">{job.category}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Kezdési dátum</p>
              <p className="text-sm font-bold text-gray-800">{job.startDate}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Határidő</p>
              <p className="text-sm font-bold text-gray-800">{job.deadline}</p>
            </div>
          </div>

          {/* Elérhetőség */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-2">📞 Elérhetőség</p>
            {job.phone && <p className="text-sm font-bold text-gray-800">☎ {job.phone}</p>}
            {job.email && <p className="text-sm text-gray-700">✉ {job.email}</p>}
            {job.whatsappPhone && <p className="text-sm text-gray-700">💬 WhatsApp: {job.whatsappPhone}</p>}
            {job.viberPhone && <p className="text-sm text-gray-700">📱 Viber: {job.viberPhone}</p>}
          </div>

          <p className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
            ↑ Így jelenik meg a <strong>szakmester.hu</strong> munkabörze oldalon ↑
          </p>
        </div>
      </div>
      {lb !== null && (
        <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />
      )}
    </div>
  );
}
