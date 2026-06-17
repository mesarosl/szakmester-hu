import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListJobSeekers, useCreateJobSeeker, getListJobSeekersQueryKey } from "@workspace/api-client-react";
import { useSeo } from "@/hooks/useSeo";
import {
  Search, MapPin, Phone, Mail, Briefcase, X,
  ChevronDown, CheckCircle, Users, PlusCircle, ChevronRight, Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { MUNKAKERESO_SPECIALTIES as SPECIALTIES_LIST, MUNKAKERESO_EMOJI_MAP as SPECIALTY_EMOJIS } from "@/lib/categories";
import { ShareButtons } from "@/components/shared/ShareButtons";

const HUNGARIAN_COUNTIES = [
  "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
  "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
  "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
];

const SPECIALTIES = SPECIALTIES_LIST;

const STEPS = ["Fiók", "Születési év", "Tapasztalat", "Elérhetőség"];

const currentYear = new Date().getFullYear();

export function MunkatKeresok() {
  useSeo({
    title: "Munkát keresők – szakmester.hu | Ingyenes munkakeresői hirdetések",
    description: "Munkát keresők listája Magyarország minden városából és falujából. Kőműves, villanyszerelő, festő, takarító, segédmunkás és számos más szakma. Regisztrálj ingyen, jelenj meg Budapesten, Debrecenben, Győrben, Pécsen és minden más városban!",
    keywords: "munkát keresők, álláskeresők szakemberek, kőműves munkát keres, villanyszerelő állás, festő munkát keres, szakmunka keresés, szakmester.hu munkakeresők, Magyarország munkakeresők, Budapest munkát keres, Debrecen szakember, Győr munkás, Pécs szakember, Miskolc munkakereső, Szeged munkás, Veszprém szakember, Kecskemét, Nyíregyháza, Szombathely, Eger, Zalaegerszeg munkát keres",
    canonical: "/munkat-keresok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Munkát kereső szakemberek – szakmester.hu",
      "description": "Magyarország legtöbb munkakeresői hirdetése: kőművesektől takarítókig, minden városból. Közvetlen kapcsolat munkáltatókkal.",
      "url": "https://www.szakmester.hu/munkat-keresok",
      "publisher": {
        "@type": "Organization",
        "name": "szakmester.hu",
        "telephone": "+36306547123",
        "email": "info@szakmester.hu",
        "url": "https://www.szakmester.hu"
      },
      "mainEntity": {
        "@type": "ItemList",
        "name": "Munkát kereső szakemberek Magyarországon",
        "description": "Regisztrált munkakeresők listája minden magyar városból és faluból",
        "numberOfItems": 296
      }
    }
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  /* ── Filter state ── */
  const [countyFilter, setCountyFilter] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  /* ── Card reveal state ── */
  const [revealedCard, setRevealedCard] = useState<number | null>(null);

  /* ── Modal state ── */
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(0);

  /* ── Form state ── */
  const emptyForm = {
    name: "", county: "", city: "",
    birthYear: "", specialty: "", workHistory: "",
    phone: "", email: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  /* ── Data ── */
  const queryParams = {
    ...(countyFilter ? { county: countyFilter } : {}),
    ...(specialtyFilter ? { specialty: specialtyFilter } : {}),
    ...(searchTerm ? { search: searchTerm } : {}),
  };
  const { data: seekers = [], isLoading } = useListJobSeekers(queryParams);

  const mutation = useCreateJobSeeker({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJobSeekersQueryKey() });
        setShowModal(false);
        setStep(0);
        setForm(emptyForm);
        toast({ title: "✅ Profil létrehozva!", description: "Hirdetése azonnal megjelent a listában." });
      },
      onError: () => {
        toast({ title: "Hiba", description: "Nem sikerült a regisztráció. Próbálja újra!", variant: "destructive" });
      },
    },
  });

  /* ── Validation per step ── */
  function validateStep(): Record<string, string> {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = "Név megadása kötelező";
      if (!form.county) e.county = "Megye kiválasztása kötelező";
      if (!form.city.trim()) e.city = "Város megadása kötelező";
    }
    if (step === 1) {
      const by = Number(form.birthYear);
      if (!form.birthYear || isNaN(by) || by < 1940 || by > currentYear - 16)
        e.birthYear = "Érvényes születési év szükséges (pl. 1985)";
    }
    if (step === 2) {
      if (!form.specialty) e.specialty = "Szakterület kiválasztása kötelező";
      if (!form.workHistory.trim() || form.workHistory.trim().length < 20)
        e.workHistory = "Legalább 20 karakter szükséges";
    }
    if (step === 3) {
      if (!form.phone.trim() && !form.email.trim())
        e.contact = "Telefonszám vagy email cím szükséges";
    }
    return e;
  }

  function handleNext(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateStep();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    if (step < 3) {
      setStep(step + 1);
    } else {
      mutation.mutate({
        data: {
          name: form.name.trim(),
          county: form.county,
          city: form.city.trim(),
          birthYear: Number(form.birthYear),
          specialty: form.specialty,
          workHistory: form.workHistory.trim(),
          phone: form.phone.trim() || undefined,
          email: form.email.trim() || undefined,
        },
      });
    }
  }

  function openModal() {
    setForm(emptyForm);
    setFormErrors({});
    setStep(0);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setStep(0);
    setForm(emptyForm);
    setFormErrors({});
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden bg-[#0f1f4a] text-white py-12 px-4">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-10">

            {/* LEFT: szöveg */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
                <Briefcase className="w-3.5 h-3.5" /> Munkaerő portál
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                Munkát kereső <span className="text-[#f97316]">szakemberek</span>
              </h1>
              <p className="text-blue-200 text-base max-w-xl mb-6">
                Regisztrált munkakeresők listája megye szerint — egyetemistától az ácson, varrónyőn, asztalon, programozón át a marketingesig. Vegye fel velük a kapcsolatot közvetlenül.
              </p>
              <button
                onClick={openModal}
                className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/25 text-base hover:scale-105"
              >
                <PlusCircle className="w-5 h-5" /> Regisztrálok munkát keresőként
              </button>

              {/* Stats */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 mt-8 pt-6 border-t border-white/10">
                <div className="text-center">
                  <div className="text-2xl font-black text-[#f97316]">{seekers.length}</div>
                  <div className="text-blue-200 text-xs mt-0.5">Aktív profil</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-[#fbbf24]">{HUNGARIAN_COUNTIES.length}</div>
                  <div className="text-blue-200 text-xs mt-0.5">Megye</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-white">{SPECIALTIES.length - 1}</div>
                  <div className="text-blue-200 text-xs mt-0.5">Szakterület</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-green-400">Ingyenes</div>
                  <div className="text-blue-200 text-xs mt-0.5">Regisztráció</div>
                </div>
              </div>
            </div>

            {/* RIGHT: fotó kollázs — Magyar munkások */}
            <div className="shrink-0 w-full lg:w-[420px]">
              {/* Kollázs fejléc */}
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-white/20" />
                <span className="text-white/50 text-[10px] uppercase tracking-widest font-bold">Ők keresnek nálunk munkát</span>
                <div className="h-px flex-1 bg-white/20" />
              </div>

              {/* 2+1 képes rács */}
              <div className="grid grid-cols-2 gap-2">
                {/* Bal felső — nagy, 2 sor magas */}
                <div className="row-span-2 rounded-2xl overflow-hidden relative h-[220px] lg:h-[260px]">
                  <img
                    src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=80"
                    alt="Ács szakember"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <span className="bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold px-2 py-1 rounded-lg">🪚 Ács / Épületes</span>
                  </div>
                </div>

                {/* Jobb felső */}
                <div className="rounded-2xl overflow-hidden relative h-[125px] lg:h-[126px]">
                  <img
                    src="https://images.unsplash.com/photo-1571171637578-41bc2dd41cd2?auto=format&fit=crop&w=400&q=80"
                    alt="Programozó"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-2 left-2">
                    <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">💻 Informatikus</span>
                  </div>
                </div>

                {/* Jobb alsó */}
                <div className="rounded-2xl overflow-hidden relative h-[125px] lg:h-[126px]">
                  <img
                    src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80"
                    alt="Varrónő"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-2 left-2">
                    <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-lg">🧵 Varrónő</span>
                  </div>
                </div>
              </div>

              {/* Egyéb szakma badge-ek */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {["🎓 Egyetemista", "🪵 Asztalos", "📢 Marketinges", "🛋️ Bútorszerelő", "🌿 Kertész", "🍽️ Felszolgáló"].map((tag) => (
                  <span key={tag} className="bg-white/10 border border-white/20 text-white/80 text-[11px] px-2.5 py-1 rounded-full font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── 4 oszlopos Google hirdetés blokk ── */}
      <div className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="container mx-auto">
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold text-center mb-3">Hirdetés</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { emoji: "🏗️", title: "Munkások keresve", sub: "Hirdetőknek ideális felület", cta: "Részletek" },
              { emoji: "📋", title: "Állásajánlat feladás", sub: "Célzott szakember elérés", cta: "Megtudom" },
              { emoji: "💼", title: "Toborzási csomag", sub: "Google kampány szakembereknek", cta: "Ajánlat" },
              { emoji: "🎯", title: "Hirdessen itt!", sub: "50 000+ látogató / hó", cta: "Kapcsolat" },
            ].map((ad) => (
              <a
                key={ad.title}
                href="mailto:info@szakmester.hu?subject=Hirdetési érdeklődés"
                className="group flex items-center gap-3 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-[#f97316]/40 rounded-xl px-4 py-3 transition-all"
              >
                <span className="text-2xl shrink-0">{ad.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-gray-900 leading-tight group-hover:text-[#f97316] transition-colors">{ad.title}</p>
                  <p className="text-[10px] text-gray-500 leading-tight mt-0.5">{ad.sub}</p>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-[#f97316] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{ad.cta} →</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-[var(--navbar-height,120px)] z-10">
        <div className="container mx-auto px-4 py-3 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Keresés leírásban, szakterületben..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-sm"
            />
          </div>
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Összes megye</option>
              {HUNGARIAN_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <div className="relative min-w-[160px]">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Összes szakterület</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{SPECIALTY_EMOJIS[s]} {s}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          {(countyFilter || specialtyFilter || searchTerm) && (
            <button
              onClick={() => { setCountyFilter(""); setSpecialtyFilter(""); setSearchTerm(""); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors px-3 py-2 rounded-md hover:bg-red-50"
            >
              <X className="w-3.5 h-3.5" /> Törlés
            </button>
          )}
          <div className="ml-auto text-sm text-gray-400 hidden sm:block">
            {isLoading ? "Betöltés..." : `${seekers.length} profil`}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Loading skeletons ── */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-3" />
                <div className="h-3 bg-gray-100 rounded mb-2 w-full" />
                <div className="h-3 bg-gray-100 rounded w-5/6 mb-4" />
                <div className="h-9 bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {/* ── Empty ── */}
        {!isLoading && seekers.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-black text-gray-700 mb-2">
              {countyFilter || specialtyFilter || searchTerm
                ? "Nincs találat a szűrőkre"
                : "Még nincs regisztrált munkakereső"}
            </h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
              {countyFilter || specialtyFilter || searchTerm
                ? "Próbáljon más feltételekkel keresni."
                : "Legyen Ön az első! Ingyenes regisztrációval azonnal megjelenik."}
            </p>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] text-white font-black px-6 py-3 rounded-xl hover:bg-[#ea6c0a] transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Regisztrálok most
            </button>
          </div>
        )}

        {/* ── Cards grid ── */}
        {!isLoading && seekers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {seekers.map((s) => {
              const emoji = SPECIALTY_EMOJIS[s.specialty] ?? "💼";
              const revealed = revealedCard === s.id;
              return (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  {/* Top accent */}
                  <div className="h-1.5 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a]" />

                  <div className="p-4 flex flex-col flex-1 gap-3">
                    {/* Logo + location row */}
                    <div className="flex items-center gap-2">
                      <div className="shrink-0 bg-[#0f1f4a] rounded-lg px-2 py-1 flex flex-col items-center leading-none border border-[#1e3a8a]">
                        <span className="text-[#f97316] font-black text-[11px] tracking-tight uppercase">SZAK</span>
                        <span className="text-white font-black text-[9px] tracking-tight uppercase">MESTER</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-xs font-bold text-gray-700 truncate">
                          <MapPin className="w-3 h-3 text-[#f97316] shrink-0" />
                          <span className="truncate">{s.city}, {s.county}</span>
                        </div>
                        <div className="text-[11px] text-[#1e3a8a] font-semibold mt-0.5">{s.specialty}</div>
                      </div>
                    </div>

                    {/* Short description */}
                    <p className="text-gray-600 text-xs leading-relaxed line-clamp-4 flex-1">
                      {s.workHistory}
                    </p>

                    {/* Contact area */}
                    {!revealed ? (
                      <button
                        onClick={() => setRevealedCard(s.id)}
                        className="mt-auto flex items-center justify-center gap-1.5 w-full bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> Kapcsolat mutatása
                      </button>
                    ) : (
                      <div className="mt-auto flex flex-col gap-1.5">
                        {s.phone && (
                          <a
                            href={`tel:${s.phone}`}
                            className="flex items-center justify-center gap-1.5 bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" /> {s.phone}
                          </a>
                        )}
                        {s.email && (
                          <a
                            href={`mailto:${s.email}`}
                            className="flex items-center justify-center gap-1.5 border border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" /> Email küldése
                          </a>
                        )}
                        {!s.phone && !s.email && (
                          <div className="text-center text-gray-400 text-[11px] py-1.5">Kapcsolat nem megadva</div>
                        )}
                      </div>
                    )}

                    {/* Megosztás */}
                    <div className="border-t border-gray-100 pt-3 mt-1">
                      <ShareButtons
                        title={`${s.name} – ${s.specialty} szakember munkát keres`}
                        text={`${s.specialty} | ${s.city}, ${s.county} | ${s.workHistory.slice(0, 120)}${s.workHistory.length > 120 ? "…" : ""}`}
                        phone={s.phone ?? undefined}
                        url={typeof window !== "undefined" ? `${window.location.origin}/szakmester/munkat-keresok` : "https://szakmester.hu/munkat-keresok"}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── CTA bottom ── */}
        {!isLoading && seekers.length > 0 && (
          <div
            className="mt-12 rounded-3xl p-8 text-white text-center"
            style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
          >
            <div className="text-4xl mb-3">👷</div>
            <h3 className="text-2xl font-black mb-2">Ön is munkát keres?</h3>
            <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
              Ingyenes regisztrációval megjelenik a listán. A munkaadók közvetlenül keresik meg Önt.
            </p>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all text-base shadow-lg shadow-orange-500/25"
            >
              <PlusCircle className="w-5 h-5" /> Ingyenes regisztráció
            </button>
          </div>
        )}
      </div>

      {/* ── Registration Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-black text-white">Munkakeresői profil</h2>
                <button onClick={closeModal} className="text-white/60 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {/* Step indicators */}
              <div className="flex items-center gap-1">
                {STEPS.map((label, i) => (
                  <div key={i} className="flex items-center gap-1 flex-1">
                    <div className={`flex items-center gap-1.5 ${i <= step ? "text-white" : "text-white/40"}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                        i < step ? "bg-green-400 text-white" :
                        i === step ? "bg-[#f97316] text-white" :
                        "bg-white/20 text-white/50"
                      }`}>
                        {i < step ? "✓" : i + 1}
                      </div>
                      <span className="text-[10px] font-bold hidden sm:inline whitespace-nowrap">{label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`h-0.5 flex-1 mx-1 rounded ${i < step ? "bg-green-400" : "bg-white/20"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleNext} className="p-6">

              {/* ── Step 0: Fiók (ki Ön?) ── */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">👤</div>
                    <h3 className="font-black text-gray-900 text-lg">Regisztráljon vagy lépjen be</h3>
                    <p className="text-gray-500 text-sm mt-1">Adja meg nevét és lakhelyét</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Teljes neve *</label>
                    <Input
                      placeholder="pl. Kovács János"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={formErrors.name ? "border-red-400" : ""}
                      autoFocus
                    />
                    {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Megye *</label>
                      <div className="relative">
                        <select
                          value={form.county}
                          onChange={(e) => setForm({ ...form, county: e.target.value })}
                          className={`w-full h-10 pl-3 pr-7 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.county ? "border-red-400" : "border-gray-200"}`}
                        >
                          <option value="">Válasszon...</option>
                          {HUNGARIAN_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      </div>
                      {formErrors.county && <p className="text-red-500 text-xs mt-1">{formErrors.county}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Város *</label>
                      <Input
                        placeholder="pl. Pécs"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className={formErrors.city ? "border-red-400" : ""}
                      />
                      {formErrors.city && <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 1: Születési év ── */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">🎂</div>
                    <h3 className="font-black text-gray-900 text-lg">Születési adatok</h3>
                    <p className="text-gray-500 text-sm mt-1">A listán csak a születési <strong>év</strong> jelenik meg</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Születési év *</label>
                    <Input
                      type="number"
                      placeholder="pl. 1985"
                      min={1940}
                      max={currentYear - 16}
                      value={form.birthYear}
                      onChange={(e) => setForm({ ...form, birthYear: e.target.value })}
                      className={`text-lg text-center font-black ${formErrors.birthYear ? "border-red-400" : ""}`}
                      autoFocus
                    />
                    {formErrors.birthYear && <p className="text-red-500 text-xs mt-1">{formErrors.birthYear}</p>}
                    <p className="text-gray-400 text-xs mt-2 text-center">
                      A hirdetésen az év alapján kiszámolt kor nem jelenik meg — csak a megye, város és leírás látható.
                    </p>
                  </div>
                </div>
              )}

              {/* ── Step 2: Tapasztalat ── */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">🔨</div>
                    <h3 className="font-black text-gray-900 text-lg">Mivel foglalkozott eddig?</h3>
                    <p className="text-gray-500 text-sm mt-1">Ez jelenik meg a hirdetésen</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Szakterület *</label>
                    <div className="relative">
                      <select
                        value={form.specialty}
                        onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                        className={`w-full h-10 pl-3 pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.specialty ? "border-red-400" : "border-gray-200"}`}
                      >
                        <option value="">Válasszon szakterületet...</option>
                        {SPECIALTIES.map((s) => <option key={s} value={s}>{SPECIALTY_EMOJIS[s]} {s}</option>)}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {formErrors.specialty && <p className="text-red-500 text-xs mt-1">{formErrors.specialty}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">
                      Rövid leírás <span className="text-gray-400 font-normal">(min. 20 karakter)</span> *
                    </label>
                    <textarea
                      rows={4}
                      placeholder="pl. 8 éve dolgozom kőművesként Pécs és környékén. Lakásfelújítások, burkolás, vakolás. Azonnali munkakezdés."
                      value={form.workHistory}
                      onChange={(e) => setForm({ ...form, workHistory: e.target.value })}
                      autoFocus
                      className={`w-full px-3 py-2.5 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.workHistory ? "border-red-400" : "border-gray-200"}`}
                    />
                    <div className="flex justify-between mt-0.5">
                      {formErrors.workHistory
                        ? <p className="text-red-500 text-xs">{formErrors.workHistory}</p>
                        : <span />}
                      <span className="text-xs text-gray-400">{form.workHistory.length} kar.</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 3: Elérhetőség ── */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">📱</div>
                    <h3 className="font-black text-gray-900 text-lg">Elérhetőség</h3>
                    <p className="text-gray-500 text-sm mt-1">A hirdetésen nem jelenik meg — csak ha valaki rákattint a "Kapcsolat mutatása" gombra</p>
                  </div>
                  {formErrors.contact && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">
                      {formErrors.contact}
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Telefonszám</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="tel"
                        placeholder="+36 30 123 4567"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="pl-9"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-300 text-sm">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="font-semibold text-gray-400 text-xs">VAGY</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Email cím</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="email"
                        placeholder="email@pelda.hu"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex gap-2 text-xs text-blue-700">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                    <span>Az elérhetőség csak akkor látható, ha valaki rákattint a "Kapcsolat mutatása" gombra.</span>
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div className={`flex gap-3 mt-6 ${step > 0 ? "justify-between" : "justify-end"}`}>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => { setStep(step - 1); setFormErrors({}); }}
                    className="px-5 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold text-sm rounded-xl transition-colors"
                  >
                    ← Vissza
                  </button>
                )}
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="flex-1 sm:flex-none sm:min-w-[140px] bg-[#f97316] hover:bg-[#ea6c0a] disabled:opacity-60 text-white font-black py-2.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {mutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Feltöltés...
                    </span>
                  ) : step < 3 ? (
                    <>Tovább <ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <><Users className="w-4 h-4" /> Profil közzététele</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
