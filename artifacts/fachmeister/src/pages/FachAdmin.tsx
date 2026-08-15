/**
 * FachAdmin.tsx — Dashboard.tsx PONTOS MÁSOLATA (fachmeister.eu)
 * Login → Dashboard  (azonos struktúra mint szakmester admin)
 * Különbség:
 *  - FACHMEISTER.EU branding
 *  - Két ország-csoport: 🇦🇹 Österreich | 🇩🇪 Deutschland
 *  - AT Moderátor: csak AT group látható
 *  - DE Moderátor: csak DE group látható
 *  - Főadmin (fachmeister2024): mindkét group látható
 */
import { useState, useRef } from "react";
import { fachApi, type FachCountry } from "../lib/fach-api";

// ── CSS-változók felülírása: azonos design mint szakmester admin-panel ─────────
// A fachmeister SPA navy-t használ, az admin panel korall-pinket kell mutatni.
const ADMIN_THEME: React.CSSProperties = {
  "--background":           "220 14% 96%",
  "--foreground":           "222 47% 11%",
  "--card":                 "0 0% 100%",
  "--card-foreground":      "222 47% 11%",
  "--border":               "214 32% 91%",
  "--input":                "214 32% 91%",
  "--ring":                 "344 80% 50%",
  "--primary":              "344 80% 50%",   // korall-pink — azonos szakmester admin-panel
  "--primary-foreground":   "0 0% 100%",
  "--secondary":            "210 40% 96%",
  "--secondary-foreground": "222 47% 11%",
  "--muted":                "210 40% 96%",
  "--muted-foreground":     "215 20% 55%",
  "--accent":               "210 40% 93%",
  "--accent-foreground":    "222 47% 11%",
  "--destructive":          "0 72% 51%",
  "--destructive-foreground":"0 0% 100%",
  "--popover":              "0 0% 100%",
  "--popover-foreground":   "222 47% 11%",
} as React.CSSProperties;
import FachStatsTab from "./admin/FachStatsTab";
import FachMastersTab from "./admin/FachMastersTab";
import FachJobsTab from "./admin/FachJobsTab";
import FachCategoriesTab from "./admin/FachCategoriesTab";
import FachKategoriaEditorTab from "./admin/FachKategoriaEditorTab";
import FachCategoryPagesTab from "./admin/FachCategoryPagesTab";
import FachSuggestedCategoriesTab from "./admin/FachSuggestedCategoriesTab";
import FachModeralasTab from "./admin/FachModeralasTab";
import FachUsersTab from "./admin/FachUsersTab";
import FachSeekersTab from "./admin/FachSeekersTab";
import FachBannersTab from "./admin/FachBannersTab";
import FachArticlesTab from "./admin/FachArticlesTab";
import FachSubscriptionsTab from "./admin/FachSubscriptionsTab";
import FachModeratorsTab from "./admin/FachModeratorsTab";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const ADMIN_PW = "fachmeister2024";
const SESSION_KEY = "fach_admin_v4";

