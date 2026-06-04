import { useState, useEffect } from "react";
import { api } from "../lib/api";
import StoresTab from "./StoresTab";
import BannersTab from "./BannersTab";
import RecipesTab from "./RecipesTab";

type Tab = "overview" | "stores" | "banners" | "recipes";

interface Stats {
  stores: number;
  banners: number;
  recipes: number;
}

function OverviewTab() {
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
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Áttekintés</h2>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div key={card.label} className={`rounded-2xl border p-8 flex flex-col items-center gap-3 ${card.color}`}>
              <span className="text-5xl">{card.emoji}</span>
              <span className="text-4xl font-bold">{card.value ?? "—"}</span>
              <span className="text-base font-semibold">{card.label}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-10 bg-card border border-border rounded-2xl p-6">
        <h3 className="font-bold text-base mb-4">Gyorshivatkozások</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>🏪 Üzletek felvétele, szerkesztése és törlése → <strong>Üzletek</strong> tab</li>
          <li>🖼️ Hirdetési bannerek kezelése → <strong>Bannerek</strong> tab</li>
          <li>📖 Receptek hozzáadása, szerkesztése, törlése → <strong>Receptek</strong> tab</li>
        </ul>
      </div>
    </div>
  );
}

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");

  async function handleLogout() {
    await api.logout().catch(() => null);
    onLogout();
  }

  const TABS: { id: Tab; label: string }[] = [
    { id: "overview", label: "📊 Áttekintés" },
    { id: "stores", label: "🏪 Üzletek" },
    { id: "banners", label: "🖼️ Bannerek" },
    { id: "recipes", label: "📖 Receptek" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🍦</span>
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">fagyi.com Admin</h1>
            <p className="text-xs text-muted-foreground">Tartalomkezelő felület</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
        >
          Kijelentkezés
        </button>
      </header>

      <div className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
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

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {tab === "overview" && <OverviewTab />}
        {tab === "stores" && <StoresTab />}
        {tab === "banners" && <BannersTab />}
        {tab === "recipes" && <RecipesTab />}
      </main>
    </div>
  );
}
