/**
 * FachModeralasTab.tsx — SzakmesterModeralasTab PONTOS MÁSOLATA (német fordítás)
 * Moderierung & Genehmigung: Jobbörse, Handwerker, Arbeitssuchende
 */
import { useState, useEffect, useRef } from "react";
import { fachApi, type SzJob, type SzMaster, type SzJobSeeker } from "../../lib/fach-api";

const REJECTION_REASONS = [
  "Unangemessener Inhalt",
  "Unzureichende Beschreibung",
  "Unangemessene Bilder",
  "Unwahre oder irreführende Angaben",
  "Doppeltes Inserat",
  "Sonstiger Verstoß",
];

const CATEGORIES = [
  "Elektriker","Klempner","Maler & Lackierer","Maurer & Bauarbeiten",
  "Zimmermann & Dachdecker","Kfz-Mechaniker","Garten & Landschaft","Reinigung","Schlosser","Fliesenleger",
  "Tischler","Gasinstallateur","Klimaanlage & Wärmepumpe","Sonstiges",
];

const COUNTIES = [
  // Österreich
  "Wien","Niederösterreich","Oberösterreich","Steiermark","Tirol","Salzburg","Kärnten","Vorarlberg","Burgenland",
  // Deutschland
  "Bayern","Baden-Württemberg","Nordrhein-Westfalen","Berlin","Hamburg","Bremen",
  "Hessen","Sachsen","Thüringen","Brandenburg","Mecklenburg-Vorpommern",
  "Sachsen-Anhalt","Schleswig-Holstein","Rheinland-Pfalz","Saarland","Niedersachsen",
];

function fmtDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString("de-DE", {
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
             className="px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-bold rounded-lg hover:bg-white">🔗 Öffnen</a>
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
          <img src={img} alt={`Bild ${i + 1}`}
            className="w-36 h-36 object-cover rounded-xl border-2 border-border group-hover:border-primary transition-all shadow cursor-zoom-in"
            onError={e => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Crect width='144' height='144' fill='%23f1f5f9'/%3E%3Ctext x='72' y='76' text-anchor='middle' fill='%2394a3b8' font-size='12'%3EFehler%3C/text%3E%3C/svg%3E"; }} />
          <span className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">🔍 Vergrößern</span>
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
        {busy ? "⏳ Hochladen..." : done ? "✓ Hochgeladen!" : `📤 ${label}`}
      </button>
    </>
  );
}

// ── ABLEHNUNG MODAL ───────────────────────────────────────────────────────────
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
        <h3 className="text-lg font-black text-red-700 mb-1">❌ Inserat ablehnen</h3>
        <p className="text-sm text-gray-500 mb-1">Inserat: <strong className="text-gray-800">{jobTitle}</strong></p>
        {posterEmail ? (
          <p className="text-sm text-gray-500 mb-4">E-Mail-Benachrichtigung an: <strong className="text-gray-800">{posterEmail}</strong></p>
        ) : (
          <div className="mb-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            ⚠️ Kein E-Mail des Inserenten — keine Benachrichtigung möglich.
          </div>
        )}
        <p className="text-sm font-bold text-gray-700 mb-3">Ablehnungsgrund(e) auswählen:</p>
        <div className="space-y-2 mb-5">
          {REJECTION_REASONS.map(r => (
            <label key={r} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
              selected.includes(r) ? "border-red-400 bg-red-50" : "border-gray-200 hover:border-gray-300"
            }`}>
              <input type="checkbox" checked={selected.includes(r)} onChange={() => toggle(r)} className="w-4 h-4 accent-red-500" />
              <span className="text-sm font-medium text-gray-800">{r}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={busy} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50">Abbrechen</button>
          <button onClick={() => onConfirm(selected)} disabled={busy || selected.length === 0}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors">
            {busy ? "⏳ Ablehnen..." : `❌ Ablehnen${posterEmail ? " + E-Mail" : ""} (${selected.length} Grund${selected.length !== 1 ? "e" : ""})`}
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

  function notify(text: string, ok = true) { setMsg({ text, ok }); setTimeout(() => setMsg(null), 3000); }
  async function act(fn: () => Promise<void>) { setBusy(true); try { await fn(); } finally { setBusy(false); } }

  async function handleSave() {
    await act(async () => { await onSave(job.id, form); setEditing(false); notify("✓ Gespeichert!"); });
  }
  async function handleReject(reasons: string[]) {
    await act(async () => { await onReject(job.id, reasons); setShowReject(false); });
  }

  const fi = (field: keyof SzJob) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  const inputCls = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && (
        <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{msg.text}</div>
      )}
      {job.images.length > 0 ? (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
            <span>⚠️</span>
            <span className="text-sm font-bold text-amber-800">Bilder vor Genehmigung prüfen! — {job.images.length} Stk.</span>
          </div>
          <ImageStrip images={job.images} onLightbox={i => setLb(i)} />
        </div>
      ) : (
        <div className="flex items-center gap-2 mb-4 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-muted-foreground">
          🖼️ Keine Bilder hochgeladen
        </div>
      )}

      {editing ? (
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide mb-1">✏️ Bearbeitungsmodus</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Titel</label>
              <input className={inputCls} value={form.title ?? ""} onChange={fi("title")} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Beschreibung</label>
              <textarea rows={4} className={inputCls} value={form.description ?? ""} onChange={fi("description")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategorie</label>
              <select className={inputCls} value={form.category ?? ""} onChange={fi("category")}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bundesland</label>
              <select className={inputCls} value={form.county ?? ""} onChange={fi("county")}>
                {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Stadt</label>
              <input className={inputCls} value={form.city ?? ""} onChange={fi("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">PLZ</label>
              <input className={inputCls} value={form.zipCode ?? ""} onChange={fi("zipCode")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Inserent</label>
              <input className={inputCls} value={form.posterName ?? ""} onChange={fi("posterName")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className={inputCls} value={form.phone ?? ""} onChange={fi("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">E-Mail</label>
              <input className={inputCls} value={form.email ?? ""} onChange={fi("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className={inputCls} value={form.whatsappPhone ?? ""} onChange={fi("whatsappPhone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Startdatum</label>
              <input type="date" className={inputCls} value={form.startDate ?? ""} onChange={fi("startDate")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Frist</label>
              <input type="date" className={inputCls} value={form.deadline ?? ""} onChange={fi("deadline")} />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy} className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
              {busy ? "⏳ Speichern..." : "💾 Speichern"}
            </button>
            <button onClick={() => { setEditing(false); setForm({ ...job }); }} className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50">Abbrechen</button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl p-4 mb-4">
          <h3 className="font-bold text-base text-foreground mb-1">{job.title}</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
            <span className="text-xs text-muted-foreground">📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto text-foreground leading-relaxed mb-3">{job.description}</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
            <div><span className="font-semibold block">Inserent</span>{job.posterName}</div>
            <div><span className="font-semibold block">Telefon</span>{job.phone ?? "—"}</div>
            <div><span className="font-semibold block">Start</span>{job.startDate}</div>
            <div><span className="font-semibold block">Frist</span>{job.deadline}</div>
          </div>
        </div>
      )}

      {!editing && (
        <div className="flex flex-wrap gap-2">
          <button onClick={onPreview} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">👁️ Vorschau</button>
          <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600">✏️ Bearbeiten</button>
          <UploadButton label="Bilder (max 3)" multiple onUpload={async files => { await fachApi.uploadJobImages(job.id, files.slice(0, 3)); onImageUploaded(); }} />
          <button onClick={() => act(() => onApprove(job.id))} disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50">✅ Genehmigen</button>
          <button onClick={() => setShowReject(true)} disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50">❌ Ablehnen</button>
        </div>
      )}

      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
      {showReject && (
        <RejectModal jobTitle={job.title} posterEmail={job.email}
          onConfirm={handleReject} onCancel={() => setShowReject(false)} busy={busy} />
      )}
    </div>
  );
}

// ── MASTER DETAIL PANEL ───────────────────────────────────────────────────────
function Field({ label, value, empty = "Nicht angegeben" }: { label: string; value: string | null | undefined | number; empty?: string }) {
  const v = value !== null && value !== undefined && value !== "" ? String(value) : null;
  return (
    <div>
      <span className="block text-xs font-semibold text-muted-foreground mb-0.5">{label}</span>
      {v ? <span className="text-sm text-foreground break-all">{v}</span> : <span className="text-sm text-gray-300 italic">{empty}</span>}
    </div>
  );
}

function MasterPreviewModal({ master, onClose }: { master: SzMaster; onClose: () => void }) {
  const [lb, setLb] = useState<number | null>(null);
  const imgs = master.image ? [master.image] : [];
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <div className="relative h-48 rounded-t-3xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-primary to-primary/60">
          <button onClick={onClose} className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Schließen</button>
          <div className="relative z-10 flex flex-col items-center gap-2">
            {master.image
              ? <button onClick={() => setLb(0)}><img src={master.image!} alt={master.name} className="w-20 h-20 rounded-2xl object-cover border-4 border-white/60 shadow-lg cursor-zoom-in" /></button>
              : <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-lg" style={{ background: "rgba(255,255,255,0.2)" }}>🛠️</div>}
            <span className="bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full">🔍 VORSCHAU</span>
          </div>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          <h2 className="text-xl font-black text-foreground">{master.name}</h2>
          <p className="text-sm text-gray-500">📍 {master.city}, {master.county}</p>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <p className="text-foreground text-sm leading-relaxed italic">„{master.description}"</p>
          </div>
          {imgs.length > 0 && <ImageStrip images={imgs} onLightbox={i => setLb(i)} />}
          <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-4 space-y-2">
            {master.phone && <p className="text-sm font-bold">☎ {master.phone}</p>}
            {master.email && <p className="text-sm">✉ {master.email}</p>}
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
        <div className="rounded-t-3xl bg-gradient-to-r from-[#1e3a8a] to-[#1d4ed8] px-6 py-5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Schließen</button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">🔍 VORSCHAU</span>
          <h2 className="text-xl font-black text-white">{job.title}</h2>
          <p className="text-blue-200 text-sm mt-1">📍 {job.city}, {job.county} · 📂 {job.category}</p>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          {job.images.length > 0 && <ImageStrip images={job.images} onLightbox={i => setLb(i)} />}
          <div className="bg-gray-50 rounded-2xl p-4"><p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{job.description}</p></div>
          <div className="grid grid-cols-2 gap-3">
            {[["Inserent", job.posterName], ["Start", job.startDate], ["Frist", job.deadline], ["Erstellt", fmtDate(job.createdAt)]].map(([l, v]) => (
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
  "Elektriker","Klempner & Sanitär","Gasinstallateur & Heizung","Maurer","Verputzer",
  "Gipser","Maler & Lackierer","Tapezier","Fliesenleger","Parkettleger",
  "Zimmermann & Dachdecker","Schlosser","Wärmepumpe & Klimaanlage","Solaranlage",
  "Schwimmbad & Pool","Brunnenbauer","Einbaumöbel","Garagentor & Zaun","Fenstermontage",
  "Umzug & Entrümpelung","Baumfällung","Reinigung & Haushalt","Garten & Landschaft",
  "Innenarchitekt","Kaminkehrer","Glaserei","Blechner","Autosattler","Kfz-Mechaniker",
  "Autoreinigung","Reifenmonteur","IT & Webentwicklung","Fotograf & Video","Sonstiges",
];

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
  function notify(text: string, ok = true) { setMsg({ text, ok }); setTimeout(() => setMsg(null), 3000); }

  async function handleSave() {
    await act(async () => { await fachApi.updateMaster(master.id, form); setEditing(false); notify("✓ Gespeichert!"); onImageUploaded(); });
  }

  const fi = (field: keyof SzMaster) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{msg.text}</div>}
      <div className="mb-5">
        {imgs.length > 0 ? (
          <>
            <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-100 border border-amber-300 rounded-lg">
              <span>⚠️</span><span className="text-sm font-bold text-amber-800">Profilbild vor Genehmigung prüfen!</span>
            </div>
            <ImageStrip images={imgs} onLightbox={i => setLb(i)} />
          </>
        ) : (
          <div className="flex items-center gap-2 mb-1 px-3 py-2.5 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-sm text-gray-400">
            🖼️ <strong>Kein Profilbild hochgeladen</strong>
          </div>
        )}
      </div>

      {editing ? (
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide">✏️ Handwerker-Daten — Bearbeitung</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Name</label><input className={inp} value={form.name ?? ""} onChange={fi("name")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Kategorie / Gewerk</label>
              <select className={inp} value={form.category ?? ""} onChange={fi("category")}>{MASTER_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Bundesland</label>
              <select className={inp} value={form.county ?? ""} onChange={fi("county")}>{COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Stadt</label><input className={inp} value={form.city ?? ""} onChange={fi("city")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">PLZ</label><input className={inp} value={form.zipCode ?? ""} onChange={fi("zipCode")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Paket (Tage)</label><input type="number" className={inp} value={form.packageDays ?? ""} onChange={fi("packageDays")} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-muted-foreground mb-1">Vorstellung</label><textarea rows={4} className={inp} value={form.description ?? ""} onChange={fi("description")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label><input className={inp} value={form.phone ?? ""} onChange={fi("phone")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">E-Mail</label><input className={inp} value={form.email ?? ""} onChange={fi("email")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label><input className={inp} value={form.whatsapp ?? ""} onChange={fi("whatsapp")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label><input className={inp} value={form.viber ?? ""} onChange={fi("viber")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">📘 Facebook</label><input className={inp} value={form.facebook ?? ""} onChange={fi("facebook")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">📸 Instagram</label><input className={inp} value={form.instagram ?? ""} onChange={fi("instagram")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">▶ YouTube</label><input className={inp} value={form.youtube ?? ""} onChange={fi("youtube")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">🌐 Webseite</label><input className={inp} value={form.website ?? ""} onChange={fi("website")} /></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy} className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">{busy ? "⏳ Speichern..." : "💾 Speichern"}</button>
            <button onClick={() => { setEditing(false); setForm({ ...master }); }} className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50">Abbrechen</button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl p-4 mb-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Field label="Name" value={master.name} />
            <Field label="Kategorie" value={master.category} />
            <Field label="Bundesland" value={master.county} />
            <Field label="Stadt" value={master.city} />
            <Field label="PLZ" value={master.zipCode} />
            <Field label="Paket" value={`${master.packageDays} Tage`} />
            <Field label="Telefon" value={master.phone} />
            <Field label="E-Mail" value={master.email} />
            <Field label="WhatsApp" value={master.whatsapp} />
            <Field label="Viber" value={master.viber} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-muted-foreground mb-1">Vorstellung</span>
            <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
              {master.description || <span className="text-gray-300 italic">Nicht angegeben</span>}
            </div>
          </div>
          <div className="text-xs text-muted-foreground pt-2 border-t border-border flex gap-4">
            <span>👁️ {master.views} Aufrufe</span>
            <span>❤️ {master.likes} Likes</span>
            <span>📅 Registriert: {fmtDate(master.createdAt)}</span>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button onClick={onPreview} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">👁️ Vorschau</button>
        {!editing && <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600">✏️ Bearbeiten</button>}
        <UploadButton label="Profilbild" onUpload={async files => { await fachApi.uploadMasterImage(master.id, files[0]!); onImageUploaded(); }} />
        <button onClick={() => act(() => onApprove(master.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50">✅ Genehmigen</button>
        <button onClick={() => { if (confirm("Wirklich löschen?")) act(() => onDelete(master.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50">🗑️ Löschen</button>
      </div>
      {lb !== null && <Lightbox images={imgs} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

const SPECIALTIES = [
  "Elektriker","Klempner & Sanitär","Gasinstallateur","Maurer","Maler & Lackierer",
  "Fliesenleger","Tischler","Schlosser","Klimaanlage & Wärmepumpe","Solaranlage","Garten & Landschaft",
  "Gipser","Zimmermann & Dachdecker","Kfz-Mechaniker","Reifenmonteur","IT","Reinigung","Transport","Sonstiges",
];

function SeekerPreviewModal({ seeker, onClose }: { seeker: SzJobSeeker; onClose: () => void }) {
  const wt = (t: string | null) => t === "full" ? "Vollzeit" : t === "part" ? "Teilzeit" : t === "freelance" ? "Freiberuflich" : (t ?? "—");
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="rounded-t-3xl bg-gradient-to-r from-[#14532d] to-[#15803d] px-6 py-5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Schließen</button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">🔍 VORSCHAU</span>
          <h2 className="text-xl font-black text-white">{seeker.name}</h2>
          <p className="text-green-200 text-sm mt-1">🔧 {seeker.specialty} · 📍 {seeker.city}, {seeker.county} · 🎂 {seeker.birthYear}</p>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[["Arbeitstyp", wt(seeker.workType)], ["Telefon", seeker.phone], ["E-Mail", seeker.email],
              ["WhatsApp", seeker.whatsapp], ["Viber", seeker.viber], ["Kontakt-Präferenz", seeker.contactPreference],
              ["Verfügbar ab", seeker.availableFrom], ["Verfügbar bis", seeker.availableTo]].map(([l, v]) => (
              <div key={l} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 font-semibold mb-0.5">{l}</p>
                <p className={`text-sm font-bold ${v ? "text-gray-800" : "text-gray-300 italic font-normal"}`}>{v ?? "Nicht angegeben"}</p>
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Erfahrung / Frühere Tätigkeiten</p>
            <div className="bg-gray-50 rounded-xl p-4 text-sm whitespace-pre-wrap text-gray-800 leading-relaxed">{seeker.workHistory}</div>
          </div>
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
    await act(async () => { await fachApi.updateSeeker(seeker.id, form); setEditing(false); notify("✓ Gespeichert!"); onSaved(); });
  }

  const fi = (field: keyof SzJobSeeker) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  const wt = (t: string | null) => t === "full" ? "Vollzeit" : t === "part" ? "Teilzeit" : t === "freelance" ? "Freiberuflich" : (t ?? "—");
  const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="border-t-2 border-amber-300 bg-amber-50/30 p-5">
      {msg && <div className={`mb-3 px-3 py-2 rounded-lg text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{msg.text}</div>}

      {editing ? (
        <div className="bg-white border-2 border-primary/30 rounded-xl p-4 mb-4 space-y-3">
          <p className="text-xs font-black text-primary uppercase tracking-wide">✏️ Arbeitssuchende-Daten — Bearbeitung</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Name</label><input className={inp} value={form.name ?? ""} onChange={fi("name")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Fachgebiet</label>
              <select className={inp} value={form.specialty ?? ""} onChange={fi("specialty")}>{SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Bundesland</label>
              <select className={inp} value={form.county ?? ""} onChange={fi("county")}>{COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Stadt</label><input className={inp} value={form.city ?? ""} onChange={fi("city")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Geburtsjahr</label><input type="number" className={inp} value={form.birthYear ?? ""} onChange={fi("birthYear")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Arbeitstyp</label>
              <select className={inp} value={form.workType ?? ""} onChange={fi("workType")}>
                <option value="">— Keine Angabe —</option>
                <option value="full">Vollzeit</option>
                <option value="part">Teilzeit</option>
                <option value="freelance">Freiberuflich</option>
              </select></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label><input className={inp} value={form.phone ?? ""} onChange={fi("phone")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">E-Mail</label><input className={inp} value={form.email ?? ""} onChange={fi("email")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Verfügbar ab</label><input type="date" className={inp} value={form.availableFrom ?? ""} onChange={fi("availableFrom")} /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Verfügbar bis</label><input type="date" className={inp} value={form.availableTo ?? ""} onChange={fi("availableTo")} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-muted-foreground mb-1">Erfahrung / Frühere Tätigkeiten</label><textarea rows={4} className={inp} value={form.workHistory ?? ""} onChange={fi("workHistory")} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-muted-foreground mb-1">Kurzbeschreibung</label><textarea rows={3} className={inp} value={form.bio ?? ""} onChange={fi("bio")} /></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={busy} className="px-5 py-2 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">{busy ? "⏳ Speichern..." : "💾 Speichern"}</button>
            <button onClick={() => { setEditing(false); setForm({ ...seeker }); }} className="px-5 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50">Abbrechen</button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl p-4 mb-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Field label="Name" value={seeker.name} />
            <Field label="Fachgebiet" value={seeker.specialty} />
            <Field label="Bundesland" value={seeker.county} />
            <Field label="Stadt" value={seeker.city} />
            <Field label="Geburtsjahr" value={seeker.birthYear} />
            <Field label="Arbeitstyp" value={wt(seeker.workType)} />
            <Field label="Telefon" value={seeker.phone} />
            <Field label="E-Mail" value={seeker.email} />
            <Field label="Verfügbar ab" value={seeker.availableFrom} />
            <Field label="Verfügbar bis" value={seeker.availableTo} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-muted-foreground mb-1">Erfahrung</span>
            <div className="bg-gray-50 rounded-lg p-3 text-sm whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
              {seeker.workHistory || <span className="text-gray-300 italic">Nicht angegeben</span>}
            </div>
          </div>
          <div className="text-xs text-muted-foreground pt-2 border-t border-border">📅 Registriert: {fmtDate(seeker.createdAt)}</div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setPreview(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">👁️ Vorschau</button>
        {!editing && <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600">✏️ Bearbeiten</button>}
        <button onClick={() => act(() => onApprove(seeker.id))} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:opacity-50">✅ Genehmigen</button>
        <button onClick={() => { if (confirm("Wirklich löschen?")) act(() => onDelete(seeker.id)); }} disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50">🗑️ Löschen</button>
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
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between px-5 py-4 bg-card hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-base">{title}</h3>
          {badge ?? (count > 0
            ? <Badge color="bg-orange-100 text-orange-700">{count} wartend</Badge>
            : <Badge color="bg-green-100 text-green-700">✓ Erledigt</Badge>)}
        </div>
        <span className="text-muted-foreground text-lg">{open ? "▲" : "▼"}</span>
      </button>
      {open && (count === 0
        ? <div className="px-5 py-10 text-center text-muted-foreground text-sm bg-card">{emptyText}</div>
        : children)}
    </div>
  );
}

function RejectedJobCard({ job, onDelete, onReactivate }: { job: SzJob; onDelete: (id: number) => void; onReactivate: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  return (
    <div className="border-b border-border last:border-0">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
        <div className="w-12 h-12 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-xl shrink-0">❌</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm text-gray-700 line-through">{job.title}</span>
            <Badge color="bg-red-100 text-red-700">Abgelehnt</Badge>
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
        <span className={`text-sm shrink-0 mt-1 font-semibold ${open ? "text-primary" : "text-muted-foreground"}`}>{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-border bg-red-50/20 p-5">
          {job.images.length > 0 && <ImageStrip images={job.images} onLightbox={i => setLb(i)} />}
          <div className="bg-white border border-border rounded-xl p-4 mb-3 text-sm text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto">{job.description}</div>
          <div className="flex gap-2">
            <button onClick={() => onReactivate(job.id)} className="px-4 py-2 rounded-lg bg-amber-500 text-white text-sm font-bold hover:bg-amber-600">♻️ Wieder auf Ausstehend</button>
            <button onClick={() => { if (confirm("Endgültig löschen?")) onDelete(job.id); }} className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-bold hover:bg-red-700">🗑️ Endgültig löschen</button>
          </div>
        </div>
      )}
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

// ── MAIN TAB ─────────────────────────────────────────────────────────────────
export default function FachModeralasTab() {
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
    Promise.all([fachApi.getJobs(), fachApi.getMasters(), fachApi.getSeekers()])
      .then(([j, m, s]) => {
        setPendingJobs(j.filter(x => !x.approvedAt && !x.rejectedAt && !x.deletedAt));
        setRejectedJobs(j.filter(x => x.rejectedAt && !x.deletedAt));
        setMasters(m.filter(x => !x.isApproved));
        setSeekers(s.filter(x => !x.isApproved));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Ladefehler"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function approveJob(id: number) { await fachApi.approveJob(id); load(); }
  async function rejectJob(id: number, reasons: string[]) { await fachApi.rejectJob(id, reasons); load(); }
  async function saveJob(id: number, data: Partial<SzJob>) { await fachApi.updateJob(id, data); load(); }
  async function approveMaster(id: number) { await fachApi.approveMaster(id); load(); }
  async function deleteMaster(id: number) { await fachApi.deleteMaster(id); load(); }
  async function approveSeeker(id: number) { await fachApi.approveSeeker(id); load(); }
  async function deleteSeeker(id: number) { await fachApi.deleteSeeker(id); load(); }

  async function deleteRejectedJob(id: number) {
    await fetch(`/api/admin/szakmester/jobs/${id}`, { method: "DELETE", headers: { Authorization: "Bearer fachmeister2024" } });
    load();
  }
  async function reactivateJob(id: number) {
    await fetch(`/api/admin/szakmester/jobs/${id}/reactivate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer fachmeister2024" },
    });
    load();
  }

  const totalPending = pendingJobs.length + masters.length + seekers.length;

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold">🚦 Moderierung & Genehmigung</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Bearbeitung, Genehmigung und Ablehnung — abgelehnte Inserate erhalten automatisch eine E-Mail-Benachrichtigung.</p>
        </div>
        <div className="flex items-center gap-3">
          {totalPending > 0
            ? <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-sm">🔔 {totalPending} wartend</span>
            : <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 font-bold text-sm">✓ Alles genehmigt</span>}
          <button onClick={load} className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">🔄 Aktualisieren</button>
        </div>
      </div>

      <Section title="📋 Jobbörse — Genehmigung ausstehend" count={pendingJobs.length} emptyText="Keine ausstehenden Inserate.">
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
                    {job.images.length > 2 && <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">+{job.images.length - 2}</div>}
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-muted/50 border border-dashed border-border flex items-center justify-center text-lg text-muted-foreground shrink-0">📋</div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{job.title}</span>
                    <Badge color="bg-blue-100 text-blue-700">{job.category}</Badge>
                    {job.images.length > 0 ? <Badge color="bg-amber-100 text-amber-700">📷 {job.images.length} Bilder</Badge> : <Badge color="bg-gray-100 text-gray-500">Keine Bilder</Badge>}
                    <Badge color="bg-orange-100 text-orange-700">⏳ Ausstehend</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-3">
                    <span>👤 {job.posterName}</span>
                    <span>📍 {job.city}, {job.county}</span>
                    <span>🗓️ {fmtDate(job.createdAt)}</span>
                  </div>
                </div>
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedJob === job.id ? "text-primary" : "text-muted-foreground"}`}>{expandedJob === job.id ? "▲ Schließen" : "▼ Öffnen"}</span>
              </button>
              {expandedJob === job.id && (
                <JobDetailPanel job={pendingJobs.find(j => j.id === job.id)!}
                  onApprove={approveJob} onReject={rejectJob} onSave={saveJob}
                  onImageUploaded={load} onPreview={() => setPreviewJob(pendingJobs.find(j => j.id === job.id) ?? null)} />
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="🚫 Abgelehnte Inserate" count={rejectedJobs.length}
        badge={rejectedJobs.length > 0 ? <Badge color="bg-red-100 text-red-700">{rejectedJobs.length} abgelehnt</Badge> : <Badge color="bg-gray-100 text-gray-500">0 abgelehnt</Badge>}
        emptyText="Keine abgelehnten Inserate." defaultOpen={rejectedJobs.length > 0}>
        <div>
          {rejectedJobs.map(job => <RejectedJobCard key={job.id} job={job} onDelete={deleteRejectedJob} onReactivate={reactivateJob} />)}
        </div>
      </Section>

      <Section title="👷 Handwerker-Registrierungen" count={masters.length} emptyText="Keine ausstehenden Registrierungen.">
        <div>
          {masters.map(m => (
            <div key={m.id} className="border-b border-border last:border-0">
              <button onClick={() => setExpandedMaster(expandedMaster === m.id ? null : m.id)}
                className="w-full flex items-start gap-3 px-5 py-4 hover:bg-muted/20 transition-colors text-left">
                {m.image ? <img src={m.image} alt={m.name} className="w-12 h-12 rounded-full object-cover border-2 border-border shrink-0" />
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
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedMaster === m.id ? "text-primary" : "text-muted-foreground"}`}>{expandedMaster === m.id ? "▲ Schließen" : "▼ Öffnen"}</span>
              </button>
              {expandedMaster === m.id && (
                <MasterDetailPanel master={masters.find(x => x.id === m.id)!}
                  onApprove={approveMaster} onDelete={deleteMaster}
                  onImageUploaded={load} onPreview={() => setPreviewMaster(masters.find(x => x.id === m.id) ?? null)} />
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="🔍 Arbeitssuchende" count={seekers.length} emptyText="Keine ausstehenden Arbeitssuchenden.">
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
                <span className={`text-sm shrink-0 mt-1 font-semibold ${expandedSeeker === s.id ? "text-primary" : "text-muted-foreground"}`}>{expandedSeeker === s.id ? "▲ Schließen" : "▼ Öffnen"}</span>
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
