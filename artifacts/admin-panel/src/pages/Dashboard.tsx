import { useState } from "react";
import { api } from "../lib/api";
import StoresTab from "./StoresTab";
import BannersTab from "./BannersTab";

type Tab = "stores" | "banners";

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("stores");

  async function handleLogout() {
    await api.logout().catch(() => null);
    onLogout();
  }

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
        <div className="max-w-6xl mx-auto px-6 flex gap-1">
          {(["stores", "banners"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                tab === t
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "stores" ? "🏪 Üzletek" : "🖼️ Bannerek"}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {tab === "stores" ? <StoresTab /> : <BannersTab />}
      </main>
    </div>
  );
}
