import { useState, useEffect, useRef } from "react";
import { api, type Tip, TIP_CATEGORIES } from "../lib/api";

const EMPTY: Omit<Tip, "id" | "createdAt"> = {
  title: "",
  excerpt: "",
  category: TIP_CATEGORIES[0],
  readTime: "5 perc",
  imageUrl: "",
  featured: false,
};

function TipForm({
  initial,
  tipId,
  onSave,
  onCancel,
}: {
  initial: Omit<Tip, "id" | "createdAt"> | Tip;
  tipId?: number;
  onSave: (data: Omit<Tip, "id" | "createdAt">) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ ...initial });
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleImageUpload(file: File) {
    if (!tipId) return;
    setUploadingImg(true);
    try {
      const { url } = await api.uploadTipImage(tipId, file);
      set("imageUrl", url);
    } catch {
      setError("Képfeltöltés sikertelen.");
    } finally {
      setUploadingImg(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({ ...form });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mentés sikertelen.");
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";
  const labelCls = "block text-sm font-semibold text-foreground mb-1";

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-4">
      {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={labelCls}>Cím *</label>
          <input className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} required placeholder="Pl. Hogyan válasszunk megbízható villanyszerelőt?" />
        </div>

        <div>
          <label className={labelCls}>Kategória *</label>
          <select className={inputCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
            {TIP_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className={labelCls}>Olvasási idő</label>
          <input className={inputCls} value={form.readTime} onChange={(e) => set("readTime", e.target.value)} placeholder="pl. 5 perc" />
        </div>

        <div className="md:col-span-2">
          <label className={labelCls}>Rövid leírás *</label>
          <textarea className={inputCls + " resize-none"} rows={3} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} required placeholder="1-2 mondat összefoglalás a cikkről..." />
        </div>

        <div className="md:col-span-2">
          <label className={labelCls}>Kép URL</label>
          <div className="flex gap-2">
            <input className={inputCls} value={form.imageUrl ?? ""} onChange={(e) => set("imageUrl", e.target.value)} placeholder="/szakmester/images/tippek/..." />
            {tipId && (
              <>
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploadingImg}
                  className="px-3 py-2 rounded-lg border border-input bg-background text-sm hover:bg-muted transition-colors whitespace-nowrap disabled:opacity-50">
                  {uploadingImg ? "Feltöltés…" : "📷 Kép feltöltése"}
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImageUpload(f); }} />
              </>
            )}
          </div>
          {form.imageUrl && (
            <div className="mt-2">
              <img src={form.imageUrl} alt="Előnézet" className="h-32 w-full object-cover rounded-lg border border-border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}
          {!tipId && <p className="text-xs text-muted-foreground mt-1">Képet csak mentés után tölthet fel. Addig adjon meg URL-t kézzel.</p>}
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="featured" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="w-4 h-4 accent-primary" />
          <label htmlFor="featured" className="text-sm font-medium text-foreground cursor-pointer">Kiemelt cikk</label>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving}
          className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity">
          {saving ? "Mentés…" : "Mentés"}
        </button>
        <button type="button" onClick={onCancel}
          className="px-6 py-2 rounded-lg border border-input text-sm font-semibold hover:bg-muted transition-colors">
          Mégse
        </button>
      </div>
    </form>
  );
}

export default function TippekTab() {
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setTips(await api.getTips());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Betöltési hiba");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function handleCreate(data: Omit<Tip, "id" | "createdAt">) {
    const created = await api.createTip(data);
    setTips((prev) => [created, ...(prev ?? [])]);
    setAdding(false);
  }

  async function handleUpdate(id: number, data: Omit<Tip, "id" | "createdAt">) {
    const updated = await api.updateTip(id, data);
    setTips((prev) => prev?.map((t) => (t.id === id ? updated : t)) ?? null);
    setEditingId(null);
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törli ezt a tippet?")) return;
    await api.deleteTip(id);
    setTips((prev) => prev?.filter((t) => t.id !== id) ?? null);
  }

  async function handleSeed() {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const result = await api.seedTips();
      setSeedMsg(result.seeded ? `✓ ${result.count} tipp betöltve az adatbázisba!` : result.message ?? "Már van tartalom.");
      if (result.seeded) await load();
    } catch {
      setSeedMsg("✗ Seed sikertelen.");
    } finally {
      setSeeding(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  if (error) return (
    <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="text-xl font-bold">Szakmester Tippek & Trükkök</h2>
        <div className="flex gap-2 items-center flex-wrap">
          {seedMsg && <span className="text-sm text-muted-foreground">{seedMsg}</span>}
          {(!tips || tips.length === 0) && (
            <button onClick={() => void handleSeed()} disabled={seeding}
              className="px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors disabled:opacity-50">
              {seeding ? "Betöltés…" : "🌱 Alapértelmezések betöltése"}
            </button>
          )}
          <button onClick={() => { setAdding(true); setEditingId(null); }}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
            + Új tipp
          </button>
        </div>
      </div>

      {adding && (
        <div className="mb-8 bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-base mb-4">Új tipp hozzáadása</h3>
          <TipForm initial={EMPTY} onSave={handleCreate} onCancel={() => setAdding(false)} />
        </div>
      )}

      {!tips || tips.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-semibold">Még nincsenek tippek.</p>
          <p className="text-sm mt-1">Adj hozzá egyet a fenti gombbal, vagy töltsd be az alapértelmezéseket.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tips.map((tip) => (
            <div key={tip.id} className="bg-card border border-border rounded-xl overflow-hidden">
              {editingId === tip.id ? (
                <div className="p-6">
                  <h3 className="font-bold text-base mb-4">Szerkesztés: {tip.title}</h3>
                  <TipForm
                    initial={tip}
                    tipId={tip.id}
                    onSave={(data) => handleUpdate(tip.id, data)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : (
                <div className="flex gap-4 p-4 items-start">
                  {tip.imageUrl ? (
                    <img src={tip.imageUrl} alt={tip.title} className="w-24 h-16 object-cover rounded-lg flex-shrink-0 border border-border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div className="w-24 h-16 rounded-lg flex-shrink-0 bg-muted flex items-center justify-center text-2xl">🔧</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{tip.category}</span>
                      {tip.featured && <span className="text-xs font-semibold bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">⭐ Kiemelt</span>}
                      <span className="text-xs text-muted-foreground">🕐 {tip.readTime}</span>
                    </div>
                    <p className="font-semibold text-sm text-foreground line-clamp-1">{tip.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{tip.excerpt}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => { setEditingId(tip.id); setAdding(false); }}
                      className="px-3 py-1.5 rounded-lg border border-input text-xs font-semibold hover:bg-muted transition-colors">
                      Szerkesztés
                    </button>
                    <button onClick={() => void handleDelete(tip.id)}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors">
                      Törlés
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
