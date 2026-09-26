import { Link } from "wouter";
import { ChevronRight, Crown, Hammer, Search, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";

const packages = [
  { name: "Minimum", Icon: ShieldCheck, className: "border-slate-200 bg-white text-[#0f1f4a]", iconClass: "bg-slate-100 text-[#0f1f4a]" },
  { name: "Standard", Icon: Sparkles, className: "border-[#f97316] bg-[#0f1f4a] text-white", iconClass: "bg-[#f97316] text-white" },
  { name: "Maximalista", Icon: Crown, className: "border-amber-200 bg-white text-[#0f1f4a]", iconClass: "bg-amber-100 text-amber-700" },
] as const;

export function Arjegyzek() {
  useSeo({
    title: "Árjegyzék | Szakmester.hu",
    description: "Minimum, Standard és Maximalista csomagok. Tájékoztató az első 600 hirdető szakmester novemberi ajánlatáról, az ingyenes munkakeresésről és munkahirdetésről.",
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
        <section aria-label="Csomagok">
          <div className="grid gap-5 md:grid-cols-3">
            {packages.map(({ name, Icon, className, iconClass }) => (
              <div key={name} className={`flex min-h-52 flex-col items-center justify-center gap-5 rounded-3xl border-2 p-8 text-center shadow-sm ${className}`}>
                <div className={`flex h-20 w-20 items-center justify-center rounded-2xl ${iconClass}`}>
                  <Icon aria-hidden="true" className="h-10 w-10" strokeWidth={1.8} />
                </div>
                <h2 className="text-2xl font-black">{name}</h2>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Regisztrációs ajánlat és ingyenes lehetőségek" className="mt-10 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="bg-gradient-to-br from-[#0f1f4a] via-[#193775] to-[#0f1f4a] px-6 py-10 text-white sm:px-10 md:py-14">
            <div className="max-w-3xl">
              <span className="inline-block rounded-full bg-[#f97316] px-4 py-1.5 text-xs font-black uppercase tracking-widest">Novembertől · az első 600 szakmesternek</span>
              <h2 className="mt-5 text-3xl font-black leading-tight md:text-5xl">Hirdetés 0 Ft-ért</h2>
              <p className="mt-4 text-lg leading-relaxed text-blue-100">
                Az első 600 hirdető szakmester számára: nincs szerződés, nincsenek rejtett költségek.
                A leggyorsabbak járnak a legjobban!
              </p>
            </div>
          </div>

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
          A nyilvános regisztrációk és hirdetésfeladás jelenleg átmenetileg szünetelnek.
        </p>
      </main>
    </div>
  );
}