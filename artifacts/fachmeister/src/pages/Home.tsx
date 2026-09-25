import { useState, useEffect, useRef } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useGetSzakmesterStats, useCreateInsuranceLead, useListTopMasters, useListJobs, useListJobSeekers } from "@workspace/api-client-react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { FloatingAd } from "@/components/home/FloatingAd";
import { AdBanner, AdvertiserGrid } from "@/components/home/AdBanner";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PricingTable } from "@/components/home/PricingTable";
import { MasterCard } from "@/components/shared/MasterCard";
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
  Lightbulb, Hammer, Wrench, ChevronRight,
  Globe, Instagram, Youtube, MapPin, Clock, Share2, MessageCircle, Phone,
  Briefcase, Eye, EyeOff, Bell, Lock, Users, Zap, ExternalLink, Newspaper,
} from "lucide-react";

/* ── Sister platforms ── */
const SISTER_SITES = [
  { flag: "🇭🇺", name: "szakmester.hu", url: "https://www.szakmester.hu", countries: "Ungarn", color: "hover:border-[#c8102e]", dot: "bg-[#c8102e]" },
  { flag: "🇦🇹🇩🇪", name: "fachmeister.eu", url: "https://www.fachmeister.eu", countries: "Österreich · Deutschland", color: "hover:border-[#2563eb]", dot: "bg-[#2563eb]", current: true },
  { flag: "🇭🇷", name: "mojmajstor.eu/hr", url: "https://www.mojmajstor.eu/hr", countries: "Kroatien", color: "hover:border-[#c8102e]", dot: "bg-[#c8102e]" },
  { flag: "🇷🇸", name: "mojmajstor.eu/rs", url: "https://www.mojmajstor.eu/rs", countries: "Serbien", color: "hover:border-[#c6a800]", dot: "bg-[#c6a800]" },
  { flag: "🇸🇮", name: "mojmajstor.eu/si", url: "https://www.mojmajstor.eu/si", countries: "Slowenien", color: "hover:border-[#003DA5]", dot: "bg-[#003DA5]" },
  { flag: "🇧🇦", name: "mojmajstor.eu/ba", url: "https://www.mojmajstor.eu/ba", countries: "Bosnien und Herzegowina", color: "hover:border-[#002395]", dot: "bg-[#002395]" },
  { flag: "🇲🇪", name: "mojmajstor.eu/me", url: "https://www.mojmajstor.eu/me", countries: "Montenegro", color: "hover:border-[#D4AF37]", dot: "bg-[#D4AF37]" },
  { flag: "🇲🇰", name: "mojmajstor.eu/mk", url: "https://www.mojmajstor.eu/mk", countries: "Nordmazedonien", color: "hover:border-[#CE2028]", dot: "bg-[#CE2028]" },
];

