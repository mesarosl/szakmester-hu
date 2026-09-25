import { useState, useEffect } from "react";
import { szApi } from "../lib/szakmester-api";
import type { SzCategory, SzCategoryPage } from "../lib/szakmester-api";

const CATEGORY_GROUPS: Record<string, string> = {
  haz: "Ház & Lakás",
  auto: "Autó & Jármű",
  egyeb: "Egyéb szolgáltatások",
};

const EMPTY_FORM: Omit<SzCategoryPage, "id" | "updatedAt"> = {
  slug: "",
  name: "",
  groupLabel: "",
  shortDescription: "",
  description: "",
  servicesOffered: "",
  avgPrice: "",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
};

export default function SzakmesterCategoryPagesTab() {
  const [pages, setPages] = useState<SzCategoryPage[]>([]);
  const [categories, setCategories] = useState<SzCategory[]>([]);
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
    setError(null);
    Promise.all([szApi.getCategoryPages(), szApi.getCategories()])
      .then(([categoryPages, liveCategories]) => {
        setPages(categoryPages);
        setCategories(liveCategories);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Hiba"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  function openCreate(knownCat?: { slug: string; name: string; groupLabel: string }) {
    setEditing(null);
    setCreating(true);
    setForm({
      ...EMPTY_FORM,
      slug: knownCat?.slug ?? "",
      name: knownCat?.name ?? "",
      groupLabel: knownCat?.groupLabel ?? "",
      metaTitle: knownCat ? `${knownCat.name} – szakemberek | szakmester.hu` : "",
      metaDescription: knownCat ? `Részletes leírás a ${knownCat.name} szakmáról: mit csinálnak, mikor hívja őket és mire számítson.` : "",
    });
  }

  function openEdit(p: SzCategoryPage) {
    setCreating(false);
    setEditing(p);
    setForm({
      slug: p.slug,
      name: p.name,
      groupLabel: p.groupLabel,
      shortDescription: p.shortDescription,
      description: p.description,
      servicesOffered: p.servicesOffered,
      avgPrice: p.avgPrice,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      keywords: p.keywords,
    });
  }

  async function save() {
    setSaving(true);
    try {
      if (editing) {
        const updated = await szApi.updateCategoryPage(editing.id, form);
        setPages((prev) => prev.map((p) => (p.id === editing.id ? updated : p)));
      } else {
        const created = await szApi.createCategoryPage(form);
        setPages((prev) => [...prev, created]);
      }
      setEditing(null);
      setCreating(false);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Hiba mentés közben");
    } finally {
      setSaving(false);
    }
  }

  async function doDelete(id: number) {
    try {
      await szApi.deleteCategoryPage(id);
      setPages((prev) => prev.filter((p) => p.id !== id));
      setDeleteId(null);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "Hiba törlés közben");
    }
  }

  const pageMap = new Map(pages.map((p) => [p.slug, p]));
  const missingCats = categories
    .filter((category) => !pageMap.has(category.slug))
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      group: category.group,
      groupLabel: CATEGORY_GROUPS[category.group] ?? CATEGORY_GROUPS.egyeb,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "hu"));
  const groupedMissingCats = Object.entries(CATEGORY_GROUPS).map(([group, label]) => ({
    group,
    label,
    items: missingCats.filter((category) => category.group === group),
  }));

  const filteredPages = pages.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  if (editing || creating) {
    return (
      <div className="max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => { setEditing(null); setCreating(false); }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Vissza
          </button>
          <h2 className="text-xl font-bold">{editing ? `Szerkesztés: ${editing.name}` : "Új leírás létrehozása"}</h2>
        </div>

        <div className="space-y-4 bg-card border border-border rounded-2xl p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Slug (kategória azonosító) *</label>
              <input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="pl. autoszerelo"
                disabled={!!editing}
              />
              <p className="text-xs text-muted-foreground mt-1">Ez az URL-ben jelenik meg: /mesterségek/autoszerelo</p>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Név (megjelenő cím) *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="pl. Autószerelő"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Csoport neve</label>
              <input
                value={form.groupLabel}
                onChange={(e) => setForm((f) => ({ ...f, groupLabel: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="pl. Autó & Jármű"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Átlagos díj (opcionális)</label>
              <input
                value={form.avgPrice}
                onChange={(e) => setForm((f) => ({ ...f, avgPrice: e.target.value }))}
                className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="pl. 8 000 – 25 000 Ft/óra"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Rövid leírás (1-2 mondat, kártyán jelenik meg)</label>
            <textarea
              value={form.shortDescription}
              onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
              rows={2}
              className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              placeholder="Rövid, szemléletes leírás a szakmáról…"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Részletes leírás (SEO szöveg)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={10}
              className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
              placeholder="Részletes leírás a szakmáról, munkák típusai, mikor érdemes hívni, mire számítson…"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Elvégzett munkák listája (soronként egy tétel)</label>
            <textarea
              value={form.servicesOffered}
              onChange={(e) => setForm((f) => ({ ...f, servicesOffered: e.target.value }))}
              rows={6}
              className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
              placeholder={"Konnektor csere és bővítés\nVillanyóra csere\nBiztosítéktábla felszerelése\n…"}
            />
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="font-bold text-sm mb-3 text-muted-foreground uppercase tracking-wide">SEO meta adatok</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Meta title (oldalcím Google-ben, max. 60 karakter)</label>
                <input
                  value={form.metaTitle}
                  onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="pl. Autószerelő szakemberek | szakmester.hu"
                  maxLength={80}
                />
                <p className="text-xs text-muted-foreground mt-1">{form.metaTitle.length}/60 karakter</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Meta description (Google találati leírás, max. 160 karakter)</label>
                <textarea
                  value={form.metaDescription}
                  onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                  rows={3}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  placeholder="Rövid leírás, ami a Google találatoknál megjelenik…"
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground mt-1">{form.metaDescription.length}/160 karakter</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Kulcsszavak (vesszővel elválasztva)</label>
                <input
                  value={form.keywords}
                  onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="pl. autószerelő, autó javítás, motorkarbantartás, olajcsere"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={save}
              disabled={saving || !form.slug || !form.name}
              className="bg-primary text-primary-foreground font-bold px-6 py-2.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Mentés…" : "Mentés"}
            </button>
            <button
              onClick={() => { setEditing(null); setCreating(false); }}
              className="border border-border text-foreground font-semibold px-6 py-2.5 rounded-xl hover:bg-muted/50 transition-colors"
            >
              Mégse
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">Mesterségek leírása (SEO)</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {pages.length} leírás elkészítve · {missingCats.length} kategória hiányzik
          </p>
        </div>
        <button
          onClick={() => openCreate()}
          className="bg-primary text-primary-foreground font-bold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity text-sm"
        >
          + Új leírás
        </button>
      </div>

      {/* Missing categories */}
      {!loading && !error && missingCats.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <h3 className="font-bold text-amber-800 text-sm mb-3">
            Még nincs leírás ({missingCats.length} db) — kattintson egyre a gyors hozzáadáshoz:
          </h3>
          <div className="space-y-4">
            {groupedMissingCats.map(({ group, label, items }) => items.length > 0 && (
              <div key={group}>
                <h4 className="text-xs font-bold uppercase tracking-wide text-amber-700 mb-2">{label}</h4>
                <div className="flex flex-wrap gap-2">
                  {items.map((category) => (
                    <button
                      key={category.slug}
                      onClick={() => openCreate(category)}
                      className="px-3 py-1 bg-white border border-amber-300 text-amber-700 text-xs font-semibold rounded-full hover:bg-amber-100 transition-colors"
                    >
                      + {category.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Keresés leírások között…"
          className="w-full max-w-sm border border-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : filteredPages.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center text-muted-foreground">
          {pages.length === 0 ? "Még nincs leírás. Kattintson a sárga gombokra a gyors hozzáadáshoz." : "Nincs találat."}
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategória</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Slug</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Rövid leírás</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Módosítva</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filteredPages.map((p, idx) => (
                  <tr key={p.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/20"}`}>
                    <td className="px-4 py-3 font-semibold">{p.name}</td>
                    <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.slug}</td>
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{p.shortDescription || <span className="italic text-amber-500">Hiányzik</span>}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(p.updatedAt).toLocaleDateString("hu-HU")}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => openEdit(p)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          Szerkesztés
                        </button>
                        {deleteId === p.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => doDelete(p.id)} className="text-xs font-bold text-red-600 hover:underline">Igen, törlés</button>
                            <button onClick={() => setDeleteId(null)} className="text-xs text-muted-foreground hover:underline">Mégse</button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteId(p.id)} className="text-xs text-muted-foreground hover:text-destructive">Törlés</button>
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
