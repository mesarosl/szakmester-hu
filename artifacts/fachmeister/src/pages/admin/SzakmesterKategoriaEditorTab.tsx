import { useState, useEffect } from "react";
import { szApi, type SzCategory, type SzCategoryPage } from "../../lib/szakmester-api";

/* ── CSOPORTOK ──────────────────────────────────────────────────────────────── */
const GROUPS = [
  { key: "haz",   emoji: "🏠", label: "Ház & Lakás" },
  { key: "auto",  emoji: "🚗", label: "Autó & Jármű" },
  { key: "egyeb", emoji: "⭐", label: "Egyéb szakmák" },
];

/* ── MERGED TÍPUS ──────────────────────────────────────────────────────────── */
interface MergedCategory extends SzCategory {
  page: SzCategoryPage | null;
}

/* ── SEGÉD ─────────────────────────────────────────────────────────────────── */
const inp = "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30";
const label = (t: string, req = false) => (
  <label className="block text-xs font-semibold text-muted-foreground mb-1">
    {t}{req && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

function slugify(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/* ── EGYSÉGES SZERKESZTŐ PANEL ─────────────────────────────────────────────── */
function CategoryEditor({
  cat,
  onSaved,
  onClose,
}: {
  cat: MergedCategory;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [base, setBase] = useState({
    name: cat.name,
    icon: cat.icon,
    group: cat.group,
    slug: cat.slug,
    sortOrder: cat.sortOrder,
    isActive: cat.isActive,
  });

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

  function notify(text: string, ok = true) {
    setMsg({ text, ok }); setTimeout(() => setMsg(null), 4000);
  }

  async function handleSave() {
    if (!base.name || !base.slug) { notify("Név és slug kötelező!", false); return; }
    setBusy(true);
    try {
      // 1. Alapadatok mentése
      await szApi.updateCategory(cat.id, base);

      // 2. SEO tartalom mentése (upsert by slug)
      const seoPayload = {
        slug: base.slug,
        name: base.name,
        groupLabel: GROUPS.find(g => g.key === base.group)?.label ?? base.group,
        ...seo,
      };
      if (cat.page) {
        await szApi.updateCategoryPage(cat.page.id, seoPayload);
      } else {
        await szApi.createCategoryPage(seoPayload);
      }

      notify("✓ Kategória és SEO tartalom mentve!");
      onSaved();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Hiba történt", false);
    } finally {
      setBusy(false);
    }
  }

  const bfi = (f: keyof typeof base) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setBase(prev => ({ ...prev, [f]: f === "sortOrder" ? Number(e.target.value) : e.target.value }));

  const sfi = (f: keyof typeof seo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setSeo(prev => ({ ...prev, [f]: e.target.value }));

  return (
    <div className="border-t-2 border-primary/30 bg-primary/5 p-5">
      {msg && (
        <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── BAL OLDAL: ALAPADATOK ── */}
        <div>
          <p className="text-xs font-black text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-primary text-white flex items-center justify-center text-[10px] font-black">1</span>
            Alapadatok
          </p>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                {label("Név", true)}
                <input className={inp} value={base.name}
                  onChange={e => setBase(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))} />
              </div>
              <div>
                {label("Ikon (emoji)")}
                <input className={inp} value={base.icon} onChange={bfi("icon")} placeholder="pl. 🔧" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                {label("Főkategória / Csoport", true)}
                <select className={inp} value={base.group} onChange={bfi("group")}>
                  {GROUPS.map(g => <option key={g.key} value={g.key}>{g.emoji} {g.label}</option>)}
                </select>
              </div>
              <div>
                {label("Slug (URL-ben szerepel)", true)}
                <input className={inp + " font-mono"} value={base.slug} onChange={bfi("slug")} placeholder="pl. villanyszerelo" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                {label("Sorrend")}
                <input type="number" className={inp} value={base.sortOrder} onChange={bfi("sortOrder")} />
              </div>
              <div className="flex items-end pb-0.5">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-primary" checked={base.isActive}
                    onChange={e => setBase(p => ({ ...p, isActive: e.target.checked }))} />
                  <div>
                    <p className="text-sm font-semibold">Aktív kategória</p>
                    <p className="text-xs text-muted-foreground">Megjelenik a keresőben</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ── JOBB OLDAL: SEO ── */}
        <div>
          <p className="text-xs font-black text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">2</span>
            SEO & Tartalom
            {!cat.page && <span className="ml-1 text-xs font-normal text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Még nincs SEO tartalom</span>}
          </p>
          <div className="space-y-3">
            <div>
              {label("Rövid leírás (kártyán megjelenik)")}
              <textarea rows={2} className={inp} value={seo.shortDescription} onChange={sfi("shortDescription")}
                placeholder="Egy mondatos összefoglaló a szakmáról..." />
            </div>
            <div>
              {label("Részletes leírás (SEO oldalon)")}
              <textarea rows={5} className={inp} value={seo.description} onChange={sfi("description")}
                placeholder="Mikor érdemes hívni? Mire számítson? Részletes szöveg..." />
            </div>
            <div>
              {label("Elvégzett munkák listája (soronként 1)")}
              <textarea rows={4} className={inp} value={seo.servicesOffered} onChange={sfi("servicesOffered")}
                placeholder={"Konnektor csere\nBiztosítéktábla csere\nÚj hálózat kiépítése"} />
            </div>
            <div>
              {label("Átlagos díj")}
              <input className={inp} value={seo.avgPrice} onChange={sfi("avgPrice")} placeholder="pl. 5 000 – 12 000 Ft/óra" />
            </div>
          </div>
        </div>
      </div>

      {/* ── META / SEO TAGOK ── */}
      <div className="mt-5 border-t border-border pt-5">
        <p className="text-xs font-black text-violet-700 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-violet-600 text-white flex items-center justify-center text-[10px] font-black">3</span>
          Meta & SEO tagok — Google megjelenés
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            {label("Meta Title (böngésző fülön, Google találati listán)")}
            <input className={inp} value={seo.metaTitle} onChange={sfi("metaTitle")}
              placeholder="pl. Villanyszerelő szakemberek | szakmester.hu" />
            <p className={`text-xs mt-1 ${seo.metaTitle.length > 60 ? "text-red-500" : "text-muted-foreground"}`}>
              {seo.metaTitle.length}/60 karakter {seo.metaTitle.length > 60 ? "— túl hosszú!" : "(ideális: 50–60)"}
            </p>
          </div>
          <div className="sm:col-span-2">
            {label("Meta Description (Google keresési leírás)")}
            <textarea rows={2} className={inp} value={seo.metaDescription} onChange={sfi("metaDescription")}
              placeholder="pl. Megbízható villanyszerelők Magyarország-szerte. Konnektor csere, biztonsági zár..." />
            <p className={`text-xs mt-1 ${seo.metaDescription.length > 160 ? "text-red-500" : "text-muted-foreground"}`}>
              {seo.metaDescription.length}/160 karakter {seo.metaDescription.length > 160 ? "— túl hosszú!" : "(ideális: 120–160)"}
            </p>
          </div>
          <div className="sm:col-span-2">
            {label("Kulcsszavak / Keywords (vesszővel elválasztva)")}
            <input className={inp} value={seo.keywords} onChange={sfi("keywords")}
              placeholder="pl. villanyszerelő, elektromos szerelő, konnektor csere, biztonsági zár" />
          </div>
        </div>

        {/* Google preview */}
        {(seo.metaTitle || seo.metaDescription) && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-wide mb-2">🔍 Google előnézet</p>
            <p className="text-[15px] text-blue-700 font-medium leading-tight truncate">
              {seo.metaTitle || base.name}
            </p>
            <p className="text-xs text-green-700 mt-0.5">https://szakmester.hu/mesterségek/{base.slug}</p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2 leading-snug">
              {seo.metaDescription || seo.shortDescription || "—"}
            </p>
          </div>
        )}
      </div>

      {/* ── GOMBOK ── */}
      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-border">
        <button onClick={handleSave} disabled={busy}
          className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {busy ? "⏳ Mentés..." : "💾 Mentés — Alapadatok + SEO"}
        </button>
        <button onClick={onClose}
          className="px-6 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-muted/50 transition-colors">
          Bezárás
        </button>
        <a href={`/szakmester/#/mesterségek/${base.slug}`} target="_blank" rel="noreferrer"
          className="px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors">
          👁️ SEO oldal megtekintése →
        </a>
      </div>
    </div>
  );
}

/* ── FŐKOMPONENS ─────────────────────────────────────────────────────────────── */
export default function SzakmesterKategoriaEditorTab() {
  const [cats, setCats] = useState<SzCategory[]>([]);
  const [pages, setPages] = useState<SzCategoryPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  // Új kategória form állapot
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", icon: "🛠️", group: "haz", slug: "", sortOrder: 0 });
  const [addBusy, setAddBusy] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([szApi.getCategories(), szApi.getCategoryPages()])
      .then(([c, p]) => { setCats(c); setPages(p); })
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function merged(): MergedCategory[] {
    return cats.map(c => ({
      ...c,
      page: pages.find(p => p.slug === c.slug) ?? null,
    }));
  }

  async function handleAdd() {
    if (!addForm.name || !addForm.slug || !addForm.icon) return;
    setAddBusy(true);
    try {
      await szApi.createCategory(addForm);
      setShowAdd(false);
      setAddForm({ name: "", icon: "🛠️", group: "haz", slug: "", sortOrder: 0 });
      load();
    } finally { setAddBusy(false); }
  }

  async function handleToggle(cat: SzCategory) {
    await szApi.updateCategory(cat.id, { isActive: !cat.isActive });
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a kategóriát?")) return;
    await szApi.deleteCategory(id);
    load();
  }

  const allMerged = merged();

  const filteredMerged = search
    ? allMerged.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.slug.toLowerCase().includes(search.toLowerCase()) ||
        (c.page?.keywords ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : allMerged;

  // Statisztikák
  const totalWithSeo = allMerged.filter(c => c.page !== null).length;
  const totalWithoutSeo = allMerged.filter(c => c.page === null).length;
  const inactiveCount = allMerged.filter(c => !c.isActive).length;

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-9 h-9 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  if (error) return (
    <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
  );

  return (
    <div>
      {/* ── FEJLÉC ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">🗂️ Kategória szerkesztő</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Alapadatok, leírás és SEO tagok kezelése — kattints egy kategóriára a szerkesztéshez
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-semibold">✓ {totalWithSeo} SEO-val</span>
            <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-semibold">⚠️ {totalWithoutSeo} SEO nélkül</span>
            {inactiveCount > 0 && <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-semibold">⏸ {inactiveCount} inaktív</span>}
          </div>
        </div>
        <button onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors shrink-0">
          + Új kategória
        </button>
      </div>

      {/* ── ÚJ KATEGÓRIA ── */}
      {showAdd && (
        <div className="mb-6 rounded-2xl border-2 border-primary/30 bg-primary/5 p-5">
          <p className="text-sm font-black text-primary mb-4">+ Új kategória hozzáadása</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              {label("Név", true)}
              <input className={inp} value={addForm.name}
                onChange={e => setAddForm(p => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }))}
                placeholder="pl. Kéményseprő" />
            </div>
            <div>
              {label("Ikon (emoji)")}
              <input className={inp} value={addForm.icon} onChange={e => setAddForm(p => ({ ...p, icon: e.target.value }))} />
            </div>
            <div>
              {label("Főkategória")}
              <select className={inp} value={addForm.group} onChange={e => setAddForm(p => ({ ...p, group: e.target.value }))}>
                {GROUPS.map(g => <option key={g.key} value={g.key}>{g.emoji} {g.label}</option>)}
              </select>
            </div>
            <div>
              {label("Slug*")}
              <input className={inp + " font-mono"} value={addForm.slug} onChange={e => setAddForm(p => ({ ...p, slug: e.target.value }))} />
            </div>
            <div>
              {label("Sorrend")}
              <input type="number" className={inp} value={addForm.sortOrder} onChange={e => setAddForm(p => ({ ...p, sortOrder: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} disabled={addBusy || !addForm.name || !addForm.slug}
              className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
              {addBusy ? "Mentés..." : "Hozzáadás"}
            </button>
            <button onClick={() => setShowAdd(false)}
              className="px-5 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted/50">Mégse</button>
          </div>
        </div>
      )}

      {/* ── KERESÉS ── */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Keresés kategória névben, slugban, kulcsszavakban…"
        className="w-full mb-6 px-4 py-2.5 rounded-xl border border-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />

      {/* ── CSOPORTOK ── */}
      {(search ? [{ key: "all", emoji: "🔍", label: `Találatok (${filteredMerged.length})` }] : GROUPS).map(group => {
        const groupCats = search
          ? filteredMerged
          : filteredMerged.filter(c => c.group === group.key);

        if (groupCats.length === 0 && !search) return null;

        return (
          <div key={group.key} className="mb-8">
            {/* Csoport fejléc */}
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{group.emoji}</span>
                <h3 className="text-base font-black text-foreground">{group.label}</h3>
              </div>
              <span className="text-sm text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full font-medium">
                {groupCats.length} kategória
              </span>
              <span className="text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                {groupCats.filter(c => c.page).length} SEO-val
              </span>
            </div>

            <div className="rounded-2xl border border-border overflow-hidden shadow-sm">
              {groupCats.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-muted-foreground">Nincs kategória ebben a csoportban.</div>
              ) : (
                groupCats.map((cat, idx) => (
                  <div key={cat.id} className={idx > 0 ? "border-t border-border" : ""}>
                    {/* Sor */}
                    <div
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-muted/20 transition-colors ${expanded === cat.id ? "bg-primary/5" : idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}
                      onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
                    >
                      {/* Ikon */}
                      <div className="text-2xl w-9 text-center shrink-0">{cat.icon}</div>

                      {/* Fő info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-foreground">{cat.name}</span>
                          <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{cat.slug}</span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                            {cat.isActive ? "Aktív" : "Inaktív"}
                          </span>
                          {cat.page
                            ? <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">✓ SEO kész</span>
                            : <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">⚠️ SEO hiányzik</span>}
                        </div>
                        {cat.page?.shortDescription && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{cat.page.shortDescription}</p>
                        )}
                      </div>

                      {/* Gyors műveletek */}
                      <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => handleToggle(cat)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${cat.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
                        >
                          {cat.isActive ? "Deaktiválás" : "Aktiválás"}
                        </button>
                        <button onClick={() => handleDelete(cat.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors">
                          Törlés
                        </button>
                      </div>

                      {/* Expand ikon */}
                      <span className={`text-muted-foreground text-sm transition-transform ${expanded === cat.id ? "rotate-180" : ""}`}>▼</span>
                    </div>

                    {/* Szerkesztő panel */}
                    {expanded === cat.id && (
                      <CategoryEditor
                        cat={cat}
                        onSaved={() => { load(); }}
                        onClose={() => setExpanded(null)}
                      />
                    )}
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
          <p>Nincs találat a keresésre: <strong>{search}</strong></p>
        </div>
      )}
    </div>
  );
}
