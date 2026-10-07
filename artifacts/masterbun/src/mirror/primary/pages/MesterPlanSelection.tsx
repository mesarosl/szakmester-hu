import { Check, Info } from "lucide-react";
import type { PricingPlan } from "@/mirror/primary/components/home/PricingOverview";

export type RequestedPlan = "minimalista" | "profi" | "maximalista";
export type RequestedExtra = "kiemelt-megjelenes" | "mesterhirdetotabla" | "hataron-tuli-megjelenes";

export const EXTRA_OPTIONS: { key: RequestedExtra; label: string }[] = [
  { key: "kiemelt-megjelenes", label: "Kiemelt megjelenés" },
  { key: "mesterhirdetotabla", label: "Mesterhirdetőtábla" },
  { key: "hataron-tuli-megjelenes", label: "Határon túli megjelenés" },
];

export function PlanSelection({ plans, value, onChange, previewSample = false }: {
  plans: PricingPlan[];
  value: RequestedPlan | null;
  onChange: (plan: RequestedPlan) => void;
  previewSample?: boolean;
}) {
  return (
    <section aria-labelledby="plan-heading">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b84e0b]">03 / Csomagigény</p>
      <h2 id="plan-heading" className="mt-2 text-2xl font-bold tracking-tight text-[#0f1f4a] sm:text-3xl">Melyik csomagot kéred elbírálásra?</h2>
      <p className="mt-3 text-sm leading-6 text-[#526079]">{previewSample ? "Válassz egyet a mintacsomagok közül az előnézet kipróbálásához. Ezek nem élő ajánlatok, és nem küldhetsz be kérelmet." : "Válassz egyet az élő tájékoztatóban szereplő csomagok közül. A választás csak igénylés: nem jelent vásárlást, aktiválást vagy jogosultságot."}</p>
      <div className="mt-6 space-y-3" role="radiogroup" aria-label="Igényelt csomag">
        {plans.map((plan) => {
          const slug = plan.slug as RequestedPlan;
          const checked = value === slug;
          return (
            <label key={slug} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-[#f97316] focus-within:ring-offset-2 sm:p-5 ${checked ? "border-[#e96b16] bg-[#fff3e8]" : "border-[#d8dfeb] bg-[#fbfaf6] hover:border-[#e96b16]"}`}>
              <input type="radio" name="requestedPlan" value={slug} checked={checked} onChange={() => onChange(slug)} className="mt-1 h-5 w-5 shrink-0 accent-[#e96b16]" data-testid={`input-plan-${slug}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-[#0f1f4a]">{plan.name}</span>
                <span className="mt-1 block text-sm leading-6 text-[#526079]">{plan.description}</span>
                <span className="mt-3 block text-xs font-semibold text-[#a9490a]">{plan.features.length} tájékoztatóban szereplő lehetőség · részletek a következő lépésben</span>
              </span>
              <span aria-hidden="true" className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${checked ? "bg-[#e96b16] text-white" : "border border-[#c7cfdb] text-transparent"}`}><Check size={16} /></span>
            </label>
          );
        })}
      </div>
      <p className="mt-5 flex gap-2 rounded-xl bg-[#e8edf6] p-4 text-sm leading-6 text-[#20365e]"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />A csomag tartalma és feltételei adminisztrátori elbírálástól függenek. Ezen az oldalon nincs fizetés.</p>
    </section>
  );
}

export function RequestReview({ plan, extras, onExtrasChange, previewSample = false }: {
  plan: PricingPlan;
  extras: RequestedExtra[];
  onExtrasChange: (extras: RequestedExtra[]) => void;
  previewSample?: boolean;
}) {
  return (
    <section aria-labelledby="review-heading">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b84e0b]">04 / Áttekintés</p>
      <h2 id="review-heading" className="mt-2 text-2xl font-bold tracking-tight text-[#0f1f4a] sm:text-3xl">{previewSample ? "Így nézne ki az áttekintés" : "Ezt az igényt küldenéd be"}</h2>
      <p className="mt-3 text-sm leading-6 text-[#526079]">{previewSample ? "Mintacsomagot nézel. A jelölések csak az előnézetben láthatók: nem mentjük és nem küldjük el őket." : "Nézd át a csomagot és jelöld, ha az alábbi külön lehetőségek is érdekelnek. Semmi nem aktiválódik automatikusan."}</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#d8dfeb] bg-[#fbfaf6]">
        <div className="border-b border-[#d8dfeb] bg-[#e8edf6] p-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#a9490a]">{previewSample ? "Mintacsomag · előnézet" : "Igényelt csomag"}</span>
          <h3 className="mt-1 text-xl font-bold text-[#0f1f4a]">{plan.name}</h3>
          <p className="mt-1 text-sm text-[#526079]">{plan.description}</p>
        </div>
        <div className="p-5">
          <p className="text-sm font-bold text-[#0f1f4a]">A választott csomag tájékoztatójában szerepel:</p>
          <ul className="mt-3 space-y-3">
            {plan.features.map((feature, index) => <li key={`${plan.slug}-${index}`} className="flex items-start gap-2 text-sm leading-6 text-[#34435c]"><Check size={17} className="mt-1 shrink-0 text-[#b84e0b]" aria-hidden="true" />{feature}</li>)}
          </ul>
        </div>
      </div>
      <fieldset className="mt-7">
        <legend className="text-base font-bold text-[#0f1f4a]">Külön érdeklődés <span className="font-normal text-[#526079]">(opcionális)</span></legend>
        <p className="mt-1 text-sm leading-6 text-[#526079]">Ezek nem a csomag automatikus részei. A jelölés kizárólag adminisztrátori egyeztetésre szóló kérés, nem megrendelés vagy hozzáférés.</p>
        <div className="mt-4 space-y-2">
          {EXTRA_OPTIONS.map(({ key, label }) => (
            <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[#d8dfeb] bg-[#fbfaf6] px-4 py-3 text-sm font-semibold text-[#20365e] focus-within:ring-2 focus-within:ring-[#f97316]">
              <input type="checkbox" checked={extras.includes(key)} onChange={(e) => onExtrasChange(e.target.checked ? [...extras, key] : extras.filter((x) => x !== key))} className="h-5 w-5 shrink-0 accent-[#e96b16]" data-testid={`input-extra-${key}`} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-6 rounded-xl border-l-4 border-[#e96b16] bg-[#fff3e8] p-4 text-sm leading-6 text-[#6f350d]">{previewSample ? "Ez csak kipróbálható előnézet. A mintaadatok nem kerülnek beküldésre; semmi nem aktiválódik." : "Beküldés után a profiladatokat és az igényeket ellenőrizzük. A beküldés nem indít előfizetést, és nem garantál megjelenést."}</p>
    </section>
  );
}