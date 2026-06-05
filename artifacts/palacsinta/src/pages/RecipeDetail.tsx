import { useParams } from "wouter";
import { SEOHead } from "@/components/shared/SEOHead";
import { AdZone } from "@/components/shared/AdZone";
import { RecipeCard } from "@/components/shared/RecipeCard";
import { RECEPTEK } from "@/lib/data";
import { Clock, ChefHat, Users, CheckCircle2 } from "lucide-react";
import NotFound from "./not-found";

export default function RecipeDetail() {
  const { slug } = useParams();
  const recipe = RECEPTEK.find(r => r.slug === slug);

  if (!recipe) {
    return <NotFound />;
  }

  const relatedRecipes = RECEPTEK
    .filter(r => r.category === recipe.category && r.id !== recipe.id)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Recipe",
    "name": recipe.title,
    "image": recipe.image,
    "description": recipe.metaDescription,
    "keywords": recipe.keywords.join(", "),
    "recipeYield": `${recipe.servings} adag`,
    "recipeCategory": recipe.category,
    "totalTime": `PT${recipe.time.replace(" perc", "M")}`,
    "recipeIngredient": recipe.ingredients,
    "recipeInstructions": recipe.steps.map((step, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "text": step
    }))
  };

  return (
    <div className="pt-24 pb-12">
      <SEOHead 
        title={recipe.title} 
        description={recipe.metaDescription} 
        jsonLd={jsonLd}
      />

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <div className="inline-block px-3 py-1 bg-primary/10 text-primary font-medium text-sm rounded-full mb-4">
            {recipe.category}
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
            {recipe.title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {recipe.description}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 py-6 border-y border-border mb-10">
          <div className="flex items-center gap-2 text-foreground font-medium">
            <Clock className="text-primary w-5 h-5" />
            <span>Elkészítési idő: {recipe.time}</span>
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <ChefHat className="text-primary w-5 h-5" />
            <span>Nehézség: {recipe.difficulty}</span>
          </div>
          <div className="flex items-center gap-2 text-foreground font-medium">
            <Users className="text-primary w-5 h-5" />
            <span>Adag: {recipe.servings} adag</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-12 mb-16">
          <div className="md:col-span-1">
            <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100 sticky top-24">
              <h3 className="text-xl font-serif font-bold text-foreground mb-4 border-b border-orange-200 pb-2">
                Hozzávalók
              </h3>
              <ul className="space-y-3">
                {recipe.ingredients.map((ingredient, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{ingredient}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-6">
              Elkészítés lépései
            </h3>
            <div className="space-y-8">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0 text-lg">
                    {idx + 1}
                  </div>
                  <div className="pt-1">
                    <p className="text-lg text-foreground leading-relaxed">{step}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <AdZone type="leaderboard" className="mb-16" />

        {relatedRecipes.length > 0 && (
          <div className="mt-16 pt-12 border-t border-border">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-8 text-center">
              Hasonló receptek
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedRecipes.map(r => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
