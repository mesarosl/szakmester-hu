import { useState, useEffect } from "react";
import { Lock, LogOut, Users, Briefcase, BarChart3, Eye, EyeOff, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";

const ADMIN_PASSWORD = "fachmeister2024";
const SESSION_KEY = "fach_admin_auth";

/* ── helpers ── */
function apiBase() {
  const base = (import.meta.env.BASE_URL ?? "/fachmeister/").replace(/\/$/, "");
  return base.replace("/fachmeister", "");
}

async function apiFetch(path: string) {
  const res = await fetch(`${apiBase()}/api/szakmester${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ══════════════════════════════════════════════════════════════
   LOGIN SCREEN
══════════════════════════════════════════════════════════════ */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      onLogin();
    } else {
      setError("Falsches Passwort. Bitte erneut versuchen.");
      setPw("");
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-4xl font-black mb-2">
            <span className="text-[#f97316]">FACH</span>
            <span className="text-white">MEISTER</span>
          </div>
          <p className="text-white/50 text-sm">Admin-Bereich</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#eff6ff] mx-auto mb-5">
            <Lock className="w-6 h-6 text-[#0f1f4a]" />
          </div>
          <h1 className="text-xl font-black text-[#0f1f4a] text-center mb-6">Anmeldung</h1>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <div className="relative mb-5">
            <label className="block text-xs font-bold text-gray-500 mb-1.5">Admin-Passwort</label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => { setPw(e.target.value); setError(""); }}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1f4a]/20 focus:border-[#0f1f4a]"
                placeholder="••••••••••••••"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold py-3 rounded-xl transition-colors"
          >
            Anmelden →
          </button>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   STAT CARD
══════════════════════════════════════════════════════════════ */
function StatCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0`} style={{ background: color + "20" }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-black text-[#0f1f4a]">{value}</div>
        <div className="text-xs text-gray-500 font-medium">{label}</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MASTERS TAB
══════════════════════════════════════════════════════════════ */
function MastersTab() {
  const [masters, setMasters] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch("/masters?limit=200")
      .then((d) => setMasters(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => setMasters([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = masters.filter((m) => {
    const q = search.toLowerCase();
    return !q || String(m.name ?? "").toLowerCase().includes(q) || String(m.category ?? "").toLowerCase().includes(q) || String(m.city ?? "").toLowerCase().includes(q);
  });

  if (loading) return <div className="py-20 text-center text-gray-400">Wird geladen…</div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name, Kategorie oder Stadt suchen…"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1f4a]/20"
        />
        <span className="text-xs text-gray-500 font-medium whitespace-nowrap">{filtered.length} Einträge</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Kategorie</th>
              <th className="px-4 py-3 text-left">Stadt</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Tel.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.slice(0, 100).map((m, i) => (
              <tr key={i} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-[#0f1f4a]">{String(m.name ?? "—")}</td>
                <td className="px-4 py-3 text-gray-600">{String(m.category ?? "—")}</td>
                <td className="px-4 py-3 text-gray-600">{String(m.city ?? "—")}</td>
                <td className="px-4 py-3">
                  {m.approved ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-bold">
                      <CheckCircle className="w-3 h-3" /> Aktiv
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 text-xs font-bold">
                      <Clock className="w-3 h-3" /> Ausstehend
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-500">{String(m.phone ?? "—")}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">Keine Einträge gefunden</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {filtered.length > 100 && (
        <p className="text-center text-xs text-gray-400 mt-3">Nur die ersten 100 von {filtered.length} Einträgen werden angezeigt.</p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   JOBS TAB
══════════════════════════════════════════════════════════════ */
function JobsTab() {
  const [jobs, setJobs] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/jobs?limit=200")
      .then((d) => setJobs(Array.isArray(d) ? d : d.data ?? []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20 text-center text-gray-400">Wird geladen…</div>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">Titel</th>
            <th className="px-4 py-3 text-left">Kategorie</th>
            <th className="px-4 py-3 text-left">Stadt</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Frist</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {jobs.slice(0, 100).map((j, i) => (
            <tr key={i} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 font-semibold text-[#0f1f4a] max-w-xs truncate">{String(j.title ?? "—")}</td>
              <td className="px-4 py-3 text-gray-600">{String(j.category ?? "—")}</td>
              <td className="px-4 py-3 text-gray-600">{String(j.city ?? "—")}</td>
              <td className="px-4 py-3">
                {j.status === "active" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-bold">
                    <CheckCircle className="w-3 h-3" /> Aktiv
                  </span>
                ) : j.status === "closed" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-bold">
                    <XCircle className="w-3 h-3" /> Geschlossen
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 text-xs font-bold">
                    <Clock className="w-3 h-3" /> {String(j.status ?? "—")}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-gray-500">{String(j.deadline ?? j.expires_at ?? "—")}</td>
            </tr>
          ))}
          {jobs.length === 0 && (
            <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">Keine Inserate vorhanden</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   STATS TAB
══════════════════════════════════════════════════════════════ */
function StatsTab() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    apiFetch("/stats")
      .then((d) => setStats(d))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  if (loading) return <div className="py-20 text-center text-gray-400">Wird geladen…</div>;
  if (!stats) return <div className="py-20 text-center text-gray-400">Statistiken nicht verfügbar.</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Handwerker gesamt" value={Number(stats.totalMasters ?? 0)} icon={Users} color="#0f1f4a" />
        <StatCard label="Aktive Inserate" value={Number(stats.activeJobs ?? 0)} icon={Briefcase} color="#f97316" />
        <StatCard label="Arbeitssuchende" value={Number(stats.totalJobSeekers ?? 0)} icon={Users} color="#7c3aed" />
        <StatCard label="Kategorien" value={Number(stats.totalCategories ?? 74)} icon={BarChart3} color="#16a34a" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-[#0f1f4a]">System-Übersicht</h3>
          <button onClick={refresh} className="flex items-center gap-1.5 text-xs text-[#0f1f4a] font-semibold hover:underline">
            <RefreshCw className="w-3.5 h-3.5" /> Aktualisieren
          </button>
        </div>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span>Plattform</span><span className="font-semibold text-gray-900">FACHMEISTER.eu</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span>Länder</span><span className="font-semibold text-gray-900">🇦🇹 Österreich · 🇩🇪 Deutschland</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span>Berufskategorien</span><span className="font-semibold text-gray-900">74+</span>
          </div>
          <div className="flex justify-between py-2">
            <span>Admin-Version</span><span className="font-semibold text-gray-900">1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN ADMIN DASHBOARD
══════════════════════════════════════════════════════════════ */
const TABS = [
  { id: "stats",   label: "📊 Statistiken",   component: StatsTab },
  { id: "masters", label: "👷 Handwerker",     component: MastersTab },
  { id: "jobs",    label: "📋 Jobbörse",       component: JobsTab },
];

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState("stats");
  const ActiveTab = TABS.find((t) => t.id === tab)?.component ?? StatsTab;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#0f1f4a] text-white px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="text-xl font-black">
            <span className="text-[#f97316]">FACH</span>MEISTER
          </div>
          <span className="bg-white/10 text-white/70 text-xs font-bold px-2.5 py-1 rounded-full">
            Admin
          </span>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" /> Abmelden
        </button>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-100 w-fit">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                tab === t.id
                  ? "bg-[#0f1f4a] text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <ActiveTab />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   EXPORT
══════════════════════════════════════════════════════════════ */
export function FachAdmin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION_KEY) === "1");

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;
  return <AdminDashboard onLogout={handleLogout} />;
}
