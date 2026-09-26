import { useEffect, useState } from "react";
import { useSeo } from "@/hooks/useSeo";
import { MunkaborzeExplainer } from "@/components/munkaborze/MunkaborzeExplainer";
import { useListJobs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Calendar, User, Search, PlusCircle, Clock, Briefcase, ChevronRight, Lock } from "lucide-react";
import { ShareButtons } from "@/components/shared/ShareButtons";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job as ApiJob } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AdBanner } from "@/components/home/AdBanner";
import { CATEGORY_GROUPS } from "@/lib/categories";
import { getMojMajstorCountry, WORK_SUBMISSION_COPY } from "@/lib/country";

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

type Job = ApiJob & { parentCategory?: string; specialty?: string; subcategory?: string; constraints?: string };
type SubcategoryOption = { parentCategory: string; specialty: string; name: string };

function JobCard({ job }: { job: Job }) {
  const specialty = job.specialty || job.category;
  const color = getCatColor(specialty);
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
              {job.parentCategory ? `${job.parentCategory} · ` : ""}{specialty}
            </span>
            {job.subcategory && <span className="text-xs text-blue-700 font-medium">{job.subcategory}</span>}
          </div>
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{job.description}</p>
        {job.constraints && (
          <p className="text-gray-600 text-xs mb-4"><strong>Uvjeti:</strong> {job.constraints}</p>
        )}

        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
            <span className="font-semibold">{job.city}, {job.county}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.posterName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>Rok: {new Date(job.deadline).toLocaleDateString("hr-HR")}</span>
          </div>
        </div>

        {/* Share row */}
        <div className="pt-3 border-t border-gray-100 mb-3">
          <ShareButtons
            title={job.title}
            text={`${job.description.slice(0, 100)}... | ${job.city}, ${job.county}`}
            url={`https://mojmajstor.eu/burza-rada/${job.id}`}
          />
        </div>

        <div className="flex items-center justify-between">
          {daysLeft > 3 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-50 text-green-700">
              ✅ {daysLeft} dana preostalo
            </span>
          ) : daysLeft > 0 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-orange-50 text-orange-600">
              ⚠️ Uskoro ističe
            </span>
          ) : (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {new Date(job.deadline).toLocaleDateString("hr-HR")}
            </span>
          )}
          <Link href={`/burza-rada/${job.id}`}>
            <button
              className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl transition-all hover:brightness-110"
              style={{ background: color.text, color: "white" }}
            >
              Zanima me <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const jobSchema = z.object({
  title: z.string().min(5, "Minimum 5 znakova"),
  description: z.string().trim().min(30, "Opišite konkretan posao s najmanje 30 znakova"),
  parentCategory: z.string().min(2, "Odaberite glavnu kategoriju"),
  specialty: z.string().min(2, "Odaberite specifičnu struku"),
  category: z.string().min(2, "Odaberite specifičnu struku"),
  subcategory: z.string().optional(),
  constraints: z.string().optional(),
  city: z.string().min(2, "Grad je obavezan"),
  county: z.string().min(2, "Županija je obavezna"),
  startDate: z.string().min(1, "Datum je obavezan"),
  deadline: z.string().min(1, "Datum je obavezan"),
  posterName: z.string().min(2, "Ime ili nadimak je obavezan"),
  phone: z.string().min(6, "Broj telefona je obavezan"),
});

