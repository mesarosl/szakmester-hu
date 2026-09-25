import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useListTopMasters, useGetSzakmesterStats, useListJobs, useCreateInsuranceLead } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { GermanyMap } from "@/components/home/GermanyMap";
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
  Car, Home as HomeIcon, HeartHandshake,
  ChevronRight, Briefcase, Search
} from "lucide-react";

const insuranceSchema = z.object({
  name: z.string().min(2, "Pflichtfeld"),
  phone: z.string().min(6, "Pflichtfeld"),
  email: z.string().email("Ungültige E-Mail").optional().or(z.literal("")),
});

const INSURANCE_ITEMS = [
  { icon: HomeIcon,       label: "Haus/Wohnung",       color: "text-blue-600 bg-blue-50" },
  { icon: Shield,         label: "Vermögenswerte",      color: "text-purple-600 bg-purple-50" },
  { icon: Car,            label: "KFZ",                 color: "text-orange-600 bg-orange-50" },
  { icon: TrendingUp,     label: "Drohne",              color: "text-sky-600 bg-sky-50" },
  { icon: HeartHandshake, label: "Lebensversicherung",  color: "text-rose-600 bg-rose-50" },
  { icon: Star,           label: "Krankenversicherung", color: "text-green-600 bg-green-50" },
];

const TIPS = [
  {
    emoji: "⚡",
    title: "Wie wählt man einen zuverlässigen Elektriker in Deutschland?",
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
    emoji: "🔧",
    title: "Sanitär-Notfall: Was tun bis der Klempner kommt?",
    cat: "Sanitär",
    mins: 4,
    img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80",
    color: "from-blue-600 to-cyan-500",
  },
];

/* ── DE brand colours ── */
const DE = {
  primary:  "#2563eb",
  dark:     "#1e3a8a",
  gold:     "#FFCE00",
  light:    "#eff6ff",
  border:   "#bfdbfe",
  pill:     "bg-[#2563eb]/10 text-[#2563eb]",
  heroGrad: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)",
  barGrad:  "linear-gradient(to right,#1a1a2e,#1e3a8a)",
};

