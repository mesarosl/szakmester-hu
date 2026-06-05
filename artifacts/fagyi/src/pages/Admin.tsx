import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { COUNTIES } from "@/lib/storesData";

const API = "/api/admin";

type Store = {
  id: number;
  name: string;
  county: string;
  city: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  description: string;
  rating?: string;
  hours?: string;
};

type Recipe = {
  id: number;
  title: string;
  slug: string;
  category: string;
  difficulty: string;
  time: string;
};

type Subscriber = {
  id: number;
  email: string;
  name?: string;
  subscribedAt: string;
};

const emptyStore: Omit<Store, "id"> = {
  name: "", county: "Budapest", city: "", address: "",
  phone: "", email: "", website: "", facebook: "", instagram: "", tiktok: "",
  description: "", rating: "", hours: "",
};

function useAdminAuth() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("fagyi-admin") === "1");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const login = useCallback(async (pw: string) => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password: pw }),
      });
      if (r.ok) {
        sessionStorage.setItem("fagyi-admin", "1");
        setAuthed(true);
      } else {
        toast({ title: "Hibás jelszó", variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const logout = useCallback(() => {
    sessionStorage.removeItem("fagyi-admin");
    setAuthed(false);
  }, []);

  return { authed, loading, login, logout };
}

function LoginScreen({ onLogin, loading }: { onLogin: (pw: string) => void; loading: boolean }) {
  const [pw, setPw] = useState("");
  return (
    <div className="min-h-screen bg-[#1A0F0A] flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-sm text-center">
        <div className="text-5xl mb-4">🍦</div>
        <h1 className="text-2xl font-serif font-bold text-foreground mb-1">fagyi.com Admin</h1>
        <p className="text-sm text-muted-foreground mb-7">Adatkezelő felület</p>
        <form onSubmit={(e) => { e.preventDefault(); onLogin(pw); }} className="space-y-4">
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Admin jelszó"
            className="w-full border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
          />
          <Button type="submit" className="w-full rounded-xl" disabled={loading || !pw}>
            {loading ? "Belépés…" : "Belépés"}
          </Button>
        </form>
      </div>
    </div>
  );
}

function StoresTab() {
  const [stores, setStores] = useState<Store[]>([]);
  const [form, setForm] = useState<Omit<Store, "id"> | Store>(emptyStore);
  const [editId, setEditId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const load = useCallback(async () => {
    const r = await fetch(`${API}/stores`, { credentials: "include" });
    if (r.ok) setStores(await r.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const method = editId !== null ? "PUT" : "POST";
    const url = editId !== null ? `${API}/stores/${editId}` : `${API}/stores`;
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });
    if (r.ok) {
      toast({ title: editId !== null ? "Üzlet frissítve" : "Üzlet hozzáadva" });
      setShowForm(false);
      setEditId(null);
      setForm(emptyStore);
      load();
    } else {
      toast({ title: "Hiba", variant: "destructive" });
    }
  };

  const del = async (id: number, name: string) => {
    if (!confirm(`Töröljük: "${name}"?`)) return;
    const r = await fetch(`${API}/stores/${id}`, { method: "DELETE", credentials: "include" });
    if (r.ok) { toast({ title: "Törölve" }); load(); }
  };

  const startEdit = (s: Store) => {
    setForm({ ...s });
    setEditId(s.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtered = stores.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase()) ||
    s.county.toLowerCase().includes(search.toLowerCase())
  );

  const field = (key: keyof typeof emptyStore, label: string, required = false, textarea = false) => (
    <div key={key}>
      <label className="block text-xs font-semibold text-muted-foreground mb-1">{label}{required && " *"}</label>
      {textarea ? (
        <textarea
          value={(form as Record<string, string>)[key] ?? ""}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          rows={3}
          className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          required={required}
        />
      ) : key === "county" ? (
        <select
          value={(form as Record<string, string>)[key] ?? ""}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
        >
          {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      ) : (
        <input
          value={(form as Record<string, string>)[key] ?? ""}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          type="text"
          className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          required={required}
        />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-bold text-foreground">Üzletek ({stores.length})</h2>
          <p className="text-sm text-muted-foreground">Fagyizók és cukrászdák kezelése</p>
        </div>
        <Button onClick={() => { setForm(emptyStore); setEditId(null); setShowForm(v => !v); }} className="rounded-xl">
          {showForm && editId === null ? "Mégse" : "+ Új üzlet"}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl border border-border p-6 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-lg text-foreground">
            {editId !== null ? "Üzlet szerkesztése" : "Új üzlet hozzáadása"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field("name", "Üzlet neve", true)}
            {field("county", "Megye", true)}
            {field("city", "Város", true)}
            {field("address", "Cím", true)}
            {field("phone", "Telefon")}
            {field("email", "E-mail")}
            {field("website", "Weboldal")}
            {field("facebook", "Facebook URL")}
            {field("instagram", "Instagram URL")}
            {field("tiktok", "TikTok URL")}
            {field("rating", "Értékelés (pl. 4.8)")}
            {field("hours", "Nyitvatartás (pl. H–V: 10–20)")}
          </div>
          {field("description", "Leírás", true, true)}
          <div className="flex gap-3 pt-2">
            <Button onClick={save} className="rounded-xl px-8">Mentés</Button>
            <Button variant="outline" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyStore); }} className="rounded-xl">
              Mégse
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-border p-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Keresés név, város, megye…"
          className="w-full border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">Nincs találat</div>
        )}
        {filtered.map(s => (
          <div key={s.id} className="bg-white rounded-2xl border border-border p-4 flex items-start justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-foreground">{s.name}</p>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">{s.county}</span>
                {s.rating && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-semibold">⭐ {s.rating}</span>}
              </div>
              <p className="text-sm text-muted-foreground mt-1 truncate">{s.city} · {s.address}</p>
              {s.hours && <p className="text-xs text-muted-foreground mt-0.5">🕐 {s.hours}</p>}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => startEdit(s)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-muted hover:bg-muted/80 text-foreground transition-colors"
              >
                Szerkesztés
              </button>
              <button
                onClick={() => del(s.id, s.name)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
              >
                Törlés
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecipesTab() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetch(`${API}/recipes`, { credentials: "include" })
      .then(r => r.json())
      .then(setRecipes)
      .catch(() => null);
  }, []);

  const del = async (id: number, title: string) => {
    if (!confirm(`Töröljük: "${title}"?`)) return;
    const r = await fetch(`${API}/recipes/${id}`, { method: "DELETE", credentials: "include" });
    if (r.ok) {
      toast({ title: "Recept törölve" });
      setRecipes(prev => prev.filter(r => r.id !== id));
    } else {
      toast({ title: "Hiba", variant: "destructive" });
    }
  };

  const filtered = recipes.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-foreground">Receptek ({recipes.length})</h2>
        <p className="text-sm text-muted-foreground">Fagylalt receptek kezelése</p>
      </div>

      <div className="bg-white rounded-2xl border border-border p-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Keresés cím vagy kategória…"
          className="w-full border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {recipes.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-border">
          <p className="text-4xl mb-3">🍦</p>
          <p className="font-serif font-bold text-lg text-foreground mb-1">Még nincs recept</p>
          <p className="text-sm text-muted-foreground">Recepteket az admin panelen vagy a főoldalon keresztül adhatsz hozzá.</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(r => (
          <div key={r.id} className="bg-white rounded-2xl border border-border p-4 flex items-center justify-between gap-4 shadow-sm">
            <div>
              <p className="font-bold text-foreground">{r.title}</p>
              <p className="text-sm text-muted-foreground">{r.category} · {r.difficulty} · {r.time}</p>
            </div>
            <button
              onClick={() => del(r.id, r.title)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors flex-shrink-0"
            >
              Törlés
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewsletterTab() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  useEffect(() => {
    fetch(`${API}/newsletter`, { credentials: "include" })
      .then(r => r.json())
      .then(setSubscribers)
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-bold text-foreground">Hírlevél feliratkozók ({subscribers.length})</h2>
          <p className="text-sm text-muted-foreground">Az összes aktív feliratkozó listája</p>
        </div>
        {subscribers.length > 0 && (
          <a
            href={`data:text/csv;charset=utf-8,${encodeURIComponent("email,nev,datum\n" + subscribers.map(s => `${s.email},${s.name ?? ""},${s.subscribedAt}`).join("\n"))}`}
            download="hirlevel-feliratkozok.csv"
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
          >
            CSV letöltés
          </a>
        )}
      </div>

      {subscribers.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-border">
          <p className="text-4xl mb-3">📧</p>
          <p className="font-serif font-bold text-lg text-foreground mb-1">Még nincs feliratkozó</p>
        </div>
      )}

      <div className="space-y-3">
        {subscribers.map(s => (
          <div key={s.id} className="bg-white rounded-2xl border border-border p-4 flex items-center justify-between gap-4 shadow-sm">
            <div>
              <p className="font-bold text-foreground">{s.email}</p>
              {s.name && <p className="text-sm text-muted-foreground">{s.name}</p>}
            </div>
            <p className="text-xs text-muted-foreground flex-shrink-0">
              {new Date(s.subscribedAt).toLocaleDateString("hu-HU")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

type Tab = "stores" | "recipes" | "newsletter";

export default function Admin() {
  const { authed, loading, login, logout } = useAdminAuth();
  const [tab, setTab] = useState<Tab>("stores");

  if (!authed) return (
    <>
      <LoginScreen onLogin={login} loading={loading} />
      <Toaster />
    </>
  );

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "stores", label: "Üzletek", icon: "🏪" },
    { key: "recipes", label: "Receptek", icon: "🍦" },
    { key: "newsletter", label: "Hírlevél", icon: "📧" },
  ];

  return (
    <>
      <div className="min-h-screen bg-muted/30">
        <header className="bg-white border-b border-border sticky top-0 z-30 shadow-sm">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🍦</span>
              <div>
                <p className="font-serif font-bold text-foreground leading-tight">fagyi.com Admin</p>
                <p className="text-xs text-muted-foreground">Adatkezelő felület</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-muted"
            >
              Kijelentkezés
            </button>
          </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-1 mb-8 bg-white rounded-2xl border border-border p-1.5 w-fit shadow-sm">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  tab === t.key
                    ? "bg-primary text-white shadow-md"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <span>{t.icon}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

          {tab === "stores" && <StoresTab />}
          {tab === "recipes" && <RecipesTab />}
          {tab === "newsletter" && <NewsletterTab />}
        </div>
      </div>
      <Toaster />
    </>
  );
}
