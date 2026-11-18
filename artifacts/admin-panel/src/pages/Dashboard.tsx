import { useState, useEffect } from "react";
import { api, type NewsletterSubscriber, type Moderator } from "../lib/api";
import { downloadCsv } from "../lib/csv";
import type { UserInfo } from "../App";
import StoresTab from "./StoresTab";
import BannersTab from "./BannersTab";
import RecipesTab from "./RecipesTab";
import SzakmesterStatsTab from "./SzakmesterStatsTab";
import SzakmesterMastersTab from "./SzakmesterMastersTab";
import SzakmesterJobsTab from "./SzakmesterJobsTab";
import SzakmesterCategoriesTab from "./SzakmesterCategoriesTab";
import SzakmesterKategoriaEditorTab from "./SzakmesterKategoriaEditorTab";
import SzakmesterUsersTab from "./SzakmesterUsersTab";
import SzakmesterBannersTab from "./SzakmesterBannersTab";
import SzakmesterArticlesTab from "./SzakmesterArticlesTab";
import SzakmesterSubscriptionsTab from "./SzakmesterSubscriptionsTab";
import SzakmesterJobSeekersTab from "./SzakmesterJobSeekersTab";
import SzakmesterModeralasTab from "./SzakmesterModeralasTab";
import SzakmesterSuggestedCategoriesTab from "./SzakmesterSuggestedCategoriesTab";
import SzakmesterCategoryPagesTab from "./SzakmesterCategoryPagesTab";
import TippekTab from "./TippekTab";
import SzakmesterekTab from "./SzakmesterekTab";
import MunkaborzeTab from "./MunkaborzeTab";

function ExportButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleExport() {
    setState("loading");
    try {
      const res = await fetch("/api/admin/export", { credentials: "include" });
      if (!res.ok) throw new Error("Hiba");
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `fagyi-com-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      setState("done");
      setTimeout(() => setState("idle"), 4000);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 4000);
    }
  }

  return (
    <button
      onClick={() => void handleExport()}
      disabled={state === "loading"}
      title="Weboldal ZIP letöltése cPanel-re"
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
        state === "done"
          ? "bg-green-50 text-green-700 border-green-200"
          : state === "error"
          ? "bg-red-50 text-red-600 border-red-200"
          : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {state === "loading" ? (
        <><span className="w-3.5 h-3.5 rounded-full border-2 border-primary/40 border-t-primary animate-spin" /> Exportálás…</>
      ) : state === "done" ? (
        <>✓ Letöltve!</>
      ) : state === "error" ? (
        <>✗ Hiba</>
      ) : (
        <>⬇️ ZIP</>
      )}
    </button>
  );
}

type Tab =
  | "fagyi-overview"
  | "stores"
  | "banners"
  | "recipes"
  | "newsletter"
  | "tippek"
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
  | "szakmesterek"
  | "munkaborze"
  | "moderators";

interface Stats {
  stores: number;
  banners: number;
  recipes: number;
  newsletter: number;
}

function FagyiOverviewTab() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then(setStats)
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Üzletek", value: stats?.stores, emoji: "🏪", color: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Bannerek", value: stats?.banners, emoji: "🖼️", color: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Receptek", value: stats?.recipes, emoji: "📖", color: "bg-pink-50 border-pink-200 text-pink-700" },
    { label: "Feliratkozók", value: stats?.newsletter, emoji: "📧", color: "bg-green-50 border-green-200 text-green-700" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">fagyi.com – Áttekintés</h2>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card) => (
            <div key={card.label} className={`rounded-2xl border p-8 flex flex-col items-center gap-3 ${card.color}`}>
              <span className="text-5xl">{card.emoji}</span>
              <span className="text-4xl font-bold">{card.value ?? "—"}</span>
              <span className="text-base font-semibold">{card.label}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-8 bg-card border border-border rounded-2xl p-6">
        <h3 className="font-bold text-base mb-3">fagyi.com – Gyorshivatkozások</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>🏪 Üzletek → <strong>Üzletek</strong> tab</li>
          <li>🖼️ Bannerek → <strong>Bannerek</strong> tab</li>
          <li>📖 Receptek → <strong>Receptek</strong> tab</li>
          <li>📧 Feliratkozók → <strong>Feliratkozók</strong> tab</li>
        </ul>
      </div>
    </div>
  );
}

function NewsletterTab() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getNewsletterSubscribers()
      .then(setSubscribers)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Hiba történt"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Hírlevél feliratkozók</h2>
        <button
          type="button"
          disabled={loading || !!error || !subscribers?.length}
          onClick={() => downloadCsv("fagyi-newsletter", ["email", "name", "date"],
            (subscribers ?? []).map(sub => [sub.email, sub.name, sub.subscribedAt]))}
          className="px-4 py-2 rounded-lg text-sm font-semibold border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export CSV
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>
      ) : !subscribers || subscribers.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Még nincsenek feliratkozók.
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="px-6 py-3 bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Összesen: {subscribers.length} feliratkozó
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-card">
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">#</th>
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">E-mail</th>
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Név</th>
                  <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Feliratkozás dátuma</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((sub, idx) => (
                  <tr key={sub.id} className={`border-b border-border last:border-0 ${idx % 2 === 0 ? "bg-card" : "bg-muted/20"}`}>
                    <td className="px-6 py-3 text-muted-foreground">{sub.id}</td>
                    <td className="px-6 py-3 font-medium">{sub.email}</td>
                    <td className="px-6 py-3 text-muted-foreground">{sub.name ?? "—"}</td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {new Date(sub.subscribedAt).toLocaleString("hu-HU", {
                        year: "numeric", month: "2-digit", day: "2-digit",
                        hour: "2-digit", minute: "2-digit",
                      })}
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

function buildTabGroups(isAdmin: boolean) {
  return [
    {
      label: "🍦 fagyi.com",
      tabs: [
        { id: "fagyi-overview" as Tab, label: "📊 Áttekintés" },
        { id: "stores" as Tab, label: "🏪 Üzletek" },
        { id: "banners" as Tab, label: "🖼️ Bannerek" },
        { id: "recipes" as Tab, label: "📖 Receptek" },
        { id: "newsletter" as Tab, label: "📧 Feliratkozók" },
      ],
    },
    {
      label: "🔨 szakmester.hu",
      tabs: [
        { id: "sz-overview" as Tab, label: "📊 Áttekintés" },
        { id: "sz-kategoria-editor" as Tab, label: "📂 Kategóriák" },
        { id: "sz-category-pages" as Tab, label: "📄 Kategória leírások" },
        { id: "sz-moderation" as Tab, label: "🚦 Moderálás" },
        { id: "sz-masters" as Tab, label: "👷 Mesterek" },
        { id: "sz-jobs" as Tab, label: "📋 Hirdetések" },
        { id: "sz-suggested-categories" as Tab, label: "💡 Javaslatok" },
        { id: "sz-users" as Tab, label: "👥 Felhasználók" },
        { id: "sz-seekers" as Tab, label: "🔍 Munkát keresők" },
        { id: "sz-banners" as Tab, label: "🖼️ Bannerek" },
        { id: "sz-articles" as Tab, label: "📝 Cikkek" },
        { id: "sz-subscriptions" as Tab, label: "💳 Előfizetések" },
        ...(isAdmin ? [{ id: "moderators" as Tab, label: "👤 Moderátorok" }] : []),
      ],
    },
  ];
}

// ── Moderátor kezelő tab ──────────────────────────────────────────────────────
const FAGYI_ALL_PERMISSIONS = [
  { key: "stores", label: "🏪 Üzletek (fagyi)" },
  { key: "banners", label: "🖼️ Bannerek (fagyi)" },
  { key: "recipes", label: "📖 Receptek (fagyi)" },
  { key: "newsletter", label: "📧 Feliratkozók" },
  { key: "sz_masters", label: "👷 Mesterek (szakmester)" },
  { key: "sz_jobs", label: "📋 Hirdetések (szakmester)" },
  { key: "sz_articles", label: "📝 Cikkek (szakmester)" },
  { key: "sz_banners", label: "🖼️ Bannerek (szakmester)" },
  { key: "sz_moderation", label: "🚦 Moderálás (szakmester)" },
];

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
      setMods((prev) => [...(prev ?? []), mod]);
      setForm({ username: "", name: "", password: "", permissions: [] });
      setCreating(false);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId === null) return;
    try {
      const updated = await api.updateModerator(editingId, editForm);
      setMods((prev) => prev?.map((m) => m.id === editingId ? { ...m, ...updated } : m) ?? null);
      setEditingId(null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleToggle(mod: Moderator) {
    try {
      const updated = await api.updateModerator(mod.id, { active: !mod.active });
      setMods((prev) => prev?.map((m) => m.id === mod.id ? { ...m, ...updated } : m) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  async function handleDelete(id: number) {
    if (!confirm("Biztosan törlöd ezt a moderátort?")) return;
    try {
      await api.deleteModerator(id);
      setMods((prev) => prev?.filter((m) => m.id !== id) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  function togglePerm(perms: string[], key: string): string[] {
    return perms.includes(key) ? perms.filter((p) => p !== key) : [...perms, key];
  }

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;
  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Moderátorok</h2>
        <button
          onClick={() => setCreating(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          + Új moderátor
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="mb-6 rounded-2xl border border-border bg-card p-6 space-y-4">
          <h3 className="font-bold text-base">Új moderátor létrehozása</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Felhasználónév*</label>
              <input value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="user123" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="Kovács Moderátor" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Jelszó*</label>
              <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="••••••••" required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">Jogosultságok</label>
            <div className="flex flex-wrap gap-2">
              {FAGYI_ALL_PERMISSIONS.map((p) => (
                <button key={p.key} type="button"
                  onClick={() => setForm((f) => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    form.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"
                  }`}
                >{p.label}</button>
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
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-muted-foreground">
          Még nincs egyetlen moderátor sem.
        </div>
      ) : (
        <div className="space-y-3">
          {mods.map((mod) => (
            <div key={mod.id} className="rounded-2xl border border-border bg-card p-5">
              {editingId === mod.id ? (
                <form onSubmit={handleEdit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
                      <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder={mod.name} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground mb-1">Új jelszó (üresen hagyva: változatlan)</label>
                      <input type="password" value={editForm.password} onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm" placeholder="••••••••" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-2">Jogosultságok</label>
                    <div className="flex flex-wrap gap-2">
                      {FAGYI_ALL_PERMISSIONS.map((p) => (
                        <button key={p.key} type="button"
                          onClick={() => setEditForm((f) => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            editForm.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:border-primary/50"
                          }`}
                        >{p.label}</button>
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
                      {mod.permissions.length === 0 ? (
                        <span className="text-xs text-muted-foreground italic">Nincsenek jogosultságok</span>
                      ) : (
                        mod.permissions.map((p) => {
                          const label = FAGYI_ALL_PERMISSIONS.find((x) => x.key === p)?.label ?? p;
                          return <span key={p} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{label}</span>;
                        })
                      )}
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

export default function Dashboard({ onLogout, userInfo }: { onLogout: () => void; userInfo: UserInfo }) {
  const [tab, setTab] = useState<Tab>("sz-overview");
  const [activeGroup, setActiveGroup] = useState<0 | 1>(1);

  async function handleLogout() {
    await api.logout().catch(() => null);
    onLogout();
  }

  const isAdmin = userInfo.role === "admin" || userInfo.permissions.includes("all");
  const TAB_GROUPS = buildTabGroups(isAdmin);
  const currentGroupTabs = TAB_GROUPS[activeGroup].tabs;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">fagyi.com · szakmester.hu</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border border-border">
            <span className="text-sm">{userInfo.role === "admin" ? "👑" : "👤"}</span>
            <span className="text-sm font-semibold text-foreground">{userInfo.name}</span>
            {userInfo.role === "moderator" && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Moderátor</span>
            )}
          </div>
          {userInfo.role === "admin" && <ExportButton />}
          <button
            onClick={handleLogout}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            Kijelentkezés
          </button>
        </div>
      </header>

      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 border-b border-transparent -mb-px">
            {TAB_GROUPS.map((group, gi) => (
              <button
                key={gi}
                onClick={() => {
                  setActiveGroup(gi as 0 | 1);
                  setTab(TAB_GROUPS[gi].tabs[0].id);
                }}
                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeGroup === gi
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1 overflow-x-auto pt-1 pb-0">
            {currentGroupTabs.map((t) => (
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

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {tab === "fagyi-overview" && <FagyiOverviewTab />}
        {tab === "stores" && <StoresTab />}
        {tab === "banners" && <BannersTab />}
        {tab === "recipes" && <RecipesTab />}
        {tab === "tippek" && <TippekTab />}
        {tab === "szakmesterek" && <SzakmesterekTab />}
        {tab === "munkaborze" && <MunkaborzeTab />}
        {tab === "newsletter" && <NewsletterTab />}
        {tab === "sz-overview" && <SzakmesterStatsTab />}
        {tab === "sz-moderation" && <SzakmesterModeralasTab />}
        {tab === "sz-masters" && <SzakmesterMastersTab />}
        {tab === "sz-jobs" && <SzakmesterJobsTab />}
        {tab === "sz-categories" && <SzakmesterCategoriesTab />}
        {tab === "sz-kategoria-editor" && <SzakmesterKategoriaEditorTab />}
        {tab === "sz-suggested-categories" && <SzakmesterSuggestedCategoriesTab />}
        {tab === "sz-users" && <SzakmesterUsersTab />}
        {tab === "sz-seekers" && <SzakmesterJobSeekersTab />}
        {tab === "sz-banners" && <SzakmesterBannersTab />}
        {tab === "sz-articles" && <SzakmesterArticlesTab />}
        {tab === "sz-subscriptions" && <SzakmesterSubscriptionsTab />}
        {tab === "sz-category-pages" && <SzakmesterCategoryPagesTab />}
        {tab === "moderators" && <ModeratorsTab />}
      </main>
    </div>
  );
}
