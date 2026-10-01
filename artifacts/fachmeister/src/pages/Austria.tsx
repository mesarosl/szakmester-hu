import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useCreateInsuranceLead } from "@workspace/api-client-react";
import { AustriaMap } from "@/components/home/AustriaMap";
import { CountryScopedLinks } from "@/components/home/CountryScopedLinks";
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
import { countryPath } from "@/lib/country-routes";
import {
  Shield, Star, TrendingUp,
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
    title: "Gewerke und Informationen für Österreich — FACHMEISTER.EU/AT",
    description: "Der Fachmeister-Länderkatalog für Österreich: 142 Gewerke und 103 Unterkategorien. Öffentliche Profile, Inserate und Registrierungen sind derzeit pausiert.",
    keywords: "handwerker österreich, elektriker wien, installateur graz, maler linz, handwerker salzburg, fachmeister österreich",
    canonical: "/at",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Fachmeister.eu – Gewerke in Österreich",
      "description": "Öffentlicher Länderkatalog für Österreich mit 142 Gewerken und 103 Unterkategorien. Profile, Inserate und Registrierungen sind derzeit pausiert.",
      "url": "https://www.fachmeister.eu/at",
    }
  });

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
        toast.success("Ihre Anfrage wurde übermittelt.");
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
              Gewerke und Informationen für Österreich
            </h1>
            <p className="text-red-100 text-lg max-w-2xl mx-auto mb-8">
              142 Gewerke und 103 Unterkategorien im Länderkatalog.<br />
              Öffentliche Profile, Inserate und Registrierungen sind derzeit pausiert.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href={countryPath("at", "/categories")}>
                <button className="bg-white text-[#c8102e] font-black px-8 py-3.5 rounded-xl hover:bg-red-50 transition-colors shadow-lg text-base flex items-center gap-2">
                  <Search className="w-4 h-4" /> Gewerke entdecken
                </button>
              </Link>
              <Link href={countryPath("at", "/info")}>
                <button className="bg-white/10 border-2 border-white/40 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-white/20 transition-colors text-base">
                  Status &amp; Informationen
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <CountryScopedLinks country="at" />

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
              { value: "142",                                        label: "Gewerke" },
              { value: "103",                                        label: "Unterkategorien" },
              { value: "Pausiert",                                   label: "Profile & Inserate" },
              { value: "Pausiert",                                   label: "Registrierung" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="text-4xl md:text-5xl font-black mb-1">
                  {value}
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
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Aufträge in Österreich</h2>
              <p className="text-gray-500 text-sm mt-1">Öffentliche Auftragsinserate sind derzeit nicht freigeschaltet.</p>
            </div>
            <Link href={countryPath("at", "/jobs")}>
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Status ansehen →
              </Button>
            </Link>
          </div>

          <div className="rounded-2xl border border-[#fecaca] bg-white p-7 text-center shadow-sm" role="status">
            <p className="font-black text-[#7f0018]">Inserate derzeit pausiert</p>
            <p className="mt-2 text-sm leading-6 text-gray-600">Es werden keine Aufträge angenommen oder als aktuell dargestellt. Informationen zum Veröffentlichungsstatus finden Sie auf der Länderseite.</p>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href={countryPath("at", "/jobs")}>
              <Button size="lg" className="font-black px-10 h-12 rounded-xl text-white" style={{ background: AT.dark }}>
                Auftragsstatus ansehen
              </Button>
            </Link>
            <Link href={countryPath("at", "/info")}>
              <Button size="lg" variant="outline" className="font-black px-10 h-12 rounded-xl" style={{ borderColor: AT.primary, color: AT.primary }}>
                Einreichungen derzeit pausiert · Infos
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
              Österreich · Vorbereitungsphase
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Registrierung derzeit pausiert</h2>
            <p className="text-red-100 text-sm max-w-md mx-auto">
              Die drei Wege zur Teilnahme bleiben sichtbar. Profile, Gesuche und neue Aufträge können derzeit noch nicht eingereicht werden.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            <Link href={countryPath("at", "/info")}>
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#f97316]">
                <div className="text-5xl mb-4 text-center">🔨</div>
                <h3 className="text-lg font-black text-[#f97316] text-center mb-2">Ich bin Handwerker</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Öffentliche Fachprofile werden erst nach redaktioneller Freigabe angezeigt.</p>
                <ul className="space-y-1.5 mb-5">
                  {["Profilfreigabe derzeit pausiert","Keine Einreichung möglich","Status auf der Infoseite"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#f97316] text-white font-black text-sm text-center group-hover:bg-[#ea6c0a] transition-colors">
                  Registrierungsstatus ansehen →
                </div>
              </div>
            </Link>

            <Link href={countryPath("at", "/info")}>
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#c8102e]">
                <div className="text-5xl mb-4 text-center">🔍</div>
                <h3 className="text-lg font-black text-center mb-2" style={{ color: AT.primary }}>Ich suche Arbeit</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Öffentliche Gesuche werden derzeit nicht veröffentlicht.</p>
                <ul className="space-y-1.5 mb-5">
                  {["Gesuchseinreichung pausiert","Keine öffentliche Profilliste","Status auf der Infoseite"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors" style={{ background: AT.primary }}>
                  Registrierungsstatus ansehen →
                </div>
              </div>
            </Link>

            <Link href={countryPath("at", "/info")}>
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#8b0000]">
                <div className="text-5xl mb-4 text-center">📋</div>
                <h3 className="text-lg font-black text-center mb-2" style={{ color: AT.dark }}>Ich vergebe Aufträge</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Neue Auftragsinserate können derzeit nicht eingereicht werden.</p>
                <ul className="space-y-1.5 mb-5">
                  {["Einreichungen derzeit pausiert","Keine Angebotsvermittlung","Status auf der Infoseite"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl text-white font-black text-sm text-center transition-colors" style={{ background: AT.dark }}>
                  Einreichungsstatus ansehen →
                </div>
              </div>
            </Link>
          </div>

          <p className="text-center text-red-200 text-sm mt-8">
            Registrierungen sind derzeit pausiert.{" "}
            <Link href={countryPath("at", "/info")} className="text-[#fbbf24] font-bold hover:underline">Informationen zum Status →</Link>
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
            <Link href={countryPath("at", "/tips")}>
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Alle Artikel →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIPS.map((tip) => (
              <Link key={tip.title} href={countryPath("at", "/tips")}>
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
            <Link href={countryPath("at", "/tips")}>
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
              <span className="text-xs font-black uppercase tracking-widest" style={{ color: AT.primary }}>Öffentliche Übersicht</span>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Fachprofile in Österreich</h2>
            </div>
            <Link href={countryPath("at", "/worker-search")}>
              <Button variant="outline" className="hidden sm:flex font-bold" style={{ borderColor: AT.primary, color: AT.primary }}>
                Status ansehen
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-red-100 bg-[#fef2f2] p-8 text-center" role="status">
              <p className="font-black text-[#7f0018]">Noch keine Fachprofile veröffentlicht</p>
              <p className="mt-2 text-sm text-gray-600">Öffentliche Profile werden erst nach Prüfung und Freigabe angezeigt.</p>
              <Link href={countryPath("at", "/worker-search")} className="mt-4 inline-flex font-bold text-[#8b0000] underline underline-offset-4">Status und Informationen ansehen</Link>
            </div>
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
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Versicherungsthemen · Österreich</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center max-w-6xl mx-auto">
            <div className="text-white">
              <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                Versicherungsfragen<br />
                <span className="text-[#fbbf24]">für Handwerksbetriebe</span>
              </h2>
              <p className="text-red-200 text-base leading-relaxed mb-10 max-w-md">
                Prüfen Sie, welche Absicherung zu Ihrer Tätigkeit passt. Die folgenden Themen dienen der Orientierung und ersetzen keine individuelle Beratung.
              </p>
              <div className="flex flex-col gap-4 mb-10">
                {[
                  { step: "01", title: "Kontaktwunsch übermitteln", sub: "Name und Telefonnummer sind Pflichtangaben.", color: "#f97316" },
                  { step: "02", title: "Anfrage wird geprüft", sub: "Eine Kontaktaufnahme erfolgt nur, sofern verfügbar.", color: "#fbbf24" },
                  { step: "03", title: "Individuelle Rückmeldung", sub: "Leistungen und Konditionen sind nicht Bestandteil dieser Seite.", color: "#34d399" },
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
                <h3 className="text-xl font-black text-[#0f1f4a] mb-1">Kontaktwunsch übermitteln</h3>
                <p className="text-gray-500 text-sm">Eine Kontaktaufnahme kann nicht zugesichert werden.</p>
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
                    {insuranceMutation.isPending ? "Wird übermittelt..." : "Anfrage übermitteln →"}
                  </Button>
                </form>
              </Form>
              <p className="text-center text-gray-400 text-xs mt-4">
                Anfrageübermittlung · Rückmeldung nach Verfügbarkeit
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 15. CROSS-LINK TO GERMANY ───────────────────── */}
      <div className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm mb-4">Auch Informationen zum deutschen Katalog anzeigen?</p>
          <Link href="/de">
            <button className="inline-flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#333] text-white font-black px-8 py-3.5 rounded-xl transition-colors shadow-md text-base">
              <span className="text-2xl">🇩🇪</span> Deutschland: Gewerke &amp; Status →
            </button>
          </Link>
        </div>
      </div>

    </div>
  );
}
