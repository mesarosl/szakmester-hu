import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearch, useLocation } from "wouter";
import { motion } from "framer-motion";
import { recipeCategories, recipes as localRecipes } from "@/lib/data";
import type { Recipe } from "@/lib/data";
import { getFlavorInfo, getRecipeImage } from "@/lib/flavorInfo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChefHat, Play, Search, Users, Star } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";
import { SEOHead } from "@/components/shared/SEOHead";
import { IceCreamVideoModal } from "@/components/shared/IceCreamVideoModal";

const PAGE_SIZE = 12;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Fagylalt Receptek – Házi Fagylalt Receptek",
  description: "Részletes házi fagylalt receptek: gelato, sorbet, parfé, granita, vegán, keto, diétás, gyerekeknek és cukorbeteg receptek lépésről-lépésre.",
  url: "https://fagyi.com/receptek",
  publisher: { "@type": "Organization", name: "fagyi.com", url: "https://fagyi.com" },
};

function RecipeCardSkeleton() {
  return (
    <div className="rounded-3xl bg-white shadow-md overflow-hidden animate-pulse">
      <div className="h-52 bg-muted" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-muted rounded w-1/3" />
        <div className="h-4 bg-muted rounded w-4/5" />
        <div className="h-3 bg-muted rounded w-2/3" />
        <div className="h-9 bg-muted rounded-xl mt-4" />
      </div>
    </div>
  );
}