export function Munkaborze() {
  useSeo({
    title: "Burza rada – Svježe prilike za majstore | MOJMAJSTOR.EU",
    description: "Aktualni poslovi i narudžbe na Balkanu. Električar, zidar, soboslikar, vodoinstalater, stolar, vrtlar i drugi majstori. Objavite posao besplatno!",
    keywords: "burza rada, majstori, provjereni majstori, dobri majstori, pouzdani majstori, majstor posao, renovacija posao, elektrimar oglas, zidar narudžba, oglasi za majstore, vodoinstalater posao, soboslikar oglas, stolar posao, vrtlar oglas, automehaničar narudžba, suhogradnja posao, krovopokrivač oglas, plinskoinstalater posao, klima tehničar oglas, čišćenje oglas, besplatni oglas posao, lokalni majstor narudžba, burza rada Zagreb, burza rada Split, burza rada Rijeka, burza rada Osijek, posao za majstore, majstorski rad Hrvatska, narudžba majstor",
    canonical: "/burza-rada",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Burza rada – oglasi za majstore",
      "description": "Aktualni poslovi i narudžbe na Balkanu. Od električara do automehaničara, sve struke.",
      "url": "https://www.mojmajstor.eu/munkaborze",
      "publisher": {
        "@type": "Organization",
        "name": "mojmajstor.eu",
        "url": "https://www.mojmajstor.eu",
        "telephone": "+38512345678",
        "email": "info@mojmajstor.eu"
      }
    }
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subcategoryOptions, setSubcategoryOptions] = useState<SubcategoryOption[]>([]);
  const [subcategoryLoading, setSubcategoryLoading] = useState(true);
  const [subcategoryLoadError, setSubcategoryLoadError] = useState("");
  const submissionCopy = WORK_SUBMISSION_COPY[getMojMajstorCountry()];

  useEffect(() => {
    let active = true;
    const country = getMojMajstorCountry();
    fetch(`/php/subcategories.php?country=${encodeURIComponent(country)}`, { headers: { Accept: "application/json" } })
      .then(async (response) => {
        if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
          throw new Error("The subcategory service returned a non-JSON response.");
        }
        const result: unknown = await response.json();
        if (!response.ok || !Array.isArray(result)) throw new Error("The published subcategory catalog could not be loaded.");
        return result as SubcategoryOption[];
      })
      .then((items) => { if (active) setSubcategoryOptions(items); })
      .catch((error: unknown) => {
        if (active) setSubcategoryLoadError(error instanceof Error ? error.message : "The subcategory catalog could not be loaded.");
      })
      .finally(() => { if (active) setSubcategoryLoading(false); });
    return () => { active = false; };
  }, []);

  const { data: jobs = [], isLoading, refetch } = useListJobs();

  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "", description: "", category: "", parentCategory: "", specialty: "", subcategory: "", constraints: "", city: "", county: "",
      startDate: "", deadline: "", posterName: "", phone: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof jobSchema>) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/php/submit.php?type=job", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...values, country: getMojMajstorCountry() }),
      });
      if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
        throw new Error("Submission endpoint returned an unexpected response. Your job was not confirmed.");
      }
      const result = await response.json() as { ok?: boolean; status?: string; error?: string };
      if (!response.ok || !result.ok || result.status !== "pending") {
        throw new Error(result.error ?? "Slanje nije uspjelo. Pokušajte ponovno.");
      }
      setIsDialogOpen(false);
      form.reset();
      await refetch();
      window.alert(submissionCopy.pending);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Slanje nije uspjelo. Pokušajte ponovno.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const jobRecords = jobs as Job[];
  const categories = [...new Set(jobRecords.map((j) => j.specialty || j.category))];
  const filtered = jobRecords.filter((j) => {
    const specialty = j.specialty || j.category;
    const matchesCategory = activeCategory === "all" || specialty === activeCategory;
    const q = searchTerm.trim().toLocaleLowerCase();
    const matchesSearch = !q || [j.title, j.description, j.category, j.specialty, j.parentCategory, j.subcategory, j.constraints]
      .some((value) => String(value ?? "").toLocaleLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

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
                <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Burza rada</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
                Objavite posao — besplatno, anonimno!
              </h1>
              <p className="text-blue-200 text-base max-w-xl">
                Objavite zadatak i majstori u krugu od 60 km odmah šalju ponude.
              </p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-blue-300">
                <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Potpuno anonimno</span>
                <span>✓ Besplatni oglas</span>
                <span>✓ Trenutna obavijest</span>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="mt-6 flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-4 rounded-2xl shadow-2xl shadow-orange-900/40 transition-all hover:scale-105 text-base">
                    <PlusCircle className="w-5 h-5" /> Objavljujem posao sada
                  </button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-[#0f1f4a]">Objava posla</DialogTitle>
                  <p className="text-sm text-gray-500 mt-1">Oglas će biti objavljen tek nakon pregleda i odobrenja moderatora.</p>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Naziv posla <span className="text-red-400">*</span></FormLabel>
                        <FormControl><Input {...field} placeholder="npr. Popravak ograde, treba bojanje" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="parentCategory" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">{submissionCopy.parentCategory} <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              onChange={(event) => {
                                field.onChange(event);
                                form.setValue("specialty", "");
                                form.setValue("category", "");
                                form.setValue("subcategory", "");
                              }}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                            >
                              <option value="">Odaberite kategoriju...</option>
                              {CATEGORY_GROUPS.map((group) => <option key={group.id} value={group.label}>{group.emoji} {group.label}</option>)}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="specialty" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">{submissionCopy.specialty} <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              disabled={!form.watch("parentCategory")}
                              onChange={(event) => {
                                field.onChange(event);
                                form.setValue("category", event.target.value);
                                form.setValue("subcategory", "");
                              }}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm disabled:opacity-50"
                            >
                              <option value="">Odaberite struku...</option>
                              {CATEGORY_GROUPS.find((group) => group.label === form.watch("parentCategory"))?.items.map((item) => (
                                <option key={item.id} value={item.label}>{item.emoji} {item.label}</option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="subcategory" render={({ field }) => {
                        const options = subcategoryOptions.filter((option) =>
                          option.parentCategory === form.watch("parentCategory") &&
                          option.specialty === form.watch("specialty")
                        );
                        return (
                          <FormItem className="col-span-2">
                            <FormLabel className="font-bold">{submissionCopy.subcategory}</FormLabel>
                            {!form.watch("parentCategory") || !form.watch("specialty") ? (
                              <p className="text-xs text-gray-500">{submissionCopy.chooseCategoryForSubcategory}</p>
                            ) : options.length > 0 ? (
                              <FormControl>
                                <select {...field} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                  <option value="">—</option>
                                  {options.map((option) => <option key={option.name} value={option.name}>{option.name}</option>)}
                                </select>
                              </FormControl>
                            ) : (
                              <p className="text-xs text-gray-500">
                                {subcategoryLoading ? "Loading published subcategories…" : subcategoryLoadError || submissionCopy.noSubcategories}
                              </p>
                            )}
                            <FormMessage />
                          </FormItem>
                        );
                      }} />
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Grad <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="npr. Zagreb, Split" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="county" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">{submissionCopy.region} <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder={submissionCopy.region} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="posterName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Ime / nadimak <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="npr. Marko, Naručitelj123" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Broj telefona <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="+36 30 123 4567" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-3 col-span-2">
                        <FormField control={form.control} name="startDate" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Početak</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="deadline" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Rok</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                    </div>
                      <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">{submissionCopy.concreteDescription} <span className="text-red-400">*</span></FormLabel>
                        <FormControl>
                          <textarea
                            {...field}
                            placeholder={submissionCopy.descriptionHint}
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[120px]"
                          />
                        </FormControl>
                        <p className="text-xs text-gray-500">{submissionCopy.descriptionHint} (30+ znakova)</p>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="constraints" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">{submissionCopy.optionalConstraints}</FormLabel>
                        <FormControl><textarea {...field} rows={2} placeholder="Npr. dostupno samo vikendom, materijal osigurava naručitelj..." className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700 flex items-start gap-2">
                      <Lock className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>Vaš broj telefona <strong>ne pojavljuje se javno</strong>. Samo zainteresirani majstori dobivaju ga na temelju vaše odluke.</span>
                    </div>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-12 text-base font-black bg-[#f97316] hover:bg-[#ea6c0a] text-white"
                    >
                      {isSubmitting ? "..." : `🚀 ${submissionCopy.submit}`}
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
                  <p className="text-white font-black text-sm">Marko Horvat</p>
                  <p className="text-blue-200 text-xs mb-1.5">Zagreb, Gornji grad</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🧱 „Tražim zidanje ograde — 25 m"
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
                  <p className="text-white font-black text-sm">Ana Kovač</p>
                  <p className="text-blue-200 text-xs mb-1.5">Split</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🖌️ „Pločičanje kupaonice, oko 18 m²"
                  </div>
                </div>
                <div className="shrink-0">
                  <span className="bg-[#fbbf24] text-[#0f1f4a] text-[10px] font-black px-2 py-0.5 rounded-full">3 ponude</span>
                </div>
              </div>

              {/* Nyíl + mester válasz */}
              <div className="flex items-center gap-3 px-2">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/50 text-xs font-semibold">majstor se prijavljuje</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              {/* Mester — elfogadja */}
              <div className="bg-[#f97316]/20 border-2 border-[#f97316]/50 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-[#f97316]/60">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80"
                    alt="Majstor"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-white font-black text-sm">Ivan Majić majstor</p>
                    <span className="text-[10px] bg-[#f97316] text-white px-1.5 py-0.5 rounded font-bold">✓ Verificiran</span>
                  </div>
                  <p className="text-orange-200 text-xs mb-1.5">Zidar · ⭐ 4.9 · Zagrebačka županija</p>
                  <div className="bg-[#f97316]/30 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    💬 „Napravit ću! Mogu sutra — nazvat ću."
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ── Google Ad sáv — hero alján ── */}
          <div className="mt-8 border border-white/15 rounded-2xl overflow-hidden">
            <div className="bg-white/5 px-3 py-1 flex items-center gap-2 border-b border-white/10">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Oglas</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6 px-6 py-5">
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-12 h-12 rounded-xl bg-[#f97316]/20 border border-[#f97316]/40 flex items-center justify-center text-2xl">🎯</div>
                <div>
                  <p className="text-white font-black text-sm leading-tight">Oglašavajte ovdje!</p>
                  <p className="text-[#fbbf24] text-xs font-bold">Google Ads partnerfelület</p>
                </div>
              </div>
              <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-blue-200">
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> 50 000+ posjetitelja / mj.</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Ciljani lokalni doseg</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Ciljna skupina majstora</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Mjerljiva Google kampanja</span>
              </div>
              <a
                href="mailto:info@mojmajstor.eu?subject=Upit za oglas"
                className="shrink-0 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-105 whitespace-nowrap"
              >
                Zatraži ponudu →
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* ── Ki mit csinál itt? ── */}
      <div className="bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-xs font-black uppercase tracking-widest text-[#f97316] mb-4">Kinek szól a Burza rada?</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {/* Megrendelők */}
            <div className="rounded-2xl border-2 border-[#f97316]/30 bg-orange-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#f97316] flex items-center justify-center text-2xl shrink-0">🏗️</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Ako trebate posao obaviti</p>
                  <p className="text-xs text-[#f97316] font-semibold">Kao naručitelj</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Opišite zadatak (npr. <em>pločičanje kupaonice, bojanje ograde, čišćenje odvoda</em>), i <strong>majstori u krugu od 60 km odmah su obaviješteni</strong> — samo odaberite najbolju ponudu.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Besplatna objava oglasa", "Vaši osobni podaci su tajni", "Više ponuda = bolja cijena"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-green-500 text-white flex items-center justify-center text-[9px] font-black shrink-0">✓</span>
                    {b}
                  </div>
                ))}
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                    <PlusCircle className="w-4 h-4" /> Objavljujem posao
                  </button>
                </DialogTrigger>
              </Dialog>
            </div>

            {/* Majstori */}
            <div className="rounded-2xl border-2 border-[#1e3a8a]/30 bg-blue-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#1e3a8a] flex items-center justify-center text-2xl shrink-0">🔧</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Ako tražite posao kao majstor</p>
                  <p className="text-xs text-[#1e3a8a] font-semibold">Kao majstor</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Pregledajte aktivne oglase — <strong>za svaki oglas vidite lokaciju, zadatak i rok.</strong> Ako vas zanima neki, kliknite "Zanima me" i kontaktirajte naručitelja.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Pregledajte aktivne oglase dolje ↓", "Kliknite gumb Zanima me", "Dogovorite se — prihvaćate posao"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[9px] font-black shrink-0">→</span>
                    {b}
                  </div>
                ))}
              </div>
              <a href="#oglasi">
                <button className="w-full py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                  <Search className="w-4 h-4" /> Pregledaj oglase ↓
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
              placeholder="Pretražite posao, struku ili grad..."
              className="pl-9 h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveCategory("all")}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeCategory === "all" ? "bg-[#0f1f4a] text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              Svi ({jobs.length})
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
              {isLoading ? "Učitavam..." : `${filtered.length} aktivnih oglasa`}
            </h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl bg-[#f97316] text-white hover:bg-[#ea6c0a] transition-all">
                  <PlusCircle className="w-4 h-4" /> Novi oglas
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
              <h3 className="text-xl font-bold text-gray-700 mb-2">Još nema oglasa</h3>
              <p className="text-gray-400 text-sm mb-5">Budite prvi — objavite posao!</p>
              <button
                onClick={() => setIsDialogOpen(true)}
                className="px-6 py-3 bg-[#f97316] text-white font-black rounded-xl hover:bg-[#ea6c0a] transition-all"
              >
                <PlusCircle className="w-4 h-4 inline mr-2" /> Objavi posao
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* How it works mini */}
            <div className="bg-white rounded-2xl border p-5">
              <h4 className="font-black text-[#0f1f4a] mb-4 text-sm">Kako funkcionira?</h4>
              {[
                { icon: "📝", text: "Anonimno opišite zadatak", step: "01" },
                { icon: "🔔", text: "Lokalni majstori obaviješteni u krugu 60 km", step: "02" },
                { icon: "✅", text: "Odaberite najbolju ponudu", step: "03" },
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
