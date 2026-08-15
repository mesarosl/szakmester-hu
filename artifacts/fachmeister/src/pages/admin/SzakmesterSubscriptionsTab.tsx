import { useState, useEffect } from "react";
import { szApi, type SzSubscription } from "../../lib/api";

function formatDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("hu-HU");
}

function formatHuf(n: number | null) {
  if (!n) return "—";
  return n.toLocaleString("hu-HU") + " Ft";
}

function daysLeft(endDate: string) {
  const diff = Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
  return diff;
}

export default function SzakmesterSubscriptionsTab() {
  const [subs, setSubs] = useState<SzSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [markForm, setMarkForm] = useState<{ amountHuf: string; notes: string }>({ amountHuf: "", notes: "" });
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    szApi.getSubscriptions()
      .then(setSubs)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleMarkPaid(id: number) {
    const amountHuf = Number(markForm.amountHuf) || undefined;
    await szApi.markSubscriptionPaid(id, { amountHuf, notes: markForm.notes || undefined });
    setMarkingId(null);
    setMarkForm({ amountHuf: "", notes: "" });
    load();
  }

  const filtered = subs.filter((s) => {
    if (filter === "paid" && !s.isPaid) return false;
    if (filter === "unpaid" && s.isPaid) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (s.userEmail ?? "").toLowerCase().includes(q) ||
        (s.userName ?? "").toLowerCase().includes(q) ||
        (s.companyName ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPaid = subs.filter((s) => s.isPaid).reduce((acc, s) => acc + (s.amountHuf ?? 0), 0);
  const pendingCount = subs.filter((s) => !s.isPaid).length;
  const activeCount = subs.filter((s) => s.isPaid && daysLeft(s.endDate) > 0).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">
          Előfizetések <span className="text-muted-foreground font-normal text-base">({subs.length})</span>
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            placeholder="Keresés..."
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
          >
            <option value="all">Mind</option>
            <option value="paid">Fizetve</option>
            <option value="unpaid">Fizetetlen</option>
          </select>
          <button onClick={load} className="px-3 py-2 text-sm rounded-lg border border-border hover:bg-accent transition-colors">
            ↺ Frissít
          </button>
        </div>
      </div>

      {/* Stat kártyák */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-black text-green-600">{totalPaid.toLocaleString("hu-HU")} Ft</p>
          <p className="text-xs text-muted-foreground mt-1">Összes bevétel</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-black text-primary">{activeCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Aktív előfizetés</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-black text-orange-500">{pendingCount}</p>
          <p className="text-xs text-muted-foreground mt-1">Fizetésre vár</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-black">{subs.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Összes</p>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
        </div>
      )}
      {error && <div className="text-destructive text-center py-8">{error}</div>}

      {!loading && !error && (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-4 py-3 text-left font-semibold">Felhasználó</th>
                <th className="px-4 py-3 text-left font-semibold">Csomag</th>
                <th className="px-4 py-3 text-left font-semibold">Időszak</th>
                <th className="px-4 py-3 text-left font-semibold">Státusz</th>
                <th className="px-4 py-3 text-left font-semibold">Összeg</th>
                <th className="px-4 py-3 text-left font-semibold">Megjegyzés</th>
                <th className="px-4 py-3 text-right font-semibold">Műveletek</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-muted-foreground">Nincs találat</td>
                </tr>
              )}
              {filtered.map((s) => {
                const left = daysLeft(s.endDate);
                const isExpired = left <= 0;
                return (
                  <>
                    <tr key={s.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold">{s.userName ?? "—"}</div>
                        <div className="text-xs text-muted-foreground">{s.userEmail}</div>
                        {s.companyName && (
                          <div className="text-xs text-blue-600 font-medium">{s.companyName}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold">{s.packageDays} nap</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div>{formatDate(s.startDate)} →</div>
                        <div>{formatDate(s.endDate)}</div>
                        {s.isPaid && (
                          <div className={`mt-1 font-bold ${isExpired ? "text-red-500" : left <= 7 ? "text-orange-500" : "text-green-600"}`}>
                            {isExpired ? "Lejárt" : `${left} nap van hátra`}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {s.isPaid ? (
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                            ✓ Fizetve
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded-full">
                            ⏳ Fizetetlen
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-green-700">
                        {formatHuf(s.amountHuf)}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px] truncate">
                        {s.notes ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!s.isPaid && (
                          <button
                            onClick={() => { setMarkingId(s.id); setMarkForm({ amountHuf: "", notes: "" }); }}
                            className="text-xs bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                          >
                            💰 Fizetve jelöl
                          </button>
                        )}
                        {s.isPaid && s.paidAt && (
                          <span className="text-xs text-muted-foreground">{formatDate(s.paidAt)}</span>
                        )}
                      </td>
                    </tr>
                    {markingId === s.id && (
                      <tr key={`mark-${s.id}`} className="bg-green-50 border-b border-green-200">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="flex flex-wrap items-end gap-3">
                            <div>
                              <label className="text-xs font-bold block mb-1">Összeg (Ft)</label>
                              <input
                                type="number"
                                placeholder="pl. 4900"
                                className="rounded-lg border border-border bg-white px-3 py-2 text-sm w-32"
                                value={markForm.amountHuf}
                                onChange={(e) => setMarkForm((f) => ({ ...f, amountHuf: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="text-xs font-bold block mb-1">Megjegyzés</label>
                              <input
                                type="text"
                                placeholder="pl. Banki utalás, kézpénz..."
                                className="rounded-lg border border-border bg-white px-3 py-2 text-sm w-56"
                                value={markForm.notes}
                                onChange={(e) => setMarkForm((f) => ({ ...f, notes: e.target.value }))}
                              />
                            </div>
                            <button
                              onClick={() => void handleMarkPaid(s.id)}
                              className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                              ✓ Megerősít
                            </button>
                            <button
                              onClick={() => setMarkingId(null)}
                              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                              Mégse
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
