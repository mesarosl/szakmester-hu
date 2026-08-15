import { useState, useEffect, useRef } from "react";
import { szApi, type SzBanner } from "../../lib/api";

const PLACEMENTS = [
  { value: "home", label: "🏠 Főoldal" },
  { value: "szakmesterek", label: "👷 Mesterek oldal" },
  { value: "munkaborze", label: "📋 Munkabörze" },
  { value: "tippek", label: "💡 Tippek & Trükkök" },
  { value: "global", label: "🌐 Globális (minden oldal)" },
];

const TYPES = [
  { value: "leaderboard", label: "Leaderboard (728×90)" },
  { value: "rectangle", label: "Téglalap (300×250)" },
  { value: "billboard", label: "Billboard (970×250)" },
  { value: "floating", label: "Lebegő (300×600)" },
];

export default function SzakmesterBannersTab() {
  const [banners, setBanners] = useState<SzBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "leaderboard", placement: "home", link: "", alt: "", durationDays: 30 });
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function load() {
    setLoading(true);
    szApi.getBanners()
      .then(setBanners)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  }

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) { setError("Válassz képet"); return; }
    setUploading(true);
    try {
      await szApi.createBanner(file, {
        type: form.type,
        placement: form.placement,
        link: form.link || undefined,
        alt: form.alt || undefined,
        durationDays: form.durationDays,
      });
      setShowAdd(false);
      setPreview(null);
      setForm({ type: "leaderboard", placement: "home", link: "", alt: "", durationDays: 30 });
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba");
    } finally { setUploading(false); }
  }

  async function handleToggle(banner: SzBanner) {
    await szApi.updateBanner(banner.id, { isActive: !banner.isActive });
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a bannert?")) return;
    await szApi.deleteBanner(id);
    load();
  }

  function formatDate(d: string | null) {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("hu-HU");
  }

  const grouped = PLACEMENTS.map(({ value, label }) => ({
    key: value,
    label,
    banners: banners.filter((b) => b.placement === value),
  })).filter((g) => g.banners.length > 0 || g.key === "home");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Szakmester Bannerek</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
        >
          + Új banner
        </button>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {showAdd && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">Új banner feltöltése</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Típus</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Elhelyezés</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
                {PLACEMENTS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Link URL (opcionális)</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Alt szöveg</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.alt} onChange={(e) => setForm({ ...form, alt: e.target.value })} placeholder="Hirdetés leírása" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Időtartam (nap)</label>
              <input type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Kép*</label>
            <input ref={fileRef} type="file" accept="image/*" className="w-full text-sm" onChange={handleFileChange} />
            {preview && <img src={preview} alt="Előnézet" className="mt-2 max-h-24 rounded-lg border border-border object-contain" />}
          </div>
          <div className="flex gap-2">
            <button onClick={() => void handleUpload()} disabled={uploading} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {uploading ? "Feltöltés..." : "Feltöltés"}
            </button>
            <button onClick={() => { setShowAdd(false); setPreview(null); setError(null); }} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Mégse</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Még nincs banner. Tölts fel egyet!
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ key, label, banners: gb }) => (
            gb.length > 0 && (
              <div key={key}>
                <h3 className="font-bold text-sm text-muted-foreground mb-3">{label}</h3>
                <div className="grid grid-cols-1 gap-3">
                  {gb.map((banner) => (
                    <div key={banner.id} className={`rounded-2xl border p-4 flex items-center gap-4 ${banner.isActive ? "border-border" : "border-border bg-muted/30 opacity-60"}`}>
                      <img
                        src={banner.image}
                        alt={banner.alt ?? "banner"}
                        className="w-32 h-16 object-contain rounded-lg border border-border bg-muted flex-shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='64'%3E%3Crect width='128' height='64' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' fill='%2394a3b8' font-size='12'%3EKép%3C/text%3E%3C/svg%3E"; }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-muted-foreground">#{banner.id}</span>
                          <span className="px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">{banner.type}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${banner.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                            {banner.isActive ? "Aktív" : "Inaktív"}
                          </span>
                        </div>
                        {banner.link && <div className="text-xs text-muted-foreground mt-1 truncate">🔗 {banner.link}</div>}
                        <div className="text-xs text-muted-foreground mt-1">Lejár: {formatDate(banner.expiresAt)}</div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => void handleToggle(banner)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${banner.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                          {banner.isActive ? "Kikapcs." : "Bekapcs."}
                        </button>
                        <button onClick={() => void handleDelete(banner.id)} className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">Törlés</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
}
