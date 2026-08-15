/**
 * FachAdmin.tsx — Identisch mit dem szakmester Admin-Panel
 * Login → Länderauswahl → Dashboard (gleiche Struktur wie Dashboard.tsx)
 */
import { useState } from "react";
import FachStatsTab from "./admin/FachStatsTab";
import FachMastersTab from "./admin/FachMastersTab";
import FachJobsTab from "./admin/FachJobsTab";
import FachCategoriesTab from "./admin/FachCategoriesTab";
import FachUsersTab from "./admin/FachUsersTab";
import FachSeekersTab from "./admin/FachSeekersTab";
import FachBannersTab from "./admin/FachBannersTab";
import FachArticlesTab from "./admin/FachArticlesTab";
import FachSubscriptionsTab from "./admin/FachSubscriptionsTab";

// ─── AUTH ─────────────────────────────────────────────────────────────────────
const ADMIN_PW    = "fachmeister2024";
const SESSION_KEY = "fach_admin_v3";
const SESSION_CTY = "fach_admin_country";

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    await new Promise(r => setTimeout(r, 300));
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

          {/* Rolle Auswahl — nur Hauptadmin */}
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

// ─── COUNTRY SELECTOR ─────────────────────────────────────────────────────────
type Country = "at" | "de";

function CountrySelector({ onSelect }: { onSelect: (c: Country) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-lg px-4">
        <div className="text-center mb-10">
          <div className="text-3xl font-black mb-2 tracking-tight">
            <span style={{ color: "#f97316" }}>FACH</span>
            <span className="text-foreground">MEISTER</span>
            <span className="text-muted-foreground text-sm font-normal">.eu</span>
          </div>
          <h2 className="text-xl font-bold text-foreground mt-2">Land auswählen</h2>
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
              <div className="text-sm text-muted-foreground mt-1">AT · Österreichischer Markt</div>
            </div>
          </button>
          <button
            onClick={() => onSelect("de")}
            className="group bg-card border-2 border-border hover:border-primary rounded-2xl p-8 flex flex-col items-center gap-4 transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <span className="text-7xl">🇩🇪</span>
            <div className="text-center">
              <div className="font-black text-xl text-foreground group-hover:text-primary transition-colors">Deutschland</div>
              <div className="text-sm text-muted-foreground mt-1">DE · Deutscher Markt</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── TAB TYPES ────────────────────────────────────────────────────────────────
type Tab =
  | "at-overview" | "at-masters" | "at-jobs" | "at-categories" | "at-users"
  | "at-seekers" | "at-banners" | "at-articles" | "at-subscriptions"
  | "de-overview" | "de-masters" | "de-jobs" | "de-categories" | "de-users"
  | "de-seekers" | "de-banners" | "de-articles" | "de-subscriptions";

function buildTabGroups() {
  const tabs = [
    { id: "overview" as const, label: "📊 Übersicht" },
    { id: "masters" as const, label: "👷 Handwerker" },
    { id: "jobs" as const, label: "📋 Jobbörse" },
    { id: "categories" as const, label: "📂 Kategorien" },
    { id: "users" as const, label: "👥 Benutzer" },
    { id: "seekers" as const, label: "🔍 Arbeitssuchende" },
    { id: "banners" as const, label: "🖼️ Banner" },
    { id: "articles" as const, label: "📝 Artikel" },
    { id: "subscriptions" as const, label: "💳 Abonnements" },
  ];
  return [
    {
      label: "🇦🇹 Österreich",
      country: "at" as Country,
      tabs: tabs.map(t => ({ id: `at-${t.id}` as Tab, label: t.label })),
    },
    {
      label: "🇩🇪 Deutschland",
      country: "de" as Country,
      tabs: tabs.map(t => ({ id: `de-${t.id}` as Tab, label: t.label })),
    },
  ];
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({
  country,
  onChangeCountry,
  onLogout,
}: {
  country: Country;
  onChangeCountry: () => void;
  onLogout: () => void;
}) {
  const TAB_GROUPS = buildTabGroups();
  const activeGroupIndex = country === "at" ? 0 : 1;
  const [activeGroup, setActiveGroup] = useState<number>(activeGroupIndex);
  const [tab, setTab] = useState<Tab>(TAB_GROUPS[activeGroupIndex].tabs[0].id);

  const currentGroupTabs = TAB_GROUPS[activeGroup].tabs;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header — identisch mit Dashboard.tsx */}
      <header className="bg-card border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">Admin Panel</h1>
            <p className="text-xs text-muted-foreground">fachmeister.eu · {country === "at" ? "🇦🇹 Österreich" : "🇩🇪 Deutschland"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border border-border">
            <span className="text-sm">👑</span>
            <span className="text-sm font-semibold text-foreground">Hauptadmin</span>
          </div>
          <button
            onClick={onChangeCountry}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-muted/60 border border-border font-semibold"
          >
            {country === "at" ? "🇦🇹" : "🇩🇪"} Land wechseln
          </button>
          <button
            onClick={onLogout}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            Abmelden
          </button>
        </div>
      </header>

      {/* Two-level tab navigation — identisch mit Dashboard.tsx */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          {/* Group row */}
          <div className="flex gap-1 border-b border-transparent -mb-px">
            {TAB_GROUPS.map((group, gi) => (
              <button
                key={gi}
                onClick={() => {
                  setActiveGroup(gi);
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
          {/* Tab row */}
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

      {/* Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        {(tab === "at-overview"       || tab === "de-overview")       && <FachStatsTab />}
        {(tab === "at-masters"        || tab === "de-masters")        && <FachMastersTab />}
        {(tab === "at-jobs"           || tab === "de-jobs")           && <FachJobsTab />}
        {(tab === "at-categories"     || tab === "de-categories")     && <FachCategoriesTab />}
        {(tab === "at-users"          || tab === "de-users")          && <FachUsersTab />}
        {(tab === "at-seekers"        || tab === "de-seekers")        && <FachSeekersTab />}
        {(tab === "at-banners"        || tab === "de-banners")        && <FachBannersTab />}
        {(tab === "at-articles"       || tab === "de-articles")       && <FachArticlesTab />}
        {(tab === "at-subscriptions"  || tab === "de-subscriptions")  && <FachSubscriptionsTab />}
      </main>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
type Screen = "login" | "country" | "dashboard";

export function FachAdmin() {
  const [screen, setScreen] = useState<Screen>(() =>
    sessionStorage.getItem(SESSION_KEY) === "1" ? "country" : "login"
  );
  const [country, setCountry] = useState<Country>(() =>
    (sessionStorage.getItem(SESSION_CTY) as Country | null) ?? "at"
  );

  function handleLogin() {
    sessionStorage.setItem(SESSION_KEY, "1");
    setScreen("country");
  }
  function handleSelectCountry(c: Country) {
    setCountry(c);
    sessionStorage.setItem(SESSION_CTY, c);
    setScreen("dashboard");
  }
  function handleChangeCountry() {
    setScreen("country");
  }
  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_CTY);
    setScreen("login");
  }

  if (screen === "login")   return <LoginPage onLogin={handleLogin} />;
  if (screen === "country") return <CountrySelector onSelect={handleSelectCountry} />;
  return (
    <Dashboard
      country={country}
      onChangeCountry={handleChangeCountry}
      onLogout={handleLogout}
    />
  );
}
