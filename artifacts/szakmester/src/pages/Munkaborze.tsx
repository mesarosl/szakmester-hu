import { useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { MunkaborzeExplainer } from "@/components/munkaborze/MunkaborzeExplainer";
import { useListJobs, useCreateJob } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Calendar, User, Search, PlusCircle, Clock, Briefcase, ChevronRight, Lock } from "lucide-react";
import { ShareButtons } from "@/components/shared/ShareButtons";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AdBanner } from "@/components/home/AdBanner";

/* Strip Hungarian accents for fuzzy matching */
const normalize = (s: string) =>
  s.toLowerCase()
    .replace(/á/g, "a").replace(/é/g, "e").replace(/í/g, "i")
    .replace(/ó/g, "o").replace(/ö/g, "o").replace(/ő/g, "o")
    .replace(/ú/g, "u").replace(/ü/g, "u").replace(/ű/g, "u")
    .replace(/[-\s]/g, "");

const CATEGORY_COLORS: Record<string, { bg: string; text: string; emoji: string }> = {
  "villany":     { bg: "#fff7ed", text: "#c2410c", emoji: "⚡" },
  "vizszerel":   { bg: "#eff6ff", text: "#1d4ed8", emoji: "🚿" },
  "festes":      { bg: "#faf5ff", text: "#7e22ce", emoji: "🖌️" },
  "komuves":     { bg: "#f0fdf4", text: "#15803d", emoji: "🧱" },
  "acs":         { bg: "#fff7ed", text: "#b45309", emoji: "🪚" },
  "tetofedo":    { bg: "#fef9c3", text: "#a16207", emoji: "🏠" },
  "burkolo":     { bg: "#f0f9ff", text: "#0369a1", emoji: "🪟" },
  "asztalos":    { bg: "#fdf4ff", text: "#7e22ce", emoji: "🪵" },
  "gazfutes":    { bg: "#fff1f2", text: "#be123c", emoji: "🔥" },
  "gipszkarton": { bg: "#f0fdf4", text: "#166534", emoji: "🏗️" },
  "epitesz":     { bg: "#eff6ff", text: "#1e40af", emoji: "📐" },
  "autoszere":   { bg: "#fef2f2", text: "#b91c1c", emoji: "🚗" },
  "autofeny":    { bg: "#fef2f2", text: "#991b1b", emoji: "🎨" },
  "karossz":     { bg: "#fef2f2", text: "#7f1d1d", emoji: "🔨" },
  "gumis":       { bg: "#f1f5f9", text: "#334155", emoji: "🛞" },
  "kertesz":     { bg: "#f0fdf4", text: "#166534", emoji: "🌿" },
  "takarit":     { bg: "#ecfdf5", text: "#065f46", emoji: "🧹" },
  "it":          { bg: "#f0f9ff", text: "#0c4a6e", emoji: "💻" },
};

const getCatColor = (cat: string) => {
  const n = normalize(cat);
  const key = Object.keys(CATEGORY_COLORS).find((k) => n.includes(k));
  return key ? CATEGORY_COLORS[key] : { bg: "#f1f5f9", text: "#475569", emoji: "🔨" };
};

function JobCard({ job }: { job: Job }) {
  const color = getCatColor(job.category);
  const daysLeft = Math.max(0, Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden">
      {/* Top color strip */}
      <div className="h-1.5" style={{ background: color.text }} />

      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          {/* Category emoji badge */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: color.bg }}
          >
            {color.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-gray-900 text-base leading-snug line-clamp-2 mb-1">{job.title}</h3>
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: color.bg, color: color.text }}
            >
              {job.category}
            </span>
          </div>
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{job.description}</p>

        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
            <span className="font-semibold">{job.city}, {job.county} megye</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.posterName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>Határidő: {new Date(job.deadline).toLocaleDateString("hu-HU")}</span>
          </div>
        </div>

        {/* Share row */}
        <div className="pt-3 border-t border-gray-100 mb-3">
          <ShareButtons
            title={job.title}
            text={`${job.description.slice(0, 100)}... | ${job.city}, ${job.county} megye`}
            url={`https://szakmester.hu/#/munkaborze/${job.id}`}
          />
        </div>

        <div className="flex items-center justify-between">
          {daysLeft > 3 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-50 text-green-700">
              ✅ {daysLeft} nap van hátra
            </span>
          ) : daysLeft > 0 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-orange-50 text-orange-600">
              ⚠️ Hamarosan lejár
            </span>
          ) : (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {new Date(job.deadline).toLocaleDateString("hu-HU")}
            </span>
          )}
          <Link href={`/munkaborze/${job.id}`}>
            <button
              className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl transition-all hover:brightness-110"
              style={{ background: color.text, color: "white" }}
            >
              Érdekel <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const jobSchema = z.object({
  title: z.string().min(5, "Minimum 5 karakter"),
  description: z.string().min(10, "Részletes leírás szükséges"),
  category: z.string().min(2, "Kategória megadása kötelező"),
  city: z.string().min(2, "Település kötelező"),
  county: z.string().min(2, "Megye kötelező"),
  startDate: z.string().min(1, "Dátum kötelező"),
  deadline: z.string().min(1, "Dátum kötelező"),
  posterName: z.string().min(2, "Név vagy becenév kötelező"),
  phone: z.string().min(6, "Telefonszám kötelező"),
});

