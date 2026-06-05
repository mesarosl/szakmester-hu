import { SEOHead } from "@/components/shared/SEOHead";
import { FELTETEK } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";

export default function Flavors() {
  return (
    <div className="pt-24 pb-12 min-h-screen">
      <SEOHead 
        title="A palacsinta ízvilága" 
        description="Feltétek, töltelékek és ízkombinációk a tökéletes palacsintához." 
      />

      <section className="bg-orange-50 py-16 mb-12 border-b border-orange-100">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
            A palacsinta ízvilága
          </h1>
          <p className="text-lg text-muted-foreground">
            A palacsinta egy üres vászon. Az igazi varázslatot a töltelékek, öntetek és feltétek adják. Ismerje meg a legnépszerűbb ízeket és merítsen ihletet új kombinációkhoz!
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {FELTETEK.map((feltet, idx) => (
            <Card key={idx} className="overflow-hidden hover:shadow-md transition-shadow border-border">
              <div className={`h-3 w-full ${feltet.accentColor}`} />
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-foreground mb-2">{feltet.name}</h3>
                <p className="text-muted-foreground mb-4 min-h-[48px]">{feltet.description}</p>
                
                <div className="space-y-3 pt-4 border-t border-border">
                  <div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-1">Eredet</span>
                    <span className="text-sm font-medium text-foreground">{feltet.origin}</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-1">Jól illik hozzá</span>
                    <div className="flex flex-wrap gap-2">
                      {feltet.pairings.map(pairing => (
                        <span key={pairing} className="text-xs bg-muted text-foreground px-2 py-1 rounded-md">
                          {pairing}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-primary/5 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-4">Kombinálja bátran!</h2>
          <p className="text-muted-foreground mb-8">
            Ne ragadjon le egyetlen íznél. A legjobb palacsinták gyakran több rétegből állnak: valami édes, valami savanykás, egy kis roppanós textúra és egy lágy krém.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm font-medium text-foreground">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-border">Lekvár + Dió</div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-border">Nutella + Banán</div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-border">Túró + Barack</div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-border">Fahéj + Alma</div>
          </div>
        </div>
      </div>
    </div>
  );
}