// ─── USER INFO ────────────────────────────────────────────────────────────────
export interface FachUserInfo {
  role: "admin" | "moderator";
  country: FachCountry;
  name: string;
  permissions: string[];
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
type LoginRole = "admin" | "moderator";

function LoginPage({ onLogin }: { onLogin: (info: FachUserInfo) => void }) {
  const [role, setRole] = useState<LoginRole>("admin");
  const [username, setUsername] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (role === "admin") {
        // Client-side check for Hauptadmin
        if (pw !== ADMIN_PW) throw new Error("Falsches Passwort.");
        onLogin({ role: "admin", country: "both", name: "Hauptadmin", permissions: ["all"] });
      } else {
        // Server-side moderator login
        if (!username || !pw) throw new Error("Benutzername und Passwort erforderlich.");
        const res = await fachApi.loginModerator(username, pw);
        onLogin({ role: "moderator", country: res.country, name: res.name, permissions: res.permissions });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anmeldefehler.");
    } finally {
      setLoading(false);
    }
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

          {/* Szerepkör választó — identisch LoginPage.tsx-szel */}
          <div className="flex rounded-xl border border-border overflow-hidden mb-5">
            <button
              type="button"
              onClick={() => { setRole("admin"); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "admin" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              👑 Hauptadmin
            </button>
            <button
              type="button"
              onClick={() => { setRole("moderator"); setError(""); }}
              className={`flex-1 py-2.5 text-sm font-bold transition-colors ${
                role === "moderator" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
              }`}
            >
              👤 Moderator
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === "moderator" && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Benutzername</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setError(""); }}
                  className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
                  placeholder="benutzername"
                  autoFocus
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Passwort</label>
              <input
                type="password"
                value={pw}
                onChange={e => { setPw(e.target.value); setError(""); }}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
                placeholder="••••••••••"
                autoFocus={role === "admin"}
                required
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading || !pw || (role === "moderator" && !username)}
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

// ─── TAB TYPES ────────────────────────────────────────────────────────────────
type Tab =
  | "at-overview" | "at-kategoria-editor" | "at-category-pages" | "at-moderation"
  | "at-masters" | "at-jobs" | "at-suggested-categories" | "at-users"
  | "at-seekers" | "at-banners" | "at-articles" | "at-subscriptions" | "at-moderators"
  | "de-overview" | "de-kategoria-editor" | "de-category-pages" | "de-moderation"
  | "de-masters" | "de-jobs" | "de-suggested-categories" | "de-users"
  | "de-seekers" | "de-banners" | "de-articles" | "de-subscriptions" | "de-moderators";

function buildTabGroups(isAdmin: boolean): Array<{
  label: string;
  country: FachCountry;
  tabs: Array<{ id: Tab; label: string }>;
}> {
  const baseTabs = (prefix: "at" | "de") => [
    { id: `${prefix}-overview` as Tab,              label: "📊 Übersicht" },
    { id: `${prefix}-kategoria-editor` as Tab,      label: "📂 Kategorien" },
    { id: `${prefix}-category-pages` as Tab,        label: "📄 Kategorie-Beschreibungen" },
    { id: `${prefix}-moderation` as Tab,            label: "🚦 Moderierung" },
    { id: `${prefix}-masters` as Tab,               label: "👷 Handwerker" },
    { id: `${prefix}-jobs` as Tab,                  label: "📋 Jobbörse" },
    { id: `${prefix}-suggested-categories` as Tab,  label: "💡 Vorschläge" },
    { id: `${prefix}-users` as Tab,                 label: "👥 Benutzer" },
    { id: `${prefix}-seekers` as Tab,               label: "🔍 Arbeitssuchende" },
    { id: `${prefix}-banners` as Tab,               label: "🖼️ Banner" },
    { id: `${prefix}-articles` as Tab,              label: "📝 Artikel" },
    { id: `${prefix}-subscriptions` as Tab,         label: "💳 Abonnements" },
    ...(isAdmin ? [{ id: `${prefix}-moderators` as Tab, label: "👤 Moderatoren" }] : []),
  ];
  return [
    { label: "🇦🇹 Österreich", country: "at" as FachCountry, tabs: baseTabs("at") },
    { label: "🇩🇪 Deutschland", country: "de" as FachCountry, tabs: baseTabs("de") },
  ];
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ onLogout, userInfo }: { onLogout: () => void; userInfo: FachUserInfo }) {
  const isAdmin = userInfo.role === "admin";
  const ALL_GROUPS = buildTabGroups(isAdmin);

  // Szűrés: moderátor csak a saját country-ját látja
  const visibleGroups = isAdmin
    ? ALL_GROUPS
    : ALL_GROUPS.filter(g => g.country === userInfo.country || userInfo.country === "both");

  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [tab, setTab] = useState<Tab>(visibleGroups[0]?.tabs[0]?.id ?? "at-overview");

  const currentGroup = visibleGroups[activeGroupIdx];
  const currentTabs = currentGroup?.tabs ?? [];

  function handleGroupChange(idx: number) {
    setActiveGroupIdx(idx);
    setTab(visibleGroups[idx]?.tabs[0]?.id ?? "at-overview");
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header — identisch Dashboard.tsx-szel */}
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
            {!isAdmin && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                {userInfo.country === "at" ? "🇦🇹 AT" : userInfo.country === "de" ? "🇩🇪 DE" : "🌍"} Moderator
              </span>
            )}
          </div>
          <button
            onClick={onLogout}
            className="text-sm text-muted-foreground hover:text-destructive transition-colors px-3 py-1.5 rounded-lg hover:bg-destructive/10"
          >
            Abmelden
          </button>
        </div>
      </header>

      {/* Two-level tab navigation — IDENTISCH Dashboard.tsx-szel */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6">
          {/* Group row */}
          <div className="flex gap-1 border-b border-transparent -mb-px">
            {visibleGroups.map((group, gi) => (
              <button
                key={gi}
                onClick={() => handleGroupChange(gi)}
                className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeGroupIdx === gi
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
            {currentTabs.map(t => (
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
        {(tab === "at-overview"             || tab === "de-overview")             && <FachStatsTab />}
        {(tab === "at-kategoria-editor"     || tab === "de-kategoria-editor")     && <FachKategoriaEditorTab />}
        {(tab === "at-category-pages"       || tab === "de-category-pages")       && <FachCategoryPagesTab />}
        {(tab === "at-moderation"           || tab === "de-moderation")           && <FachModeralasTab />}
        {(tab === "at-masters"              || tab === "de-masters")              && <FachMastersTab />}
        {(tab === "at-jobs"                 || tab === "de-jobs")                 && <FachJobsTab />}
        {(tab === "at-suggested-categories" || tab === "de-suggested-categories") && <FachSuggestedCategoriesTab />}
        {(tab === "at-users"                || tab === "de-users")                && <FachUsersTab />}
        {(tab === "at-seekers"              || tab === "de-seekers")              && <FachSeekersTab />}
        {(tab === "at-banners"              || tab === "de-banners")              && <FachBannersTab />}
        {(tab === "at-articles"             || tab === "de-articles")             && <FachArticlesTab />}
        {(tab === "at-subscriptions"        || tab === "de-subscriptions")        && <FachSubscriptionsTab />}
        {(tab === "at-moderators"           || tab === "de-moderators")           && <FachModeratorsTab />}
        {/* Legacy: FachCategoriesTab nem törlöm, de tab már nem mutat rá */}
        {false && <FachCategoriesTab />}
      </main>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
type Screen = "login" | "dashboard";

export function FachAdmin() {
  const [screen, setScreen] = useState<Screen>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) { JSON.parse(saved); return "dashboard"; }
    } catch { /* ignore */ }
    return "login";
  });

  const [userInfo, setUserInfo] = useState<FachUserInfo>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) return JSON.parse(saved) as FachUserInfo;
    } catch { /* ignore */ }
    return { role: "admin", country: "both", name: "Hauptadmin", permissions: ["all"] };
  });

  function handleLogin(info: FachUserInfo) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(info));
    setUserInfo(info);
    setScreen("dashboard");
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setScreen("login");
  }

  // ── CSS-változó override: azonos kinézet mint szakmester admin panel ──────────
  // A fachmeister SPA navy-t örökölne; itt felülírjuk korall-pinkre.
  return (
    <div style={ADMIN_THEME}>
      {screen === "login"
        ? <LoginPage onLogin={handleLogin} />
        : <Dashboard userInfo={userInfo} onLogout={handleLogout} />}
    </div>
  );
}
