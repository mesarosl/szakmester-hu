import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Search, ChevronRight, BookOpen } from "lucide-react";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CATEGORY_GROUPS } from "@/lib/categories";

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
  useSeo({
    title: "Berufsbeschreibungen – Ausführliche Vorstellung der Berufe | fachmeister.eu",
    description:
      "Ausführliche Beschreibungen zu allen Berufen: Elektriker, Maurer, Maler, Klempner und über 70 weitere Gewerke. Erfahren Sie, was sie tun, wann Sie sie rufen sollten und was Sie erwartet.",
    keywords: "Berufsbeschreibungen, Gewerke, Elektriker, Maurer, Maler, Gasinstallateur, Tischler, Schlosser",
  });

  const [pages, setPages] = useState<CategoryPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`/api/szakmester/category-pages`)
      .then((r) => r.json())
      .then((data: CategoryPage[]) => setPages(Array.isArray(data) ? data : []))
      .catch(() => setPages([]))
      .finally(() => setLoading(false));
  }, []);

  // Build a flat list of all categories from CATEGORY_GROUPS, merge with DB pages
  const allCats = CATEGORY_GROUPS.flatMap((g) =>
    g.items.map((item) => ({
      id: item.id,
      label: item.label,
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

  // Group filtered by groupLabel
  const grouped = CATEGORY_GROUPS.map((g) => ({
    ...g,
    items: filtered.filter((c) => c.groupLabel === g.label),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-[#0f1f4a] text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
            <BookOpen className="w-4 h-4 text-[#fbbf24]" />
            <span>Enzyklopädie der Berufe</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black mb-3">
            <span className="text-[#f97316]">Berufsbeschreibungen</span>
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Ausführliche Beschreibungen zu allen Berufen. Erfahren Sie, was sie tun, wann Sie sie rufen sollten und was Sie erwartet.
          </p>
          <div className="mt-6 max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nach einem Beruf suchen…"
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-white/20 bg-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#f97316]/50"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 rounded-full border-4 border-[#0f1f4a] border-t-transparent animate-spin" />
          </div>
        ) : grouped.length === 0 ? (
          <div className="text-center py-24 text-gray-400">Keine Ergebnisse</div>
        ) : (
          <div className="space-y-10">
            {grouped.map((group) => (
              <section key={group.id}>
                <h2 className="text-lg font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
                  <span className="text-2xl">{group.emoji}</span>
                  {group.label}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((cat) => (
                    <Link key={cat.id} href={`/berufe/${cat.id}`}>
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-5 flex gap-4 cursor-pointer group">
                        <div className="w-12 h-12 rounded-xl bg-[#eff6ff] flex items-center justify-center shrink-0">
                          <CategoryIcon label={cat.label} size={22} stroke="#1e3a8a" strokeWidth={1.5} />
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
                            <p className="text-xs text-gray-400 mt-1 italic">Beschreibung folgt demnächst…</p>
                          )}
                          <div className="flex items-center gap-1 mt-2 text-[#f97316] text-xs font-semibold group-hover:gap-2 transition-all">
                            <span>Details</span>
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
    </div>
  );
}
