import { useQuery } from "@tanstack/react-query";
import { api, type NewsletterSubscriber, type AdvertisingRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Image, BookOpen, LogOut, Mail, Megaphone } from "lucide-react";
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
      <h2 className="text-xl font-bold mb-6">Hírlevél feliratkozók</h2>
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
      <h2 className="text-xl font-bold mb-6">Hirdetési ajánlatkérések</h2>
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

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
  const handleLogout = async () => {
    try {
      await api.logout();
      onLogout();
    } catch (e) {}
  };

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: api.getStats,
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">palacsinta.com Admin</h1>
          <Button variant="ghost" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Kijelentkezés
          </Button>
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
        </Tabs>
      </main>
    </div>
  );
}
