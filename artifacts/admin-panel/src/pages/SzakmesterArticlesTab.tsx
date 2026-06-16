import { useState, useEffect } from "react";
import { szApi, type SzArticle } from "../lib/api";

export default function SzakmesterArticlesTab() {
  const [articles, setArticles] = useState<SzArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "", slug: "", content: "", excerpt: "",
    image: "", category: "tipp", isPublished: false,
  });

  function load() {
    setLoading(true);
    szApi.getArticles()
      .then(setArticles)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function slugify(t: string) {
    return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function openEdit(a: SzArticle) {
    setEditId(a.id);
    setForm({
      title: a.title, slug: a.slug, content: a.content,
      excerpt: a.excerpt ?? "", image: a.image ?? "",
      category: a.category, isPublished: a.isPublished,
    });
    setShowAdd(true);
  }

  async function handleSave() {
    if (!form.title || !form.slug || !form.content) {
      setError("Cím, slug és tartalom kötelező"); return;
    }
    setSaving(true);
    try {
      if (editId) {
        await szApi.updateArticle(editId, form);
      } else {
        await szApi.createArticle(form);
      }
      setShowAdd(false);
      setEditId(null);
      setForm({ title: "", slug: "", content: "", excerpt: "", image: "", category: "tipp", isPublished: false });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba");
    } finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a cikket?")) return;
    await szApi.deleteArticle(id);
    load();
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("hu-HU");
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Tippek &amp; Trükkök – Cikkek</h2>
        <button
          onClick={() => { setShowAdd(!showAdd); setEditId(null); setForm({ title: "", slug: "", content: "", excerpt: "", image: "", category: "tipp", isPublished: false }); }}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
        >
          + Új cikk
        </button>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {showAdd && (
        <div className="mb-6 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-semibold mb-4">{editId ? "Cikk szerkesztése" : "Új cikk hozzáadása"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Cím*</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value, slug: editId ? form.slug : slugify(e.target.value) })}
                placeholder="pl. Hogyan válasszunk villanyszerelőt?"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Slug*</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategória</label>
              <select
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="tipp">💡 Tipp</option>
                <option value="trukk">🔧 Trükk</option>
                <option value="hir">📰 Hír</option>
                <option value="video">🎬 Videó</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kép URL</label>
              <input
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="mb-3">
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Összefoglaló (excerpt)</label>
            <input
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="Rövid összefoglaló..."
            />
          </div>
          <div className="mb-3">
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Tartalom* (HTML vagy szöveg)</label>
            <textarea
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
              rows={8}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="<p>A cikk szövege...</p>"
            />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm font-medium">Azonnal publikálás</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => void handleSave()}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Mentés..." : "Mentés"}
            </button>
            <button
              onClick={() => { setShowAdd(false); setEditId(null); setError(null); }}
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
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Még nincsenek cikkek. Adj hozzá az első cikket!
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Cím</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategória</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Létrehozva</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Státusz</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((a, idx) => (
                  <tr key={a.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                    <td className="px-4 py-3 text-muted-foreground">{a.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{a.title}</div>
                      <div className="text-xs text-muted-foreground font-mono">{a.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{a.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {a.isPublished ? "Publikált" : "Vázlat"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(a)}
                          className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted"
                        >
                          Szerkesztés
                        </button>
                        <button
                          onClick={() => void handleDelete(a.id)}
                          className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100"
                        >
                          Törlés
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
    </div>
  );
}
