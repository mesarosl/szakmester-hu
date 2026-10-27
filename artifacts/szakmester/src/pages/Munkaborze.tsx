import { useState, useEffect, Fragment, type MouseEvent } from "react";
import { ListingAdsAfter, useListingBanners } from "@/components/ads/BannerSlot";
import { useSeo } from "@/hooks/useSeo";
import { MunkaborzeExplainer } from "@/components/munkaborze/MunkaborzeExplainer";
import { JobBoardHeroCopy } from "@/components/munkaborze/JobBoardHeroCopy";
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
import { resolveCategoryLabel, useCategoryGroups } from "@/lib/categories-live";
import { CategoryGlyph } from "@/components/categories/CategoryGlyph";
import { HungaryMap } from "@/components/home/HungaryMap";
import { canonicalCountyName } from "@/hooks/useMapActivity";

type PublishedSubcategory = { parentSlug: string; slug: string; name: string; keywords?: string };
const PUBLIC_SUBMISSIONS_PAUSED = true;
// The old anonymous writer stays closed. Production intake uses verified
// e-mail accounts, CSRF and the existing admin review queue.
const VERIFIED_JOB_INTAKE = "https://www.szakmester.hu/munka-feladas.php";
function openVerifiedJobIntake(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
  window.location.assign(VERIFIED_JOB_INTAKE);
}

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
  const { groups } = useCategoryGroups();
  const categoryLabel = resolveCategoryLabel(job.category, groups);
  const color = getCatColor(categoryLabel);
  const jobExtra = job as Job & { subcategories?: PublishedSubcategory[]; workConstraints?: string };
  const daysLeft = Math.max(0, Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000));
  if ((job as Job & { isCompleted?: boolean }).isCompleted) return (
    <article data-job-id={job.id} data-hu-completed="" data-ad-presentation="true" data-ad-type="job" className="bg-white rounded-2xl border border-gray-100 p-5">
      <h3 className="font-black text-gray-900">{job.title}</h3>
      <p className="text-sm text-gray-500">{categoryLabel} · {job.city}</p>
      <p className="mt-3 font-bold text-green-800">Elvégzett munka</p>
    </article>
  );

  return (
    <div data-ad-presentation="true" data-ad-type="job" className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden">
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
              {categoryLabel}
            </span>
          </div>
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{job.description}</p>
        {jobExtra.subcategories?.length ? <p className="text-xs text-blue-800 mb-2"><strong>Részfeladat:</strong> {jobExtra.subcategories.map((child) => child.name).join(", ")}</p> : null}
        {jobExtra.workConstraints ? <p className="text-xs text-gray-600 mb-3"><strong>Munkafeltétel:</strong> {jobExtra.workConstraints}</p> : null}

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
            url={`https://szakmester.hu/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/${job.id}`}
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
          <Link href={`/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/${job.id}`}>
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
  subcategories: z.array(z.object({ parentSlug: z.string(), slug: z.string() })).max(50).optional(),
  workConstraints: z.string().max(1000, "Legfeljebb 1000 karakter").optional(),
});

const COUNTIES = ["Pest","Fejér","Komárom-Esztergom","Veszprém","Győr-Moson-Sopron","Vas","Zala","Somogy","Tolna","Baranya","Bács-Kiskun","Csongrád-Csanád","Békés","Jász-Nagykun-Szolnok","Hajdú-Bihar","Szabolcs-Szatmár-Bereg","Borsod-Abaúj-Zemplén","Heves","Nógrád","Budapest"];

