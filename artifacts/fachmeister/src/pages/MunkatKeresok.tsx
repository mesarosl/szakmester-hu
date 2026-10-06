import { useEffect, useState } from "react";
import { useListJobSeekers } from "@workspace/api-client-react";
import { useSeo } from "@/hooks/useSeo";
import {
  Search, MapPin, Phone, Mail, Briefcase, X,
  ChevronDown, CheckCircle, Users, PlusCircle, ChevronRight, Eye,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { CategoryIcon } from "@/lib/categoryIcons";
import { CATEGORY_GROUPS, MUNKAKERESO_SPECIALTIES as SPECIALTIES_LIST } from "@/lib/worker-professions";
import { ShareButtons } from "@/components/shared/ShareButtons";
import { ALL_BUNDESLAENDER } from "@/lib/de-at-settlements";
import { HungarianCrossmarketWorkers } from "@/components/HungarianCrossmarketWorkers";

const BUNDESLAENDER = ALL_BUNDESLAENDER.map(({ bundesland }) => bundesland);

const SPECIALTIES = SPECIALTIES_LIST;
const getCategoryIconIdByLabel = (label: string) =>
  CATEGORY_GROUPS.flatMap((group) => group.items).find((item) => item.label === label)?.id;
const LIST_FILTER_OPTIONS = [...new Set([
  ...CATEGORY_GROUPS.map((group) => group.label),
  ...SPECIALTIES,
])];

const STEPS = ["Konto", "Geburtsjahr", "Erfahrung", "Kontakt"];

const currentYear = new Date().getFullYear();

type ExtendedJobSeeker = {
  id: number;
  name: string;
  county: string;
  city: string;
  birthYear: number;
  specialty: string;
  workHistory: string;
  phone?: string | null;
  email?: string | null;
  category?: string;
  categorySlug?: string;
  specificSpecialty?: string;
  childSpecialty?: string;
  subcategory?: string;
  subcategoryId?: number | null;
  workConstraints?: string;
  country?: string;
  countryCode?: string;
};

type PublishedSubcategory = {
  id: number;
  name: string;
  categoryGroupSlug: string;
  specialtySlug: string;
};

function getCountryCode(seeker: ExtendedJobSeeker): string {
  const code = (seeker.countryCode ?? "").toUpperCase();
  if (code === "AT" || code === "DE") return code;
  const country = (seeker.country ?? "").toLocaleLowerCase("de");
  if (country.includes("österreich") || country.includes("oesterreich")) return "AT";
  if (country.includes("deutschland") || country.includes("germany")) return "DE";
  return ALL_BUNDESLAENDER.find((region) => region.bundesland === seeker.county)?.country ?? "";
}

export function MunkatKeresok() {
  useSeo({
    title: "Arbeitssuchende Fachkräfte – fachmeister.eu | Kostenlose Stellengesuche",
    description: "Finden Sie Arbeitssuchende aus Deutschland und Österreich. Neue Profile werden erst nach einer sicheren serverseitigen Moderation veröffentlicht.",
    keywords: "Arbeitssuchende, Stellengesuch, Fachkräfte, Österreich, Maurer sucht Arbeit, Elektriker Stelle, Maler sucht Arbeit, Fachkraft Stellengesuch, fachmeister.eu",
    canonical: "/munkat-keresok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Arbeitssuchende Fachkräfte – fachmeister.eu",
      "description": "Stellengesuche von Fachkräften in Deutschland und Österreich, mit Angaben zu Berufserfahrung und Einsatzort.",
      "url": "https://www.fachmeister.eu/arbeitssuchende",
      "publisher": {
        "@type": "Organization",
        "name": "fachmeister.eu",
        "telephone": "+43XXXXXXXXX",
        "email": "info@fachmeister.eu",
        "url": "https://www.fachmeister.eu"
      },
      "mainEntity": {
        "@type": "ItemList",
        "name": "Arbeitssuchende Fachkräfte in Deutschland und Österreich",
        "description": "Freigegebene Profile von Arbeitssuchenden in Deutschland und Österreich",
        "numberOfItems": 296
      }
    }
  });

  /* ── Filter state ── */
  const [countyFilter, setCountyFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const specialtyFilterIconId = getCategoryIconIdByLabel(specialtyFilter);

  /* ── Card reveal state ── */
  const [revealedCard, setRevealedCard] = useState<number | null>(null);

  /* ── Modal state ── */
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(0);

  /* ── Form state ── */
  const emptyForm = {
    name: "", country: "", county: "", city: "",
    birthYear: "", category: "", specialty: "", subcategoryId: "", workHistory: "", workConstraints: "",
    phone: "", email: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [submissionSuccess, setSubmissionSuccess] = useState("");
  const [publishedSubcategories, setPublishedSubcategories] = useState<PublishedSubcategory[]>([]);
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(false);
  const [subcategoriesError, setSubcategoriesError] = useState("");

  useEffect(() => {
    if (!form.country) {
      setPublishedSubcategories([]);
      setSubcategoriesError("");
      setSubcategoriesLoading(false);
      return;
    }
    const controller = new AbortController();
    setSubcategoriesLoading(true);
    setSubcategoriesError("");
    fetch(`/php/subcategories.php?country=${encodeURIComponent(form.country)}`, { signal: controller.signal })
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
  }, [form.country]);
  const matchingSubcategories = publishedSubcategories.filter((item) =>
    item.categoryGroupSlug === form.category && item.specialtySlug === form.specialty
  );

  /* ── Data ── */
  const queryParams = {
    ...(countyFilter ? { county: countyFilter } : {}),
  };
  const { data: seekers = [], isLoading } = useListJobSeekers(queryParams);

  const filteredSeekers = (seekers as ExtendedJobSeeker[]).filter((seeker) => {
    const recordCountry = getCountryCode(seeker);
    const specificSpecialty = seeker.specificSpecialty ?? seeker.childSpecialty ?? seeker.specialty;
    const categoryValue = seeker.category ?? seeker.categorySlug ?? "";
    const recordCategory = CATEGORY_GROUPS.find((group) => group.id === categoryValue || group.label === categoryValue)?.label ?? categoryValue;
    const searchable = [
      seeker.name, seeker.county, seeker.city, recordCountry, recordCategory,
      specificSpecialty, seeker.specialty, seeker.workHistory, seeker.workConstraints ?? "",
      seeker.subcategory ?? "",
    ].join(" ").toLocaleLowerCase("de");
    if (countryFilter && recordCountry !== countryFilter) return false;
    if (specialtyFilter && recordCategory !== specialtyFilter && specificSpecialty !== specialtyFilter && seeker.specialty !== specialtyFilter) return false;
    if (searchTerm && !searchable.includes(searchTerm.toLocaleLowerCase("de"))) return false;
    return true;
  });

  /* ── Validation per step ── */
  function validateStep(): Record<string, string> {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = "Name ist erforderlich";
      if (!form.country) e.country = "Land ist erforderlich";
      if (!form.county) e.county = "Bundesland ist erforderlich";
      if (!form.city.trim()) e.city = "Stadt ist erforderlich";
    }
    if (step === 1) {
      const by = Number(form.birthYear);
      if (!form.birthYear || isNaN(by) || by < 1940 || by > currentYear - 16)
        e.birthYear = "Gültiges Geburtsjahr erforderlich (z.B. 1985)";
    }
    if (step === 2) {
      if (!form.category) e.category = "Kategorie ist erforderlich";
      if (!form.specialty) e.specialty = "Fachgebiet ist erforderlich";
      if (!form.workHistory.trim() || form.workHistory.trim().length < 20)
        e.workHistory = "Bitte mindestens 20 Zeichen eingeben";
    }
    if (step === 3) {
      if (!form.phone.trim() && !form.email.trim())
        e.contact = "Telefonnummer oder E-Mail-Adresse ist erforderlich";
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
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateStep();
    setFormErrors(errs);
    if (Object.keys(errs).length > 0 || isSubmitting) return;

    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const response = await fetch("/php/submit.php?type=seeker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: form.country,
          county: form.county,
          city: form.city.trim(),
          categoryGroupSlug: form.category,
          specialtySlug: form.specialty,
          subcategoryId: form.subcategoryId,
          name: form.name.trim(),
          birthYear: Number(form.birthYear),
          workHistory: form.workHistory.trim(),
          workConstraints: form.workConstraints.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
        }),
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error("Der Einreichungsserver hat keine JSON-Antwort geliefert. Ihr Profil wurde nicht als eingereicht markiert.");
      }
      const result = await response.json().catch(() => null) as { success?: boolean; status?: string; error?: string } | null;
      if (!response.ok || !result?.success || result.status !== "pending") {
        throw new Error(result?.error ?? "Keine ausstehende Moderatorenprüfung bestätigt.");
      }
      setSubmissionSuccess("Ihr Profil ist zur Moderation eingegangen und wird erst nach Freigabe veröffentlicht.");
      closeModal();
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "Das Profil konnte nicht sicher eingereicht werden.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function openModal() {
    setForm(emptyForm);
    setFormErrors({});
    setSubmissionError("");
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
      {/* ── Hero — Foto-Hintergrund mit vielen Gesichtern ── */}
      <div className="relative overflow-hidden text-white py-16 px-4 min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80"
            alt="Arbeitssuchende Fachkräfte"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#0f1f4a]/78" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        </div>
        <div className="container mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            <Briefcase className="w-3.5 h-3.5" /> Jobportal
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
            <span className="text-[#f97316]">Arbeitssuchende</span> Fachkräfte
          </h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-8">
            Profile von Arbeitssuchenden aus Deutschland und Österreich. Nutzen Sie Suche und Filter für Berufserfahrung und Einsatzort.
          </p>
          <button
            onClick={openModal}
            className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/25 text-base hover:scale-105"
          >
            <PlusCircle className="w-5 h-5" /> Als Arbeitssuchende/r registrieren
          </button>
          <div className="flex flex-wrap justify-center gap-8 mt-10 pt-8 border-t border-white/10">
            <div className="text-center">
              <div className="text-3xl font-black text-[#f97316]">{seekers.length}</div>
              <div className="text-blue-200 text-sm mt-0.5">Aktive Profile</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-[#fbbf24]">{BUNDESLAENDER.length}</div>
              <div className="text-blue-200 text-sm mt-0.5">Bundesländer</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-white">{SPECIALTIES.length - 1}</div>
              <div className="text-blue-200 text-sm mt-0.5">Fachgebiete</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-green-400">Gratis</div>
              <div className="text-blue-200 text-sm mt-0.5">Registrierung</div>
            </div>
          </div>
        </div>
      </div>

      {(submissionSuccess || submissionError) && (
        <div role={submissionError ? "alert" : "status"} className="container mx-auto px-4 pt-5">
          <div className={`rounded-xl border p-4 text-sm ${submissionError ? "border-red-300 bg-red-50 text-red-900" : "border-green-300 bg-green-50 text-green-900"}`}>
            {submissionError || submissionSuccess}
          </div>
        </div>
      )}

      {/* ── Filter ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-[var(--navbar-height,120px)] z-10">
        <div className="container mx-auto px-4 py-3 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Suche in Beruf, Erfahrung, Bedingungen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 text-sm"
            />
          </div>
          <div className="relative min-w-[125px]">
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="w-full px-3 h-10 text-sm border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              aria-label="Land filtern"
            >
              <option value="">Deutschland & Österreich</option>
              <option value="DE">🇩🇪 Deutschland</option>
              <option value="AT">🇦🇹 Österreich</option>
            </select>
          </div>
          <div className="relative min-w-[150px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value)}
              className="w-full pl-9 pr-8 h-10 text-sm border border-gray-200 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
            >
              <option value="">Alle Bundesländer</option>
              {BUNDESLAENDER.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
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
              <option value="">Alle Fachgebiete</option>
              {LIST_FILTER_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          {(countyFilter || countryFilter || specialtyFilter || searchTerm) && (
            <button
              onClick={() => { setCountyFilter(""); setCountryFilter(""); setSpecialtyFilter(""); setSearchTerm(""); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors px-3 py-2 rounded-md hover:bg-red-50"
            >
              <X className="w-3.5 h-3.5" /> Löschen
            </button>
          )}
          <div className="ml-auto text-sm text-gray-400 hidden sm:block">
            {isLoading ? "Wird geladen..." : `${filteredSeekers.length} Profile`}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Lade-Skelette ── */}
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

        {/* ── Keine Ergebnisse ── */}
        {!isLoading && filteredSeekers.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-black text-gray-700 mb-2">
              {countyFilter || countryFilter || specialtyFilter || searchTerm
                ? "Keine Ergebnisse für diese Filter"
                : "Noch keine registrierten Arbeitssuchenden"}
            </h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
              {countyFilter || countryFilter || specialtyFilter || searchTerm
                ? "Bitte versuchen Sie andere Suchkriterien."
                : "Neue Profile werden erst nach erfolgreicher Moderation veröffentlicht."}
            </p>
              <button
                onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] text-white font-black px-6 py-3 rounded-xl hover:bg-[#ea6c0a] transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Jetzt registrieren
            </button>
          </div>
        )}

        {/* ── Karten-Raster ── */}
        {!isLoading && filteredSeekers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSeekers.flatMap((s, idx) => {
              const revealed = revealedCard === s.id;
              const country = getCountryCode(s);
              const countryLabel = country === "AT" ? "🇦🇹 Österreich" : country === "DE" ? "🇩🇪 Deutschland" : "";
              const categoryValue = s.category ?? s.categorySlug ?? "";
              const category = CATEGORY_GROUPS.find((group) => group.id === categoryValue || group.label === categoryValue)?.label ?? categoryValue;
              const specificSpecialty = s.specificSpecialty ?? s.childSpecialty ?? s.specialty;
              const card = (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  {/* Top accent */}
                  <div className="h-1.5 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a]" />

                  <div className="p-4 flex flex-col flex-1 gap-3">
                    {/* Logo + Standort-Zeile */}
                    <div className="flex items-center gap-2">
                      <div className="shrink-0 bg-[#0f1f4a] rounded-lg px-2 py-1 flex flex-col items-center leading-none border border-[#1e3a8a]">
                        <span className="text-[#f97316] font-black text-[11px] tracking-tight uppercase">FACH</span>
                        <span className="text-white font-black text-[9px] tracking-tight uppercase">MEISTER</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-xs font-bold text-gray-700 truncate">
                          <MapPin className="w-3 h-3 text-[#f97316] shrink-0" />
                          <span className="truncate">{s.city}, {s.county}{countryLabel ? ` · ${countryLabel}` : ""}</span>
                        </div>
                        <div className="text-[11px] text-[#1e3a8a] font-semibold mt-0.5">
                          {category ? `${category} · ` : ""}{specificSpecialty}
                        </div>
                        {s.subcategory && <div className="text-[11px] text-[#f97316] font-semibold mt-0.5">Unterkategorie: {s.subcategory}</div>}
                      </div>
                    </div>

                    {/* Kurzbeschreibung */}
                    <p className="text-gray-600 text-xs leading-relaxed flex-1 whitespace-pre-wrap">
                      {s.workHistory}
                    </p>
                    {s.workConstraints && (
                      <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                        <strong>Arbeitsbedingungen:</strong> {s.workConstraints}
                      </div>
                    )}

                    {/* Kontaktbereich */}
                    {!revealed ? (
                      <button
                        onClick={() => setRevealedCard(s.id)}
                        className="mt-auto flex items-center justify-center gap-1.5 w-full bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> Kontakt anzeigen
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
                            <Mail className="w-3.5 h-3.5" /> E-Mail senden
                          </a>
                        )}
                        {!s.phone && !s.email && (
                          <div className="text-center text-gray-400 text-[11px] py-1.5">Kein Kontakt angegeben</div>
                        )}
                      </div>
                    )}

                    {/* Teilen */}
                    <div className="border-t border-gray-100 pt-3 mt-1">
                      <ShareButtons
                        title={`${s.name} – ${s.specialty} sucht Arbeit`}
                        text={`${category ? `${category} · ` : ""}${specificSpecialty}${s.subcategory ? ` · ${s.subcategory}` : ""} | ${s.city}, ${s.county}${countryLabel ? ` · ${countryLabel}` : ""} | ${s.workHistory.slice(0, 120)}${s.workHistory.length > 120 ? "…" : ""}${s.workConstraints ? ` | Bedingungen: ${s.workConstraints}` : ""}`}
                        phone={s.phone ?? undefined}
                        url={typeof window !== "undefined" ? `${window.location.origin}/fachmeister/arbeitssuchende` : "https://fachmeister.eu/arbeitssuchende"}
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
                        <p className="font-black text-gray-900 text-sm">Inserieren Sie bei den Arbeitssuchenden!</p>
                        <p className="text-[#f97316] text-xs font-bold">Google Ads Partnerplattform</p>
                      </div>
                    </div>
                    <div className="flex-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> 50.000+ Besucher / Monat</span>
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> Gezielte lokale Reichweite</span>
                      <span className="flex items-center gap-1"><span className="text-green-500 font-bold">✓</span> Fachkräfte-Zielgruppe</span>
                    </div>
                    <a href="mailto:info@fachmeister.eu?subject=Angebotsanfrage Werbung" className="shrink-0 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-5 py-2.5 rounded-xl text-xs transition-all hover:scale-105 whitespace-nowrap">Angebot anfordern →</a>
                  </div>
                );
              }
              return nodes;
            })}
          </div>
        )}

        {/* ── CTA unten ── */}
        {!isLoading && filteredSeekers.length > 0 && (
          <div
            className="mt-12 rounded-3xl p-8 text-white text-center"
            style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
          >
            <div className="text-4xl mb-3">👷</div>
            <h3 className="text-2xl font-black mb-2">Suchen Sie auch Arbeit?</h3>
            <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
              Reichen Sie Ihr Profil zur Moderation ein. Es wird erst nach Freigabe veröffentlicht.
            </p>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-8 py-3 rounded-xl transition-all text-base shadow-lg shadow-orange-500/25"
            >
              <PlusCircle className="w-5 h-5" /> Kostenlos registrieren
            </button>
          </div>
        )}

        <HungarianCrossmarketWorkers
          marketFilter={countryFilter}
          countyFilter={countyFilter}
          searchTerm={searchTerm}
          specialtyFilter={specialtyFilter}
        />
      </div>

      {/* ── 4-spaltige Anzeige — Seitenende ── */}
      <div className="bg-white border-t border-gray-100 py-5 px-4">
        <div className="container mx-auto">
          <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold text-center mb-3">Anzeige</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { emoji: "🏗️", title: "Arbeitskräfte gesucht", sub: "Ideale Plattform für Inserenten" },
              { emoji: "📋", title: "Stellenangebot aufgeben", sub: "Gezielte Fachkräfte-Reichweite" },
              { emoji: "💼", title: "Recruiting-Paket", sub: "Google-Kampagne — lokale Zielgruppe" },
              { emoji: "🎯", title: "Inserieren Sie hier!", sub: "50.000+ Besucher / Monat" },
            ].map((ad) => (
              <a
                key={ad.title}
                href="mailto:info@fachmeister.eu?subject=Werbe-Anfrage"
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

      {/* ── Registrierungs-Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-6 py-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-black text-white">Profil als Arbeitssuchende/r</h2>
                <button onClick={closeModal} className="text-white/60 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {/* Schritt-Indikatoren */}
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

            <form onSubmit={step < 3 ? handleNext : handleSubmit} className="p-6">

              {/* ── Schritt 0: Konto (Wer sind Sie?) ── */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">👤</div>
                    <h3 className="font-black text-gray-900 text-lg">Profil erstellen</h3>
                    <p className="text-gray-500 text-sm mt-1">Geben Sie Ihren Namen und Wohnort an</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Vollständiger Name *</label>
                    <Input
                      placeholder="z.B. Johann Kovacs"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={formErrors.name ? "border-red-400" : ""}
                      autoFocus
                    />
                    {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Land *</label>
                      <div className="relative">
                        <select
                          value={form.country}
                          onChange={(e) => setForm({ ...form, country: e.target.value, county: "", subcategoryId: "" })}
                          className={`w-full h-10 pl-3 pr-7 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.country ? "border-red-400" : "border-gray-200"}`}
                        >
                          <option value="">Bitte wählen...</option>
                          <option value="AT">🇦🇹 Österreich</option>
                          <option value="DE">🇩🇪 Deutschland</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      </div>
                      {formErrors.country && <p className="text-red-500 text-xs mt-1">{formErrors.country}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Bundesland *</label>
                      <div className="relative">
                        <select
                          value={form.county}
                          onChange={(e) => setForm({ ...form, county: e.target.value })}
                          className={`w-full h-10 pl-3 pr-7 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.county ? "border-red-400" : "border-gray-200"}`}
                          disabled={!form.country}
                        >
                          <option value="">Land zuerst wählen...</option>
                          {ALL_BUNDESLAENDER.filter((region) => region.country === form.country).map(({ bundesland }) => (
                            <option key={bundesland} value={bundesland}>{bundesland}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      </div>
                      {formErrors.county && <p className="text-red-500 text-xs mt-1">{formErrors.county}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1.5">Stadt *</label>
                      <Input
                        placeholder="z.B. Graz"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className={formErrors.city ? "border-red-400" : ""}
                      />
                      {formErrors.city && <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Schritt 1: Geburtsjahr ── */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">🎂</div>
                    <h3 className="font-black text-gray-900 text-lg">Geburtsdaten</h3>
                    <p className="text-gray-500 text-sm mt-1">Im Fall einer späteren Freigabe wird nur das Geburts<strong>jahr</strong> angezeigt.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Geburtsjahr *</label>
                    <Input
                      type="number"
                      placeholder="z.B. 1985"
                      min={1940}
                      max={currentYear - 16}
                      value={form.birthYear}
                      onChange={(e) => setForm({ ...form, birthYear: e.target.value })}
                      className={`text-lg text-center font-black ${formErrors.birthYear ? "border-red-400" : ""}`}
                      autoFocus
                    />
                    {formErrors.birthYear && <p className="text-red-500 text-xs mt-1">{formErrors.birthYear}</p>}
                    <p className="text-gray-400 text-xs mt-2 text-center">
                      Ihr Alter wird nicht angezeigt – nur Bundesland, Stadt und Beschreibung sind öffentlich sichtbar.
                    </p>
                  </div>
                </div>
              )}

              {/* ── Schritt 2: Erfahrung ── */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">🔨</div>
                    <h3 className="font-black text-gray-900 text-lg">Welche Berufserfahrung bringen Sie mit?</h3>
                    <p className="text-gray-500 text-sm mt-1">Diese Angaben würden im Fall einer späteren Freigabe im Profil erscheinen.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Berufskategorie *</label>
                    <div className="relative">
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value, specialty: "", subcategoryId: "" })}
                        className={`w-full h-10 pl-3 pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.category ? "border-red-400" : "border-gray-200"}`}
                      >
                        <option value="">Kategorie wählen...</option>
                        {CATEGORY_GROUPS.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {formErrors.category && <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Konkretes Fachgebiet *</label>
                    <div className="relative">
                      <select
                        value={form.specialty}
                        onChange={(e) => setForm({ ...form, specialty: e.target.value, subcategoryId: "" })}
                        disabled={!form.category}
                        className={`w-full h-10 ${form.specialty ? "pl-10" : "pl-3"} pr-8 text-sm border rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.specialty ? "border-red-400" : "border-gray-200"}`}
                      >
                        <option value="">Zuerst Kategorie wählen...</option>
                        {CATEGORY_GROUPS.find((group) => group.id === form.category)?.items.map((item) => (
                          <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                      </select>
                      {form.specialty && <CategoryIcon id={form.specialty} size={20} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {formErrors.specialty && <p className="text-red-500 text-xs mt-1">{formErrors.specialty}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Unterkategorie (optional)</label>
                    <div className="relative">
                      <select
                        value={form.subcategoryId}
                        onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })}
                        disabled={!form.category || !form.specialty || subcategoriesLoading || !!subcategoriesError}
                        className="w-full h-10 pl-3 pr-8 text-sm border border-gray-200 rounded-md bg-white appearance-none disabled:bg-gray-50"
                      >
                        <option value="">Keine Unterkategorie</option>
                        {matchingSubcategories.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                    {subcategoriesLoading && <p className="text-gray-500 text-xs mt-1">Veröffentlichte Unterkategorien werden geladen...</p>}
                    {subcategoriesError && <p role="alert" className="text-red-700 text-xs mt-1">{subcategoriesError}</p>}
                    {!subcategoriesLoading && !subcategoriesError && form.category && form.specialty && matchingSubcategories.length === 0 && (
                      <p className="text-amber-800 text-xs mt-1">Für dieses Fachgebiet gibt es derzeit keine veröffentlichten Unterkategorien. Bitte beschreiben Sie Ihre konkrete Berufserfahrung in mindestens 20 Zeichen.</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">
                      Kurzbeschreibung <span className="text-gray-400 font-normal">(mind. 20 Zeichen)</span> *
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Beschreiben Sie konkret Ihre Berufserfahrung, ausgeführte Arbeiten und Ihre Verfügbarkeit."
                      value={form.workHistory}
                      onChange={(e) => setForm({ ...form, workHistory: e.target.value })}
                      autoFocus
                      className={`w-full px-3 py-2.5 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] ${formErrors.workHistory ? "border-red-400" : "border-gray-200"}`}
                    />
                    <div className="flex justify-between mt-0.5">
                      {formErrors.workHistory
                        ? <p className="text-red-500 text-xs">{formErrors.workHistory}</p>
                        : <span />}
                      <span className="text-xs text-gray-400">{form.workHistory.length} Zeichen</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Arbeitsbezogene Bedingungen (optional)</label>
                    <textarea
                      rows={2}
                      placeholder="z. B. Erfahrung mit historischen Fenstern erforderlich, bestimmte Arbeitszeiten oder Einsatzbedingungen"
                      value={form.workConstraints}
                      onChange={(e) => setForm({ ...form, workConstraints: e.target.value })}
                      className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                    />
                  </div>
                </div>
              )}

              {/* ── Schritt 3: Kontakt ── */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <div className="text-3xl mb-2">📱</div>
                    <h3 className="font-black text-gray-900 text-lg">Kontakt</h3>
                    <p className="text-gray-500 text-sm mt-1">Bei veröffentlichten Profilen sind Ihre Kontaktdaten zunächst verborgen und werden erst nach Klick auf „Kontakt anzeigen“ sichtbar.</p>
                  </div>
                  {submissionError && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                      {submissionError}
                    </div>
                  )}
                  {formErrors.contact && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">
                      {formErrors.contact}
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Telefonnummer</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="tel"
                        placeholder="+43 660 123 4567"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="pl-9"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-300 text-sm">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="font-semibold text-gray-400 text-xs">ODER</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">E-Mail-Adresse</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="email"
                        placeholder="email@beispiel.at"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex gap-2 text-xs text-blue-700">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                    <span>Der Kontakt ist nur sichtbar, wenn jemand auf „Kontakt anzeigen" klickt.</span>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                  Ihr Profil wird privat zur Prüfung gespeichert und erst nach einer manuellen Moderatorenfreigabe in der öffentlichen Länderdatei veröffentlicht.
                </div>
              )}

              {/* Navigations-Buttons */}
              <div className={`flex gap-3 mt-6 ${step > 0 ? "justify-between" : "justify-end"}`}>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => { setStep(step - 1); setFormErrors({}); }}
                    className="px-5 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold text-sm rounded-xl transition-colors"
                  >
                    ← Zurück
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none sm:min-w-[140px] bg-[#f97316] hover:bg-[#ea6c0a] disabled:opacity-60 disabled:cursor-not-allowed text-white font-black py-2.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {step < 3 ? (
                    <>Weiter <ChevronRight className="w-4 h-4" /></>
                  ) : (
                    <><Users className="w-4 h-4" /> {isSubmitting ? "Wird gesendet..." : "Zur Moderation einreichen"}</>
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
