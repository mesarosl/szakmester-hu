import { useState } from "react";
import { useListMasters, useListCategories } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search } from "lucide-react";

export function Szakmesterek() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [adRefreshKey, setAdRefreshKey] = useState(0);

  const { data: categories = [] } = useListCategories();
  const { data: masters = [], isLoading } = useListMasters({
    search: search || undefined,
    city: city || undefined,
    category: category !== "all" ? category : undefined
  });

  const triggerAdRefresh = () => {
    setAdRefreshKey(prev => prev + 1);
  };

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
      {/* 2/3 Main Content */}
      <div className="w-full lg:w-2/3 flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2">Szakmesterek keresése</h1>
          <p className="text-muted-foreground">Találja meg a megfelelő szakembert a feladatra több ezer regisztrált mester közül.</p>
        </div>

        <div className="bg-card border shadow-sm rounded-xl p-6 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Keresés</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Név, leírás..." 
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onBlur={triggerAdRefresh}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Település</label>
              <Input 
                placeholder="Pl. Budapest" 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onBlur={triggerAdRefresh}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Kategória</label>
              <Select 
                value={category} 
                onValueChange={(val) => {
                  setCategory(val);
                  triggerAdRefresh();
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Minden kategória" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Minden kategória</SelectItem>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Categories Quick Grid */}
        {!category || category === "all" ? (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Filter className="w-5 h-5"/> Gyors szűrés kategóriák szerint</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map(c => (
                <Button 
                  key={c.id} 
                  variant="outline" 
                  className="rounded-full bg-background"
                  onClick={() => {
                    setCategory(c.slug);
                    triggerAdRefresh();
                  }}
                >
                  <span className="mr-2 text-lg">{c.icon}</span> {c.name}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Results */}
        <div>
          <h2 className="text-xl font-bold mb-4">Találatok ({masters.length})</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-[300px] bg-muted animate-pulse rounded-lg"/>)}
            </div>
          ) : masters.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {masters.map(master => (
                <MasterCard key={master.id} master={master} />
              ))}
            </div>
          ) : (
             <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed">
               <p className="text-muted-foreground text-lg">Nem találtunk a keresésnek megfelelő szakembert.</p>
               <Button variant="link" onClick={() => { setSearch(""); setCity(""); setCategory("all"); triggerAdRefresh(); }}>Szűrők törlése</Button>
             </div>
          )}
        </div>
      </div>

      {/* 1/3 Sidebar */}
      <div className="w-full lg:w-1/3">
        <div className="sticky top-24 flex flex-col gap-6" key={adRefreshKey}>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-center shadow-sm">
            <h3 className="font-bold text-primary mb-2 text-lg">Ön is szakmester?</h3>
            <p className="text-sm text-blue-800 mb-4">Regisztráljon portálunkra és szerezzen új ügyfeleket egyszerűen!</p>
            <Button className="w-full font-bold">Profil létrehozása</Button>
          </div>

          <div className="w-full h-[600px] bg-muted/50 rounded-xl border-2 border-dashed flex items-center justify-center relative overflow-hidden animate-in fade-in duration-500">
            <div className="text-center p-6">
              <span className="block font-black text-muted-foreground/30 text-2xl tracking-widest rotate-[-90deg] absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 origin-center">HIRDETÉS</span>
              <p className="text-muted-foreground font-medium">Függőleges Banner<br/>300x600</p>
              <Button variant="outline" className="mt-4 opacity-50 hover:opacity-100">Hirdetés feladása</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
