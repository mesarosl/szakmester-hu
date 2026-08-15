/**
 * FachCategoryPagesTab.tsx — SzakmesterCategoryPagesTab PONTOS MÁSOLATA (német)
 * Kategorie-Beschreibungen (SEO-Seiten) kezelése
 */
import { useState, useEffect } from "react";
import { fachApi, type SzCategoryPage } from "../../lib/fach-api";

const EMPTY_FORM: Omit<SzCategoryPage, "id" | "updatedAt"> = {
  slug: "", name: "", groupLabel: "",
  shortDescription: "", description: "", servicesOffered: "",
  avgPrice: "", metaTitle: "", metaDescription: "", keywords: "",
};

export default function FachCategoryPagesTab() {
  const [pages, setPages] = useState<SzCategoryPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<SzCategoryPage | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Omit<SzCategoryPage, "id" | "updatedAt">>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fachApi.getCategoryPages()
      .then(setPages)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Fehler"))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setForm(EMPTY_FORM);
  }

  function openEdit(p: SzCategoryPage) {
    setCreating(false);
    setEditing(p);
    setForm({ slug: p.slug, name: p.name, groupLabel: p.groupLabel, shortDescription: p.shortDescription, description: p.description, servicesOffered: p.servicesOffered, avgPrice: p.avgPrice, metaTitle: p.metaTitle, metaDescription: p.metaDescription, keywords: p.keywords });
  }

  async function save() {
    setSaving(true);
    try {
      if (editing) { const updated = await fachApi.updateCategoryPage(editing.id, form); setPages(prev => prev.map(p => p.id === editing.id ? updated : p)); }
      else { const created = await fachApi.createCategoryPage(form); setPages(prev => [...prev, created]); }
      setEditing(null);
      setCreating(false);
    } catch (e: unknown) { alert(e instanceof Error ? e.message : "Fehler beim Speichern"); }
    finally { setSaving(false); }
  }

  async function doDelete(id: number) {
    try { await fachApi.deleteCategoryPage(id); setPages(prev => prev.filter(p => p.id !== id)); setDeleteId(null); }
    catch (e: unknown) { alert(e instanceof Error ? e.message : "Fehler beim Löschen"); }
  }

  const filteredPages = pages.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.slug.toLowerCase().includes(search.toLowerCase()));

  if (editing || creating) {
    return (
      <div className="max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => { setEditing(null); setCreating(false); }} className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Zurück</button>
          <h2 className="text-xl font-bold">{editing ? `Bearbeiten: ${editing.name}` : "Neue Beschreibung erstellen"}</h2>
        </div>
        <div className="space-y-4 bg-card border border-border rounded-2xl p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Slug (Kategorie-ID) *</label>
              <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. elektriker" disabled={!!editing} />
              <p className="text-xs text-muted-foreground mt-1">URL: /gewerke/elektriker</p>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Name (Anzeigetitel) *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. Elektriker" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Gruppenname</label>
              <input value={form.groupLabel} onChange={e => setForm(f => ({ ...f, groupLabel: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. Haus & Wohnen" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Durchschnittspreis (optional)</label>
              <input value={form.avgPrice} onChange={e => setForm(f => ({ ...f, avgPrice: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. 50 – 120 €/Std." />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Kurzbeschreibung (1-2 Sätze, auf Karte)</label>
            <textarea value={form.shortDescription} onChange={e => setForm(f => ({ ...f, shortDescription: e.target.value }))} rows={2} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" placeholder="Kurze, anschauliche Beschreibung des Gewerks…" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Ausführliche Beschreibung (SEO-Text)</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={10} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y" placeholder="Ausführliche Beschreibung, Tätigkeitsbereiche, wann man anruft, was man erwarten kann…" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Angebotene Leistungen (eine pro Zeile)</label>
            <textarea value={form.servicesOffered} onChange={e => setForm(f => ({ ...f, servicesOffered: e.target.value }))} rows={6} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y" placeholder={"Steckdosen tauschen\nSicherungskasten ersetzen\nNeue Leitungen verlegen\n…"} />
          </div>
          <div className="border-t border-border pt-4">
            <h3 className="font-bold text-sm mb-3 text-muted-foreground uppercase tracking-wide">SEO Meta-Daten</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Meta Title (Seitentitel in Google, max. 60 Zeichen)</label>
                <input value={form.metaTitle} onChange={e => setForm(f => ({ ...f, metaTitle: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. Elektriker Fachleute | fachmeister.eu" maxLength={80} />
                <p className="text-xs text-muted-foreground mt-1">{form.metaTitle.length}/60 Zeichen</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Meta Description (Google-Suchergebnis, max. 160 Zeichen)</label>
                <textarea value={form.metaDescription} onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))} rows={3} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" placeholder="Kurze Beschreibung, die bei Google-Ergebnissen erscheint…" maxLength={200} />
                <p className="text-xs text-muted-foreground mt-1">{form.metaDescription.length}/160 Zeichen</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Keywords (kommagetrennt)</label>
                <input value={form.keywords} onChange={e => setForm(f => ({ ...f, keywords: e.target.value }))} className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="z.B. Elektriker, Elektroinstallation, Steckdose tauschen" />
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={save} disabled={saving || !form.slug || !form.name} className="bg-primary text-primary-foreground font-bold px-6 py-2.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
              {saving ? "Speichern…" : "Speichern"}
            </button>
            <button onClick={() => { setEditing(null); setCreating(false); }} className="border border-border text-foreground font-semibold px-6 py-2.5 rounded-xl hover:bg-muted/50 transition-colors">Abbrechen</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">Gewerke-Beschreibungen (SEO)</h2>
          <p className="text-sm text-muted-foreground mt-1">{pages.length} Beschreibungen erstellt</p>
        </div>
        <button onClick={openCreate} className="bg-primary text-primary-foreground font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity text-sm">+ Neue Beschreibung</button>
      </div>
      <div className="mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suche in Beschreibungen…" className="w-full max-w-sm border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : filteredPages.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center text-muted-foreground">
          {pages.length === 0 ? "Noch keine Beschreibungen." : "Kein Treffer."}
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategorie</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Slug</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kurzbeschreibung</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Geändert</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filteredPages.map((p, idx) => (
                  <tr key={p.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/20"}`}>
                    <td className="px-4 py-3 font-semibold">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.slug}</td>
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{p.shortDescription || <span className="italic text-amber-500">Fehlt</span>}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(p.updatedAt).toLocaleDateString("de-DE")}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => openEdit(p)} className="text-xs font-semibold text-primary hover:underline">Bearbeiten</button>
                        {deleteId === p.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => doDelete(p.id)} className="text-xs font-bold text-red-600 hover:underline">Ja, löschen</button>
                            <button onClick={() => setDeleteId(null)} className="text-xs text-muted-foreground hover:underline">Abbrechen</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteId(p.id)} className="text-xs text-muted-foreground hover:text-destructive">Löschen</button>
                        )}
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
