import { useState, useEffect } from "react";
import { szApi, type SzJob } from "../../lib/szakmester-api";
import { JobPreviewModal, UploadButton } from "../../components/szakmester-previews";

function YouTubeEmbed({ url }: { url: string }) {
  const getEmbedId = (u: string) => {
    const m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^?&\s]+)/);
    return m ? m[1] : null;
  };
  const id = getEmbedId(url);
  if (!id) return <p className="text-xs text-red-500">Érvénytelen YouTube link</p>;
  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border">
      <iframe
        src={`https://www.youtube.com/embed/${id}`}
        title="YouTube videó"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}

function JobEditModal({ job, onClose, onSaved }: { job: SzJob; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    title: job.title,
    description: job.description,
    category: job.category,
    city: job.city,
    county: job.county,
    zipCode: job.zipCode ?? "",
    startDate: job.startDate ?? "",
    deadline: job.deadline ?? "",
    posterName: job.posterName,
    phone: job.phone ?? "",
    email: job.email ?? "",
    whatsappPhone: job.whatsappPhone ?? "",
    viberPhone: job.viberPhone ?? "",
    facebook: job.facebook ?? "",
    instagram: job.instagram ?? "",
    tiktok: job.tiktok ?? "",
    linkedin: job.linkedin ?? "",
    youtube: job.youtube ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    if (!form.title || !form.description) { setError("Cím és leírás kötelező"); return; }
    setSaving(true);
    setError(null);
    try {
      await szApi.updateJob(job.id, {
        ...form,
        zipCode: form.zipCode || null,
        phone: form.phone || null,
        email: form.email || null,
        whatsappPhone: form.whatsappPhone || null,
        viberPhone: form.viberPhone || null,
        facebook: form.facebook || null,
        instagram: form.instagram || null,
        tiktok: form.tiktok || null,
        linkedin: form.linkedin || null,
        youtube: form.youtube || null,
      });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Mentési hiba");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h3 className="font-bold text-lg">✏️ Hirdetés szerkesztése</h3>
            <p className="text-xs text-muted-foreground">#{job.id} · {job.approvedAt ? "✅ Jóváhagyott" : "⏳ Várakozó"}</p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Cím*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.title} onChange={f("title")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.category} onChange={f("category")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Feladó neve</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.posterName} onChange={f("posterName")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Város</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.city} onChange={f("city")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megye</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.county} onChange={f("county")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Irányítószám</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.zipCode} onChange={f("zipCode")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Telefon</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.phone} onChange={f("phone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">E-mail</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.email} onChange={f("email")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">WhatsApp</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.whatsappPhone} onChange={f("whatsappPhone")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.viberPhone} onChange={f("viberPhone")} />
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <p className="text-xs font-black text-muted-foreground uppercase tracking-wide mb-2">Social média & videó</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">📘 Facebook URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="https://facebook.com/..." value={form.facebook} onChange={f("facebook")} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">📸 Instagram URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="https://instagram.com/..." value={form.instagram} onChange={f("instagram")} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">🎵 TikTok URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="https://tiktok.com/..." value={form.tiktok} onChange={f("tiktok")} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">💼 LinkedIn URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="https://linkedin.com/..." value={form.linkedin} onChange={f("linkedin")} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-muted-foreground mb-1">▶ YouTube videó URL</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" placeholder="https://youtube.com/watch?v=... vagy https://youtu.be/..." value={form.youtube} onChange={f("youtube")} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kezdési dátum</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.startDate} onChange={f("startDate")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Határidő</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.deadline} onChange={f("deadline")} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Leírás*</label>
            <textarea rows={5} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>

          {job.images.length > 0 && (
            <div className="border-t border-border pt-3">
              <label className="block text-xs font-semibold text-muted-foreground mb-2">📷 Feltöltött képek ({job.images.length})</label>
              <div className="flex gap-2 flex-wrap">
                {job.images.map((img, i) => (
                  <a key={i} href={img} target="_blank" rel="noreferrer">
                    <img src={img} alt={`kép ${i+1}`} className="w-24 h-24 object-cover rounded-xl border-2 border-border hover:border-primary transition-colors"
                      onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }} />
                  </a>
                ))}
              </div>
            </div>
          )}
          {form.youtube && (
            <div className="border-t border-border pt-3">
              <label className="block text-xs font-semibold text-muted-foreground mb-2">▶ YouTube előnézet</label>
              <YouTubeEmbed url={form.youtube} />
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!job.approvedAt && (
              <button
                onClick={async () => { await szApi.approveJob(job.id); onSaved(); onClose(); }}
                className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
              >
                ✅ Jóváhagyás
              </button>
            )}
            <button
              onClick={async () => { if (!confirm("Biztosan elutasítod?")) return; await szApi.rejectJob(job.id, []); onSaved(); onClose(); }}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 border border-red-200"
            >
              ❌ Elutasítás
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Mégse</button>
            <button
              onClick={() => void handleSave()}
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Mentés..." : "💾 Mentés"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SzakmesterJobsTab() {
  const [jobs, setJobs] = useState<SzJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<SzJob | null>(null);
  const [editing, setEditing] = useState<SzJob | null>(null);

  function load() {
    setLoading(true);
    szApi.getJobs()
      .then(setJobs)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = jobs.filter((j) => {
    if (filter === "pending" && j.approvedAt) return false;
    if (filter === "approved" && !j.approvedAt) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        j.title.toLowerCase().includes(q) ||
        j.city.toLowerCase().includes(q) ||
        j.posterName.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = jobs.filter((j) => !j.approvedAt).length;

  function formatDate(d: string | null | undefined) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("hu-HU");
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Munkabörze hirdetések</h2>
          {pendingCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">
              ⏳ {pendingCount} várakozó
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Keresés..."
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | "pending" | "approved")}
          >
            <option value="all">Összes ({jobs.length})</option>
            <option value="pending">Várakozó ({pendingCount})</option>
            <option value="approved">Jóváhagyott ({jobs.filter(j => j.approvedAt).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Kattints bármelyik <strong>hirdetés sorára</strong> a részletek megtekintéséhez és szerkesztéséhez
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          {filter === "pending" ? "✅ Nincs várakozó hirdetés!" : "Nincs megjeleníthető hirdetés."}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((job) => (
            <div
              key={job.id}
              onClick={() => setPreview(job)}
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
                      <div className="w-14 h-14 rounded-xl bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
                        +{job.images.length - 2}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${job.approvedAt ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {job.approvedAt ? "✅ Jóváhagyva" : "⏳ Várakozó"}
                    </span>
                    <span className="text-xs text-muted-foreground">#{job.id}</span>
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{job.category}</span>
                    {job.images.length > 0 && (
                      <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded-full">📷 {job.images.length}</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-base">{job.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{job.description}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>📍 {job.city}, {job.county}{job.zipCode ? ` (${job.zipCode})` : ""}</span>
                    <span>👤 {job.posterName}</span>
                    {job.phone && <span>📞 {job.phone}</span>}
                    {job.email && <span>✉️ {job.email}</span>}
                    <span>🗓️ {formatDate(job.startDate)} – {formatDate(job.deadline)}</span>
                    <span>📅 Feladva: {formatDate(job.createdAt)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => setPreview(job)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                  >
                    👁️ Előnézet
                  </button>
                  <button
                    onClick={() => setEditing(job)}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200 transition-colors"
                  >
                    ✏️ Szerkesztés
                  </button>
                  <UploadButton label="Kép" multiple size="sm"
                    onUpload={async files => {
                      await szApi.uploadJobImages(job.id, files.slice(0, 3));
                      load();
                    }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <JobPreviewModal
          job={preview}
          onClose={() => setPreview(null)}
          onRefresh={load}
          onEdit={() => { const j = preview; setPreview(null); setEditing(j); }}
        />
      )}

      {editing && (
        <JobEditModal
          job={editing}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
