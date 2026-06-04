import { motion } from "framer-motion";
import { recipes } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChefHat } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";

export default function Recipes() {
  return (
    <div className="min-h-screen bg-muted/10 pt-24 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-border py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            A Legjobb <span className="text-primary italic">Receptek</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Készíts lenyűgöző kézműves fagylaltokat otthon. Részletes, lépésről-lépésre útmutatók kezdőknek és haladóknak egyaránt.
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Ad Zone Top */}
        <div className="mb-12">
          <AdZone type="leaderboard" />
        </div>

        {/* Recipes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recipes.map((recipe, i) => (
            <motion.div 
              key={recipe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden border-0 shadow-md hover:shadow-2xl transition-all duration-500 rounded-3xl bg-white group flex flex-col h-full">
                <div className="h-56 sm:h-72 overflow-hidden relative">
                  <img 
                    src={recipe.image} 
                    alt={recipe.title} 
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <div className="absolute top-4 left-4 right-4 flex justify-between">
                    <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">
                      {recipe.difficulty}
                    </span>
                    <span className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {recipe.time}
                    </span>
                  </div>
                </div>
                
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center text-accent font-medium text-xs tracking-wider uppercase mb-3">
                    <ChefHat className="w-4 h-4 mr-1" /> Házias Ízek
                  </div>
                  <h3 className="text-2xl font-bold font-serif mb-4 text-foreground group-hover:text-primary transition-colors leading-tight">
                    {recipe.title}
                  </h3>
                  <div className="mt-auto pt-6">
                    <Button className="w-full rounded-2xl bg-foreground text-background hover:bg-primary font-bold transition-colors py-6 text-md" data-testid={`btn-recipe-detail-${recipe.id}`}>
                      Mutasd a receptet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Ad Zone Bottom */}
        <div className="mt-16">
          <AdZone type="leaderboard" />
        </div>
      </div>
    </div>
  );
}
