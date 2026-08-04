import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useListTopMasters, useGetSzakmesterStats, useListJobs, useCreateInsuranceLead } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { AustriaMap } from "@/components/home/AustriaMap";
import { AdBanner } from "@/components/home/AdBanner";
import { WorkGallery } from "@/components/home/WorkGallery";
import { PricingTable } from "@/components/home/PricingTable";
import { HowItWorks } from "@/components/home/HowItWorks";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Shield, Star, TrendingUp, MapPin, Calendar,
  Phone, Hammer, Wrench, Car, Home as HomeIcon,
  HeartHandshake, ChevronRight, Briefcase, Search
} from "lucide-react";

/* ── Insurance form ── */
const insuranceSchema = z.object({
  name: z.string().min(2, "Pflichtfeld"),
  phone: z.string().min(6, "Pflichtfeld"),
  email: z.string().email("Ungültige E-Mail").optional().or(z.literal("")),
});

const INSURANCE_ITEMS = [
  { icon: HomeIcon,      label: "Haus/Wohnung",      color: "text-red-600 bg-red-50" },
  { icon: Shield,        label: "Vermögenswerte",     color: "text-purple-600 bg-purple-50" },
  { icon: Car,           label: "KFZ",                color: "text-orange-600 bg-orange-50" },
  { icon: TrendingUp,    label: "Drohne",             color: "text-sky-600 bg-sky-50" },
  { icon: HeartHandshake,label: "Lebensversicherung", color: "text-rose-600 bg-rose-50" },
  { icon: Star,          label: "Krankenversicherung",color: "text-green-600 bg-green-50" },
];

const TIPS = [
  {
    emoji: "⚡",
    title: "Wie wählt man einen zuverlässigen Elektriker in Österreich?",
    cat: "Elektroinstallation",
    mins: 5,
    img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80",
    color: "from-orange-500 to-amber-400",
  },
  {
    emoji: "🖌️",
    title: "Vor dem Streichen: alles über Grundierung und Vorbereitung",
    cat: "Malen & Streichen",
    mins: 6,
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80",
    color: "from-purple-500 to-violet-400",
  },
  {
    emoji: "🚗",
    title: "KFZ-Reparatur: Was können Sie selbst tun, wann brauchen Sie einen Profi?",
    cat: "KFZ-Werkstatt",
    mins: 5,
    img: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=600&q=80",
    color: "from-blue-600 to-cyan-500",
  },
];

/* ── AT brand colours ── */
const AT = {
  primary:  "#c8102e",
  dark:     "#8b0000",
  light:    "#fef2f2",
  border:   "#fecaca",
  text:     "#7f0018",
  gradient: "linear-gradient(135deg,#8b0000 0%,#c8102e 50%,#e63950 100%)",
  gradBar:  "linear-gradient(to right,#8b0000,#c8102e)",
  pill:     "bg-[#c8102e]/10 text-[#c8102e]",
};

