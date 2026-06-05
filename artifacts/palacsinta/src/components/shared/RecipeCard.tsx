import { Link } from "wouter";
import { Clock, ChefHat, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Recipe } from "@/lib/data";

interface RecipeCardProps {
  recipe: Recipe;
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const getGradientForCategory = (category: string) => {
    switch (category) {
      case "Klasszikus Palacsinta": return "from-orange-200 to-amber-400";
      case "Sós Palacsinta": return "from-red-200 to-orange-500";
      case "Gourmet Palacsinta": return "from-amber-300 to-primary";
      case "Édes Palacsinta": return "from-orange-100 to-orange-300";
      case "Proteines Palacsinta": return "from-yellow-100 to-amber-300";
      default: return "from-orange-200 to-amber-400";
    }
  };

  const getBadgeVariant = (category: string) => {
    switch (category) {
      case "Gourmet Palacsinta": return "destructive";
      case "Sós Palacsinta": return "secondary";
      default: return "default";
    }
  };

  return (
    <Link href={`/receptek/${recipe.slug}`}>
      <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col group">
        <div className={`h-48 w-full bg-gradient-to-br ${getGradientForCategory(recipe.category)} relative`}>
          {/* We use gradient placeholder as requested. Optionally an image could be added here over the gradient if available */}
          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
          <Badge className="absolute top-4 left-4" variant={getBadgeVariant(recipe.category)}>
            {recipe.category}
          </Badge>
        </div>
        <CardContent className="p-5 flex-1 flex flex-col">
          <h3 className="font-serif text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
            {recipe.title}
          </h3>
          <p className="text-muted-foreground text-sm flex-1 mb-4">
            {recipe.description}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-4 border-t border-border">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{recipe.time}</span>
            </div>
            <div className="flex items-center gap-1">
              <ChefHat className="w-3 h-3" />
              <span>{recipe.difficulty}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
