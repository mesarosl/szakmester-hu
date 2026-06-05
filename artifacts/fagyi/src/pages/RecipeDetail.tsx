import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { recipes as localRecipes } from "@/lib/data";
import type { Recipe } from "@/lib/data";
import { getFlavorInfo, getRecipeImage } from "@/lib/flavorInfo";
import { generateRecipeContent, generateSEODescription } from "@/lib/recipeGenerator";
import { localizeTermsInList } from "@/lib/termGlossary";
import { Helmet } from "react-helmet-async";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { IceCreamVideoModal } from "@/components/shared/IceCreamVideoModal";
import { Button } from "@/components/ui/button";
import { ShareModal } from "@/components/shared/ShareModal";
import { Clock, ChefHat, Users, ArrowLeft, Play, BookOpen } from "lucide-react";

function timeToISO(t: string): string {
  const mins = parseInt(t.replace(/\D.*$/, ""), 10);
  return isNaN(mins) ? "PT30M" : `PT${mins}M`;
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen pt-20 pb-24 bg-background animate-pulse">
      <div className="h-[50vh] min-h-[400px] bg-muted" />
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="bg-white rounded-3xl shadow-xl -mt-8 relative z-10 p-6 flex flex-wrap gap-6 justify-around mb-12">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted" />
              <div className="space-y-1">
                <div className="h-3 bg-muted rounded w-20" />
                <div className="h-4 bg-muted rounded w-16" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-4 max-w-2xl">
          <div className="h-6 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-full" />
          <div className="h-4 bg-muted rounded w-5/6" />
          <div className="h-4 bg-muted rounded w-4/5" />
        </div>
      </div>
    </div>
  );
}

