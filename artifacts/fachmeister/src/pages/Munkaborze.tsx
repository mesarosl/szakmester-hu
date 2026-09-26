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
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AdBanner } from "@/components/home/AdBanner";
import { ALL_BUNDESLAENDER } from "@/lib/de-at-settlements";
import { CATEGORY_GROUPS } from "@/lib/categories";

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

type JobRecord = Job & {
  categoryGroup?: string;
  categoryGroupSlug?: string;
  specificSpecialty?: string;
  specialtySlug?: string;
  subcategory?: string;
  subcategoryId?: number | null;
  workConstraints?: string;
  countryCode?: string;
};

type PublishedSubcategory = {
  id: number;
  name: string;
  categoryGroupSlug: string;
  specialtySlug: string;
};

function JobCard({ job }: { job: JobRecord }) {
  const color = getCatColor(job.category);
  const daysLeft = Math.max(0, Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000));
  const countryCode = job.countryCode ?? (ALL_BUNDESLAENDER.find((region) => region.bundesland === job.county)?.country ?? "");
  const countryLabel = countryCode === "AT" ? "🇦🇹 Österreich" : countryCode === "DE" ? "🇩🇪 Deutschland" : "";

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
              {job.categoryGroup ? `${job.categoryGroup} · ${job.specificSpecialty ?? job.category}` : job.category}
            </span>
            {job.subcategory && <div className="mt-1 text-xs font-semibold text-[#1e3a8a]">Unterkategorie: {job.subcategory}</div>}
          </div>
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{job.description}</p>
        {job.workConstraints && (
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">
            <strong>Arbeitsbedingungen:</strong> {job.workConstraints}
          </p>
        )}

        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
            <span className="font-semibold">{job.city}, {job.county}{countryLabel ? ` · ${countryLabel}` : ""}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>{job.posterName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>Frist: {new Date(job.deadline).toLocaleDateString("de-AT")}</span>
          </div>
        </div>

        {/* Share row */}
        <div className="pt-3 border-t border-gray-100 mb-3">
          <ShareButtons
            title={job.title}
            text={`${job.categoryGroup ? `${job.categoryGroup} · ${job.specificSpecialty ?? job.category} | ` : ""}${job.subcategory ? `${job.subcategory} | ` : ""}${job.description.slice(0, 100)}... | ${job.city}, ${job.county}${countryLabel ? ` · ${countryLabel}` : ""}${job.workConstraints ? ` | Bedingungen: ${job.workConstraints}` : ""}`}
            url={`https://www.fachmeister.eu/jobborse/${job.id}?country=${countryCode}`}
          />
        </div>

        <div className="flex items-center justify-between">
          {daysLeft > 3 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-50 text-green-700">
              ✅ Noch {daysLeft} Tage verfügbar
            </span>
          ) : daysLeft > 0 ? (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-orange-50 text-orange-600">
              ⚠️ Läuft bald ab
            </span>
          ) : (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {new Date(job.deadline).toLocaleDateString("de-AT")}
            </span>
          )}
          <Link href={`/jobborse/${job.id}?country=${countryCode}`}>
            <button
              className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl transition-all hover:brightness-110"
              style={{ background: color.text, color: "white" }}
            >
              Details ansehen <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

const jobSchema = z.object({
  title: z.string().min(5, "Mindestens 5 Zeichen eingeben"),
  description: z.string().min(20, "Bitte mindestens 20 Zeichen konkret beschreiben"),
  categoryGroupSlug: z.string().min(1, "Bitte eine Kategorie auswählen"),
  specialtySlug: z.string().min(1, "Bitte ein konkretes Fachgebiet auswählen"),
  subcategoryId: z.string(),
  workConstraints: z.string().max(1500, "Maximal 1.500 Zeichen"),
  country: z.string().refine((value): boolean => value === "AT" || value === "DE", "Bitte ein Land auswählen"),
  city: z.string().min(2, "Bitte einen Ort angeben"),
  county: z.string().min(2, "Bitte ein Bundesland angeben"),
  startDate: z.string(),
  deadline: z.string().min(1, "Bitte eine Bewerbungsfrist angeben"),
  posterName: z.string().min(2, "Bitte Ihren Namen oder Spitznamen angeben"),
  phone: z.string().min(6, "Bitte eine Telefonnummer angeben"),
  email: z.union([z.string().email("Bitte eine gültige E-Mail-Adresse eingeben"), z.literal("")]),
  publicContactConsent: z.boolean().refine(
    (consent) => consent,
    "Bitte stimmen Sie der öffentlichen Anzeige Ihrer Kontaktdaten nach Freigabe zu.",
  ),
});

