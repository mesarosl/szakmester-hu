import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { SEOHead } from "@/components/shared/SEOHead";
import { COUNTIES } from "@/lib/data";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MapPin, Clock, Star, Phone, Globe, Info, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Store {
  id: string;
  name: string;
  county: string;
  city: string;
  address: string;
  phone?: string;
  website?: string;
  description: string;
  rating?: number;
  hours?: string;
}

export default function Stores() {
  const [selectedCounty, setSelectedCounty] = useState<string>("Összes");
  const [searchQuery, setSearchQuery] = useState("");
  const searchTerm = searchQuery.trim();

  const { data: stores, isLoading, error } = useQuery<Store[]>({
    queryKey: ["stores"],
    queryFn: async () => {
      const res = await fetch("/palacsinta-api/stores");
      if (!res.ok) throw new Error("Failed to fetch stores");
      return res.json();
    }
  });

  const filteredStores = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return (stores ?? []).filter(store => {
      const matchesCounty = selectedCounty === "Összes" || store.county === selectedCounty;
      const matchesSearch =
        !q ||
        store.name.toLowerCase().includes(q) ||
        store.city.toLowerCase().includes(q) ||
        store.county.toLowerCase().includes(q);
      return matchesCounty && matchesSearch;
    });
  }, [stores, selectedCounty, searchTerm]);

  return (
    <div className="pt-24 pb-12 min-h-screen bg-gray-50/50">
      <SEOHead 
        title="Palacsintázók" 
        description="Találja meg a legjobb palacsintázókat Magyarországon megyék szerinti bontásban." 
      />

      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
            Palacsintázók Magyarországon
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Fedezze fel az ország legjobb palacsintázóit! Keresgéljen megyénként, és találja meg a következő kedvenc helyét.
          </p>

          <div className="max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="search"
                placeholder="Keresés város vagy megye alapján..."
                className="pl-10 h-12 rounded-full border-primary/20 focus-visible:ring-primary shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-sm text-muted-foreground">
              {searchTerm && !isLoading && !error ? `${filteredStores.length} találat` : ""}
            </p>
          </div>
        </div>

        <div className="mb-10 flex flex-wrap justify-center gap-2 max-w-5xl mx-auto">
          <button
            onClick={() => setSelectedCounty("Összes")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCounty === "Összes" 
                ? "bg-primary text-white shadow-md" 
                : "bg-white text-foreground hover:bg-muted border border-border"
            }`}
          >
            Összes megye
          </button>
          {COUNTIES.map((county) => (
            <button
              key={county}
              onClick={() => setSelectedCounty(county)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCounty === county 
                  ? "bg-primary text-white shadow-md" 
                  : "bg-white text-foreground hover:bg-muted border border-border"
              }`}
            >
              {county}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-40 w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-2/3 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-border">
            <Info className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">Hiba történt az adatok betöltésekor</h3>
            <p className="text-muted-foreground">Kérjük, próbálja újra később.</p>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-border">
            <h3 className="text-xl font-bold text-foreground mb-2 break-words">
              {searchTerm ? `Nincs találat erre: „${searchTerm}”` : "Nincs találat"}
            </h3>
            <p className="text-muted-foreground">
              {searchTerm
                ? "Próbáljon meg más kifejezésre keresni vagy válasszon másik megyét."
                : "Ebben a megyében jelenleg nincs rögzített palacsintázó az adatbázisunkban."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map((store) => (
              <Card key={store.id} className="overflow-hidden hover:shadow-lg transition-all h-full flex flex-col">
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-foreground font-serif">{store.name}</h3>
                    {store.rating && (
                      <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-md text-sm font-bold">
                        <Star className="w-4 h-4 fill-current" />
                        {store.rating}
                      </div>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-6 flex-1">
                    {store.description}
                  </p>

                  <div className="space-y-3 text-sm text-foreground/80 border-t border-border pt-4 mt-auto">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary shrink-0" />
                      <span>{store.city}, {store.address}</span>
                    </div>
                    {store.hours && (
                      <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-primary shrink-0" />
                        <span>{store.hours}</span>
                      </div>
                    )}
                    {store.phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-primary shrink-0" />
                        <a href={`tel:${store.phone}`} className="hover:text-primary transition-colors">{store.phone}</a>
                      </div>
                    )}
                    {store.website && (
                      <div className="flex items-start gap-3">
                        <Globe className="w-5 h-5 text-primary shrink-0" />
                        <a href={store.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors line-clamp-1">
                          Weboldal felkeresése
                        </a>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
