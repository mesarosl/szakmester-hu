import { useState, useEffect, useRef } from "react";
import { szApi, type SzJob, type SzMaster, type SzJobSeeker } from "../../lib/szakmester-api";

const REJECTION_REASONS = [
  "Nem megfelelő tartalom",
  "Nem megfelelő leírás",
  "Nem megfelelő képek",
  "Valótlan vagy félrevezető információ",
  "Duplikált hirdetés",
  "Egyéb szabálysértés",
];

const CATEGORIES = [
  "Villanyszerelés","Vízszerelés","Festés-mázolás","Kőműves munkák",
  "Ács-tetőfedés","Autójavítás","Kertészet","Takarítás","Lakatos","Burkoló",
  "Asztalos","Gázszerelő","Klímaszerelő","Egyéb",
];

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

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

function ImageStrip({ images, onLightbox }: { images: string[]; onLightbox: (i: number) => void }) {
  if (images.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3 mb-1">
      {images.map((img, i) => (
        <button key={i} onClick={() => onLightbox(i)} className="relative group focus:outline-none">
          <img src={img} alt={`kép ${i + 1}`}
            className="w-36 h-36 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow cursor-zoom-in"
            onError={e => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Crect width='144' height='144' fill='%23f1f5f9'/%3E%3Ctext x='72' y='76' text-anchor='middle' fill='%2394a3b8' font-size='12'%3EHiba%3C/text%3E%3C/svg%3E"; }} />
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
    try { await onUpload(files); setDone(true); setTimeout(() => setDone(false), 3000); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }
  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handle} />
      <button onClick={() => ref.current?.click()} disabled={busy}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all disabled:opacity-50 ${
          done ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-foreground border-border hover:bg-primary/10 hover:border-primary"
        }`}>
        {busy ? "⏳ Feltöltés..." : done ? "✓ Feltöltve!" : `📤 ${label}`}
      </button>
    </>
  );
}

// ── ELUTASÍTÁS MODAL ──────────────────────────────────────────────────────────
function RejectModal({ jobTitle, posterEmail, onConfirm, onCancel, busy }: {
  jobTitle: string;
  posterEmail: string | null;
  onConfirm: (reasons: string[]) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(r: string) {
    setSelected(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-black text-red-700 mb-1">❌ Hirdetés elutasítása</h3>
        <p className="text-sm text-gray-500 mb-1">
          Hirdetés: <strong className="text-gray-800">{jobTitle}</strong>
        </p>
        {posterEmail ? (
          <p className="text-sm text-gray-500 mb-4">
            Email értesítő küldése: <strong className="text-gray-800">{posterEmail}</strong>
          </p>
        ) : (
          <div className="mb-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            ⚠️ A hirdetőnek nincs email-címe — értesítő nem küldünk.
          </div>
        )}

        <p className="text-sm font-bold text-gray-700 mb-3">Válaszd ki az elutasítás okait:</p>
        <div className="space-y-2 mb-5">
          {REJECTION_REASONS.map(r => (
            <label key={r} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
              selected.includes(r) ? "border-red-400 bg-red-50" : "border-gray-200 hover:border-gray-300"
            }`}>
              <input type="checkbox" checked={selected.includes(r)} onChange={() => toggle(r)}
                className="w-4 h-4 accent-red-500" />
              <span className="text-sm font-medium text-gray-800">{r}</span>
            </label>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={onCancel} disabled={busy}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            Mégse
          </button>
          <button
            onClick={() => onConfirm(selected)}
            disabled={busy || selected.length === 0}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
            {busy ? "⏳ Elutasítás..." : `❌ Elutasítás${posterEmail ? " + Email" : ""} (${selected.length} ok)`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── JOB DETAIL PANEL ──────────────────────────────────────────────────────────
function JobDetailPanel({ job, onApprove, onReject, onSave, onImageUploaded, onPreview }: {
  job: SzJob;
  onApprove: (id: number) => Promise<void>;
  onReject: (id: number, reasons: string[]) => Promise<void>;
  onSave: (id: number, data: Partial<SzJob>) => Promise<void>;
  onImageUploaded: () => void;
  onPreview: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [form, setForm] = useState<Partial<SzJob>>({ ...job });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  function notify(text: string, ok = true) {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  }

  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  async function handleSave() {
    await act(async () => {
      await onSave(job.id, form);
      setEditing(false);
      notify("✓ Mentve!");
    });
  }

  async function handleReject(reasons: string[]) {
    await act(async () => {
      await onReject(job.id, reasons);
      setShowReject(false);
    });
  }

  const fi = (field: keyof SzJob) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const inputCls = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && (
        <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      {/* Képek */}
      {job.images.length > 0 ? (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
            <span>⚠️</span>
            <span className="text-sm font-bold text-amber-800">Ellenőrizd a képeket jóváhagyás előtt! — {job.images.length} db</span>
          </div>
          <ImageStrip images={job.images} onLightbox={i => setLb(i)} />
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-muted-foreground">
          🖼️ Nincs feltöltött kép
        </div>
      )}

      {/* Szerkesztő / Adatok */}
      {editing ? (
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide mb-1">✏️ Szerkesztési mód</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Cím</label>
              <input className={inputCls} value={form.title ?? ""} onChange={fi("title")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Leírás</label>
              <textarea rows={4} className={inputCls} value={form.description ?? ""} onChange={fi("description")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória</label>
              <select className={inputCls} value={form.category ?? ""} onChange={fi("category")}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
              <select className={inputCls} value={form.county ?? ""} onChange={fi("county")}>
                {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
              <input className={inputCls} value={form.city ?? ""} onChange={fi("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Irányítószám</label>
              <input className={inputCls} value={form.zipCode ?? ""} onChange={fi("zipCode")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Hirdető neve</label>
              <input className={inputCls} value={form.posterName ?? ""} onChange={fi("posterName")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className={inputCls} value={form.phone ?? ""} onChange={fi("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Email</label>
              <input className={inputCls} value={form.email ?? ""} onChange={fi("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className={inputCls} value={form.whatsappPhone ?? ""} onChange={fi("whatsappPhone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className={inputCls} value={form.viberPhone ?? ""} onChange={fi("viberPhone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kezdési dátum</label>
              <input type="date" className={inputCls} value={form.startDate ?? ""} onChange={fi("startDate")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Határidő</label>
              <input type="date" className={inputCls} value={form.deadline ?? ""} onChange={fi("deadline")} />
            </div>
            <div className="sm:col-span-2 border-t border-border pt-3 mt-1">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-wide mb-2">Social média & videó</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">📘 Facebook URL</label>
                  <input className={inputCls} placeholder="https://facebook.com/..." value={form.facebook ?? ""} onChange={fi("facebook")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">📸 Instagram URL</label>
                  <input className={inputCls} placeholder="https://instagram.com/..." value={form.instagram ?? ""} onChange={fi("instagram")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">🎵 TikTok URL</label>
                  <input className={inputCls} placeholder="https://tiktok.com/..." value={form.tiktok ?? ""} onChange={fi("tiktok")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">💼 LinkedIn URL</label>
                  <input className={inputCls} placeholder="https://linkedin.com/..." value={form.linkedin ?? ""} onChange={fi("linkedin")} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">▶ YouTube videó URL</label>
                  <input className={inputCls} placeholder="https://youtube.com/watch?v=... vagy https://youtu.be/..." value={form.youtube ?? ""} onChange={fi("youtube")} />
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy}
              className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors">
              {busy ? "⏳ Mentés..." : "💾 Mentés"}
            </button>
            <button onClick={() => { setEditing(false); setForm({ ...job }); }}
              className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">
              Mégse
            </button>
          </div>
        </div>
      ) : (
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
              {job.whatsappPhone && <span>💬 WhatsApp: {job.whatsappPhone}</span>}
              {job.viberPhone && <span>📱 Viber: {job.viberPhone}</span>}
            </div>
          )}
          {(job.facebook || job.instagram || job.tiktok || job.linkedin || job.youtube) && (
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-xs font-bold text-muted-foreground mb-2">Social média & videó</p>
              <div className="flex flex-wrap gap-2">
                {job.facebook && <a href={job.facebook} target="_blank" rel="noreferrer" className="text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-1 rounded-full hover:bg-blue-100">📘 Facebook</a>}
                {job.instagram && <a href={job.instagram} target="_blank" rel="noreferrer" className="text-xs bg-pink-50 border border-pink-200 text-pink-700 px-2.5 py-1 rounded-full hover:bg-pink-100">📸 Instagram</a>}
                {job.tiktok && <a href={job.tiktok} target="_blank" rel="noreferrer" className="text-xs bg-gray-50 border border-gray-200 text-gray-700 px-2.5 py-1 rounded-full hover:bg-gray-100">🎵 TikTok</a>}
                {job.linkedin && <a href={job.linkedin} target="_blank" rel="noreferrer" className="text-xs bg-blue-50 border border-blue-200 text-blue-800 px-2.5 py-1 rounded-full hover:bg-blue-100">💼 LinkedIn</a>}
                {job.youtube && <a href={job.youtube} target="_blank" rel="noreferrer" className="text-xs bg-red-50 border border-red-200 text-red-700 px-2.5 py-1 rounded-full hover:bg-red-100">▶ YouTube</a>}
              </div>
              {job.youtube && (
                <div className="mt-3 rounded-xl overflow-hidden border border-border aspect-video">
                  <iframe
                    src={`https://www.youtube.com/embed/${job.youtube.match(/(?:youtu\.be\/|watch\?v=|embed\/|shorts\/)([^?&\s]+)/)?.[1] ?? ""}`}
                    title="YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media" allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Akció gombok */}
      {!editing && (
        <div className="flex flex-wrap gap-2">
          <button onClick={onPreview}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors">
            👁️ Előnézet
          </button>
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors">
            ✏️ Szerkesztés
          </button>
          <UploadButton label="Képek (max 3)" multiple
            onUpload={async files => { await szApi.uploadJobImages(job.id, files.slice(0, 3)); onImageUploaded(); }} />
          <button onClick={() => act(() => onApprove(job.id))} disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors">
            ✅ Jóváhagyás
          </button>
          <button onClick={() => setShowReject(true)} disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
            ❌ Elutasítás
          </button>
        </div>
      )}

      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
      {showReject && (
        <RejectModal
          jobTitle={job.title}
          posterEmail={job.email}
          onConfirm={handleReject}
          onCancel={() => setShowReject(false)}
          busy={busy}
        />
      )}
    </div>
  );
}

// ── MASTER DETAIL PANEL ───────────────────────────────────────────────────────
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
                     className="w-20 h-20 rounded-2xl object-cover border-4 border-white/60 shadow-lg cursor-zoom-in" />
              </button>
            ) : (
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-lg"
                   style={{ background: "rgba(255,255,255,0.2)" }}>{cat.emoji}</div>
            )}
            <span className="bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full">🔍 ELŐNÉZET</span>
          </div>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#0f1f4a]">{master.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">📍 {master.city}, {master.county}</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-[#0f1f4a] text-sm leading-relaxed italic">„{master.description}"</p>
          </div>
          {imgs.length > 0 && <ImageStrip images={imgs} onLightbox={i => setLb(i)} />}
          <div className="rounded-2xl border-2 p-4 space-y-2" style={{ borderColor: cat.color + "40", background: cat.bg }}>
            {master.phone && <p className="text-sm font-bold text-gray-800">☎ {master.phone}</p>}
            {master.email && <p className="text-sm text-gray-700">✉ {master.email}</p>}
          </div>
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
        <div className="rounded-t-3xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 relative">
          <button onClick={onClose}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">
            ✕ Bezárás
          </button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">🔍 ELŐNÉZET</span>
          <h2 className="text-xl font-black text-white">{job.title}</h2>
          <p className="text-blue-200 text-sm mt-1">📍 {job.city}, {job.county} · 📂 {job.category}</p>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          {job.images.length > 0 && <ImageStrip images={job.images} onLightbox={i => setLb(i)} />}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{job.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[["Hirdető", job.posterName], ["Kezdés", job.startDate], ["Határidő", job.deadline], ["Beküldve", fmtDate(job.createdAt)]].map(([l, v]) => (
              <div key={l} className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 font-semibold mb-0.5">{l}</p>
                <p className="text-sm font-bold text-gray-800">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

const MASTER_CATEGORIES = [
  "Villanyszerelő","Vízvezetékszerelő","Gázszerelő-fűtésszerelő","Kőműves","Vakoló",
  "Gipszkartonozó","Festő-mázolő","Tapétázó","Burkoló-csempéző","Padlós-parkettás",
  "Ács-tetőfedő","Tetőfedő","Szigetelő","Asztalos","Lakatos","Riasztó-kamera telepítő",
  "Klíma-hőszivattyú","Napelem telepítő","Medenceépítő-szerelő","Kútfúrás-vízóra",
  "Beépített bútor készítő","Garázskapu-kerítés","Ablakcsere-nyílászáró","Lomtalanítás-költöztetés",
  "Fakivágás-favágó","Takarítás-háztartás","Kertész-tájrendező","Belsőépítész",
  "Kéményseprő","Üveges","Bádogos","Kárpitos","Autoszerelő","Autófényező-karosszériás",
  "Autókárpitos","Gumiszerelő","Kézi autómosoda","Informatikus-webfejlesztő","Fodrász",
  "Kozmetikus","Masszőr","Állatorvos","Fuvarozás-szállítás","Magántanár-oktató",
  "Fotós-videós","Egyéb",
];

function Field({ label, value, empty = "Nincs megadva" }: { label: string; value: string | null | undefined | number; empty?: string }) {
  const v = value !== null && value !== undefined && value !== "" ? String(value) : null;
  return (
    <div>
      <span className="block text-xs font-semibold text-muted-foreground mb-0.5">{label}</span>
      {v
        ? <span className="text-sm text-foreground break-all">{v}</span>
        : <span className="text-sm text-gray-300 italic">{empty}</span>}
    </div>
  );
}

function SocialLink({ icon, label, url }: { icon: string; label: string; url: string | null }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${url ? "border-blue-200 bg-blue-50" : "border-dashed border-gray-200 bg-gray-50"}`}>
      <span className="text-base">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-semibold">{label}</p>
        {url
          ? <a href={url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all text-xs">{url}</a>
          : <span className="text-xs text-gray-300 italic">Nem töltötte ki</span>}
      </div>
    </div>
  );
}

function MasterDetailPanel({ master, onApprove, onDelete, onImageUploaded, onPreview }: {
  master: SzMaster;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onImageUploaded: () => void;
  onPreview: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<SzMaster>>({ ...master });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const imgs = master.image ? [master.image] : [];

  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  function notify(text: string, ok = true) {
    setMsg({ text, ok }); setTimeout(() => setMsg(null), 3000);
  }

  async function handleSave() {
    await act(async () => {
      await szApi.updateMaster(master.id, form);
      setEditing(false);
      notify("✓ Mentve!");
      onImageUploaded(); // refresh
    });
  }

  const fi = (field: keyof SzMaster) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && (
        <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{msg.text}</div>
      )}

      {/* Profilkép */}
      <div className="mb-5">
        {imgs.length > 0 ? (
          <>
            <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
              <span>⚠️</span><span className="text-sm font-bold text-amber-800">Ellenőrizd a profilképet / logót jóváhagyás előtt!</span>
            </div>
            <ImageStrip images={imgs} onLightbox={i => setLb(i)} />
          </>
        ) : (
          <div className="flex items-center gap-2 mb-1 px-3 py-2.5 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-sm text-gray-400">
            🖼️ <strong>Nincs profilkép feltöltve</strong> — a mester nem töltött fel képet
          </div>
        )}
      </div>

      {editing ? (
        /* ── SZERKESZTŐ MÓD ── */
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide">✏️ Szakmester adatai — szerkesztés</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Név</label>
              <input className={inp} value={form.name ?? ""} onChange={fi("name")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória / Szakma</label>
              <select className={inp} value={form.category ?? ""} onChange={fi("category")}>
                {MASTER_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
              <select className={inp} value={form.county ?? ""} onChange={fi("county")}>
                {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
              <input className={inp} value={form.city ?? ""} onChange={fi("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Irányítószám</label>
              <input className={inp} value={form.zipCode ?? ""} onChange={fi("zipCode")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag (napok)</label>
              <input type="number" className={inp} value={form.packageDays ?? ""} onChange={fi("packageDays")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás</label>
              <textarea rows={4} className={inp} value={form.description ?? ""} onChange={fi("description")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className={inp} value={form.phone ?? ""} onChange={fi("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">E-mail</label>
              <input className={inp} value={form.email ?? ""} onChange={fi("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className={inp} value={form.whatsapp ?? ""} onChange={fi("whatsapp")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className={inp} value={form.viber ?? ""} onChange={fi("viber")} />
            </div>
            <div className="sm:col-span-2 border-t border-border pt-3">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Social média linkek</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">📘 Facebook URL</label>
                  <input className={inp} placeholder="https://facebook.com/..." value={form.facebook ?? ""} onChange={fi("facebook")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">📸 Instagram URL</label>
                  <input className={inp} placeholder="https://instagram.com/..." value={form.instagram ?? ""} onChange={fi("instagram")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">🎵 TikTok URL</label>
                  <input className={inp} placeholder="https://tiktok.com/..." value={form.tiktok ?? ""} onChange={fi("tiktok")} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">▶ YouTube URL</label>
                  <input className={inp} placeholder="https://youtube.com/..." value={form.youtube ?? ""} onChange={fi("youtube")} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">🌐 Weboldal URL</label>
                  <input className={inp} placeholder="https://..." value={form.website ?? ""} onChange={fi("website")} />
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy}
              className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
              {busy ? "⏳ Mentés..." : "💾 Mentés"}
            </button>
            <button onClick={() => { setEditing(false); setForm({ ...master }); }}
              className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50">Mégse</button>
          </div>
        </div>
      ) : (
        /* ── MEGTEKINTŐ MÓD — minden mező látszik ── */
        <div className="bg-white border border-border rounded-xl p-4 mb-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Field label="Név" value={master.name} />
            <Field label="Kategória / Szakma" value={master.category} />
            <Field label="Megye" value={master.county} />
            <Field label="Város" value={master.city} />
            <Field label="Irányítószám" value={master.zipCode} />
            <Field label="Csomag" value={`${master.packageDays} nap`} />
            <Field label="Telefon" value={master.phone} />
            <Field label="E-mail" value={master.email} />
            <Field label="WhatsApp" value={master.whatsapp} />
            <Field label="Viber" value={master.viber} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás</span>
            <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed text-foreground">
              {master.description || <span className="text-gray-300 italic">Nincs megadva</span>}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Social média & web</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <SocialLink icon="📘" label="Facebook" url={master.facebook} />
              <SocialLink icon="📸" label="Instagram" url={master.instagram} />
              <SocialLink icon="🎵" label="TikTok" url={master.tiktok} />
              <SocialLink icon="▶" label="YouTube" url={master.youtube} />
              <SocialLink icon="🌐" label="Weboldal" url={master.website} />
            </div>
          </div>
          <div className="text-xs text-muted-foreground pt-2 border-t border-border flex gap-4">
            <span>👁️ {master.views} megtekintés</span>
            <span>❤️ {master.likes} kedvelés</span>
            <span>📅 Regisztráció: {fmtDate(master.createdAt)}</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button onClick={onPreview}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
          👁️ Előnézet
        </button>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600">
            ✏️ Szerkesztés
          </button>
        )}
        <UploadButton label="Profilkép" onUpload={async files => { await szApi.uploadMasterImage(master.id, files[0]!); onImageUploaded(); }} />
        <button onClick={() => act(() => onApprove(master.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50">✅ Jóváhagyás</button>
        <button onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(master.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50">🗑️ Törlés</button>
      </div>
      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

const SPECIALTIES = [
  "Villanyszerelő","Vízvezetékszerelő","Gázszerelő-fűtésszerelő","Kőműves","Festő-mázolő",
  "Burkoló-csempéző","Asztalos","Lakatos","Klímaszerelő","Napelem telepítő","Kertész",
  "Gipszkartonos","Ács-tetőfedő","Autószerelő","Gumiszerelő","Informatikus","Takarítás",
  "Fuvarozás","Egyéb",
];

function SeekerPreviewModal({ seeker, onClose }: { seeker: SzJobSeeker; onClose: () => void }) {
  const wt = (t: string | null) => t === "full" ? "Főállás" : t === "part" ? "Részmunkaidő" : t === "freelance" ? "Szabadúszó" : (t ?? "—");
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="rounded-t-3xl bg-gradient-to-r from-[#14532d] to-[#15803d] px-6 py-5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Bezárás</button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">🔍 ELŐNÉZET</span>
          <h2 className="text-xl font-black text-white">{seeker.name}</h2>
          <p className="text-green-200 text-sm mt-1">🔧 {seeker.specialty} · 📍 {seeker.city}, {seeker.county} · 🎂 {seeker.birthYear}</p>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[["Munkatípus", wt(seeker.workType)], ["Telefon", seeker.phone], ["E-mail", seeker.email],
              ["WhatsApp", seeker.whatsapp], ["Viber", seeker.viber], ["Kapcsolat preferencia", seeker.contactPreference],
              ["Elérhető-tól", seeker.availableFrom], ["Elérhető-ig", seeker.availableTo]].map(([l, v]) => (
              <div key={l} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 font-semibold mb-0.5">{l}</p>
                <p className={`text-sm font-bold ${v ? "text-gray-800" : "text-gray-300 italic font-normal"}`}>{v ?? "Nincs megadva"}</p>
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Tapasztalat / Korábbi munkák</p>
            <div className="bg-gray-50 rounded-xl p-4 text-sm whitespace-pre-wrap text-gray-800 leading-relaxed">{seeker.workHistory}</div>
          </div>
          {seeker.bio && (
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Bemutatkozás</p>
              <div className="bg-blue-50 rounded-xl p-4 text-sm whitespace-pre-wrap text-gray-800 leading-relaxed italic">{seeker.bio}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SeekerDetailPanel({ seeker, onApprove, onDelete, onSaved }: {
  seeker: SzJobSeeker;
  onApprove: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [form, setForm] = useState<Partial<SzJobSeeker>>({ ...seeker });
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  function notify(text: string, ok = true) { setMsg({ text, ok }); setTimeout(() => setMsg(null), 3000); }

  async function handleSave() {
    await act(async () => {
      await szApi.updateSeeker(seeker.id, form);
      setEditing(false);
      notify("✓ Mentve!");
      onSaved();
    });
  }

  const fi = (field: keyof SzJobSeeker) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const wt = (t: string | null) => t === "full" ? "Főállás" : t === "part" ? "Részmunkaidő" : t === "freelance" ? "Szabadúszó" : (t ?? "—");
  const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && (
        <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{msg.text}</div>
      )}

      {editing ? (
        /* ── SZERKESZTŐ MÓD ── */
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide">✏️ Munkakereső adatai — szerkesztés</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Név</label>
              <input className={inp} value={form.name ?? ""} onChange={fi("name")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Szakterület / Szakma</label>
              <select className={inp} value={form.specialty ?? ""} onChange={fi("specialty")}>
                {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
              <select className={inp} value={form.county ?? ""} onChange={fi("county")}>
                {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
              <input className={inp} value={form.city ?? ""} onChange={fi("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Születési év</label>
              <input type="number" className={inp} value={form.birthYear ?? ""} onChange={fi("birthYear")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Munkatípus</label>
              <select className={inp} value={form.workType ?? ""} onChange={fi("workType")}>
                <option value="">— Nincs megadva —</option>
                <option value="full">Főállás</option>
                <option value="part">Részmunkaidő</option>
                <option value="freelance">Szabadúszó</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className={inp} value={form.phone ?? ""} onChange={fi("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">E-mail</label>
              <input className={inp} value={form.email ?? ""} onChange={fi("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className={inp} value={form.whatsapp ?? ""} onChange={fi("whatsapp")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className={inp} value={form.viber ?? ""} onChange={fi("viber")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kapcsolat preferencia</label>
              <select className={inp} value={form.contactPreference ?? ""} onChange={fi("contactPreference")}>
                <option value="">— Nincs megadva —</option>
                <option value="phone">Telefon</option>
                <option value="email">E-mail</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="viber">Viber</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Elérhető-tól</label>
              <input type="date" className={inp} value={form.availableFrom ?? ""} onChange={fi("availableFrom")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Elérhető-ig</label>
              <input type="date" className={inp} value={form.availableTo ?? ""} onChange={fi("availableTo")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Tapasztalat / Korábbi munkák</label>
              <textarea rows={4} className={inp} value={form.workHistory ?? ""} onChange={fi("workHistory")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás (rövid)</label>
              <textarea rows={3} className={inp} value={form.bio ?? ""} onChange={fi("bio")} />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy}
              className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
              {busy ? "⏳ Mentés..." : "💾 Mentés"}
            </button>
            <button onClick={() => { setEditing(false); setForm({ ...seeker }); }}
              className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50">Mégse</button>
          </div>
        </div>
      ) : (
        /* ── MEGTEKINTŐ MÓD — minden mező látszik ── */
        <div className="bg-white border border-border rounded-xl p-4 mb-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Field label="Név" value={seeker.name} />
            <Field label="Szakterület" value={seeker.specialty} />
            <Field label="Megye" value={seeker.county} />
            <Field label="Város" value={seeker.city} />
            <Field label="Születési év" value={seeker.birthYear} />
            <Field label="Munkatípus" value={wt(seeker.workType)} />
            <Field label="Telefon" value={seeker.phone} />
            <Field label="E-mail" value={seeker.email} />
            <Field label="WhatsApp" value={seeker.whatsapp} />
            <Field label="Viber" value={seeker.viber} />
            <Field label="Kapcsolat preferencia" value={seeker.contactPreference} />
            <Field label="Elérhető-tól" value={seeker.availableFrom} />
            <Field label="Elérhető-ig" value={seeker.availableTo} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-muted-foreground mb-1">Tapasztalat / Korábbi munkák</span>
            <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
              {seeker.workHistory || <span className="text-gray-300 italic">Nincs megadva</span>}
            </div>
          </div>
          <div>
            <span className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás</span>
            <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-28 overflow-y-auto leading-relaxed">
              {seeker.bio || <span className="text-gray-300 italic">Nincs megadva</span>}
            </div>
          </div>
          <div className="text-xs text-muted-foreground pt-2 border-t border-border">
            📅 Regisztráció: {fmtDate(seeker.createdAt)}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setPreview(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
          👁️ Előnézet
        </button>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600">
            ✏️ Szerkesztés
          </button>
        )}
        <button onClick={() => act(() => onApprove(seeker.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50">✅ Jóváhagyás</button>
        <button onClick={() => { if (confirm("Biztosan törlöd?")) act(() => onDelete(seeker.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50">🗑️ Törlés</button>
      </div>

      {preview && <SeekerPreviewModal seeker={seeker} onClose={() => setPreview(false)} />}
    </div>
  );
}

function Section({ title, count, badge, children, emptyText, defaultOpen = true }: {
  title: string; count: number; badge?: React.ReactNode; children: React.ReactNode; emptyText: string; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-border overflow-hidden mb-6 shadow-sm">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 bg-card hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-base">{title}</h3>
          {badge ?? (count > 0
            ? <Badge color="bg-orange-100 text-orange-700">{count} várakozik</Badge>
            : <Badge color="bg-green-100 text-green-700">✓ Kész</Badge>)}
        </div>
        <span className="text-muted-foreground text-lg">{open ? "▲" : "▼"}</span>
      </button>
      {open && (count === 0
        ? <div className="px-5 py-10 text-center text-muted-foreground text-sm bg-card">{emptyText}</div>
        : children)}
    </div>
  );
}

// ── ELUTASÍTOTT HIRDETÉS KÁRTYA ───────────────────────────────────────────────
function RejectedJobCard({ job, onDelete, onReactivate }: {
  job: SzJob;
  onDelete: (id: number) => void;
  onReactivate: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  return (
    <div className="border-b border-border last:border-0">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
        <div className="w-12 h-12 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-xl shrink-0">❌</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm text-gray-700 line-through">{job.title}</span>
            <Badge color="bg-red-100 text-red-700">Elutasítva</Badge>
            <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
          </div>
          <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
            <span>👤 {job.posterName}</span>
            {job.email && <span>✉ {job.email}</span>}
            <span>🗓️ {fmtDate(job.rejectedAt)}</span>
          </div>
          {job.rejectionReasons && job.rejectionReasons.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {job.rejectionReasons.map(r => (
                <span key={r} className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">{r}</span>
              ))}
            </div>
          )}
        </div>
        <span className={`text-sm shrink-0 mt-1 font-semibold ${open ? "text-primary" : "text-muted-foreground"}`}>
          {open ? "▲" : "▼"}
        </span>
      </button>
      {open && (
        <div className="border-t border-border bg-red-50/20 p-5">
          {job.images.length > 0 && <ImageStrip images={job.images} onLightbox={i => setLb(i)} />}
          <div className="bg-white border border-border rounded-xl p-4 mb-3 text-sm text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto">
            {job.description}
          </div>
          <div className="flex gap-2">
            <button onClick={() => onReactivate(job.id)}
              className="px-4 py-2 rounded-lg bg-amber-500 text-white text-sm font-bold hover:bg-amber-600">
              ♻️ Visszaállítás függőbe
            </button>
            <button onClick={() => { if (confirm("Véglegesen törlöd?")) onDelete(job.id); }}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700">
              🗑️ Végleges törlés
            </button>
          </div>
        </div>
      )}
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

// ── MAIN TAB ─────────────────────────────────────────────────────────────────
export default function SzakmesterModeralasTab() {
  const [pendingJobs, setPendingJobs] = useState<SzJob[]>([]);
  const [rejectedJobs, setRejectedJobs] = useState<SzJob[]>([]);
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
        setPendingJobs(j.filter(x => !x.approvedAt && !x.rejectedAt && !x.deletedAt));
        setRejectedJobs(j.filter(x => x.rejectedAt && !x.deletedAt));
        setMasters(m.filter(x => !x.isApproved));
        setSeekers(s.filter(x => !x.isApproved));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function approveJob(id: number) { await szApi.approveJob(id); load(); }
  async function rejectJob(id: number, reasons: string[]) { await szApi.rejectJob(id, reasons); load(); }
  async function saveJob(id: number, data: Partial<SzJob>) { await szApi.updateJob(id, data); load(); }
  async function approveMaster(id: number) { await szApi.approveMaster(id); load(); }
  async function deleteMaster(id: number) { await szApi.deleteMaster(id); load(); }
  async function approveSeeker(id: number) { await szApi.approveSeeker(id); load(); }
  async function deleteSeeker(id: number) { await szApi.deleteSeeker(id); load(); }

  async function deleteRejectedJob(id: number) {
    await fetch(`/api/admin/szakmester/jobs/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("fagyi_admin_token") ?? ""}` } });
    load();
  }

  async function reactivateJob(id: number) {
    // Clear rejectedAt by updating — we send a special flag
    await fetch(`/api/admin/szakmester/jobs/${id}/reactivate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("fagyi_admin_token") ?? ""}` },
    });
    load();
  }

  const totalPending = pendingJobs.length + masters.length + seekers.length;

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">🚦 Moderálás & Jóváhagyás</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Szerkesztés, jóváhagyás és elutasítás — az elutasítottaknak automatikus email értesítő megy.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {totalPending > 0
            ? <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-sm">🔔 {totalPending} várakozó</span>
            : <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 font-bold text-sm">✓ Minden jóváhagyva</span>}
          <button onClick={load} className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">🔄 Frissítés</button>
        </div>
      </div>

      {/* ─── FÜGGŐBEN LÉVŐ MUNKABÖRZE ── */}
      <Section title="📋 Munkabörze — Jóváhagyásra vár" count={pendingJobs.length} emptyText="Nincs várakozó hirdetés.">
        <div>
          {pendingJobs.map(job => (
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
                      <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">+{job.images.length - 2}</div>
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
                    <Badge color="bg-orange-100 text-orange-700">⏳ Függőben</Badge>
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
                  job={pendingJobs.find(j => j.id === job.id)!}
                  onApprove={approveJob}
                  onReject={rejectJob}
                  onSave={saveJob}
                  onImageUploaded={load}
                  onPreview={() => setPreviewJob(pendingJobs.find(j => j.id === job.id) ?? null)}
                />
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── ELUTASÍTOTT HIRDETÉSEK ── */}
      <Section
        title="🚫 Elutasított hirdetések"
        count={rejectedJobs.length}
        badge={rejectedJobs.length > 0
          ? <Badge color="bg-red-100 text-red-700">{rejectedJobs.length} elutasítva</Badge>
          : <Badge color="bg-gray-100 text-gray-500">0 elutasított</Badge>}
        emptyText="Nincs elutasított hirdetés."
        defaultOpen={rejectedJobs.length > 0}
      >
        <div>
          {rejectedJobs.map(job => (
            <RejectedJobCard key={job.id} job={job} onDelete={deleteRejectedJob} onReactivate={reactivateJob} />
          ))}
        </div>
      </Section>

      {/* ─── MESTEREK ── */}
      <Section title="👷 Szakmester regisztrációk" count={masters.length} emptyText="Nincs várakozó regisztráció.">
        <div>
          {masters.map(m => (
            <div key={m.id} className="border-b border-border last:border-0">
              <button onClick={() => setExpandedMaster(expandedMaster === m.id ? null : m.id)}
                className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
                {m.image
                  ? <img src={m.image} alt={m.name} className="w-12 h-12 rounded-full object-cover border-2 border-border shrink-0" />
                  : <div className="w-12 h-12 rounded-full bg-muted/50 border border-dashed border-border flex items-center justify-center text-xl shrink-0">👷</div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{m.name}</span>
                    <Badge color="bg-blue-100 text-blue-700">{m.category}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>📍 {m.city}, {m.county}</span>
                    <span>🗓️ {fmtDate(m.createdAt)}</span>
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
      <Section title="🔍 Munkát keresők" count={seekers.length} emptyText="Nincs várakozó munkakereső.">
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
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>📍 {s.city}, {s.county}</span>
                    <span>🗓️ {fmtDate(s.createdAt)}</span>
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedSeeker === s.id ? "text-primary" : "text-muted-foreground"}`}>
                  {expandedSeeker === s.id ? "▲ Bezár" : "▼ Megnyit"}
                </span>
              </button>
              {expandedSeeker === s.id && (
                <SeekerDetailPanel seeker={s} onApprove={approveSeeker} onDelete={deleteSeeker} onSaved={load} />
              )}
            </div>
          ))}
        </div>
      </Section>

      {previewJob && <JobPreviewModal job={previewJob} onClose={() => setPreviewJob(null)} />}
      {previewMaster && <MasterPreviewModal master={previewMaster} onClose={() => setPreviewMaster(null)} />}
    </div>
  );
}
