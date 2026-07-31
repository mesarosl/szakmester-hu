import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { useListTopMasters, useGetSzakmesterStats, useListJobs, useCreateInsuranceLead } from "@workspace/api-client-react";
import { MasterCard } from "@/components/shared/MasterCard";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HungaryMap } from "@/components/home/HungaryMap";
import { FloatingAd } from "@/components/home/FloatingAd";
import { AdBanner, AdvertiserGrid } from "@/components/home/AdBanner";
import { WorkGallery } from "@/components/home/WorkGallery";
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
  Shield, CheckCircle, Star, TrendingUp, MapPin, Calendar,
  Phone, Lightbulb, Hammer, Wrench, Car, Home as HomeIcon,
  HeartHandshake, ChevronRight, Briefcase
} from "lucide-react";

const insuranceSchema = z.object({
  name: z.string().min(2, "Kötelező mező"),
  phone: z.string().min(6, "Kötelező mező"),
  email: z.string().email("Érvénytelen email").optional().or(z.literal("")),
});

const INSURANCE_ITEMS = [
  { icon: HomeIcon, label: "Ház/Lakás", color: "text-blue-600 bg-blue-50" },
  { icon: Shield, label: "Vagyontárgyak", color: "text-purple-600 bg-purple-50" },
  { icon: Car, label: "Gépjármű", color: "text-orange-600 bg-orange-50" },
  { icon: TrendingUp, label: "Drón", color: "text-sky-600 bg-sky-50" },
  { icon: HeartHandshake, label: "Életbiztosítás", color: "text-rose-600 bg-rose-50" },
  { icon: Star, label: "Egészség", color: "text-green-600 bg-green-50" },
];

const TIPS = [
  {
    emoji: "⚡",
    title: "Hogyan válasszunk megbízható villanyszerelőt?",
    cat: "Villanyszerelés",
    mins: 5,
    img: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80",
    color: "from-orange-500 to-amber-400",
  },
  {
    emoji: "🖌️",
    title: "Festés előtt: minden amit tudni kell az alapozásról",
    cat: "Festés & Mázolás",
    mins: 6,
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80",
    color: "from-purple-500 to-violet-400",
  },
  {
    emoji: "🚗",
    title: "Autójavítás: mit csinálhat saját maga, és mikor hívja a szerelőt?",
    cat: "Autójavítás",
    mins: 5,
    img: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=600&q=80",
    color: "from-blue-600 to-cyan-500",
  },
];

