import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Search, ChevronRight, BookOpen } from "lucide-react";
import { useCategoryGroups } from "@/lib/categories-live";
import { CATEGORY_BASE_PATH, categoryPath } from "@/lib/category-paths";
import { CategoryGlyph, CategoryGroupGlyph } from "@/components/categories/CategoryGlyph";
import { ContextualRoutes } from "@/components/categories/ContextualRoutes";
import { CategoryScenesSlider } from "@/components/categories/CategoryScenesSlider";
import { HungaryMap } from "@/components/home/HungaryMap";
import { canonicalCountyName } from "@/hooks/useMapActivity";

interface CategoryPage {
  id: number;
  slug: string;
  name: string;
  groupLabel: string;
  shortDescription: string;
  description: string;
  servicesOffered: string;
  avgPrice: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  updatedAt: string;
}

export function MesterségekLeirasa() {
  const { groups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const [mapCounty, setMapCounty] = useState(() => canonicalCountyName(new URLSearchParams(window.location.search).get("county") ?? ""));

  useSeo({
    title: "Mesterségek leírása – Szakmák részletes bemutatása | szakmester.hu",
    description:
      "Részletes leírások minden szakmáról: villanyszerelő, kőműves, festő, vízvezetékszerelő és még 70+ mesterség. Tudja meg, mit csinálnak, mikor hívja őket, és mire számítson.",
    keywords: "szakmák leírása, mesterségek, villanyszerelő, kőműves, festő, gázszerelő, asztalos, lakatos",
    canonical: CATEGORY_BASE_PATH,
  });

  const [pages, setPages] = useState<CategoryPage[]>([]);
  const [pagesLoading, setPagesLoading] = useState(true);
  const [pagesError, setPagesError] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`/api/szakmester/category-pages`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: CategoryPage[]) => setPages(Array.isArray(data) ? data : []))
      .catch(() => setPagesError(true))
      .finally(() => setPagesLoading(false));
  }, []);

  // Build a flat list of live categories and merge with DB pages
  const allCats = groups.flatMap((g) =>
    g.items.map((item) => ({
      id: item.id,
      label: item.label,
      emoji: item.emoji,
      groupId: g.id,
      groupLabel: g.label,
      page: pages.find((p) => p.slug === item.id) ?? null,
    }))
  );

  const filtered = allCats.filter(
    (c) =>
      !search ||
      c.label.toLowerCase().includes(search.toLowerCase()) ||
      c.groupLabel.toLowerCase().includes(search.toLowerCase()) ||
      (c.page?.shortDescription ?? "").toLowerCase().includes(search.toLowerCase())
  );

  // Group filtered by live group ID, retaining the source order
  const grouped = groups.map((g) => ({
    ...g,
    items: filtered.filter((c) => c.groupId === g.id),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="pt-6">
        <CategoryScenesSlider />
      </div>
      {/* Hero */}
      <div className="bg-[#0f1f4a] text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <BookOpen className="w-4 h-4 text-[#fbbf24]" />
            <span>Mesterségek enciklopédiája</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black mb-3">
            Mesterségek <span className="text-[#f97316]">leírása</span>
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Részletes leírások minden szakmáról. Tudja meg, mit csinálnak, mikor hívja őket, és mire számítson.
          </p>
          <div className="mt-6 max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Keresés szakmára…"
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#f97316]/50"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <HungaryMap compact selectedCounty={mapCounty} onCountyChange={(county) => {
          setMapCounty(county);
          const params = new URLSearchParams(window.location.search);
          if (county) params.set("county", county);
          else params.delete("county");
          const query = params.toString();
          window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
        }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {categoriesLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3" role="status">
              <div className="w-10 h-10 rounded-full border-4 border-[#0f1f4a] border-t-transparent animate-spin" />
              <p className="text-sm font-semibold text-[#0f1f4a]">Kategóriák betöltése…</p>
            </div>
          </div>
        ) : categoriesError ? (
          <div className="text-center py-24 text-red-700" role="alert">
            A kategóriák betöltése sikertelen: {categoriesError}
          </div>
        ) : pagesLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 rounded-full border-4 border-[#0f1f4a] border-t-transparent animate-spin" />
          </div>
        ) : pagesError ? (
          <div className="text-center py-24 text-red-700" role="alert">A kategórialeírások betöltése sikertelen. Kérjük, próbálja meg később.</div>
        ) : grouped.length === 0 ? (
          <div className="text-center py-24 text-gray-400">Nincs találat</div>
        ) : (
          <div className="space-y-10">
            {grouped.map((group) => (
              <section key={group.id}>
                <h2 className="text-lg font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
                   <CategoryGroupGlyph group={group.id} />
                  {group.label}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((cat) => (
                    <Link key={cat.id} href={categoryPath(cat.id)}>
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-5 flex gap-4 cursor-pointer group">
                         <div className="w-12 h-12 flex items-center justify-center shrink-0">
                           <CategoryGlyph icon={cat.emoji} size={28} className="text-2xl" />
                         </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-gray-900 text-sm group-hover:text-[#1e3a8a] transition-colors leading-tight">
                            {cat.label}
                          </div>
                          {cat.page?.shortDescription ? (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                              {cat.page.shortDescription}
                            </p>
                          ) : (
                            <p className="text-xs text-gray-400 mt-1 italic">Leírás hamarosan…</p>
                          )}
                          <div className="flex items-center gap-1 mt-2 text-[#f97316] text-xs font-semibold group-hover:gap-2 transition-all">
                            <span>Részletek</span>
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
      <div className="max-w-6xl mx-auto px-4 pt-9"><ContextualRoutes /></div>
    </div>
  );
}
