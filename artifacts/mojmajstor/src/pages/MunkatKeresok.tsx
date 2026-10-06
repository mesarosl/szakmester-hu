import { useEffect, useState } from "react";
import { useListJobSeekers } from "@workspace/api-client-react";
import { useSeo } from "@/hooks/useSeo";
import {
  Search, MapPin, Phone, Mail, Briefcase, X,
  ChevronDown, CheckCircle, Users, PlusCircle, ChevronRight, Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CATEGORY_GROUPS, MUNKAKERESO_SPECIALTIES as SPECIALTIES_LIST } from "@/lib/worker-professions";
import { ShareButtons } from "@/components/shared/ShareButtons";
import { getMojMajstorCountry, WORK_SUBMISSION_COPY } from "@/lib/country";

const SPECIALTIES = SPECIALTIES_LIST;
const getCategoryIconIdByLabel = (label: string) =>
  CATEGORY_GROUPS.flatMap((group) => group.items).find((item) => item.label === label)?.id;
type SubcategoryOption = { parentCategory: string; specialty: string; name: string };

const STEPS = ["Fiók", "Születési év", "Tapasztalat", "Elérhetőség"];

const currentYear = new Date().getFullYear();

export function MunkatKeresok() {
  useSeo({
    title: "Tražitelji posla – mojmajstor.eu | Besplatni oglasi za tražitelje",
    description: "Lista tražitelja posla iz svakog grada Hrvatske i Balkana. Zidar, električar, soboslikar, čistač, pomoćni radnik i mnoge druge struke. Registriraj se besplatno, pojavi se u Zagrebu, Splitu, Rijeci, Osijeku i svim ostalim gradovima!",
    keywords: "tražitelji posla, dobri majstori, top majstori, vješti majstori, jeftini majstori, majstor posao, majstori Hrvatska, pouzdani majstori, traženje posla majstori, zidar posao, električar oglas, soboslikar posao, čišćenje oglas, pomoćni radnik posao, traženje majstor rada, mojmajstor.eu tražitelji, Hrvatska tražitelji, Zagreb tražitelj, Split majstor, Rijeka radnik, Osijek majstor, Zadar tražitelj",
    canonical: "/trazitelji-posla",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Tražitelji posla – mojmajstor.eu",
      "description": "Najveća baza tražitelja posla na Balkanu: od zidara do čistača, iz svakog grada. Direktan kontakt s poslodavcima.",
      "url": "https://www.mojmajstor.eu/trazitelji-posla",
      "publisher": {
        "@type": "Organization",
        "name": "mojmajstor.eu",
        "telephone": "+38512345678",
        "email": "info@mojmajstor.eu",
        "url": "https://www.mojmajstor.eu"
      },
      "mainEntity": {
        "@type": "ItemList",
        "name": "Tražitelji posla na Balkanu",
        "description": "Lista registriranih tražitelja posla iz svakog grada",
        "numberOfItems": 296
      }
    }
  });

  const { toast } = useToast();
  const submissionCopy = WORK_SUBMISSION_COPY[getMojMajstorCountry()];

  /* ── Filter state ── */
  const [countyFilter, setCountyFilter] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  /* ── Card reveal state ── */
  const [revealedCard, setRevealedCard] = useState<number | null>(null);

  /* ── Modal state ── */
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subcategoryOptions, setSubcategoryOptions] = useState<SubcategoryOption[]>([]);
  const [subcategoryLoading, setSubcategoryLoading] = useState(true);
  const [subcategoryLoadError, setSubcategoryLoadError] = useState("");

  /* ── Form state ── */
  const emptyForm = {
    name: "", county: "", city: "",
    birthYear: "", parentCategory: "", specialty: "", subcategory: "", workHistory: "",
    phone: "", email: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const specialtyFilterIconId = getCategoryIconIdByLabel(specialtyFilter);
  const formSpecialtyIconId = getCategoryIconIdByLabel(form.specialty);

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

  /* ── Data ── */
  const queryParams = {
    ...(countyFilter ? { county: countyFilter } : {}),
    ...(specialtyFilter ? { specialty: specialtyFilter } : {}),
    ...(searchTerm ? { search: searchTerm } : {}),
  };
  const { data: seekers = [], isLoading } = useListJobSeekers(queryParams);

  /* ── Validation per step ── */
  function validateStep(): Record<string, string> {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = "Név megadása kötelező";
      if (!form.county.trim()) e.county = "Unesite regiju";
      if (!form.city.trim()) e.city = "Város megadása kötelező";
    }
    if (step === 1) {
      const by = Number(form.birthYear);
      if (!form.birthYear || isNaN(by) || by < 1940 || by > currentYear - 16)
        e.birthYear = "Érvényes születési év szükséges (pl. 1985)";
    }
    if (step === 2) {
      if (!form.parentCategory) e.parentCategory = "Odaberite glavnu kategoriju";
      if (!form.specialty) e.specialty = "Odaberite specifičnu struku";
      if (!form.workHistory.trim() || form.workHistory.trim().length < 30)
        e.workHistory = "Unesite konkretno iskustvo (najmanje 30 znakova)";
    }
    if (step === 3) {
      if (!form.phone.trim() && !form.email.trim())
        e.contact = "Telefonszám vagy email cím szükséges";
    }
    return e;
  }

  async function handleNext(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateStep();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    if (step < 3) {
      setStep(step + 1);
    } else {
      setIsSubmitting(true);
      try {
        const response = await fetch("/php/submit.php?type=seeker", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
          country: getMojMajstorCountry(),
          name: form.name.trim(),
          county: form.county,
          city: form.city.trim(),
          birthYear: Number(form.birthYear),
          parentCategory: form.parentCategory,
          specialty: form.specialty,
          subcategory: form.subcategory || undefined,
          workHistory: form.workHistory.trim(),
          phone: form.phone.trim() || undefined,
          email: form.email.trim() || undefined,
          }),
        });
        if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
          throw new Error("Submission endpoint returned an unexpected response. Profile submission was not confirmed.");
        }
        const result = await response.json() as { ok?: boolean; status?: string; error?: string };
        if (!response.ok || !result.ok || result.status !== "pending") {
          throw new Error(result.error ?? "Slanje nije uspjelo. Pokušajte ponovno.");
        }
        setShowModal(false);
        setStep(0);
        setForm(emptyForm);
        toast({ title: "Poslano na pregled", description: submissionCopy.pending });
      } catch (error) {
        toast({
          title: "Slanje nije potvrđeno",
          description: error instanceof Error ? error.message : "Pokušajte ponovno.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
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
      {/* ── Hero — fotó háttér sok arccal ── */}
      <div className="relative overflow-hidden text-white py-16 px-4 min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80"
            alt="Tražitelji posla"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#0f1f4a]/78" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        </div>
        <div className="container mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            <Briefcase className="w-3.5 h-3.5" /> Munkaerő portál
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            Tražitelji <span className="text-[#f97316]">posla</span>
          </h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-8">
            Lista registriranih tražitelja posla prema županiji. Kontaktirajte ih telefonom ili emailom.
          </p>
          <button
            onClick={openModal}
            className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/25 text-base hover:scale-105"
          >
            <PlusCircle className="w-5 h-5" /> Registriram se kao tražitelj posla
          </button>
          <div className="flex flex-wrap justify-center gap-8 mt-10 pt-8 border-t border-white/10">
            <div className="text-center">
              <div className="text-3xl font-black text-[#f97316]">{seekers.length}</div>
              <div className="text-blue-200 text-sm mt-0.5">Aktív profil</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-[#fbbf24]">6</div>
              <div className="text-blue-200 text-sm mt-0.5">Zemalja</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-white">{SPECIALTIES.length - 1}</div>
              <div className="text-blue-200 text-sm mt-0.5">Szakterület</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-green-400">Besplatno</div>
              <div className="text-blue-200 text-sm mt-0.5">Registracija</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-[var(--navbar-height,120px)] z-10">
        <div className="container mx-auto px-4 py-3 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Pretraži u opisu, struci..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-sm"
            />
          </div>
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <Input
              placeholder={submissionCopy.region}
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              className="pl-9 h-10 text-sm"
            />
          </div>
          <div className="relative min-w-[160px]">
            {specialtyFilterIconId
              ? <CategoryIcon id={specialtyFilterIconId} size={18} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              : <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />}
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Összes szakterület</option>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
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
            {isLoading ? "Učitavam..." : `${seekers.length} profila`}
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
                ? "Nema rezultata za filtere"
                : "Još nema registriranih tražitelja"}
            </h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
              {countyFilter || specialtyFilter || searchTerm
                ? "Próbáljon más feltételekkel keresni."
                : "Budite prvi! Besplatnom registracijom odmah ste vidljivi."}
            </p>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] text-white font-black px-6 py-3 rounded-xl hover:bg-[#ea6c0a] transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Registriram se sada
            </button>
          </div>
        )}

        {/* ── Cards grid ── */}
        {!isLoading && seekers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {seekers.flatMap((s, idx) => {
              const worker = s as typeof s & { parentCategory?: string; subcategory?: string };
              const revealed = revealedCard === s.id;
              const card = (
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
                        <div className="text-[11px] text-[#1e3a8a] font-semibold mt-0.5">
                          {worker.parentCategory ? `${worker.parentCategory} · ` : ""}{s.specialty}
                        </div>
                        {worker.subcategory && <div className="text-[11px] text-gray-500">↳ {worker.subcategory}</div>}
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
                        title={`${s.name} – ${s.specialty} majstor traži posao`}
                        text={`${worker.parentCategory ? `${worker.parentCategory} · ` : ""}${s.specialty}${worker.subcategory ? ` · ${worker.subcategory}` : ""} | ${s.city}, ${s.county} | ${s.workHistory.slice(0, 120)}${s.workHistory.length > 120 ? "…" : ""}`}
                        phone={s.phone ?? undefined}
                        url={typeof window !== "undefined" ? `${window.location.origin}/trazitelji-posla` : "https://mojmajstor.eu/trazitelji-posla"}
                      />
                    </div>
                  </div>
                </div>
              );
              const nodes: React.ReactNode[] = [card];
              if ((idx + 1) % 8 === 0) {
                nodes.push(
                  <div key={`ad-${idx}`} className="col-span-full border border-[#f97316]/25 bg-orange-50 rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-10 h-10 rounded-xl bg-[#f97316]/20 border border-[#f97316]/40 flex items-center justify-center text-xl">🎯</div>
                      <div>
                        <p className="font-black text-gray-900 text-sm">Oglašavajte među tražiteljima posla!</p>
                        <p className="text-[#f97316] text-xs font-bold">Google Ads partnerfelület</p>
                      </div>
                    </div>
                    <div className="flex-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> 50 000+ látogató / hó</span>
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> Célzott helyi elérés</span>
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> Szakember-célcsoport</span>
                    </div>
                    <a href="mailto:info@mojmajstor.eu?subject=Oglasi ajánlatkérés" className="shrink-0 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2.5 rounded-xl text-xs transition-all hover:scale-105 whitespace-nowrap">Zatraži ponudu →</a>
                  </div>
                );
              }
              return nodes;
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
            <h3 className="text-2xl font-black mb-2">I vi tražite posao?</h3>
            <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
              Besplatnom registracijom pojavite se na listi. Poslodavci će vas direktno kontaktirati.
            </p>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all text-base shadow-lg shadow-orange-500/25"
            >
              <PlusCircle className="w-5 h-5" /> Besplatna registracija
            </button>
          </div>
        )}
      </div>

      {/* ── 4 oszlopos hirdetés — oldal alján ── */}
      <div className="bg-white border-t border-gray-100 py-5 px-4">
        <div className="container mx-auto">
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold text-center mb-3">Oglas</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { emoji: "🏗️", title: "Munkások keresve", sub: "Hirdetőknek ideális felület" },
              { emoji: "📋", title: "Objava oglasa za posao", sub: "Ciljani doseg majstora" },
              { emoji: "💼", title: "Toborzási csomag", sub: "Google kampány — helyi célzás" },
              { emoji: "🎯", title: "Hirdessen itt!", sub: "50 000+ látogató / hó" },
            ].map((ad) => (
              <a
                key={ad.title}
                href="mailto:info@mojmajstor.eu?subject=Oglasi érdeklődés"
                className="group flex items-center gap-3 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-[#f97316]/40 rounded-xl px-4 py-3 transition-all"
              >
                <span className="text-xl shrink-0">{ad.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-black text-gray-900 leading-tight group-hover:text-[#f97316] transition-colors">{ad.title}</p>
                  <p className="text-[10px] text-gray-500 leading-tight mt-0.5">{ad.sub}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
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
                    <h3 className="font-black text-gray-900 text-lg">Registrirajte se ili se prijavite</h3>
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
                       <label className="block text-sm font-bold text-gray-700 mb-1.5">{submissionCopy.region} *</label>
                       <Input
                         placeholder={submissionCopy.region}
                         value={form.county}
                         onChange={(e) => setForm({ ...form, county: e.target.value })}
                         className={formErrors.county ? "border-red-400" : ""}
                       />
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
                      Dob izračunata prema godini ne pojavljuje se na oglasu — prikazuju se samo županija, grad i opis.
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
                    <p className="text-gray-500 text-sm mt-1">Ovo se prikazuje na oglasu</p>
                  </div>
                  <div>
                     <label className="block text-sm font-bold text-gray-700 mb-1.5">{submissionCopy.parentCategory} *</label>
                    <div className="relative">
                      <select
                         value={form.parentCategory}
                         onChange={(e) => setForm({ ...form, parentCategory: e.target.value, specialty: "", subcategory: "" })}
                         className={`w-full h-10 pl-3 pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.parentCategory ? "border-red-400" : "border-gray-200"}`}
                      >
                         <option value="">Odaberite kategoriju...</option>
                          {CATEGORY_GROUPS.map((group) => <option key={group.id} value={group.label}>{group.label}</option>)}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                     {formErrors.parentCategory && <p className="text-red-500 text-xs mt-1">{formErrors.parentCategory}</p>}
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-gray-700 mb-1.5">{submissionCopy.specialty} *</label>
                     <div className="relative">
                       <select
                         value={form.specialty}
                         disabled={!form.parentCategory}
                         onChange={(e) => setForm({ ...form, specialty: e.target.value, subcategory: "" })}
                          className={`w-full h-10 ${formSpecialtyIconId ? "pl-10" : "pl-3"} pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] disabled:opacity-50 ${formErrors.specialty ? "border-red-400" : "border-gray-200"}`}
                       >
                         <option value="">Odaberite specifičnu struku...</option>
                         {CATEGORY_GROUPS.find((group) => group.label === form.parentCategory)?.items.map((item) => (
                            <option key={item.id} value={item.label}>{item.label}</option>
                         ))}
                       </select>
                        {formSpecialtyIconId && <CategoryIcon id={formSpecialtyIconId} size={20} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
                       <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                     </div>
                     {formErrors.specialty && <p className="text-red-500 text-xs mt-1">{formErrors.specialty}</p>}
                  </div>
                   <div>
                     <label className="block text-sm font-bold text-gray-700 mb-1.5">{submissionCopy.subcategory}</label>
                     {!form.parentCategory || !form.specialty ? (
                       <p className="text-xs text-gray-500">{submissionCopy.chooseCategoryForSubcategory}</p>
                     ) : subcategoryOptions.some((option) => option.parentCategory === form.parentCategory && option.specialty === form.specialty) ? (
                       <select
                         value={form.subcategory}
                         onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                         className="w-full h-10 px-3 text-sm border border-gray-200 rounded-md bg-white"
                       >
                         <option value="">—</option>
                         {subcategoryOptions
                           .filter((option) => option.parentCategory === form.parentCategory && option.specialty === form.specialty)
                           .map((option) => <option key={option.name} value={option.name}>{option.name}</option>)}
                       </select>
                     ) : (
                       <p className="text-xs text-gray-500">
                         {subcategoryLoading ? "Loading published subcategories…" : subcategoryLoadError || submissionCopy.noSubcategories}
                       </p>
                     )}
                   </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">
                       {submissionCopy.concreteDescription} <span className="text-gray-400 font-normal">(min. 30 znakova)</span> *
                    </label>
                     <p className="text-xs text-gray-500 mb-1">{submissionCopy.descriptionHint}</p>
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
                    <p className="text-gray-500 text-sm mt-1">Ne pojavljuje se na oglasu — samo ako netko klikne na "Prikaži kontakt"</p>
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
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none sm:min-w-[140px] bg-[#f97316] hover:bg-[#ea6c0a] disabled:opacity-60 text-white font-black py-2.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Feltöltés...
                    </span>
                  ) : step < 3 ? (
                    <>Tovább <ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <><Users className="w-4 h-4" /> {submissionCopy.submit}</>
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
