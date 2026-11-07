import { useEffect, useState } from "react";
import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";

export type PricingPlan = {
  name: string;
  slug: string;
  description: string;
  price?: string;
  features: string[];
  metaTitle: string;
  metaDescription: string;
};

type PricingData = { plans: PricingPlan[]; lucky: PricingPlan };
const icons = [ShieldCheck, Sparkles, Crown];
const cards = [
  "border-slate-200 bg-white",
  "border-orange-400 bg-white shadow-xl shadow-orange-100",
  "border-amber-200 bg-white",
];

function validPlan(plan: unknown): plan is PricingPlan {
  if (!plan || typeof plan !== "object") return false;
  const item = plan as Record<string, unknown>;
  return typeof item.name === "string" && typeof item.slug === "string" &&
    typeof item.description === "string" && Array.isArray(item.features) &&
    item.features.every((feature: unknown) => typeof feature === "string");
}

function validPricing(value: unknown): value is PricingData {
  if (!value || typeof value !== "object" || !("plans" in value) || !Array.isArray(value.plans) || value.plans.length !== 3) return false;
  return value.plans.every(validPlan) && "lucky" in value && validPlan(value.lucky);
}

export function usePricing() {
  const [data, setData] = useState<PricingData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}php/pricing.php`, { cache: "no-store" });
        if (!res.ok) throw new Error("Pricing unavailable");
        const result: unknown = await res.json();
        if (!validPricing(result)) throw new Error("Invalid pricing");
        if (active) setData(result);
      } catch {
        try {
          const res = await fetch(`${import.meta.env.BASE_URL}data/pricing-default.json`, { cache: "no-store" });
          if (!res.ok) throw new Error("Default pricing unavailable");
          const result: unknown = await res.json();
          if (!validPricing(result)) throw new Error("Invalid default pricing");
          if (active) {
            setData(result);
            if (!import.meta.env.DEV) setError(true);
          }
        } catch {
          if (active) setError(true);
        }
      }
    };
    void load();
    return () => { active = false; };
  }, []);
  return { data, error };
}

function RecommendMaster() {
  return <div data-community-suggestions="" />;
}

export function PricingOverview({ heading = "Szakmester csomagok", paused: _paused = true }: { heading?: string; paused?: boolean }) {
  const { data, error } = usePricing();
  return (
    <section aria-label="Szakmester csomagok">
      <div className="mb-9 text-center">
        <span className="text-xs font-black uppercase tracking-widest text-[#ea580c]">Árjegyzék</span>
        <h2 className="mt-2 text-3xl font-black text-[#0f1f4a] md:text-4xl">{heading}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">A rögzített csomagleírások és a csomagokhoz tartozó lehetőségek. A regisztráció szünete nem teszi elérhetetlenné ezt a tájékoztatót.</p>
      </div>
      {error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-amber-900">Az élő árlista jelenleg nem tölthető be. Az alapértelmezett tájékoztatót mutatjuk.</p>}
      {!data ? <p className="text-center text-slate-600">Csomagok betöltése…</p> : (
        <div className="grid gap-5 md:grid-cols-4" data-package-grid="">
          {data.plans.map((plan, index) => {
            const Icon = icons[index];
            return (
              <article key={plan.slug} data-testid={`card-package-${plan.slug}`} className={`rounded-none border-2 p-7 text-[#0f1f4a] ${cards[index]}`}>
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${index === 1 ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-[#0f1f4a]"}`}>
                  <Icon aria-hidden="true" className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-black">{plan.name}</h3>
                <p className="mt-3 min-h-12 leading-relaxed text-slate-600">{plan.description}</p>
                {plan.price && <p data-package-price className="mt-5 text-3xl font-black text-[#0f1f4a]">{plan.price}</p>}
                <p className="mt-6 text-xs font-black uppercase tracking-widest text-orange-600">A csomag tartalma</p>
                <ul className="mt-3 space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={`${plan.slug}-${featureIndex}`} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />{feature}
                    </li>
                  ))}
                </ul>
                {(plan.slug === "profi" || plan.slug === "maximalista") && (
                  <p data-package-information="" className="hu-plan-entitlement">
                    <strong>Külön jogosultság · Szakember hirdetések</strong>
                    {plan.slug === "profi" ? "Legfeljebb 3 aktív mesterhirdetés egyszerre." : "Legfeljebb 15 aktív mesterhirdetés egyszerre."}
                  </p>
                )}
              </article>
            );
          })}
          <article
            data-package-hu-trial=""
            data-testid="card-package-profi-trial-information"
            className="rounded-none border-2 p-7"
          >
            <h3 className="text-2xl font-black">Hat hónap Profi ajándék</h3>
            <span className="hu-trial-mark">Próbálja ki, aztán döntsön</span>
            <p className="mt-3 leading-relaxed">
              Az első 600 magyarországi mesternek a jóváhagyás és aktiválás után 6 hónapig ajándék a Profi csomag.
            </p>
            <div className="hu-trial-points">
              <p>A próba után Ön választhat: Minimalista, Profi vagy Maximalista csomagot.</p>
              <p>Nincs automatikus fizetős megújulás.</p>
            </div>
          </article>
        </div>
      )}
      <RecommendMaster />
    </section>
  );
}