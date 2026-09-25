import { Link } from "wouter";
import { HeroSlider } from "@/components/home/HeroSlider";
import { useCategoryGroups } from "@/lib/categories-live";
import { useSeo } from "@/hooks/useSeo";

export function InformationalHome() {
  const { groups } = useCategoryGroups();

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
        <p className="mt-1 text-sm">A szakmakategóriák és a tájékoztató oldalak továbbra is elérhetők.</p>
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
    </div>
  );
}