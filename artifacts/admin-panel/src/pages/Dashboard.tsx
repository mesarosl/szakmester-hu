import { useState, useEffect } from "react";
import { api, type NewsletterSubscriber } from "../lib/api";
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
  | "munkaborze";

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
      <h2 className="text-xl font-bold mb-6">Hírlevél feliratkozók</h2>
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

const TAB_GROUPS = [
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
      { id: "sz-moderation" as Tab, label: "🚦 Moderálás" },
      { id: "sz-masters" as Tab, label: "👷 Mesterek" },
      { id: "sz-jobs" as Tab, label: "📋 Hirdetések" },
      { id: "sz-kategoria-editor" as Tab, label: "🗂️ Kategória szerkesztő" },
      { id: "sz-suggested-categories" as Tab, label: "💡 Javaslatok" },
      { id: "sz-category-pages" as Tab, label: "📖 Mesterségek leírása" },
      { id: "sz-users" as Tab, label: "👥 Felhasználók" },
      { id: "sz-seekers" as Tab, label: "🔍 Munkát keresők" },
      { id: "sz-banners" as Tab, label: "🖼️ Bannerek" },
      { id: "sz-articles" as Tab, label: "📝 Cikkek" },
      { id: "sz-subscriptions" as Tab, label: "💳 Előfizetések" },
    ],
  },
];

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("sz-overview");
  const [activeGroup, setActiveGroup] = useState<0 | 1>(1);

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
            <p className="text-xs text-muted-foreground">fagyi.com · szakmester.hu</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ExportButton />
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
      </main>
    </div>
  );
}
