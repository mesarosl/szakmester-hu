/**
 * FachModeratorsTab.tsx — pontos másolat ModeratorsTab-ból (Dashboard.tsx),
 * de AT/DE ország-szelektor van hozzáadva a Moderátor mezőkhöz
 */
import { useState, useEffect } from "react";
import { fachApi, type FachModerator, type FachCountry } from "../../lib/fach-api";

const ALL_PERMISSIONS = [
  { key: "masters", label: "👷 Handwerker" },
  { key: "jobs", label: "📋 Jobbörse" },
  { key: "moderation", label: "🚦 Moderierung" },
  { key: "categories", label: "📂 Kategorien" },
  { key: "users", label: "👥 Benutzer" },
  { key: "seekers", label: "🔍 Arbeitssuchende" },
  { key: "banners", label: "🖼️ Banner" },
  { key: "articles", label: "📝 Artikel" },
  { key: "subscriptions", label: "💳 Abonnements" },
];

function togglePerm(perms: string[], key: string): string[] {
  return perms.includes(key) ? perms.filter(p => p !== key) : [...perms, key];
}

export default function FachModeratorsTab() {
  const [mods, setMods] = useState<FachModerator[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({ username: "", name: "", password: "", country: "at" as FachCountry, permissions: [] as string[] });
  const [editForm, setEditForm] = useState({ name: "", password: "", country: "at" as FachCountry, permissions: [] as string[] });

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try { setMods(await fachApi.getModerators()); }
    catch { setError("Moderatoren konnten nicht geladen werden."); }
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.username || !form.password) return;
    try {
      const mod = await fachApi.createModerator(form);
      setMods(prev => [...(prev ?? []), mod]);
      setForm({ username: "", name: "", password: "", country: "at", permissions: [] });
      setCreating(false);
    } catch (err) { alert(err instanceof Error ? err.message : "Fehler"); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId === null) return;
    try {
      const updated = await fachApi.updateModerator(editingId, editForm);
      setMods(prev => prev?.map(m => m.id === editingId ? { ...m, ...updated } : m) ?? null);
      setEditingId(null);
    } catch (err) { alert(err instanceof Error ? err.message : "Fehler"); }
  }

  async function handleToggle(mod: FachModerator) {
    try {
      const updated = await fachApi.updateModerator(mod.id, { active: !mod.active });
      setMods(prev => prev?.map(m => m.id === mod.id ? { ...m, ...updated } : m) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Fehler"); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Diesen Moderator wirklich löschen?")) return;
    try {
      await fachApi.deleteModerator(id);
      setMods(prev => prev?.filter(m => m.id !== id) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Fehler"); }
  }

  const countryLabel = (c: FachCountry) =>
    c === "at" ? "🇦🇹 Österreich" : c === "de" ? "🇩🇪 Deutschland" : "🌍 Beide Länder";

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Moderatoren</h2>
        <button onClick={() => setCreating(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">
          + Neuer Moderator
        </button>
      </div>

      <div className="mb-4 p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-blue-800">
        <strong>Zugangskontrolle:</strong> AT-Moderatoren sehen nur 🇦🇹 Österreich-Tabs. DE-Moderatoren sehen nur 🇩🇪 Deutschland-Tabs. Nur der Hauptadmin sieht beide Länder.
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="mb-6 rounded-2xl border border-border bg-card p-6 space-y-4">
          <h3 className="font-bold text-base">Neuen Moderator anlegen</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Benutzername*</label>
              <input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="mod_at_01" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Anzeigename</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="Österreich Moderator" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Passwort*</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="••••••••" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">Land / Zugang</label>
            <div className="flex gap-2">
              {(["at", "de", "both"] as FachCountry[]).map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, country: c }))}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${form.country === c ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"}`}>
                  {countryLabel(c)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">Berechtigungen</label>
            <div className="flex flex-wrap gap-2">
              {ALL_PERMISSIONS.map(p => (
                <button key={p.key} type="button"
                  onClick={() => setForm(f => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${form.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"}`}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">Anlegen</button>
            <button type="button" onClick={() => setCreating(false)} className="px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm font-semibold hover:bg-muted/80">Abbrechen</button>
          </div>
        </form>
      )}

      {!mods || mods.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Noch keine Moderatoren angelegt.
        </div>
      ) : (
        <div className="space-y-3">
          {mods.map(mod => (
            <div key={mod.id} className="rounded-2xl border border-border bg-card p-5">
              {editingId === mod.id ? (
                <form onSubmit={handleEdit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">Anzeigename</label>
                      <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder={mod.name} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">Neues Passwort (leer = unverändert)</label>
                      <input type="password" value={editForm.password} onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder="••••••••" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-2">Land / Zugang</label>
                    <div className="flex gap-2">
                      {(["at", "de", "both"] as FachCountry[]).map(c => (
                        <button key={c} type="button" onClick={() => setEditForm(f => ({ ...f, country: c }))}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${editForm.country === c ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"}`}>
                          {countryLabel(c)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-2">Berechtigungen</label>
                    <div className="flex flex-wrap gap-2">
                      {ALL_PERMISSIONS.map(p => (
                        <button key={p.key} type="button"
                          onClick={() => setEditForm(f => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${editForm.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"}`}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">Speichern</button>
                    <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm font-semibold">Abbrechen</button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className="font-bold text-foreground">{mod.name || mod.username}</span>
                      <span className="text-xs text-muted-foreground font-mono">@{mod.username}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${mod.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {mod.active ? "Aktiv" : "Inaktiv"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{countryLabel(mod.country)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mod.permissions.length === 0 ? (
                        <span className="text-xs text-muted-foreground italic">Keine Berechtigungen</span>
                      ) : (
                        mod.permissions.map(p => {
                          const label = ALL_PERMISSIONS.find(x => x.key === p)?.label ?? p;
                          return <span key={p} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{label}</span>;
                        })
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Angelegt: {mod.createdAt}</p>
                  </div>
                  <div className="flex gap-2 shrink-0 flex-wrap">
                    <button onClick={() => { setEditingId(mod.id); setEditForm({ name: mod.name, password: "", country: mod.country, permissions: [...mod.permissions] }); }}
                      className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-semibold">Bearbeiten</button>
                    <button onClick={() => void handleToggle(mod)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${mod.active ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                      {mod.active ? "Deaktivieren" : "Aktivieren"}
                    </button>
                    <button onClick={() => void handleDelete(mod.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 text-xs font-semibold">Löschen</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
