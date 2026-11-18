import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type NewsletterSubscriber, type AdvertisingRequest, type Moderator } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/csv";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Image, BookOpen, LogOut, Mail, Megaphone } from "lucide-react";
import type { UserInfo } from "@/App";
import StoresTab from "./StoresTab";
import BannersTab from "./BannersTab";
import RecipesTab from "./RecipesTab";

function NewsletterTab() {
  const { data: subscribers, isLoading, error } = useQuery({
    queryKey: ["newsletter"],
    queryFn: api.getNewsletterSubscribers,
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Hírlevél feliratkozók</h2>
        <Button
          type="button"
          variant="outline"
          disabled={isLoading || !!error || !subscribers?.length}
          onClick={() => downloadCsv("palacsinta-newsletter", ["email", "date"],
            (subscribers ?? []).map(sub => [sub.email, sub.subscribedAt]))}
        >
          Export CSV
        </Button>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">
          {(error as Error).message}
        </div>
      ) : !subscribers || subscribers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Még nincsenek feliratkozók.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Összesen: {subscribers.length} feliratkozó
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="text-left px-6 py-3 font-semibold text-muted-foreground">#</th>
                    <th className="text-left px-6 py-3 font-semibold text-muted-foreground">E-mail</th>
                    <th className="text-left px-6 py-3 font-semibold text-muted-foreground">Feliratkozás dátuma</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((sub: NewsletterSubscriber, idx: number) => (
                    <tr key={sub.id} className={`border-b last:border-0 ${idx % 2 === 0 ? "" : "bg-muted/20"}`}>
                      <td className="px-6 py-3 text-muted-foreground">{sub.id}</td>
                      <td className="px-6 py-3 font-medium">{sub.email}</td>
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AdvertisingTab() {
  const { data: requests, isLoading, error } = useQuery({
    queryKey: ["advertising-requests"],
    queryFn: api.getAdvertisingRequests,
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold">Hirdetési ajánlatkérések</h2>
        <Button
          type="button"
          variant="outline"
          disabled={isLoading || !!error || !requests?.length}
          onClick={() => downloadCsv("palacsinta-advertising-requests",
            ["email", "companyName", "contactName", "phone", "adType", "budget", "message", "date"],
            (requests ?? []).map(req => [
              req.email, req.companyName, req.contactName, req.phone,
              req.adType, req.budget, req.message, req.receivedAt,
            ]))}
        >
          Export CSV
        </Button>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 px-6 py-4">
          {(error as Error).message}
        </div>
      ) : !requests || requests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Még nem érkezett ajánlatkérés.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Összesen: {requests.length} ajánlatkérés</p>
          {requests.map((req: AdvertisingRequest) => (
            <Card key={req.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-base">{req.companyName}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {new Date(req.receivedAt).toLocaleString("hu-HU", {
                        year: "numeric", month: "2-digit", day: "2-digit",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary border-primary/20 shrink-0">
                    {req.adType}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm mb-3">
                  <div>
                    <span className="text-muted-foreground">Kapcsolattartó: </span>
                    <span className="font-medium">{req.contactName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">E-mail: </span>
                    <a href={`mailto:${req.email}`} className="font-medium text-primary hover:underline">{req.email}</a>
                  </div>
                  {req.phone && (
                    <div>
                      <span className="text-muted-foreground">Telefon: </span>
                      <span className="font-medium">{req.phone}</span>
                    </div>
                  )}
                  {req.budget && (
                    <div>
                      <span className="text-muted-foreground">Büdzsé: </span>
                      <span className="font-medium">{req.budget}</span>
                    </div>
                  )}
                </div>
                <div className="rounded-lg bg-muted/40 px-4 py-3 text-sm text-muted-foreground whitespace-pre-wrap">
                  {req.message}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Moderátor jogosultságok ──────────────────────────────────────────────────
const PAL_ALL_PERMISSIONS = [
  { key: "stores", label: "🥞 Palacsintázók" },
  { key: "banners", label: "🖼️ Bannerek" },
  { key: "recipes", label: "📖 Receptek" },
  { key: "newsletter", label: "📧 Feliratkozók" },
  { key: "advertising", label: "📢 Hirdetési ajánlatok" },
];

function PalModeratorsTab() {
  const [mods, setMods] = useState<Moderator[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ username: "", name: "", password: "", permissions: [] as string[] });
  const [editForm, setEditForm] = useState({ name: "", password: "", permissions: [] as string[] });

  useEffect(() => { void load(); }, []);

  async function load() {
    setLoading(true);
    try { setMods(await api.getModerators()); } catch { /* ignore */ }
    setLoading(false);
  }

  function togglePerm(perms: string[], key: string) {
    return perms.includes(key) ? perms.filter((p) => p !== key) : [...perms, key];
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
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
    if (!confirm("Biztosan törlöd?")) return;
    try {
      await api.deleteModerator(id);
      setMods((prev) => prev?.filter((m) => m.id !== id) ?? null);
    } catch (err) { alert(err instanceof Error ? err.message : "Hiba"); }
  }

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Moderátorok</h2>
        <Button onClick={() => setCreating(true)}>+ Új moderátor</Button>
      </div>

      {creating && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Felhasználónév*</label>
                  <input value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm" placeholder="user123" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
                  <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm" placeholder="Kovács Moderátor" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Jelszó*</label>
                  <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-2">Jogosultságok</label>
                <div className="flex flex-wrap gap-2">
                  {PAL_ALL_PERMISSIONS.map((p) => (
                    <button key={p.key} type="button"
                      onClick={() => setForm((f) => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        form.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "border-input text-muted-foreground hover:border-primary/50"
                      }`}
                    >{p.label}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="submit">Létrehozás</Button>
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>Mégsem</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {!mods || mods.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">Még nincs moderátor.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {mods.map((mod) => (
            <Card key={mod.id}>
              <CardContent className="pt-5 pb-5">
                {editingId === mod.id ? (
                  <form onSubmit={handleEdit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Megjelenített név</label>
                        <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border bg-background text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground mb-1">Új jelszó (opcionális)</label>
                        <input type="password" value={editForm.password} onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border bg-background text-sm" />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {PAL_ALL_PERMISSIONS.map((p) => (
                        <button key={p.key} type="button"
                          onClick={() => setEditForm((f) => ({ ...f, permissions: togglePerm(f.permissions, p.key) }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            editForm.permissions.includes(p.key) ? "bg-primary text-primary-foreground border-primary" : "border-input text-muted-foreground"
                          }`}
                        >{p.label}</button>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <Button type="submit" size="sm">Mentés</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => setEditingId(null)}>Mégsem</Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{mod.name || mod.username}</span>
                        <span className="text-xs text-muted-foreground font-mono">@{mod.username}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${mod.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                          {mod.active ? "Aktív" : "Inaktív"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {mod.permissions.length === 0
                          ? <span className="text-xs text-muted-foreground italic">Nincs jogosultság</span>
                          : mod.permissions.map((p) => {
                              const label = PAL_ALL_PERMISSIONS.find((x) => x.key === p)?.label ?? p;
                              return <span key={p} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{label}</span>;
                            })
                        }
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline"
                        onClick={() => { setEditingId(mod.id); setEditForm({ name: mod.name, password: "", permissions: [...mod.permissions] }); }}>
                        Szerkeszt
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => void handleToggle(mod)}>
                        {mod.active ? "Inaktivál" : "Aktivál"}
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => void handleDelete(mod.id)}>Töröl</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ onLogout, userInfo }: { onLogout: () => void; userInfo: UserInfo }) {
  const handleLogout = async () => {
    try {
      await api.logout();
      onLogout();
    } catch (e) { /* ignore */ }
  };

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: api.getStats,
  });

  const isAdmin = userInfo.role === "admin" || userInfo.permissions.includes("all");

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">palacsinta.com Admin</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border text-sm">
              <span>{userInfo.role === "admin" ? "👑" : "👤"}</span>
              <span className="font-semibold">{userInfo.name}</span>
              {userInfo.role === "moderator" && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Moderátor</span>
              )}
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Kijelentkezés
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-card border w-full justify-start h-auto p-1 flex-wrap">
            <TabsTrigger value="overview" className="px-4 py-2">Áttekintés</TabsTrigger>
            <TabsTrigger value="stores" className="px-4 py-2">Palacsintázók</TabsTrigger>
            <TabsTrigger value="banners" className="px-4 py-2">Bannerek</TabsTrigger>
            <TabsTrigger value="recipes" className="px-4 py-2">Receptek</TabsTrigger>
            <TabsTrigger value="newsletter" className="px-4 py-2">Feliratkozók</TabsTrigger>
            <TabsTrigger value="advertising" className="px-4 py-2">Hirdetések</TabsTrigger>
            {isAdmin && <TabsTrigger value="moderators" className="px-4 py-2">👤 Moderátorok</TabsTrigger>}
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Palacsintázók</CardTitle>
                  <Store className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.stores ?? "..."}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Bannerek</CardTitle>
                  <Image className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.banners ?? "..."}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receptek</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.recipes ?? "..."}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Hírlevél feliratkozók</CardTitle>
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.newsletter ?? "..."}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Hirdetési ajánlatkérések</CardTitle>
                  <Megaphone className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.advertisingRequests ?? "..."}</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="stores" className="mt-0">
            <StoresTab />
          </TabsContent>

          <TabsContent value="banners" className="mt-0">
            <BannersTab />
          </TabsContent>

          <TabsContent value="recipes" className="mt-0">
            <RecipesTab />
          </TabsContent>

          <TabsContent value="newsletter" className="mt-0">
            <NewsletterTab />
          </TabsContent>

          <TabsContent value="advertising" className="mt-0">
            <AdvertisingTab />
          </TabsContent>

          <TabsContent value="moderators" className="mt-0">
            <PalModeratorsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
