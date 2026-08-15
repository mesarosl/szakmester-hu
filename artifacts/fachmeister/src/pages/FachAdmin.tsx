/**
 * FachAdmin.tsx — 1:1 másolata az artifacts/admin-panel Login + Dashboard kódjának.
 * Kinézet és struktúra pontosan ugyanaz mint a szakmester Admin Panel v4.
 * Később: minden tab fachmeister endpointokra lesz kötve.
 */
import { useState, useEffect } from "react";
import { api, tokenStore, type Moderator, type NewsletterSubscriber } from "../lib/api";
import SzakmesterStatsTab from "./admin/SzakmesterStatsTab";
import SzakmesterMastersTab from "./admin/SzakmesterMastersTab";
import SzakmesterJobsTab from "./admin/SzakmesterJobsTab";
import SzakmesterCategoriesTab from "./admin/SzakmesterCategoriesTab";
import SzakmesterKategoriaEditorTab from "./admin/SzakmesterKategoriaEditorTab";
import SzakmesterUsersTab from "./admin/SzakmesterUsersTab";
import SzakmesterBannersTab from "./admin/SzakmesterBannersTab";
import SzakmesterArticlesTab from "./admin/SzakmesterArticlesTab";
import SzakmesterSubscriptionsTab from "./admin/SzakmesterSubscriptionsTab";
import SzakmesterJobSeekersTab from "./admin/SzakmesterJobSeekersTab";
import SzakmesterModeralasTab from "./admin/SzakmesterModeralasTab";
import SzakmesterSuggestedCategoriesTab from "./admin/SzakmesterSuggestedCategoriesTab";
import SzakmesterCategoryPagesTab from "./admin/SzakmesterCategoryPagesTab";

