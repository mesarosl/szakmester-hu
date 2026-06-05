import { useState, useEffect } from "react";
import { api, type Recipe, RECIPE_CATEGORIES } from "../lib/api";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/á/g, "a").replace(/é/g, "e").replace(/í/g, "i")
    .replace(/ó/g, "o").replace(/ö/g, "o").replace(/ő/g, "o")
    .replace(/ú/g, "u").replace(/ü/g, "u").replace(/ű/g, "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const EMPTY: Omit<Recipe, "id"> = {
  title: "", slug: "", description: "", metaDescription: "",
  category: "Klasszikus Fagylalt", difficulty: "Közepes", time: "", servings: 4,
  image: "", hasVideo: false, keywords: [], ingredients: [], steps: [],
};

function RecipeForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Omit<Recipe, "id"> | Recipe;
  onSave: (data: Omit<Recipe, "id">) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ ...initial });
  const [saving, setSaving] = useState(false);
  const [ingredientsText, setIngredientsText] = useState((initial.ingredients ?? []).join("\n"));
  const [stepsText, setStepsText] = useState((initial.steps ?? []).join("\n"));
  const [keywordsText, setKeywordsText] = useState((initial.keywords ?? []).join(", "));

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: val }));
    if (key === "title" && !("id" in initial)) {
      setForm((f) => ({ ...f, slug: slugify(val as string) }));
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        keywords: keywordsText.split(",").map((k) => k.trim()).filter(Boolean),
        ingredients: ingredientsText.split("\n").map((s) => s.trim()).filter(Boolean),
        steps: stepsText.split("\n").map((s) => s.trim()).filter(Boolean),
      });
    } finally {
      setSaving(false);
    }
  }

  const inputCls = "w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";
  const labelCls = "block text-sm font-semibold text-foreground mb-1";

  return (
    <form onSubmit={submit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Cím *</label>
          <input required className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Slug *</label>
          <input required className={inputCls} value={form.slug} onChange={(e) => set("slug", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>Kategória *</label>
          <select required className={inputCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
            {RECIPE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Nehézség</label>
          <select className={inputCls} value={form.difficulty} onChange={(e) => set("difficulty", e.target.value)}>
            {["Könnyű", "Közepes", "Haladó"].map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Idő (pl. 30 perc)</label>
          <input className={inputCls} value={form.time} onChange={(e) => set("time", e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Adagok (db)</label>
          <input type="number" min={1} className={inputCls} value={form.servings} onChange={(e) => set("servings", Number(e.target.value))} />
        </div>
        <div>
          <label className={labelCls}>Kép URL</label>
          <input className={inputCls} value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="/images/recipe-1.png" />
          <p className="mt-1 text-[11px] text-muted-foreground font-mono">
            📐 Ajánlott méret: <strong>800×600 px</strong> · JPG, WebP · max 5 MB
          </p>
        </div>
      </div>

      <div>
        <label className={labelCls}>Leírás *</label>
        <textarea required rows={3} className={inputCls} value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>

      <div>
        <label className={labelCls}>Meta leírás (SEO)</label>
        <textarea rows={2} className={inputCls} value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
      </div>

      <div>
        <label className={labelCls}>Kulcsszavak (vesszővel elválasztva)</label>
        <input className={inputCls} value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} placeholder="házi fagylalt, vanília recept" />
      </div>

      <div>
        <label className={labelCls}>Hozzávalók (soronként egy)</label>
        <textarea rows={5} className={inputCls} value={ingredientsText} onChange={(e) => setIngredientsText(e.target.value)} placeholder={"500 ml tejszín\n150 g cukor"} />
      </div>

      <div>
        <label className={labelCls}>Lépések (soronként egy)</label>
        <textarea rows={6} className={inputCls} value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={"1. lépés szövege\n2. lépés szövege"} />
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="hasVideo" checked={form.hasVideo} onChange={(e) => set("hasVideo", e.target.checked)} />
        <label htmlFor="hasVideo" className="text-sm font-semibold">Videó elérhető</label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Mentés..." : "Mentés"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl border border-border text-foreground font-semibold text-sm hover:bg-muted"
        >
          Mégse
        </button>
      </div>
    </form>
  );
}

export default function RecipesTab() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Recipe | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api.getRecipes();
      setRecipes(data);
    } catch {
      setError("Nem sikerült betölteni a recepteket.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const filtered = recipes.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleCreate(data: Omit<Recipe, "id">) {
    await api.createRecipe(data);
    setAdding(false);
    await load();
  }

  async function handleUpdate(data: Omit<Recipe, "id">) {
    if (!editing) return;
    await api.updateRecipe(editing.id, data);
    setEditing(null);
    await load();
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Biztosan törlöd: "${title}"?`)) return;
    await api.deleteRecipe(id);
    await load();
  }

  if (adding) {
    return (
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold mb-6">Új recept</h2>
        <RecipeForm initial={EMPTY} onSave={handleCreate} onCancel={() => setAdding(false)} />
      </div>
    );
  }

  if (editing) {
    return (
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold mb-6">Recept szerkesztése</h2>
        <RecipeForm initial={editing} onSave={handleUpdate} onCancel={() => setEditing(null)} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">Receptek</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{recipes.length} recept összesen</p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90"
        >
          + Új recept
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Keresés cím vagy kategória szerint..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {paginated.map((recipe) => (
              <div
                key={recipe.id}
                className="flex items-center gap-4 bg-card border border-border rounded-xl px-4 py-3"
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                  {recipe.image ? (
                    <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="flex items-center justify-center w-full h-full text-lg">🍦</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{recipe.title}</p>
                  <p className="text-xs text-muted-foreground">{recipe.category} · {recipe.difficulty} · {recipe.time}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => setEditing(recipe)}
                    className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-muted transition-colors"
                  >
                    Szerkesztés
                  </button>
                  <button
                    onClick={() => void handleDelete(recipe.id, recipe.title)}
                    className="px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive text-xs font-semibold hover:bg-destructive/10 transition-colors"
                  >
                    Törlés
                  </button>
                </div>
              </div>
            ))}
            {paginated.length === 0 && (
              <p className="text-center text-muted-foreground py-12 text-sm">Nincs találat.</p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-40"
              >
                ←
              </button>
              <span className="px-3 py-1.5 text-sm text-muted-foreground">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg border border-border text-sm disabled:opacity-40"
              >
                →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
