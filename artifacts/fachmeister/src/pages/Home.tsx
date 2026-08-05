import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useGetSzakmesterStats, useCreateInsuranceLead } from "@workspace/api-client-react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { FloatingAd } from "@/components/home/FloatingAd";
import { AdBanner, AdvertiserGrid } from "@/components/home/AdBanner";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PricingTable } from "@/components/home/PricingTable";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Shield, CheckCircle, Star, TrendingUp,
  Car, Home as HomeIcon, HeartHandshake,
  Lightbulb, Hammer, Wrench, ChevronRight, Search, Zap, Users, MapPin
} from "lucide-react";

/* ── Insurance form schema ── */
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

/* ── Platform USPs ── */
const USPS = [
  { icon: <Search className="w-7 h-7" />, color: "bg-blue-50 text-blue-600", title: "Kostenlos suchen", desc: "Die Suche ist für Auftraggeber völlig kostenlos — kein Abo, keine versteckten Gebühren." },
  { icon: <Hammer className="w-7 h-7" />, color: "bg-orange-50 text-orange-600", title: "74+ Berufskategorien", desc: "Von Elektrik bis Gartenbau — jede Handwerksbranche ist abgedeckt." },
  { icon: <MapPin className="w-7 h-7" />, color: "bg-red-50 text-red-600",    title: "🇦🇹 Österreich & 🇩🇪 Deutschland", desc: "Das einzige Portal das Handwerker in beiden Ländern in einer Plattform vereint." },
  { icon: <Zap className="w-7 h-7" />,    color: "bg-green-50 text-green-600", title: "Direkter Kontakt", desc: "Kein Zwischenhändler — Sie kontaktieren den Handwerker direkt per Telefon oder Nachricht." },
];

