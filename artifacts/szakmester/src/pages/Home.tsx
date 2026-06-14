import { useState } from "react";
import { useListTopMasters, useGetSzakmesterStats, useCreateInsuranceLead } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HungaryMap } from "@/components/home/HungaryMap";
import { FloatingAd } from "@/components/home/FloatingAd";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Shield, CheckCircle, Star, TrendingUp } from "lucide-react";

const insuranceSchema = z.object({
  name: z.string().min(2, "Kötelező mező"),
  phone: z.string().min(6, "Kötelező mező"),
  email: z.string().email("Érvénytelen email").optional().or(z.literal("")),
});

export function Home() {
  const { data: topMasters = [] } = useListTopMasters();
  const { data: stats } = useGetSzakmesterStats();
  const insuranceMutation = useCreateInsuranceLead();

  const insuranceForm = useForm<z.infer<typeof insuranceSchema>>({
    resolver: zodResolver(insuranceSchema),
    defaultValues: { name: "", phone: "", email: "" },
  });

  const onInsuranceSubmit = (values: z.infer<typeof insuranceSchema>) => {
    insuranceMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Sikeresen elküldve! Hamarosan visszahívjuk.");
        insuranceForm.reset();
      },
      onError: () => toast.error("Hiba történt a küldés során."),
    });
  };

  const [adsBanner, setAdsBanner] = useState(false);
  useState(() => {
    const t = setTimeout(() => setAdsBanner(true), 5000);
    return () => clearTimeout(t);
  });

  return (
    <div className="flex flex-col w-full">
      {/* 1. Hero Slider */}
      <HeroSlider />

      {/* 2. Szakmester Kereső szekció felirat */}
      <div className="bg-[#0f1f4a] text-white py-4 text-center">
        <span className="text-sm font-black uppercase tracking-[0.2em] text-[#fbbf24]">
          ✦ &nbsp; Szakmester Kereső &nbsp; ✦
        </span>
      </div>

      {/* 3. Hungary Map + Categories */}
      <HungaryMap />

      {/* 4. Statistics */}
      <div className="bg-gradient-to-r from-[#0f1f4a] via-[#1e3a8a] to-[#0f1f4a] text-white py-14 border-y-4 border-[#f97316]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-center">
            {[
              { value: stats?.totalMasters, label: "Regisztrált mester" },
              { value: stats?.totalJobs, label: "Kiadott munka" },
              { value: stats?.totalViews, label: "Profil megtekintés" },
              { value: stats?.totalCategories, label: "Szakma kategória" },
              { value: stats?.totalCities, label: "Lefedett település" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center justify-center">
                <span className="text-4xl md:text-5xl font-black mb-1 text-white">
                  {value?.toLocaleString("hu-HU") ?? "..."}
                </span>
                <span className="text-xs md:text-sm text-blue-200 font-semibold uppercase tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Top Masters */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">
                Kiemelt mesterek
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a]">Top 6 Szakmester</h2>
            </div>
            <Link href="/szakmesterek">
              <Button variant="outline" className="hidden sm:flex border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold">
                Összes megtekintése
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMasters.slice(0, 6).map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
            {topMasters.length === 0 &&
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[320px] bg-white border rounded-xl animate-pulse" />
              ))}
          </div>

          {/* Ad banner */}
          <div className="mt-10 w-full h-[90px] md:h-[120px] bg-white border rounded-xl flex items-center justify-center overflow-hidden relative shadow-sm">
            {adsBanner ? (
              <div className="w-full h-full bg-gradient-to-r from-[#0f1f4a]/5 to-[#f97316]/5 flex items-center justify-between px-8">
                <div>
                  <div className="font-black text-[#0f1f4a] text-lg">Hirdessen nálunk!</div>
                  <div className="text-gray-500 text-sm">50 000+ aktív felhasználó látja az Ön hirdetését naponta</div>
                </div>
                <Link href="/reklamanyagok">
                  <Button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold">
                    Érdekel →
                  </Button>
                </Link>
              </div>
            ) : (
              <span className="text-muted-foreground/40 font-bold uppercase tracking-widest text-sm">
                Hirdetési felület — 970 × 120
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 6. Insurance Section */}
      <div id="biztositas" className="bg-[#c81a28] py-16 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-8 h-8 text-white" />
                <span className="text-xs font-black uppercase tracking-widest text-white/70">Biztosítási ajánlat</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-4">
                Mindenre van egy jó biztosításunk!
              </h2>
              <p className="text-lg text-red-100 mb-8 leading-relaxed">
                Segítünk megtalálni a legmegfelelőbb biztosítást. Forduljanak hozzánk bizalommal!
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {["Ház/Lakás", "Vagyontárgyak", "Gépjármű", "Drón", "Életbiztosítás", "Egészség"].map((item) => (
                  <div key={item} className="flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-2.5 rounded-lg backdrop-blur-sm">
                    <CheckCircle className="w-4 h-4 text-white shrink-0" />
                    <span className="text-sm font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 text-gray-900 max-w-md mx-auto w-full">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-[#c81a28] rounded-lg flex items-center justify-center">
                  <Phone className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-xl font-black text-[#0f1f4a]">Visszahívást kérek</h3>
              </div>
              <Form {...insuranceForm}>
                <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                  <FormField control={insuranceForm.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-gray-700">Teljes Név</FormLabel>
                      <FormControl><Input {...field} className="h-11" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-gray-700">Telefonszám</FormLabel>
                      <FormControl><Input {...field} placeholder="+36..." className="h-11" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-gray-700">Email (opcionális)</FormLabel>
                      <FormControl><Input {...field} type="email" className="h-11" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button
                    type="submit"
                    className="w-full bg-[#c81a28] hover:bg-[#a81520] text-white h-12 text-base font-black mt-2"
                    disabled={insuranceMutation.isPending}
                  >
                    {insuranceMutation.isPending ? "Küldés..." : "Visszahívást kérek!"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>

      {/* 7. B2B partner grid */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Partnereink
            </div>
            <h2 className="text-3xl font-black text-[#0f1f4a]">Kiemelt ajánlatok &amp; hirdetések</h2>
            <p className="text-gray-500 mt-2">Legyen Ön is látható – partnereinknek prémium megjelenést biztosítunk!</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {Array.from({ length: 16 }).map((_, i) => (
              <Link key={i} href="/hirdetes-feladasa">
                <div className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 hover:border-[#f97316] rounded-xl flex flex-col items-center justify-center p-3 text-center cursor-pointer hover:bg-orange-50 transition-all group">
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">+</div>
                  <span className="text-xs font-bold text-gray-400 group-hover:text-[#f97316] transition-colors">
                    Ide kerüljön Ön is!
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="bg-[#0f1f4a] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {[
              { icon: <Star className="w-5 h-5 text-[#fbbf24]" />, text: "4.8/5 értékelés" },
              { icon: <Shield className="w-5 h-5 text-[#f97316]" />, text: "100% ellenőrzött" },
              { icon: <CheckCircle className="w-5 h-5 text-green-400" />, text: "Garantált minőség" },
              { icon: <TrendingUp className="w-5 h-5 text-blue-300" />, text: "Magyar fejlesztés" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm font-semibold text-white/80">
                {icon}
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <FloatingAd />
    </div>
  );
}

function Phone({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.49 12 19.79 19.79 0 0 1 1.21 3.53 2 2 0 0 1 3.18 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.15a16 16 0 0 0 8 8l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 24 17v-.08z"></path>
    </svg>
  );
}
