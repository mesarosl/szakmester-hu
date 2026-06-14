import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useListTopMasters, useGetSzakmesterStats, useCreateInsuranceLead } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import useEmblaCarousel from "embla-carousel-react";

// --- Form Schemas ---
const insuranceSchema = z.object({
  name: z.string().min(2, "Kötelező mező"),
  phone: z.string().min(6, "Kötelező mező"),
  email: z.string().email("Érvénytelen email").optional().or(z.literal("")),
});

export function Home() {
  const { data: topMasters = [] } = useListTopMasters();
  const { data: stats } = useGetSzakmesterStats();
  const insuranceMutation = useCreateInsuranceLead();

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  
  useEffect(() => {
    if (emblaApi) {
      const autoplay = setInterval(() => {
        emblaApi.scrollNext();
      }, 5000);
      return () => clearInterval(autoplay);
    }
  }, [emblaApi]);

  const insuranceForm = useForm<z.infer<typeof insuranceSchema>>({
    resolver: zodResolver(insuranceSchema),
    defaultValues: { name: "", phone: "", email: "" }
  });

  const onInsuranceSubmit = (values: z.infer<typeof insuranceSchema>) => {
    insuranceMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Sikeresen elküldve! Hamarosan visszahívjuk.");
        insuranceForm.reset();
      },
      onError: () => {
        toast.error("Hiba történt a küldés során.");
      }
    });
  };

  const [adsLoaded, setAdsLoaded] = useState(false);
  const [b2bLoaded, setB2bLoaded] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setAdsLoaded(true), 4000);
    const t2 = setTimeout(() => setB2bLoaded(true), 6000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Slider */}
      <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-[0_0_100%] min-w-0 relative h-full">
              <img 
                src={`${import.meta.env.BASE_URL}images/hero-${i}.png`} 
                alt={`Szakmester hero ${i}`} 
                className="w-full h-full object-cover brightness-[0.7]"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-4 text-center z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg max-w-4xl leading-tight">
            Magyarország legmegbízhatóbb szakember keresője
          </h1>
          <p className="text-lg md:text-2xl mb-8 max-w-2xl drop-shadow-md text-gray-200">
            Kivitelezőt keres? Vagy munkát vállalna? Itt mindent megtalál egy helyen.
          </p>
        </div>
      </div>

      {/* Two search bars */}
      <div className="container mx-auto px-4 -mt-16 relative z-20 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#febb02] p-6 rounded-lg shadow-xl border-4 border-[#febb02]">
            <h2 className="text-xl font-bold mb-4 text-[#00224f]">Szakmester keresés</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input placeholder="Milyen szakembert keres? (pl. Villanyszerelő)" className="bg-white border-none h-12" />
              <Input placeholder="Település" className="bg-white border-none h-12 sm:w-1/3" />
              <Button size="lg" className="bg-[#0071c2] hover:bg-[#005999] h-12 px-8 font-bold text-lg">
                Keresés
              </Button>
            </div>
          </div>
          <div className="bg-primary p-6 rounded-lg shadow-xl border-4 border-primary">
            <h2 className="text-xl font-bold mb-4 text-white">Munkabörze keresés</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input placeholder="Milyen munkát vállalna? (pl. Festés)" className="bg-white border-none h-12" />
              <Input placeholder="Helyszín" className="bg-white border-none h-12 sm:w-1/3" />
              <Button size="lg" variant="secondary" className="h-12 px-8 font-bold text-lg text-primary">
                Keresés
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Insurance Section */}
      <div id="biztositas" className="bg-[#E3001B] py-16 text-white overflow-hidden relative">
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-6">Mindenre van egy jó biztosításunk!</h2>
              <p className="text-lg md:text-xl mb-8 font-medium">
                Segítünk megtalálni Önöknek a legmegfelelőbb biztosítást, forduljanak hozzánk bizalommal!
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {['Ház/Lakás', 'Vagyontárgyak', 'Gépjármű', 'Drón', 'Élet', 'Egészség'].map((item) => (
                  <div key={item} className="flex items-center gap-3 bg-white/10 p-3 rounded-lg border border-white/20 backdrop-blur-sm">
                    <div className="w-2 h-2 bg-white rounded-full" />
                    <span className="font-bold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-2xl p-6 md:p-8 text-foreground max-w-md mx-auto w-full">
              <h3 className="text-2xl font-bold mb-6 text-center text-primary">Visszahívást kérek</h3>
              <Form {...insuranceForm}>
                <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                  <FormField
                    control={insuranceForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teljes Név</FormLabel>
                        <FormControl><Input {...field} className="bg-muted/50" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={insuranceForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefonszám</FormLabel>
                        <FormControl><Input {...field} placeholder="+36..." className="bg-muted/50" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={insuranceForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email cím (opcionális)</FormLabel>
                        <FormControl><Input {...field} type="email" className="bg-muted/50" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full bg-[#E3001B] hover:bg-[#c20017] text-white h-12 text-lg font-bold mt-2" disabled={insuranceMutation.isPending}>
                    {insuranceMutation.isPending ? "Küldés..." : "Visszahívást kérek"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>

      {/* Top 6 Masters */}
      <div className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-primary">Kiemelt Szakmestereink</h2>
            <Button variant="outline" className="hidden sm:flex">Összes megtekintése</Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMasters.slice(0, 6).map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
            {topMasters.length === 0 && Array.from({length: 6}).map((_, i) => (
               <div key={i} className="h-[350px] bg-card border rounded-lg animate-pulse" />
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <div className="w-full max-w-[950px] h-[90px] md:h-[120px] bg-white border border-border shadow-sm rounded-lg flex items-center justify-center relative overflow-hidden">
              {!adsLoaded ? (
                <div className="text-muted-foreground animate-pulse font-medium">Betöltés...</div>
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-center animate-in fade-in duration-700">
                  <span className="text-muted-foreground/50 font-bold uppercase tracking-widest">Hirdetési Felület 950x120</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Trust Block */}
      <div className="bg-primary text-white py-16 border-y-4 border-[#febb02]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-center">
            <div className="flex flex-col items-center justify-center">
              <span className="text-4xl md:text-5xl font-black mb-2">{stats?.totalMasters?.toLocaleString('hu-HU') || '...'}</span>
              <span className="text-sm md:text-base text-blue-200 font-medium uppercase tracking-wide">Regisztrált mester</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-4xl md:text-5xl font-black mb-2">{stats?.totalJobs?.toLocaleString('hu-HU') || '...'}</span>
              <span className="text-sm md:text-base text-blue-200 font-medium uppercase tracking-wide">Kiadott munka</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-4xl md:text-5xl font-black mb-2">{stats?.totalViews?.toLocaleString('hu-HU') || '...'}</span>
              <span className="text-sm md:text-base text-blue-200 font-medium uppercase tracking-wide">Profil megtekintés</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-4xl md:text-5xl font-black mb-2">{stats?.totalCategories?.toLocaleString('hu-HU') || '...'}</span>
              <span className="text-sm md:text-base text-blue-200 font-medium uppercase tracking-wide">Szakma kategória</span>
            </div>
            <div className="flex flex-col items-center justify-center col-span-2 md:col-span-1">
              <span className="text-4xl md:text-5xl font-black mb-2">{stats?.totalCities?.toLocaleString('hu-HU') || '...'}</span>
              <span className="text-sm md:text-base text-blue-200 font-medium uppercase tracking-wide">Település lefedve</span>
            </div>
          </div>
        </div>
      </div>

      {/* B2B Ad Slots */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-primary mb-4">Partnereink & Kiemelt Ajánlatok</h2>
            <p className="text-muted-foreground">Fedezze fel kiemelt partnereink szolgáltatásait és ajánlatait. Legyen Ön is látható!</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted/50 border-2 border-dashed border-border rounded-xl flex items-center justify-center p-4 text-center hover:bg-muted transition-colors group relative overflow-hidden">
                {!b2bLoaded ? (
                   <Button variant="ghost" className="text-primary font-bold text-xs sm:text-sm group-hover:scale-105 transition-transform h-auto whitespace-normal p-2">
                     Ide kerüljön fel Ön is!
                   </Button>
                ) : (
                  i % 3 === 0 ? (
                    <div className="absolute inset-0 bg-blue-50 flex items-center justify-center animate-in fade-in duration-1000">
                       <span className="text-primary/40 font-bold rotate-[-15deg] text-lg">HIRDETÉS</span>
                    </div>
                  ) : (
                    <Button variant="ghost" className="text-primary font-bold text-xs sm:text-sm group-hover:scale-105 transition-transform h-auto whitespace-normal p-2">
                     Ide kerüljön fel Ön is!
                   </Button>
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