export function Home() {
  useSeo({
    title: "FACHMEISTER.EU – Handwerker in Österreich und Deutschland finden",
    description: "Fachmeister.eu – Das führende Handwerker-Portal für Österreich und Deutschland. Elektriker, Installateur, Maler, Maurer und 70+ weitere Berufe. Kostenlos, schnell, geprüft.",
    keywords: "handwerker österreich, handwerker deutschland, elektriker, installateur, maler, maurer, sanitär, dachdecker, fachmeister, handwerker finden",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Fachmeister.eu – Handwerker in Österreich und Deutschland finden",
      "description": "Das führende Handwerker-Portal für Österreich und Deutschland.",
      "url": "https://www.fachmeister.eu/",
    }
  });

  const { data: stats } = useGetSzakmesterStats();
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

      {/* ─── 1. HERO SLIDER ────────────────────────────── */}
      <HeroSlider />

      {/* ─── 2. COUNTRY SELECTOR ───────────────────────── */}
      <section className="py-14 bg-gradient-to-b from-[#f0f4ff] to-white">
        <div className="container mx-auto px-4">

          <div className="text-center mb-8">
            <div className="inline-block bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              Wählen Sie Ihr Land
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
              Wo suchen Sie einen Handwerker?
            </h2>
            <p className="text-gray-500 mt-2 text-sm max-w-lg mx-auto">
              Fachmeister.eu ist das einzige Portal das Handwerker in Österreich und Deutschland vereint — wählen Sie Ihr Land für die vollständige Karte und Suche.
            </p>
          </div>

          {/* Two big country cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">

            {/* Austria */}
            <Link href="/at">
              <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-[#c8102e] hover:-translate-y-1">
                <div className="relative" style={{ background: "linear-gradient(135deg,#8b0000 0%,#c8102e 60%,#e63950 100%)" }}>
                  {/* Flag stripe decoration */}
                  <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
                    <div className="absolute top-0 left-0 right-0 h-1/3 bg-white" />
                    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-white" />
                  </div>
                  <div className="relative p-8 text-white">
                    <div className="flex items-center gap-4 mb-5">
                      <span className="text-6xl">🇦🇹</span>
                      <div>
                        <div className="text-xs font-black uppercase tracking-widest text-red-200 mb-0.5">Handwerker finden</div>
                        <div className="text-3xl font-black">Österreich</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-5">
                      {["Wien","Graz","Linz","Salzburg","Innsbruck","Klagenfurt"].map(c => (
                        <span key={c} className="text-xs bg-white/20 rounded-xl px-2 py-1.5 text-center font-semibold">{c}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-red-200">9 Bundesländer &bull; 740+ Handwerker</div>
                      <div className="bg-white text-[#c8102e] font-black text-sm px-5 py-2.5 rounded-xl group-hover:bg-red-50 transition-colors shadow-md flex items-center gap-1.5">
                        Öffnen <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {/* Germany */}
            <Link href="/de">
              <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-[#2563eb] hover:-translate-y-1">
                <div className="relative" style={{ background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)" }}>
                  {/* DE flag stripe decoration */}
                  <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
                    <div className="absolute top-0 left-0 right-0 h-1/3 bg-black" />
                    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[#FFCE00]" />
                  </div>
                  <div className="relative p-8 text-white">
                    <div className="flex items-center gap-4 mb-5">
                      <span className="text-6xl">🇩🇪</span>
                      <div>
                        <div className="text-xs font-black uppercase tracking-widest text-blue-300 mb-0.5">Handwerker finden</div>
                        <div className="text-3xl font-black">Deutschland</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-5">
                      {["Berlin","München","Hamburg","Köln","Frankfurt","Stuttgart"].map(c => (
                        <span key={c} className="text-xs bg-white/20 rounded-xl px-2 py-1.5 text-center font-semibold">{c}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-blue-300">16 Bundesländer &bull; 2.400+ Handwerker</div>
                      <div className="bg-[#FFCE00] text-[#1a1a2e] font-black text-sm px-5 py-2.5 rounded-xl group-hover:bg-yellow-300 transition-colors shadow-md flex items-center gap-1.5">
                        Öffnen <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Or search directly */}
          <div className="text-center mt-6">
            <Link href="/meister">
              <span className="text-sm text-gray-400 hover:text-[#1e3a8a] transition-colors cursor-pointer">
                Oder direkt alle Handwerker durchsuchen →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 3. PLATFORM USPs ──────────────────────────── */}
      <section className="py-14 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              Warum Fachmeister?
            </div>
            <h2 className="text-3xl font-black text-[#0f1f4a]">Das Portal für ganz Mitteleuropa</h2>
            <p className="text-gray-500 mt-2 text-sm max-w-lg mx-auto">
              Ein Auftritt — gefunden in Österreich und Deutschland
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {USPS.map((u) => (
              <div key={u.title} className="bg-gray-50 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${u.color}`}>
                  {u.icon}
                </div>
                <div className="font-black text-[#0f1f4a] mb-2 text-sm">{u.title}</div>
                <div className="text-gray-500 text-xs leading-relaxed">{u.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. STATISTICS ─────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#0f1f4a] via-[#1e3a8a] to-[#0f1f4a] text-white py-12 border-y-4 border-[#f97316]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-[#fbbf24]">🇦🇹 Österreich + 🇩🇪 Deutschland — zusammen</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { value: stats?.totalMasters, label: "Registrierte Handwerker" },
              { value: stats?.totalJobs,    label: "Vergeben Aufträge" },
              { value: stats?.totalViews,   label: "Profilaufrufe" },
              { value: stats?.totalCategories, label: "Berufskategorien" },
              { value: stats?.totalCities,  label: "Abgedeckte Orte" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="text-4xl md:text-5xl font-black mb-1">
                  {value?.toLocaleString("de-AT") ?? "..."}
                </span>
                <span className="text-xs text-blue-200 font-semibold uppercase tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 5. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-10">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 6. HOW IT WORKS ───────────────────────────── */}
      <HowItWorks />

      {/* ─── 7. REGISTRIERUNG CTA ──────────────────────── */}
      <div className="py-16 bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-[#f97316]/20 text-[#fbbf24] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Kostenlose Registrierung — AT &amp; DE
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Machen Sie mit!</h2>
            <p className="text-blue-200 text-sm max-w-md mx-auto">
              Wählen Sie die passende Kategorie — Registrierung in 2 Minuten, völlig kostenlos. Gültig für Österreich und Deutschland.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            <Link href="/registrierung/handwerker">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#f97316]">
                <div className="text-5xl mb-4 text-center">🔨</div>
                <h3 className="text-lg font-black text-[#f97316] text-center mb-2">Ich bin Handwerker</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Elektriker, Maurer, Maler — in Österreich und Deutschland gleichzeitig sichtbar</p>
                <ul className="space-y-1.5 mb-5">
                  {["Kostenloses Basisprofil","Auftraggeber finden Sie","In AT und DE gleichzeitig"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#f97316] text-white font-black text-sm text-center group-hover:bg-[#ea6c0a] transition-colors">
                  Als Handwerker registrieren →
                </div>
              </div>
            </Link>

            <Link href="/registrierung/arbeiter">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#1e3a8a]">
                <div className="text-5xl mb-4 text-center">🔍</div>
                <h3 className="text-lg font-black text-[#1e3a8a] text-center mb-2">Ich suche Arbeit</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Sie suchen eine Anstellung? Erscheinen Sie in der Liste — Betriebe aus AT und DE melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Echter Name bleibt anonym","Voll-, Teilzeit oder Aushilfe","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#1e3a8a] text-white font-black text-sm text-center group-hover:bg-[#1e40af] transition-colors">
                  Als Arbeitssuchender registrieren →
                </div>
              </div>
            </Link>

            <Link href="/registrierung/auftraggeber">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#0f1f4a]">
                <div className="text-5xl mb-4 text-center">📋</div>
                <h3 className="text-lg font-black text-[#0f1f4a] text-center mb-2">Ich vergebe Aufträge</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Planen Sie eine Renovierung? Schalten Sie ein Inserat — Handwerker aus AT und DE melden sich</p>
                <ul className="space-y-1.5 mb-5">
                  {["Nur Name und Telefon nötig","Handwerker senden Angebote","Völlig kostenlos"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> {t}</li>
                  ))}
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#0f1f4a] text-white font-black text-sm text-center group-hover:bg-[#1e3a8a] transition-colors">
                  Als Auftraggeber registrieren →
                </div>
              </div>
            </Link>
          </div>

          <p className="text-center text-blue-300 text-sm mt-8">
            Haben Sie bereits ein Konto?{" "}
            <Link href="/anmelden" className="text-[#fbbf24] font-bold hover:underline">Hier anmelden →</Link>
          </p>
        </div>
      </div>

      {/* ─── 8. PRICING TABLE ──────────────────────────── */}
      <PricingTable />

      {/* ─── 9. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-10">
        {adVisible && <AdBanner variant="leaderboard" />}
      </div>

      {/* ─── 10. VERSICHERUNG ──────────────────────────── */}
      <div
        className="relative overflow-hidden py-20"
        style={{ background: "linear-gradient(135deg,#0a1628 0%,#0f1f4a 50%,#112240 100%)" }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full opacity-[0.06]"
            style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />
          <div className="absolute bottom-0 right-20 w-96 h-96 rounded-full opacity-[0.05]"
            style={{ background: "radial-gradient(circle,#fbbf24,transparent)" }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: "radial-gradient(circle,white 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-2 border border-[#fbbf24]/30 bg-[#fbbf24]/10 rounded-full px-4 py-1.5">
              <Shield className="w-4 h-4 text-[#fbbf24]" />
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Versicherungs-Partner AT &amp; DE</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center max-w-6xl mx-auto">
            <div className="text-white">
              <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                Versicherter Handwerker =<br />
                <span className="text-[#fbbf24]">erfolgreiches Gewerbe</span>
              </h2>
              <p className="text-blue-200 text-base leading-relaxed mb-10 max-w-md">
                Ohne Haftpflichtversicherung riskieren Sie bei jeder Arbeit Ihr gesamtes Unternehmen. Mit unseren Partnern finden wir innerhalb von 24 Stunden das beste Angebot — für Österreich und Deutschland.
              </p>
              <div className="flex flex-col gap-4 mb-10">
                {[
                  { step: "01", title: "Formular ausfüllen", sub: "Nur 2 Minuten — Name und Telefonnummer genügen", color: "#f97316" },
                  { step: "02", title: "Rückruf innerhalb von 24 Stunden", sub: "Unser erfahrener Versicherungsberater meldet sich", color: "#fbbf24" },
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

            {/* Form card */}
            <div>
              <div className="rounded-3xl p-8 shadow-2xl border"
                style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", borderColor: "rgba(255,255,255,0.12)" }}>
                {insuranceMutation.isSuccess ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-400/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2">Ihre Anfrage ist eingegangen!</h3>
                    <p className="text-blue-200 text-sm">Unser Mitarbeiter ruft Sie innerhalb von 24 Stunden zurück.</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h3 className="text-2xl font-black text-white mb-1">Kostenloses Angebot anfragen</h3>
                      <p className="text-blue-300 text-sm">Wir rufen zurück — Sie verpflichten sich zu nichts.</p>
                    </div>
                    <Form {...insuranceForm}>
                      <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                        <FormField control={insuranceForm.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">Vollständiger Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Max Mustermann"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] rounded-xl" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={insuranceForm.control} name="phone" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">Telefonnummer</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="+43 650 963 6300"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] rounded-xl" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={insuranceForm.control} name="email" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">E-Mail <span className="text-white/30 font-normal normal-case">(optional)</span></FormLabel>
                            <FormControl>
                              <Input {...field} type="email" placeholder="max@beispiel.at"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] rounded-xl" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="submit" disabled={insuranceMutation.isPending}
                          className="w-full font-black text-white text-base rounded-xl mt-2 shadow-lg shadow-orange-900/30"
                          style={{ background: "linear-gradient(135deg,#f97316,#ea6c0a)", height: "52px" }}>
                          {insuranceMutation.isPending ? "Wird gesendet..." : "🛡️  Kostenloses Angebot anfragen"}
                        </Button>
                        <p className="text-center text-blue-400 text-xs">
                          Ihre Daten werden vertraulich behandelt — DSGVO-konform.
                        </p>
                      </form>
                    </Form>
                  </>
                )}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { val: "15+", label: "Versicherungsgesellschaften" },
                  { val: "24h", label: "Rückruf" },
                  { val: "100%", label: "Kostenlos" },
                ].map((t) => (
                  <div key={t.label} className="bg-white/5 border border-white/10 rounded-xl py-3">
                    <div className="text-xl font-black text-[#fbbf24]">{t.val}</div>
                    <div className="text-blue-300 text-[11px] mt-0.5">{t.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 11. ADVERTISER GRID ───────────────────────── */}
      <AdvertiserGrid />

      {/* ─── 12. TRUST BAR ─────────────────────────────── */}
      <div className="bg-[#0f1f4a] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {[
              { icon: <Star className="w-5 h-5 text-[#fbbf24]" />, text: "4.8/5 Bewertung" },
              { icon: <Shield className="w-5 h-5 text-[#f97316]" />, text: "100% geprüft" },
              { icon: <CheckCircle className="w-5 h-5 text-green-400" />, text: "Qualitätsgarantie" },
              { icon: <Lightbulb className="w-5 h-5 text-yellow-300" />, text: "🇦🇹 AT & 🇩🇪 DE Plattform" },
              { icon: <Hammer className="w-5 h-5 text-blue-300" />, text: "50.000+ abgeschlossene Aufträge" },
              { icon: <Wrench className="w-5 h-5 text-purple-300" />, text: "74+ Berufskategorien" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm font-semibold text-white/80">
                {icon} {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <FloatingAd />
    </div>
  );
}
