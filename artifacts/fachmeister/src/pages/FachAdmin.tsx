/**
 * FachAdmin — fachmeister.eu admin felület
 * Azonos dizájn mint a szakmester admin, ország-választóval (🇦🇹 / 🇩🇪)
 */
import { useState, useEffect, useCallback } from "react";

// ─── AUTH ────────────────────────────────────────────────────────────────────
const ADMIN_PW   = "fachmeister2024";
const SESSION_KEY = "fach_admin_v2";
const API_BASE   = "/api/admin/szakmester";

function authHeader() {
  return { "Authorization": `Bearer ${ADMIN_PW}`, "Content-Type": "application/json" };
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { ...authHeader(), ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText })) as { error?: string };
    throw new Error(err.error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

// ─── TYPES ───────────────────────────────────────────────────────────────────
type Country = "at" | "de";

interface FachStats {
  masters: number;
  jobs: number;
  pendingJobs: number;
  users: number;
  categories: number;
  seekers: number;
}

interface Master {
  id: number;
  name: string;
  category: string;
  city: string;
  county: string;
  zipCode: string | null;
  phone: string | null;
  email: string | null;
  description: string;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  whatsapp: string | null;
  viber: string | null;
  image: string | null;
  views: number;
  packageDays: number;
  packageStart: string | null;
  packageEnd: string | null;
  isApproved: boolean;
  highlightColor: string | null;
}

interface Job {
  id: number;
  title: string;
  description: string;
  category: string;
  city: string;
  county: string;
  zipCode: string | null;
  startDate: string | null;
  deadline: string | null;
  posterName: string;
  phone: string | null;
  email: string | null;
  isPublic: boolean;
  createdAt: string;
}

interface User {
  id: number;
  username: string;
  email: string | null;
  createdAt: string;
  active?: boolean;
}

interface Seeker {
  id: number;
  name: string;
  specialty: string;
  city: string;
  county: string;
  phone: string | null;
  email: string | null;
  createdAt: string;
}

// ─── SPINNER ─────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

// ─── LOGIN PAGE ──────────────────────────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (pw === ADMIN_PW) {
      sessionStorage.setItem(SESSION_KEY, "1");
      onLogin();
    } else {
      setError("Falsches Passwort. Bitte erneut versuchen.");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-sm">
        <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
          <div className="text-center mb-6">
            <div className="text-3xl font-black mb-2 tracking-tight">
              <span style={{ color: "#f97316" }}>FACH</span>
              <span className="text-foreground">MEISTER</span>
              <span className="text-muted-foreground text-sm font-normal">.eu</span>
            </div>
            <h1 className="text-lg font-bold text-foreground">Admin-Bereich</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Nur autorisierter Zugang</p>
          </div>

          <div className="flex rounded-xl border border-border overflow-hidden mb-5">
            <div className="flex-1 py-2.5 text-sm font-bold text-center bg-primary text-primary-foreground">
              👑 Hauptadmin
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Passwort</label>
              <input
                type="password"
                value={pw}
                onChange={(e) => { setPw(e.target.value); setError(""); }}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
                placeholder="••••••••••"
                autoFocus
                required
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading || !pw}
              className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Anmeldung..." : "Einloggen ins Admin-Bereich"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── COUNTRY SELECTOR ────────────────────────────────────────────────────────
