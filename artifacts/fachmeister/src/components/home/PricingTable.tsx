import { CheckCircle, XCircle, Star, Zap, Crown } from "lucide-react";
import { Link, useLocation } from "wouter";
import { countryPath } from "@/lib/country-routes";

const PLANS = [
  {
    id: "basis",
    icon: <Star className="w-6 h-6" />,
    name: "Basis",
    price: "Kostenlos",
    period: "",
    desc: "Ideal zum Starten — erstellen Sie Ihr Profil und werden Sie gefunden!",
    color: "#64748b",
    bg: "from-slate-600 to-slate-700",
    ring: "#e2e8f0",
    featured: false,
    cta: "Kostenlos registrieren",
    ctaStyle: "border-2 border-slate-300 text-slate-700 hover:bg-slate-50",
    features: [
      { text: "1 Berufskategorie", ok: true },
      { text: "Basis-Profilseite", ok: true },
      { text: "Erscheinen in der Liste", ok: true },
      { text: "Kontakt-Button", ok: true },
      { text: "Hervorhebung in der Suche", ok: false },
      { text: "Mehrere Kategorien", ok: false },
      { text: "Jobbörse-Benachrichtigung", ok: false },
      { text: "Referenzfotos", ok: false },
      { text: "TOP-Position in der Liste", ok: false },
      { text: "Banner-Werbung", ok: false },
    ],
  },
  {
    id: "premium",
    icon: <Zap className="w-6 h-6" />,
    name: "Premium",
    price: "39",
    period: "€ / Monat",
    desc: "Am beliebtesten — mehr Aufträge, mehr Kunden, mehr Umsatz!",
    color: "#f97316",
    bg: "from-[#f97316] to-[#ea6c0a]",
    ring: "#fed7aa",
    featured: true,
    cta: "Premium abonnieren",
    ctaStyle: "bg-[#f97316] hover:bg-[#ea6c0a] text-white shadow-lg shadow-orange-200",
    features: [
      { text: "3 Berufskategorien", ok: true },
      { text: "Vollständiges Profil + Fotos", ok: true },
      { text: "Hervorhebung in der Suche", ok: true },
      { text: "Kontakt-Button", ok: true },
      { text: "Hervorhebung (Priorität)", ok: true },
      { text: "Mehrere Kategorien (3 Stk.)", ok: true },
      { text: "Jobbörse-Benachrichtigungen", ok: true },
      { text: "5 Referenzfotos", ok: true },
      { text: "TOP-Position in der Liste", ok: false },
      { text: "Banner-Werbung", ok: false },
    ],
  },
  {
    id: "platin",
    icon: <Crown className="w-6 h-6" />,
    name: "Platin",
    price: "79",
    period: "€ / Monat",
    desc: "Maximale Sichtbarkeit — Sie werden als Erster gefunden!",
    color: "#7c3aed",
    bg: "from-[#7c3aed] to-[#6d28d9]",
    ring: "#ddd6fe",
    featured: false,
    cta: "Platin abonnieren",
    ctaStyle: "bg-[#7c3aed] hover:bg-[#6d28d9] text-white shadow-lg shadow-violet-200",
    features: [
      { text: "Unbegrenzte Kategorien", ok: true },
      { text: "Premium-Profil + Video", ok: true },
      { text: "Hervorhebung in der Suche", ok: true },
      { text: "Kontakt-Button", ok: true },
      { text: "Prioritäts-Hervorhebung", ok: true },
      { text: "Firmenlogo im Profil", ok: true },
      { text: "Sofortige Jobbörse-Push", ok: true },
      { text: "20 Referenzfotos", ok: true },
      { text: "TOP #1 Position", ok: true },
      { text: "Banner-Werbung auf der Startseite", ok: true },
    ],
  },
];

export function PricingTable() {
  const [location] = useLocation();
  const country = location.startsWith("/at") ? "at" : location.startsWith("/de") ? "de" : null;
  const countryInfoPath = country ? countryPath(country, "/info") : null;
  const ctaPath = countryInfoPath ?? "/inserat-aufgeben";

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Fachmeister-Pakete
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Wählen Sie das passende Paket!
          </h2>
          <p className="text-gray-500 mt-2 max-w-lg mx-auto text-sm">
            Registrieren Sie sich und erscheinen Sie auf dem größten Handwerkerportal Österreichs &amp; Deutschlands
          </p>
        </div>

        {countryInfoPath && (
          <div className="mx-auto mb-8 max-w-5xl rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950" role="status">
            <strong>Hinweis für {country === "at" ? "Österreich" : "Deutschland"}:</strong> Öffentliche Registrierungen und Buchungen sind derzeit pausiert. Die angezeigten Pakete und Funktionen bleiben zur Information sichtbar; Details und Preise bitte vor einer Buchung bestätigen.
            {" "}<Link href={countryInfoPath} className="font-bold underline underline-offset-2">Länderstatus ansehen</Link>
          </div>
        )}

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl overflow-hidden flex flex-col shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                plan.featured ? "scale-[1.03]" : ""
              }`}
              style={{ boxShadow: plan.featured ? `0 0 0 4px ${plan.ring}` : undefined }}
            >
              {/* Plan header */}
              <div className={`bg-gradient-to-br ${plan.bg} p-6 text-white`}>
                {plan.featured && (
                  <div className="inline-block bg-white/20 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
                    ⭐ Beliebtestes Paket
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    {plan.icon}
                  </div>
                  <div>
                    <div className="font-black text-xl">{plan.name}</div>
                    <div className="text-white/70 text-xs">{plan.desc}</div>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">{plan.price}</span>
                  {plan.period && <span className="text-white/70 text-sm">{plan.period}</span>}
                </div>
              </div>

              {/* Features */}
              <div className="bg-white flex-1 px-6 py-5">
                <ul className="space-y-2.5">
                  {plan.features.map((f, i) => (
                    <li key={`${plan.id}-${i}`} className="flex items-center gap-2.5 text-sm">
                      {f.ok ? (
                        <CheckCircle className="w-4 h-4 shrink-0" style={{ color: plan.color }} />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 text-gray-300" />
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
                <Link href={ctaPath}>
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
          Alle Preise sind Nettopreise, MwSt. nicht enthalten. Bei Jahresabonnement 2 Monate gratis! &nbsp;·&nbsp;
          <a href="/agb" className="text-[#1e3a8a] font-semibold hover:underline">Ausführliche Bedingungen</a>
        </p>
      </div>
    </section>
  );
}