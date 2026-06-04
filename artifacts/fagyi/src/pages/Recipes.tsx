import { useState, useMemo } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { recipes, recipeCategories } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChefHat, Play, Search } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";
import { SEOHead } from "@/components/shared/SEOHead";

const PAGE_SIZE = 12;

const totalRecipeCount = recipes.length;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: `Fagylalt Receptek – ${totalRecipeCount} Házi Fagylalt Recept`,
  description: `${totalRecipeCount} részletes házi fagylalt recept: gelato, sorbet, parfé, granita, vegán, keto, diétás, gyerekeknek és cukorbeteg receptek lépésről-lépésre.`,
  url: "https://fagyi.com/receptek",
  publisher: { "@type": "Organization", name: "fagyi.com", url: "https://fagyi.com" },
};

export default function Recipes() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialCat = params.get("kategoria") || "Összes";

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = recipes;
    if (activeCategory !== "Összes") {
      list = list.filter((r) => r.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.keywords.some((k) => k.includes(q))
      );
    }
    return list;
  }, [activeCategory, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <SEOHead
        title={`${totalRecipeCount} Házi Fagylalt Recept – Gelato, Sorbet, Keto, Diétás | fagyi.com`}
        description={`${totalRecipeCount} részletes házi fagylalt recept: klasszikus vaníliás, gelato, sorbet, parfé, granita, vegán, keto, diétás, cukorbeteg és gyerekeknek receptek. Lépésről-lépésre fotókkal.`}
        keywords="fagylalt recept, házi fagylalt, gelato recept, sorbet recept, keto fagylalt, diétás fagylalt, cukorbeteg fagylalt, gyerek fagylalt, tölcséres fagyi, sundae recept, alkoholos fagylalt, prémium fagyi"
        canonical="/receptek"
        jsonLd={organizationJsonLd}
      />

      <div className="min-h-screen bg-muted/10 pt-24 pb-24">
        {/* Header */}
        <div className="bg-white border-b border-border py-16 mb-12">
          <div className="container mx-auto px-4 text-center">
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-primary font-bold tracking-widest uppercase text-sm mb-3"
            >
              Magyarország legnagyobb fagylalt recepttára
            </motion.p>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
            >
              <span className="text-primary italic">{totalRecipeCount}</span> Fagylalt Recept
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
            >
              Klasszikus vaníliástól az egzotikus perzsa sáfrányos gelatóig — minden ízlésnek és tudásszintnek.
            </motion.p>

            {/* Search */}
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Keress receptet..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-3 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                data-testid="input-recipe-search"
                aria-label="Fagylalt recept keresés"
              />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Ad Zone Top */}
          <div className="mb-10">
            <AdZone type="leaderboard" />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center" role="group" aria-label="Recept kategóriák">
            {recipeCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? "bg-primary text-white shadow-md"
                    : "bg-white border border-border text-foreground hover:border-primary hover:text-primary"
                }`}
                data-testid={`filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <p className="text-muted-foreground text-sm mb-8 text-center">
            {filtered.length} recept találat
          </p>

          {/* Recipes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginated.map((recipe, i) => (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link href={`/receptek/${recipe.slug}`} data-testid={`card-recipe-${recipe.id}`}>
                  <Card className="overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-500 rounded-3xl bg-white group flex flex-col h-full cursor-pointer">
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={recipe.image}
                        alt={`${recipe.title} – házi fagylalt recept`}
                        title={recipe.title}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                        loading="lazy"
                        width={400}
                        height={300}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                        <span className="bg-white/95 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
                          {recipe.difficulty}
                        </span>
                        {recipe.hasVideo && (
                          <span className="bg-primary/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1">
                            <Play className="w-3 h-3 fill-white" /> Videó
                          </span>
                        )}
                      </div>
                      <span className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {recipe.time}
                      </span>
                    </div>

                    <CardContent className="p-4 flex-1 flex flex-col">
                      <div className="flex items-center text-accent font-medium text-xs tracking-wider uppercase mb-2">
                        <ChefHat className="w-3 h-3 mr-1" /> {recipe.category}
                      </div>
                      <h2 className="text-base font-bold font-serif mb-3 text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                        {recipe.title}
                      </h2>
                      <div className="mt-auto pt-3">
                        <Button
                          className="w-full rounded-xl bg-foreground text-background hover:bg-primary font-bold transition-colors py-2 text-sm"
                          data-testid={`btn-recipe-detail-${recipe.id}`}
                          aria-label={`${recipe.title} recept megtekintése`}
                        >
                          Recept megtekintése
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="btn-prev-page"
              >
                Előző
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${
                    p === page ? "bg-primary text-white" : "bg-white border border-border hover:border-primary"
                  }`}
                  data-testid={`btn-page-${p}`}
                >
                  {p}
                </button>
              ))}
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-testid="btn-next-page"
              >
                Következő
              </Button>
            </div>
          )}

          {/* Ad Zone Bottom */}
          <div className="mt-16">
            <AdZone type="leaderboard" />
          </div>
        </div>
      </div>
    </>
  );
}
