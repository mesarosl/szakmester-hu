import { useState } from "react";
import { SEOHead } from "@/components/shared/SEOHead";
import { TIPPEK } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

const categories = ["Összes", "Alap technika", "Hozzávalók", "Hibakeresés", "Variációk", "Tárolás és előkészítés"];

export default function Tips() {
  const [activeCategory, setActiveCategory] = useState("Összes");

  const filteredTips = TIPPEK.filter(tip => 
    activeCategory === "Összes" || tip.category === activeCategory
  );

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <SEOHead 
        title="Tippek és Mesterfogások" 
        description="Tanulja meg a tökéletes palacsintasütés titkait. Hasznos tippek, trükkök és hibaelhárítás." 
      />

      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <Lightbulb className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
            Tippek és Mesterfogások
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A palacsintasütés művészet, de néhány apró trükkel bárki mesterévé válhat. Gyűjteményünk segít a tökéletes tészta elkészítésében.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTips.map((tip) => (
            <Card key={tip.id} className="border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="inline-block px-3 py-1 bg-amber-100 text-amber-800 font-bold text-xs rounded-full mb-3 uppercase tracking-wider">
                  {tip.category}
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3 font-serif">{tip.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {tip.content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