export function Germany() {
  useSeo({
    title: "Handwerker in Deutschland finden — FACHMEISTER.EU/DE",
    description: "Alle 16 Bundesländer Deutschlands auf einen Blick. Finden Sie den besten Elektriker, Installateur, Maler oder Maurer in Ihrer Nähe — Berlin, München, Hamburg, Köln und überall in Deutschland.",
    keywords: "handwerker deutschland, elektriker münchen, installateur berlin, maler hamburg, handwerker köln, fachmeister deutschland",
    canonical: "/de",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Fachmeister.eu – Handwerker in Deutschland finden",
      "description": "Deutschlands #1 Handwerker-Portal. Finden Sie den besten Elektriker, Installateur, Maler oder Maurer in Ihrer Nähe.",
      "url": "https://www.fachmeister.eu/de",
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
      <div className="relative py-20 overflow-hidden" style={{ background: DE.heroGrad }}>
        {/* DE flag stripe decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.08]">
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-black" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#FFCE00]" />
        </div>
        <div className="container mx-auto px-4 relative">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-3 mb-6">
              <span className="text-5xl">🇩🇪</span>
              <div className="text-left">
                <div className="text-xs font-black uppercase tracking-widest text-blue-300">Handwerker-Portal</div>
                <div className="text-2xl font-black">Deutschland</div>
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-sm">
              Handwerker in Deutschland finden
            </h1>
            <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-8">
              Deutschlands größtes Handwerker-Portal auf Fachmeister.eu — Berlin bis München.<br />
              Elektriker, Installateur, Maler, Maurer und 70+ weitere Berufe.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/meister?land=DE">
                <button className="bg-[#FFCE00] text-[#1a1a2e] font-black px-8 py-3.5 rounded-xl hover:bg-yellow-300 transition-colors shadow-lg text-base flex items-center gap-2">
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
      <div className="py-3 text-center" style={{ background: "#1a1a2e" }}>
        <span className="text-xs font-black uppercase tracking-[0.25em] text-[#FFCE00]">
          🇩🇪 &nbsp;Handwerker-Suche Deutschland&nbsp; 🇩🇪
        </span>
      </div>

      {/* ─── 2. STATISTICS ───────────────────────────────── */}
      <div className="py-10 text-white" style={{ background: DE.barGrad }}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { value: "16",                                          label: "Bundesländer" },
              { value: stats?.totalMasters ?? "2.400+",              label: "Handwerker" },
              { value: stats?.totalJobs ?? "5.000+",                 label: "Aufträge" },
              { value: stats?.totalCategories ?? "74+",              label: "Berufskategorien" },
              { value: "100%",                                        label: "Kostenlos suchen" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="text-4xl md:text-5xl font-black mb-1 text-[#FFCE00]">
                  {typeof value === "number" ? value.toLocaleString("de-DE") : value}
                </span>
                <span className="text-xs text-blue-300 font-semibold uppercase tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3. INTERACTIVE SVG MAP ──────────────────────── */}
      <GermanyMap />

      {/* ─── AD BANNER ───────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 4. JOBBÖRSE TEASER ──────────────────────────── */}
      <div className="py-14" style={{ background: "linear-gradient(180deg,#eff6ff 0%,#fff 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 mb-2 ${DE.pill} border border-[#2563eb]/20`}>
                <Briefcase className="w-3.5 h-3.5 text-[#2563eb]" />
                <span className="text-xs font-black uppercase tracking-widest text-[#2563eb]">Jobbörse Deutschland</span>
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Aktuelle Aufträge</h2>
              <p className="text-gray-500 text-sm mt-1">Aktuelle Aufträge für deutsche Handwerker — im 60-km-Umkreis</p>
            </div>
            <Link href="/jobborse">
              <Button variant="outline" className="hidden sm:flex font-bold border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white">
                Alle Aufträge →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} href={`/jobborse/${job.id}`}>
                <div className="bg-white border-2 border-transparent rounded-2xl p-5 hover:shadow-xl hover:border-[#bfdbfe] hover:-translate-y-1 transition-all cursor-pointer group duration-200">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]">
                      {job.category}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString("de-DE")}
                    </span>
                  </div>
                  <h3 className="font-black text-gray-900 mb-2 line-clamp-2 text-base group-hover:text-[#2563eb] transition-colors">{job.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{job.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3 h-3 text-[#2563eb]" />
                      {job.city}, {job.county}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#2563eb] group-hover:gap-2 transition-all">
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
              <Button size="lg" className="font-black px-10 h-12 rounded-xl text-white bg-[#1e3a8a] hover:bg-[#1e40af]">
                Alle Inserate ansehen
              </Button>
            </Link>
            <Link href="/jobborse">
              <Button size="lg" variant="outline" className="font-black px-10 h-12 rounded-xl border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white">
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
      <div className="py-16" style={{ background: DE.heroGrad }}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-[#FFCE00]/20 text-[#FFCE00] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Kostenlose Registrierung in Deutschland
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Machen Sie mit!</h2>
            <p className="text-blue-200 text-sm max-w-md mx-auto">
              Wählen Sie die passende Kategorie — Registrierung in 2 Minuten, völlig kostenlos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            <Link href="/registrierung/handwerker">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#f97316]">
                <div className="text-5xl mb-4 text-center">🔨</div>
                <h3 className="text-lg font-black text-[#f97316] text-center mb-2">Ich bin Handwerker</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Elektriker, Maurer, Maler — Deutschlands größtes Handwerker-Portal wartet auf Sie</p>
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
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#2563eb]">
                <div className="text-5xl mb-4 text-center">🔍</div>
                <h3 className="text-lg font-black text-center mb-2 text-[#2563eb]">Ich suche Arbeit</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Sie suchen eine Anstellung in Deutschland? Erscheinen Sie in der Liste — Betriebe melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Echter Name bleibt anonym","Voll-, Teilzeit oder Aushilfe","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors bg-[#2563eb] hover:bg-[#1d4ed8]">
                  Als Arbeitssuchender registrieren →
                </div>
              </div>
            </Link>

            <Link href="/registrierung/auftraggeber">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#1e3a8a]">
                <div className="text-5xl mb-4 text-center">📋</div>
                <h3 className="text-lg font-black text-center mb-2 text-[#1e3a8a]">Ich vergebe Aufträge</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Planen Sie eine Renovierung in Deutschland? Schalten Sie ein Inserat — Handwerker melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Nur Name und Telefon nötig","Handwerker senden Angebote","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors bg-[#1e3a8a] hover:bg-[#1e40af]">
                  Als Auftraggeber registrieren →
                </div>
              </div>
            </Link>
          </div>

          <p className="text-center text-blue-300 text-sm mt-8">
            Haben Sie bereits ein Konto?{" "}
            <Link href="/anmelden" className="text-[#FFCE00] font-bold hover:underline">Hier anmelden →</Link>
          </p>
        </div>
      </div>

      {/* ─── 8. TIPPS & TRICKS TEASER ────────────────────── */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className={`inline-block text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2 ${DE.pill}`}>
                Tipps &amp; Tricks
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Nützliche Ratschläge</h2>
              <p className="text-gray-500 text-sm mt-1">Praktische Tipps für deutsche Handwerker und Auftraggeber</p>
            </div>
            <Link href="/tipps-tricks">
              <Button variant="outline" className="hidden sm:flex font-bold border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white">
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
                    <h3 className="font-black text-gray-900 leading-snug line-clamp-2 mb-3 group-hover:text-[#2563eb] transition-colors">{tip.title}</h3>
                    <div className="flex items-center gap-1 font-bold text-sm text-[#2563eb]">
                      Weiterlesen <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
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
              <span className="text-xs font-black uppercase tracking-widest text-[#2563eb]">Empfohlene Handwerker</span>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Top 6 Fachmeister in Deutschland</h2>
            </div>
            <Link href="/meister?land=DE">
              <Button variant="outline" className="hidden sm:flex font-bold border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white">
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
      <div className="relative overflow-hidden py-20" style={{ background: "linear-gradient(135deg,#0d1117 0%,#1a1a2e 40%,#16213e 100%)" }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full opacity-[0.08]"
            style={{ background: "radial-gradient(circle,#FFCE00,transparent)" }} />
          <div className="absolute bottom-0 right-20 w-96 h-96 rounded-full opacity-[0.06]"
            style={{ background: "radial-gradient(circle,#2563eb,transparent)" }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: "radial-gradient(circle,white 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-2 border border-[#FFCE00]/30 bg-[#FFCE00]/10 rounded-full px-4 py-1.5">
              <Shield className="w-4 h-4 text-[#FFCE00]" />
              <span className="text-[#FFCE00] text-xs font-black uppercase tracking-widest">Versicherungs-Partner Deutschland</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center max-w-6xl mx-auto">
            <div className="text-white">
              <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                Versicherter Handwerker =<br />
                <span className="text-[#FFCE00]">erfolgreiches Gewerbe</span>
              </h2>
              <p className="text-blue-300 text-base leading-relaxed mb-10 max-w-md">
                Ohne Haftpflichtversicherung riskieren Sie bei jeder Arbeit in Deutschland Ihr gesamtes Unternehmen. Mit unseren Partnern finden wir innerhalb von 24 Stunden das beste Angebot.
              </p>
              <div className="flex flex-col gap-4 mb-10">
                {[
                  { step: "01", title: "Formular ausfüllen", sub: "Nur 2 Minuten — Name und Telefonnummer genügen", color: "#f97316" },
                  { step: "02", title: "Rückruf innerhalb von 24 Stunden", sub: "Unser erfahrener deutscher Versicherungsberater meldet sich", color: "#FFCE00" },
                  { step: "03", title: "Maßgeschneidertes Angebot", sub: "Von mehreren Versicherern verglichen, kostenlos", color: "#34d399" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                      style={{ background: `${s.color}25`, border: `1px solid ${s.color}40`, color: s.color }}>
                      {s.step}
                    </div>
                    <div>
                      <div className="font-black text-white text-sm">{s.title}</div>
                      <div className="text-blue-300 text-xs mt-0.5">{s.sub}</div>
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
                <p className="text-gray-500 text-sm">Kostenlose Beratung für deutsche Handwerker — innerhalb von 24 Stunden</p>
              </div>
              <Form {...insuranceForm}>
                <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                  <FormField control={insuranceForm.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">Name *</FormLabel>
                      <FormControl><Input placeholder="Max Müller" className="h-11 rounded-xl" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">Telefon *</FormLabel>
                      <FormControl><Input placeholder="+49 170 123 4567" type="tel" className="h-11 rounded-xl" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={insuranceForm.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700">E-Mail (optional)</FormLabel>
                      <FormControl><Input placeholder="max@beispiel.de" type="email" className="h-11 rounded-xl" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" disabled={insuranceMutation.isPending}
                    className="w-full h-12 rounded-xl font-black text-[#1a1a2e] text-base"
                    style={{ background: DE.gold }}>
                    {insuranceMutation.isPending ? "Wird gesendet..." : "🛡️ Kostenloses Angebot anfordern →"}
                  </Button>
                </form>
              </Form>
              <p className="text-center text-gray-400 text-xs mt-4">
                Keine Verpflichtung · Datenschutz gemäß DSGVO · Deutsche Partner
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 15. CROSS-LINK TO AUSTRIA ───────────────────── */}
      <div className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm mb-4">Suchen Sie auch in Österreich?</p>
          <Link href="/at">
            <button className="inline-flex items-center gap-3 font-black px-8 py-3.5 rounded-xl transition-colors shadow-md text-base text-white"
              style={{ background: "linear-gradient(135deg,#8b0000,#c8102e)" }}>
              <span className="text-2xl">🇦🇹</span> Handwerker in Österreich finden →
            </button>
          </Link>
        </div>
      </div>

    </div>
  );
}