const COUNTIES = ["Pest","Fejér","Komárom-Esztergom","Veszprém","Győr-Moson-Sopron","Vas","Zala","Somogy","Tolna","Baranya","Bács-Kiskun","Csongrád-Csanád","Békés","Jász-Nagykun-Szolnok","Hajdú-Bihar","Szabolcs-Szatmár-Bereg","Borsod-Abaúj-Zemplén","Heves","Nógrád","Budapest"];

export function Munkaborze() {
  useSeo({
    title: "Munkabörze – Friss munkalehetőségek szakembereknek | SZAKMESTER.HU",
    description: "Aktuális szakmunkák és megbízások Magyarországon. Villanyszerelő, kőműves, festő, vízszerelő, asztalos, kertész és más szakember munkahirdetések. Hirdessen elvégzendő munkát ingyen!",
    keywords: "munkabörze, jó mesterek, top mesterek, ügyes mesterek, olcsó mesterek, jó szaki, jószaki, Magyarország top mesterei, megbízható mesterek, profi szakemberek, olcsó szaki, gyors szakember, helyi mesterember, szakember munka, felújítási munka, villanyszerelő állás, kőműves megbízás, munkahirdetés szakember, vízszerelő munka, festő megbízás, asztalos állás, kertész munka, autószerelő megbízás, gipszkartonos munka, tetőfedő állás, burkoló megbízás, gázszerelő munka, klímaszerelő állás, takarítás megbízás, informatikus munka, ingyenes munkahirdetés, helyi szakember megbízás, munkabörze Budapest, munkabörze Debrecen, munkabörze Miskolc, munkabörze Pécs, munkabörze Győr, munkabörze Szeged, munkabörze Nyíregyháza, munkabörze Kecskemét, elvégzendő munka, szakmunka Magyarország, megbízás szakmunkás, mesterember kereső, szakikeresés, mesteremberkereső",
    canonical: "/munkaborze",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Munkabörze – szakember munkahirdetések",
      "description": "Aktuális szakmunkák és megbízások Magyarországon. Villanyszerelőtől az autószerelőig, minden szakma.",
      "url": "https://www.szakmester.hu/munkaborze",
      "publisher": {
        "@type": "Organization",
        "name": "szakmester.hu",
        "url": "https://www.szakmester.hu",
        "telephone": "+36306547123",
        "email": "info@szakmester.hu"
      }
    }
  });
  const [searchCity, setSearchCity] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: jobs = [], isLoading, refetch } = useListJobs({
    city: searchCity || undefined,
  });

  const createJob = useCreateJob();
  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "", description: "", category: "", city: "", county: "",
      startDate: "", deadline: "", posterName: "", phone: "",
    },
  });

  const onSubmit = (values: z.infer<typeof jobSchema>) => {
    createJob.mutate(values, {
      onSuccess: () => {
        toast.success("Sikeresen meghirdetve! A mesterek hamarosan értesülnek.");
        setIsDialogOpen(false);
        form.reset();
        refetch();
      },
      onError: () => toast.error("Hiba történt a feladás során."),
    });
  };

  const categories = [...new Set(jobs.map((j) => j.category))];
  const filtered = activeCategory === "all" ? jobs : jobs.filter((j) => j.category === activeCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-10">

            {/* LEFT: szöveg + gomb */}
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
                <Briefcase className="w-4 h-4 text-[#fbbf24]" />
                <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Munkabörze</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
                Hirdessen munkát — ingyen, anonim!
              </h1>
              <p className="text-blue-200 text-base max-w-xl">
                Adja fel a feladatot, és a 60 km-es körzetben lévő szakemberek azonnal ajánlatot tesznek.
              </p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-blue-300">
                <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Teljesen anonim</span>
                <span>✓ Ingyenes hirdetés</span>
                <span>✓ Azonnali értesítés</span>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="mt-6 flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-4 rounded-2xl shadow-2xl shadow-orange-900/40 transition-all hover:scale-105 text-base">
                    <PlusCircle className="w-5 h-5" /> Munkát hirdetek most
                  </button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-[#0f1f4a]">Munka meghirdetése</DialogTitle>
                  <p className="text-sm text-gray-500 mt-1">Töltse ki az adatokat — a személyes adatok titkosak maradnak!</p>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Munka megnevezése <span className="text-red-400">*</span></FormLabel>
                        <FormControl><Input {...field} placeholder="pl. Kerítés javítás, festés szükséges" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Szakma kategória <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="pl. Kőműves, Festő" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Település <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="pl. Budapest, Debrecen" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="county" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Megye <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                              <option value="">Válasszon...</option>
                              {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="posterName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Neve / beceneve <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="pl. Péter, Megrendelő123" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Telefonszám <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="+36 30 123 4567" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-3 col-span-2">
                        <FormField control={form.control} name="startDate" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Kezdés</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="deadline" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Határidő</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                    </div>
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Részletes leírás <span className="text-red-400">*</span></FormLabel>
                        <FormControl>
                          <textarea
                            {...field}
                            placeholder="Írja le részletesen a feladatot: mit kell csinálni, mekkora területen, milyen anyagokkal..."
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[120px]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700 flex items-start gap-2">
                      <Lock className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>A telefonszáma <strong>nem jelenik meg nyilvánosan</strong>. Csak az érdeklődő mesterek kapják meg Önre vonatkozó döntése alapján.</span>
                    </div>
                    <Button
                      type="submit"
                      disabled={createJob.isPending}
                      className="w-full h-12 text-base font-black bg-[#f97316] hover:bg-[#ea6c0a] text-white"
                    >
                      {createJob.isPending ? "Feltöltés..." : "🚀 Munka meghirdetése most"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
              </Dialog>
            </div>

            {/* RIGHT: vizuális story — 2 megrendelő + 1 mester */}
            <div className="shrink-0 w-full lg:w-[380px] flex flex-col gap-3">

              {/* Megrendelő 1 — falazás */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30">
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                    alt="Megrendelő"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-black text-sm">Kovács Péter</p>
                  <p className="text-blue-200 text-xs mb-1.5">Budapest, XIV. ker.</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🧱 „Kerítés falazást keresek — 25 m"
                  </div>
                </div>
                <div className="shrink-0">
                  <span className="bg-green-400 text-green-900 text-[10px] font-black px-2 py-0.5 rounded-full">ÚJ</span>
                </div>
              </div>

              {/* Megrendelő 2 — egyéb munka */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30">
                  <img
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80"
                    alt="Megrendelő"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-black text-sm">Nagy Éva</p>
                  <p className="text-blue-200 text-xs mb-1.5">Debrecen</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🖌️ „Fürdőszoba csempézés, kb. 18 m²"
                  </div>
                </div>
                <div className="shrink-0">
                  <span className="bg-[#fbbf24] text-[#0f1f4a] text-[10px] font-black px-2 py-0.5 rounded-full">3 ajánlat</span>
                </div>
              </div>

              {/* Nyíl + mester válasz */}
              <div className="flex items-center gap-3 px-2">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/50 text-xs font-semibold">mester jelentkezik</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              {/* Mester — elfogadja */}
              <div className="bg-[#f97316]/20 border-2 border-[#f97316]/50 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-[#f97316]/60">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80"
                    alt="Szakmester"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-white font-black text-sm">Szabó János mester</p>
                    <span className="text-[10px] bg-[#f97316] text-white px-1.5 py-0.5 rounded font-bold">✓ Hitelesített</span>
                  </div>
                  <p className="text-orange-200 text-xs mb-1.5">Kőműves · ⭐ 4.9 · Pest megye</p>
                  <div className="bg-[#f97316]/30 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    💬 „Megcsinálom! Holnap tudok menni — felhívom."
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ── Google Ad sáv — hero alján ── */}
          <div className="mt-8 border border-white/15 rounded-2xl overflow-hidden">
            <div className="bg-white/5 px-3 py-1 flex items-center gap-2 border-b border-white/10">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Hirdetés</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6 px-6 py-5">
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-12 h-12 rounded-xl bg-[#f97316]/20 border border-[#f97316]/40 flex items-center justify-center text-2xl">🎯</div>
                <div>
                  <p className="text-white font-black text-sm leading-tight">Hirdessen itt!</p>
                  <p className="text-[#fbbf24] text-xs font-bold">Google Ads partnerfelület</p>
                </div>
              </div>
              <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-blue-200">
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> 50 000+ látogató / hó</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Célzott helyi elérés</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Szakember-célcsoport</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Mérthető Google kampány</span>
              </div>
              <a
                href="mailto:info@szakmester.hu?subject=Hirdetési ajánlatkérés"
                className="shrink-0 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-105 whitespace-nowrap"
              >
                Ajánlatot kérek →
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* ── Ki mit csinál itt? ── */}
      <div className="bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-xs font-black uppercase tracking-widest text-[#f97316] mb-4">Kinek szól a Munkabörze?</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {/* Megrendelők */}
            <div className="rounded-2xl border-2 border-[#f97316]/30 bg-orange-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#f97316] flex items-center justify-center text-2xl shrink-0">🏗️</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Ha munkát szeretne elvégeztetni</p>
                  <p className="text-xs text-[#f97316] font-semibold">Megrendelőként</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Írja le a feladatot (pl. <em>fürdőszoba csempézés, kerítés festés, duguláselhárítás</em>), és a <strong>60 km-es körzetben lévő szakemberek azonnal értesülnek</strong> — Ön csak a legjobb ajánlatot választja ki.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Ingyenes hirdetésfeladás", "Személyes adatai titkosak", "Több ajánlat = jobb ár"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-green-500 text-white flex items-center justify-center text-[9px] font-black shrink-0">✓</span>
                    {b}
                  </div>
                ))}
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                    <PlusCircle className="w-4 h-4" /> Munkát adok fel
                  </button>
                </DialogTrigger>
              </Dialog>
            </div>

            {/* Szakemberek */}
            <div className="rounded-2xl border-2 border-[#1e3a8a]/30 bg-blue-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#1e3a8a] flex items-center justify-center text-2xl shrink-0">🔧</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Ha munkát keres szakemberként</p>
                  <p className="text-xs text-[#1e3a8a] font-semibold">Mesterként / szakemberként</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Böngésszen az alábbi aktív hirdetések között — <strong>minden hirdetésnél látja a helyszínt, a feladatot és a határidőt.</strong> Ha érdekli valamelyik, kattintson az „Érdekel" gombra és vegye fel a kapcsolatot a megrendelővel.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Nézze meg az aktív hirdetéseket lentebb ↓", "Kattintson az Érdekel gombra", "Megállapodjanak — munkát vállal"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[9px] font-black shrink-0">→</span>
                    {b}
                  </div>
                ))}
              </div>
              <a href="#hirdetesek">
                <button className="w-full py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                  <Search className="w-4 h-4" /> Munkahirdetések megtekintése ↓
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>

      <MunkaborzeExplainer />

      {/* ── Search + category filter bar ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Helyszín szűrése..."
              className="pl-9 h-10"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveCategory("all")}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeCategory === "all" ? "bg-[#0f1f4a] text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              Összes ({jobs.length})
            </button>
            {categories.map((cat) => {
              const c = getCatColor(cat);
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(activeCategory === cat ? "all" : cat)}
                  className={`shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    activeCategory === cat ? "shadow-md" : "bg-gray-100 text-gray-600"
                  }`}
                  style={activeCategory === cat ? { background: c.text, color: "white" } : {}}
                >
                  {c.emoji} {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Jobs grid */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-black text-[#0f1f4a]">
              {isLoading ? "Betöltés..." : `${filtered.length} aktív hirdetés`}
            </h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl bg-[#f97316] text-white hover:bg-[#ea6c0a] transition-all">
                  <PlusCircle className="w-4 h-4" /> Új hirdetés
                </button>
              </DialogTrigger>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-2xl" />)}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">Még nincs hirdetés</h3>
              <p className="text-gray-400 text-sm mb-5">Legyen Ön az első — adja fel a munkáját!</p>
              <button
                onClick={() => setIsDialogOpen(true)}
                className="px-6 py-3 bg-[#f97316] text-white font-black rounded-xl hover:bg-[#ea6c0a] transition-all"
              >
                <PlusCircle className="w-4 h-4 inline mr-2" /> Munka feladása
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* How it works mini */}
            <div className="bg-white rounded-2xl border p-5">
              <h4 className="font-black text-[#0f1f4a] mb-4 text-sm">Hogyan működik?</h4>
              {[
                { icon: "📝", text: "Adja meg anonim a feladatot", step: "01" },
                { icon: "🔔", text: "Helyi mesterek értesülnek 60 km körzetben", step: "02" },
                { icon: "✅", text: "Válassza ki a legjobb ajánlatot", step: "03" },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-3 mb-3 last:mb-0">
                  <div className="w-7 h-7 rounded-full bg-[#f97316] text-white flex items-center justify-center text-xs font-black shrink-0">
                    {s.step}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{s.icon}</span>
                    <span className="text-xs text-gray-600">{s.text}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Ad */}
            <AdBanner variant="skyscraper" />
          </div>
        </div>
      </div>
    </div>
  );
}
