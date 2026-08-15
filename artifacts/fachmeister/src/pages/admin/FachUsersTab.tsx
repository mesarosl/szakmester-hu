import { useState, useEffect } from "react";
import { fachApi, type SzUser } from "../../lib/fach-api";
import { Spinner } from "./FachShared";

export default function FachUsersTab() {
  const [users, setUsers] = useState<SzUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "mester" | "worker">("all");

  function load() {
    setLoading(true);
    fachApi.getUsers().then(setUsers).catch(() => setError("Ladefehler")).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleToggleActive(u: SzUser) { await fachApi.updateUser(u.id, { isActive: !u.isActive }); load(); }
  async function handleVerify(u: SzUser) { await fachApi.updateUser(u.id, { isVerified: true }); load(); }

  const filtered = users.filter((u) => {
    if (filter !== "all" && u.role !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return u.email.toLowerCase().includes(q) || `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) || (u.companyName ?? "").toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Benutzer <span className="text-muted-foreground font-normal text-base">({users.length})</span></h2>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="rounded-lg border border-border bg-background px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Alle</option>
            <option value="mester">Handwerker</option>
            <option value="worker">Arbeitssuchende</option>
          </select>
        </div>
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Kein Benutzer gefunden.</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name / Firma</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">E-Mail</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Rolle</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Bundesland</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Registriert</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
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
                        {u.role === "mester" ? "👷 Handwerker" : u.role === "worker" ? "🔍 Arbeitssuchend" : u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{u.county ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{new Date(u.createdAt).toLocaleDateString("de-DE")}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${u.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {u.isActive ? "Aktiv" : "Inaktiv"}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${u.isVerified ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-600"}`}>
                          {u.isVerified ? "✓ Verifiziert" : "⏳ Nicht verif."}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        {!u.isVerified && (
                          <button onClick={() => void handleVerify(u)} className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold hover:bg-blue-200">Verifizieren</button>
                        )}
                        <button onClick={() => void handleToggleActive(u)} className={`px-3 py-1 rounded-lg text-xs font-semibold ${u.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                          {u.isActive ? "Deaktivieren" : "Aktivieren"}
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
