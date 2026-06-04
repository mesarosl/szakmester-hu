import { useState, useEffect, useRef } from "react";
import { api, type Banner } from "../lib/api";

export default function BannersTab() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ type: "rectangle" as Banner["type"], link: "", alt: "" });
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function load() {
    setLoading(true);
    try { setBanners(await api.getBanners()); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  function notify(m: string) {
    setMsg(m);
    setTimeout(() => setMsg(""), 3000);
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      await api.createBanner(file, form.type, form.link || undefined, form.alt || undefined);
      await load();
      setForm({ type: "rectangle", link: "", alt: "" });
      notify("✓ Banner feltöltve");
    } catch (e) {
      notify("✗ Feltöltés sikertelen");
    } finally {
      setUploading(false);
    }
  }

  async function toggleActive(banner: Banner) {
    await api.updateBanner(banner.id, { active: !banner.active });
    await load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Törlöd ezt a bannert?")) return;
    await api.deleteBanner(id);
    await load();
    notify("✓ Banner törölve");
  }

  const typeLabel = { leaderboard: "728×90 / Leaderboard", rectangle: "300×250 / Rectangle" };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">
          Bannerek <span className="text-muted-foreground text-base font-normal ml-1">({banners.length})</span>
        </h2>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${msg.startsWith("✓") ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {msg}
        </div>
      )}

      <div className="bg-card rounded-2xl border border-primary/30 p-6 mb-6 shadow-sm">
        <h3 className="font-bold text-foreground mb-4">Új banner feltöltése</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Banner típus</label>
            <select
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as Banner["type"] }))}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="rectangle">300×250 – Rectangle (oldalsáv)</option>
              <option value="leaderboard">728×90 – Leaderboard (fejléc)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Link (opcionális)</label>
            <input
              type="text"
              value={form.link}
              onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Alt szöveg (SEO)</label>
            <input
              type="text"
              value={form.alt}
              onChange={(e) => setForm((f) => ({ ...f, alt: e.target.value }))}
              placeholder="Banner leírása"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/40 hover:bg-muted/30 transition-colors"
        >
          {uploading ? (
            <p className="text-muted-foreground text-sm">Feltöltés folyamatban...</p>
          ) : (
            <>
              <p className="text-2xl mb-2">🖼️</p>
              <p className="text-sm font-medium text-foreground">Kattints a képfeltöltéshez</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP · max 10 MB</p>
            </>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleUpload(f); }}
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-muted-foreground text-sm">Betöltés...</div>
      ) : banners.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground text-sm">Még nincs feltöltött banner.</div>
      ) : (
        <div className="space-y-3">
          {banners.map((banner) => (
            <div key={banner.id} className={`bg-card rounded-2xl border p-4 flex items-center gap-4 ${banner.active ? "border-border" : "border-border/40 opacity-60"}`}>
              <div className="flex-shrink-0 rounded-xl overflow-hidden bg-muted" style={{ width: banner.type === "leaderboard" ? 120 : 80, height: banner.type === "leaderboard" ? 30 : 60 }}>
                <img src={banner.image} alt={banner.alt ?? ""} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{typeLabel[banner.type]}</p>
                {banner.link && <p className="text-xs text-muted-foreground truncate">{banner.link}</p>}
                <p className="text-xs text-muted-foreground">{new Date(banner.createdAt).toLocaleDateString("hu-HU")}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => void toggleActive(banner)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${banner.active ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-muted text-muted-foreground hover:bg-accent"}`}
                >
                  {banner.active ? "✓ Aktív" : "Inaktív"}
                </button>
                <button
                  onClick={() => void handleDelete(banner.id)}
                  className="px-3 py-1.5 rounded-lg border border-destructive/30 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  Törlés
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
