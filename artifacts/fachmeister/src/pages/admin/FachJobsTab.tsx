import { useState, useEffect } from "react";
import { fachApi, type SzJob } from "../../lib/fach-api";
import { UploadButton, Spinner, Lightbox, ImageStrip } from "./FachShared";

function JobPreviewModal({ job, onClose, onEdit }: { job: SzJob; onClose: () => void; onEdit: () => void }) {
  const [lb, setLb] = useState<number | null>(null);
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-6 px-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <div className="rounded-t-3xl bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full px-3 py-1.5 text-sm font-bold">✕ Schließen</button>
          <span className="inline-block bg-amber-400 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-2">🔍 VORSCHAU</span>
          <h2 className="text-xl font-black text-white">{job.title}</h2>
          <p className="text-blue-200 text-sm mt-1">📍 {job.city}, {job.county} · 📂 {job.category}</p>
        </div>
        <div className="px-6 pt-5 pb-7 space-y-4">
          {job.images.length > 0 && <ImageStrip images={job.images} onLightbox={i => setLb(i)} />}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{job.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {([["Auftraggeber", job.posterName], ["Start", job.startDate], ["Frist", job.deadline], ["Eingereicht", job.createdAt?.slice(0,10)]] as [string, string][]).map(([l, v]) => (
              <div key={l} className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 font-semibold mb-0.5">{l}</p>
                <p className="text-sm font-bold text-gray-800">{v ?? "—"}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={onEdit} className="px-4 py-2 rounded-lg bg-amber-100 text-amber-700 text-sm font-bold hover:bg-amber-200">✏️ Bearbeiten</button>
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Schließen</button>
          </div>
        </div>
      </div>
      {lb !== null && <Lightbox images={job.images} index={lb} onClose={() => setLb(null)} />}
    </div>
  );
}

function JobEditModal({ job, onClose, onSaved }: { job: SzJob; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    title: job.title, description: job.description, category: job.category, city: job.city,
    county: job.county, zipCode: job.zipCode ?? "", startDate: job.startDate ?? "",
    deadline: job.deadline ?? "", posterName: job.posterName, phone: job.phone ?? "",
    email: job.email ?? "", whatsappPhone: job.whatsappPhone ?? "", viberPhone: job.viberPhone ?? "",
    facebook: job.facebook ?? "", instagram: job.instagram ?? "", tiktok: job.tiktok ?? "",
    linkedin: job.linkedin ?? "", youtube: job.youtube ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    if (!form.title || !form.description) { setError("Titel und Beschreibung sind Pflichtfelder"); return; }
    setSaving(true); setError(null);
    try {
      await fachApi.updateJob(job.id, {
        ...form,
        zipCode: form.zipCode || null, phone: form.phone || null, email: form.email || null,
        whatsappPhone: form.whatsappPhone || null, viberPhone: form.viberPhone || null,
        facebook: form.facebook || null, instagram: form.instagram || null,
        tiktok: form.tiktok || null, linkedin: form.linkedin || null, youtube: form.youtube || null,
      });
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h3 className="font-bold text-lg">✏️ Inserat bearbeiten</h3>
            <p className="text-xs text-muted-foreground">#{job.id} · {job.approvedAt ? "✅ Genehmigt" : "⏳ Wartend"}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Titel*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.title} onChange={f("title")} />
            </div>
            {([["category","Kategorie"],["posterName","Auftraggeber"],["city","Stadt"],["county","Bundesland"],["zipCode","PLZ"],["phone","Telefon"],["email","E-Mail"],["whatsappPhone","WhatsApp"],["viberPhone","Viber"]] as [string,string][]).map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Startdatum</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.startDate} onChange={f("startDate")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Frist</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.deadline} onChange={f("deadline")} />
            </div>
          </div>
          <div className="border-t border-border pt-3">
            <p className="text-xs font-black text-muted-foreground uppercase tracking-wide mb-2">Social Media &amp; Video</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([["facebook","📘 Facebook"],["instagram","📸 Instagram"],["tiktok","🎵 TikTok"],["linkedin","💼 LinkedIn"]] as [string,string][]).map(([k,label]) => (
                <div key={k}>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                  <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} placeholder="https://..." />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-muted-foreground mb-1">▶ YouTube URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.youtube} onChange={f("youtube")} placeholder="https://youtube.com/watch?v=..." />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Beschreibung*</label>
            <textarea rows={5} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>
          {job.images.length > 0 && (
            <div className="border-t border-border pt-3">
              <label className="block text-xs font-semibold text-muted-foreground mb-2">📷 Fotos ({job.images.length})</label>
              <div className="flex gap-2 flex-wrap">
                {job.images.map((img, i) => (
                  <a key={i} href={img} target="_blank" rel="noreferrer">
                    <img src={img} alt={`Bild ${i+1}`} className="w-24 h-24 object-cover rounded-xl border-2 border-border hover:border-primary transition-colors"
                      onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!job.approvedAt && (
              <button onClick={async () => { await fachApi.approveJob(job.id); onSaved(); onClose(); }}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700">✅ Genehmigen</button>
            )}
            <button onClick={async () => { if (!confirm("Ablehnen?")) return; await fachApi.rejectJob(job.id, []); onSaved(); onClose(); }}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 border border-red-200">❌ Ablehnen</button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
            <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {saving ? "Speichern..." : "💾 Speichern"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FachJobsTab() {
  const [jobs, setJobs] = useState<SzJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<SzJob | null>(null);
  const [editing, setEditing] = useState<SzJob | null>(null);

  function load() {
    setLoading(true);
    fachApi.getJobs().then(setJobs).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = jobs.filter((j) => {
    if (filter === "pending" && j.approvedAt) return false;
    if (filter === "approved" && !j.approvedAt) return false;
    if (search) {
      const q = search.toLowerCase();
      return j.title.toLowerCase().includes(q) || j.city.toLowerCase().includes(q) || j.posterName.toLowerCase().includes(q) || j.category.toLowerCase().includes(q);
    }
    return true;
  });

  const pendingCount = jobs.filter(j => !j.approvedAt).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Jobbörse Inserate</h2>
          {pendingCount > 0 && <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">⏳ {pendingCount} wartend</span>}
        </div>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="rounded-lg border border-border bg-background px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Alle ({jobs.length})</option>
            <option value="pending">Wartend ({pendingCount})</option>
            <option value="approved">Genehmigt ({jobs.filter(j => j.approvedAt).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Klick auf eine <strong>Inserat-Zeile</strong> für Details und Bearbeitung
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          {filter === "pending" ? "✅ Keine wartenden Inserate!" : "Keine Inserate gefunden."}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((job) => (
            <div key={job.id} onClick={() => setPreview(job)}
              className={`rounded-2xl border p-4 transition-all hover:shadow-md cursor-pointer ${
                job.approvedAt ? "border-green-200 bg-green-50/20 hover:border-green-400" : "border-yellow-200 bg-yellow-50/30 hover:border-yellow-400"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                {job.images.length > 0 && (
                  <div className="flex gap-1.5 shrink-0">
                    {job.images.slice(0, 2).map((img, i) => (
                      <img key={i} src={img} alt="" className="w-14 h-14 object-cover rounded-xl border-2 border-border"
                        onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    ))}
                    {job.images.length > 2 && (
                      <div className="w-14 h-14 rounded-xl bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">+{job.images.length - 2}</div>
                    )}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${job.approvedAt ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {job.approvedAt ? "✅ Genehmigt" : "⏳ Wartend"}
                    </span>
                    <span className="text-xs text-muted-foreground">#{job.id}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{job.category}</span>
                    {job.images.length > 0 && <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">📷 {job.images.length}</span>}
                  </div>
                  <h3 className="font-semibold text-base">{job.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{job.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>📍 {job.city}, {job.county}</span>
                    <span>👤 {job.posterName}</span>
                    {job.phone && <span>📞 {job.phone}</span>}
                    <span>📅 Eingereicht: {job.createdAt?.slice(0,10)}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setPreview(job)} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors">👁️ Vorschau</button>
                  <button onClick={() => setEditing(job)} className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200 transition-colors">✏️ Bearbeiten</button>
                  <UploadButton label="Fotos" multiple size="sm" onUpload={async files => { await fachApi.uploadJobImages(job.id, files.slice(0,3)); load(); }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && <JobPreviewModal job={preview} onClose={() => setPreview(null)} onEdit={() => { const j = preview; setPreview(null); setEditing(j); }} />}
      {editing && <JobEditModal job={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}
