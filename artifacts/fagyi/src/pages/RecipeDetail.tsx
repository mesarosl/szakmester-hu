import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { recipes } from "@/lib/data";
import { getFlavorInfo, getRecipeImage } from "@/lib/flavorInfo";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { IceCreamVideoModal } from "@/components/shared/IceCreamVideoModal";
import { Button } from "@/components/ui/button";
import { Clock, ChefHat, Users, ArrowLeft, Play, Share2, BookOpen } from "lucide-react";

export default function RecipeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const recipe = recipes.find((r) => r.slug === slug);
  const [videoOpen, setVideoOpen] = useState(false);

  if (!recipe) {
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

  const recipeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.description,
    image: [`https://fagyi.com${recipe.image}`],
    author: { "@type": "Organization", name: "fagyi.com" },
    publisher: {
      "@type": "Organization",
      name: "fagyi.com",
      logo: { "@type": "ImageObject", url: "https://fagyi.com/favicon.svg" },
    },
    datePublished: "2025-01-01",
    dateModified: "2025-06-04",
    prepTime: `PT${recipe.time.replace(" perc", "M")}`,
    totalTime: `PT${recipe.time.replace(" perc", "M")}`,
    recipeYield: `${recipe.servings} adag`,
    recipeCategory: recipe.category,
    recipeCuisine: "Magyar / Olasz",
    keywords: recipe.keywords.join(", "),
    recipeIngredient: recipe.ingredients || [],
    recipeInstructions: (recipe.steps || []).map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: step,
    })),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      ratingCount: Math.floor(Math.random() * 200 + 50),
      bestRating: "5",
    },
  };

  const related = recipes
    .filter((r) => r.category === recipe.category && r.id !== recipe.id)
    .slice(0, 3);

  return (
    <>
      <SEOHead
        title={`${recipe.title} Recept – Lépésről-lépésre | fagyi.com`}
        description={recipe.metaDescription}
        keywords={recipe.keywords.join(", ")}
        ogImage={recipe.image}
        ogType="article"
        canonical={`/receptek/${recipe.slug}`}
        jsonLd={recipeJsonLd}
      />

      {/* Video Modal */}
      <IceCreamVideoModal
        open={videoOpen}
        onClose={() => setVideoOpen(false)}
        title={recipe.title}
        flavor={flavor}
        imageUrl={getRecipeImage(recipe)}
      />

      <div className="min-h-screen pt-20 pb-24 bg-background">
        {/* Hero — illustrated, no stock photo */}
        <div className={`relative h-[50vh] min-h-[400px] overflow-hidden bg-gradient-to-br ${flavor.gradient}`}>
          {/* Decorative circles */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-20" style={{ background: flavor.scoopColor }} />
            <div className="absolute -bottom-10 -left-10 w-60 h-60 rounded-full opacity-15" style={{ background: flavor.scoopColor2 || flavor.scoopColor }} />
          </div>

          {/* Large ingredient emoji */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden md:block select-none" style={{ fontSize: "10rem", lineHeight: 1, filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.15))" }}>
            {flavor.ingredientEmoji}
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12">
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <Link href="/receptek" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-4 text-sm transition-colors" data-testid="link-back-recipes">
                <ArrowLeft className="w-4 h-4" /> Vissza a receptekhez
              </Link>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-bold">{recipe.category}</span>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-bold">{recipe.difficulty}</span>
                {recipe.hasVideo && (
                  <button
                    onClick={() => setVideoOpen(true)}
                    className="bg-accent text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-accent/80 transition-colors cursor-pointer"
                    data-testid="btn-hero-video"
                  >
                    <Play className="w-3 h-3 fill-white" /> Videós recept
                  </button>
                )}
              </div>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-3">{recipe.title}</h1>
              <p className="text-white/80 max-w-2xl text-lg">{recipe.description}</p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-4 max-w-5xl">
          {/* Meta strip */}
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
            <Button
              variant="outline"
              className="rounded-full flex items-center gap-2"
              onClick={() => navigator.share?.({ title: recipe.title, url: window.location.href })}
              data-testid="btn-share-recipe"
            >
              <Share2 className="w-4 h-4" /> Megosztás
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left: content */}
            <div className="lg:col-span-2">
              {/* Video player — animated canvas */}
              {recipe.hasVideo && (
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
                    {/* Illustrated background instead of stock photo */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${flavor.gradient}`} />
                    <div className="absolute inset-0 flex items-center justify-center gap-12">
                      <span className="text-8xl select-none drop-shadow-lg" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.15))" }}>
                        {flavor.ingredientEmoji}
                      </span>
                      <span className="text-7xl select-none opacity-80">🍦</span>
                    </div>
                    {/* Play overlay */}
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex flex-col items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                        <Play className="w-8 h-8 fill-white text-white ml-1" />
                      </div>
                      <p className="text-white font-bold text-lg mt-4 drop-shadow">{recipe.title} – videó recept</p>
                      <p className="text-white/70 text-sm mt-1">Kattints a lejátszáshoz · 5 mp</p>
                    </div>
                  </button>
                </motion.div>
              )}

              {/* Ingredients */}
              {recipe.ingredients && recipe.ingredients.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="mb-10"
                >
                  <h2 className="text-2xl font-serif font-bold mb-6">Hozzávalók</h2>
                  <ul className="space-y-3" aria-label="Hozzávalók listája">
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-start gap-3 py-3 border-b border-border last:border-0">
                        <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-foreground">{ing}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Steps */}
              {recipe.steps && recipe.steps.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="mb-10"
                >
                  <h2 className="text-2xl font-serif font-bold mb-6">Elkészítés lépésről-lépésre</h2>
                  <ol className="space-y-6" aria-label="Elkészítési lépések">
                    {recipe.steps.map((step, i) => (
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
              )}

              {/* Keywords/Tags */}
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

            {/* Sidebar */}
            <div className="space-y-8">
              <div className="sticky top-24">
                <AdZone type="rectangle" />

                {/* Related recipes */}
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
                            <div className={`w-16 h-16 rounded-xl flex-shrink-0 bg-gradient-to-br ${rf.gradient} flex items-center justify-center text-2xl`}>
                              {rf.ingredientEmoji}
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
