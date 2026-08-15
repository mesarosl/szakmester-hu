import { useState, useEffect } from "react";
import { fachApi, type SzCategory } from "../../lib/fach-api";
import { Spinner } from "./FachShared";

const GROUP_LABELS: Record<string, string> = {
  haz: "🏠 Haus + Wohnung",
  auto: "🚗 Auto",
  egyeb: "⭐ Sonstiges",
};

function EditRow({ cat, onSave, onCancel, saving }: { cat: SzCategory; onSave: (cat: SzCategory) => Promise<void>; onCancel: () => void; saving: boolean }) {
  const [data, setData] = useState({ ...cat });
  return (
    <>
      <td className="px-4 py-2"><input className="w-14 rounded border border-border px-2 py-1 text-sm" value={data.icon} onChange={(e) => setData({ ...data, icon: e.target.value })} /></td>
      <td className="px-4 py-2"><input className="w-36 rounded border border-border px-2 py-1 text-sm" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} /></td>
      <td className="px-4 py-2"><input className="w-36 rounded border border-border px-2 py-1 text-sm font-mono" value={data.slug} onChange={(e) => setData({ ...data, slug: e.target.value })} /></td>
      <td className="px-4 py-2"><input type="number" className="w-16 rounded border border-border px-2 py-1 text-sm" value={data.sortOrder} onChange={(e) => setData({ ...data, sortOrder: Number(e.target.value) })} /></td>
      <td className="px-4 py-2">
        <select className="rounded border border-border px-2 py-1 text-sm" value={data.group} onChange={(e) => setData({ ...data, group: e.target.value })}>
          <option value="haz">Haus</option>
          <option value="auto">Auto</option>
          <option value="egyeb">Sonstiges</option>
        </select>
      </td>
      <td className="px-4 py-2 text-right">
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => void onSave(data)} disabled={saving} className="px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50">Speichern</button>
          <button onClick={onCancel} className="px-3 py-1 rounded-lg border border-border text-xs">Abbrechen</button>
        </div>
      </td>
    </>
  );
}

export default function FachCategoriesTab() {
  const [categories, setCategories] = useState<SzCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", icon: "", group: "haz", sortOrder: 0 });

  function load() {
    setLoading(true);
    fachApi.getCategories().then(setCategories).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function slugify(name: string) {
    return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function handleAdd() {
    if (!form.name || !form.slug || !form.icon) { setError("Name, Slug und Icon sind Pflichtfelder"); return; }
    setSaving(true);
    try { await fachApi.createCategory(form); setShowAdd(false); setForm({ name: "", slug: "", icon: "", group: "haz", sortOrder: 0 }); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setSaving(false); }
  }

  async function handleUpdate(cat: SzCategory) {
    setSaving(true);
    try { await fachApi.updateCategory(cat.id, cat); setEditId(null); load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setSaving(false); }
  }

  async function handleToggle(cat: SzCategory) { await fachApi.updateCategory(cat.id, { isActive: !cat.isActive }); load(); }
  async function handleDelete(id: number) { if (!confirm("Wirklich löschen?")) return; await fachApi.deleteCategory(id); load(); }

  const grouped = Object.entries(GROUP_LABELS).map(([key, label]) => ({ key, label, cats: categories.filter(c => c.group === key) }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Kategorien</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">+ Neue Kategorie</button>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {showAdd && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">Neue Kategorie hinzufügen</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Name*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugify(e.target.value) })} placeholder="z.B. Elektriker" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Slug*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="z.B. elektriker" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Icon (Emoji)*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="z.B. ⚡" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Gruppe*</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}>
                <option value="haz">🏠 Haus + Wohnung</option>
                <option value="auto">🚗 Auto</option>
                <option value="egyeb">⭐ Sonstiges</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Reihenfolge</label>
              <input type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => void handleAdd()} disabled={saving} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {saving ? "Speichern..." : "Speichern"}
            </button>
            <button onClick={() => { setShowAdd(false); setError(null); }} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
          </div>
        </div>
      )}

      {loading ? <Spinner /> : (
        <div className="space-y-8">
          {grouped.map(({ key, label, cats }) => (
            <div key={key}>
              <h3 className="font-bold text-base mb-3">{label} <span className="text-muted-foreground font-normal">({cats.length})</span></h3>
              {cats.length === 0 ? (
                <div className="text-sm text-muted-foreground py-3">Keine Kategorien in dieser Gruppe.</div>
              ) : (
                <div className="rounded-2xl border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Icon</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Slug</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Reihenfolge</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                        <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cats.map((cat, idx) => (
                        <tr key={cat.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                          {editId === cat.id ? (
                            <EditRow cat={cat} onSave={handleUpdate} onCancel={() => setEditId(null)} saving={saving} />
                          ) : (
                            <>
                              <td className="px-4 py-3 text-2xl">{cat.icon}</td>
                              <td className="px-4 py-3 font-medium">{cat.name}</td>
                              <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{cat.slug}</td>
                              <td className="px-4 py-3 text-muted-foreground">{cat.sortOrder}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                  {cat.isActive ? "Aktiv" : "Inaktiv"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => setEditId(cat.id)} className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted">Bearbeiten</button>
                                  <button onClick={() => void handleToggle(cat)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${cat.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                                    {cat.isActive ? "Deaktivieren" : "Aktivieren"}
                                  </button>
                                  <button onClick={() => void handleDelete(cat.id)} className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">Löschen</button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