function CountrySelector({ onSelect }: { onSelect: (c: Country) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-lg px-4">
        <div className="text-center mb-10">
          <div className="text-3xl font-black mb-2">
            <span style={{ color: "#f97316" }}>FACH</span>
            <span className="text-foreground">MEISTER</span>
            <span className="text-muted-foreground text-sm font-normal">.eu</span>
          </div>
          <h2 className="text-xl font-bold text-foreground mt-2">Admin-Bereich — Land auswählen</h2>
          <p className="text-muted-foreground text-sm mt-1">Wählen Sie das Land, das Sie verwalten möchten</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <button
            onClick={() => onSelect("at")}
            className="group bg-card border-2 border-border hover:border-primary rounded-2xl p-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <span className="text-7xl">🇦🇹</span>
            <div className="text-center">
              <div className="font-black text-xl text-foreground group-hover:text-primary transition-colors">Österreich</div>
              <div className="text-sm text-muted-foreground mt-1">AT · Austrian market</div>
            </div>
          </button>
          <button
            onClick={() => onSelect("de")}
            className="group bg-card border-2 border-border hover:border-primary rounded-2xl p-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <span className="text-7xl">🇩🇪</span>
            <div className="text-center">
              <div className="font-black text-xl text-foreground group-hover:text-primary transition-colors">Deutschland</div>
              <div className="text-sm text-muted-foreground mt-1">DE · German market</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TABS ────────────────────────────────────────────────────────────────────

// STATS TAB
function UebersichtTab() {
  const [stats, setStats] = useState<FachStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<FachStats>("/stats")
      .then(setStats)
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { label: "Handwerker", value: stats?.masters, emoji: "👷", color: "bg-orange-50 border-orange-200 text-orange-700" },
    { label: "Inserate", value: stats?.jobs, emoji: "📋", color: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Ausstehende Genehmigung", value: stats?.pendingJobs, emoji: "⏳", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
    { label: "Registrierte Benutzer", value: stats?.users, emoji: "👥", color: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Kategorien", value: stats?.categories, emoji: "🗂️", color: "bg-green-50 border-green-200 text-green-700" },
    { label: "Arbeitssuchende", value: stats?.seekers, emoji: "🔍", color: "bg-pink-50 border-pink-200 text-pink-700" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Fachmeister.eu – Übersicht</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-2xl border p-6 flex items-center gap-4 ${card.color}`}>
            <span className="text-4xl">{card.emoji}</span>
            <div>
              <div className="text-3xl font-bold">{card.value ?? "—"}</div>
              <div className="text-sm font-semibold mt-0.5">{card.label}</div>
            </div>
          </div>
        ))}
      </div>
      {stats && stats.pendingJobs > 0 && (
        <div className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 p-4 flex items-center gap-3 text-yellow-800">
          <span className="text-2xl">⚠️</span>
          <div>
            <div className="font-semibold">{stats.pendingJobs} Inserate warten auf Genehmigung</div>
            <div className="text-sm">Gehen Sie zum Tab „Jobbörse" zur Überprüfung.</div>
          </div>
        </div>
      )}
      <div className="mt-8 bg-card border border-border rounded-2xl p-6">
        <h3 className="font-bold text-base mb-4">Schnellzugriff</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>👷 Handwerker verwalten (bearbeiten, genehmigen, löschen) → <strong>Handwerker</strong> Tab</li>
          <li>📋 Inserate moderieren (genehmigen / ablehnen) → <strong>Jobbörse</strong> Tab</li>
          <li>👥 Benutzer verwalten (aktivieren, deaktivieren) → <strong>Benutzer</strong> Tab</li>
        </ul>
      </div>
    </div>
  );
}

// MASTER EDIT MODAL
function MasterEditModal({ master, onClose, onSaved }: { master: Master; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: master.name,
    category: master.category,
    city: master.city,
    county: master.county,
    zipCode: master.zipCode ?? "",
    phone: master.phone ?? "",
    email: master.email ?? "",
    description: master.description,
    website: master.website ?? "",
    facebook: master.facebook ?? "",
    instagram: master.instagram ?? "",
    tiktok: master.tiktok ?? "",
    youtube: master.youtube ?? "",
    whatsapp: master.whatsapp ?? "",
    viber: master.viber ?? "",
    packageDays: String(master.packageDays),
    packageStart: master.packageStart ?? "",
    packageEnd: master.packageEnd ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    setSaving(true); setError(null);
    try {
      await apiFetch(`/masters/${master.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...form, packageDays: Number(form.packageDays), zipCode: form.zipCode || null, phone: form.phone || null, email: form.email || null, website: form.website || null, facebook: form.facebook || null, instagram: form.instagram || null, tiktok: form.tiktok || null, youtube: form.youtube || null, whatsapp: form.whatsapp || null, viber: form.viber || null, packageStart: form.packageStart || null, packageEnd: form.packageEnd || null }),
      });
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Fehler beim Speichern"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold text-lg">✏️ Handwerker bearbeiten <span className="text-muted-foreground font-normal text-sm">#{master.id}</span></h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[["name","Name*"],["category","Kategorie"],["city","Stadt"],["county","Bundesland"],["zipCode","PLZ"],["phone","Telefon"],["email","E-Mail"],["whatsapp","WhatsApp"],["viber","Viber"],["website","Website"],["facebook","Facebook"],["instagram","Instagram"],["tiktok","TikTok"],["youtube","YouTube"]].map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket (Tage)</label>
              <input type="number" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageDays} onChange={f("packageDays")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket-Beginn</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageStart} onChange={f("packageStart")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Paket-Ende</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.packageEnd} onChange={f("packageEnd")} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Beschreibung</label>
            <textarea rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
          <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
            {saving ? "Speichern..." : "💾 Speichern"}
          </button>
        </div>
      </div>
    </div>
  );
}