export function Munkaborze() {
  const listingAds = useListingBanners();
  useSeo({
    title: "Munkabörze – Friss munkalehetőségek szakembereknek | SZAKMESTER.HU",
    description: "Aktuális szakmunkák és megbízások Magyarországon. Villanyszerelő, kőműves, festő, vízszerelő, asztalos, kertész és más szakember munkahirdetések. Hirdessen elvégzendő munkát ingyen!",
    keywords: "munkabörze, jó mesterek, top mesterek, ügyes mesterek, olcsó mesterek, jó szaki, jószaki, Magyarország top mesterei, megbízható mesterek, profi szakemberek, olcsó szaki, gyors szakember, helyi mesterember, szakember munka, felújítási munka, villanyszerelő állás, kőműves megbízás, munkahirdetés szakember, vízszerelő munka, festő megbízás, asztalos állás, kertész munka, autószerelő megbízás, gipszkartonos munka, tetőfedő állás, burkoló megbízás, gázszerelő munka, klímaszerelő állás, takarítás megbízás, informatikus munka, ingyenes munkahirdetés, helyi szakember megbízás, munkabörze Budapest, munkabörze Debrecen, munkabörze Miskolc, munkabörze Pécs, munkabörze Győr, munkabörze Szeged, munkabörze Nyíregyháza, munkabörze Kecskemét, elvégzendő munka, szakmunka Magyarország, megbízás szakmunkás, mesterember kereső, szakikeresés, mesteremberkereső",
    canonical: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Munkabörze – szakember munkahirdetések",
      "description": "Aktuális szakmunkák és megbízások Magyarországon. Villanyszerelőtől az autószerelőig, minden szakma.",
      "url": "https://www.szakmester.hu/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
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
  const [countyFilter, setCountyFilter] = useState(() =>
    typeof window === "undefined" ? "" : canonicalCountyName(new URLSearchParams(window.location.search).get("county") ?? ""),
  );
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [jobSubcategories, setJobSubcategories] = useState<PublishedSubcategory[]>([]);
  const { groups: categoryGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const activeCategories = categoryGroups.flatMap((group) => group.items);

  const { data: jobs = [], isLoading, refetch } = useListJobs();

  const createJob = useCreateJob();
  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "", description: "", category: "", city: "", county: "",
      startDate: "", deadline: "", posterName: "", phone: "", subcategories: [], workConstraints: "",
    },
  });
  const selectedCategory = form.watch("category");
  useEffect(() => {
    let current = true;
    setJobSubcategories([]);
    if (!selectedCategory) return () => { current = false; };
    fetch(`${import.meta.env.BASE_URL}php/subcategories.php?parent=${encodeURIComponent(selectedCategory)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Az alkategóriák nem érhetők el.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Hibás alkategória-adatok.");
        if (current) setJobSubcategories(data);
      })
      .catch(() => { if (current) setJobSubcategories([]); });
    return () => { current = false; };
  }, [selectedCategory]);

  const onSubmit = (values: z.infer<typeof jobSchema>) => {
    if (PUBLIC_SUBMISSIONS_PAUSED) {
      toast.error("A munkahirdetés feladása átmenetileg szünetel. A kitöltött adatok nem kerülnek beküldésre.");
      return;
    }
    if (categoriesLoading || categoriesError || !activeCategories.some((category) => category.id === values.category)) {
      form.setError("category", {
        type: "validate",
        message: categoriesLoading
          ? "A szakmakategóriák betöltése folyamatban van."
          : categoriesError
            ? "A szakmakategóriák nem érhetők el."
            : "A kiválasztott kategória már nem aktív. Válasszon másikat.",
      });
      return;
    }
    createJob.mutate({ data: ({ ...values, subcategories: values.subcategories ?? [] }) as never }, {
      onSuccess: () => {
        toast.success("A hirdetést megkaptuk. Adminisztrátori jóváhagyás után jelenik meg.");
        setIsDialogOpen(false);
        form.reset();
        refetch();
      },
      onError: (error) => toast.error(error instanceof Error ? error.message : "Hiba történt a feladás során."),
    });
  };

  const searchedJobs = jobs.filter((job) => {
    if (countyFilter && job.county.toLocaleLowerCase("hu") !== countyFilter.toLocaleLowerCase("hu")) return false;
    if (!searchCity.trim()) return true;
    const query = normalize(searchCity.trim());
    const extra = job as Job & { subcategories?: PublishedSubcategory[]; workConstraints?: string };
    return normalize([
      job.city, job.county, job.title, job.description, job.category, extra.workConstraints ?? "",
      ...(extra.subcategories ?? []).flatMap((child) => [child.name, child.slug, child.keywords ?? ""]),
    ].join(" ")).includes(query);
  });
  const categories = [...new Set(jobs.map((j) => j.category))];
  const filtered = activeCategory === "all" ? searchedJobs : searchedJobs.filter((j) => j.category === activeCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      <JobBoardHeroCopy />
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-14 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto">

            {/* LEFT: szöveg + gomb */}
            <div className="w-full">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
                <Briefcase className="w-4 h-4 text-[#fbbf24]" />
                <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Munkabörze</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
                Hirdessen munkát — ingyen, anonim!
              </h1>
              <p className="text-blue-200 text-base max-w-xl">
                 Az új munkahirdetéseket igazolt fiókból fogadjuk.
              </p>
              <div role="status" className="mt-4 rounded-xl border border-amber-300/70 bg-amber-100 px-4 py-3 text-left text-sm font-semibold text-amber-950">
                A beküldés elindult. A hirdetés csak adminisztrátori ellenőrzés és jóváhagyás után jelenhet meg.
              </div>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-blue-300">
                <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Teljesen anonim</span>
                <span>✓ Ingyenes hirdetés</span>
                <span>✓ Azonnali értesítés</span>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button onClick={openVerifiedJobIntake} className="mt-6 flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-4 rounded-2xl shadow-2xl shadow-orange-900/40 transition-all hover:scale-105 text-base">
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
                          <FormControl>
                            <select
                              {...field}
                              disabled={categoriesLoading || Boolean(categoriesError) || activeCategories.length === 0}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <option value="">
                                {categoriesLoading ? "Kategóriák betöltése..." : "Válasszon kategóriát..."}
                              </option>
                              {categoryGroups.map((group) => group.items.length > 0 && (
                                <optgroup key={group.id} label={`${group.emoji} ${group.label}`}>
                                  {group.items.map((category) => (
                                    <option key={category.id} value={category.id}>{category.label}</option>
                                  ))}
                                </optgroup>
                              ))}
                            </select>
                          </FormControl>
                          {categoriesLoading && <p role="status" className="text-xs text-gray-500">Szakmakategóriák betöltése...</p>}
                          {categoriesError && <p role="alert" className="text-xs text-red-600">Nem sikerült betölteni a szakmakategóriákat: {categoriesError}</p>}
                          {!categoriesLoading && !categoriesError && activeCategories.length === 0 && <p role="status" className="text-xs text-gray-500">Jelenleg nincs elérhető szakmakategória.</p>}
                          {!categoriesLoading && !categoriesError && field.value && !activeCategories.some((category) => category.id === field.value) && <p role="alert" className="text-xs text-amber-700">A kiválasztott kategória már nem aktív. Válasszon másikat.</p>}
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
                      {jobSubcategories.length > 0 && (
                        <div className="col-span-2">
                          <p className="font-bold text-sm">Pontos munkatípusok (opcionális)</p>
                          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {jobSubcategories.map((child) => {
                              const selected = form.watch("subcategories") ?? [];
                              const checked = selected.some((item) => item.slug === child.slug && item.parentSlug === selectedCategory);
                              return <label key={child.slug} className="flex items-center gap-2 text-sm text-gray-700">
                                <input type="checkbox" checked={checked} onChange={() => form.setValue("subcategories", checked
                                  ? selected.filter((item) => !(item.slug === child.slug && item.parentSlug === selectedCategory))
                                  : [...selected, { parentSlug: selectedCategory, slug: child.slug }])} />
                                {child.name}
                              </label>;
                            })}
                          </div>
                        </div>
                      )}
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
                    <FormField control={form.control} name="workConstraints" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Munkavégzési feltételek (opcionális)</FormLabel>
                        <FormControl><textarea {...field} maxLength={1000} placeholder="Például: régi faablakok felújításában szerzett tapasztalat előny." className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm min-h-[80px]" /></FormControl>
                        <p className="text-xs text-gray-500">Az adott feladatra vonatkozó elvárás; nem általános jogi feltétel.</p>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700 flex items-start gap-2">
                      <Lock className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>A telefonszáma <strong>nem jelenik meg nyilvánosan</strong>. Csak az érdeklődő mesterek kapják meg Önre vonatkozó döntése alapján.</span>
                    </div>
                    <Button
                      type="submit"
                      disabled={PUBLIC_SUBMISSIONS_PAUSED || createJob.isPending || categoriesLoading || Boolean(categoriesError) || activeCategories.length === 0 || !activeCategories.some((category) => category.id === form.watch("category"))}
                      className="w-full h-12 text-base font-black bg-[#f97316] hover:bg-[#ea6c0a] text-white"
                    >
                      {PUBLIC_SUBMISSIONS_PAUSED ? "Munkahirdetés-feladás átmenetileg szünetel" : createJob.isPending ? "Feltöltés..." : "🚀 Munka meghirdetése most"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
              </Dialog>
            </div>
          </div>

        </div>
      </div>

      {/* ── Ki mit csinál itt? ── */}
      <div className="bg-white border-b border-gray-100">
      <div className="container mx-auto px-4 py-8">
        <HungaryMap compact selectedCounty={countyFilter} onCountyChange={(county) => {
          setCountyFilter(county);
          if (county) form.setValue("county", county);
        }} />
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
                  <button onClick={openVerifiedJobIntake} className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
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

      <div id="munkaborze-guide"><MunkaborzeExplainer /></div>

      {/* ── Search + category filter bar ── */}
      <div className="bg-white border-b shadow-sm" id="hirdetesek">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Helyszín, munka vagy alkategória keresése..."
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
              const categoryLabel = resolveCategoryLabel(cat, categoryGroups);
              const c = getCatColor(categoryLabel);
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(activeCategory === cat ? "all" : cat)}
                  className={`shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                    activeCategory === cat ? "shadow-md" : "bg-gray-100 text-gray-600"
                  }`}
                  style={activeCategory === cat ? { background: c.text, color: "white" } : {}}
                >
                  <CategoryGlyph icon={c.emoji} size={16} /> {categoryLabel}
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
              {filtered.map((job, index) => <Fragment key={job.id}>
                <JobCard job={job} />
                <ListingAdsAfter index={index} total={filtered.length} ads={listingAds} />
              </Fragment>)}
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

          </div>
        </div>
      </div>
    </div>
  );
}
