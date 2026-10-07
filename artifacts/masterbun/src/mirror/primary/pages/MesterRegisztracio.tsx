import { useState, useEffect, useRef, useId, cloneElement, type Dispatch, type SetStateAction, type ReactElement, type ReactNode, type FormEvent } from "react";
import { Link } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { User, Building2, Phone, Mail, MapPin, Lock, Check, CreditCard, FileText, ChevronDown, Eye } from "lucide-react";
import { useCategoryGroups } from "@/mirror/primary/lib/categories-live";
import { searchSettlements } from "@/mirror/primary/lib/hu-settlements";
import { usePricing } from "@/mirror/primary/components/home/PricingOverview";
import { MasterRegistrationPresentation } from "@/mirror/primary/components/MasterRegistrationPresentation";
import { PlanSelection, RequestReview, type RequestedPlan, type RequestedExtra } from "./MesterPlanSelection";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

type Step = 1 | 2 | 3 | 4;

interface Step1Data {
  email: string; password: string; password2: string;
  firstName: string; lastName: string;
  companyName: string; taxNumber: string; bankAccount: string;
  phone: string; zipCode: string; city: string; county: string; address: string;
}

interface Step2Data {
  displayName: string; categorySlug: string; categorySlugs: string[];
  subcategories: Array<{ parentSlug: string; slug: string }>;
  description: string;
  whatsapp: string; viber: string; website: string;
  facebook: string; instagram: string; tiktok: string; youtube: string;
  workingHoursWeekday: string; workingHoursWeekend: string;
  suggestedCategory: string;
}