// HANDWERKER TAB
function HandwerkerTab() {
  const [masters, setMasters] = useState<Master[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");
  const [editing, setEditing] = useState<Master | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<Master[]>("/masters")
      .then(setMasters)
      .catch(() => setError("Ladefehler"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleApprove(id: number) {
    await apiFetch(`/masters/${id}/approve`, { method: "POST" });
    load();
  }
  async function handleDelete(id: number) {
    if (!confirm("Diesen Handwerker wirklich löschen?")) return;
    await apiFetch(`/masters/${id}`, { method: "DELETE" });
    load();
  }
  async function handleHighlight(id: number, color: string | null) {
    await apiFetch(`/masters/${id}/highlight`, { method: "POST", body: JSON.stringify({ color }) });
    load();
  }

  const filtered = masters.filter((m) => {
    if (filter === "approved" && !m.isApproved) return false;
    if (filter === "pending"  && m.isApproved) return false;
    if (search) {
      const q = search.toLowerCase();
      return m.name.toLowerCase().includes(q) || m.city.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Handwerker <span className="text-muted-foreground font-normal text-base">({masters.length})</span></h2>
        <div className="flex items-center gap-2">
          <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="rounded-lg border border-border bg-background px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">Alle ({masters.length})</option>
            <option value="approved">Aktiv ({masters.filter(m => m.isApproved).length})</option>
            <option value="pending">Ausstehend ({masters.filter(m => !m.isApproved).length})</option>
          </select>
        </div>
      </div>

      <div className="mb-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700 flex items-center gap-2">
        💡 <strong>✏️ Bearbeiten</strong>: Daten ändern · <strong>✓ Genehmigen</strong>: Handwerker freischalten · <strong>🗑️</strong>: Löschen
      </div>

      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Kein Handwerker gefunden.</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Foto</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategorie</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ort</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Paket</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Aufrufe</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, idx) => (
                  <tr key={m.id} className={`border-b border-border last:border-0 hover:bg-muted/10 transition-colors ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                    <td className="px-4 py-3">
                      {m.image ? (
                        <img src={m.image} alt={m.name} className="w-10 h-10 rounded-full object-cover border-2 border-border" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted border border-dashed border-border flex items-center justify-center text-base">👷</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{m.name}</div>
                      {m.phone && <div className="text-xs text-muted-foreground">{m.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{m.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{m.city}</div>
                      {m.zipCode && <div className="text-xs">{m.zipCode} · {m.county}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{m.packageDays} Tage</div>
                      {m.packageEnd && <div className="text-xs">bis: {m.packageEnd}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{m.views}×</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${m.isApproved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {m.isApproved ? "✅ Aktiv" : "⏳ Ausstehend"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button onClick={() => setEditing(m)} className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200">✏️ Bearb.</button>
                        {!m.isApproved && (
                          <button onClick={() => void handleApprove(m.id)} className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200">✓ Genehmigen</button>
                        )}
                        <select
                          value={m.highlightColor ?? ""}
                          onChange={(e) => void handleHighlight(m.id, e.target.value || null)}
                          className="px-2 py-1 rounded-lg border border-border bg-background text-xs font-semibold cursor-pointer"
                          style={{ borderColor: m.highlightColor === "orange" ? "#f97316" : m.highlightColor === "blue" ? "#1e3a8a" : undefined }}
                        >
                          <option value="">⬜ Kein Rahmen</option>
                          <option value="orange">🟠 Orange</option>
                          <option value="blue">🔵 Blau</option>
                        </select>
                        <button onClick={() => void handleDelete(m.id)} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && <MasterEditModal master={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}

// JOB EDIT MODAL
function JobEditModal({ job, onClose, onSaved }: { job: Job; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ title: job.title, description: job.description, category: job.category, city: job.city, county: job.county, zipCode: job.zipCode ?? "", startDate: job.startDate ?? "", deadline: job.deadline ?? "", posterName: job.posterName, phone: job.phone ?? "", email: job.email ?? "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function handleSave() {
    setSaving(true); setError(null);
    try {
      await apiFetch(`/jobs/${job.id}`, { method: "PUT", body: JSON.stringify({ ...form, zipCode: form.zipCode || null, phone: form.phone || null, email: form.email || null }) });
      onSaved(); onClose();
    } catch (e) { setError(e instanceof Error ? e.message : "Fehler"); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold text-lg">✏️ Inserat bearbeiten <span className="text-muted-foreground font-normal text-sm">#{job.id}</span></h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[["title","Titel*"],["category","Kategorie"],["city","Stadt"],["county","Bundesland"],["zipCode","PLZ"],["posterName","Auftraggeber"],["phone","Telefon"],["email","E-Mail"]].map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label>
                <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={(form as Record<string,string>)[k]} onChange={f(k)} />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Startdatum</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.startDate} onChange={f("startDate")} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Frist</label>
              <input type="date" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" value={form.deadline} onChange={f("deadline")} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Beschreibung</label>
            <textarea rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" value={form.description} onChange={f("description")} />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted">Abbrechen</button>
          <button onClick={() => void handleSave()} disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
            {saving ? "Speichern..." : "💾 Speichern"}
          </button>
        </div>
      </div>
    </div>
  );
}

// JOBBÖRSE TAB
function JobborseTab() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Job | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<Job[]>("/jobs")
      .then(setJobs)
      .catch(() => setError("Ladefehler"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: number) {
    if (!confirm("Dieses Inserat wirklich löschen?")) return;
    await apiFetch(`/jobs/${id}`, { method: "DELETE" });
    load();
  }
  async function handleApprove(id: number) {
    await apiFetch(`/jobs/${id}/approve`, { method: "POST" });
    load();
  }

  const filtered = jobs.filter((j) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return j.title.toLowerCase().includes(q) || j.city.toLowerCase().includes(q) || j.category.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Jobbörse <span className="text-muted-foreground font-normal text-base">({jobs.length})</span></h2>
        <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}
      {loading ? <Spinner /> : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Kein Inserat gefunden.</div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Titel</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Kategorie</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ort</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Auftraggeber</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Datum</th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((j, idx) => (
                  <tr key={j.id} className={`border-b border-border last:border-0 hover:bg-muted/10 ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                    <td className="px-4 py-3 font-medium max-w-xs">
                      <div className="truncate">{j.title}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{j.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{j.city}</td>
                    <td className="px-4 py-3 text-muted-foreground">{j.posterName}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${j.isPublic ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {j.isPublic ? "✅ Öffentlich" : "⏳ Ausstehend"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{j.createdAt?.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setEditing(j)} className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 text-xs font-bold hover:bg-amber-200">✏️</button>
                        {!j.isPublic && (
                          <button onClick={() => void handleApprove(j.id)} className="px-2.5 py-1 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200">✓</button>
                        )}
                        <button onClick={() => void handleDelete(j.id)} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {editing && <JobEditModal job={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </div>
  );
}

// BENUTZER TAB
function BenutzerTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch<User[]>("/users")
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.username.toLowerCase().includes(q) || (u.email ?? "").toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Benutzer <span className="text-muted-foreground font-normal text-base">({users.length})</span></h2>
        <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {loading ? <Spinner /> : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">#</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Benutzername</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">E-Mail</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Registriert</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, idx) => (
                <tr key={u.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                  <td className="px-4 py-3 text-muted-foreground">{u.id}</td>
                  <td className="px-4 py-3 font-medium">{u.username}</td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{u.createdAt?.slice(0, 10)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">Kein Benutzer gefunden.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ARBEITSSUCHENDE TAB
function ArbeitsuchendeTab() {
  const [seekers, setSeekers] = useState<Seeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch<Seeker[]>("/job-seekers")
      .then(setSeekers)
      .catch(() => setSeekers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = seekers.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.specialty.toLowerCase().includes(q) || s.city.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Arbeitssuchende <span className="text-muted-foreground font-normal text-base">({seekers.length})</span></h2>
        <input type="text" placeholder="Suchen..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {loading ? <Spinner /> : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Fachgebiet</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ort</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Telefon</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Datum</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, idx) => (
                <tr key={s.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/5"}`}>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.specialty}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.city}, {s.county}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{s.createdAt?.slice(0, 10)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">Keine Arbeitssuchenden gefunden.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
type Tab = "overview" | "handwerker" | "jobborse" | "benutzer" | "arbeitssuchende";

const TAB_LIST: { id: Tab; label: string }[] = [
  { id: "overview",          label: "📊 Übersicht" },
  { id: "handwerker",        label: "👷 Handwerker" },
  { id: "jobborse",          label: "📋 Jobbörse" },
  { id: "benutzer",          label: "👥 Benutzer" },
  { id: "arbeitssuchende",   label: "🔍 Arbeitssuchende" },
];

function Dashboard({ country, onChangeCountry, onLogout }: { country: Country; onChangeCountry: () => void; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const flag = country === "at" ? "🇦🇹" : "🇩🇪";
  const countryName = country === "at" ? "Österreich" : "Deutschland";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">fachmeister.eu · {flag} {countryName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border border-border">
            <span className="text-sm">👑</span>
            <span className="text-sm font-semibold text-foreground">Hauptadmin</span>
          </div>
          <button
            onClick={onChangeCountry}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            {flag} Land wechseln
          </button>
          <button
            onClick={onLogout}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            Abmelden
          </button>
        </div>
      </header>

      {/* Tab navigation */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          {/* Country group header */}
          <div className="flex gap-1 border-b border-transparent -mb-px">
            <div className="px-5 py-3 text-sm font-bold border-b-2 border-primary text-primary whitespace-nowrap">
              {flag} {countryName}
            </div>
          </div>
          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto pt-1 pb-0">
            {TAB_LIST.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {tab === "overview"        && <UebersichtTab />}
        {tab === "handwerker"      && <HandwerkerTab />}
        {tab === "jobborse"        && <JobborseTab />}
        {tab === "benutzer"        && <BenutzerTab />}
        {tab === "arbeitssuchende" && <ArbeitsuchendeTab />}
      </main>
    </div>
  );
}

// ─── ROOT EXPORT ─────────────────────────────────────────────────────────────
type Screen = "login" | "country" | "dashboard";

export function FachAdmin() {
  const [screen, setScreen] = useState<Screen>(() =>
    sessionStorage.getItem(SESSION_KEY) === "1" ? "country" : "login"
  );
  const [country, setCountry] = useState<Country>("at");

  function handleLogin() {
    sessionStorage.setItem(SESSION_KEY, "1");
    setScreen("country");
  }
  function handleSelectCountry(c: Country) {
    setCountry(c);
    setScreen("dashboard");
  }
  function handleChangeCountry() {
    setScreen("country");
  }
  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setScreen("login");
  }

  if (screen === "login")     return <LoginPage onLogin={handleLogin} />;
  if (screen === "country")   return <CountrySelector onSelect={handleSelectCountry} />;
  return <Dashboard country={country} onChangeCountry={handleChangeCountry} onLogout={handleLogout} />;
}
