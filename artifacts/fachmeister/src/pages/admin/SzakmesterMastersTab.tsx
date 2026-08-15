import { useState, useEffect } from "react";
import { szApi, type SzMaster } from "../../lib/api";
import { MasterPreviewModal, UploadButton } from "../../components/szakmester-previews";

function MasterEditModal({ master, onClose, onSaved }: { master: SzMaster; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: master.name,
    category: master.category,
    city: master.city,
    county: master.county,
    zipCode: master.zipCode ?? "",
    phone: master.phone ?? "",
    email: master.email ?? "",
    description: master.description,
    website: master.website ?? "",
    facebook: master.facebook ?? "",
    instagram: master.instagram ?? "",
    tiktok: master.tiktok ?? "",
    youtube: master.youtube ?? "",
    whatsapp: master.whatsapp ?? "",
    viber: master.viber ?? "",
    packageDays: String(master.packageDays),
    packageStart: master.packageStart ?? "",
    packageEnd: master.packageEnd ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await szApi.updateMaster(master.id, {
        ...form,
        packageDays: Number(form.packageDays),
        zipCode: form.zipCode || null,
        phone: form.phone || null,
        email: form.email || null,
        website: form.website || null,
        facebook: form.facebook || null,
        instagram: form.instagram || null,
        tiktok: form.tiktok || null,
        youtube: form.youtube || null,
        whatsapp: form.whatsapp || null,
        viber: form.viber || null,
        packageStart: form.packageStart || null,
        packageEnd: form.packageEnd || null,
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
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold text-lg">✏️ Mester szerkesztése <span className="text-muted-foreground font-normal text-sm">#{master.id}</span></h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Név*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.name} onChange={f("name")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.category} onChange={f("category")} />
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
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.whatsapp} onChange={f("whatsapp")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Viber</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.viber} onChange={f("viber")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag (napok)</label>
              <input type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageDays} onChange={f("packageDays")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag kezdete</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageStart} onChange={f("packageStart")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Csomag vége</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageEnd} onChange={f("packageEnd")} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Bemutatkozás / Leírás</label>
            <textarea rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Website</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.website} onChange={f("website")} placeholder="https://..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Facebook</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.facebook} onChange={f("facebook")} placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Instagram</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.instagram} onChange={f("instagram")} placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">TikTok</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.tiktok} onChange={f("tiktok")} placeholder="https://tiktok.com/@..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">YouTube</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.youtube} onChange={f("youtube")} placeholder="https://youtube.com/..." />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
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
  );
}

export default function SzakmesterMastersTab() {
  const [masters, setMasters] = useState<SzMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");
  const [preview, setPreview] = useState<SzMaster | null>(null);
  const [editing, setEditing] = useState<SzMaster | null>(null);

  function load() {
    setLoading(true);
    szApi.getMasters()
      .then(setMasters)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: number) {
    await szApi.approveMaster(id);
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a mestert?")) return;
    await szApi.deleteMaster(id);
    load();
  }

  async function handleHighlight(id: number, color: string | null) {
    await szApi.setMasterHighlight(id, color);
    load();
  }

  const filtered = masters.filter((m) => {
    if (filter === "approved" && !m.isApproved) return false;
    if (filter === "pending" && m.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.city.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">
          Mesterek <span className="text-muted-foreground font-normal text-base">({masters.length})</span>
        </h2>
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
            onChange={(e) => setFilter(e.target.value as "all" | "approved" | "pending")}
          >
            <option value="all">Összes ({masters.length})</option>
            <option value="approved">Aktív ({masters.filter(m => m.isApproved).length})</option>
            <option value="pending">Várakozó ({masters.filter(m => !m.isApproved).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 <strong>✏️ Szerkesztés</strong> gomb: adatok módosítása · <strong>👁️ Előnézet</strong>: ahogy a weboldalon néz ki
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nincs megjeleníthető mester.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fotó</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategória</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Helyszín</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Csomag</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Nézetek</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Státusz</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, idx) => (
                  <tr key={m.id} className={`border-b border-border last:border-0 hover:bg-muted/10 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                    <td className="px-4 py-3">
                      {m.image ? (
                        <button onClick={() => setPreview(m)} className="group">
                          <img src={m.image} alt={m.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-border group-hover:border-primary transition-all cursor-zoom-in"
                            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        </button>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted border border-dashed border-border flex items-center justify-center text-base">
                          👷
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{m.name}</div>
                      {m.phone && <div className="text-xs text-muted-foreground">{m.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{m.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{m.city}</div>
                      {m.zipCode && <div className="text-xs text-muted-foreground">{m.zipCode} · {m.county}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{m.packageDays} nap</div>
                      {m.packageEnd && <div className="text-xs text-muted-foreground">-ig: {m.packageEnd}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{m.views}x</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.isApproved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {m.isApproved ? "✅ Aktív" : "⏳ Várakozó"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          onClick={() => setPreview(m)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors"
                          title="Előnézet"
                        >
                          👁️
                        </button>
                        <button
                          onClick={() => setEditing(m)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200 transition-colors"
                          title="Szerkesztés"
                        >
                          ✏️ Szerk.
                        </button>
                        <UploadButton label="Kép" size="sm"
                          onUpload={async files => {
                            await szApi.uploadMasterImage(m.id, files[0]!);
                            load();
                          }} />
                        {!m.isApproved && (
                          <button
                            onClick={() => void handleApprove(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200"
                          >
                            ✓ Jóváhagy
                          </button>
                        )}
                        <select
                          value={m.highlightColor ?? ""}
                          onChange={(e) => void handleHighlight(m.id, e.target.value || null)}
                          className="px-2 py-1 rounded-lg border border-border bg-background text-xs font-semibold cursor-pointer"
                          title="Keret színe"
                          style={{
                            borderColor: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined,
                            color: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined,
                          }}
                        >
                          <option value="">⬜ Nincs keret</option>
                          <option value="orange">🟠 Narancs</option>
                          <option value="blue">🔵 Kék</option>
                        </select>
                        <button
                          onClick={() => void handleDelete(m.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {preview && (
        <MasterPreviewModal
          master={preview}
          onClose={() => setPreview(null)}
          onRefresh={load}
          onEdit={() => { const m = preview; setPreview(null); setEditing(m); }}
        />
      )}

      {editing && (
        <MasterEditModal
          master={editing}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
