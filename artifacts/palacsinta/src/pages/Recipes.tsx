import { useState, useMemo, useId } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import { SEOHead } from "@/components/shared/SEOHead";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { RECEPTEK, RecipeCategory } from "@/lib/data";
import { Input } from "@/components/ui/input";

const categories: ("Összes" | RecipeCategory)[] = [
  "Összes",
  "Klasszikus Palacsinta",
  "Sós Palacsinta",
  "Gourmet Palacsinta",
  "Édes Palacsinta",
  "Proteines Palacsinta"
];

export default function Recipes() {
  const [activeCategory, setActiveCategory] = useState<"Összes" | RecipeCategory>("Összes");
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const suggestionsId = useId();
  const [, navigate] = useLocation();
  const searchTerm = searchQuery.trim();

  const suggestions = useMemo(() => {
    if (!searchTerm) return [];
    return RECEPTEK.filter((recipe) =>
      (activeCategory === "Összes" || recipe.category === activeCategory) &&
      recipe.title.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);
  }, [activeCategory, searchTerm]);
  const showSuggestions = suggestionsOpen && suggestions.length > 0;

  const closeSuggestions = () => {
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  };

  const openRecipe = (slug: string) => {
    closeSuggestions();
    navigate(`/receptek/${slug}`);
  };

  const filteredRecipes = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    return RECEPTEK.filter((recipe) => {
      const matchesCategory = activeCategory === "Összes" || recipe.category === activeCategory;
      const matchesSearch = 
        recipe.title.toLowerCase().includes(searchLower) || 
        recipe.description.toLowerCase().includes(searchLower) ||
        recipe.category.toLowerCase().includes(searchLower) ||
        recipe.keywords.some(k => k.toLowerCase().includes(searchLower)) ||
        recipe.ingredients.some(i => i.toLowerCase().includes(searchLower));
      
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  return (
    <div className="pt-24 pb-12 container mx-auto px-4 min-h-screen">
      <SEOHead 
        title="Receptek" 
        description="Válogatott palacsinta receptek minden alkalomra. Édes, sós, diétás és különleges változatok." 
      />

      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
          Palacsinta Receptek
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          A klasszikus nagymama-félétől a modern, proteines változatokig. Találja meg a tökéletes receptet!
        </p>

        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="search"
              placeholder="Keresés recept, hozzávaló vagy kulcsszó alapján..."
              className="pl-10 h-12 rounded-full border-primary/20 focus-visible:ring-primary shadow-sm"
              value={searchQuery}
              role="combobox"
              aria-label="Receptek keresése"
              aria-autocomplete="list"
              aria-expanded={showSuggestions}
              aria-controls={showSuggestions ? suggestionsId : undefined}
              aria-activedescendant={showSuggestions && activeSuggestion >= 0
                ? `${suggestionsId}-${activeSuggestion}` : undefined}
              autoComplete="off"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveSuggestion(-1);
                setSuggestionsOpen(true);
              }}
              onFocus={() => setSuggestionsOpen(true)}
              onBlur={closeSuggestions}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") {
                  e.preventDefault();
                  closeSuggestions();
                } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && suggestions.length > 0) {
                  e.preventDefault();
                  setSuggestionsOpen(true);
                  setActiveSuggestion((current) => {
                    if (!showSuggestions || current < 0) {
                      return e.key === "ArrowDown" ? 0 : suggestions.length - 1;
                    }
                    return (current + (e.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length;
                  });
                } else if (e.key === "Enter" && showSuggestions && activeSuggestion >= 0) {
                  e.preventDefault();
                  openRecipe(suggestions[activeSuggestion].slug);
                }
              }}
            />
            {showSuggestions && (
              <ul
                id={suggestionsId}
                role="listbox"
                aria-label="Receptjavaslatok"
                className="absolute top-full left-0 right-0 z-20 mt-2 overflow-hidden rounded-xl border border-border bg-background text-left shadow-lg"
              >
                {suggestions.map((recipe, index) => (
                  <li key={recipe.id} role="presentation">
                    <button
                      type="button"
                      id={`${suggestionsId}-${index}`}
                      role="option"
                      aria-selected={activeSuggestion === index}
                      tabIndex={-1}
                      className={`w-full px-4 py-3 text-left text-sm text-foreground hover:bg-muted ${
                        activeSuggestion === index ? "bg-muted" : ""
                      }`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => openRecipe(recipe.slug)}
                    >
                      {recipe.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-sm text-muted-foreground">
            {searchTerm ? `${filteredRecipes.length} találat` : ""}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                closeSuggestions();
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat 
                  ? "bg-primary text-white shadow-md" 
                  : "bg-white text-foreground hover:bg-muted border border-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredRecipes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-3xl">
          <h3 className="text-xl font-bold text-foreground mb-2 break-words">
            {searchTerm ? `Nincs találat erre: „${searchTerm}”` : "Nincs találat"}
          </h3>
          <p className="text-muted-foreground">Próbáljon meg más kifejezésre keresni vagy válasszon másik kategóriát.</p>
        </div>
      )}
    </div>
  );
}
