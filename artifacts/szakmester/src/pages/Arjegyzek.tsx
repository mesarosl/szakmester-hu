import { Link } from "wouter";
import { ChevronRight, Hammer, Search, Tag } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { PricingOverview, usePricing } from "@/components/home/PricingOverview";

export function Arjegyzek() {
  const { data } = usePricing();
  useSeo({
    title: "Árjegyzék | Szakmester.hu",
    description: data?.plans.map((plan) => plan.metaDescription || plan.description).join(" ") || "Minimalista, Profi és Maximalista csomagok, valamint a Szerencsés csomag az első 600 mesternek.",
    canonical: "/arjegyzek",
  });

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      <header className="bg-[#0f1f4a] py-12 text-white">
        <div className="container mx-auto px-4">
          <nav aria-label="Morzsamenü" className="mb-3 flex items-center gap-2 text-sm text-blue-200">
            <Link href="/" className="hover:text-white">Főoldal</Link>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
            <span>Árjegyzék</span>
          </nav>
          <div className="flex items-center gap-3">
            <Tag aria-hidden="true" className="h-8 w-8 text-[#f97316]" />
            <h1 className="text-3xl font-black md:text-4xl">Árjegyzék</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
        <PricingOverview paused />

        <section aria-label="Ingyenes lehetőségek" className="mt-10 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-7 sm:p-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#ea580c]">
                <Search aria-hidden="true" className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black text-[#0f1f4a]">Munkakeresőknek: 0 Ft</h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                Nincsenek rejtett költségek. Csak egy érvényes, hiteles regisztráció szükséges,
                és megtalálhatja azt a munkát, amiről álmodik.
              </p>
            </div>
            <div className="p-7 sm:p-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#ea580c]">
                <Hammer aria-hidden="true" className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black text-[#0f1f4a]">Munkahirdetés feladása: 0 Ft</h3>
              <p className="mt-3 leading-relaxed text-slate-600">
                A munka meghirdetése teljesen ingyenes, csak regisztráció szükséges.
                Írja le a feladatot – például kerítésépítés vagy parkettázás –, és akár több
                kategóriában is kereshet hozzá szakmestereket.
              </p>
            </div>
          </div>
        </section>
        <p className="mt-6 text-center text-sm text-slate-500" role="status">
          Az e-mailes regisztráció és a hirdetések beküldése elérhető. A nyilvános megjelenéshez külön jóváhagyás szükséges.
        </p>
      </main>
    </div>
  );
}