export function Austria() {
  useSeo({
    title: "Handwerker in Österreich finden — FACHMEISTER.EU/AT",
    description: "Alle 9 Bundesländer Österreichs auf einen Blick. Finden Sie den besten Elektriker, Installateur, Maler oder Maurer in Ihrer Nähe — Wien, Graz, Linz, Salzburg und überall in Österreich.",
    keywords: "handwerker österreich, elektriker wien, installateur graz, maler linz, handwerker salzburg, fachmeister österreich",
    canonical: "/at",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Fachmeister.eu – Handwerker in Österreich finden",
      "description": "Österreichs #1 Handwerker-Portal. Finden Sie den besten Elektriker, Installateur, Maler oder Maurer in Ihrer Nähe.",
      "url": "https://www.fachmeister.eu/at",
    }
  });

  const { data: topMasters = [] } = useListTopMasters();
  const { data: stats } = useGetSzakmesterStats();
  const { data: jobs = [] } = useListJobs({});
  const insuranceMutation = useCreateInsuranceLead();
  const [adVisible, setAdVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAdVisible(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const insuranceForm = useForm<z.infer<typeof insuranceSchema>>({
    resolver: zodResolver(insuranceSchema),
    defaultValues: { name: "", phone: "", email: "" },
  });

  const onInsuranceSubmit = (values: z.infer<typeof insuranceSchema>) => {
    insuranceMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast.success("Erfolgreich gesendet! Wir rufen Sie bald zurück.");
        insuranceForm.reset();
      },
      onError: () => toast.error("Ein Fehler ist beim Senden aufgetreten."),
    });
  };

  return (
    <div className="flex flex-col w-full">

      {/* ─── 1. HERO ─────────────────────────────────────── */}
      <div
        className="relative py-20 overflow-hidden"
        style={{ background: AT.gradient }}
      >
        {/* AT flag stripe decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-white" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-white" />
        </div>
        <div className="container mx-auto px-4 relative">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 mb-6">
              <span className="text-5xl">🇦🇹</span>
              <div className="text-left">
                <div className="text-xs font-black uppercase tracking-widest text-red-200">Handwerker-Portal</div>
                <div className="text-2xl font-black">Österreich</div>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-sm">
              Handwerker in Österreich finden
            </h1>
            <p className="text-red-100 text-lg max-w-2xl mx-auto mb-8">
              Österreichs größtes Handwerker-Portal — Wien bis Vorarlberg.<br />
              Elektriker, Installateur, Maler, Maurer und 70+ weitere Berufe.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/meister?land=AT">
                <button className="bg-white text-[#c8102e] font-black px-8 py-3.5 rounded-xl hover:bg-red-50 transition-colors shadow-lg text-base flex items-center gap-2">
                  <Search className="w-4 h-4" /> Handwerker suchen
                </button>
              </Link>
              <Link href="/inserat-aufgeben">
                <button className="bg-white/10 border-2 border-white/40 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-white/20 transition-colors text-base">
                  + Inserat aufgeben
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Section label */}
      <div className="py-3 text-center" style={{ background: AT.dark }}>
        <span className="text-xs font-black uppercase tracking-[0.25em] text-[#fbbf24]">
          🇦🇹 &nbsp;Handwerker-Suche Österreich&nbsp; 🇦🇹
        </span>
      </div>

      {/* ─── 2. STATISTICS ───────────────────────────────── */}
      <div className="py-10 text-white" style={{ background: AT.gradBar }}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { value: "9",                                           label: "Bundesländer" },
              { value: stats?.totalMasters ?? "740+",                label: "Handwerker" },
              { value: stats?.totalJobs ?? "1.200+",                 label: "Aufträge" },
              { value: stats?.totalCategories ?? "74+",              label: "Berufskategorien" },
              { value: "100%",                                        label: "Kostenlos suchen" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="text-4xl md:text-5xl font-black mb-1">
                  {typeof value === "number" ? value.toLocaleString("de-AT") : value}
                </span>
                <span className="text-xs text-red-200 font-semibold uppercase tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3. INTERACTIVE SVG MAP ──────────────────────── */}
      <AustriaMap />

      {/* ─── AD BANNER ───────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 4. JOBBÖRSE TEASER ──────────────────────────── */}
      <div className="py-14" style={{ background: "linear-gradient(180deg,#fef2f2 0%,#fff 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 mb-2" style={{ background: "#c8102e15", border: "1px solid #c8102e20" }}>
                <Briefcase className="w-3.5 h-3.5" style={{ color: AT.primary }} />
                <span className="text-xs font-black uppercase tracking-widest" style={{ color: AT.primary }}>Jobbörse Österreich</span>
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Aktuelle Aufträge</h2>
              <p className="text-gray-500 text-sm mt-1">Aktuelle Aufträge für österreichische Handwerker — im 60-km-Umkreis</p>
            </div>
            <Link href="/jobborse">
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Alle Aufträge →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} href={`/jobborse/${job.id}`}>
                <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-xl transition-all cursor-pointer group hover:-translate-y-1 duration-200" style={{ borderColor: "transparent" }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = AT.border)}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full border" style={{ background: "#fef2f2", color: AT.primary, borderColor: AT.border }}>
                      {job.category}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString("de-AT")}
                    </span>
                  </div>
                  <h3 className="font-black text-gray-900 mb-2 line-clamp-2 text-base group-hover:text-[#c8102e] transition-colors">{job.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{job.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3 h-3" style={{ color: AT.primary }} />
                      {job.city}, {job.county}
                    </span>
                    <span className="flex items-center gap-1 font-bold group-hover:gap-2 transition-all" style={{ color: AT.primary }}>
                      Interessiert <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {jobs.length === 0 && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 border border-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/jobborse">
              <Button size="lg" className="font-black px-10 h-12 rounded-xl text-white" style={{ background: AT.dark }}>
                Alle Inserate ansehen
              </Button>
            </Link>
            <Link href="/jobborse">
              <Button size="lg" variant="outline" className="font-black px-10 h-12 rounded-xl" style={{ borderColor: AT.primary, color: AT.primary }}>
                + Auftrag aufgeben
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 5. AD BANNER ────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-8">
        <AdBanner variant="billboard" />
      </div>

      {/* ─── 6. HOW IT WORKS ─────────────────────────────── */}
      <HowItWorks />

      {/* ─── 7. REGISTRIERUNG CTA ────────────────────────── */}
      <div className="py-16" style={{ background: AT.gradient }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-white/20 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Kostenlose Registrierung in Österreich
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Machen Sie mit!</h2>
            <p className="text-red-100 text-sm max-w-md mx-auto">
              Wählen Sie die passende Kategorie — Registrierung in 2 Minuten, völlig kostenlos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            <Link href="/registrierung/handwerker">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#f97316]">
                <div className="text-5xl mb-4 text-center">🔨</div>
                <h3 className="text-lg font-black text-[#f97316] text-center mb-2">Ich bin Handwerker</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Elektriker, Maurer, Maler — bewerben Sie sich kostenlos auf Österreichs größtem Portal</p>
                <ul className="space-y-1.5 mb-5">
                  {["Kostenloses Basisprofil","Auftraggeber finden Sie","TikTok, Instagram-Link im Profil"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#f97316] text-white font-black text-sm text-center group-hover:bg-[#ea6c0a] transition-colors">
                  Als Handwerker registrieren →
                </div>
              </div>
            </Link>

            <Link href="/registrierung/arbeiter">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#c8102e]">
                <div className="text-5xl mb-4 text-center">🔍</div>
                <h3 className="text-lg font-black text-center mb-2" style={{ color: AT.primary }}>Ich suche Arbeit</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Sie suchen eine Anstellung in Österreich? Erscheinen Sie in der Liste — Betriebe melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Echter Name bleibt anonym","Voll-, Teilzeit oder Aushilfe","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors" style={{ background: AT.primary }}>
                  Als Arbeitssuchender registrieren →
                </div>
              </div>
            </Link>

            <Link href="/registrierung/auftraggeber">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#8b0000]">
                <div className="text-5xl mb-4 text-center">📋</div>
                <h3 className="text-lg font-black text-center mb-2" style={{ color: AT.dark }}>Ich vergebe Aufträge</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Planen Sie eine Renovierung in Österreich? Schalten Sie ein Inserat — Handwerker melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Nur Name und Telefon nötig","Handwerker senden Angebote","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors" style={{ background: AT.dark }}>
                  Als Auftraggeber registrieren →
                </div>
              </div>
            </Link>
          </div>

          <p className="text-center text-red-200 text-sm mt-8">
            Haben Sie bereits ein Konto?{" "}
            <Link href="/anmelden" className="text-[#fbbf24] font-bold hover:underline">Hier anmelden →</Link>
          </p>
        </div>
      </div>

      {/* ─── 8. TIPPS & TRICKS TEASER ────────────────────── */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className={`inline-block text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2 ${AT.pill}`}>
                Tipps &amp; Tricks
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Nützliche Ratschläge</h2>
              <p className="text-gray-500 text-sm mt-1">Praktische Tipps für österreichische Handwerker und Auftraggeber</p>
            </div>
            <Link href="/tipps-tricks">
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Alle Artikel →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIPS.map((tip) => (
              <Link key={tip.title} href="/tipps-tricks">
                <div className="rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100">
                  <div className="relative h-44 overflow-hidden">
                    <img src={tip.img} alt={tip.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className={`bg-gradient-to-r ${tip.color} text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide shadow`}>{tip.cat}</span>
                    </div>
                    <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">{tip.mins} Min.</div>
                    <div className="absolute bottom-3 left-3 text-2xl">{tip.emoji}</div>
                  </div>
                  <div className="p-5 bg-white">
                    <h3 className="font-black text-gray-900 leading-snug line-clamp-2 mb-3 group-hover:text-[#c8102e] transition-colors">{tip.title}</h3>
                    <div className="flex items-center gap-1 font-bold text-sm" style={{ color: AT.primary }}>
                      Weiterlesen <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/tipps-tricks">
              <Button size="lg" variant="outline" className="font-bold px-10" style={{ borderColor: AT.primary, color: AT.primary }}>
                Alle Tipps &amp; Tricks ansehen →
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 9. AD BANNER ────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 10. TOP HANDWERKER ──────────────────────────── */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-black uppercase tracking-widest" style={{ color: AT.primary }}>Empfohlene Handwerker</span>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Top 6 Fachmeister in Österreich</h2>
            </div>
            <Link href="/meister?land=AT">
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Alle ansehen
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMasters.slice(0, 6).map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
            {topMasters.length === 0 && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[360px] bg-gray-50 border rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>

      {/* ─── 11. WORK GALLERY ────────────────────────────── */}
      <WorkGallery />

      {/* ─── 12. PRICING TABLE ───────────────────────────── */}
      <PricingTable />

      {/* ─── 13. AD BANNER ───────────────────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        {adVisible && <AdBanner variant="leaderboard" />}
      </div>

      {/* ─── 14. VERSICHERUNG ────────────────────────────── */}
      <div
        className="relative overflow-hidden py-20"
        style={{ background: "linear-gradient(135deg,#3d0010 0%,#6b000f 40%,#8b0000 100%)" }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full opacity-[0.08]"
            style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />
          <div className="absolute bottom-0 right-20 w-96 h-96 rounded-full opacity-[0.06]"
            style={{ background: "radial-gradient(circle,#fbbf24,transparent)" }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: "radial-gradient(circle,white 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-2 border border-[#fbbf24]/30 bg-[#fbbf24]/10 rounded-full px-4 py-1.5">
              <Shield className="w-4 h-4 text-[#fbbf24]" />
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Versicherungs-Partner Österreich</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center max-w-6xl mx-auto">
            <div className="text-white">
              <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                Versicherter Handwerker =<br />
                <span className="text-[#fbbf24]">erfolgreiches Gewerbe</span>
              </h2>
              <p className="text-red-200 text-base leading-relaxed mb-10 max-w-md">
                Ohne Haftpflichtversicherung riskieren Sie bei jeder Arbeit in Österreich Ihr gesamtes Unternehmen. Mit unseren Partnern finden wir innerhalb von 24 Stunden das beste Angebot.
              </p>
              <div className="flex flex-col gap-4 mb-10">
                {[
                  { step: "01", title: "Formular ausfüllen", sub: "Nur 2 Minuten — Name und Telefonnummer genügen", color: "#f97316" },
                  { step: "02", title: "Rückruf innerhalb von 24 Stunden", sub: "Unser erfahrener österreichischer Versicherungsberater meldet sich", color: "#fbbf24" },
                  { step: "03", title: "Maßgeschneidertes Angebot", sub: "Von mehreren Versicherern verglichen, kostenlos", color: "#34d399" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                      style={{ background: `${s.color}25`, border: `1px solid ${s.color}40`, color: s.color }}>
                      {s.step}
                    </div>
                    <div>
                      <div className="font-black text-white text-sm">{s.title}</div>
                      <div className="text-red-300 text-xs mt-0.5">{s.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {INSURANCE_ITEMS.map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center gap-2 bg-white/10 rounded-xl p-2.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs text-white/80 font-semibold leading-tight">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <div className="text-center mb-6">
                <div className="text-3xl mb-2">🛡️</div>
                <h3 className="text-xl font-black text-[#0f1f4a] mb-1">Versicherungsangebot anfordern</h3>
                <p className="text-gray-500 text-sm">Kostenlose Beratung für österreichische Handwerker — innerhalb von 24 Stunden</p>
              </div>
              <Form {...insuranceForm}>
                <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                  <FormField control={insuranceForm.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Hans Müller" className="h-11 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">Telefon *</FormLabel>
                      <FormControl>
                        <Input placeholder="+43 664 123 4567" type="tel" className="h-11 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">E-Mail (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="hans@beispiel.at" type="email" className="h-11 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button
                    type="submit"
                    disabled={insuranceMutation.isPending}
                    className="w-full h-12 rounded-xl font-black text-white text-base"
                    style={{ background: AT.gradient }}
                  >
                    {insuranceMutation.isPending ? "Wird gesendet..." : "🛡️ Kostenloses Angebot anfordern →"}
                  </Button>
                </form>
              </Form>
              <p className="text-center text-gray-400 text-xs mt-4">
                Keine Verpflichtung · Datenschutz gemäß DSGVO · Österreichische Partner
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 15. CROSS-LINK TO GERMANY ───────────────────── */}
      <div className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm mb-4">Suchen Sie auch in Deutschland?</p>
          <Link href="/de">
            <button className="inline-flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#333] text-white font-black px-8 py-3.5 rounded-xl transition-colors shadow-md text-base">
              <span className="text-2xl">🇩🇪</span> Handwerker in Deutschland finden →
            </button>
          </Link>
        </div>
      </div>

    </div>
  );
}