export function Home() {
  useSeo({
    title: "SZAKMESTER.HU – Jó mesterek, top szakemberek Magyarországon",
    description: "Szakmester.hu – Találja meg a legjobb, legolcsóbb és legmegbízhatóbb mesterembert közelében! Jó mesterek, ügyes szakik, top mesteremberek 70+ szakmában. Ingyenes, gyors, ellenőrzött.",
    keywords: "jó mesterek, jo mesterek, top mesterek, ügyes mesterek, ugyes mesterek, olcsó mesterek, olcso mesterek, jó szaki, jo szaki, jószaki, joszaki, jószaki Magyarország, Magyarország top mesterei, Magyarország legjobb mesterei, Magyarország legjobb szakemberei, megbízható mesterek, profi mesterek, minőségi szakemberek, képzett mesteremberek, tapasztalt mesteremberek, ellenőrzött mesterek, mesterember kereső, mesteremberkereső, mesterek keresése, szakikereső, szakikeresés, szakember kereső, szakemberkereső, legolcsóbb szakember, olcsó mesterember, olcsó szaki, kedvező áron szakember, gyors szakember, azonnali szakember, helyi mesterember, közeli szakember, villanyszerelő, vízszerelő, kőműves, festő, ács, burkoló, gázszerelő, gipszkartonos, tetőfedő, klímaszerelő, asztalos, kertész, autószerelő, takarítás, fodrász, körmös, kutyaszalon, szakember Budapest, mester Budapest, szaki Budapest, szakember Debrecen, szakember Pécs, szakember Győr, szakember Miskolc, szakember Szeged, mesteremberportál, szakemberportál, ingyenes szakember keresés, felújítás mester, lakásfelújítás, házfelújítás, szakmester.hu",
    canonical: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Szakmester.hu – Jó mesterek, top szakemberek Magyarországon",
      "description": "Magyarország #1 mesterember keresője. Találja meg a legjobb, legolcsóbb és legmegbízhatóbb szakembert közelében!",
      "url": "https://www.szakmester.hu/",
      "keywords": "jó mesterek, top mesterek, olcsó mesterek, jó szaki, jószaki, Magyarország top mesterei"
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
        toast.success("Sikeresen elküldve! Hamarosan visszahívjuk.");
        insuranceForm.reset();
      },
      onError: () => toast.error("Hiba történt a küldés során."),
    });
  };

  return (
    <div className="flex flex-col w-full">
      {/* ─── 1. HERO SLIDER ────────────────────────────────────── */}
      <HeroSlider />

      {/* Section label */}
      <div className="bg-[#0f1f4a] text-white py-3 text-center">
        <span className="text-xs font-black uppercase tracking-[0.25em] text-[#fbbf24]">
          ✦ &nbsp;Szakmester Kereső&nbsp; ✦
        </span>
      </div>

      {/* ─── 2. HUNGARY MAP + CATEGORIES ──────────────────────── */}
      <HungaryMap />

      {/* ─── 3. AD BANNER (after map) ─────────────────────────── */}
      <div className="container mx-auto px-4 pb-8">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 4. STATISTICS ────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#0f1f4a] via-[#1e3a8a] to-[#0f1f4a] text-white py-12 border-y-4 border-[#f97316]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { value: stats?.totalMasters, label: "Regisztrált mester" },
              { value: stats?.totalJobs, label: "Kiadott munka" },
              { value: stats?.totalViews, label: "Profil megtekintés" },
              { value: stats?.totalCategories, label: "Szakma kategória" },
              { value: stats?.totalCities, label: "Lefedett település" },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="text-4xl md:text-5xl font-black mb-1">
                  {value?.toLocaleString("hu-HU") ?? "..."}
                </span>
                <span className="text-xs text-blue-200 font-semibold uppercase tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 5. MUNKABÖRZE TEASER ─────────────────────────────── */}
      <div
        className="py-14"
        style={{ background: "linear-gradient(180deg, #f8fafc 0%, #fff 100%)" }}
      >
        <div className="container mx-auto px-4">
          {/* Section header */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#f97316]/10 border border-[#f97316]/20 rounded-full px-3 py-1 mb-2">
                <Briefcase className="w-3.5 h-3.5 text-[#f97316]" />
                <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Munkabörze</span>
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Friss munkalehetőségek</h2>
              <p className="text-gray-500 text-sm mt-1">Aktuális megbízások helyi szakemberek számára — 60 km körzetben</p>
            </div>
            <Link href="/munkaborze">
              <Button variant="outline" className="hidden sm:flex border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold">
                Összes munka →
              </Button>
            </Link>
          </div>

          {/* Job cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {jobs.slice(0, 3).map((job) => (
              <Link key={job.id} href={`/munkaborze/${job.id}`}>
                <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-xl transition-all cursor-pointer group hover:border-[#1e3a8a] hover:-translate-y-1 duration-200">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="bg-blue-50 text-[#1e3a8a] text-xs font-bold px-2.5 py-1 rounded-full border border-blue-100">
                      {job.category}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                      <Calendar className="w-3 h-3" />
                      {new Date(job.deadline).toLocaleDateString("hu-HU")}
                    </span>
                  </div>
                  <h3 className="font-black text-gray-900 mb-2 group-hover:text-[#1e3a8a] transition-colors line-clamp-2 text-base">
                    {job.title}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{job.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3 h-3 text-[#f97316]" />
                      {job.city}, {job.county}
                    </span>
                    <span className="flex items-center gap-1 text-[#1e3a8a] font-bold group-hover:gap-2 transition-all">
                      Érdekel <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {jobs.length === 0 && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 border border-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>

          {/* CTA row */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/munkaborze">
              <Button size="lg" className="bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black px-10 h-12 rounded-xl">
                Összes hirdetés megtekintése
              </Button>
            </Link>
            <Link href="/munkaborze">
              <Button size="lg" variant="outline" className="border-[#f97316] text-[#f97316] hover:bg-[#f97316] hover:text-white font-black px-10 h-12 rounded-xl">
                + Munkát hirdetek
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 5b. AD BANNER (after munkabörze) ────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        <AdBanner variant="billboard" />
      </div>

      {/* ─── 6. HOW IT WORKS ──────────────────────────────────── */}
      <HowItWorks />

      {/* ─── 7. CSATLAKOZZ / REGISZTRÁCIÓ CTA ─────────────────── */}
      <div className="py-16 bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-[#f97316]/20 text-[#fbbf24] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Ingyenes regisztráció
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
              Csatlakozz te is!
            </h2>
            <p className="text-blue-200 text-sm max-w-md mx-auto">
              Válaszd ki, melyik csoport illik rád — regisztráció 2 perc alatt kész, teljesen ingyenes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {/* Szakember */}
            <Link href="/regisztracio/mester">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#f97316]">
                <div className="text-5xl mb-4 text-center">🔨</div>
                <h3 className="text-lg font-black text-[#f97316] text-center mb-2">Szakember vagyok</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Villanyszerelő, kőműves, festő vagy más szakiparos — hirdesd magad ingyenesen</p>
                <ul className="space-y-1.5 mb-5">
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Ingyenes alap profil</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Megrendelők megtalálnak</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> TikTok, Instagram link a profilon</li>
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#f97316] text-white font-black text-sm text-center group-hover:bg-[#ea6c0a] transition-colors">
                  Regisztrálok mesterként →
                </div>
              </div>
            </Link>

            {/* Munkakereső */}
            <Link href="/regisztracio/munkas">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#1e3a8a]">
                <div className="text-5xl mb-4 text-center">🔍</div>
                <h3 className="text-lg font-black text-[#1e3a8a] text-center mb-2">Munkát keresek</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Alkalmazottként keresel munkát? Jelenj meg a listán — a cégek megkeresnek téged</p>
                <ul className="space-y-1.5 mb-5">
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Valódi neved titokban marad</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Teljes / részmunkaidős / alkalmi</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Teljesen ingyenes</li>
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#1e3a8a] text-white font-black text-sm text-center group-hover:bg-[#1e40af] transition-colors">
                  Regisztrálok munkakeresőként →
                </div>
              </div>
            </Link>

            {/* Megrendelő */}
            <Link href="/regisztracio/megrendelo">
              <div className="bg-white rounded-3xl p-6 shadow-xl hover:scale-105 transition-transform cursor-pointer group border-2 border-transparent hover:border-[#0f1f4a]">
                <div className="text-5xl mb-4 text-center">📋</div>
                <h3 className="text-lg font-black text-[#0f1f4a] text-center mb-2">Munkát adok fel</h3>
                <p className="text-sm text-gray-600 text-center mb-4">Felújítást, javítást tervezel? Adj fel hirdetést és a szakemberek megkeresnek</p>
                <ul className="space-y-1.5 mb-5">
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Csak nevet és telefont kell megadni</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Szakemberek ajánlatot küldenek</li>
                  <li className="flex items-center gap-2 text-xs text-gray-600"><span className="text-green-500 font-bold">✓</span> Teljesen ingyenes</li>
                </ul>
                <div className="w-full py-2.5 rounded-xl bg-[#0f1f4a] text-white font-black text-sm text-center group-hover:bg-[#1e3a8a] transition-colors">
                  Regisztrálok megrendelőként →
                </div>
              </div>
            </Link>
          </div>

          <p className="text-center text-blue-300 text-sm mt-8">
            Már van fiókod?{" "}
            <Link href="/belepés" className="text-[#fbbf24] font-bold hover:underline">
              Belépés itt →
            </Link>
          </p>
        </div>
      </div>

      {/* ─── 8. TIPPEK ÉS TRÜKKÖK TEASER ─────────────────────── */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
                Tippek &amp; Trükkök
              </div>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Hasznos tanácsok</h2>
              <p className="text-gray-500 text-sm mt-1">Praktikus tudnivalók szakembereknek és megbízóknak</p>
            </div>
            <Link href="/tippek-trukkok">
              <Button variant="outline" className="hidden sm:flex border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold">
                Összes cikk →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIPS.map((tip) => (
              <Link key={tip.title} href="/tippek-trukkok">
                <div className="rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100">
                  {/* Photo header */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={tip.img}
                      alt={tip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    {/* Category pill on photo */}
                    <div className="absolute top-3 left-3">
                      <span className={`bg-gradient-to-r ${tip.color} text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wide shadow`}>
                        {tip.cat}
                      </span>
                    </div>
                    {/* Reading time */}
                    <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                      {tip.mins} perc
                    </div>
                    {/* Emoji badge */}
                    <div className="absolute bottom-3 left-3 text-2xl">{tip.emoji}</div>
                  </div>
                  {/* Text */}
                  <div className="p-5 bg-white">
                    <h3 className="font-black text-gray-900 leading-snug group-hover:text-[#1e3a8a] transition-colors line-clamp-2 mb-3">
                      {tip.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[#1e3a8a] font-bold text-sm">
                      Elolvasom <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link href="/tippek-trukkok">
              <Button size="lg" variant="outline" className="border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold px-10">
                Összes tipp és trükk megtekintése →
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 8. AD BANNER (after tippek) ──────────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        <AdBanner variant="leaderboard" />
      </div>

      {/* ─── 9. TOP MASTERS ───────────────────────────────────── */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#f97316]">Kiemelt mesterek</span>
              <h2 className="text-3xl font-black text-[#0f1f4a] mt-1">Top 6 Szakmester</h2>
            </div>
            <Link href="/szakmesterek">
              <Button variant="outline" className="hidden sm:flex border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold">
                Összes megtekintése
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

      {/* ─── 10. WORK GALLERY ─────────────────────────────────── */}
      <WorkGallery />

      {/* ─── 11. PRICING TABLE ────────────────────────────────── */}
      <PricingTable />

      {/* ─── 11. AD BANNER (before insurance) ────────────────── */}
      <div className="container mx-auto px-4 pb-10">
        {adVisible && <AdBanner variant="leaderboard" />}
      </div>

      {/* ─── 11. INSURANCE — new design ───────────────────────── */}
      <div
        className="relative overflow-hidden py-20"
        style={{ background: "linear-gradient(135deg, #0a1628 0%, #0f1f4a 50%, #112240 100%)" }}
      >
        {/* Background decorative elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full opacity-[0.06]"
            style={{ background: "radial-gradient(circle, #f97316, transparent)" }} />
          <div className="absolute bottom-0 right-20 w-96 h-96 rounded-full opacity-[0.05]"
            style={{ background: "radial-gradient(circle, #fbbf24, transparent)" }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">

          {/* Section label */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-2 border border-[#fbbf24]/30 bg-[#fbbf24]/10 rounded-full px-4 py-1.5">
              <Shield className="w-4 h-4 text-[#fbbf24]" />
              <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Biztosítási Partner</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center max-w-6xl mx-auto">

            {/* LEFT — content */}
            <div className="text-white">
              <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                Védett szakember =<br />
                <span className="text-[#fbbf24]">sikeres vállalkozás</span>
              </h2>
              <p className="text-blue-200 text-base leading-relaxed mb-10 max-w-md">
                Felelősségbiztosítás nélkül minden munkánál kockára teszi az egész vállalkozását. Partnereinkkel 24 órán belül megtaláljuk a legjobb ajánlatot.
              </p>

              {/* 3 steps */}
              <div className="flex flex-col gap-4 mb-10">
                {[
                  { step: "01", title: "Töltse ki az űrlapot", sub: "Mindössze 2 perc — név és telefonszám elég", color: "#f97316" },
                  { step: "02", title: "Visszahívjuk 24 órán belül", sub: "Tapasztalt biztosítási tanácsadónk keresi fel", color: "#fbbf24" },
                  { step: "03", title: "Személyre szabott ajánlat", sub: "Több biztosítótól összehasonlítva, díjmentesen", color: "#34d399" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 text-white"
                      style={{ background: `${s.color}25`, border: `1px solid ${s.color}40`, color: s.color }}
                    >
                      {s.step}
                    </div>
                    <div>
                      <div className="font-black text-white text-sm">{s.title}</div>
                      <div className="text-blue-300 text-xs mt-0.5">{s.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Insurance type chips */}
              <div className="flex flex-wrap gap-2">
                {INSURANCE_ITEMS.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-1.5 bg-white/8 border border-white/15 px-3 py-1.5 rounded-full text-xs font-semibold text-blue-100 hover:bg-white/15 transition-colors">
                    <Icon className="w-3.5 h-3.5 text-[#fbbf24]" />
                    {label}
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — form card */}
            <div>
              <div
                className="rounded-3xl p-8 shadow-2xl border"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  backdropFilter: "blur(20px)",
                  borderColor: "rgba(255,255,255,0.12)",
                }}
              >
                {insuranceMutation.isSuccess ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-400/30 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2">Megkaptuk a kérését!</h3>
                    <p className="text-blue-200 text-sm">Kollégánk 24 órán belül visszahívja a megadott telefonszámon.</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h3 className="text-2xl font-black text-white mb-1">Ingyenes ajánlatot kérek</h3>
                      <p className="text-blue-300 text-sm">Visszahívjuk — Ön nem kötelezi el magát semmire.</p>
                    </div>

                    <Form {...insuranceForm}>
                      <form onSubmit={insuranceForm.handleSubmit(onInsuranceSubmit)} className="space-y-4">
                        <FormField control={insuranceForm.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">Teljes neve</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Kovács János"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={insuranceForm.control} name="phone" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">Telefonszám</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="+36 30 123 4567"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={insuranceForm.control} name="email" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-blue-200 text-xs font-bold uppercase tracking-wide">E-mail <span className="text-white/30 font-normal normal-case">(opcionális)</span></FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="email"
                                placeholder="pelda@email.hu"
                                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-[#f97316] focus:ring-[#f97316]/20 rounded-xl"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button
                          type="submit"
                          className="w-full h-13 text-base font-black rounded-xl mt-2 text-white shadow-lg shadow-orange-900/30"
                          style={{ background: "linear-gradient(135deg, #f97316, #ea6c0a)", height: "52px" }}
                          disabled={insuranceMutation.isPending}
                        >
                          {insuranceMutation.isPending ? "Küldés..." : "🛡️  Ingyenes ajánlatot kérek"}
                        </Button>
                        <p className="text-center text-blue-400 text-xs">
                          Adatait bizalmasan kezeljük — nem adjuk át harmadik félnek.
                        </p>
                      </form>
                    </Form>
                  </>
                )}
              </div>

              {/* Trust strip below card */}
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { val: "15+", label: "biztosítótársaság" },
                  { val: "24h", label: "visszahívás" },
                  { val: "100%", label: "díjmentes" },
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

      {/* ─── 12. ADVERTISER GRID ──────────────────────────────── */}
      <AdvertiserGrid />

      {/* ─── 13. TRUST BAR ────────────────────────────────────── */}
      <div className="bg-[#0f1f4a] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {[
              { icon: <Star className="w-5 h-5 text-[#fbbf24]" />, text: "4.8/5 értékelés" },
              { icon: <Shield className="w-5 h-5 text-[#f97316]" />, text: "100% ellenőrzött" },
              { icon: <CheckCircle className="w-5 h-5 text-green-400" />, text: "Garantált minőség" },
              { icon: <Lightbulb className="w-5 h-5 text-yellow-300" />, text: "Magyar fejlesztés" },
              { icon: <Hammer className="w-5 h-5 text-blue-300" />, text: "50.000+ befejezett munka" },
              { icon: <Wrench className="w-5 h-5 text-purple-300" />, text: "74+ szakma kategória" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm font-semibold text-white/80">
                {icon}
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <FloatingAd />
    </div>
  );
}