function IceCreamConeIllustration({ scoopColor, scoopColor2 }: { scoopColor: string; scoopColor2?: string }) {
  const c2 = scoopColor2 || scoopColor;
  const id = scoopColor.replace("#", "");
  return (
    <svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <radialGradient id={`s1-${id}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="100%" stopColor={scoopColor} />
        </radialGradient>
        <radialGradient id={`s2-${id}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.9" />
          <stop offset="100%" stopColor={scoopColor} stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={`cone-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="50%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <filter id={`sh-${id}`}>
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.2" />
        </filter>
      </defs>
      <polygon points="60,148 28,74 92,74" fill={`url(#cone-${id})`} />
      <line x1="44" y1="74" x2="36" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="52" y1="74" x2="46" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="60" y1="74" x2="58" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="68" y1="74" x2="72" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="76" y1="74" x2="83" y2="148" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
      <line x1="32" y1="88" x2="88" y2="88" stroke="#78350f" strokeWidth="1.2" opacity="0.4" />
      <line x1="30" y1="102" x2="90" y2="102" stroke="#78350f" strokeWidth="1.2" opacity="0.4" />
      <line x1="32" y1="116" x2="88" y2="116" stroke="#78350f" strokeWidth="1.2" opacity="0.3" />
      <line x1="37" y1="130" x2="83" y2="130" stroke="#78350f" strokeWidth="1.2" opacity="0.3" />
      <ellipse cx="68" cy="62" rx="26" ry="24" fill={`url(#s2-${id})`} filter={`url(#sh-${id})`} />
      <ellipse cx="68" cy="55" rx="12" ry="8" fill={c2} opacity="0.4" />
      <ellipse cx="52" cy="66" rx="28" ry="26" fill={`url(#s1-${id})`} filter={`url(#sh-${id})`} />
      <ellipse cx="52" cy="58" rx="13" ry="9" fill={c2} opacity="0.5" />
      <ellipse cx="60" cy="74" rx="32" ry="6" fill="#f59e0b" opacity="0.6" />
    </svg>
  );
}

export default function Recipes() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const initialCat = params.get("kategoria") || "Összes";
  const initialQ = params.get("q") || "";

  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [page, setPage] = useState(1);
  const [videoRecipe, setVideoRecipe] = useState<Recipe | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [suggestions, setSuggestions] = useState<Array<{ title: string; slug: string }>>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const computeSuggestions = useCallback((q: string) => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const lower = q.trim().toLowerCase();
    const matches = localRecipes
      .filter((r) => r.title.toLowerCase().includes(lower))
      .slice(0, 6)
      .map((r) => ({ title: r.title, slug: r.slug }));
    setSuggestions(matches);
    setShowSuggestions(matches.length > 0);
    setActiveSuggestion(-1);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
    computeSuggestions(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setDebouncedQuery(value), 350);
  };

  const handleSuggestionSelect = (suggestion: { title: string; slug: string }) => {
    setSearchQuery(suggestion.title);
    setDebouncedQuery(suggestion.title);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    setPage(1);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestion((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestion((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && activeSuggestion >= 0) {
      e.preventDefault();
      handleSuggestionSelect(suggestions[activeSuggestion]!);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestion(-1);
    }
  };

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setPage(1);
  };

  useEffect(() => {
    const qs = new URLSearchParams();
    if (activeCategory && activeCategory !== "Összes") qs.set("kategoria", activeCategory);
    if (debouncedQuery.trim()) qs.set("q", debouncedQuery.trim());
    const newSearch = qs.toString();
    navigate("/receptek" + (newSearch ? "?" + newSearch : ""), { replace: true });
  }, [activeCategory, debouncedQuery]);

  const isSearching = searchQuery !== debouncedQuery;

  const recipes = localRecipes.filter((r) => {
    const catOk = activeCategory === "Összes" || r.category === activeCategory;
    const q = debouncedQuery.trim().toLowerCase();
    const qOk = !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || (r.keywords ?? []).some((k) => k.toLowerCase().includes(q));
    return catOk && qOk;
  });

  const isFiltered = activeCategory !== "Összes" || debouncedQuery.trim() !== "";

  const totalPages = Math.ceil(recipes.length / PAGE_SIZE);
  const paginated = recipes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalRecipeCount = recipes.length;

  const handleClearFilters = () => {
    setActiveCategory("Összes");
    setSearchQuery("");
    setDebouncedQuery("");
    setPage(1);
  };

  return (
    <>
      <SEOHead
        title="Házi Fagylalt Receptek – Gelato, Sorbet, Keto, Diétás | fagyi.com"
        description="Részletes házi fagylalt receptek: klasszikus vaníliás, gelato, sorbet, parfé, granita, vegán, keto, diétás, cukorbeteg és gyerekeknek receptek. Lépésről-lépésre fotókkal."
        keywords="fagylalt recept, házi fagylalt, gelato recept, sorbet recept, keto fagylalt, diétás fagylalt, cukorbeteg fagylalt, gyerek fagylalt, tölcséres fagyi, sundae recept, alkoholos fagylalt, prémium fagyi"
        canonical="/receptek"
        jsonLd={organizationJsonLd}
      />

      {videoRecipe && (
        <IceCreamVideoModal
          open={!!videoRecipe}
          onClose={() => setVideoRecipe(null)}
          title={videoRecipe.title}
          flavor={getFlavorInfo(videoRecipe)}
          imageUrl={getRecipeImage(videoRecipe)}
        />
      )}

      <div className="min-h-screen bg-muted/10 pt-24 pb-24">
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
              {isFiltered ? (
                isSearching ? (
                  <span className="text-muted-foreground italic">Keresés…</span>
                ) : (
                  <><span className="text-primary italic">{totalRecipeCount}</span> recept találat</>
                )
              ) : (
                <><span className="text-primary italic">{localRecipes.length}</span> Fagylalt Recept</>
              )}
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
            >
              Klasszikus vaníliástól az egzotikus perzsa sáfrányos gelatóig — minden ízlésnek és tudásszintnek.
            </motion.p>

            <div className="relative max-w-md mx-auto" ref={searchContainerRef}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none z-10" />
              <input
                type="text"
                placeholder="Keress receptet..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => searchQuery.trim().length >= 2 && suggestions.length > 0 && setShowSuggestions(true)}
                className="w-full pl-10 pr-4 py-3 rounded-full border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                data-testid="input-recipe-search"
                aria-label="Fagylalt recept keresés"
                aria-autocomplete="list"
                aria-expanded={showSuggestions}
                autoComplete="off"
              />
              {showSuggestions && suggestions.length > 0 && (
                <ul
                  className="absolute left-0 right-0 top-full mt-2 bg-white border border-border rounded-2xl shadow-xl overflow-hidden z-50"
                  role="listbox"
                  aria-label="Recept javaslatok"
                >
                  {suggestions.map((s, i) => (
                    <li
                      key={s.slug}
                      role="option"
                      aria-selected={i === activeSuggestion}
                      onMouseDown={(e) => { e.preventDefault(); handleSuggestionSelect(s); }}
                      onMouseEnter={() => setActiveSuggestion(i)}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors text-sm ${
                        i === activeSuggestion
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-foreground hover:bg-muted/50"
                      }`}
                      data-testid={`suggestion-${i}`}
                    >
                      <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      {s.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="mb-10">
            <AdZone type="leaderboard" />
          </div>

          <div className="flex flex-wrap gap-2 mb-10 justify-center" role="group" aria-label="Recept kategóriák">
            {recipeCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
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

          <p className="text-muted-foreground text-sm mb-8 text-center" data-testid="result-count">
            {isSearching ? (
              <span className="animate-pulse">Keresés…</span>
            ) : isFiltered ? (
              totalRecipeCount === 0 ? (
                <span className="text-destructive font-medium">Nincs találat a szűrőkre</span>
              ) : (
                <><span className="font-semibold text-foreground">{totalRecipeCount}</span> recept találat</>
              )
            ) : (
              <><span className="font-semibold text-foreground">{localRecipes.length}</span> recept összesen</>
            )}
          </p>

          {isSearching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-busy="true" aria-label="Receptek betöltése">
              {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <RecipeCardSkeleton key={i} />
              ))}
            </div>
          ) : totalRecipeCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center" data-testid="no-results">
              <div className="w-32 h-32 mb-6 opacity-60">
                <IceCreamConeIllustration scoopColor="#e2e8f0" scoopColor2="#cbd5e1" />
              </div>
              <h3 className="text-xl font-serif font-bold text-foreground mb-2">Nincs ilyen fagylalt recept</h3>
              <p className="text-muted-foreground mb-6 max-w-xs">
                {debouncedQuery.trim()
                  ? `„${debouncedQuery.trim()}" – nem találtunk egyező receptet. Próbálj más kulcsszót!`
                  : "Ebben a kategóriában nincs recept. Válassz másik kategóriát!"}
              </p>
              <Button
                onClick={handleClearFilters}
                className="rounded-full px-6"
                data-testid="btn-clear-filters"
              >
                Szűrők törlése
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginated.map((recipe, i) => {
                const flavor = getFlavorInfo(recipe);
                return (
                  <motion.div
                    key={recipe.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card className="overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-500 rounded-3xl bg-white group flex flex-col h-full">
                      <Link href={`/receptek/${recipe.slug}`} data-testid={`card-recipe-${recipe.id}`} className="block h-52 relative overflow-hidden">
                        <img
                          src={getRecipeImage(recipe)}
                          alt={recipe.title}
                          loading="lazy"
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                          width={400}
                          height={208}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                        <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10">
                          <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
                            {recipe.difficulty}
                          </span>
                          <div className="flex gap-1.5">
                            <span className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-muted-foreground shadow-sm flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {recipe.time}
                            </span>
                            {recipe.hasVideo && (
                              <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setVideoRecipe(recipe); }}
                                className="bg-primary/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1 hover:bg-primary transition-colors cursor-pointer"
                                aria-label={`${recipe.title} videó lejátszása`}
                                data-testid={`btn-video-${recipe.id}`}
                              >
                                <Play className="w-3 h-3 fill-white" /> Videó
                              </button>
                            )}
                          </div>
                        </div>
                        <span className="absolute bottom-3 left-3 text-2xl drop-shadow-lg select-none" aria-hidden="true">
                          {flavor.ingredientEmoji}
                        </span>
                      </Link>

                      <Link href={`/receptek/${recipe.slug}`} data-testid={`card-recipe-link-${recipe.id}`} className="flex-1 flex flex-col">
                        <CardContent className="p-4 flex-1 flex flex-col">
                          <div className="flex items-center text-accent font-medium text-xs tracking-wider uppercase mb-2">
                            <ChefHat className="w-3 h-3 mr-1" /> {recipe.category}
                          </div>
                          <h2 className="text-base font-bold font-serif mb-1 text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                            {recipe.title}
                          </h2>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                            {recipe.description}
                          </p>
                          <div className="mt-auto flex items-center gap-3 pt-2">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Users className="w-3 h-3" /> {recipe.servings} adag
                            </span>
                            <span className="flex items-center gap-1 text-xs text-amber-500">
                              <Star className="w-3 h-3 fill-amber-400" />
                              <Star className="w-3 h-3 fill-amber-400" />
                              <Star className="w-3 h-3 fill-amber-400" />
                              <Star className="w-3 h-3 fill-amber-400" />
                              <Star className="w-3 h-3 fill-amber-400/40" />
                            </span>
                          </div>
                          <Button
                            className="w-full mt-3 rounded-xl bg-foreground text-background hover:bg-primary font-bold transition-colors py-2 text-sm"
                            data-testid={`btn-recipe-detail-${recipe.id}`}
                            aria-label={`${recipe.title} recept megtekintése`}
                          >
                            Recept megtekintése
                          </Button>
                        </CardContent>
                      </Link>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="btn-prev-page"
              >
                Előző
              </Button>
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
                const pageNum = page <= 5 ? i + 1 : page - 4 + i;
                if (pageNum < 1 || pageNum > totalPages) return null;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${
                      pageNum === page ? "bg-primary text-white" : "bg-white border border-border hover:border-primary"
                    }`}
                    data-testid={`btn-page-${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 10 && <span className="text-muted-foreground text-sm">… {totalPages}</span>}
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

          <div className="mt-16">
            <AdZone type="leaderboard" />
          </div>
        </div>
      </div>
    </>
  );
}
