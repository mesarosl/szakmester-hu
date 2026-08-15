/**
 * FachKategoriaEditorTab.tsx — SzakmesterKategoriaEditorTab PONTOS MÁSOLATA (német)
 * Kategoria-szerkesztő + SEO tartalom (Grunddaten + SEO & Inhalt + Meta-Tags)
 */
import { useState, useEffect } from "react";
import { fachApi, type SzCategory, type SzCategoryPage } from "../../lib/fach-api";

const GROUPS = [
  { key: "haus",   emoji: "🏠", label: "Haus & Wohnen" },
  { key: "auto",   emoji: "🚗", label: "Auto & Fahrzeug" },
  { key: "andere", emoji: "⭐", label: "Sonstige Gewerke" },
];

interface MergedCategory extends SzCategory {
  page: SzCategoryPage | null;
}

const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";
const labelEl = (t: string, req = false) => (
  <label className="block text-xs font-semibold text-muted-foreground mb-1">
    {t}{req && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

function slugify(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function CategoryEditor({ cat, onSaved, onClose }: { cat: MergedCategory; onSaved: () => void; onClose: () => void }) {
  const [base, setBase] = useState({ name: cat.name, icon: cat.icon, group: cat.group, slug: cat.slug, sortOrder: cat.sortOrder, isActive: cat.isActive });
  const [seo, setSeo] = useState({
    shortDescription: cat.page?.shortDescription ?? "",
    description: cat.page?.description ?? "",
    servicesOffered: cat.page?.servicesOffered ?? "",
    avgPrice: cat.page?.avgPrice ?? "",
    metaTitle: cat.page?.metaTitle ?? "",
    metaDescription: cat.page?.metaDescription ?? "",
    keywords: cat.page?.keywords ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  function notify(text: string, ok = true) { setMsg({ text, ok }); setTimeout(() => setMsg(null), 4000); }

  async function handleSave() {
    if (!base.name || !base.slug) { notify("Name und Slug erforderlich!", false); return; }
    setBusy(true);
    try {
      await fachApi.updateCategory(cat.id, base);
      const seoPayload = { slug: base.slug, name: base.name, groupLabel: GROUPS.find(g => g.key === base.group)?.label ?? base.group, ...seo };
      if (cat.page) { await fachApi.updateCategoryPage(cat.page.id, seoPayload); }
      else { await fachApi.createCategoryPage(seoPayload); }
      notify("✓ Kategorie und SEO-Inhalt gespeichert!");
      onSaved();
    } catch (e) { notify(e instanceof Error ? e.message : "Fehler", false); }
    finally { setBusy(false); }
  }

  const bfi = (f: keyof typeof base) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setBase(prev => ({ ...prev, [f]: f === "sortOrder" ? Number(e.target.value) : e.target.value }));
  const sfi = (f: keyof typeof seo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setSeo(prev => ({ ...prev, [f]: e.target.value }));

  return (
    <div className="border-t-2 border-primary/30 bg-primary/5 p-5">
      {msg && (
        <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"}`}>{msg.text}</div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-black text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-primary text-white flex items-center justify-center text-[10px] font-black">1</span>Grunddaten
          </p>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>{labelEl("Name", true)}<input className={inp} value={base.name} onChange={e => setBase(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))} /></div>
              <div>{labelEl("Icon (Emoji)")}<input className={inp} value={base.icon} onChange={bfi("icon")} placeholder="z.B. 🔧" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>{labelEl("Hauptkategorie / Gruppe", true)}
                <select className={inp} value={base.group} onChange={bfi("group")}>{GROUPS.map(g => <option key={g.key} value={g.key}>{g.emoji} {g.label}</option>)}</select></div>
              <div>{labelEl("Slug (in der URL)", true)}<input className={inp + " font-mono"} value={base.slug} onChange={bfi("slug")} placeholder="z.B. elektriker" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>{labelEl("Reihenfolge")}<input type="number" className={inp} value={base.sortOrder} onChange={bfi("sortOrder")} /></div>
              <div className="flex items-end pb-0.5">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-primary" checked={base.isActive} onChange={e => setBase(p => ({ ...p, isActive: e.target.checked }))} />
                  <div><p className="text-sm font-semibold">Aktive Kategorie</p><p className="text-xs text-muted-foreground">Erscheint in der Suche</p></div>
                </label>
              </div>
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-black text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">2</span>
            SEO & Inhalt
            {!cat.page && <span className="ml-1 text-xs font-normal text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Noch kein SEO-Inhalt</span>}
          </p>
          <div className="space-y-3">
            <div>{labelEl("Kurzbeschreibung (auf der Karte)")}
              <textarea rows={2} className={inp} value={seo.shortDescription} onChange={sfi("shortDescription")} placeholder="Einzeiliger Überblick über das Gewerk..." /></div>
            <div>{labelEl("Ausführliche Beschreibung (SEO-Seite)")}
              <textarea rows={5} className={inp} value={seo.description} onChange={sfi("description")} placeholder="Wann ruft man an? Was kann man erwarten? Ausführlicher Text..." /></div>
            <div>{labelEl("Angebotene Leistungen (eine pro Zeile)")}
              <textarea rows={4} className={inp} value={seo.servicesOffered} onChange={sfi("servicesOffered")} placeholder={"Steckdosen tauschen\nSicherungskasten ersetzen\nNeue Leitungen verlegen"} /></div>
            <div>{labelEl("Durchschnittspreis")}
              <input className={inp} value={seo.avgPrice} onChange={sfi("avgPrice")} placeholder="z.B. 50 – 120 €/Std." /></div>
          </div>
        </div>
      </div>
      <div className="mt-5 border-t border-border pt-5">
        <p className="text-xs font-black text-violet-700 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-violet-600 text-white flex items-center justify-center text-[10px] font-black">3</span>Meta & SEO-Tags — Google-Darstellung
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            {labelEl("Meta Title (Browsertab, Google-Suchergebnis)")}
            <input className={inp} value={seo.metaTitle} onChange={sfi("metaTitle")} placeholder="z.B. Elektriker Fachleute | fachmeister.eu" />
            <p className={`text-xs mt-1 ${seo.metaTitle.length > 60 ? "text-red-500" : "text-muted-foreground"}`}>{seo.metaTitle.length}/60 Zeichen {seo.metaTitle.length > 60 ? "— zu lang!" : "(ideal: 50–60)"}</p>
          </div>
          <div className="sm:col-span-2">
            {labelEl("Meta Description (Google-Suchergebnis)")}
            <textarea rows={2} className={inp} value={seo.metaDescription} onChange={sfi("metaDescription")} placeholder="z.B. Zuverlässige Elektriker in ganz Österreich. Steckdosen tauschen, Sicherungskasten..." />
            <p className={`text-xs mt-1 ${seo.metaDescription.length > 160 ? "text-red-500" : "text-muted-foreground"}`}>{seo.metaDescription.length}/160 Zeichen {seo.metaDescription.length > 160 ? "— zu lang!" : "(ideal: 120–160)"}</p>
          </div>
          <div className="sm:col-span-2">
            {labelEl("Keywords (kommagetrennt)")}
            <input className={inp} value={seo.keywords} onChange={sfi("keywords")} placeholder="z.B. Elektriker, Elektroinstallation, Steckdose tauschen" />
          </div>
        </div>
        {(seo.metaTitle || seo.metaDescription) && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-wide mb-2">🔍 Google-Vorschau</p>
            <p className="text-[15px] text-blue-700 font-medium leading-tight truncate">{seo.metaTitle || base.name}</p>
            <p className="text-xs text-green-700 mt-0.5">https://fachmeister.eu/gewerke/{base.slug}</p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2 leading-snug">{seo.metaDescription || seo.shortDescription || "—"}</p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-border">
        <button onClick={handleSave} disabled={busy} className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {busy ? "⏳ Speichern..." : "💾 Speichern — Grunddaten + SEO"}
        </button>
        <button onClick={onClose} className="px-6 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">Schließen</button>
      </div>
    </div>
  );
}

export default function FachKategoriaEditorTab() {
  const [cats, setCats] = useState<SzCategory[]>([]);
  const [pages, setPages] = useState<SzCategoryPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", icon: "🛠️", group: "haus", slug: "", sortOrder: 0 });
  const [addBusy, setAddBusy] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([fachApi.getCategories(), fachApi.getCategoryPages()])
      .then(([c, p]) => { setCats(c); setPages(p); })
      .catch(() => setError("Ladefehler"))
      .finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  function merged(): MergedCategory[] {
    return cats.map(c => ({ ...c, page: pages.find(p => p.slug === c.slug) ?? null }));
  }

  async function handleAdd() {
    if (!addForm.name || !addForm.slug || !addForm.icon) return;
    setAddBusy(true);
    try { await fachApi.createCategory(addForm); setShowAdd(false); setAddForm({ name: "", icon: "🛠️", group: "haus", slug: "", sortOrder: 0 }); load(); }
    finally { setAddBusy(false); }
  }

  async function handleToggle(cat: SzCategory) { await fachApi.updateCategory(cat.id, { isActive: !cat.isActive }); load(); }
  async function handleDelete(id: number) { if (!confirm("Diese Kategorie wirklich löschen?")) return; await fachApi.deleteCategory(id); load(); }

  const allMerged = merged();
  const filteredMerged = search ? allMerged.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.slug.toLowerCase().includes(search.toLowerCase())) : allMerged;
  const totalWithSeo = allMerged.filter(c => c.page !== null).length;
  const totalWithoutSeo = allMerged.filter(c => c.page === null).length;
  const inactiveCount = allMerged.filter(c => !c.isActive).length;

  if (loading) return <div className="flex items-center justify-center py-24"><div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">🗂️ Kategorie-Editor</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Grunddaten, Beschreibung und SEO-Tags — auf eine Kategorie klicken zum Bearbeiten</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-semibold">✓ {totalWithSeo} mit SEO</span>
            <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-semibold">⚠️ {totalWithoutSeo} ohne SEO</span>
            {inactiveCount > 0 && <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-semibold">⏸ {inactiveCount} inaktiv</span>}
          </div>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors shrink-0">+ Neue Kategorie</button>
      </div>

      {showAdd && (
        <div className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
          <p className="text-sm font-black text-primary mb-4">+ Neue Kategorie hinzufügen</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>{labelEl("Name", true)}<input className={inp} value={addForm.name} onChange={e => setAddForm(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))} placeholder="z.B. Schornsteinfeger" /></div>
            <div>{labelEl("Icon (Emoji)")}<input className={inp} value={addForm.icon} onChange={e => setAddForm(p => ({ ...p, icon: e.target.value }))} /></div>
            <div>{labelEl("Hauptkategorie")}
              <select className={inp} value={addForm.group} onChange={e => setAddForm(p => ({ ...p, group: e.target.value }))}>{GROUPS.map(g => <option key={g.key} value={g.key}>{g.emoji} {g.label}</option>)}</select></div>
            <div>{labelEl("Slug*")}<input className={inp + " font-mono"} value={addForm.slug} onChange={e => setAddForm(p => ({ ...p, slug: e.target.value }))} /></div>
            <div>{labelEl("Reihenfolge")}<input type="number" className={inp} value={addForm.sortOrder} onChange={e => setAddForm(p => ({ ...p, sortOrder: Number(e.target.value) }))} /></div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} disabled={addBusy || !addForm.name || !addForm.slug} className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
              {addBusy ? "Speichern..." : "Hinzufügen"}
            </button>
            <button onClick={() => setShowAdd(false)} className="px-5 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted/50">Abbrechen</button>
          </div>
        </div>
      )}

      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Suche in Kategorienamen, Slugs, Keywords…"
        className="w-full mb-6 px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />

      {(search ? [{ key: "all", emoji: "🔍", label: `Treffer (${filteredMerged.length})` }] : GROUPS).map(group => {
        const groupCats = search ? filteredMerged : filteredMerged.filter(c => c.group === group.key);
        if (groupCats.length === 0 && !search) return null;
        return (
          <div key={group.key} className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2"><span className="text-2xl">{group.emoji}</span><h3 className="text-base font-black text-foreground">{group.label}</h3></div>
              <span className="text-sm text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full font-medium">{groupCats.length} Kategorien</span>
              <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{groupCats.filter(c => c.page).length} mit SEO</span>
            </div>
            <div className="rounded-2xl border border-border overflow-hidden shadow-sm">
              {groupCats.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">Keine Kategorien in dieser Gruppe.</div>
              ) : (
                groupCats.map((cat, idx) => (
                  <div key={cat.id} className={idx > 0 ? "border-t border-border" : ""}>
                    <div className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-muted/20 transition-colors ${expanded === cat.id ? "bg-primary/5" : idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}
                      onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}>
                      <div className="text-2xl w-9 text-center shrink-0">{cat.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-foreground">{cat.name}</span>
                          <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{cat.slug}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{cat.isActive ? "Aktiv" : "Inaktiv"}</span>
                          {cat.page ? <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">✓ SEO fertig</span> : <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">⚠️ SEO fehlt</span>}
                        </div>
                        {cat.page?.shortDescription && <p className="text-xs text-muted-foreground mt-0.5 truncate">{cat.page.shortDescription}</p>}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                        <button onClick={() => handleToggle(cat)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${cat.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                          {cat.isActive ? "Deaktivieren" : "Aktivieren"}
                        </button>
                        <button onClick={() => handleDelete(cat.id)} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors">Löschen</button>
                      </div>
                      <span className={`text-muted-foreground text-sm transition-transform ${expanded === cat.id ? "rotate-180" : ""}`}>▼</span>
                    </div>
                    {expanded === cat.id && <CategoryEditor cat={cat} onSaved={() => { load(); }} onClose={() => setExpanded(null)} />}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}

      {filteredMerged.length === 0 && search && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">🔍</p>
          <p>Kein Treffer für: <strong>{search}</strong></p>
        </div>
      )}
    </div>
  );
}