// ── Ugyanaz a CSS override mint admin-panel/src/index.css ────────────────────
const ADMIN_THEME: React.CSSProperties = {
  "--background":            "220 14% 96%",
  "--foreground":            "222 47% 11%",
  "--card":                  "0 0% 100%",
  "--card-foreground":       "222 47% 11%",
  "--border":                "214 32% 91%",
  "--input":                 "214 32% 91%",
  "--ring":                  "344 80% 50%",
  "--primary":               "344 80% 50%",
  "--primary-foreground":    "0 0% 100%",
  "--secondary":             "210 40% 96%",
  "--secondary-foreground":  "222 47% 11%",
  "--muted":                 "210 40% 96%",
  "--muted-foreground":      "215 20% 55%",
  "--accent":                "210 40% 93%",
  "--accent-foreground":     "222 47% 11%",
  "--destructive":           "0 72% 51%",
  "--destructive-foreground":"0 0% 100%",
  "--popover":               "0 0% 100%",
  "--popover-foreground":    "222 47% 11%",
} as React.CSSProperties;

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface UserInfo {
  role: "admin" | "moderator";
  name: string;
  permissions: string[];
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
// Pontos másolata LoginPage.tsx-nek (admin-panel)
type Role = "admin" | "moderator";

function LoginPage({ onLogin }: { onLogin: (role: Role, name: string, permissions: string[]) => void }) {
  const [role, setRole] = useState<Role>("admin");
  const [username, setUsername] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [dlState, setDlState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login(pw, role === "moderator" ? username : undefined, role);
      onLogin(res.role ?? role, res.name ?? (role === "admin" ? "Főadmin" : username), res.permissions ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hibás jelszó.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!pw) { setError("Írd be a jelszót a letöltéshez is."); return; }
    setError("");
    setDlState("loading");
    try {
      const check = await fetch("/api/admin/me", {
        credentials: "include",
        headers: { "Authorization": `Bearer ${pw}` },
      });
      if (!check.ok) throw new Error("Hibás jelszó");
      window.location.href = `/api/admin/export?pw=${encodeURIComponent(pw)}`;
      setDlState("done");
      setTimeout(() => setDlState("idle"), 3000);
    } catch {
      setDlState("error");
      setError("Letöltés sikertelen. Ellenőrizd a jelszót.");
      setTimeout(() => setDlState("idle"), 3000);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(220,14%,96%)]">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg border border-[hsl(214,32%,91%)] p-8">
          <div className="text-center mb-6">
            <div className="text-3xl font-black mb-2 tracking-tight">
              <span style={{ color: "#f97316" }}>FACH</span>
              <span className="text-[hsl(222,47%,11%)]">MEISTER</span>
              <span className="text-[hsl(215,20%,55%)] text-sm font-normal">.eu</span>
            </div>
            <h1 className="text-lg font-bold text-[hsl(222,47%,11%)]">Admin felület</h1>
            <p className="text-[hsl(215,20%,55%)] text-sm mt-0.5">Csak jogosult hozzáférés</p>
          </div>

          <div className="flex rounded-xl border border-[hsl(214,32%,91%)] overflow-hidden mb-5">
            <button type="button" onClick={() => { setRole("admin"); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "admin" ? "bg-[hsl(344,80%,50%)] text-white" : "text-[hsl(215,20%,55%)] hover:bg-[hsl(210,40%,96%)]"
              }`}>
              👑 Főadmin
            </button>
            <button type="button" onClick={() => { setRole("moderator"); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "moderator" ? "bg-[hsl(344,80%,50%)] text-white" : "text-[hsl(215,20%,55%)] hover:bg-[hsl(210,40%,96%)]"
              }`}>
              👤 Moderátor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === "moderator" && (
              <div>
                <label className="block text-sm font-medium text-[hsl(222,47%,11%)] mb-1">Felhasználónév</label>
                <input type="text" value={username} onChange={e => { setUsername(e.target.value); setError(""); }}
                  className="w-full px-4 py-2.5 rounded-xl border border-[hsl(214,32%,91%)] bg-white text-[hsl(222,47%,11%)] focus:outline-none focus:ring-2 focus:ring-[hsl(344,80%,50%)]/40 text-sm"
                  placeholder="felhasználónév" autoFocus required />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-[hsl(222,47%,11%)] mb-1">Jelszó</label>
              <input type="password" value={pw} onChange={e => { setPw(e.target.value); setError(""); }}
                className="w-full px-4 py-2.5 rounded-xl border border-[hsl(214,32%,91%)] bg-white text-[hsl(222,47%,11%)] focus:outline-none focus:ring-2 focus:ring-[hsl(344,80%,50%)]/40 text-sm"
                placeholder="••••••••••" autoFocus={role === "admin"} required />
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button type="submit" disabled={loading || !pw || (role === "moderator" && !username)}
              className="w-full py-2.5 rounded-xl bg-[hsl(344,80%,50%)] text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? "Belépés..." : "Belépés az admin felületre"}
            </button>
          </form>

          {role === "admin" && (
            <div className="mt-4 pt-4 border-t border-[hsl(214,32%,91%)]">
              <button type="button" onClick={() => void handleDownload()}
                disabled={dlState === "loading" || !pw}
                className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 border ${
                  dlState === "done" ? "bg-green-50 text-green-700 border-green-300"
                  : dlState === "error" ? "bg-red-50 text-red-600 border-red-300"
                  : "bg-[hsl(344,80%,50%)]/10 text-[hsl(344,80%,50%)] border-[hsl(344,80%,50%)]/30 hover:bg-[hsl(344,80%,50%)]/20"
                }`}>
                {dlState === "loading" ? <><span className="w-4 h-4 rounded-full border-2 border-[hsl(344,80%,50%)]/30 border-t-[hsl(344,80%,50%)] animate-spin" /> Exportálás (~30mp)...</>
                  : dlState === "done" ? <>✓ ZIP letöltve!</>
                  : dlState === "error" ? <>✗ Hiba — próbáld újra</>
                  : <>⬇️ ZIP letöltés cPanel-re</>}
              </button>
              <p className="text-xs text-[hsl(215,20%,55%)] text-center mt-2">
                Írd be a jelszót, majd kattints ide — letölti a teljes weboldalt
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
type Tab =
  | "sz-overview"
  | "sz-moderation"
  | "sz-masters"
  | "sz-jobs"
  | "sz-categories"
  | "sz-kategoria-editor"
  | "sz-suggested-categories"
  | "sz-category-pages"
  | "sz-users"
  | "sz-seekers"
  | "sz-banners"
  | "sz-articles"
  | "sz-subscriptions"
  | "moderators";

const FAGYI_ALL_PERMISSIONS = [
  { key: "sz_masters",    label: "👷 Mesterek" },
  { key: "sz_jobs",      label: "📋 Hirdetések" },
  { key: "sz_articles",  label: "📝 Cikkek" },
  { key: "sz_banners",   label: "🖼️ Bannerek" },
  { key: "sz_moderation",label: "🚦 Moderálás" },
];

// ─── MODERÁTOROK TAB ──────────────────────────────────────────────────────────
function ModeratorsTab() {
  const [mods, setMods] = useState<Moderator[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ username: "", name: "", password: "", permissions: [] as string[] });
  const [editForm, setEditForm] = useState<{ name: string; password: string; permissions: string[] }>({ name: "", password: "", permissions: [] });

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try { setMods(await api.getModerators()); } catch { setError("Nem sikerült betölteni a moderátorokat."); }
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.username || !form.password) return;
    try {
      const mod = await api.createModerator(form);
      setMods(prev => [...(prev ?? []), mod]);
      setForm({ username: "", name: "", password: "", permissions: [] });
      setCreating(false);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId === null) return;
    try {
      const updated = await api.updateModerator(editingId, editForm);
      setMods(prev => prev?.map(m => m.id === editingId ? { ...m, ...updated } : m) ?? null);
      setEditingId(null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleToggle(mod: Moderator) {
    try {
      const updated = await api.updateModerator(mod.id, { active: !mod.active });
      setMods(prev => prev?.map(m => m.id === mod.id ? { ...m, ...updated } : m) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a moderátort?")) return;
    try {
      await api.deleteModerator(id);
      setMods(prev => prev?.filter(m => m.id !== id) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  function togglePerm(perms: string[], key: string): string[] {
    return perms.includes(key) ? perms.filter(p => p !== key) : [...perms, key];
  }

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Moderátorok</h2>
        <button onClick={() => setCreating(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
          + Új moderátor
        </button>
      </div>
      {creating && (
        <form onSubmit={handleCreate} className="mb-6 rounded-2xl border border-border bg-card p-6 space-y-4">
          <h3 className="font-bold text-base">Új moderátor létrehozása</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Felhasználónév*</label>
              <input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="user123" required /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></div>
            <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Jelszó*</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="••••••••" required /></div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">Jogosultságok</label>
            <div className="flex flex-wrap gap-2">
              {FAGYI_ALL_PERMISSIONS.map(p => (
                <button key={p.key} type="button"
                  onClick={() => setForm(f => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    form.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"
                  }`}>{p.label}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">Létrehozás</button>
            <button type="button" onClick={() => setCreating(false)} className="px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm font-semibold hover:bg-muted/80">Mégsem</button>
          </div>
        </form>
      )}
      {!mods || mods.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">Még nincs egyetlen moderátor sem.</div>
      ) : (
        <div className="space-y-3">
          {mods.map(mod => (
            <div key={mod.id} className="rounded-2xl border border-border bg-card p-5">
              {editingId === mod.id ? (
                <form onSubmit={handleEdit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
                      <input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder={mod.name} /></div>
                    <div><label className="block text-xs font-semibold text-muted-foreground mb-1">Új jelszó (üresen hagyva: változatlan)</label>
                      <input type="password" value={editForm.password} onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder="••••••••" /></div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-2">Jogosultságok</label>
                    <div className="flex flex-wrap gap-2">
                      {FAGYI_ALL_PERMISSIONS.map(p => (
                        <button key={p.key} type="button"
                          onClick={() => setEditForm(f => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            editForm.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"
                          }`}>{p.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">Mentés</button>
                    <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm font-semibold">Mégsem</button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-foreground">{mod.name || mod.username}</span>
                      <span className="text-xs text-muted-foreground font-mono">@{mod.username}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${mod.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {mod.active ? "Aktív" : "Inaktív"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mod.permissions.length === 0
                        ? <span className="text-xs text-muted-foreground italic">Nincsenek jogosultságok</span>
                        : mod.permissions.map(p => {
                            const label = FAGYI_ALL_PERMISSIONS.find(x => x.key === p)?.label ?? p;
                            return <span key={p} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{label}</span>;
                          })}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Létrehozva: {mod.createdAt}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => { setEditingId(mod.id); setEditForm({ name: mod.name, password: "", permissions: [...mod.permissions] }); }}
                      className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-semibold transition-colors">Szerkeszt</button>
                    <button onClick={() => void handleToggle(mod)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${mod.active ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}>
                      {mod.active ? "Inaktivál" : "Aktivál"}
                    </button>
                    <button onClick={() => void handleDelete(mod.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 text-xs font-semibold transition-colors">Töröl</button>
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

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
// Pontos másolata Dashboard.tsx-nek (admin-panel) — csak szakmester.hu csoport

function buildTabGroups(isAdmin: boolean) {
  return [
    {
      label: "🔨 szakmester.hu",
      tabs: [
        { id: "sz-overview" as Tab,              label: "📊 Áttekintés" },
        { id: "sz-kategoria-editor" as Tab,      label: "📂 Kategóriák" },
        { id: "sz-category-pages" as Tab,        label: "📄 Kategória leírások" },
        { id: "sz-moderation" as Tab,            label: "🚦 Moderálás" },
        { id: "sz-masters" as Tab,               label: "👷 Mesterek" },
        { id: "sz-jobs" as Tab,                  label: "📋 Hirdetések" },
        { id: "sz-suggested-categories" as Tab,  label: "💡 Javaslatok" },
        { id: "sz-users" as Tab,                 label: "👥 Felhasználók" },
        { id: "sz-seekers" as Tab,               label: "🔍 Munkát keresők" },
        { id: "sz-banners" as Tab,               label: "🖼️ Bannerek" },
        { id: "sz-articles" as Tab,              label: "📝 Cikkek" },
        { id: "sz-subscriptions" as Tab,         label: "💳 Előfizetések" },
        ...(isAdmin ? [{ id: "moderators" as Tab, label: "👤 Moderátorok" }] : []),
      ],
    },
  ];
}

function Dashboard({ onLogout, userInfo }: { onLogout: () => void; userInfo: UserInfo }) {
  const isAdmin = userInfo.role === "admin" || userInfo.permissions.includes("all");
  const TAB_GROUPS = buildTabGroups(isAdmin);
  const [tab, setTab] = useState<Tab>("sz-overview");
  const [activeGroup] = useState(0);

  async function handleLogout() {
    await api.logout().catch(() => null);
    onLogout();
  }

  const currentGroupTabs = TAB_GROUPS[activeGroup].tabs;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">fachmeister.eu</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border border-border">
            <span className="text-sm">{isAdmin ? "👑" : "👤"}</span>
            <span className="text-sm font-semibold text-foreground">{userInfo.name}</span>
            {userInfo.role === "moderator" && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Moderátor</span>
            )}
          </div>
          <button onClick={handleLogout}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10">
            Kijelentkezés
          </button>
        </div>
      </header>

      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 border-b border-transparent -mb-px">
            {TAB_GROUPS.map((group, gi) => (
              <button key={gi}
                className="px-5 py-3 text-sm font-bold border-b-2 border-primary text-primary whitespace-nowrap">
                {group.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 overflow-x-auto pt-1 pb-0">
            {currentGroupTabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {tab === "sz-overview"             && <SzakmesterStatsTab />}
        {tab === "sz-kategoria-editor"     && <SzakmesterKategoriaEditorTab />}
        {tab === "sz-category-pages"       && <SzakmesterCategoryPagesTab />}
        {tab === "sz-moderation"           && <SzakmesterModeralasTab />}
        {tab === "sz-masters"              && <SzakmesterMastersTab />}
        {tab === "sz-jobs"                 && <SzakmesterJobsTab />}
        {tab === "sz-suggested-categories" && <SzakmesterSuggestedCategoriesTab />}
        {tab === "sz-users"                && <SzakmesterUsersTab />}
        {tab === "sz-seekers"              && <SzakmesterJobSeekersTab />}
        {tab === "sz-banners"              && <SzakmesterBannersTab />}
        {tab === "sz-articles"             && <SzakmesterArticlesTab />}
        {tab === "sz-subscriptions"        && <SzakmesterSubscriptionsTab />}
        {tab === "moderators"              && <ModeratorsTab />}
      </main>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const SESSION_KEY = "fach_admin_v4";

export function FachAdmin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo>({ role: "admin", name: "Főadmin", permissions: ["all"] });

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      try {
        const info = JSON.parse(saved) as UserInfo;
        setUserInfo(info);
        setAuthed(true);
        return;
      } catch { /* ignore */ }
    }
    setAuthed(false);
  }, []);

  function handleLogin(role: Role, name: string, permissions: string[]) {
    const info: UserInfo = { role, name, permissions };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(info));
    setUserInfo(info);
    setAuthed(true);
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    tokenStore.clear();
    setAuthed(false);
  }

  return (
    <div style={ADMIN_THEME}>
      {authed === null ? (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(220,14%,96%)]">
          <div className="w-8 h-8 rounded-full border-4 border-[hsl(344,80%,50%)] border-t-transparent animate-spin" />
        </div>
      ) : authed ? (
        <Dashboard userInfo={userInfo} onLogout={handleLogout} />
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </div>
  );
}
