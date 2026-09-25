import { Link } from "wouter";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HungaryMap } from "@/components/home/HungaryMap";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PricingTable } from "@/components/home/PricingTable";
import { useCategoryGroups } from "@/lib/categories-live";
import { useSeo } from "@/hooks/useSeo";
import { Briefcase, Hammer, MapPin, Shield, Star, Users, Wrench } from "lucide-react";

export function InformationalHome() {
  const { groups, loading, error } = useCategoryGroups();
  const categoryCount = groups.reduce((total, group) => total + group.items.length, 0);

  useSeo({
    title: "Szakmester.hu – Szakmakategóriák és tájékoztatás",
    description: "Böngéssze a Szakmester.hu szakmakategóriáit és tájékoztató oldalait. A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.",
    canonical: "/",
  });

  return (
    <div className="bg-slate-50">
      <HeroSlider paused />
      <section className="border-b border-amber-200 bg-amber-50 px-5 py-6 text-center text-[#0f1f4a]" role="status">
        <p className="text-lg font-bold">A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.</p>
        <p className="mt-1 text-sm">A térkép, a szakmakategóriák és a tájékoztató oldalak továbbra is elérhetők.</p>
      </section>
      <div className="bg-[#0f1f4a] py-3 text-center text-xs font-black uppercase tracking-[0.25em] text-[#fbbf24]">
        ✦ &nbsp;Szakmester Kereső&nbsp; ✦
      </div>
      <HungaryMap paused />
      <section className="border-y-4 border-[#f97316] bg-gradient-to-r from-[#0f1f4a] via-[#1e3a8a] to-[#0f1f4a] py-10 text-white" aria-label="Oldaladatok">
        <div className="container mx-auto grid grid-cols-2 gap-6 px-4 text-center md:grid-cols-4">
          {[
            { value: loading ? "…" : error ? "—" : categoryCount.toLocaleString("hu-HU"), label: "Szakmakategória" },
            { value: loading ? "…" : error ? "—" : groups.length, label: "Kategóriacsoport" },
            { value: "0", label: "Nyilvános mesterprofil" },
            { value: "0", label: "Nyilvános munkahirdetés" },
          ].map(({ value, label }) => (
            <div key={label}><strong className="block text-4xl font-black">{value}</strong><span className="text-xs font-semibold uppercase tracking-wide text-blue-200">{label}</span></div>
          ))}
        </div>
      </section>
      <section className="bg-gradient-to-b from-slate-50 to-white py-14">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Munkabörze</span>
              <h2 className="mt-1 text-3xl font-black text-[#0f1f4a]">Friss munkalehetőségek</h2>
            </div>
            <Link href="/munkaborze" className="font-bold text-[#1e3a8a] hover:underline">Munkabörze megtekintése →</Link>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
            <Briefcase className="mx-auto mb-3 h-9 w-9 text-[#f97316]" />
            <h3 className="text-xl font-black text-[#0f1f4a]">Jelenleg nincsenek nyilvános munkahirdetések</h3>
            <p className="mt-2 text-slate-600">Az új munkák beküldése és megjelenítése átmenetileg szünetel.</p>
          </div>
        </div>
      </section>
      <HowItWorks paused />
      <section className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] px-5 py-16 text-white">
        <div className="mx-auto max-w-6xl text-center">
          <span className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">Csatlakozz te is!</span>
          <h2 className="mt-3 text-3xl font-black md:text-4xl">Kinek szól a Szakmester.hu?</h2>
          <p className="mt-3 text-blue-200">A nyilvános regisztrációk most szünetelnek; addig ismerje meg a lehetőségeket.</p>
          <div className="mt-9 grid gap-5 text-left md:grid-cols-3">
            {[
              { icon: Hammer, title: "Szakember vagyok", text: "Szakmáját és szolgáltatását mutathatja majd be a megrendelőknek." },
              { icon: Users, title: "Munkát keresek", text: "Munkakeresőként a megfelelő szakmához kapcsolódó lehetőségeket találhatja majd meg." },
              { icon: Briefcase, title: "Munkát adok fel", text: "Megrendelőként szakembert kereshet majd a feladathoz." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl bg-white p-7 text-[#0f1f4a] shadow-xl">
                <Icon className="mb-4 h-9 w-9 text-[#f97316]" />
                <h3 className="text-xl font-black">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                <span className="mt-5 inline-block text-sm font-bold text-[#1e3a8a]">Regisztráció átmenetileg szünetel</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-white px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Kiemelt mesterek</span>
          <h2 className="mt-1 text-3xl font-black text-[#0f1f4a]">Top 6 Szakmester</h2>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <Star className="mx-auto mb-3 h-9 w-9 text-[#f97316]" />
            <p className="font-bold text-[#0f1f4a]">Jelenleg nem jelenítünk meg mesterprofilokat.</p>
            <p className="mt-1 text-sm text-slate-600">A szakmakategóriák azonban változatlanul böngészhetők.</p>
          </div>
        </div>
      </section>
      <PricingTable paused />
      <section className="bg-[#0a1628] px-5 py-16 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">Biztosítási információk</span>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">Védett szakember = <span className="text-[#fbbf24]">sikeres vállalkozás</span></h2>
            <p className="mt-5 leading-7 text-blue-200">A megfelelő felelősségbiztosítás segíthet csökkenteni a szakmai munkával járó kockázatokat. Tájékozódjon a lehetőségekről, mielőtt dönt.</p>
            <div className="mt-7 flex flex-wrap gap-2 text-sm">
              {["Ház / lakás", "Vagyontárgyak", "Gépjármű", "Életbiztosítás", "Egészség"].map((name) => (
                <span key={name} className="rounded-full border border-white/20 bg-white/10 px-4 py-2">{name}</span>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/5 p-8">
            <Shield className="mb-5 h-10 w-10 text-[#fbbf24]" />
            <h3 className="text-2xl font-black">Ajánlatkérés szünetel</h3>
            <p className="mt-3 leading-7 text-blue-200">Az oldalon jelenleg nem fogadunk biztosítási ajánlatkérést. A kapcsolatfelvételi lehetőségeket a Kapcsolat oldalon találja.</p>
            <Link href="/kontakt" className="mt-6 inline-flex rounded-xl bg-[#f97316] px-6 py-3 font-bold text-white hover:bg-[#ea6c0a]">Kapcsolat →</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16" aria-labelledby="categories-heading">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="categories-heading" className="text-3xl font-black text-[#0f1f4a]">Szakmakategóriák</h2>
            <p className="mt-2 text-slate-600">Ismerje meg az oldalon megtalálható szakmákat.</p>
          </div>
          <Link href="/mesterségek" className="rounded-xl bg-[#1e3a8a] px-5 py-3 font-bold text-white hover:bg-[#0f1f4a]">
            Összes kategória →
          </Link>
        </div>
        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-800">A kategóriák betöltése sikertelen: {error}</p>}
        <div className="grid gap-5 md:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.label} href="/mesterségek" className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-md">
              <h3 className="text-xl font-black text-[#0f1f4a]">{group.label}</h3>
              <p className="mt-2 text-slate-600">{group.items.length} szakmakategória</p>
              <span className="mt-5 inline-block font-bold text-[#1e3a8a]">Megtekintés →</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-white px-5 py-14">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {[
            { title: "Rólunk", description: "Ismerje meg a Szakmester.hu célját.", href: "/rolunk" },
            { title: "Kapcsolat", description: "Elérhetőségeink és kapcsolatfelvétel.", href: "/kontakt" },
            { title: "Árjegyzék", description: "Tájékoztató a szolgáltatásokról.", href: "/arjegyzek" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="rounded-2xl border border-slate-200 p-7 hover:border-[#1e3a8a]">
              <h3 className="text-xl font-black text-[#0f1f4a]">{item.title}</h3>
              <p className="mt-2 text-slate-600">{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
      <div className="bg-[#0f1f4a] px-5 py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-12 gap-y-4 text-sm font-semibold">
          {[
            { icon: MapPin, text: "Magyarországi szakmakategóriák" },
            { icon: Wrench, text: "Szakmák szerinti böngészés" },
            { icon: Shield, text: "Tájékoztatás és kapcsolat" },
          ].map(({ icon: Icon, text }) => <span key={text} className="flex items-center gap-2"><Icon className="h-5 w-5 text-[#f97316]" />{text}</span>)}
        </div>
      </div>
    </div>
  );
}