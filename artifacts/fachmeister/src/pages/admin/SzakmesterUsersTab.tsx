import { useState, useEffect } from "react";
import { szApi, type SzUser } from "../../lib/api";

export default function SzakmesterUsersTab() {
  const [users, setUsers] = useState<SzUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "mester" | "worker">("all");

  function load() {
    setLoading(true);
    szApi.getUsers()
      .then(setUsers)
      .catch(() => setError("Betöltési hiba"))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleToggleActive(u: SzUser) {
    await szApi.updateUser(u.id, { isActive: !u.isActive });
    load();
  }

  async function handleVerify(u: SzUser) {
    await szApi.updateUser(u.id, { isVerified: true });
    load();
  }

  const filtered = users.filter((u) => {
    if (filter !== "all" && u.role !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        u.email.toLowerCase().includes(q) ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        (u.companyName ?? "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("hu-HU");
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Felhasználók <span className="text-muted-foreground font-normal text-base">({users.length})</span></h2>
        <div className="flex items-center gap-2">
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
            onChange={(e) => setFilter(e.target.value as "all" | "mester" | "worker")}
          >
            <option value="all">Összes</option>
            <option value="mester">Mesterek</option>
            <option value="worker">Munkakeresők</option>
          </select>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Nincs megjeleníthető felhasználó.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Név / Cég</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">E-mail</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Szerepkör</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Megye</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Regisztrálva</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Státusz</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Műveletek</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, idx) => (
                  <tr key={u.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/10"}`}>
                    <td className="px-4 py-3 text-muted-foreground">{u.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{u.firstName} {u.lastName}</div>
                      {u.companyName && <div className="text-xs text-muted-foreground">{u.companyName}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === "mester" ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"}`}>
                        {u.role === "mester" ? "👷 Mester" : u.role === "worker" ? "🔍 Munkakereső" : u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{u.county ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${u.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {u.isActive ? "Aktív" : "Inaktív"}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${u.isVerified ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-600"}`}>
                          {u.isVerified ? "✓ Verifikált" : "⏳ Nem verifikált"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {!u.isVerified && (
                          <button
                            onClick={() => void handleVerify(u)}
                            className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold hover:bg-blue-200"
                          >
                            Verifikálás
                          </button>
                        )}
                        <button
                          onClick={() => void handleToggleActive(u)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold ${u.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
                        >
                          {u.isActive ? "Deaktiválás" : "Aktiválás"}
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
    </div>
  );
}
