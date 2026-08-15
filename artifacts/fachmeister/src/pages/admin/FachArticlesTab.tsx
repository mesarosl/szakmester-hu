import { useState, useEffect } from "react";
import { fachApi, type SzArticle } from "../../lib/fach-api";
import { Spinner } from "./FachShared";

const catIcon: Record<string, string> = { tipp: "💡", trukk: "🔧", hir: "📰", video: "🎬" };

function ArticleEditModal({ article, onClose, onSaved }: { article: SzArticle | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    title: article?.title ?? "", slug: article?.slug ?? "", content: article?.content ?? "",
    excerpt: article?.excerpt ?? "", image: article?.image ?? "",
    category: article?.category ?? "tipp", isPublished: article?.isPublished ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function slugify(t: string) {
    return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function handleSave() {
    if (!form.title || !form.slug || !form.content) { setError("Titel, Slug und Inhalt sind Pflichtfelder"); return; }
    setSaving(true); setError(null);
    try {
      if (article) { await fachApi.updateArticle(article.id, form); }
      else { await fachApi.createArticle(form); }
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl my-4">
        {article ? (
          <div className="rounded-t-2xl bg-gradient-to-r from-[#1e3a8a] to-[#0f1f4a] px-6 py-5 relative">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="text-[10px] font-black bg-amber-400/90 text-amber-900 px-3 py-1 rounded-full">👁️ VORSCHAU & BEARBEITUNG</span>
              <button onClick={onClose} className="bg-white/20 hover:bg-white/40 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">✕</button>
            </div>
            <div className="flex items-start gap-4">
              {article.image ? (
                <img src={article.image} alt="" className="w-16 h-16 object-cover rounded-xl border-2 border-white/40 shrink-0"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl shrink-0">
                  {catIcon[article.category] ?? "📄"}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[10px] font-bold bg-white/20 text-white px-2 py-0.5 rounded-full">{catIcon[article.category] ?? "📄"} {article.category}</span>
                  {article.isPublished
                    ? <span className="text-[10px] font-bold bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full">✅ Veröffentlicht</span>
                    : <span className="text-[10px] font-bold bg-gray-400/20 text-gray-300 border border-gray-400/30 px-2 py-0.5 rounded-full">📝 Entwurf</span>}
                </div>
                <h3 className="text-lg font-black text-white leading-tight">{article.title}</h3>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h3 className="font-bold text-lg">➕ Neuer Artikel</h3>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
          </div>
        )}
        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Titel*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value, slug: article ? form.slug : slugify(e.target.value) })} placeholder="z.B. Wie wählt man einen Elektriker?" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Slug*</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono" value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Kategorie</label>
              <select className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="tipp">💡 Tipp</option>
                <option value="trukk">🔧 Trick</option>
                <option value="hir">📰 News</option>
                <option value="video">🎬 Video</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bild URL</label>
              <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Zusammenfassung (Excerpt)</label>
            <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Kurze Zusammenfassung..." />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Inhalt* (HTML oder Text)</label>
            <textarea className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono" rows={10} value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="<p>Artikeltext...</p>" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="rounded" />
            <span className="text-sm font-medium">Veröffentlicht (auf der Website sichtbar)</span>
          </label>
          {form.image && (
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bildvorschau</label>
              <img src={form.image} alt="" className="w-48 h-28 object-cover rounded-xl border border-border"
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
          <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
            {saving ? "Speichern..." : "💾 Speichern"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FachArticlesTab() {
  const [articles, setArticles] = useState<SzArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<SzArticle | "new" | null>(null);

  function load() {
    setLoading(true);
    fachApi.getArticles().then(setArticles).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Diesen Artikel wirklich löschen?")) return;
    await fachApi.deleteArticle(id); load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Tipps &amp; Tricks – Artikel</h2>
        <button onClick={() => setEditing("new")} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">+ Neuer Artikel</button>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 Klick auf eine <strong>Artikelzeile</strong> zum Bearbeiten
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? <Spinner /> : articles.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Noch keine Artikel. Fügen Sie den ersten hinzu!</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Titel</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategorie</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Erstellt</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((a, idx) => (
                  <tr key={a.id} onClick={() => setEditing(a)}
                    className={`border-b border-border last:border-0 cursor-pointer hover:bg-primary/5 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                    <td className="px-4 py-3 text-muted-foreground">{a.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{a.title}</div>
                      <div className="text-xs text-muted-foreground font-mono">{a.slug}</div>
                      {a.excerpt && <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5 max-w-xs">{a.excerpt}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{catIcon[a.category] ?? "📄"} {a.category}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{new Date(a.createdAt).toLocaleDateString("de-DE")}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {a.isPublished ? "✅ Veröffentlicht" : "📝 Entwurf"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setEditing(a)} className="px-3 py-1 rounded-lg border border-border text-xs hover:bg-muted">✏️ Bearb.</button>
                        <button onClick={(e) => void handleDelete(a.id, e)} className="px-3 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing !== null && <ArticleEditModal article={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}
