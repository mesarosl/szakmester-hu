import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { Check, ChevronRight, ChevronLeft, Shield, Eye, EyeOff, Briefcase, MapPin, Mail, Phone, ChevronDown } from "lucide-react";
import { useWorkerProfessionGroups as useCategoryGroups } from "@/mirror/primary/lib/worker-professions-live";
import { CategoryGlyph } from "@/mirror/primary/components/categories/CategoryGlyph";
import { searchSettlements } from "@/mirror/primary/lib/hu-settlements";

/* ─────────────────────────────────────────── data ─── */

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

const WORK_TYPES = [
  {
    key: "full",
    emoji: "💼",
    title: "Teljes munkaidős",
    desc: "Hétfőtől péntekig, napi 8 óra — rendes állást keresek",
    color: "border-[#1e3a8a] bg-[#1e3a8a]/5",
    active: "border-[#1e3a8a] bg-[#1e3a8a]/15 ring-2 ring-[#1e3a8a]/40",
    check: "bg-[#1e3a8a]",
  },
  {
    key: "part",
    emoji: "⏰",
    title: "Részmunkaidős",
    desc: "Napi néhány óra vagy pár napot dolgoznék hetente",
    color: "border-[#f97316] bg-[#f97316]/5",
    active: "border-[#f97316] bg-[#f97316]/15 ring-2 ring-[#f97316]/40",
    check: "bg-[#f97316]",
  },
  {
    key: "occasional",
    emoji: "🗓️",
    title: "Alkalmi munka",
    desc: "Egy-egy feladatot vállalnék, projekt alapon, rugalmasan",
    color: "border-emerald-600 bg-emerald-50",
    active: "border-emerald-600 bg-emerald-100 ring-2 ring-emerald-400/40",
    check: "bg-emerald-600",
  },
  {
    key: "side",
    emoji: "➕",
    title: "Másodállás",
    desc: "A főállásom mellett keresek kiegészítő munkát",
    color: "border-violet-600 bg-violet-50",
    active: "border-violet-600 bg-violet-100 ring-2 ring-violet-400/40",
    check: "bg-violet-600",
  },
];

const WORKER_STATUSES = [
  { id: "other", title: "Egyéb munkakereső", description: "Jelenleg más élethelyzetben keresek munkát." },
  { id: "student", title: "Tanuló", description: "Tanulás mellett keresek munkát." },
  { id: "retired", title: "Nyugdíjas", description: "Nyugdíj mellett szeretnék dolgozni." },
] as const;

/* ─────────────────────────────────────── StepBar ─── */

function StepBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5 mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full flex-1 transition-all duration-500 ${
            i < step ? "bg-[#f97316]" : i === step ? "bg-[#1e3a8a]" : "bg-white/20"
          }`}
        />
      ))}
      <span className="text-white/50 text-xs shrink-0 ml-1">{step + 1}/{total}</span>
    </div>
  );
}

/* ─── CityAutocomplete ─── */
function CityAutocomplete({ value, onChange }: { value: string; onChange: (v: string) => void }) {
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
        value={value}
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="pl. Budapest, Debrecen..."
        className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
          {results.map((s) => (
            <li key={s.zip + s.label}>
              <button type="button" onClick={() => { onChange(s.label.startsWith("Budapest") ? "Budapest" : s.label); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 text-sm flex items-center justify-between gap-2">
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

/* ──────────────────────────────── AnimatedStep ─── */

function AnimatedStep({ children, stepKey }: { children: React.ReactNode; stepKey: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 30); return () => clearTimeout(t); }, [stepKey]);
  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(18px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────── HogyMukodik ─── */

function AnimatedContent({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transition: "opacity 0.4s ease, transform 0.4s ease" }}>
      {children}
    </div>
  );
}

function HogyMukodik() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "🛡️", title: "Kitöltöd a jelentkezést", desc: "Megadod a nyilvánosan használni kívánt nevet, elérhetőségeidet és a munkakeresési preferenciáidat.", time: "Jelentkezés", badge: "bg-orange-100 text-orange-700" },
    { num: 2, emoji: "🎯", title: "Külön engedélyezed a profilt", desc: "A keresőben csak kifejezett hozzájárulásoddal szerepelhetsz, és csak az admin jóváhagyása után.", time: "Hozzájárulás", badge: "bg-blue-100 text-blue-700" },
    { num: 3, emoji: "🔎", title: "Megjelenhet a keresőben", desc: "A jóváhagyott profilban a megjelenített név és a hozzájárulásban felsorolt szakmai adatok láthatók.", time: "Jóváhagyás után", badge: "bg-green-100 text-green-700" },
    { num: 4, emoji: "🤝", title: "Te döntesz az elérhetőségről", desc: "Telefonszámod és e-mail-címed nem kerül a nyilvános profilba; az érdeklődőkkel külön egyeztethetsz.", time: "Saját döntés", badge: "bg-purple-100 text-purple-700" },
  ];

  return (
    <div className="mb-6">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-white/10 hover:bg-white/15 rounded-2xl px-5 py-4 text-white font-bold transition-all border border-white/10 group"
      >
        <span className="flex items-center gap-3">
          <span className="text-2xl">💡</span>
          <span className="text-left">
            <span className="block text-base font-bold">Hogyan működik a munkakereső regisztráció?</span>
            <span className="text-white/50 text-xs font-normal">Kattints — profil előnézet is van!</span>
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-white/70 group-hover:text-white transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] px-6 py-7 text-center">
            <AnimatedContent>
              <div className="text-5xl mb-3">🛡️</div>
              <h2 className="text-xl font-black text-white mb-1">Névtelen munkakeresés — 4 lépés</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                A jelentkezés admin-ellenőrzésre kerül, nyilvános profil csak hozzájárulással jön létre.
              </p>
            </AnimatedContent>
          </div>

          <div className="p-6">
            {/* Steps */}
            <div className="space-y-3 mb-6">
              {steps.map((s, i) => (
                <AnimatedContent key={s.num} delay={i * 100}>
                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-[#1e3a8a] text-white font-black text-sm flex items-center justify-center shrink-0">
                      {s.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-lg">{s.emoji}</span>
                        <span className="font-bold text-gray-900 text-sm">{s.title}</span>
                        <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{s.time}</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                </AnimatedContent>
              ))}
            </div>

            {/* Privacy highlight */}
            <AnimatedContent delay={400}>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-green-50 border-2 border-green-100 rounded-2xl p-3 text-center">
                  <Eye className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <p className="text-xs font-bold text-green-800 mb-1">Hozzájárulás után látható:</p>
                  <p className="text-[10px] text-green-700">✓ Megjelenített név</p>
                  <p className="text-[10px] text-green-700">✓ Szakmai adatok</p>
                  <p className="text-[10px] text-green-700">✓ Vállalt helyek, munkarend</p>
                </div>
                <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-3 text-center">
                  <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-red-800 mb-1">Titokban marad:</p>
                  <p className="text-[10px] text-red-700">🔒 Teljes neved</p>
                  <p className="text-[10px] text-red-700">🔒 Telefonszámod</p>
                  <p className="text-[10px] text-red-700">🔒 E-mail címed</p>
                  <p className="text-[10px] text-red-700">🔒 Lakóhelyed</p>
                </div>
              </div>
            </AnimatedContent>

            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-bold text-sm transition-colors"
            >
              Rendben, megértettem — regisztrálok! →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────── InfoBox ─── */

function InfoBox({ emoji, title, children }: { emoji: string; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 mb-5">
      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0">{emoji}</span>
        <div>
          <p className="font-bold text-amber-900 text-sm">{title}</p>
          <div className="text-amber-800 text-sm mt-1 leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────── Main ─── */

interface FormData {
  firstName: string;
  lastName: string;
  displayName: string;
  workTypes: string[];
  workerStatus: "other" | "student" | "retired";
  workCountries: string[];
  workCounties: string[];
  categories: string[];
  subcategories: Array<{ parentSlug: string; slug: string }>;
  phone: string;
  county: string;
  city: string;
  email: string;
  bio: string;
  experienceDescription: string;
  publicSearchConsent: boolean;
}

type CountryOption = { code: string; name: string };

const TOTAL_STEPS = 4;

export function MunkakersoRegisztracio() {
  useSeo({
    title: "Munkakereső regisztráció | SZAKMESTER.hu",
    description: "Adja meg a keresett munkát, helyszínt és munkarendet. Profilja csak hozzájárulása és admin-jóváhagyás után jelenik meg.",
  });

  const { groups: categoryGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const categories = categoryGroups.flatMap((group) => group.items);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [subcategoryOptions, setSubcategoryOptions] = useState<Record<string, Array<{ slug: string; name: string }>>>({});
  const [subcategoryError, setSubcategoryError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    displayName: "",
    workTypes: [],
    workerStatus: "other",
    workCountries: [],
    workCounties: [],
    categories: [],
    subcategories: [],
    phone: "",
    county: "",
    city: "",
    email: "",
    bio: "",
    experienceDescription: "",
    publicSearchConsent: false,
  });

  function setF<K extends keyof FormData>(k: K, v: FormData[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
    setError(null);
  }

  function toggleWorkType(key: string) {
    setForm((prev) => ({
      ...prev,
      workTypes: prev.workTypes.includes(key)
        ? prev.workTypes.filter((k) => k !== key)
        : [...prev.workTypes, key],
    }));
    setError(null);
  }

  function toggleCategory(id: string) {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(id)
        ? prev.categories.filter((c) => c !== id)
        : [...prev.categories, id],
      subcategories: prev.categories.includes(id) ? prev.subcategories.filter((child) => child.parentSlug !== id) : prev.subcategories,
    }));
    setError(null);
  }

  useEffect(() => {
    let current = true;
    const selected = form.categories;
    setSubcategoryError(null);
    Promise.all(selected.map(async (parent) => {
      const response = await fetch(`${import.meta.env.BASE_URL}php/worker-profession-specialties.php?parent=${encodeURIComponent(parent)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Az alkategóriák nem érhetők el.");
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error("Hibás alkategória-adatok.");
      return [parent, rows] as const;
    })).then((entries) => {
      if (current) setSubcategoryOptions(Object.fromEntries(entries));
    }).catch((error: unknown) => {
      if (current) setSubcategoryError(error instanceof Error ? error.message : "Az alkategóriák nem érhetők el.");
    });
    return () => { current = false; };
  }, [form.categories]);

  useEffect(() => {
    let current = true;
    fetch(`${import.meta.env.BASE_URL}data/work-countries.json`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every((item) =>
          item && typeof item.code === "string" && /^[A-Z]{2}$/.test(item.code) &&
          typeof item.name === "string" && item.name.trim()
        )) throw new Error("Hibás országlista");
        if (current) setCountries(data as CountryOption[]);
      })
      .catch(() => {
        if (current) setCountriesError("Az országlista nem tölthető be. Próbálja újra később.");
      });
    return () => { current = false; };
  }, []);

  function toggleSubcategory(parentSlug: string, slug: string) {
    setForm((prev) => ({
      ...prev,
      subcategories: prev.subcategories.some((child) => child.parentSlug === parentSlug && child.slug === slug)
        ? prev.subcategories.filter((child) => child.parentSlug !== parentSlug || child.slug !== slug)
        : [...prev.subcategories, { parentSlug, slug }],
    }));
    setError(null);
  }

  function validateCategories(): string | null {
    if (categoriesLoading) return "A szakmakategóriák betöltése folyamatban van. Próbáld újra később.";
    if (categoriesError) return `A szakmakategóriák nem tölthetők be: ${categoriesError}`;
    if (!categories.length) return "Jelenleg nem érhetők el szakmakategóriák.";
    if (form.categories.length === 0) return "Válassz legalább egy szakmát!";
    if (form.categories.some((id) => !categories.some((category) => category.id === id))) {
      return "A kiválasztott szakmák listája megváltozott. Ellenőrizd a szakmaválasztást!";
    }
    return null;
  }

  function validateStep(): string | null {
    if (step === 0) {
      if (!form.firstName.trim() || !form.lastName.trim()) return "Add meg a nevedet!";
    }
    if (step === 1) {
      if (form.workTypes.length === 0) return "Válassz legalább egy munkaidő típust!";
      if (!WORKER_STATUSES.some((item) => item.id === form.workerStatus)) return "Válaszd ki a munkakeresői státuszodat!";
      if (countriesError) return countriesError;
      if (!countries.length) return "Az országlista betöltése folyamatban van.";
      if (form.workCountries.length === 0) return "Válaszd ki, melyik országokban vállalsz munkát!";
      const categoryValidationError = validateCategories();
      if (categoryValidationError) return categoryValidationError;
    }
    if (step === 2) {
      if (!form.phone.trim()) return "Telefonszám kötelező";
      if (!form.county) return "Válassz megyét";
      if (!form.city.trim()) return "Add meg a várost";
    }
    if (step === 3) {
      if (!form.email.includes("@")) return "Érvényes e-mail cím szükséges";
      if (!form.publicSearchConsent) return "A nyilvános profil készítéséhez kérjük, erősítsd meg a hozzájárulásodat.";
    }
    return null;
  }

  function next() {
    const err = validateStep();
    if (err) { setError(err); return; }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function prev() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleSubmit() {
    const err = validateStep();
    if (err) { setError(err); return; }
    const categoryValidationError = validateCategories();
    if (categoryValidationError) { setError(categoryValidationError); return; }
    setLoading(true);
    setError(null);
    try {
      const displayName = form.displayName.trim() ||
        `${form.firstName.charAt(0)}. ${form.lastName}`;

      const res = await fetch("/php/submit.php?type=register-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.toLowerCase().trim(),
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          displayName,
          phone: form.phone.trim(),
          county: form.county,
          city: form.city.trim(),
          categorySlugs: form.categories
            .map((id) => categories.find((category) => category.id === id)?.id)
            .filter((slug): slug is string => Boolean(slug)),
          subcategories: form.subcategories,
          specialty: form.categories
            .map((id) => categories.find((category) => category.id === id)?.label ?? id)
            .join(", "),
          workTypes: form.workTypes,
          workType: form.workTypes.join(","),
          workerStatus: form.workerStatus,
          workCountries: form.workCountries,
          workCounties: form.workCounties,
          bio: form.bio.trim(),
          experienceDescription: form.experienceDescription.trim(),
          publicSearchConsent: form.publicSearchConsent,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Regisztráció sikertelen");
      }
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setLoading(false);
    }
  }

  /* ── success ── */
  if (success) {
    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <div
            className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6"
            style={{ animation: "bounceIn 0.6s ease" }}
          >
            <span className="text-5xl">🎉</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">A jelentkezésed beérkezett</h2>
          <p className="text-gray-600 mb-1 text-sm">
            Az admin először ellenőrzi. Csak jóváhagyás után, a megadott hozzájárulásod szerint válik kereshetővé.
          </p>
          <p className="text-xs text-gray-400 mb-8">
            Fiókot és jelszót most nem hozunk létre, elérhetőségeidet nem tesszük közzé.
          </p>
          <div className="bg-[#1e3a8a]/5 rounded-2xl p-4 mb-6 text-left">
              <p className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wide mb-2">Az admin-jóváhagyásra küldött profil:</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.displayName || `${form.firstName.charAt(0)}. ${form.lastName}`} (becenév)
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.categories.map((id) => categories.find((category) => category.id === id)?.label ?? id).join(", ")}
              </div>
              {form.subcategories.length > 0 && (
                <div className="flex items-start gap-2 text-sm text-gray-700">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />
                  {form.subcategories.map((selected) => subcategoryOptions[selected.parentSlug]?.find((child) => child.slug === selected.slug)?.name ?? selected.slug).join(", ")}
                </div>
              )}
              <p className="text-xs text-gray-600"><strong>Munkaidő:</strong> {form.workTypes.map((id) => WORK_TYPES.find((item) => item.key === id)?.title ?? id).join(", ")}</p>
              <p className="text-xs text-gray-600"><strong>Státusz:</strong> {WORKER_STATUSES.find((item) => item.id === form.workerStatus)?.title}</p>
              <p className="text-xs text-gray-600"><strong>Vállalt országok:</strong> {form.workCountries.map((code) => countries.find((country) => country.code === code)?.name ?? code).join(", ")}</p>
              {form.workCounties.length > 0 && <p className="text-xs text-gray-600"><strong>Vállalt megyék:</strong> {form.workCounties.join(", ")}</p>}
              {form.bio && <p className="text-xs text-gray-600 mt-2">{form.bio}</p>}
              {form.experienceDescription && <p className="text-xs text-gray-600 mt-2">{form.experienceDescription}</p>}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs font-bold text-red-600 mb-1">🔒 Ami rejtve marad:</p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Teljes neved: {form.firstName} {form.lastName}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Telefonod: {form.phone}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                E-mail-címed és lakóhelyed
              </div>
            </div>
          </div>
          <Link href="/munkat-keresok">
            <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors">
              Munkakeresők megtekintése →
            </button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── layout ── */
  return (
    <div className="min-h-screen bg-[#0f1f4a] py-10 px-4">
      <div className="max-w-xl mx-auto">

        {/* Logo */}
        <div className="text-center mb-6">
          <Link href="/">
            <span className="text-3xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
        </div>

        {/* Hogyan működik accordion */}
        <HogyMukodik />

        {/* Step bar */}
        <StepBar step={step} total={TOTAL_STEPS} />

        <div role="status" className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950">
          A jelentkezés az admin ellenőrzésére kerül. Profilod csak a külön hozzájárulásod és jóváhagyás után lesz kereshető.
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* ── STEP 0: Személyazonosság + privátság ── */}
          {step === 0 && (
            <AnimatedStep stepKey={0}>
              {/* Hero illusztráció */}
              <div className="bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] px-6 py-8 text-center">
                <div className="text-7xl mb-3" style={{ animation: "pulse 2s infinite" }}>🛡️</div>
                  <h1 className="text-xl font-black text-white mb-1">Te választod meg a nyilvános neved</h1>
                <p className="text-blue-200 text-sm max-w-xs mx-auto">
                    Teljes neved, telefonszámod, e-mail-címed és lakóhelyed nem jelenik meg. Profil csak hozzájárulással és admin-jóváhagyás után kerülhet a keresőbe.
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="🤫" title="Miért jó ez neked?">
                  <p>A profilodon <strong>csak a beceneved jelenik meg</strong> — például „Kovács G." vagy „Péter villanyszerelő".</p>
                  <p className="mt-1">A <strong>telefonszámodat és teljes nevedet</strong> csak az kapja meg, akinek te adod oda.</p>
                </InfoBox>

                {/* Vizualizáció: mi látható vs rejtett */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-3 text-center">
                    <Eye className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-green-800 mb-1">Hozzájárulás után látható:</p>
                    <p className="text-xs text-green-700">✓ Becenév, szakma</p>
                    <p className="text-xs text-green-700">✓ Választott munkarend, státusz</p>
                    <p className="text-xs text-green-700">✓ Vállalt ország, megye</p>
                  </div>
                  <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-3 text-center">
                    <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                    <p className="text-xs font-bold text-red-800 mb-1">Titokban marad:</p>
                    <p className="text-xs text-red-700">🔒 Teljes név</p>
                    <p className="text-xs text-red-700">🔒 Telefonszám</p>
                    <p className="text-xs text-red-700">🔒 E-mail, lakóhely</p>
                  </div>
                </div>

                {/* Mezők */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Keresztnév <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.firstName}
                        onChange={(e) => setF("firstName", e.target.value)}
                        maxLength={80}
                        placeholder="Péter"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Titokban marad</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Vezetéknév <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.lastName}
                        onChange={(e) => setF("lastName", e.target.value)}
                        maxLength={80}
                        placeholder="Kovács"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Titokban marad</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Becenév / Megjelenítési név
                    </label>
                    <input
                      value={form.displayName}
                      onChange={(e) => setF("displayName", e.target.value)}
                      maxLength={100}
                      placeholder="pl. Péter villanyszerelő vagy P. Kovács"
                      className="w-full rounded-xl border-2 border-[#1e3a8a]/40 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors bg-blue-50/40"
                    />
                    <p className="text-[10px] text-[#1e3a8a] mt-0.5 font-medium">
                      👁️ Ez jelenik meg nyilvánosan. Ha üresen hagyod, automatikusan töltjük ki.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Rövid bemutatkozás (opcionális)
                    </label>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setF("bio", e.target.value)}
                      maxLength={1500}
                      rows={2}
                      placeholder="pl. 15 éve dolgozom villanyszerelőként, főleg lakásfelújításokon..."
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none resize-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── STEP 1: Munkaidő + kategóriák ── */}
          {step === 1 && (
            <AnimatedStep stepKey={1}>
              <div className="bg-gradient-to-br from-[#f97316] to-[#c2410c] px-6 py-7 text-center">
                <div className="text-6xl mb-2">🎯</div>
                <h1 className="text-xl font-black text-white mb-1">Milyen munkát keresel?</h1>
                <p className="text-orange-100 text-sm">
                  Lehet több is — mindent bepipálhatsz ami rád illik
                </p>
              </div>

              <div className="p-6">
                {/* Munkaidő típus */}
                <h2 className="text-sm font-black text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#f97316]" />
                  Munkaidő típusa
                  <span className="text-red-500">*</span>
                  <span className="ml-auto text-xs text-gray-400 font-normal">Több is választható</span>
                </h2>
                <div className="space-y-2.5 mb-6">
                  {WORK_TYPES.map((wt) => {
                    const isActive = form.workTypes.includes(wt.key);
                    return (
                      <button
                        key={wt.key}
                        type="button"
                        onClick={() => toggleWorkType(wt.key)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
                          isActive ? wt.active : wt.color + " hover:opacity-80"
                        }`}
                      >
                        <span className="text-3xl shrink-0">{wt.emoji}</span>
                        <div className="flex-1">
                          <p className="font-black text-gray-900 text-sm">{wt.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{wt.desc}</p>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                          isActive ? wt.check + " border-transparent" : "border-gray-300"
                        }`}>
                          {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <fieldset className="mb-6">
                  <legend className="text-sm font-black text-gray-900 mb-2">Milyen élethelyzetben keresel munkát?</legend>
                  <p className="text-xs text-gray-500 mb-3">Ezt a státuszt a jóváhagyott profilodon is megjelenítjük.</p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {WORKER_STATUSES.map((status) => (
                      <button key={status.id} type="button" aria-pressed={form.workerStatus === status.id}
                        onClick={() => setF("workerStatus", status.id)}
                        className={`rounded-xl border-2 p-3 text-left transition-colors ${form.workerStatus === status.id ? "border-[#1e3a8a] bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300"}`}>
                        <span className="block text-sm font-bold text-gray-900">{status.title}</span>
                        <span className="mt-1 block text-xs text-gray-500">{status.description}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mb-6 rounded-2xl border border-gray-200 p-4">
                  <legend className="px-1 text-sm font-black text-gray-900">Mely országokban vállalsz munkát?</legend>
                  {countriesError ? <p className="text-sm text-red-700" role="alert">{countriesError}</p> :
                    countries.length === 0 ? <p className="text-sm text-gray-500" role="status">Az országok betöltése…</p> :
                      <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto rounded-xl border-2 border-gray-200 bg-white p-3 sm:grid-cols-3">
                        {countries.map((country) => <label key={country.code} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2 py-2 text-xs text-gray-700">
                          <input type="checkbox" checked={form.workCountries.includes(country.code)}
                            onChange={() => setForm((current) => {
                              const selected = current.workCountries.includes(country.code)
                                ? current.workCountries.filter((code) => code !== country.code)
                                : [...current.workCountries, country.code];
                              return { ...current, workCountries: selected, workCounties: selected.includes("HU") ? current.workCounties : [] };
                            })} />
                          {country.name}
                        </label>)}
                      </div>}
                  <p className="mt-2 text-[11px] text-gray-500">Több ország is kijelölhető.</p>
                </fieldset>

                {form.workCountries.includes("HU") && (
                  <fieldset className="mb-6 rounded-2xl border border-gray-200 p-4">
                    <legend className="px-1 text-sm font-black text-gray-900">Mely magyar megyékben vállalsz munkát?</legend>
                    <p className="mb-3 text-xs text-gray-500">Nincs kijelölt megye esetén minden magyar megye megfelel.</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {COUNTIES.map((county) => <label key={county} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2 py-2 text-xs text-gray-700">
                        <input type="checkbox" checked={form.workCounties.includes(county)}
                          onChange={() => setForm((current) => ({ ...current,
                            workCounties: current.workCounties.includes(county)
                              ? current.workCounties.filter((name) => name !== county)
                              : [...current.workCounties, county],
                          }))} />
                        {county}
                      </label>)}
                    </div>
                  </fieldset>
                )}

                {/* Kategóriák */}
                <h2 className="text-sm font-black text-gray-900 mb-1 flex items-center gap-2">
                  🔧 Szakma / Kategória
                  <span className="text-red-500">*</span>
                  <span className="ml-auto text-xs text-gray-400 font-normal">Több is választható</span>
                </h2>
                <p className="text-xs text-gray-500 mb-3">
                  Azok a munkáltatók és hirdetők látnak téged, akik az általad választott szakmában keresnek valakit.
                </p>
                {categoriesLoading && <p role="status" className="mb-3 text-sm text-gray-500">Szakmakategóriák betöltése...</p>}
                {categoriesError && <p role="alert" className="mb-3 text-sm text-red-600">Nem sikerült betölteni a szakmakategóriákat: {categoriesError}</p>}
                {!categoriesLoading && !categoriesError && categories.length === 0 && <p role="status" className="mb-3 text-sm text-gray-500">Jelenleg nincs elérhető szakmakategória.</p>}
                {!categoriesLoading && !categoriesError && categories.length > 0 && <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const isActive = form.categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                          isActive
                            ? "border-[#1e3a8a] bg-[#1e3a8a] text-white shadow-md scale-105"
                            : "border-gray-200 bg-white text-gray-700 hover:border-[#1e3a8a]/50"
                        }`}
                      >
                        <CategoryGlyph icon={cat.emoji} size={16} />
                        {cat.label}
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>}
                {form.categories.some((id) => !categories.some((category) => category.id === id)) && (
                  <p role="alert" className="mt-2 text-xs text-amber-700">Egy korábban kiválasztott szakma már nem érhető el. Válassz új szakmát a folytatáshoz.</p>
                )}
                {form.categories.length > 0 && (
                  <p className="text-xs text-[#1e3a8a] font-semibold mt-2">
                    ✓ {form.categories.length} szakma kiválasztva
                  </p>
                )}
                {subcategoryError && <p role="alert" className="mt-3 text-sm text-red-600">{subcategoryError}</p>}
                {form.categories.map((parentSlug) => {
                  const parent = categories.find((category) => category.id === parentSlug);
                  const children = subcategoryOptions[parentSlug] ?? [];
                  return children.length ? <fieldset key={parentSlug} className="mt-5 rounded-xl border p-4">
                    <legend className="px-1 font-bold text-sm">{parent?.label ?? parentSlug} – tapasztalat részterületei</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {children.map((child) => <label key={child.slug} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={form.subcategories.some((item) => item.parentSlug === parentSlug && item.slug === child.slug)} onChange={() => toggleSubcategory(parentSlug, child.slug)} />
                        {child.name}
                      </label>)}
                    </div>
                  </fieldset> : null;
                })}
                <div className="mt-5">
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Tapasztalat leírása (opcionális)</label>
                  <textarea value={form.experienceDescription} onChange={(e) => setF("experienceDescription", e.target.value)} maxLength={3000} rows={4} placeholder="Írja le röviden a kapcsolódó gyakorlati tapasztalatát." className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]" />
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── STEP 2: Elérhetőség + helyszín ── */}
          {step === 2 && (
            <AnimatedStep stepKey={2}>
              <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">📍</div>
                <h1 className="text-xl font-black text-white mb-1">Elérhetőség és lakóhely</h1>
                <p className="text-emerald-200 text-sm">A telefonszám és lakóhely kizárólag a privát adminisztrációhoz kell.</p>
              </div>

              <div className="p-6">
                <InfoBox emoji="📞" title="A telefonod védett">
                  A telefonszámodat, e-mail-címedet és lakóhelyedet nem jelenítjük meg a nyilvános keresőben.
                </InfoBox>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#f97316]" />
                      Telefonszám <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setF("phone", e.target.value)}
                      maxLength={40}
                      placeholder="+36 30 123 4567"
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-400 mt-0.5">🔒 Nem jelenik meg nyilvánosan</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
                        Lakóhely megye <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={form.county}
                        onChange={(e) => setF("county", e.target.value)}
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                      >
                        <option value="">Válassz...</option>
                        {COUNTIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Nem jelenik meg a profilodon</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        Lakóhely település <span className="text-red-500">*</span>
                      </label>
                      <CityAutocomplete value={form.city} onChange={(v) => setF("city", v)} />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Nem jelenik meg a profilodon</p>
                    </div>
                  </div>

                  {/* Vizuális profil preview */}
                  {(form.displayName || form.firstName) && (
                    <div className="bg-gray-50 rounded-2xl border-2 border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Előnézet — így jelenik meg a profilod:</p>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white font-black text-lg">
                          {(form.displayName || form.firstName).charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-black text-gray-900 text-sm">
                          {form.displayName || `${form.firstName.charAt(0)}. ${form.lastName}`}
                          </p>
                          <p className="text-xs text-gray-500">
                            {form.categories.slice(0, 2).map((id) => categories.find((category) => category.id === id)?.label ?? id).join(", ")}
                            {form.categories.length > 2 ? ` +${form.categories.length - 2}` : ""}
                          </p>
                          {form.workCountries.length > 0 && <p className="text-xs text-gray-400">📍 {form.workCountries.map((code) => countries.find((country) => country.code === code)?.name || code).join(", ")}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── STEP 3: Kapcsolat, összefoglaló és közzétételi hozzájárulás ── */}
          {step === 3 && (
            <AnimatedStep stepKey={3}>
              <div className="bg-gradient-to-br from-purple-700 to-purple-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">🛡️</div>
                <h1 className="text-xl font-black text-white mb-1">Ellenőrzés és nyilvánosság</h1>
                <p className="text-purple-200 text-sm">Fiók és jelszó létrehozása még nem történik.</p>
              </div>
              <div className="space-y-4 p-6">
                <InfoBox emoji="✉️" title="Az e-mail csak a jelentkezéshez kell">
                  E-mail-címed és telefonszámod az admin ellenőrzésére szolgál. A nyilvános profilban nem jelenik meg.
                </InfoBox>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-gray-700">
                    <Mail className="h-3.5 w-3.5 text-[#f97316]" />
                    E-mail cím <span className="text-red-500">*</span>
                  </label>
                  <input type="email" value={form.email} onChange={(event) => setF("email", event.target.value)}
                    placeholder="pelda@gmail.com" autoComplete="email"
                    className="w-full rounded-xl border-2 border-gray-200 px-3 py-3 text-sm outline-none transition-colors focus:border-purple-600" />
                  <p className="mt-0.5 text-[10px] text-gray-400">🔒 Nem jelenik meg nyilvánosan.</p>
                </div>
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                  <p className="mb-2 text-xs font-black uppercase tracking-wide text-gray-700">A beküldendő profilod</p>
                  <ul className="space-y-1 text-xs text-gray-600">
                    <li><strong>Nyilvános név:</strong> {form.displayName || `${form.firstName.charAt(0)}. ${form.lastName}`}</li>
                    <li><strong>Kategóriák:</strong> {form.categories.map((id) => categories.find((category) => category.id === id)?.label ?? id).join(", ")}</li>
                    <li><strong>Munkaidő:</strong> {form.workTypes.map((id) => WORK_TYPES.find((item) => item.key === id)?.title ?? id).join(", ")}</li>
                    <li><strong>Státusz:</strong> {WORKER_STATUSES.find((item) => item.id === form.workerStatus)?.title}</li>
                    <li><strong>Országok:</strong> {form.workCountries.map((code) => countries.find((country) => country.code === code)?.name ?? code).join(", ")}</li>
                    {form.workCounties.length > 0 && <li><strong>Vállalt megyék:</strong> {form.workCounties.join(", ")}</li>}
                    <li><strong>Hozzájárulás:</strong> csak az admin jóváhagyása után lesz kereshető.</li>
                  </ul>
                </div>
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
                  <input type="checkbox" checked={form.publicSearchConsent}
                    onChange={(event) => setF("publicSearchConsent", event.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#1e3a8a]" />
                  <span>
                    <strong>Hozzájárulok a fenti profil közzétételéhez admin-jóváhagyás után.</strong>
                    <span className="mt-1 block text-xs leading-relaxed">
                      A választott megjelenített név, kategóriák, munkavégzési célországok és megyék, munkaidő, státusz és általam megadott bemutatkozás jelenhet meg a keresőben. Teljes nevem, telefonszámom, e-mail-címem és lakóhelyem rejtve marad. Elérhetőségemet nem tesszük közzé.
                    </span>
                  </span>
                </label>
              </div>
            </AnimatedStep>
          )}
          {/* ── Error + Navigation ── */}
          <div className="px-6 pb-6">
            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-semibold">
                ⚠️ {error}
              </div>
            )}

            <div className="flex gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={prev}
                  className="flex items-center gap-1.5 px-5 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" /> Vissza
                </button>
              )}

              {step < TOTAL_STEPS - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black text-sm transition-colors"
                >
                  Tovább <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-colors disabled:opacity-50"
                >
                  {loading ? "Jelentkezés küldése…" : "Jelentkezés admin-jóváhagyásra →"}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