export function Munkaborze() {
  useSeo({
    title: "Stellenbörse – Aktuelle Stellenangebote für Fachleute | FACHMEISTER.EU",
    description: "Aktuelle Aufträge und Stellen in Deutschland und Österreich. Inserate mit Berufskategorie, konkreter Beschreibung und Einsatzort.",
    keywords: "Stellenbörse, Jobbörse, Fachkräfte, Deutschland, Österreich, Handwerker, Auftrag, Stelle",
    canonical: "/munkaborze",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Stellenbörse – Inserate für Fachkräfte",
      "description": "Aufträge und Stellenangebote aus Deutschland und Österreich, nach Kategorie und Einsatzort.",
      "url": "https://www.fachmeister.eu/stellenboerse",
      "publisher": {
        "@type": "Organization",
        "name": "fachmeister.eu",
        "url": "https://www.fachmeister.eu",
        "telephone": "+43XXXXXXXXX",
        "email": "info@fachmeister.eu"
      }
    }
  });
  const [searchCity, setSearchCity] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishedSubcategories, setPublishedSubcategories] = useState<PublishedSubcategory[]>([]);
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(false);
  const [subcategoriesError, setSubcategoriesError] = useState("");

  const { data: jobs = [], isLoading } = useListJobs();

  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "", description: "", categoryGroupSlug: "", specialtySlug: "", workConstraints: "",
      subcategoryId: "", country: "", city: "", county: "", startDate: "", deadline: "", posterName: "", phone: "", email: "",
      publicContactConsent: false,
    },
  });
  const selectedCountry = form.watch("country");
  const selectedGroup = form.watch("categoryGroupSlug");
  const selectedSpecialty = form.watch("specialtySlug");

  useEffect(() => {
    if (!selectedCountry) {
      setPublishedSubcategories([]);
      setSubcategoriesError("");
      setSubcategoriesLoading(false);
      return;
    }
    const controller = new AbortController();
    setSubcategoriesLoading(true);
    setSubcategoriesError("");
    fetch(`/php/subcategories.php?country=${encodeURIComponent(selectedCountry)}`, { signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !Array.isArray(payload)) {
          throw new Error(payload?.error ?? "Unterkategorien können derzeit nicht geladen werden.");
        }
        setPublishedSubcategories(payload as PublishedSubcategory[]);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setPublishedSubcategories([]);
        setSubcategoriesError(error instanceof Error ? error.message : "Unterkategorien können derzeit nicht geladen werden.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setSubcategoriesLoading(false);
      });
    return () => controller.abort();
  }, [selectedCountry]);
  const matchingSubcategories = publishedSubcategories.filter((item) =>
    item.categoryGroupSlug === selectedGroup && item.specialtySlug === selectedSpecialty
  );

  const onSubmit = async (values: z.infer<typeof jobSchema>) => {
    const group = CATEGORY_GROUPS.find((item) => item.id === values.categoryGroupSlug);
    const specialty = group?.items.find((item) => item.id === values.specialtySlug);
    if (!group || !specialty) {
      toast.error("Die ausgewählte Kategorie ist nicht verfügbar.");
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await fetch("/php/submit.php?type=job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: values.country,
          county: values.county,
          city: values.city,
          categoryGroupSlug: values.categoryGroupSlug,
          specialtySlug: values.specialtySlug,
          subcategoryId: values.subcategoryId,
          title: values.title,
          description: values.description,
          workConstraints: values.workConstraints,
          startDate: values.startDate,
          deadline: values.deadline,
          posterName: values.posterName,
          phone: values.phone,
          email: values.email,
          publicContactConsent: values.publicContactConsent,
        }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error("Der Einreichungsserver hat keine JSON-Antwort geliefert. Ihr Auftrag wurde nicht als eingereicht markiert.");
      }
      const result = await response.json().catch(() => null) as { success?: boolean; status?: string; error?: string } | null;
      if (!response.ok || !result?.success || result.status !== "pending") {
        throw new Error(result?.error ?? "Keine ausstehende Moderatorenprüfung bestätigt.");
      }
      toast.success("Auftrag zur Moderation eingereicht. Er wird erst nach Freigabe veröffentlicht.");
      setIsDialogOpen(false);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Der Auftrag konnte nicht sicher eingereicht werden.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const jobRecords = jobs as JobRecord[];
  const categories = [...new Set(jobRecords.map((job) => job.category))];
  const normalizedSearch = searchCity.trim().toLocaleLowerCase("de");
  const filtered = jobRecords.filter((job) => {
    if (activeCategory !== "all" && job.category !== activeCategory) return false;
    if (!normalizedSearch) return true;
    const searchable = [
      job.title, job.category, job.categoryGroup ?? "", job.specificSpecialty ?? "", job.subcategory ?? "",
      job.city, job.county, job.countryCode ?? "", job.description, job.workConstraints ?? "",
    ].join(" ").toLocaleLowerCase("de");
    return searchable.includes(normalizedSearch);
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

            {/* LEFT: Text + Button */}
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
                <Briefcase className="w-4 h-4 text-[#fbbf24]" />
                <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Stellenbörse</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-2">
                Inserat aufgeben — kostenlos, anonym!
              </h1>
              <p className="text-blue-200 text-base max-w-xl">
                Beschreiben Sie Ihren Auftrag – Fachkräfte im Umkreis von 60 km können sich direkt bei Ihnen melden.
              </p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-blue-300">
                <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Kontaktdaten nur mit Zustimmung</span>
                <span>✓ Kostenlos inserieren</span>
                <span>✓ Sofortige Benachrichtigung</span>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="mt-6 flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-4 rounded-2xl shadow-2xl shadow-orange-900/40 transition-all hover:scale-105 text-base">
                    <PlusCircle className="w-5 h-5" /> Jetzt Auftrag inserieren
                  </button>
                </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-[#0f1f4a]">Auftrag inserieren</DialogTitle>
                  <p className="text-sm text-gray-500 mt-1">Neue Aufträge werden erst nach manueller Prüfung veröffentlicht.</p>
                </DialogHeader>
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
                  Ihre Angaben werden in einer privaten Warteschlange gespeichert. Sie erscheinen erst nach Freigabe durch die Moderation.
                </div>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Bezeichnung des Auftrags <span className="text-red-400">*</span></FormLabel>
                        <FormControl><Input {...field} placeholder="z.B. Zaunreparatur, Malerarbeiten erforderlich" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="country" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Land <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select {...field} onChange={(event) => { field.onChange(event); form.setValue("county", ""); form.setValue("subcategoryId", ""); }} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm">
                              <option value="">Bitte wählen...</option>
                              <option value="AT">🇦🇹 Österreich</option>
                              <option value="DE">🇩🇪 Deutschland</option>
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="categoryGroupSlug" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Berufskategorie <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select {...field} onChange={(event) => { field.onChange(event); form.setValue("specialtySlug", ""); form.setValue("subcategoryId", ""); }} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm">
                              <option value="">Kategorie wählen...</option>
                              {CATEGORY_GROUPS.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="specialtySlug" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Konkretes Fachgebiet <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select {...field} onChange={(event) => { field.onChange(event); form.setValue("subcategoryId", ""); }} disabled={!form.watch("categoryGroupSlug")} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm">
                              <option value="">Fachgebiet wählen...</option>
                              {CATEGORY_GROUPS.find((group) => group.id === form.watch("categoryGroupSlug"))?.items.map((item) => (
                                <option key={item.id} value={item.id}>{item.label}</option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="subcategoryId" render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel className="font-bold">Unterkategorie (optional)</FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              disabled={!selectedGroup || !selectedSpecialty || subcategoriesLoading || !!subcategoriesError}
                              className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm disabled:bg-gray-50"
                            >
                              <option value="">Keine Unterkategorie</option>
                              {matchingSubcategories.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}
                            </select>
                          </FormControl>
                          {subcategoriesLoading && <p className="text-xs text-gray-500">Veröffentlichte Unterkategorien werden geladen...</p>}
                          {subcategoriesError && <p role="alert" className="text-xs text-red-700">{subcategoriesError}</p>}
                          {!subcategoriesLoading && !subcategoriesError && selectedGroup && selectedSpecialty && matchingSubcategories.length === 0 && (
                            <p className="text-xs text-amber-800">Für dieses Fachgebiet gibt es derzeit keine veröffentlichten Unterkategorien. Bitte beschreiben Sie die auszuführenden Arbeiten konkret (mindestens 20 Zeichen).</p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Ort <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="z.B. Wien, Graz" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="county" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Bundesland <span className="text-red-400">*</span></FormLabel>
                          <FormControl>
                            <select
                              {...field}
                              disabled={!form.watch("country")}
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                              <option value="">Bitte wählen...</option>
                              {ALL_BUNDESLAENDER.filter((region) => region.country === form.watch("country")).map(({ bundesland }) => (
                                <option key={bundesland} value={bundesland}>{bundesland}</option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="posterName" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Ihr Name / Spitzname <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="z.B. Peter, Auftraggeber123" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">Telefonnummer <span className="text-red-400">*</span></FormLabel>
                          <FormControl><Input {...field} placeholder="+43 660 123 4567" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-bold">E-Mail-Adresse (optional)</FormLabel>
                          <FormControl><Input type="email" {...field} placeholder="name@beispiel.de" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-3 col-span-2">
                        <FormField control={form.control} name="startDate" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Beginn (optional)</FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="deadline" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-bold">Bewerbungsfrist <span className="text-red-400">*</span></FormLabel>
                            <FormControl><Input type="date" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      </div>
                    </div>
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Ausführliche Beschreibung <span className="text-red-400">*</span></FormLabel>
                        <FormControl>
                          <textarea
                            {...field}
                            placeholder="Beschreiben Sie konkret die auszuführenden Arbeiten, Umfang, Materialien und Anforderungen (mind. 20 Zeichen)."
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[120px]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="workConstraints" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold">Besondere Arbeitsbedingungen (optional)</FormLabel>
                        <FormControl>
                          <textarea
                            {...field}
                            rows={2}
                            placeholder="z. B. Erfahrung mit historischen Fenstern erforderlich, bestimmte Arbeitszeiten oder Einsatzbedingungen"
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="publicContactConsent" render={({ field }) => (
                      <FormItem className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                        <div className="flex items-start gap-2">
                          <FormControl>
                            <input
                              type="checkbox"
                              name={field.name}
                              ref={field.ref}
                              onBlur={field.onBlur}
                              onChange={(event) => field.onChange(event.target.checked)}
                              checked={field.value}
                              className="mt-1 h-4 w-4 shrink-0 accent-blue-700"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-medium text-blue-900">
                            Ich willige ein, dass meine Telefonnummer und meine (falls angegebene) E-Mail-Adresse nach der Moderationsfreigabe öffentlich im Inserat angezeigt werden. <span className="text-red-600">*</span>
                          </FormLabel>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-12 text-base font-black bg-[#f97316] text-white disabled:opacity-60"
                    >
                      {isSubmitting ? "Wird eingereicht..." : "Zur Moderation einreichen"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
              </Dialog>
            </div>

            {/* RIGHT: Visuelle Story — 2 Auftraggeber + 1 Meister */}
            <div className="shrink-0 w-full lg:w-[380px] flex flex-col gap-3">

              {/* Auftraggeber 1 — Mauerwerk */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30">
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                    alt="Auftraggeber"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-black text-sm">Peter Kovacs</p>
                  <p className="text-blue-200 text-xs mb-1.5">Wien, 14. Bezirk</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🧱 „Mauer für einen 25 m langen Zaun gesucht"
                  </div>
                </div>
                <div className="shrink-0">
                  <span className="bg-green-400 text-green-900 text-[10px] font-black px-2 py-0.5 rounded-full">NEU</span>
                </div>
              </div>

              {/* Auftraggeber 2 — sonstige Arbeit */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30">
                  <img
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80"
                    alt="Auftraggeber"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-black text-sm">Eva Nagy</p>
                  <p className="text-blue-200 text-xs mb-1.5">Graz</p>
                  <div className="bg-white/15 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    🖌️ „Fliesen im Bad verlegen, ca. 18 m²"
                  </div>
                </div>
                <div className="shrink-0">
                  <span className="bg-[#fbbf24] text-[#0f1f4a] text-[10px] font-black px-2 py-0.5 rounded-full">3 Angebote</span>
                </div>
              </div>

              {/* Pfeil + Meister-Antwort */}
              <div className="flex items-center gap-3 px-2">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/50 text-xs font-semibold">Fachkraft meldet sich</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              {/* Meister — nimmt an */}
              <div className="bg-[#f97316]/20 border-2 border-[#f97316]/50 rounded-2xl p-4 flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 border-[#f97316]/60">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80"
                    alt="Fachmeister"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-white font-black text-sm">Johann Szabó, Meister</p>
                    <span className="text-[10px] bg-[#f97316] text-white px-1.5 py-0.5 rounded font-bold">✓ Geprüft</span>
                  </div>
                  <p className="text-orange-200 text-xs mb-1.5">Maurer · ⭐ 4.9 · Niederösterreich</p>
                  <div className="bg-[#f97316]/30 rounded-lg px-3 py-1.5 text-white text-xs font-medium">
                    💬 „Das übernehme ich gern! Ich kann morgen anfangen und rufe Sie an."
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ── Google Ads-Banner — am unteren Hero-Rand ── */}
          <div className="mt-8 border border-white/15 rounded-2xl overflow-hidden">
            <div className="bg-white/5 px-3 py-1 flex items-center gap-2 border-b border-white/10">
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Anzeige</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6 px-6 py-5">
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-12 h-12 rounded-xl bg-[#f97316]/20 border border-[#f97316]/40 flex items-center justify-center text-2xl">🎯</div>
                <div>
                  <p className="text-white font-black text-sm leading-tight">Inserieren Sie hier!</p>
                  <p className="text-[#fbbf24] text-xs font-bold">Google Ads Partnerplattform</p>
                </div>
              </div>
              <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-blue-200">
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> 50.000+ Besucher / Monat</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Gezielte lokale Reichweite</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Fachkräfte-Zielgruppe</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400 font-black">✓</span> Messbare Google-Kampagne</span>
              </div>
              <a
                href="mailto:info@fachmeister.eu?subject=Angebotsanfrage Werbung"
                className="shrink-0 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2.5 rounded-xl text-sm transition-all hover:scale-105 whitespace-nowrap"
              >
                Angebot anfordern →
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* ── Für wen ist die Stellenbörse? ── */}
      <div className="bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-xs font-black uppercase tracking-widest text-[#f97316] mb-4">Für wen ist die Stellenbörse?</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {/* Auftraggeber */}
            <div className="rounded-2xl border-2 border-[#f97316]/30 bg-orange-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#f97316] flex items-center justify-center text-2xl shrink-0">🏗️</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Wenn Sie Arbeit vergeben möchten</p>
                  <p className="text-xs text-[#f97316] font-semibold">Als Auftraggeber</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Beschreiben Sie den Auftrag (z.B. <em>Badfliesen verlegen, Zaun streichen, Rohrverstopfung beheben</em>), und <strong>Fachkräfte im Umkreis von 60 km werden sofort benachrichtigt</strong> — Sie wählen einfach das beste Angebot.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Kostenlos inserieren", "Ihre Daten bleiben vertraulich", "Mehrere Angebote = besserer Preis"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-green-500 text-white flex items-center justify-center text-[9px] font-black shrink-0">✓</span>
                    {b}
                  </div>
                ))}
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <button className="w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                    <PlusCircle className="w-4 h-4" /> Auftrag aufgeben
                  </button>
                </DialogTrigger>
              </Dialog>
            </div>

            {/* Fachkräfte */}
            <div className="rounded-2xl border-2 border-[#1e3a8a]/30 bg-blue-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[#1e3a8a] flex items-center justify-center text-2xl shrink-0">🔧</div>
                <div>
                  <p className="font-black text-gray-900 text-sm">Wenn Sie als Fachkraft Arbeit suchen</p>
                  <p className="text-xs text-[#1e3a8a] font-semibold">Als Meister / Fachkraft</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Durchsuchen Sie die aktuellen Inserate unten — <strong>zu jedem Auftrag sehen Sie den Ort, die Beschreibung und die Frist.</strong> Öffnen Sie ein interessantes Inserat, um Kontakt mit dem Auftraggeber aufzunehmen.
              </p>
              <div className="space-y-1.5 mb-4">
                {["Aktuelle Inserate unten ansehen ↓", "Inserat öffnen", "Details vereinbaren und Auftrag annehmen"].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-xs text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-[9px] font-black shrink-0">→</span>
                    {b}
                  </div>
                ))}
              </div>
              <a href="#hirdetesek">
                <button className="w-full py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-black text-sm transition-all flex items-center justify-center gap-2">
                  <Search className="w-4 h-4" /> Inserate ansehen ↓
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>

      <MunkaborzeExplainer />

      {/* ── Suche + Kategoriefilter ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Suche in Ort, Fachgebiet, Beschreibung, Bedingungen..."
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
              Alle ({filtered.length})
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

      {/* ── Inhalt ── */}
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Inserate-Raster */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-black text-[#0f1f4a]">
              {isLoading ? "Wird geladen …" : `${filtered.length} aktive Aufträge`}
            </h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1.5 text-sm font-black px-4 py-2 rounded-xl bg-[#f97316] text-white hover:bg-[#ea6c0a] transition-all">
                  <PlusCircle className="w-4 h-4" /> Neuer Auftrag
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
              <h3 className="text-xl font-bold text-gray-700 mb-2">Noch keine Aufträge veröffentlicht</h3>
              <p className="text-gray-400 text-sm mb-5">Veröffentlichen Sie den ersten Auftrag!</p>
              <button
                onClick={() => setIsDialogOpen(true)}
                className="px-6 py-3 bg-[#f97316] text-white font-black rounded-xl hover:bg-[#ea6c0a] transition-all"
              >
                <PlusCircle className="w-4 h-4 inline mr-2" /> Auftrag aufgeben
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="sticky top-24 flex flex-col gap-5">
            {/* So funktioniert es */}
            <div className="bg-white rounded-2xl border p-5">
              <h4 className="font-black text-[#0f1f4a] mb-4 text-sm">So funktioniert es</h4>
              {[
                { icon: "📝", text: "Auftrag anonym beschreiben", step: "01" },
                { icon: "🔔", text: "Lokale Fachkräfte im 60-km-Umkreis werden benachrichtigt", step: "02" },
                { icon: "✅", text: "Das beste Angebot auswählen", step: "03" },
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
