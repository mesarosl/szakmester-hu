import { CheckCircle, XCircle, Star, Zap, Crown } from "lucide-react";
import { Link } from "wouter";

const PLANS = [
  {
    id: "alap",
    icon: <Star className="w-6 h-6" />,
    name: "Alap",
    price: "Ingyenes",
    period: "",
    desc: "Induláshoz ideális — tedd fel a profilodat és légy megtalálható!",
    color: "#64748b",
    bg: "from-slate-600 to-slate-700",
    ring: "#e2e8f0",
    featured: false,
    cta: "Regisztrálok ingyen",
    ctaStyle: "border-2 border-slate-300 text-slate-700 hover:bg-slate-50",
    features: [
      { text: "1 szakma kategória", ok: true },
      { text: "Alap profil oldal", ok: true },
      { text: "Megjelenés a listában", ok: true },
      { text: "Kapcsolatfelvételi gomb", ok: true },
      { text: "Kiemelés a keresőben", ok: false },
      { text: "Több kategória", ok: false },
      { text: "Munkabörze értesítés", ok: false },
      { text: "Referencia fotók", ok: false },
      { text: "TOP pozíció a listában", ok: false },
      { text: "Banner hirdetés", ok: false },
    ],
  },
  {
    id: "premium",
    icon: <Zap className="w-6 h-6" />,
    name: "Prémium",
    price: "4.900",
    period: "Ft / hó",
    desc: "A legtöbbet választják — több munka, több ügyfél, több bevétel!",
    color: "#f97316",
    bg: "from-[#f97316] to-[#ea6c0a]",
    ring: "#fed7aa",
    featured: true,
    cta: "Prémium előfizetés",
    ctaStyle: "bg-[#f97316] hover:bg-[#ea6c0a] text-white shadow-lg shadow-orange-200",
    features: [
      { text: "3 szakma kategória", ok: true },
      { text: "Teljes profil oldal + fotók", ok: true },
      { text: "Kiemelés a keresőben", ok: true },
      { text: "Kapcsolatfelvételi gomb", ok: true },
      { text: "Kiemelés a keresőben", ok: true },
      { text: "Több kategória (3 db)", ok: true },
      { text: "Munkabörze értesítések", ok: true },
      { text: "5 referencia fotó", ok: true },
      { text: "TOP pozíció a listában", ok: false },
      { text: "Banner hirdetés", ok: false },
    ],
  },
  {
    id: "platina",
    icon: <Crown className="w-6 h-6" />,
    name: "Platina",
    price: "9.900",
    period: "Ft / hó",
    desc: "Maximum láthatóság — Te leszel az első, akit megtalálnak!",
    color: "#7c3aed",
    bg: "from-[#7c3aed] to-[#6d28d9]",
    ring: "#ddd6fe",
    featured: false,
    cta: "Platina előfizetés",
    ctaStyle: "bg-[#7c3aed] hover:bg-[#6d28d9] text-white shadow-lg shadow-violet-200",
    features: [
      { text: "Korlátlan kategória", ok: true },
      { text: "Prémium profil + videó", ok: true },
      { text: "Kiemelés a keresőben", ok: true },
      { text: "Kapcsolatfelvételi gomb", ok: true },
      { text: "Kiemelés a keresőben", ok: true },
      { text: "Korlátlan kategória", ok: true },
      { text: "Azonnali munkabörze push", ok: true },
      { text: "20 referencia fotó", ok: true },
      { text: "TOP #1 pozíció", ok: true },
      { text: "Banner hirdetés a főoldalon", ok: true },
    ],
  },
];

export function PricingTable({ paused = false }: { paused?: boolean }) {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Szakmester Csomagok
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Válassza ki a megfelelő csomagot!
          </h2>
          <p className="text-gray-500 mt-2 max-w-lg mx-auto text-sm">
            {paused ? "A csomagok tájékoztató jellegűek; új profil és előfizetés jelenleg nem igényelhető." : "Regisztráljon és kerüljön rá Magyarország legkeresettebb szakember-portáljára"}
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl overflow-hidden flex flex-col transition-transform hover:-translate-y-1 duration-300 ${
                plan.featured
                  ? "shadow-2xl shadow-orange-100 ring-2 ring-[#f97316]"
                  : "shadow-md"
              }`}
              style={{ border: `1.5px solid ${plan.ring}` }}
            >
              {/* Featured badge */}
               {plan.featured && !paused && (
                <div className="absolute top-0 left-0 right-0 flex justify-center">
                  <div className="bg-[#f97316] text-white text-[11px] font-black px-4 py-1 rounded-b-xl uppercase tracking-widest shadow">
                    ⭐ Legnépszerűbb
                  </div>
                </div>
              )}

              {/* Header */}
              <div className={`bg-gradient-to-br ${plan.bg} px-6 pt-${plan.featured ? "10" : "6"} pb-6 text-white`}
                   style={{ paddingTop: plan.featured ? "2.5rem" : "1.5rem" }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    {plan.icon}
                  </div>
                  <span className="font-black text-xl">{plan.name}</span>
                </div>
                <div className="flex items-end gap-1 mb-1">
                  {plan.price === "Ingyenes" ? (
                    <span className="text-4xl font-black">Ingyenes</span>
                  ) : (
                    <>
                      <span className="text-4xl font-black">{plan.price}</span>
                      <span className="text-white/70 text-sm mb-1">{plan.period}</span>
                    </>
                  )}
                </div>
                <p className="text-white/80 text-xs leading-relaxed mt-1">{paused ? "Tájékoztató a csomag tartalmáról. Jelenleg nem igényelhető." : plan.desc}</p>
              </div>

              {/* Features list */}
              <div className="bg-white flex-1 px-6 py-5">
                <ul className="space-y-3">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm">
                      {f.ok ? (
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-gray-300 shrink-0" />
                      )}
                      <span className={f.ok ? "text-gray-800" : "text-gray-400 line-through"}>
                        {f.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
               <div className="bg-white px-6 pb-6">
                 {paused ? (
                   <div className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 text-center text-sm font-bold text-slate-500">
                     Igénylés átmenetileg szünetel
                   </div>
                 ) : (
                   <Link href="/hirdetesfeladasa">
                     <button className={`w-full py-3 rounded-xl font-black text-sm transition-all ${plan.ctaStyle}`}>
                       {plan.cta} →
                     </button>
                   </Link>
                 )}
               </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-400 text-xs mt-8">
           {paused ? "A fenti csomagok nem rendelhetők meg a szünet alatt." : <>Az árak nettó árak, ÁFA-t nem tartalmaznak. Éves előfizetésnél 2 hónap ajándék! &nbsp;·&nbsp;<a href="#" className="text-[#1e3a8a] font-semibold hover:underline">Részletes feltételek</a></>}
        </p>
      </div>
    </section>
  );
}
