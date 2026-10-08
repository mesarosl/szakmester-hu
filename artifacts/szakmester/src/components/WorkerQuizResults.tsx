export type WorkerQuizResult = {
  category: string;
  title: string;
  correct: number;
  count: number;
  percent: number;
  completedAt: string;
};

export function WorkerQuizResults({ results }: { results?: WorkerQuizResult[] }) {
  const valid = Array.isArray(results) ? results.filter((r) => typeof r.title === "string"
    && r.count === 35 && Number.isInteger(r.correct) && r.correct >= 0 && r.correct <= 35
    && Number.isFinite(new Date(r.completedAt).getTime())) : [];
  if (!valid.length) return null;
  return <section className="mt-4 border-t border-slate-200 pt-3" aria-label="Önkéntesen megosztott gyakorlótesztek">
    <h4 className="text-sm font-semibold">Önkéntesen megosztott gyakorlótesztek</h4>
    {valid.map((result, index) => <p className="worker-search__card-copy" key={`${result.category}-${result.completedAt}-${index}`}>
      {result.title} – {(Math.round(result.correct / 35 * 10000) / 100).toLocaleString("hu-HU", { maximumFractionDigits: 2 })}%
      {" · "}{result.correct}/35{" · "}{new Date(result.completedAt).toLocaleDateString("hu-HU")}
    </p>)}
    <p className="text-xs text-slate-500">Online gyakorlóteszt eredménye; nem hitelesített vizsga vagy alkalmassági bizonyítvány.</p>
  </section>;
}