/* ── Tips & Tricks pool — rotates automatically ── */
const ALL_TIPS = [
  { emoji: "⚡", cat: "Elektroinstallation", title: "Wie wählt man einen zuverlässigen Elektriker aus?", sub: "Worauf Sie bei Zertifikaten und Referenzen achten müssen — und welche Fragen Sie stellen sollten.", img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80", color: "from-amber-500 to-orange-400" },
  { emoji: "🖌️", cat: "Malen & Streichen", title: "Vor dem Streichen: Grundierung und Vorbereitung richtig machen", sub: "Ohne gute Vorbereitung hält die schönste Farbe nicht lange — diese 5 Schritte retten Ihren Anstrich.", img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80", color: "from-purple-500 to-violet-400" },
  { emoji: "🔧", cat: "Sanitär", title: "Sanitär-Notfall: Was tun bis der Klempner kommt?", sub: "Rohrbruch, verstopfter Abfluss, kein Warmwasser — diese Sofortmaßnahmen verhindern größere Schäden.", img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80", color: "from-blue-600 to-cyan-500" },
  { emoji: "🏠", cat: "Hausrenovierung", title: "Renovierung planen: Reihenfolge ist alles", sub: "Wer zuerst streicht und dann erst den Boden verlegt, ärgert sich hinterher. Die richtige Reihenfolge spart Zeit und Geld.", img: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80", color: "from-teal-500 to-green-400" },
  { emoji: "🌿", cat: "Gartenbau", title: "Garten im Frühling: Was jetzt zu tun ist", sub: "Vom ersten Rasenschnitt bis zum Rückschnitt der Hecke — Ihre Checkliste für einen gepflegten Garten im Frühling.", img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80", color: "from-green-500 to-lime-400" },
  { emoji: "🔥", cat: "Heizung", title: "Heizung winterfest machen — so geht's richtig", sub: "Rechtzeitige Wartung spart im Winter Energie und verhindert Ausfälle in der kältesten Zeit des Jahres.", img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80", color: "from-red-500 to-orange-500" },
  { emoji: "🪟", cat: "Fenster & Türen", title: "Wann lohnt sich ein Fensteraustausch wirklich?", sub: "Zugluft, Kondenswasser, hohe Heizkosten — wir erklären, ab wann neue Fenster sich in 3–5 Jahren amortisieren.", img: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=600&q=80", color: "from-sky-500 to-blue-400" },
  { emoji: "🛁", cat: "Badezimmer", title: "Badezimmer modernisieren: Trends 2026", sub: "Walk-in-Dusche, Regendusche, schwimmende Waschtische — das sind die beliebtesten Umbauten dieses Jahr.", img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=600&q=80", color: "from-indigo-500 to-purple-400" },
  { emoji: "🏗️", cat: "Dachdeckerei", title: "Dachschäden erkennen bevor sie teuer werden", sub: "Diese 7 Warnsignale verraten, ob Ihr Dach eine Wartung oder Erneuerung braucht — und was das kostet.", img: "https://images.unsplash.com/photo-1558618047-f4e70e3d2a63?auto=format&fit=crop&w=600&q=80", color: "from-gray-600 to-slate-500" },
  { emoji: "🔌", cat: "Smarthome", title: "Smart Home nachrüsten: Was ist 2026 wirklich sinnvoll?", sub: "Smarte Thermostate, Rollläden und Türschlösser zahlen sich aus — wenn man die richtigen Produkte wählt.", img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80", color: "from-violet-600 to-indigo-500" },
  { emoji: "🚿", cat: "Rohrleitungen", title: "Wasserflecken an der Decke — Ursache sofort finden", sub: "Ein feuchter Fleck kann von oben, von der Seite oder aus dem Innern kommen. Wie Sie die Quelle schnell eingrenzen.", img: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=600&q=80", color: "from-cyan-600 to-teal-500" },
  { emoji: "🧱", cat: "Mauerwerk", title: "Risse in der Wand: harmlos oder gefährlich?", sub: "Haarrisse von strukturellen Schäden unterscheiden — wann Sie einen Statiker brauchen und wann Spachtelmasse reicht.", img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80", color: "from-stone-500 to-gray-400" },
];

/* ── Insurance ── */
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

/* ── Master registration features ── */
const MASTER_FEATURES = [
  {
    icon: <Globe className="w-6 h-6" />,
    color: "bg-blue-50 text-blue-600",
    title: "Online gefunden werden",
    desc: "Ihr Profil erscheint in Google, Bing und Fachmeister — tausende potenzielle Kunden suchen täglich nach Handwerkern in Ihrer Region.",
  },
  {
    icon: <Hammer className="w-6 h-6" />,
    color: "bg-orange-50 text-orange-600",
    title: "Mehrere Kategorien gleichzeitig",
    desc: "Als Elektriker auch unter Sanitär und Hausrenovierung listen? Kein Problem — erscheinen Sie in allen relevanten Berufskategorien.",
  },
  {
    icon: <Instagram className="w-6 h-6" />,
    color: "bg-pink-50 text-pink-600",
    title: "Alle Social-Media-Kanäle",
    desc: "Instagram, TikTok, Facebook, LinkedIn — alle Ihre Social-Media-Profile auf einem Platz, direkt auf Ihrer Fachmeister-Seite verlinkt.",
  },
  {
    icon: <Youtube className="w-6 h-6" />,
    color: "bg-red-50 text-red-600",
    title: "Eigenes Video auf dem Profil",
    desc: "Verlinken Sie Ihr YouTube- oder TikTok-Video direkt auf Ihrem Profil — zeigen Sie Ihre Arbeit in Bewegung, das überzeugt am meisten.",
  },
  {
    icon: <Globe className="w-6 h-6" />,
    color: "bg-indigo-50 text-indigo-600",
    title: "Ihre Website sichtbar machen",
    desc: "Viele Betriebe haben eine großartige Website — aber Google findet sie nicht. Bei uns wird Ihre URL direkt auf dem Profil angezeigt und verlinkt.",
  },
  {
    icon: <Wrench className="w-6 h-6" />,
    color: "bg-teal-50 text-teal-600",
    title: "Eigene Beschreibung",
    desc: "Erzählen Sie in Ihren eigenen Worten, was Sie besonders macht — Erfahrung, Spezialisierungen, Arbeitsweise und was Kunden von Ihnen erwarten können.",
  },
  {
    icon: <MapPin className="w-6 h-6" />,
    color: "bg-green-50 text-green-600",
    title: "Adresse auf Google Maps",
    desc: "Ihre Betriebsadresse erscheint direkt auf der Karte — Kunden sehen sofort, wie weit Sie entfernt sind und können navigieren.",
  },
  {
    icon: <MessageCircle className="w-6 h-6" />,
    color: "bg-cyan-50 text-cyan-600",
    title: "Kontaktkanal frei wählbar",
    desc: "Sie entscheiden: E-Mail, WhatsApp, Viber, Telefon — oder alle zusammen. Kunden kontaktieren Sie genau so, wie Sie es bevorzugen.",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    color: "bg-amber-50 text-amber-600",
    title: "Arbeitszeiten eintragen",
    desc: "Montag 8–17 Uhr, Samstag 8–12 Uhr, Sonntag Ruhetag — Kunden sehen sofort, wann Sie erreichbar sind und können besser planen.",
  },
  {
    icon: <Share2 className="w-6 h-6" />,
    color: "bg-violet-50 text-violet-600",
    title: "Profil teilen & weiterempfehlen",
    desc: "Jede Handwerker-Seite hat eine eigene URL — ein Klick, und zufriedene Kunden empfehlen Sie per WhatsApp oder in sozialen Netzwerken weiter.",
  },
  {
    icon: <Star className="w-6 h-6" />,
    color: "bg-yellow-50 text-yellow-600",
    title: "Bewertungen sammeln",
    desc: "Kunden können Ihre Arbeit bewerten — aufgebaute Reputation ist das wertvollste Marketing, das kein Geld der Welt kaufen kann.",
  },
  {
    icon: <Zap className="w-6 h-6" />,
    color: "bg-lime-50 text-lime-600",
    title: "Und noch viel mehr…",
    desc: "Profil-Statistiken, Anfragen-Posteingang, Benachrichtigungen für neue Aufträge in der Nähe, Premium-Platzierung — Fachmeister wächst mit Ihnen.",
  },
];

/* ── Job posting steps ── */
const JOB_STEPS = [
  {
    day: "Tag 1–2",
    color: "from-[#1e3a8a] to-[#2563eb]",
    badge: "bg-blue-100 text-blue-700",
    icon: <Bell className="w-6 h-6" />,
    title: "Nur Handwerker in der Nähe sehen es",
    desc: "Ihre Ausschreibung wird automatisch an alle registrierten Handwerker in der gewählten Kategorie im Umkreis von 60 km gesendet — diskret, privat, effektiv. Ein einziges Inserat erreicht potenziell Hunderte von Fachleuten.",
    detail: "🔒 Anonym · 📍 Keine Adresse · 🔔 Push-Benachrichtigung an Handwerker",
  },
  {
    day: "Tag 3+",
    color: "from-[#f97316] to-[#f59e0b]",
    badge: "bg-orange-100 text-orange-700",
    icon: <Eye className="w-6 h-6" />,
    title: "Falls kein Treffer → öffentlich sichtbar",
    desc: "Wenn sich in den ersten zwei Tagen kein Handwerker meldet, wird die Ausschreibung kostenlos auf der öffentlichen Jobseite sichtbar — und alle Interessierten, auch Freelancer und kleine Betriebe, können sich bewerben.",
    detail: "🌐 Öffentlich · 💬 Bewerber melden sich · 🆓 Kostenlos",
  },
];

export function Home() {
  useSeo({
    title: "FACHMEISTER.EU – Handwerker in Österreich und Deutschland finden",
    description: "Fachmeister.eu – Handwerker-Portal für Österreich und Deutschland. Elektriker, Installateur, Maler, Maurer. Kostenlos registrieren, gefunden werden, Aufträge vergeben und Arbeit suchen.",
    keywords: "handwerker österreich, handwerker deutschland, elektriker, installateur, maler, maurer, fachmeister, handwerker finden",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Fachmeister.eu – Handwerker in Österreich und Deutschland",
      "url": "https://www.fachmeister.eu/",
    }
  });

  const { data: stats } = useGetSzakmesterStats();
  const { data: topMasters = [] } = useListTopMasters();
  const { data: jobs = [] } = useListJobs({});
  const { data: jobSeekers = [] } = useListJobSeekers({});
  const insuranceMutation = useCreateInsuranceLead();
  const [adVisible, setAdVisible] = useState(false);

  /* Tips auto-rotation */
  const [tipOffset, setTipOffset] = useState(0);
  const tipRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    tipRef.current = setInterval(() => {
      setTipOffset((o) => (o + 3) % ALL_TIPS.length);
    }, 6000);
    return () => { if (tipRef.current) clearInterval(tipRef.current); };
  }, []);
  const visibleTips = [
    ALL_TIPS[tipOffset % ALL_TIPS.length],
    ALL_TIPS[(tipOffset + 1) % ALL_TIPS.length],
    ALL_TIPS[(tipOffset + 2) % ALL_TIPS.length],
  ];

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

      {/* ─── 1. HERO SLIDER ─────────────────────────────── */}
      <HeroSlider />

      {/* ─── 2. COUNTRY SELECTOR ────────────────────────── */}
      <section className="py-14 bg-gradient-to-b from-[#f0f4ff] to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-block bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              Wählen Sie Ihr Land
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">Wo suchen Sie einen Handwerker?</h2>
            <p className="text-gray-500 mt-2 text-sm max-w-lg mx-auto">
              Das einzige Portal, das Handwerker in Österreich und Deutschland vereint — wählen Sie Ihr Land für die vollständige Karte und Suche.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Austria */}
            <Link href="/at">
              <div className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-[#c8102e] hover:-translate-y-1">
                <div className="relative" style={{ background: "linear-gradient(135deg,#8b0000 0%,#c8102e 60%,#e63950 100%)" }}>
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

          <div className="text-center mt-6">
            <Link href="/meister">
              <span className="text-sm text-gray-400 hover:text-[#1e3a8a] transition-colors cursor-pointer">
                Oder direkt alle Handwerker durchsuchen →
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 2b. BIG BANNER ─────────────────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        <AdBanner variant="billboard" />
      </div>

      {/* ─── 2c. TOP MESTEREK ───────────────────────────── */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full mb-2">
                <Star className="w-3.5 h-3.5" /> Meistgesuchte Handwerker
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a]">
                🇦🇹 Österreich &amp; 🇩🇪 Deutschland — Top Handwerker
              </h2>
              <p className="text-gray-400 text-sm mt-1">Die meistaufgerufenen registrierten Handwerker der Plattform</p>
            </div>
            <Link href="/meister" className="hidden sm:block">
              <Button variant="outline" className="font-bold border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white">
                Alle ansehen →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topMasters.slice(0, 6).map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
            {topMasters.length === 0 && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[340px] bg-gray-50 border border-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>

          <div className="text-center mt-8 sm:hidden">
            <Link href="/meister">
              <Button variant="outline" className="font-bold border-[#1e3a8a] text-[#1e3a8a]">
                Alle Handwerker ansehen →
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 2d. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 2e. SISTER PLATFORMS / COUNTRIES ───────────── */}
      <section className="py-14 bg-gradient-to-b from-[#f8faff] to-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
              <Globe className="w-3.5 h-3.5" /> Weltweit wachsende Plattform
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a] mb-2">In welchen Ländern sind wir vertreten?</h2>
            <p className="text-gray-400 text-sm max-w-xl mx-auto">
              Eine Plattform — 8 Länder, 3 Schwesterwebseiten. Jeder Handwerker kann gleichzeitig in mehreren Ländern erscheinen.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 max-w-5xl mx-auto">
            {SISTER_SITES.map((site) => (
              <a
                key={site.name}
                href={site.url}
                target={site.current ? undefined : "_blank"}
                rel="noopener noreferrer"
                className={`group flex flex-col items-center gap-2 bg-white border-2 ${site.current ? "border-[#2563eb] shadow-md" : "border-gray-100"} rounded-2xl p-4 hover:shadow-lg transition-all duration-200 ${site.color} cursor-pointer`}
              >
                <span className="text-3xl leading-none">{site.flag}</span>
                <div className="text-center">
                  <div className={`text-[10px] font-black ${site.current ? "text-[#2563eb]" : "text-gray-700"} leading-tight break-all`}>
                    {site.name}
                  </div>
                  <div className="text-[9px] text-gray-400 mt-0.5 leading-tight">{site.countries}</div>
                </div>
                {site.current && (
                  <span className="text-[9px] bg-[#2563eb] text-white font-black px-2 py-0.5 rounded-full">Sie sind hier</span>
                )}
                {!site.current && (
                  <ExternalLink className="w-3 h-3 text-gray-300 group-hover:text-gray-500 transition-colors" />
                )}
              </a>
            ))}
          </div>

          <p className="text-center text-gray-400 text-xs mt-6">
            Die Plattform wächst stetig — bald kommen auch Slowakei, Rumänien und weitere Länder hinzu.
          </p>
        </div>
      </section>

      {/* ─── 2f. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 2g. TIPPS & TRICKS (auto-rotating) ─────────── */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full mb-2">
                <Newspaper className="w-3.5 h-3.5" />
                <span>Tipps &amp; Tricks</span>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-500">Live</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a]">Praktische Ratschläge</h2>
              <p className="text-gray-400 text-sm mt-1">Automatisch wechselnde Tipps — alle 6 Sekunden ein neuer Artikel</p>
            </div>
            <Link href="/tipps-tricks" className="hidden sm:block">
              <Button variant="outline" className="font-bold border-green-600 text-green-700 hover:bg-green-600 hover:text-white">
                Alle Artikel →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTips.map((tip, idx) => (
              <Link key={`${tip.title}-${idx}`} href="/tipps-tricks">
                <div className="group rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer bg-white">
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={tip.img}
                      alt={tip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className={`bg-gradient-to-r ${tip.color} text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide shadow`}>
                        {tip.cat}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 text-2xl">{tip.emoji}</div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-black text-gray-900 leading-snug line-clamp-2 mb-2 group-hover:text-[#1e3a8a] transition-colors">
                      {tip.title}
                    </h3>
                    <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-3">{tip.sub}</p>
                    <div className="flex items-center gap-1 font-bold text-sm text-[#1e3a8a]">
                      Weiterlesen <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 2h. ÁRJEGYZÉK — ERSTE 600 KOSTENLOS ────────── */}
      <section className="py-20 border-t border-gray-100" style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 60%,#1d4ed8 100%)" }}>
        <div className="container mx-auto px-4">

          {/* Header */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-[#FFCE00]/20 text-[#FFCE00] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
              <Star className="w-3.5 h-3.5" /> Preisliste
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Die ersten 600 Inserenten<br />
              <span className="text-[#FFCE00]">in jedem Land kostenlos</span>
            </h2>
            <p className="text-blue-200 text-base max-w-2xl mx-auto">
              Keine versteckten Gebühren, keine Kreditkarte, kein Abo. Die ersten 600 registrierten Handwerker in Österreich und Deutschland erscheinen völlig kostenlos auf der Plattform.
            </p>
          </div>

          {/* Pricing tiers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-14">

            {/* BASIC — AT + DE */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-8 text-white flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-white/20 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
                  Basis
                </span>
              </div>
              <div className="text-3xl font-black mb-1">🇦🇹 Österreich + 🇩🇪 Deutschland</div>
              <div className="text-7xl font-black text-[#FFCE00] my-3 leading-none">0 €</div>
              <div className="text-blue-200 text-sm mb-6">Für die ersten 600 Inserenten · dauerhaft · für immer</div>
              <ul className="space-y-2.5 mb-6 flex-1">
                {[
                  "Profil erscheint gleichzeitig in AT und DE",
                  "74+ Berufskategorien zur Auswahl",
                  "Soziale Medien + Video + Website-Link",
                  "Adresse auf Google Maps",
                  "WhatsApp / Viber / E-Mail Kontaktbutton",
                  "Arbeitszeiten, Beschreibung, Bewertungen",
                  "Profil mit einem Klick teilbar",
                ].map(t => (
                  <li key={t} className="flex items-start gap-2 text-sm text-blue-100">
                    <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                    {t}
                  </li>
                ))}
              </ul>
              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-xs text-blue-200 text-center font-semibold">
                ✓ Keine Kreditkarte &nbsp;·&nbsp; ✓ Kein Vertrag &nbsp;·&nbsp; ✓ 0€
              </div>
            </div>

            {/* PREMIUM — all European countries, also FREE for first 600 */}
            <div className="relative bg-gradient-to-br from-[#FFCE00]/20 to-[#f97316]/20 backdrop-blur-sm border-2 border-[#FFCE00]/60 rounded-3xl p-8 text-white flex flex-col shadow-2xl">
              {/* Badge */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-[#FFCE00] to-[#f59e0b] text-[#0f1f4a] text-xs font-black uppercase tracking-widest px-5 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                  🏆 Premium — ebenfalls kostenlos!
                </span>
              </div>
              <div className="flex items-center gap-2 mb-4 mt-2">
                <span className="bg-[#FFCE00]/30 text-[#FFCE00] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
                  Premium
                </span>
              </div>
              <div className="text-2xl font-black mb-1 leading-tight">
                🇦🇹🇩🇪🇭🇺🇭🇷🇷🇸🇸🇮🇧🇦🇲🇪🇲🇰 + weitere Länder
              </div>
              <div className="text-sm text-[#FFCE00] font-semibold mb-1">Gleichzeitig in mehreren europäischen Ländern!</div>
              <div className="text-7xl font-black text-[#FFCE00] my-3 leading-none">0 €</div>
              <div className="text-blue-200 text-sm mb-6">Für die ersten 600 Inserenten · dauerhaft · für immer</div>
              <ul className="space-y-2.5 mb-6 flex-1">
                {[
                  "Alle Basisfunktionen inklusive",
                  "Gleichzeitig auf den Seiten für AT, DE, HU, HR, RS, SI, BA, ME und MK sichtbar",
                  "Länderübergreifende Aufträge — internationale Auftraggeber finden Sie",
                  "Premium-Position in den Suchergebnissen",
                  "Auf der Karte in allen Ländern hervorgehoben",
                  "Profil automatisch in die jeweilige Landessprache übersetzt",
                  "Prioritäts-E-Mail bei neuen Aufträgen in der Nähe",
                ].map(t => (
                  <li key={t} className="flex items-start gap-2 text-sm text-blue-100">
                    <CheckCircle className="w-4 h-4 text-[#FFCE00] shrink-0 mt-0.5" />
                    {t}
                  </li>
                ))}
              </ul>
              <div className="bg-[#FFCE00]/20 border border-[#FFCE00]/40 rounded-2xl px-4 py-3 text-xs text-[#FFCE00] text-center font-black">
                ✓ Keine versteckten Bedingungen &nbsp;·&nbsp; ✓ Keine versteckten Zahlungen &nbsp;·&nbsp; ✓ 0€ für die ersten 600
              </div>
            </div>

          </div>

          {/* How it works — 3 steps */}
          <div className="max-w-3xl mx-auto mb-14">
            <div className="text-center mb-8">
              <span className="text-white/60 text-sm font-semibold uppercase tracking-widest">Wie wird das Inserat aufgeschaltet?</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  step: "01",
                  icon: "📝",
                  title: "Registrieren und Profil ausfüllen",
                  desc: "In 2 Minuten — nur Grunddaten: Name, Beruf, Kontakt. Keine Kreditkarte erforderlich.",
                  color: "#f97316",
                },
                {
                  step: "02",
                  icon: "🔍",
                  title: "Wir prüfen und kontrollieren",
                  desc: "Unser Team prüft das Inserat und stellt sicher, dass es den Plattform-Richtlinien entspricht.",
                  color: "#fbbf24",
                },
                {
                  step: "03",
                  icon: "📧",
                  title: "E-Mail-Bestätigung wenn Sie live sind",
                  desc: "Wenn das Inserat den Anforderungen entspricht, senden wir sofort eine Bestätigungs-E-Mail — und Ihr Profil ist live.",
                  color: "#34d399",
                },
              ].map((s) => (
                <div key={s.step} className="bg-white/8 border border-white/15 rounded-2xl p-6 text-white text-center hover:bg-white/12 transition-colors">
                  <div className="text-4xl mb-3">{s.icon}</div>
                  <div className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: s.color }}>
                    {s.step}. Schritt
                  </div>
                  <div className="font-black text-sm mb-2">{s.title}</div>
                  <div className="text-blue-300 text-xs leading-relaxed">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Trust chips */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {[
              "✅ Keine versteckten Zahlungen",
              "✅ Keine Kreditkarte erforderlich",
              "✅ Keine automatische Verlängerung",
              "✅ Kein Pflichtabo",
              "✅ 100% kostenlos für die ersten 600",
              "✅ DSGVO-konform · Datenschutz garantiert",
            ].map((t) => (
              <span key={t} className="bg-white/10 border border-white/20 text-white text-xs font-semibold px-4 py-2 rounded-full">
                {t}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link href="/registrierung/handwerker">
              <button
                className="inline-flex items-center gap-3 font-black text-base px-10 py-4 rounded-2xl text-[#0f1f4a] shadow-2xl hover:scale-105 transition-transform"
                style={{ background: "linear-gradient(135deg,#FFCE00,#f59e0b)" }}
              >
                🚀 Jetzt kostenlos registrieren
                <ChevronRight className="w-5 h-5" />
              </button>
            </Link>
            <p className="text-blue-300 text-xs mt-3">
              Bereits über 3.140 Handwerker registriert — sichern Sie sich einen der kostenlosen Plätze!
            </p>
          </div>

        </div>
      </section>

      {/* ─── 2i. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        <AdBanner variant="billboard" />
      </div>

      {/* ─── 2j. INGYENES MUNKAHIRDETÉSEK ───────────────── */}
      <section className="py-16 bg-gradient-to-b from-[#eff6ff] to-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full mb-2">
                <Briefcase className="w-3.5 h-3.5" /> Kostenlose Auftragsinserate
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a]">Aktuelle Aufträge AT &amp; DE</h2>
              <p className="text-gray-400 text-sm mt-1">Aufgegebene Ausschreibungen — bewerben Sie sich mit einem Klick, kostenlos</p>
            </div>
            <Link href="/jobborse" className="hidden sm:block">
              <Button variant="outline" className="font-bold border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white">
                Alle Inserate →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} href={`/jobborse/${job.id}`}>
                <div className="group bg-white border-2 border-transparent rounded-2xl p-5 hover:shadow-xl hover:border-[#bfdbfe] hover:-translate-y-1 transition-all duration-200 cursor-pointer">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]">
                      {job.category}
                    </span>
                    <span className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-black shrink-0 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Anonym
                    </span>
                  </div>
                  <h3 className="font-black text-gray-900 mb-2 line-clamp-2 text-base group-hover:text-[#1e3a8a] transition-colors">{job.title}</h3>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-4">{job.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3 h-3 text-[#2563eb]" /> {job.city}, {job.county}
                    </span>
                    <span className="font-black text-[#1e3a8a] flex items-center gap-1 group-hover:gap-2 transition-all">
                      Bewerben <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {jobs.length === 0 && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 bg-gray-50 rounded-2xl border border-gray-100 animate-pulse" />
            ))}
          </div>

          <div className="text-center mt-7">
            <Link href="/jobborse">
              <Button size="lg" className="font-black px-10 h-12 rounded-xl text-white bg-[#1e3a8a] hover:bg-[#1e40af]">
                📋 Kostenlos Auftrag aufgeben
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 2k. INGYENES MUNKAKERESŐK ──────────────────── */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full mb-2">
                <Users className="w-3.5 h-3.5" /> Kostenlose Stellengesuche
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a]">Arbeitssuchende AT &amp; DE &amp; EU</h2>
              <p className="text-gray-400 text-sm mt-1">Anonyme Profile — kontaktieren Sie sie direkt und kostenlos</p>
            </div>
            <Link href="/stellengesuche" className="hidden sm:block">
              <Button variant="outline" className="font-bold border-green-600 text-green-700 hover:bg-green-600 hover:text-white">
                Alle Stellengesuche →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {jobSeekers.slice(0, 3).map((seeker) => {
              const age = new Date().getFullYear() - seeker.birthYear;
              return (
                <div key={seeker.id} className="group bg-white border-2 border-transparent rounded-2xl overflow-hidden hover:shadow-xl hover:border-green-200 hover:-translate-y-1 transition-all duration-200">
                  {/* Card header */}
                  <div className="bg-gradient-to-r from-green-500 to-teal-500 px-5 py-4 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl font-black text-white">
                      {seeker.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-white text-base truncate">{seeker.name}, {age}</div>
                      <div className="text-green-100 text-xs truncate">{seeker.specialty}</div>
                    </div>
                    <span className="bg-white/20 text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/30 shrink-0">🔒 Anonym</span>
                  </div>
                  {/* Card body */}
                  <div className="px-5 py-4">
                    <p className="text-gray-500 text-xs line-clamp-2 mb-3 italic">"{seeker.workHistory}"</p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                      <MapPin className="w-3 h-3 text-green-500 shrink-0" />
                      {seeker.city}, {seeker.county}
                    </div>
                    <button className="w-full py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 font-black text-xs hover:bg-green-500 hover:text-white hover:border-green-500 transition-colors">
                      Kontakt aufnehmen →
                    </button>
                  </div>
                </div>
              );
            })}
            {jobSeekers.length === 0 && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-52 bg-gray-50 rounded-2xl border border-gray-100 animate-pulse" />
            ))}
          </div>

          <div className="text-center mt-7">
            <Link href="/registrierung/arbeiter">
              <Button size="lg" className="font-black px-10 h-12 rounded-xl text-white bg-green-600 hover:bg-green-700">
                🔍 Kostenlos Stellengesuch aufgeben
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 3. MEISTER REGISTRIERUNG BENEFITS ──────────── */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">

          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              <Hammer className="w-3.5 h-3.5" /> Für Handwerker &amp; Unternehmen
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a] mb-4">
              Ein Profil — unendliche Sichtbarkeit
            </h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Fachmeister ist nicht nur ein Branchenbuch. Es ist Ihr digitales Aushängeschild — mit allem, was ein moderner Handwerksbetrieb braucht, um im Internet gefunden zu werden und Kunden zu gewinnen.
            </p>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14 max-w-3xl mx-auto">
            {[
              { v: stats?.totalMasters ?? "3.140+", l: "registrierte Handwerker" },
              { v: "74+", l: "Berufskategorien" },
              { v: "2", l: "Länder: AT & DE" },
              { v: "100%", l: "Basisprofil kostenlos" },
            ].map(({ v, l }) => (
              <div key={l} className="text-center bg-gray-50 rounded-2xl py-5 px-3 border border-gray-100">
                <div className="text-3xl font-black text-[#1e3a8a] mb-0.5">
                  {typeof v === "number" ? v.toLocaleString("de-AT") : v}
                </div>
                <div className="text-xs text-gray-500 font-semibold">{l}</div>
              </div>
            ))}
          </div>

          {/* Feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto mb-14">
            {MASTER_FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-4 bg-gray-50 hover:bg-white border border-gray-100 hover:border-gray-200 hover:shadow-md rounded-2xl p-5 transition-all duration-200">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${f.color}`}>
                  {f.icon}
                </div>
                <div>
                  <div className="font-black text-[#0f1f4a] mb-1 text-sm">{f.title}</div>
                  <div className="text-gray-500 text-xs leading-relaxed">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Mock profile card */}
          <div className="max-w-sm mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-10">
            <div className="h-20 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] relative">
              <div className="absolute -bottom-8 left-6 w-16 h-16 rounded-2xl bg-orange-100 border-4 border-white flex items-center justify-center text-2xl shadow">🔨</div>
            </div>
            <div className="pt-10 px-6 pb-5">
              <div className="font-black text-[#0f1f4a] text-lg">Klaus Berger GmbH</div>
              <div className="text-[#f97316] font-semibold text-sm mb-1">Elektriker · Sanitär · Heizung</div>
              <div className="flex items-center gap-1 text-gray-400 text-xs mb-3"><MapPin className="w-3 h-3" /> Wien, Österreich</div>
              <div className="flex gap-2 mb-3">
                {["Mo–Fr 7–18","Sa 8–13"].map(s => (
                  <span key={s} className="text-[10px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" /> {s}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center"><Instagram className="w-3.5 h-3.5 text-pink-600" /></div>
                <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center"><Youtube className="w-3.5 h-3.5 text-red-600" /></div>
                <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center"><MessageCircle className="w-3.5 h-3.5 text-green-600" /></div>
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center"><Globe className="w-3.5 h-3.5 text-blue-600" /></div>
                <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center"><Share2 className="w-3.5 h-3.5 text-gray-600" /></div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-[#f97316] text-white text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:bg-[#ea6c0a] transition-colors">
                  <Phone className="w-3.5 h-3.5" /> Anrufen
                </button>
                <button className="flex-1 bg-green-500 text-white text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:bg-green-600 transition-colors">
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </button>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link href="/registrierung/handwerker">
              <Button size="lg" className="font-black px-10 h-13 rounded-xl text-white text-base shadow-lg shadow-orange-900/20"
                style={{ background: "linear-gradient(135deg,#f97316,#ea6c0a)", height: "52px" }}>
                🔨 Jetzt kostenlos als Handwerker registrieren
              </Button>
            </Link>
            <p className="text-gray-400 text-xs mt-3">Basisprofil kostenlos · Keine Kreditkarte nötig · In 2 Minuten fertig</p>
          </div>
        </div>
      </section>

      {/* ─── 4. AD BANNER ───────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 5. AUFTRAGGEBER — JOB POSTING ──────────────── */}
      <section className="py-20 bg-gradient-to-br from-[#eff6ff] via-white to-[#f0f4ff]">
        <div className="container mx-auto px-4">

          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              <Briefcase className="w-3.5 h-3.5" /> Für Auftraggeber
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a] mb-4">
              Einen Handwerker suchen? Wir erledigen das.
            </h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Schalten Sie eine kostenlose Ausschreibung — anonym, ohne Ihre Adresse anzugeben — und lassen Sie die Handwerker zu Ihnen kommen. Unser einzigartiges 3-Tage-System bringt Sie immer ans Ziel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-14">
            {JOB_STEPS.map((s, i) => (
              <div key={i} className="relative rounded-3xl overflow-hidden shadow-lg">
                <div className={`bg-gradient-to-br ${s.color} p-7 text-white`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                      {s.icon}
                    </div>
                    <span className="font-black text-lg">{s.day}</span>
                  </div>
                  <h3 className="text-xl font-black mb-3">{s.title}</h3>
                  <p className="text-white/85 text-sm leading-relaxed mb-4">{s.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {s.detail.split("·").map(d => (
                      <span key={d} className="text-xs bg-white/20 rounded-full px-3 py-1 font-semibold">{d.trim()}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Sample job card */}
          <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden mb-10">
            <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-gray-50">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-xl">🌿</div>
              <div>
                <div className="font-black text-[#0f1f4a] text-base">Gartenpflege gesucht</div>
                <div className="text-green-600 text-xs font-semibold">Gartenbau &amp; Landschaftspflege</div>
              </div>
              <div className="ml-auto flex items-center gap-1.5 bg-blue-50 text-blue-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-blue-100">
                <Lock className="w-2.5 h-2.5" /> Anonym
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-gray-600 text-sm mb-4">
                "Suche einen Gärtner für regelmäßiges Rasenmähen und Heckenschnitt — ca. einmal pro Monat. Garten ca. 300 m². Terminvereinbarung flexibel."
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="text-xs bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full font-semibold text-gray-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#1e3a8a]" /> Wien Umgebung
                </span>
                <span className="text-xs bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-full font-semibold text-orange-700 flex items-center gap-1">
                  <Bell className="w-3 h-3" /> 147 Meister benachrichtigt
                </span>
                <span className="text-xs bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full font-semibold text-blue-700">
                  Noch 1 Tag privat
                </span>
              </div>
              <button className="w-full py-2.5 rounded-xl bg-[#1e3a8a] text-white font-black text-sm hover:bg-[#1e40af] transition-colors">
                Auf diesen Auftrag bewerben →
              </button>
            </div>
          </div>

          <div className="text-center">
            <Link href="/jobborse">
              <Button size="lg" className="font-black px-10 rounded-xl text-white text-base h-[52px] bg-[#1e3a8a] hover:bg-[#1e40af]">
                📋 Kostenlos Auftrag aufgeben
              </Button>
            </Link>
            <p className="text-gray-400 text-xs mt-3">Kein Konto nötig · Anonym · Kein Spam</p>
          </div>
        </div>
      </section>

      {/* ─── 6. AD BANNER ───────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 7. ARBEIT SUCHEN ───────────────────────────── */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">

          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              <Users className="w-3.5 h-3.5" /> Für Arbeitssuchende
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a] mb-4">
              Arbeit suchen — ohne sich zu zeigen
            </h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Komplett kostenlos, keine versteckten Kosten. Nach der Registrierung schalten Sie ein anonymes Inserat — Betriebe und Firmen aus Österreich, Deutschland, Kroatien und weiteren Ländern sehen es und melden sich bei Ihnen.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start max-w-5xl mx-auto mb-14">

            {/* Left: what you show */}
            <div>
              <div className="font-black text-[#0f1f4a] text-lg mb-5 flex items-center gap-2">
                <EyeOff className="w-5 h-5 text-green-600" /> Was Arbeitgeber von Ihnen sehen:
              </div>
              <div className="space-y-3">
                {[
                  { icon: "🏷️", label: "Vorname (Nachname anonym)", sub: "Nur der Vorname ist sichtbar — Ihre Privatsphäre bleibt geschützt" },
                  { icon: "💼", label: "Bisherige Berufserfahrung", sub: "Was haben Sie bisher gearbeitet? Welche Branchen kennen Sie?" },
                  { icon: "🔧", label: "Berufskategorie(n)", sub: "Welchen Berufskategorien ordnen Sie sich zu — Küche, Bau, Tourismus usw." },
                  { icon: "📍", label: "Stadt · Bundesland · Land", sub: "Wo wohnen Sie? In welchem Land möchten Sie arbeiten?" },
                  { icon: "🎂", label: "Altersgruppe", sub: "Altersbereich — kein genaues Geburtsdatum nötig" },
                  { icon: "💬", label: "Kontaktkanal Ihrer Wahl", sub: "Viber, WhatsApp, E-Mail — nur wer Sie kontaktieren, bekommt Ihre Nummer" },
                  { icon: "🌍", label: "Gewünschte Länder &amp; Regionen", sub: "Österreich, Deutschland, Kroatien, Slowenien und viele weitere verfügbar" },
                  { icon: "✨", label: "Traumjob-Beschreibung", sub: "Schreiben Sie in eigenen Worten, was Sie suchen und was Sie motiviert" },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-2xl p-4 hover:border-green-200 hover:bg-green-50/30 transition-colors">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div>
                      <div className="font-black text-[#0f1f4a] text-sm" dangerouslySetInnerHTML={{ __html: item.label }} />
                      <div className="text-gray-500 text-xs mt-0.5">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: sample profile card */}
            <div className="sticky top-24">
              <div className="text-center mb-4">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Beispiel-Profil</span>
              </div>
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-500 to-teal-500 p-6 text-white">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">👩‍🍳</div>
                    <div>
                      <div className="text-xl font-black">Angela, 43</div>
                      <div className="text-green-100 text-sm">Küche &amp; Tourismus</div>
                    </div>
                    <div className="ml-auto">
                      <span className="bg-white/20 text-white text-xs font-black px-3 py-1.5 rounded-full border border-white/30">
                        🔒 Anonym
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Experience */}
                  <div>
                    <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Berufserfahrung</div>
                    <div className="flex flex-wrap gap-2">
                      {["Küchenarbeit","Tourismus","Kellnerin","Reinigung"].map(t => (
                        <span key={t} className="text-xs bg-teal-50 text-teal-700 border border-teal-200 px-2.5 py-1 rounded-full font-semibold">{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 text-teal-500 shrink-0" />
                    <span>Sucht Arbeit in <strong>Kroatien</strong> — lebt in Wien</span>
                  </div>

                  {/* Dream job */}
                  <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-600 italic border border-gray-100">
                    "Ich möchte in den kroatischen Tourismus wechseln — Hotel, Restaurant oder Café. Ich bin motiviert, lernbereit und suche einen neuen Anfang."
                  </div>

                  {/* Availability */}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-orange-400" />
                    Verfügbar ab sofort · Vollzeit
                  </div>

                  {/* Contact */}
                  <div className="flex gap-2">
                    <button className="flex-1 bg-[#128C7E] text-white text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:bg-[#075E54] transition-colors">
                      <MessageCircle className="w-3.5 h-3.5" /> Viber
                    </button>
                    <button className="flex-1 bg-gray-100 text-gray-600 text-xs font-black py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:bg-gray-200 transition-colors">
                      <Globe className="w-3.5 h-3.5" /> E-Mail
                    </button>
                  </div>

                  <p className="text-[10px] text-gray-400 text-center">
                    ⚠️ Echter Name und Telefon werden erst nach Interesse sichtbar
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { v: "100%", l: "Kostenlos" },
                  { v: "🔒", l: "Anonym" },
                  { v: "10+", l: "Länder" },
                ].map(({ v, l }) => (
                  <div key={l} className="bg-gray-50 border border-gray-100 rounded-xl py-3">
                    <div className="text-lg font-black text-[#0f1f4a]">{v}</div>
                    <div className="text-gray-500 text-[11px] mt-0.5">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link href="/registrierung/arbeiter">
              <Button size="lg" className="font-black px-10 rounded-xl text-white text-base h-[52px] bg-green-600 hover:bg-green-700">
                🔍 Jetzt kostenlos Arbeit suchen
              </Button>
            </Link>
            <p className="text-gray-400 text-xs mt-3">Kostenlos · Anonym · In 2 Minuten fertig · AT, DE, HR und mehr</p>
          </div>
        </div>
      </section>

      {/* ─── 8. HOW IT WORKS ────────────────────────────── */}
      <HowItWorks />

      {/* ─── 9. PRICING TABLE ───────────────────────────── */}
      <PricingTable />

      {/* ─── 10. AD BANNER ──────────────────────────────── */}
      <div className="container mx-auto px-4 py-8">
        {adVisible && <AdBanner variant="leaderboard" />}
      </div>

      {/* ─── 11. VERSICHERUNG ───────────────────────────── */}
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
                Ohne Haftpflichtversicherung riskieren Sie bei jeder Arbeit Ihr gesamtes Unternehmen. Mit unseren Partnern finden wir innerhalb von 24 Stunden das beste Angebot.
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

      {/* ─── 12. ADVERTISER GRID ────────────────────────── */}
      <AdvertiserGrid />

      {/* ─── 13. TRUST BAR ──────────────────────────────── */}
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