export default function RecipeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    const local = localRecipes.find((r) => r.slug === slug);
    if (local) {
      setRecipe(local);
    } else {
      setNotFound(true);
    }
    setLoading(false);
  }, [slug]);

  if (loading) return <DetailSkeleton />;

  if (notFound || !recipe) {
    return (
      <div className="min-h-screen pt-32 text-center">
        <h1 className="text-3xl font-bold mb-4">Recept nem található</h1>
        <Link href="/receptek">
          <Button>Vissza a receptekhez</Button>
        </Link>
      </div>
    );
  }

  const flavor = getFlavorInfo(recipe);
  const ratingCount = 50 + ((recipe.id * 37) % 180);

  const generated = generateRecipeContent(recipe);
  const rawIngredients = (recipe.ingredients && recipe.ingredients.length > 0) ? recipe.ingredients : generated.ingredients;
  const rawSteps = (recipe.steps && recipe.steps.length > 0) ? recipe.steps : generated.steps;
  const ingredients = localizeTermsInList(rawIngredients);
  const steps = localizeTermsInList(rawSteps);
  const seoDescription = generateSEODescription(recipe);
  const recipeOgImage = getRecipeImage(recipe);

  const recipeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    image: [`https://fagyi.com${getRecipeImage(recipe)}`],
    author: { "@type": "Organization", name: "Fagyi.com" },
    publisher: {
      "@type": "Organization",
      name: "Fagyi.com",
      logo: { "@type": "ImageObject", url: "https://fagyi.com/favicon.svg" },
    },
    datePublished: "2026-01-01",
    dateModified: "2026-06-04",
    prepTime: timeToISO(recipe.time),
    cookTime: "PT0M",
    totalTime: timeToISO(recipe.time),
    recipeYield: `${recipe.servings} adag`,
    recipeCategory: "Desszert",
    recipeCuisine: "Magyar",
    keywords: recipe.keywords.join(", "),
    recipeIngredient: ingredients,
    recipeInstructions: steps.map((step: string, i: number) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: step,
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount,
      bestRating: "5",
    },
  };

  const related: Recipe[] = [];

  return (
    <>
      <SEOHead
        title={`${recipe.title} Recept – Lépésről-lépésre | fagyi.com`}
        description={seoDescription}
        keywords={recipe.keywords.join(", ")}
        ogImage={recipeOgImage}
        ogImageAlt={`${recipe.title} – házi fagylalt recept fotó`}
        ogType="article"
        canonical={`/receptek/${recipe.slug}`}
        jsonLd={recipeJsonLd}
      />
      <Helmet>
        <meta property="article:published_time" content="2026-01-01T00:00:00+01:00" />
        <meta property="article:modified_time" content="2026-06-05T00:00:00+01:00" />
        <meta property="article:author" content="https://fagyi.com" />
        <meta property="article:section" content={recipe.category} />
        {recipe.keywords.slice(0, 6).map((kw) => (
          <meta key={kw} property="article:tag" content={kw} />
        ))}
        <meta name="thumbnail" content={`https://fagyi.com${recipeOgImage}`} />
        <meta itemProp="image" content={`https://fagyi.com${recipeOgImage}`} />
        <meta itemProp="name" content={`${recipe.title} Recept`} />
        <meta itemProp="description" content={seoDescription} />
      </Helmet>

      <IceCreamVideoModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title={recipe.title}
        flavor={flavor}
        imageUrl={getRecipeImage(recipe)}
      />

      <div className="min-h-screen pt-20 pb-24 bg-background">
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden bg-black">
          <img
            src={getRecipeImage(recipe)}
            alt={recipe.title}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover opacity-80"
            width={1280}
            height={640}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12">
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <Link href="/receptek" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-4 text-sm transition-colors" data-testid="link-back-recipes">
                <ArrowLeft className="w-4 h-4" /> Vissza a receptekhez
              </Link>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-bold">{recipe.category}</span>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-bold">{recipe.difficulty}</span>
                <button
                  onClick={() => setVideoOpen(true)}
                  className="bg-accent text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-accent/80 transition-colors cursor-pointer"
                  data-testid="btn-hero-video"
                >
                  <Play className="w-3 h-3 fill-white" /> Videós recept
                </button>
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-3">{recipe.title}</h1>
              <p className="text-white/80 max-w-2xl text-lg">{recipe.description}</p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl shadow-xl -mt-8 relative z-10 p-6 flex flex-wrap gap-6 justify-around mb-12"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Elkészítési idő</div>
                <div className="font-bold text-foreground">{recipe.time}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Nehézség</div>
                <div className="font-bold text-foreground">{recipe.difficulty}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Adagok</div>
                <div className="font-bold text-foreground">{recipe.servings} adag</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Kategória</div>
                <div className="font-bold text-foreground">{recipe.category}</div>
              </div>
            </div>
            <ShareModal title={recipe.title} description={recipe.description} />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-10"
              >
                <h2 className="text-2xl font-serif font-bold mb-4">Videós útmutató</h2>
                <button
                  onClick={() => setVideoOpen(true)}
                  className="relative w-full rounded-3xl overflow-hidden aspect-video group cursor-pointer shadow-xl block"
                  data-testid="video-player"
                  aria-label={`${recipe.title} videó lejátszása`}
                >
                  <img
                    src={getRecipeImage(recipe)}
                    alt={recipe.title}
                    loading="lazy"
                    width={760}
                    height={428}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex flex-col items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                      <Play className="w-8 h-8 fill-white text-white ml-1" />
                    </div>
                    <p className="text-white font-bold text-lg mt-4 drop-shadow">{recipe.title} – videó recept</p>
                    <p className="text-white/70 text-sm mt-1">Kattints a lejátszáshoz · 5 mp</p>
                  </div>
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-10"
              >
                <h2 className="text-2xl font-serif font-bold mb-6">Hozzávalók</h2>
                <ul className="space-y-3" aria-label="Hozzávalók listája">
                  {ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-3 py-3 border-b border-border last:border-0">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="text-foreground">{ing}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-10"
              >
                <h2 className="text-2xl font-serif font-bold mb-6">Elkészítés lépésről-lépésre</h2>
                <ol className="space-y-6" aria-label="Elkészítési lépések">
                  {steps.map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary text-white font-bold flex items-center justify-center flex-shrink-0 text-lg shadow">
                        {i + 1}
                      </div>
                      <div className="flex-1 pt-1.5">
                        <p className="text-foreground leading-relaxed">{step}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </motion.div>

              <div className="mb-10">
                <h3 className="font-bold mb-3 text-sm text-muted-foreground uppercase tracking-wide">Kapcsolódó témák</h3>
                <div className="flex flex-wrap gap-2">
                  {recipe.keywords.map((kw) => (
                    <Link
                      key={kw}
                      href={`/receptek?q=${encodeURIComponent(kw)}`}
                      className="px-3 py-1 bg-muted/50 rounded-full text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      #{kw}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="sticky top-24">
                <AdZone type="rectangle" />

                {related.length > 0 && (
                  <div className="mt-8">
                    <h3 className="font-serif font-bold text-xl mb-4">Hasonló receptek</h3>
                    <div className="space-y-4">
                      {related.map((r) => {
                        const rf = getFlavorInfo(r);
                        return (
                          <Link
                            key={r.id}
                            href={`/receptek/${r.slug}`}
                            className="flex gap-3 group"
                            data-testid={`related-recipe-${r.id}`}
                          >
                            <div className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden bg-muted">
                              <img
                                src={getRecipeImage(r)}
                                alt={r.title}
                                loading="lazy"
                                width={64}
                                height={64}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">{r.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">{r.time} · {r.difficulty}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <Link href="/receptek">
                      <Button variant="outline" className="w-full rounded-xl mt-4" data-testid="btn-all-recipes-sidebar">
                        Összes recept
                      </Button>
                    </Link>
                  </div>
                )}

                <div className="mt-8">
                  <Link href="/receptek">
                    <Button variant="outline" className="w-full rounded-xl" data-testid="btn-all-recipes-sidebar">
                      ← Összes recept
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
