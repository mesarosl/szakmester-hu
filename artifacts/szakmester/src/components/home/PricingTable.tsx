import { PricingOverview } from "./PricingOverview";

export function PricingTable({ paused = false }: { paused?: boolean }) {
  return (
    <div className="bg-slate-50 py-16">
      <div className="container mx-auto max-w-6xl px-4">
        <PricingOverview heading="Válassza ki a megfelelő csomagot!" paused={paused} />
      </div>
    </div>
  );
}