import { CheckCircle, XCircle, Star, Zap, Crown } from "lucide-react";
import { Link } from "wouter";

const PLANS = [
  {
    id: "osnovna",
    icon: <Star className="w-6 h-6" />,
    name: "Osnovna",
    price: "Besplatno",
    period: "",
    desc: "Idealno za početak — postavi profil i budi pronađen!",
    color: "#64748b",
    bg: "from-slate-600 to-slate-700",
    ring: "#e2e8f0",
    featured: false,
    cta: "Registriram se besplatno",
    ctaStyle: "border-2 border-slate-300 text-slate-700 hover:bg-slate-50",
    features: [
      { text: "1 kategorija zanata", ok: true },
      { text: "Osnovna stranica profila", ok: true },
      { text: "Prikaz na listi", ok: true },
      { text: "Gumb za kontakt", ok: true },
      { text: "Isticanje u tražilici", ok: false },
      { text: "Više kategorija", ok: false },
      { text: "Obavijesti Burze rada", ok: false },
      { text: "Referentne fotografije", ok: false },
      { text: "TOP pozicija na listi", ok: false },
      { text: "Banner oglas", ok: false },
    ],
  },
  {
    id: "premium",
    icon: <Zap className="w-6 h-6" />,
    name: "Premium",
    price: "9,90",
    period: "€ / mj.",
    desc: "Najpopularniji odabir — više posla, više klijenata, više prihoda!",
    color: "#f97316",
    bg: "from-[#f97316] to-[#ea6c0a]",
    ring: "#fed7aa",
    featured: true,
    cta: "Premium pretplata",
    ctaStyle: "bg-[#f97316] hover:bg-[#ea6c0a] text-white shadow-lg shadow-orange-200",
    features: [
      { text: "3 kategorije zanata", ok: true },
      { text: "Puni profil + fotografije", ok: true },
      { text: "Isticanje u tražilici", ok: true },
      { text: "Gumb za kontakt", ok: true },
      { text: "Isticanje u tražilici", ok: true },
      { text: "Više kategorija (3 kom.)", ok: true },
      { text: "Obavijesti Burze rada", ok: true },
      { text: "5 referentnih fotografija", ok: true },
      { text: "TOP pozicija na listi", ok: false },
      { text: "Banner oglas", ok: false },
    ],
  },
  {
    id: "platina",
    icon: <Crown className="w-6 h-6" />,
    name: "Platina",
    price: "19,90",
    period: "€ / mj.",
    desc: "Maksimalna vidljivost — Ti si prvi kojeg pronalaze!",
    color: "#7c3aed",
    bg: "from-[#7c3aed] to-[#6d28d9]",
    ring: "#ddd6fe",
    featured: false,
    cta: "Platina pretplata",
    ctaStyle: "bg-[#7c3aed] hover:bg-[#6d28d9] text-white shadow-lg shadow-violet-200",
    features: [
      { text: "Neograničene kategorije", ok: true },
      { text: "Premium profil + video", ok: true },
      { text: "Isticanje u tražilici", ok: true },
      { text: "Gumb za kontakt", ok: true },
      { text: "Isticanje u tražilici", ok: true },
      { text: "Neograničene kategorije", ok: true },
      { text: "Trenutne push obavijesti", ok: true },
      { text: "20 referentnih fotografija", ok: true },
      { text: "TOP #1 pozicija", ok: true },
      { text: "Banner oglas na naslovnici", ok: true },
    ],
  },
];

export function PricingTable() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Paketi za majstore
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Odaberite pravi paket!
          </h2>
          <p className="text-gray-500 mt-2 max-w-lg mx-auto text-sm">
            Registrirajte se i budite vidljivi na #1 portalu za majstore na Balkanu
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
              {plan.featured && (
                <div className="absolute top-0 left-0 right-0 flex justify-center">
                  <div className="bg-[#f97316] text-white text-[11px] font-black px-4 py-1 rounded-b-xl uppercase tracking-widest shadow">
                    ⭐ Najpopularniji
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
                  {plan.price === "Besplatno" ? (
                    <span className="text-4xl font-black">Besplatno</span>
                  ) : (
                    <>
                      <span className="text-4xl font-black">{plan.price}</span>
                      <span className="text-white/70 text-sm mb-1">{plan.period}</span>
                    </>
                  )}
                </div>
                <p className="text-white/80 text-xs leading-relaxed mt-1">{plan.desc}</p>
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
                <Link href="/objavi-oglas">
                  <button className={`w-full py-3 rounded-xl font-black text-sm transition-all ${plan.ctaStyle}`}>
                    {plan.cta} →
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-400 text-xs mt-8">
          Cijene su bez PDV-a. Uz godišnju pretplatu 2 mjeseca gratis! &nbsp;·&nbsp;
          <a href="#" className="text-[#1e3a8a] font-semibold hover:underline">Detaljinji uvjeti</a>
        </p>
      </div>
    </section>
  );
}
