import { useState, useEffect, useRef } from "react";
import { szApi, type SzJob, type SzMaster, type SzJobSeeker } from "../lib/szakmester-api";

function fmtDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString("hu-HU", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>
      {children}
    </span>
  );
}

// ── LIGHTBOX ─────────────────────────────────────────────────────────────────
function Lightbox({ images, index, onClose }: { images: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index);
  return (
    <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="relative max-w-4xl max-h-full p-4" onClick={e => e.stopPropagation()}>
        <img src={images[cur]} alt="" className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" />
        <div className="flex items-center justify-center gap-3 mt-4">
          {images.length > 1 && images.map((_, i) => (
            <button key={i} onClick={() => setCur(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === cur ? "bg-white scale-125" : "bg-white/40"}`} />
          ))}
        </div>
        <div className="absolute top-2 right-2 flex gap-2">
          <a href={images[cur]} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
             className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">🔗 Megnyitás</a>
          <button onClick={onClose} className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">✕</button>
        </div>
        {images.length > 1 && cur > 0 && (
          <button onClick={() => setCur(c => c - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">‹</button>
        )}
        {images.length > 1 && cur < images.length - 1 && (
          <button onClick={() => setCur(c => c + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/70">›</button>
        )}
      </div>
    </div>
  );
}

// ── KÉPGALÉRIA + FELTÖLTÉS ────────────────────────────────────────────────────
function ImageStrip({ images, onLightbox }: { images: string[]; onLightbox: (i: number) => void }) {
  if (images.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3 mb-1">
      {images.map((img, i) => (
        <button key={i} onClick={() => onLightbox(i)} className="relative group focus:outline-none">
          <img src={img} alt={`kép ${i + 1}`}
            className="w-36 h-36 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow cursor-zoom-in"
            onError={e => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Crect width='144' height='144' fill='%23f1f5f9'/%3E%3Ctext x='72' y='76' text-anchor='middle' fill='%2394a3b8' font-size='12'%3E❌ Hiba%3C/text%3E%3C/svg%3E"; }} />
          <span className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">🔍 Nagyítás</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function UploadButton({ label, onUpload, multiple = false }: { label: string; onUpload: (files: File[]) => Promise<void>; multiple?: boolean }) {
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

  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handle} />
      <button
        onClick={() => ref.current?.click()}
        disabled={busy}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all disabled:opacity-50 ${
          done ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-foreground border-border hover:bg-primary/10 hover:border-primary"
        }`}
      >
        {busy ? "⏳ Feltöltés..." : done ? "✓ Feltöltve!" : `📤 ${label}`}
      </button>
    </>
  );
}

// ── ELŐNÉZET MODAL (szakmester.hu stílusban) ─────────────────────────────────
const CAT_STYLES: Record<string, { emoji: string; color: string; bg: string; grad: string }> = {
  "Villanyszerelő":    { emoji: "⚡", color: "#c2410c", bg: "#fff7ed", grad: "135deg,#f97316,#fb923c" },
  "Vízszerelő":        { emoji: "🚿", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Vízvezeték-szerelő":{ emoji: "🔧", color: "#1d4ed8", bg: "#eff6ff", grad: "135deg,#0ea5e9,#38bdf8" },
  "Festő-mázoló":      { emoji: "🖌️", color: "#7e22ce", bg: "#faf5ff", grad: "135deg,#8b5cf6,#a78bfa" },
  "Kőműves":           { emoji: "🧱", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#22c55e" },
  "Ács-tetőfedő":      { emoji: "🪚", color: "#b45309", bg: "#fff7ed", grad: "135deg,#d97706,#fbbf24" },
  "Burkoló":           { emoji: "🪟", color: "#0369a1", bg: "#f0f9ff", grad: "135deg,#0284c7,#38bdf8" },
  "Asztalos":          { emoji: "🪵", color: "#7e22ce", bg: "#fdf4ff", grad: "135deg,#9333ea,#c084fc" },
  "Gáz-fűtésszerelő": { emoji: "🔥", color: "#be123c", bg: "#fff1f2", grad: "135deg,#dc2626,#f87171" },
  "Gipszkartonos":     { emoji: "🏗️", color: "#166534", bg: "#f0fdf4", grad: "135deg,#15803d,#4ade80" },
  "Kertész":           { emoji: "🌿", color: "#15803d", bg: "#f0fdf4", grad: "135deg,#16a34a,#86efac" },
  "Klímaszerelő":      { emoji: "❄️", color: "#0369a1", bg: "#eff6ff", grad: "135deg,#0284c7,#7dd3fc" },
  "Autószerelő":       { emoji: "🔧", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Autófényező":       { emoji: "🎨", color: "#b91c1c", bg: "#fef2f2", grad: "135deg,#dc2626,#f87171" },
  "Tetőfedő":          { emoji: "🏠", color: "#a16207", bg: "#fef9c3", grad: "135deg,#ca8a04,#fde047" },
  "Informatikus":      { emoji: "💻", color: "#0c4a6e", bg: "#f0f9ff", grad: "135deg,#0369a1,#38bdf8" },
};
function getCat(cat: string) {
  return CAT_STYLES[cat] ?? { emoji: "🛠️", color: "#1e3a8a", bg: "#f1f5f9", grad: "135deg,#1e3a8a,#1e40af" };
}

function MasterPreviewModal({ master, onClose }: { master: SzMaster; onClose: () => void }) {
  const cat = getCat(master.category);
  const [lb, setLb] = useState<number | null>(null);
  const imgs = master.image ? [master.image] : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        {/* ── FEJLÉC ── */}
        <div className="relative h-48 rounded-t-3xl overflow-hidden flex items-center justify-center"
             style={{ background: `linear-gradient(${cat.grad})` }}>
          <button onClick={onClose}
            className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-bold">
            ✕ Bezárás
          </button>
          <div className="relative z-10 flex flex-col items-center gap-2">
            {master.image ? (
              <button onClick={() => setLb(0)}>
                <img src={master.image} alt={master.name}
                     className="w-20 h-20 rounded-2xl object-cover border-4 border-white/60 shadow-lg cursor-zoom-in hover:opacity-90" />
              </button>
            ) : (
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-lg"
                   style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)" }}>
                {cat.emoji}
              </div>
            )}
            <span className="bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full">
              🔍 ELŐNÉZET — még nem jelent meg
            </span>
          </div>
        </div>

        <div className="px-6 pt-5 pb-7 space-y-4">
          {/* Cím */}
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <div className="inline-flex items-baseline bg-[#0f1f4a] rounded px-2 py-0.5">
                <span className="text-[#f97316] font-black text-xs uppercase">SZAK</span>
                <span className="text-white font-black text-[10px] uppercase">MESTER</span>
              </div>
              <span className="text-xs font-black px-2 py-0.5 rounded-full" style={{ background: cat.bg, color: cat.color }}>
                {cat.emoji} {master.category}
              </span>
            </div>
            <h2 className="text-xl font-black text-[#0f1f4a]">{master.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">📍 {master.city}, {master.county}{master.zipCode ? ` (${master.zipCode})` : ""}</p>
          </div>

          {/* Bemutatkozás */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-[#0f1f4a] text-sm leading-relaxed italic">„{master.description}"</p>
          </div>

          {/* Feltöltött kép */}
          {imgs.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">📸 Profilkép / Logó</p>
              <ImageStrip images={imgs} onLightbox={i => setLb(i)} />
            </div>
          )}

          {/* Kapcsolat */}
          <div className="rounded-2xl border-2 p-4 space-y-2" style={{ borderColor: cat.color + "40", background: cat.bg }}>
            <p className="font-black text-sm" style={{ color: cat.color }}>📞 Elérhetőség</p>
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
                {master.facebook && <a href={master.facebook} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-[#1877f2] text-white text-xs font-bold">📘 Facebook</a>}
                {master.instagram && <a href={master.instagram} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl text-white text-xs font-bold" style={{ background: "linear-gradient(135deg,#f09433,#dc2743,#bc1888)" }}>📸 Instagram</a>}
                {master.tiktok && <a href={master.tiktok} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-bold">🎵 TikTok</a>}
                {master.youtube && <a href={master.youtube} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold">▶ YouTube</a>}
                {master.website && <a href={master.website} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-gray-700 text-white text-xs font-bold">🌐 Weboldal</a>}
              </div>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
            ↑ Így fog kinézni az oldalon jóváhagyás után ↑
          </p>
        </div>
      </div>
      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

function JobPreviewModal({ job, onClose }: { job: SzJob; onClose: () => void }) {
  const [lb, setLb] = useState<number | null>(null);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        {/* Fejléc */}
        <div className="rounded-t-3xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 relative">
          <button onClick={onClose}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">
            ✕ Bezárás
          </button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">
            🔍 ELŐNÉZET — még nem jelent meg
          </span>
          <h2 className="text-xl font-black text-white">{job.title}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-blue-200 text-sm">
            <span>📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
            <span>📂 {job.category}</span>
          </div>
        </div>

        <div className="px-6 pt-5 pb-7 space-y-4">
          {/* Képek LEGELÖL */}
          {job.images.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                <span>⚠️</span>
                <span className="text-xs font-bold text-amber-800">Ellenőrizd a képeket jóváhagyás előtt! ({job.images.length} db)</span>
              </div>
              <ImageStrip images={job.images} onLightbox={i => setLb(i)} />
            </div>
          )}

          {/* Leírás */}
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
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Kezdési dátum</p>
              <p className="text-sm font-bold text-gray-800">{job.startDate}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Határidő</p>
              <p className="text-sm font-bold text-gray-800">{job.deadline}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 font-semibold mb-0.5">Beküldve</p>
              <p className="text-sm font-bold text-gray-800">{fmtDate(job.createdAt)}</p>
            </div>
          </div>

          {/* Kapcsolat */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-2">📞 Elérhetőség</p>
            {job.phone && <p className="text-sm font-bold text-gray-800">☎ {job.phone}</p>}
            {job.email && <p className="text-sm text-gray-700">✉ {job.email}</p>}
            {job.whatsappPhone && <p className="text-sm text-gray-700">💬 WhatsApp: {job.whatsappPhone}</p>}
            {job.viberPhone && <p className="text-sm text-gray-700">📱 Viber: {job.viberPhone}</p>}
          </div>

          <p className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
            ↑ Így fog kinézni az oldalon jóváhagyás után ↑
          </p>
        </div>
      </div>
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

// ── JOB DETAIL PANEL ──────────────────────────────────────────────────────────
function JobDetailPanel({ job, onApprove, onReject, onImageUploaded, onPreview }: {
  job: SzJob;
  onApprove: (id: number) => Promise<void>;
  onReject: (id: number) => Promise<void>;
  onImageUploaded: () => void;
  onPreview: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {/* ── KÉPEK LEGELÖL ── */}
      {job.images.length > 0 ? (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
            <span>⚠️</span>
            <span className="text-sm font-bold text-amber-800">
              Ellenőrizd a képeket jóváhagyás előtt! — {job.images.length} feltöltött kép
            </span>
          </div>
          <ImageStrip images={job.images} onLightbox={i => setLb(i)} />
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-muted-foreground">
          🖼️ Nincs feltöltött kép ehhez a hirdetéshez
        </div>
      )}

      {/* Adatok */}
      <div className="bg-white border border-border rounded-xl p-4 mb-4">
        <h3 className="font-bold text-base text-foreground mb-1">{job.title}</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
          <span className="text-xs text-muted-foreground">📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto text-foreground leading-relaxed mb-3">
          {job.description}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
          <div><span className="font-semibold block">Hirdető</span>{job.posterName}</div>
          <div><span className="font-semibold block">Telefon</span>{job.phone ?? "—"}</div>
          <div><span className="font-semibold block">Kezdés</span>{job.startDate}</div>
          <div><span className="font-semibold block">Határidő</span>{job.deadline}</div>
        </div>
        {(job.email || job.whatsappPhone || job.viberPhone) && (
          <div className="flex flex-wrap gap-3 mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
            {job.email && <span>✉ {job.email}</span>}
            {job.whatsappPhone && <span>💬 {job.whatsappPhone}</span>}
            {job.viberPhone && <span>📱 {job.viberPhone}</span>}
          </div>
        )}
      </div>

      {/* Akció gombok */}
      <div className="flex flex-wrap gap-2">
        <button onClick={onPreview}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors">
          👁️ Előnézet az oldalon
        </button>
        <UploadButton label={`Képek feltöltése (max 3)`} multiple
          onUpload={async files => { await szApi.uploadJobImages(job.id, files.slice(0, 3)); onImageUploaded(); }} />
        <button onClick={() => act(() => onApprove(job.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors">
          ✅ Jóváhagyás
        </button>
        <button onClick={() => act(() => onReject(job.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
          ❌ Elutasítás
        </button>
      </div>
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

// ── MASTER DETAIL PANEL ───────────────────────────────────────────────────────
function MasterDetailPanel({ master, onApprove, onDelete, onImageUploaded, onPreview }: {
  master: SzMaster;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onImageUploaded: () => void;
  onPreview: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const imgs = master.image ? [master.image] : [];
  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {/* ── KÉP LEGELÖL ── */}
      {imgs.length > 0 ? (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
            <span>⚠️</span>
            <span className="text-sm font-bold text-amber-800">Ellenőrizd a profilképet / logót jóváhagyás előtt!</span>
          </div>
          <ImageStrip images={imgs} onLightbox={i => setLb(i)} />
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-muted-foreground">
          🖼️ Nem töltött fel profilképet / logót
        </div>
      )}

      {/* Adatok */}
      <div className="bg-white border border-border rounded-xl p-4 mb-4">
        <div className="flex items-start gap-3 mb-3">
          {master.image ? (
            <button onClick={() => setLb(0)}>
              <img src={master.image} alt={master.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-border cursor-zoom-in hover:opacity-80" />
            </button>
          ) : (
            <div className="w-14 h-14 rounded-full bg-muted border border-border flex items-center justify-center text-2xl">👷</div>
          )}
          <div>
            <h3 className="font-bold text-base text-foreground">{master.name}</h3>
            <div className="flex flex-wrap gap-2 mt-0.5">
              <Badge color="bg-blue-100 text-blue-700">{master.category}</Badge>
              <span className="text-xs text-muted-foreground">📍 {master.city}, {master.county}</span>
            </div>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto text-foreground leading-relaxed mb-3">
          {master.description}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground">
          <div><span className="font-semibold block">Telefon</span>{master.phone ?? "—"}</div>
          <div><span className="font-semibold block">E-mail</span>{master.email ?? "—"}</div>
          <div><span className="font-semibold block">Csomag</span>{master.packageDays} nap</div>
          {master.whatsapp && <div><span className="font-semibold block">WhatsApp</span>{master.whatsapp}</div>}
          {master.viber && <div><span className="font-semibold block">Viber</span>{master.viber}</div>}
        </div>
        {(master.facebook || master.instagram || master.tiktok || master.youtube || master.website) && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-border">
            {master.facebook && <a href={master.facebook} target="_blank" rel="noreferrer" className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">📘 Facebook</a>}
            {master.instagram && <a href={master.instagram} target="_blank" rel="noreferrer" className="text-xs bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">📸 Instagram</a>}
            {master.tiktok && <a href={master.tiktok} target="_blank" rel="noreferrer" className="text-xs bg-gray-900 text-white px-2 py-0.5 rounded-full">🎵 TikTok</a>}
            {master.youtube && <a href={master.youtube} target="_blank" rel="noreferrer" className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">▶ YouTube</a>}
            {master.website && <a href={master.website} target="_blank" rel="noreferrer" className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">🌐 Web</a>}
          </div>
        )}
      </div>

      {/* Akció gombok */}
      <div className="flex flex-wrap gap-2">
        <button onClick={onPreview}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors">
          👁️ Előnézet az oldalon
        </button>
        <UploadButton label="Profilkép feltöltése"
          onUpload={async files => { await szApi.uploadMasterImage(master.id, files[0]!); onImageUploaded(); }} />
        <button onClick={() => act(() => onApprove(master.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors">
          ✅ Jóváhagyás
        </button>
        <button onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(master.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
          🗑️ Törlés
        </button>
      </div>
      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

// ── SEEKER DETAIL PANEL ───────────────────────────────────────────────────────
function SeekerDetailPanel({ seeker, onApprove, onDelete }: {
  seeker: SzJobSeeker;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }
  const wt = (t: string | null) => t === "full" ? "Főállás" : t === "part" ? "Részmunkaidő" : t === "freelance" ? "Szabadúszó" : (t ?? "—");

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      <div className="bg-white border border-border rounded-xl p-4 mb-4">
        <div className="mb-2">
          <h3 className="font-bold text-base">{seeker.name}</h3>
          <div className="flex flex-wrap gap-2 mt-0.5">
            <Badge color="bg-green-100 text-green-700">{seeker.specialty}</Badge>
            <span className="text-xs text-muted-foreground">📍 {seeker.city}, {seeker.county}</span>
            <span className="text-xs text-muted-foreground">🎂 {seeker.birthYear}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed mb-2">
          <p className="text-xs font-semibold text-muted-foreground mb-1">Tapasztalat:</p>
          {seeker.workHistory}
        </div>
        {seeker.bio && (
          <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-28 overflow-y-auto leading-relaxed mb-2">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás:</p>
            {seeker.bio}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
          <div><span className="font-semibold block">Munkatípus</span>{wt(seeker.workType)}</div>
          <div><span className="font-semibold block">Telefon</span>{seeker.phone ?? "—"}</div>
          <div><span className="font-semibold block">E-mail</span>{seeker.email ?? "—"}</div>
          <div><span className="font-semibold block">Elérhetőség</span>{seeker.availableFrom ? `${seeker.availableFrom}${seeker.availableTo ? ` – ${seeker.availableTo}` : ""}` : "—"}</div>
          <div><span className="font-semibold block">Preferált</span>{seeker.contactPreference ?? "—"}</div>
          <div><span className="font-semibold block">WhatsApp/Viber</span>{[seeker.whatsapp, seeker.viber].filter(Boolean).join(" / ") || "—"}</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => act(() => onApprove(seeker.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors">
          ✅ Jóváhagyás
        </button>
        <button onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(seeker.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
          🗑️ Törlés
        </button>
      </div>
    </div>
  );
}

// ── SECTION ───────────────────────────────────────────────────────────────────
function Section({ title, count, children, emptyText }: { title: string; count: number; children: React.ReactNode; emptyText: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl border border-border overflow-hidden mb-6 shadow-sm">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-card hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-base">{title}</h3>
          {count > 0 ? <Badge color="bg-orange-100 text-orange-700">{count} várakozik</Badge>
                     : <Badge color="bg-green-100 text-green-700">✓ Kész</Badge>}
        </div>
        <span className="text-muted-foreground text-lg">{open ? "▲" : "▼"}</span>
      </button>
      {open && (count === 0
        ? <div className="px-5 py-10 text-center text-muted-foreground text-sm bg-card">{emptyText}</div>
        : children)}
    </div>
  );
}

// ── MAIN TAB ─────────────────────────────────────────────────────────────────
export default function SzakmesterModeralasTab() {
  const [jobs, setJobs] = useState<SzJob[]>([]);
  const [masters, setMasters] = useState<SzMaster[]>([]);
  const [seekers, setSeekers] = useState<SzJobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedJob, setExpandedJob] = useState<number | null>(null);
  const [expandedMaster, setExpandedMaster] = useState<number | null>(null);
  const [expandedSeeker, setExpandedSeeker] = useState<number | null>(null);
  const [previewJob, setPreviewJob] = useState<SzJob | null>(null);
  const [previewMaster, setPreviewMaster] = useState<SzMaster | null>(null);

  function load() {
    setLoading(true);
    Promise.all([szApi.getJobs(), szApi.getMasters(), szApi.getSeekers()])
      .then(([j, m, s]) => {
        setJobs(j.filter(x => !x.approvedAt && !x.deletedAt));
        setMasters(m.filter(x => !x.isApproved));
        setSeekers(s.filter(x => !x.isApproved));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function approveJob(id: number) { await szApi.approveJob(id); load(); }
  async function rejectJob(id: number) { await szApi.rejectJob(id); load(); }
  async function approveMaster(id: number) { await szApi.approveMaster(id); load(); }
  async function deleteMaster(id: number) { await szApi.deleteMaster(id); load(); }
  async function approveSeeker(id: number) { await szApi.approveSeeker(id); load(); }
  async function deleteSeeker(id: number) { await szApi.deleteSeeker(id); load(); }

  const totalPending = jobs.length + masters.length + seekers.length;

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">🚦 Moderálás & Jóváhagyás</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Kattints egy sorra a teljes tartalom megtekintéséhez · 👁️ Előnézet gomb mutatja hogyan fog kinézni az oldalon
          </p>
        </div>
        <div className="flex items-center gap-3">
          {totalPending > 0
            ? <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-sm">🔔 {totalPending} várakozó</span>
            : <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 font-bold text-sm">✓ Minden jóváhagyva</span>}
          <button onClick={load} className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">🔄 Frissítés</button>
        </div>
      </div>

      {/* ─── MUNKABÖRZE ── */}
      <Section title="📋 Munkabörze hirdetések" count={jobs.length} emptyText="Nincs várakozó munkabörze hirdetés.">
        <div>
          {jobs.map(job => (
            <div key={job.id} className="border-b border-border last:border-0">
              <button onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
                className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
                {job.images.length > 0 ? (
                  <div className="shrink-0 flex gap-1">
                    {job.images.slice(0, 2).map((img, i) => (
                      <img key={i} src={img} alt="" className="w-12 h-12 object-cover rounded-lg border border-border"
                           onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    ))}
                    {job.images.length > 2 && (
                      <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                        +{job.images.length - 2}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-muted/50 border border-dashed border-border flex items-center justify-center text-lg text-muted-foreground shrink-0">📋</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{job.title}</span>
                    <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
                    {job.images.length > 0
                      ? <Badge color="bg-amber-100 text-amber-700">📷 {job.images.length} kép</Badge>
                      : <Badge color="bg-gray-100 text-gray-500">Nincs kép</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>👤 {job.posterName}</span>
                    <span>📍 {job.city}, {job.county}</span>
                    <span>🗓️ {fmtDate(job.createdAt)}</span>
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedJob === job.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedJob === job.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedJob === job.id && (
                <JobDetailPanel
                  job={jobs.find(j => j.id === job.id)!}
                  onApprove={approveJob} onReject={rejectJob}
                  onImageUploaded={load}
                  onPreview={() => setPreviewJob(jobs.find(j => j.id === job.id) ?? null)}
                />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── MESTEREK ── */}
      <Section title="👷 Szakmester regisztrációk" count={masters.length} emptyText="Nincs várakozó szakmester regisztráció.">
        <div>
          {masters.map(m => (
            <div key={m.id} className="border-b border-border last:border-0">
              <button onClick={() => setExpandedMaster(expandedMaster === m.id ? null : m.id)}
                className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
                {m.image
                  ? <img src={m.image} alt={m.name} className="w-12 h-12 rounded-full object-cover border-2 border-border shrink-0"
                         onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  : <div className="w-12 h-12 rounded-full bg-muted/50 border border-dashed border-border flex items-center justify-center text-xl shrink-0">👷</div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{m.name}</span>
                    <Badge color="bg-blue-100 text-blue-700">{m.category}</Badge>
                    {m.image
                      ? <Badge color="bg-amber-100 text-amber-700">📷 Van kép</Badge>
                      : <Badge color="bg-gray-100 text-gray-500">Nincs kép</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>📍 {m.city}, {m.county}</span>
                    <span>🗓️ {fmtDate(m.createdAt)}</span>
                    {m.phone && <span>📞 {m.phone}</span>}
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedMaster === m.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedMaster === m.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedMaster === m.id && (
                <MasterDetailPanel
                  master={masters.find(x => x.id === m.id)!}
                  onApprove={approveMaster} onDelete={deleteMaster}
                  onImageUploaded={load}
                  onPreview={() => setPreviewMaster(masters.find(x => x.id === m.id) ?? null)}
                />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── MUNKAKERESŐK ── */}
      <Section title="🔍 Munkát keresők" count={seekers.length} emptyText="Nincs várakozó munkakereső regisztráció.">
        <div>
          {seekers.map(s => (
            <div key={s.id} className="border-b border-border last:border-0">
              <button onClick={() => setExpandedSeeker(expandedSeeker === s.id ? null : s.id)}
                className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
                <div className="w-12 h-12 rounded-full bg-muted/50 border border-dashed border-border flex items-center justify-center text-xl shrink-0">🔍</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{s.name}</span>
                    <Badge color="bg-green-100 text-green-700">{s.specialty}</Badge>
                    <Badge color="bg-gray-100 text-gray-600">{s.birthYear}</Badge>
                    {s.workType && <Badge color="bg-purple-100 text-purple-700">{s.workType === "full" ? "Főállás" : s.workType === "part" ? "Részmunkaidő" : "Szabadúszó"}</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>📍 {s.city}, {s.county}</span>
                    <span>🗓️ {fmtDate(s.createdAt)}</span>
                    {s.phone && <span>📞 {s.phone}</span>}
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedSeeker === s.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedSeeker === s.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedSeeker === s.id && (
                <SeekerDetailPanel seeker={s} onApprove={approveSeeker} onDelete={deleteSeeker} />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── PREVIEW MODÁLOK ── */}
      {previewJob && <JobPreviewModal job={previewJob} onClose={() => setPreviewJob(null)} />}
      {previewMaster && <MasterPreviewModal master={previewMaster} onClose={() => setPreviewMaster(null)} />}
    </div>
  );
}
