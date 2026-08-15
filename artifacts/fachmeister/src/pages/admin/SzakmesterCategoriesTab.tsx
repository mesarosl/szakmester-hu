import { useState, useEffect } from "react";
import { szApi, type SzCategory } from "../../lib/api";

const GROUP_LABELS: Record<string, string> = {
  haz: "🏠 Ház + Lakás",
  auto: "🚗 Autó",
  egyeb: "⭐ Egyéb",
};

export default function SzakmesterCategoriesTab() {
  const [categories, setCategories] = useState<SzCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", icon: "", group: "haz", sortOrder: 0 });

  function load() {
    setLoading(true);
    szApi.getCategories()
      .then(setCategories)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function slugify(name: string) {
    return name
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleAdd() {
    if (!form.name || !form.slug || !form.icon) {
      setError("Név, slug és ikon kötelező"); return;
    }
    setSaving(true);
    try {
      await szApi.createCategory(form);
      setShowAdd(false);
      setForm({ name: "", slug: "", icon: "", group: "haz", sortOrder: 0 });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba");
    } finally { setSaving(false); }
  }

  async function handleUpdate(cat: SzCategory) {
    setSaving(true);
    try {
      await szApi.updateCategory(cat.id, cat);
      setEditId(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba");
    } finally { setSaving(false); }
  }

  async function handleToggle(cat: SzCategory) {
    await szApi.updateCategory(cat.id, { isActive: !cat.isActive });
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd?")) return;
    await szApi.deleteCategory(id);
    load();
  }

  const grouped = Object.entries(GROUP_LABELS).map(([key, label]) => ({
    key, label,
    cats: categories.filter((c) => c.group === key),
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Kategóriák</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
        >
          + Új kategória
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>
      )}

      {showAdd && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">Új kategória hozzáadása</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Név*</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugify(e.target.value) })}
                placeholder="pl. Festő-mázolő"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Slug*</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="pl. festo-mazoló"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Ikon (emoji)*</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                placeholder="pl. 🖌️"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Csoport*</label>
              <select
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
              >
                <option value="haz">🏠 Ház + Lakás</option>
                <option value="auto">🚗 Autó</option>
                <option value="egyeb">⭐ Egyéb</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Sorrend</label>
              <input
                type="number"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => void handleAdd()}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Mentés..." : "Mentés"}
            </button>
            <button
              onClick={() => { setShowAdd(false); setError(null); }}
              className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted"
            >
              Mégse
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ key, label, cats }) => (
            <div key={key}>
              <h3 className="font-bold text-base mb-3">{label} <span className="text-muted-foreground font-normal">({cats.length})</span></h3>
              {cats.length === 0 ? (
                <div className="text-sm text-muted-foreground py-3">Nincs kategória ebben a csoportban.</div>
              ) : (
                <div className="rounded-2xl border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ikon</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Slug</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Sorrend</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Státusz</th>
                        <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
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
                                  {cat.isActive ? "Aktív" : "Inaktív"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => setEditId(cat.id)}
                                    className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted"
                                  >
                                    Szerkesztés
                                  </button>
                                  <button
                                    onClick={() => void handleToggle(cat)}
                                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${cat.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
                                  >
                                    {cat.isActive ? "Deaktiválás" : "Aktiválás"}
                                  </button>
                                  <button
                                    onClick={() => void handleDelete(cat.id)}
                                    className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100"
                                  >
                                    Törlés
                                  </button>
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

function EditRow({
  cat,
  onSave,
  onCancel,
  saving,
}: {
  cat: SzCategory;
  onSave: (cat: SzCategory) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}) {
  const [data, setData] = useState({ ...cat });

  return (
    <>
      <td className="px-4 py-2">
        <input className="w-14 rounded border border-border px-2 py-1 text-sm" value={data.icon} onChange={(e) => setData({ ...data, icon: e.target.value })} />
      </td>
      <td className="px-4 py-2">
        <input className="w-36 rounded border border-border px-2 py-1 text-sm" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} />
      </td>
      <td className="px-4 py-2">
        <input className="w-36 rounded border border-border px-2 py-1 text-sm font-mono" value={data.slug} onChange={(e) => setData({ ...data, slug: e.target.value })} />
      </td>
      <td className="px-4 py-2">
        <input type="number" className="w-16 rounded border border-border px-2 py-1 text-sm" value={data.sortOrder} onChange={(e) => setData({ ...data, sortOrder: Number(e.target.value) })} />
      </td>
      <td className="px-4 py-2">
        <select className="rounded border border-border px-2 py-1 text-sm" value={data.group} onChange={(e) => setData({ ...data, group: e.target.value })}>
          <option value="haz">Ház</option>
          <option value="auto">Autó</option>
          <option value="egyeb">Egyéb</option>
        </select>
      </td>
      <td className="px-4 py-2 text-right">
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => void onSave(data)} disabled={saving} className="px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold disabled:opacity-50">Mentés</button>
          <button onClick={onCancel} className="px-3 py-1 rounded-lg border border-border text-xs">Mégse</button>
        </div>
      </td>
    </>
  );
}