/* ─── CityAutocomplete ─── */
function CityAutocomplete({ value, onChange, className, id }: { value: string; onChange: (v: string) => void; className?: string; id?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const results = searchSettlements(value, 8);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} className="relative">
      <input
        id={id}
        autoComplete="address-level2"
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="pl. Budapest, Debrecen, Sopron..."
        className={className ?? "w-full min-h-11 rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-base outline-none transition-colors"}
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
          {results.map((s) => (
            <li key={s.zip + s.label}>
              <button type="button" onClick={() => { onChange(s.label.startsWith("Budapest") ? "Budapest" : s.label); setOpen(false); }}
                className="w-full min-h-11 text-left px-4 py-2.5 hover:bg-orange-50 text-sm flex items-center justify-between gap-2">
                <span className="font-medium text-gray-800">{s.label}</span>
                <span className="text-xs text-gray-400">{s.zip} · {s.county}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ─── AnimatedContent ─── */
function AnimatedContent({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transition: "opacity 0.4s ease, transform 0.4s ease" }}>
      {children}
    </div>
  );
}

/* ─── ProfileMockup ─── */
function ProfileMockup({ name, category, city }: { name: string; category: string; city: string }) {
  return (
    <div className="border-2 border-gray-100 rounded-2xl overflow-hidden shadow-md bg-white">
      <div className="h-20 bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] relative">
        <div className="absolute bottom-0 left-4 translate-y-1/2">
          <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#e8edf6] text-lg font-bold text-[#0f1f4a]">{name.trim().charAt(0).toLocaleUpperCase("hu") || "M"}</span>
        </div>
        <div className="absolute top-2 right-3 flex items-center gap-1 bg-[#e8edf6] text-[#0f1f4a] text-[10px] font-bold px-2 py-0.5 rounded-full">
          Minta
        </div>
      </div>
      <div className="pt-9 pb-4 px-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-gray-900 text-sm leading-tight">{name}</h3>
            <p className="text-xs text-[#b84e0b] font-semibold mt-0.5">{category}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">{city}</p>
          </div>
        </div>
        <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-500">A végleges megjelenés elbírálástól függ.</p>
      </div>
    </div>
  );
}

/* ─── HogyMukodik ─── */
function HogyMukodik() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, title: "Megadod az adatokat", desc: "Céges adatok, profil és legalább egy közösségi oldal.", time: "1–2. lépés", color: "bg-[#d95608]" },
    { num: 2, title: "Csomagot kérsz", desc: "Kiválasztod a csomagot, és opcionálisan külön lehetőségek iránt érdeklődhetsz.", time: "3–4. lépés", color: "bg-[#1e3a8a]" },
    { num: 3, title: "Elbírálás", desc: "A beküldött adatokat és igényeket adminisztrátor vizsgálja. Nincs automatikus aktiválás.", time: "Beküldés után", color: "bg-[#52617c]" },
  ];

  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-white/10 hover:bg-white/15 rounded-2xl px-5 py-4 text-white font-bold transition-all border border-white/10 group"
      >
        <span className="flex items-center gap-3">
          <FileText className="h-6 w-6 shrink-0 text-[#f97316]" aria-hidden="true" />
          <span className="text-left">
            <span className="block text-base font-bold">Hogyan működik a mester regisztráció?</span>
            <span className="text-white/70 text-xs font-normal">Az igénylés menete és az elbírálás</span>
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-white/70 group-hover:text-white transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] px-6 py-7 text-center">
            <AnimatedContent>
              <h2 className="text-xl font-black text-white mb-1">A regisztráció menete</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                Négy lépésben állíthatod össze az elbírálásra szánt kérelmedet. A beküldés nem jelent automatikus megjelenést.
              </p>
            </AnimatedContent>
          </div>

          <div className="p-6">
            {/* Steps */}
            <div className="space-y-3 mb-6">
              {steps.map((s, i) => (
                <AnimatedContent key={s.num} delay={i * 100}>
                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className={`w-10 h-10 rounded-full ${s.color} text-white font-black text-sm flex items-center justify-center shrink-0`}>
                      {s.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-gray-900 text-sm">{s.title}</span>
                        <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${s.color} bg-opacity-10 text-gray-700`} style={{ backgroundColor: undefined }}>
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${s.num === 1 ? "bg-orange-100 text-orange-700" : s.num === 2 ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>{s.time}</span>
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                </AnimatedContent>
              ))}
            </div>

            {/* Mit kap a mester */}
            <AnimatedContent delay={300}>
              <div className="bg-amber-50 border-2 border-amber-100 rounded-2xl p-4 mb-6">
                <p className="font-bold text-amber-900 text-sm mb-2">A csomagok lehetőségeit az élő tájékoztatóból ismerheted meg:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <p className="col-span-2 text-xs leading-5 text-amber-800">A választás kizárólag igénylés. A választott csomag élő tartalmát a harmadik és negyedik lépésben láthatod.</p>
                </div>
              </div>
            </AnimatedContent>

            {/* Profile preview */}
            <AnimatedContent delay={400}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  Illusztratív profil-minta, nem aktív profil:
                </p>
                <ProfileMockup
                  name="Kovács Gábor Villanyszerelő"
                  category="Villanyszerelő"
                  city="Budapest"
                />
                <p className="text-[10px] text-gray-500 mt-2 text-center">A tényleges megjelenés csak elbírálás után lehetséges.</p>
              </div>
            </AnimatedContent>

            {/* Close CTA */}
            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors"
            >
              Rendben, folytatom
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MesterRegisztracio({ previewOnly = false }: { previewOnly?: boolean; params?: Record<string, string | undefined> }) {
  useSeo({ title: "Mester regisztráció | SZAKMESTER.hu", description: "Regisztrálj mesterként a szakmester.hu oldalon és kerülj be az adatbázisba." });

  const { groups: categoryGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const { data: pricing, error: pricingError } = usePricing();
  // usePricing can return a bundled fallback. Independently verify the live
  // endpoint for real requests; preview mode can explore the validated sample.
  const [livePricingStatus, setLivePricingStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    const controller = new AbortController();
    void fetch(`${import.meta.env.BASE_URL}php/pricing.php`, { cache: "no-store", signal: controller.signal })
      .then((res) => { if (!res.ok) throw new Error("Live pricing unavailable"); return res.json(); })
      .then((value: unknown) => {
        const result = value as { plans?: Array<{ slug?: string; name?: string; description?: string; features?: unknown[] }> };
        if (!Array.isArray(result?.plans) || result.plans.length !== 3 ||
          !["minimalista", "profi", "maximalista"].every((slug) => result.plans?.some((plan) =>
            plan.slug === slug && typeof plan.name === "string" &&
            typeof plan.description === "string" && Array.isArray(plan.features) &&
            plan.features.every((feature) => typeof feature === "string")))) throw new Error("Invalid live pricing");
        if (!controller.signal.aborted) setLivePricingStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setLivePricingStatus("error"); });
    return () => controller.abort();
  }, []);
  const validatedPlans = pricing?.plans.length === 3 &&
    ["minimalista", "profi", "maximalista"].every((slug) => pricing.plans.some((plan) => plan.slug === slug))
    ? pricing.plans : null;
  const livePlans = livePricingStatus === "ready" && !pricingError ? validatedPlans : null;
  const availablePlans = previewOnly ? validatedPlans : livePlans;
  const samplePricing = previewOnly && !livePlans;
  const categories = categoryGroups.flatMap((group) => group.items);
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [requestedPlan, setRequestedPlan] = useState<RequestedPlan | null>(null);
  const [requestedExtras, setRequestedExtras] = useState<RequestedExtra[]>([]);
  const errorRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => { headingRef.current?.focus(); }, [step]);

  const [s1, setS1] = useState<Step1Data>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    companyName: "", taxNumber: "", bankAccount: "",
    phone: "", zipCode: "", city: "", county: "", address: "",
  });

  const [s2, setS2] = useState<Step2Data>({
    displayName: "", categorySlug: "", categorySlugs: [], subcategories: [],
    description: "",
    whatsapp: "", viber: "",
    website: "", facebook: "", instagram: "", tiktok: "", youtube: "",
    workingHoursWeekday: "8:00–17:00",
    workingHoursWeekend: "",
    suggestedCategory: "",
  });

  function validateStep1(): string | null {
    if (!s1.email) return "E-mail cím kötelező";
    if (!s1.email.includes("@")) return "Érvénytelen e-mail cím";
    if (!s1.password || s1.password.length < 8) return "Jelszó minimum 8 karakter";
    if (s1.password !== s1.password2) return "A két jelszó nem egyezik";
    if (!s1.firstName || !s1.lastName) return "Keresztnév és Vezetéknév kötelező";
    if (!s1.companyName) return "Cégnév kötelező";
    if (!s1.taxNumber) return "Adószám kötelező";
    if (!s1.bankAccount) return "Bankszámlaszám kötelező";
    if (!s1.phone) return "Telefonszám kötelező";
    if (!s1.zipCode || !s1.city || !s1.county) return "Irányítószám, Település és Megye kötelező";
    return null;
  }

  function validateStep2(): string | null {
    if (categoriesLoading) return "A szakmakategóriák betöltése folyamatban van. Próbáld újra később.";
    if (categoriesError) return `A szakmakategóriák nem tölthetők be: ${categoriesError}`;
    if (!categories.length) return "Jelenleg nem érhetők el szakmakategóriák.";
    const categorySlugs = [...new Set(s2.categorySlugs)];
    if (!categorySlugs.length || categorySlugs.length > 20 || categorySlugs.some((slug) => !categories.some((category) => category.id === slug))) return "Válassz legalább egy elérhető szakmát (legfeljebb 20-at)";
    if (s2.subcategories.length > 50 || s2.subcategories.some((child) => !categorySlugs.includes(child.parentSlug))) return "Ellenőrizd a kiválasztott szakmákat és alkategóriákat";
    if (!s2.tiktok && !s2.instagram && !s2.facebook && !s2.youtube) return "Legalább egy közösségi média profil kötelező (TikTok / Instagram / Facebook / YouTube)";
    return null;
  }

  async function handleSubmit() {
    if (previewOnly) return;
    const err = validateStep1() || validateStep2() || (!livePlans || !requestedPlan || !livePlans.some((plan) => plan.slug === requestedPlan) ? "Az élő csomagadatok nem érhetők el, vagy nem választottál csomagot. A kérést most nem lehet beküldeni." : null);
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/php/submit.php?type=register-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...s1,
          ...s2,
          categorySlug: s2.categorySlugs[0],
          categorySlugs: [...new Set(s2.categorySlugs)],
          subcategories: s2.subcategories.filter((child) => s2.categorySlugs.includes(child.parentSlug)),
          requestedPlan,
          requestedExtras,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Regisztráció sikertelen");
      }
      if (s2.suggestedCategory.trim()) {
        void fetch("/api/szakmester/suggest-category", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: s2.suggestedCategory.trim(),
            group: "egyeb",
            suggestedByEmail: s1.email,
            suggestedByName: `${s1.firstName} ${s1.lastName}`.trim(),
          }),
        }).catch(() => null);
      }
      setSuccess(true);
      // Google Ads konverzió: mester regisztráció
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/mester_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'mester' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setLoading(false);
    }
  }

  function handleWizardSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const err = step === 1 ? validateStep1()
      : step === 2 ? validateStep2()
      : step === 3 && (!availablePlans || !requestedPlan || !availablePlans.some((plan) => plan.slug === requestedPlan))
        ? "A továbblépéshez válassz egy elérhető csomagot."
        : null;
    if (err) { setError(err); return; }
    setError(null);
    if (step === 4) {
      if (!previewOnly) void handleSubmit();
    } else {
      setStep((step + 1) as Step);
    }
  }

  /* ── SUCCESS ── */
  if (success) {
    const displayName = s2.displayName || `${s1.firstName} ${s1.lastName}`;
    const categoryLabel = categories.find((category) => category.id === s2.categorySlugs[0])?.label ?? s2.categorySlugs[0];

    return (
       <div className="min-h-[100dvh] bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
             <h2 className="text-2xl font-bold text-gray-900 mb-2">A kérelmed beérkezett</h2>
            <p className="text-gray-600 text-sm mb-1">
               Köszönjük! A megadott profiladatokat és a választott csomagra vonatkozó igényt elbírálásra fogadtuk.
            </p>
            <p className="text-xs text-gray-400">
               Nem aktiváltunk csomagot vagy külön szolgáltatást. Az elbírálás eredményéről később tájékoztatunk.
            </p>
          </div>

          {/* Profil előnézet — teszt kép */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center flex items-center justify-center gap-2">
               <Eye className="w-3.5 h-3.5" /> Illusztratív profil-előnézet:
            </p>
            <ProfileMockup
              name={displayName || "Kovács Gábor Villanyszerelő"}
              category={categoryLabel || "Villanyszerelő"}
              city={s1.city || "Budapest"}
            />
            <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700">
               <p>Ez csak minta, nem a jóváhagyott vagy aktív profilod.</p>
            </div>
          </div>

          <div className="space-y-2">
             <Link href="/" className="block w-full min-h-11 py-3 text-center rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors text-sm">
                Vissza a főoldalra
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
     <div className="min-h-[100dvh] overflow-x-hidden bg-[#0f1f4a] px-3 py-7 sm:px-6 sm:py-12">
       <div className="mx-auto max-w-3xl">
         <div className="mb-8 text-center">
           <Link href="/" className="inline-block rounded-lg p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]">
             <span className="text-2xl font-black tracking-tight sm:text-4xl">
              <span className="text-[#f97316]">SZAK</span>
               <span className="text-[#faf7f0]">MESTER</span>
            </span>
          </Link>
           <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#faf7f0] sm:text-4xl">Mester regisztráció</h1>
           <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#d3dcea]">Négy rövid lépésben megadhatod a profilodat és az elbírálásra kért csomagot. A beküldés nem jelent automatikus megjelenést.</p>
        </div>

          <MasterRegistrationPresentation />
          <HogyMukodik />

         <nav aria-label="Regisztráció lépései" className="mb-5 grid grid-cols-4 gap-1.5 sm:gap-3">
           {(["Cég", "Profil", "Csomag", "Áttekintés"] as const).map((label, index) => {
             const number = index + 1;
             return <div key={label} aria-current={step === number ? "step" : undefined} className={`min-w-0 border-t-[3px] pt-2 ${step === number ? "border-[#f97316] text-[#faf7f0]" : step > number ? "border-[#d3dcea] text-[#d3dcea]" : "border-[#52617c] text-[#aebbd0]"}`}>
               <span className="block text-[11px] font-bold uppercase tracking-wide sm:text-xs">{number.toString().padStart(2, "0")} <span className="hidden sm:inline">/ </span></span>
               <span className="block truncate text-[11px] font-semibold sm:text-sm">{label}</span>
             </div>;
           })}
         </nav>

         <form noValidate onSubmit={handleWizardSubmit} className="min-w-0 rounded-[1.4rem] bg-[#faf8f2] p-4 shadow-2xl sm:rounded-3xl sm:p-9">
           <div ref={headingRef} tabIndex={-1} className="sr-only">Lépés {step} / 4</div>
           {previewOnly && <div role="status" className="mb-6 rounded-xl border-l-4 border-[#f97316] bg-[#fff0de] p-4 text-sm leading-6 text-[#71370d]"><strong>Előnézeti mód.</strong> A regisztráció jelenleg szünetel. A lépéseket kipróbálhatod, de kérelmet most nem lehet beküldeni.</div>}
          {error && (
             <div ref={errorRef} tabIndex={-1} role="alert" className="mb-6 rounded-xl border border-[#b54738] bg-[#fff0ed] px-4 py-3 text-sm font-medium text-[#902f25]">
               {error}
            </div>
          )}

          <div data-master-video-registration />
          {step === 1 && <Step1Form data={s1} onChange={setS1} />}
          {step === 2 && (
            <Step2Form
              data={s2}
              onChange={setS2}
              groups={categoryGroups}
              categoriesLoading={categoriesLoading}
              categoriesError={categoriesError}
            />
          )}
           {step === 3 && (!availablePlans ? <div role={pricingError || livePricingStatus === "error" ? "alert" : "status"} className="rounded-xl border border-[#d8a24b] bg-[#fff3dc] p-5 text-sm leading-6 text-[#694512]">{pricingError || livePricingStatus === "error" ? "Az élő csomagadatok jelenleg nem érhetők el. Nem mutatunk helyettesítő árlistát; kérjük, próbáld újra később." : "A csomagadatok betöltése folyamatban van. A folytatáshoz várd meg a betöltést."}</div> : <><div className="mb-5 rounded-xl border-l-4 border-[#e96b16] bg-[#fff3dc] p-4 text-sm leading-6 text-[#694512]">{samplePricing ? "Előnézeti mintacsomagok: ezek nem élő ajánlatok, és ebből az előnézetből nem lehet kérelmet beküldeni." : "Az élő csomagok tartalma tájékoztató jellegű; az igénylés nem jelent automatikus jogosultságot."}</div><PlanSelection plans={availablePlans} previewSample={samplePricing} value={requestedPlan} onChange={(plan) => { setRequestedPlan(plan); setError(null); }} /></>)}
           {step === 4 && (availablePlans?.find((plan) => plan.slug === requestedPlan) ? <RequestReview plan={availablePlans.find((plan) => plan.slug === requestedPlan)!} previewSample={samplePricing} extras={requestedExtras} onExtrasChange={setRequestedExtras} /> : <div role="alert" className="rounded-xl bg-[#fff3dc] p-5 text-sm text-[#694512]">A csomagadatok nem érhetők el. Lépj vissza, és próbáld újra később.</div>)}
           {step === 4 && <section aria-label={previewOnly ? "Profiladatok előnézete" : "Beküldés előtti profiladatok áttekintése"} className="mt-6 rounded-2xl border border-[#d8dfeb] bg-[#e8edf6] p-5 text-sm text-[#20365e]">
             <h3 className="font-bold text-[#0f1f4a]">{previewOnly ? "Profiladatok előnézete" : "Elbírálásra küldendő profil"}</h3>
             <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
               <div><dt className="text-xs text-[#526079]">Vállalkozás</dt><dd className="break-words font-semibold">{s1.companyName}</dd></div>
               <div><dt className="text-xs text-[#526079]">Megjelenítési név</dt><dd className="break-words font-semibold">{s2.displayName || s1.companyName}</dd></div>
               <div><dt className="text-xs text-[#526079]">Hely</dt><dd className="break-words font-semibold">{s1.city}, {s1.county}</dd></div>
               <div><dt className="text-xs text-[#526079]">Kiválasztott szakmák</dt><dd className="break-words font-semibold">{s2.categorySlugs.map((slug) => categories.find((c) => c.id === slug)?.label ?? slug).join(", ")}</dd></div>
               <div><dt className="text-xs text-[#526079]">Kapcsolat</dt><dd className="break-words font-semibold">{s1.email} · {s1.phone}</dd></div>
               <div><dt className="text-xs text-[#526079]">Profil részletei</dt><dd className="font-semibold">A korábban megadott bemutatkozás, elérhetőségek és közösségi oldalak</dd></div>
             </dl>
             <p className="mt-4 text-xs leading-5 text-[#526079]">A céges azonosító és belépési adatok nem jelennek meg a nyilvános profilban. Ha módosítanál, lépj vissza.</p>
           </section>}

           <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
             {step > 1 && (
              <button
                 type="button" onClick={() => { setStep((step - 1) as Step); setError(null); }}
                 className="min-h-11 flex-1 rounded-xl border-2 border-[#0f1f4a] px-4 py-3 font-bold text-[#0f1f4a] hover:bg-[#0f1f4a]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
              >
                 Vissza
              </button>
            )}
            <button
               type="submit"
               disabled={loading || (step >= 3 && !availablePlans) || (step === 4 && previewOnly)}
               className="min-h-11 flex-1 rounded-xl bg-[#d95608] px-4 py-3 font-bold text-white transition-colors hover:bg-[#ad4205] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-50"
            >
               {loading ? "Küldés..." : step === 4 ? "Kérelem beküldése" : "Tovább"}
            </button>
          </div>
           {step === 4 && previewOnly && <p className="mt-3 text-center text-sm text-[#526079]">A beküldés szünetel; ez az előnézet nem ment adatot.</p>}

          <p className="text-center text-sm text-gray-500 mt-4">
            Már van fiókod?{" "}
            <Link href="/belepés" className="text-[#f97316] font-semibold hover:underline">Belépés</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon?: React.ElementType; children: ReactElement<{ id?: string }> }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-[#20365e]">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#f97316]" />}
        {label}
      </label>
      {cloneElement(children, { id })}
    </div>
  );
}

function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <h3 id={id} className="mb-2 text-sm font-semibold text-[#20365e]">{label}</h3>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text", id, autoComplete, inputMode }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; id?: string; autoComplete?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] }) {
  return (
    <input
      id={id}
      type={type}
      autoComplete={autoComplete}
      inputMode={inputMode}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="min-h-11 w-full min-w-0 rounded-xl border-2 border-[#d8dfeb] bg-[#fffdfa] px-4 py-3 text-base text-[#0f1f4a] outline-none transition-colors focus:border-[#d95608]"
    />
  );
}

function Step1Form({ data, onChange }: { data: Step1Data; onChange: (d: Step1Data) => void }) {
  function set(k: keyof Step1Data, v: string) { onChange({ ...data, [k]: v }); }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#f97316]" />
          1. lépés — Céges adatok
        </h2>
        <p className="text-sm text-gray-500 mt-1">Ezeket az adatokat az ellenőrzéshez kérjük; a kitöltés nem indít számlázást.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Keresztnév *" icon={User}><TextInput value={data.firstName} onChange={(v) => set("firstName", v)} placeholder="Gábor" autoComplete="given-name" /></Field>
        <Field label="Vezetéknév *" icon={User}><TextInput value={data.lastName} onChange={(v) => set("lastName", v)} placeholder="Kovács" autoComplete="family-name" /></Field>
        <div className="sm:col-span-2">
          <Field label="Cégnév / Vállalkozó neve *" icon={Building2}><TextInput value={data.companyName} onChange={(v) => set("companyName", v)} placeholder="Kovács Gábor Vállalkozó" autoComplete="organization" /></Field>
        </div>
        <Field label="Adószám *" icon={FileText}><TextInput value={data.taxNumber} onChange={(v) => set("taxNumber", v)} placeholder="12345678-1-42" inputMode="numeric" /></Field>
        <Field label="Bankszámlaszám *" icon={CreditCard}><TextInput value={data.bankAccount} onChange={(v) => set("bankAccount", v)} placeholder="11111111-22222222-33333333" inputMode="numeric" /></Field>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Mail className="w-4 h-4 text-[#f97316]" /> Belépési adatok</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="E-mail cím *" icon={Mail}><TextInput value={data.email} onChange={(v) => set("email", v)} placeholder="kovacs.gabor@example.hu" type="email" autoComplete="email" inputMode="email" /></Field>
          </div>
          <Field label="Jelszó * (min. 8 karakter)" icon={Lock}><TextInput value={data.password} onChange={(v) => set("password", v)} placeholder="••••••••" type="password" autoComplete="new-password" /></Field>
          <Field label="Jelszó megerősítése *" icon={Lock}><TextInput value={data.password2} onChange={(v) => set("password2", v)} placeholder="••••••••" type="password" autoComplete="new-password" /></Field>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#f97316]" /> Elérhetőség & Helyszín</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Telefonszám *" icon={Phone}><TextInput value={data.phone} onChange={(v) => set("phone", v)} placeholder="+36 30 123 4567" type="tel" autoComplete="tel" inputMode="tel" /></Field>
          <Field label="Irányítószám *" icon={MapPin}><TextInput value={data.zipCode} onChange={(v) => set("zipCode", v)} placeholder="1234" autoComplete="postal-code" inputMode="numeric" /></Field>
          <Field label="Település *" icon={MapPin}><CityAutocomplete value={data.city} onChange={(v) => set("city", v)} /></Field>
          <Field label="Megye *" icon={MapPin}>
            <select value={data.county} onChange={(e) => set("county", e.target.value)} autoComplete="address-level1" className="min-h-11 w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-base outline-none transition-colors">
              <option value="">Válassz megyét...</option>
              {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Pontos cím" icon={MapPin}><TextInput value={data.address} onChange={(v) => set("address", v)} placeholder="Fő utca 12." autoComplete="street-address" /></Field>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step2Form({
  data,
  onChange,
  groups,
  categoriesLoading,
  categoriesError,
}: {
  data: Step2Data;
  onChange: Dispatch<SetStateAction<Step2Data>>;
  groups: ReturnType<typeof useCategoryGroups>["groups"];
  categoriesLoading: boolean;
  categoriesError: string | null;
}) {
  const descriptionId = useId();
  const suggestionId = useId();
  const selectedParentKey = data.categorySlugs.join("|");
  const [childrenByParent, setChildrenByParent] = useState<Record<string, Array<{ slug: string; name: string; parentSlug: string }>>>({});
  const [loadingParents, setLoadingParents] = useState<string[]>([]);
  const [childErrors, setChildErrors] = useState<Record<string, string>>({});
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const parentSlugs = selectedParentKey ? selectedParentKey.split("|") : [];
    const controller = new AbortController();
    setChildrenByParent({});
    setChildErrors({});
    setLoadingParents(parentSlugs);
    if (!parentSlugs.length) return () => controller.abort();

    const endpoint = `${import.meta.env.BASE_URL}php/subcategories.php`;
    void Promise.all(parentSlugs.map(async (parentSlug) => {
      try {
        const response = await fetch(`${endpoint}?parent=${encodeURIComponent(parentSlug)}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const items = await response.json() as Array<{ slug: string; name: string; parentSlug: string }>;
        if (!Array.isArray(items) || items.some((item) => item.parentSlug !== parentSlug || typeof item.slug !== "string" || typeof item.name !== "string")) {
          throw new Error("Érvénytelen alkategória-adatok");
        }
        setChildrenByParent((current) => ({ ...current, [parentSlug]: items }));
        onChange((current) => {
          const validSlugs = new Set(items.map((item) => item.slug));
          return {
            ...current,
            subcategories: current.subcategories.filter((child) => child.parentSlug !== parentSlug || validSlugs.has(child.slug)),
          };
        });
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === "AbortError") return;
        setChildErrors((current) => ({ ...current, [parentSlug]: requestError instanceof Error ? requestError.message : "Ismeretlen hiba" }));
        onChange((current) => ({
          ...current,
          subcategories: current.subcategories.filter((child) => child.parentSlug !== parentSlug),
        }));
      } finally {
        if (!controller.signal.aborted) setLoadingParents((current) => current.filter((slug) => slug !== parentSlug));
      }
    }));
    return () => controller.abort();
  }, [selectedParentKey, retry, onChange]);

  function set(k: keyof Step2Data, v: string) { onChange({ ...data, [k]: v }); }
  function toggleParent(parentSlug: string) {
    const selected = data.categorySlugs.includes(parentSlug);
    if (!selected && data.categorySlugs.length >= 20) return;
    onChange((current) => {
      const categorySlugs = selected
        ? current.categorySlugs.filter((slug) => slug !== parentSlug)
        : [...current.categorySlugs, parentSlug];
      return {
        ...current,
        categorySlugs,
        categorySlug: categorySlugs[0] ?? "",
        subcategories: selected ? current.subcategories.filter((child) => child.parentSlug !== parentSlug) : current.subcategories,
      };
    });
  }
  function toggleChild(parentSlug: string, slug: string) {
    const selected = data.subcategories.some((child) => child.parentSlug === parentSlug && child.slug === slug);
    if (!selected && data.subcategories.length >= 50) return;
    onChange((current) => ({
      ...current,
      subcategories: selected
        ? current.subcategories.filter((child) => child.parentSlug !== parentSlug || child.slug !== slug)
        : [...current.subcategories, { parentSlug, slug }],
    }));
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <User className="w-5 h-5 text-[#f97316]" />
          2. lépés — Profil & Közösségi média
        </h2>
        <p className="text-sm text-gray-500 mt-1">Ezekből készülhet el a profilod az elbírálás után. A kitöltés nem teszi közzé.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Megjelenítési név (ha eltér a cégnévtől)"><TextInput value={data.displayName} onChange={(v) => set("displayName", v)} placeholder="Kovács Gábor Villanyszerelő" /></Field>
        <div className="sm:col-span-2">
          <FieldGroup label="Szakmák / kategóriák *">
            <p className="text-xs text-gray-500 mb-2">Jelöld be azokat a fő kategóriákat, amelyekben dolgozol. A fő kategória önmagában nem jelenti az összes alkategória kiválasztását.</p>
            <div className="space-y-3">
              {groups.map((group) => (
                <fieldset key={group.id} className="rounded-xl border border-gray-200 p-3">
                  <legend className="px-1 text-sm font-bold text-gray-700">{group.emoji} {group.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => {
                      const checked = data.categorySlugs.includes(item.id);
                      const disabled = categoriesLoading || !!categoriesError || (!checked && data.categorySlugs.length >= 20);
                      return (
                        <label key={item.id} className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? "border-orange-300 bg-orange-50 text-orange-800" : "border-gray-200 bg-white text-gray-700"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                          <input type="checkbox" data-testid={`input-parent-category-${item.id}`} checked={checked} disabled={disabled} onChange={() => toggleParent(item.id)} />
                          {item.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </FieldGroup>
          {categoriesLoading && <p role="status" className="mt-1 text-xs text-gray-500">Szakmakategóriák betöltése...</p>}
          {categoriesError && <p role="alert" className="mt-1 text-xs text-red-600">Nem sikerült betölteni a szakmakategóriákat: {categoriesError}</p>}
          {!categoriesLoading && !categoriesError && groups.length === 0 && <p role="status" className="mt-1 text-xs text-gray-500">Jelenleg nincs elérhető szakmakategória.</p>}
          {data.categorySlugs.length > 0 && (
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-bold text-[#0f1f4a] mb-1">Milyen konkrét munkákat vállalsz?</p>
              <p className="text-xs text-gray-600 mb-3">Csak az alább külön bejelölt alkategóriák jelennek meg szakmai specialitásként. A fő kategória kiválasztása nem jelöli be automatikusan ezeket.</p>
              {data.categorySlugs.map((parentSlug) => {
                const parent = groups.flatMap((group) => group.items).find((category) => category.id === parentSlug);
                const children = childrenByParent[parentSlug] ?? [];
                return (
                  <div key={parentSlug} className="mb-3 last:mb-0">
                    <p className="text-xs font-bold text-gray-700 mb-2">{parent?.label ?? parentSlug}</p>
                    {loadingParents.includes(parentSlug) ? (
                      <p role="status" className="text-xs text-gray-500">Alkategóriák betöltése...</p>
                    ) : childErrors[parentSlug] ? (
                      <div role="alert" className="flex items-center gap-2 text-xs text-red-700">
                        <span>Az alkategóriák betöltése sikertelen: {childErrors[parentSlug]}</span>
                        <button type="button" data-testid={`button-retry-subcategories-${parentSlug}`} onClick={() => setRetry((value) => value + 1)} className="font-bold underline">Újrapróbálom</button>
                      </div>
                    ) : children.length === 0 ? (
                      <p className="text-xs text-gray-500">Ehhez a kategóriához jelenleg nincs választható alkategória. A fő kategória így is érvényes.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {children.map((child) => {
                          const checked = data.subcategories.some((selected) => selected.parentSlug === parentSlug && selected.slug === child.slug);
                          const disabled = !checked && data.subcategories.length >= 50;
                          return (
                            <label key={child.slug} className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-xs ${checked ? "border-blue-300 bg-white text-[#1e3a8a]" : "border-blue-100 bg-white/70 text-gray-700"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                              <input type="checkbox" data-testid={`input-subcategory-${parentSlug}-${child.slug}`} checked={checked} disabled={disabled} onChange={() => toggleChild(parentSlug, child.slug)} />
                              {child.name}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              <p className="mt-2 text-[11px] text-gray-500">{data.categorySlugs.length}/20 fő kategória · {data.subcategories.length}/50 alkategória kiválasztva</p>
            </div>
          )}
          <div className="mt-2 p-3 bg-orange-50 border border-orange-100 rounded-xl">
            <label htmlFor={suggestionId} className="mb-1.5 block text-sm font-semibold text-orange-800">Nem találod a szakmádat? Javasold nekünk! (opcionális)</label>
            <input
              id={suggestionId}
              type="text"
              value={data.suggestedCategory}
              onChange={(e) => set("suggestedCategory", e.target.value)}
              placeholder="pl. Tetőfóliázó, Szalagfűrészes, Kazánszerelő..."
              maxLength={80}
              className="min-h-11 w-full rounded-lg border border-orange-200 bg-white px-3 py-2 text-base outline-none focus:border-[#f97316]"
            />
            {data.suggestedCategory.trim() && (
              <p className="text-xs text-orange-700 mt-1">A javaslatot külön vizsgáljuk; nem kerül fel automatikusan a listába.</p>
            )}
          </div>
        </div>
        <Field label="WhatsApp szám"><TextInput value={data.whatsapp} onChange={(v) => set("whatsapp", v)} placeholder="+36 30 123 4567" type="tel" inputMode="tel" /></Field>
        <Field label="Viber szám"><TextInput value={data.viber} onChange={(v) => set("viber", v)} placeholder="+36 30 123 4567" type="tel" inputMode="tel" /></Field>
        <Field label="Munkaidő (hétköznap)"><TextInput value={data.workingHoursWeekday} onChange={(v) => set("workingHoursWeekday", v)} placeholder="8:00–17:00" /></Field>
        <Field label="Munkaidő (hétvége)"><TextInput value={data.workingHoursWeekend} onChange={(v) => set("workingHoursWeekend", v)} placeholder="9:00–13:00" /></Field>
        <div className="sm:col-span-2">
          <Field label="Weboldal URL"><TextInput value={data.website} onChange={(v) => set("website", v)} placeholder="https://www.kovácsvillanyszerelo.hu" type="url" /></Field>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={descriptionId} className="mb-1 block text-sm font-semibold text-[#20365e]">Bemutatkozás</label>
          <textarea
            id={descriptionId}
            value={data.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Rövid bemutatkozás: tapasztalat, szakmai háttér, mit csinál..."
            rows={3}
            className="min-h-11 w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-base outline-none transition-colors resize-y"
          />
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
          Közösségi média
          <span className="text-xs font-normal text-red-600">* legalább egy kötelező</span>
        </h3>
        <p className="text-xs text-gray-500 mb-3">A közösségi media profilok növelik a bizalmat és segítenek az ügyfeleknek megismerni a munkáidat.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="TikTok URL"><TextInput value={data.tiktok} onChange={(v) => set("tiktok", v)} placeholder="https://tiktok.com/@felhasznalonev" type="url" inputMode="url" /></Field>
          <Field label="Instagram URL"><TextInput value={data.instagram} onChange={(v) => set("instagram", v)} placeholder="https://instagram.com/felhasznalonev" type="url" inputMode="url" /></Field>
          <Field label="Facebook URL"><TextInput value={data.facebook} onChange={(v) => set("facebook", v)} placeholder="https://facebook.com/oldalnev" type="url" inputMode="url" /></Field>
          <Field label="YouTube csatorna URL"><TextInput value={data.youtube} onChange={(v) => set("youtube", v)} placeholder="https://youtube.com/@csatornanev" type="url" inputMode="url" /></Field>
        </div>
      </div>
    </div>
  );
}
