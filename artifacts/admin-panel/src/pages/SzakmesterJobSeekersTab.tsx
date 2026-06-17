import { useState, useEffect } from "react";
import { szApi, type SzJobSeeker } from "../lib/szakmester-api";

export default function SzakmesterJobSeekersTab() {
  const [seekers, setSeekers] = useState<SzJobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    szApi.getSeekers()
      .then(setSeekers)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(id: number) {
    await szApi.approveSeeker(id);
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a munkakeresőt?")) return;
    await szApi.deleteSeeker(id);
    load();
  }

  const filtered = seekers.filter((s) => {
    if (filter === "pending" && s.isApproved) return false;
    if (filter === "approved" && !s.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.specialty.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.county.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = seekers.filter((s) => !s.isApproved).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Munkát keresők</h2>
          {pendingCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">
              {pendingCount} várakozó
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-xs font-semibold">
            {seekers.length} összesen
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Keresés név, szakma, város..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 w-full sm:w-64"
          />
          <div className="flex gap-1">
            {(["all", "pending", "approved"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {f === "all" ? "Mind" : f === "pending" ? "Várakozó" : "Jóváhagyott"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nincs találat.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Szakma</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Város / Megye</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Típus</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Elérhetőség</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Állapot</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Regisztrált</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr
                    key={s.id}
                    className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold">{s.name}</div>
                      {s.birthYear && (
                        <div className="text-xs text-muted-foreground">{s.birthYear} ({new Date().getFullYear() - s.birthYear} év)</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{s.specialty}</span>
                      <div className="text-xs text-muted-foreground line-clamp-1 max-w-[160px]">{s.workHistory}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {s.city}<br />
                      <span className="text-xs">{s.county} megye</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        s.workType === "full"
                          ? "bg-blue-100 text-blue-700"
                          : s.workType === "part"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {s.workType === "full" ? "Teljes munkaidő" : s.workType === "part" ? "Részmunkaidő" : s.workType ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
                      {s.phone && <div>📞 {s.phone}</div>}
                      {s.email && <div>✉️ {s.email}</div>}
                      {s.whatsapp && <div>💬 WA: {s.whatsapp}</div>}
                      {s.viber && <div>📲 Viber: {s.viber}</div>}
                    </td>
                    <td className="px-4 py-3">
                      {s.isApproved ? (
                        <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">✓ Aktív</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-bold">⏳ Várakozó</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(s.createdAt).toLocaleDateString("hu-HU")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!s.isApproved && (
                          <button
                            onClick={() => void handleApprove(s.id)}
                            className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors"
                          >
                            Jóváhagy
                          </button>
                        )}
                        <button
                          onClick={() => void handleDelete(s.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors border border-red-200"
                        >
                          Töröl
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mt-4 text-xs text-muted-foreground text-right">
          {filtered.length} rekord megjelenítve
        </div>
      )}
    </div>
  );
}
