import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Check, ChevronRight, ChevronLeft, Shield, Eye, EyeOff, Briefcase, MapPin, Mail, Lock, Phone, ChevronDown } from "lucide-react";
import { CATEGORY_GROUPS } from "@/lib/worker-professions";
import { CategoryIcon } from "@/lib/categoryIcons";
import { searchSettlements } from "@/lib/hr-settlements";

const REGISTRATION_PAUSED = true;
const REGISTRATION_PAUSED_NOTICE =
  "Registracija je privremeno pauzirana. Ovo je stariji informativni obrazac; popisi i polja su zaključani i ništa se ne šalje. Primjeri, brojke i opisi ne predstavljaju aktualnu ponudu ni statistiku.";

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
    title: "Puno radno vrijeme",
    desc: "Tražim redovan posao od ponedjeljka do petka, osam sati dnevno.",
    color: "border-[#1e3a8a] bg-[#1e3a8a]/5",
    active: "border-[#1e3a8a] bg-[#1e3a8a]/15 ring-2 ring-[#1e3a8a]/40",
    check: "bg-[#1e3a8a]",
  },
  {
    key: "part",
    emoji: "⏰",
    title: "Nepuno radno vrijeme",
    desc: "Radio/la bih nekoliko sati dnevno ili nekoliko dana tjedno.",
    color: "border-[#f97316] bg-[#f97316]/5",
    active: "border-[#f97316] bg-[#f97316]/15 ring-2 ring-[#f97316]/40",
    check: "bg-[#f97316]",
  },
  {
    key: "occasional",
    emoji: "🗓️",
    title: "Povremeni rad",
    desc: "Prihvatio/la bih pojedinačne zadatke ili fleksibilne projekte.",
    color: "border-emerald-600 bg-emerald-50",
    active: "border-emerald-600 bg-emerald-100 ring-2 ring-emerald-400/40",
    check: "bg-emerald-600",
  },
];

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
        placeholder="Mjesto prebivališta (stari informativni popis)"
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

function WorkerProfileMockup() {
  return (
    <div className="border-2 border-gray-100 rounded-2xl overflow-hidden shadow-md bg-white">
      <div className="bg-gradient-to-r from-[#1e3a8a] to-[#0f1f4a] px-4 py-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-[#f97316] flex items-center justify-center text-white font-black text-xl shrink-0">
          K
        </div>
        <div>
          <p className="font-black text-white text-sm">I. Horvat</p>
          <p className="text-xs text-blue-200">Električar · informatičar</p>
        </div>
        <div className="ml-auto text-right">
          <span className="bg-green-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Primjer</span>
        </div>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-green-50 border border-green-100 rounded-xl p-2 text-center">
            <Eye className="w-3.5 h-3.5 text-green-600 mx-auto mb-0.5" />
            <p className="text-[10px] font-bold text-green-800">Javni podaci — primjer</p>
            <p className="text-[10px] text-green-700">Nadimak, zanimanje, mjesto</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-2 text-center">
            <EyeOff className="w-3.5 h-3.5 text-red-500 mx-auto mb-0.5" />
            <p className="text-[10px] font-bold text-red-800">Privatni podaci</p>
            <p className="text-[10px] text-red-700">Puno ime, telefon</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-500 pt-3 border-t border-gray-100">
          <span>📍 Primjer lokacije</span>
          <span className="mx-1">·</span>
          <span>💼 Povremeno, nepuno radno vrijeme</span>
        </div>
      </div>
    </div>
  );
}

function HogyMukodik() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "🛡️", title: "Privatnost profila", desc: "Stariji opis predviđa javni nadimak, a ne puno ime. Ovo je samo primjer ranijeg koncepta.", time: "Primjer", badge: "bg-orange-100 text-orange-700" },
    { num: 2, emoji: "🎯", title: "Odabir zanimanja", desc: "Primjer odabira jednog ili više zanimanja u starijem obrascu.", time: "Primjer", badge: "bg-blue-100 text-blue-700" },
    { num: 3, emoji: "📱", title: "Prikaz profila", desc: "Ilustracija profila za tražitelja posla; kontaktiranje poslodavaca trenutačno nije aktivna usluga.", time: "Primjer", badge: "bg-green-100 text-green-700" },
    { num: 4, emoji: "💰", title: "Dogovor o radu", desc: "Stariji informativni opis mogućeg dogovora, ne aktualna ponuda ni jamstvo isplate.", time: "Primjer", badge: "bg-purple-100 text-purple-700" },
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
            <span className="block text-base font-bold">Stariji informativni prikaz za tražitelje posla</span>
            <span className="text-white/50 text-xs font-normal">Sadržaj obrasca — registracija nije aktivna ponuda</span>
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
              <h2 className="text-xl font-black text-white mb-1">Primjer profila tražitelja posla — 4 koraka</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                Stariji opis postupka; registracija, objava i povezivanje trenutačno nisu dostupni.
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
                  <p className="text-xs font-bold text-green-800 mb-1">Javni prikaz — primjer:</p>
                  <p className="text-[10px] text-green-700">✓ Nadimak</p>
                  <p className="text-[10px] text-green-700">✓ Zanimanje</p>
                  <p className="text-[10px] text-green-700">✓ Mjesto i područje</p>
                  <p className="text-[10px] text-green-700">✓ Vrsta radnog vremena</p>
                </div>
                <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-3 text-center">
                  <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-red-800 mb-1">Privatni podaci — primjer:</p>
                  <p className="text-[10px] text-red-700">🔒 Puno ime</p>
                  <p className="text-[10px] text-red-700">🔒 Telefonski broj</p>
                  <p className="text-[10px] text-red-700">🔒 E-adresa</p>
                  <p className="text-[10px] text-red-700">🔒 Lozinka</p>
                </div>
              </div>
            </AnimatedContent>

            {/* Profile preview */}
            <AnimatedContent delay={500}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  Ilustrativni prikaz profila:
                </p>
                <WorkerProfileMockup />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Primjer nije aktualna statistika ni obećanje objave.</p>
              </div>
            </AnimatedContent>

            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-bold text-sm transition-colors"
            >
              U redu, zatvori prikaz →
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
  currentlyEmployed: boolean;
  workTypes: string[];
  parentCategory: string;
  categories: string[];
  phone: string;
  county: string;
  city: string;
  email: string;
  password: string;
  password2: string;
  bio: string;
}

const TOTAL_STEPS = 4;
const CATEGORY_ITEMS = CATEGORY_GROUPS.flatMap((group) => group.items);

export function MunkakersoRegisztracio() {
  useSeo({
    title: "Tražitelj posla — informativni obrazac | MojMajstor",
    description: "Stariji informativni obrazac za tražitelje posla. Registracija je pauzirana i podaci se ne šalju.",
  });

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState<FormData>({
    firstName: "",
    lastName: "",
    displayName: "",
    currentlyEmployed: false,
    workTypes: [],
    parentCategory: "",
    categories: [],
    phone: "",
    county: "",
    city: "",
    email: "",
    password: "",
    password2: "",
    bio: "",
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
    }));
    setError(null);
  }

  function validateStep(): string | null {
    if (step === 0) {
      if (!form.firstName.trim() || !form.lastName.trim()) return "Unesite ime i prezime.";
      if (form.bio.trim().length < 30) return "Opis iskustva treba imati najmanje 30 znakova.";
    }
    if (step === 1) {
      if (form.workTypes.length === 0) return "Odaberite barem jednu vrstu radnog vremena.";
      if (!form.parentCategory) return "Odaberite glavnu kategoriju.";
      if (form.categories.length === 0) return "Odaberite barem jedno zanimanje.";
    }
    if (step === 2) {
      if (!form.phone.trim()) return "Telefonski broj je obavezan.";
      if (!form.county) return "Odaberite administrativno područje.";
      if (!form.city.trim()) return "Unesite mjesto.";
    }
    if (step === 3) {
      if (!form.email.includes("@")) return "Unesite valjanu e-adresu.";
      if (form.password.length < 8) return "Lozinka mora imati najmanje 8 znakova.";
      if (form.password !== form.password2) return "Lozinke se ne podudaraju.";
    }
    return null;
  }

  function next() {
    if (REGISTRATION_PAUSED) {
      setError(null);
      setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
      return;
    }
    const err = validateStep();
    if (err) { setError(err); return; }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function prev() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleSubmit() {
    if (REGISTRATION_PAUSED) return;
    const err = validateStep();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const displayName = form.displayName.trim() ||
        (form.currentlyEmployed
          ? `${form.firstName.charAt(0)}. ${form.lastName}`
          : `${form.firstName} ${form.lastName}`);

      const res = await fetch("/php/submit.php?type=register-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.toLowerCase().trim(),
          password: form.password,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          displayName,
          phone: form.phone.trim(),
          county: form.county,
          city: form.city.trim(),
          specialty: form.categories
            .map((id) => CATEGORY_ITEMS.find((category) => category.id === id)?.label ?? id)
            .join(", "),
          parentCategory: form.parentCategory,
          workType: form.workTypes.join(","),
          bio: form.bio.trim(),
          contactPreference: "phone",
        }),
      });
      if (!(res.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
        throw new Error("Poslužitelj nije potvrdio slanje valjanim JSON odgovorom. Profil nije registriran.");
      }
      const data = await res.json().catch(() => ({})) as { error?: string; ok?: boolean; status?: string };
      if (!res.ok || !data.ok || data.status !== "pending")
        throw new Error(data.error ?? "Registracija nije potvrđena.");
      setSuccess(true);
      // Google Ads konverzió: munkakereső regisztráció
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/munkas_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'munkas' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Došlo je do pogreške.");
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
            <span className="text-5xl">✓</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Prijava je zaprimljena — čeka pregled</h2>
          <p className="text-gray-600 mb-1 text-sm">
            Profil bi bio javno prikazan tek nakon odobrenja moderatora.
          </p>
          <p className="text-xs text-gray-400 mb-8">
            Do tada profil ne bi bio vidljiv poslodavcima i tvrtkama.
          </p>
          <div className="bg-[#1e3a8a]/5 rounded-2xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wide mb-2">Ami megjelenik a profilodon:</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.displayName || `${form.firstName.charAt(0)}. ${form.lastName}`} (nadimak)
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.categories.map((id) => CATEGORY_ITEMS.find((category) => category.id === id)?.label).join(", ")}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.city}, {form.county}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs font-bold text-red-600 mb-1">🔒 Ami REJTETT marad:</p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Teljes neved: {form.firstName} {form.lastName}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Telefonod: {form.phone}
              </div>
            </div>
          </div>
          <Link href="/trazim-posao">
            <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors">
              Pregled tražitelja posla →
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
            <span className="text-[#f97316]">MOJ</span>
            <span className="text-white">MAJSTOR</span>
            </span>
          </Link>
        </div>

        {/* Stariji informativni prikaz */}
        <HogyMukodik />

        <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-bold">Registracija je pauzirana</p>
          <p className="mt-1">{REGISTRATION_PAUSED_NOTICE}</p>
        </div>

        {/* Step bar */}
        <StepBar step={step} total={TOTAL_STEPS} />

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <fieldset disabled={REGISTRATION_PAUSED} className="m-0 min-w-0 border-0 p-0">
            <legend className="sr-only">Polja obrasca — privremeno zaključana</legend>

          {/* ── KORAK 1: Osnovni podaci i privatnost ── */}
          {step === 0 && (
            <AnimatedStep stepKey={0}>
              {/* Hero illusztráció */}
              <div className="bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] px-6 py-8 text-center">
                <div className="text-7xl mb-3" style={{ animation: "pulse 2s infinite" }}>🛡️</div>
                  <h1 className="text-xl font-black text-white mb-1">Primjer profila uz zaštitu privatnosti</h1>
                <p className="text-blue-200 text-sm max-w-xs mx-auto">
                  Ovaj stariji informativni opis prikazuje koncept privatnosti; ne opisuje aktivnu uslugu.
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="🤫" title="Informativni opis privatnosti">
                  <p>Prema starijem konceptu, na profilu bi se prikazivao <strong>nadimak</strong>, a ne puno ime.</p>
                  <p className="mt-1"><strong>Osobni i kontaktni podaci</strong> prikazani su samo kao polja obrasca; ništa se ne šalje.</p>
                </InfoBox>

                {/* Vizualizáció: mi látható vs rejtett */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-3 text-center">
                    <Eye className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-green-800 mb-1">Primjer javnog prikaza:</p>
                    <p className="text-xs text-green-700">✓ Nadimak</p>
                    <p className="text-xs text-green-700">✓ Zanimanje</p>
                    <p className="text-xs text-green-700">✓ Mjesto i područje</p>
                  </div>
                  <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-3 text-center">
                    <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                    <p className="text-xs font-bold text-red-800 mb-1">Privatni podaci — primjer:</p>
                    <p className="text-xs text-red-700">🔒 Puno ime</p>
                    <p className="text-xs text-red-700">🔒 Telefonski broj</p>
                    <p className="text-xs text-red-700">🔒 E-mail</p>
                  </div>
                </div>

                {/* Currently employed toggle */}
                <button
                  type="button"
                  onClick={() => setF("currentlyEmployed", !form.currentlyEmployed)}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 mb-5 text-left transition-all ${
                    form.currentlyEmployed
                      ? "border-amber-400 bg-amber-50"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    form.currentlyEmployed ? "bg-amber-400 border-amber-400" : "border-gray-300"
                  }`}>
                    {form.currentlyEmployed && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <div>
                  <p className="font-bold text-sm text-gray-900">Trenutačno radim kod drugog poslodavca</p>
                  <p className="text-xs text-gray-500">Opcija u starijem informativnom obrascu.</p>
                  </div>
                </button>

                {/* Mezők */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Ime <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.firstName}
                        onChange={(e) => setF("firstName", e.target.value)}
                        placeholder="Ime"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Titokban marad</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Prezime <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.lastName}
                        onChange={(e) => setF("lastName", e.target.value)}
                        placeholder="Prezime"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Titokban marad</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Nadimak / naziv za prikaz
                    </label>
                    <input
                      value={form.displayName}
                      onChange={(e) => setF("displayName", e.target.value)}
                      placeholder={
                        form.currentlyEmployed
                          ? `npr. ${form.lastName ? form.firstName.charAt(0) + ". " + form.lastName : "I. Horvat"}`
                          : `npr. ${form.firstName || "Ivan"} — električar`
                      }
                      className="w-full rounded-xl border-2 border-[#1e3a8a]/40 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors bg-blue-50/40"
                    />
                    <p className="text-[10px] text-[#1e3a8a] mt-0.5 font-medium">
                      👁️ Primjer polja za naziv profila; automatsko popunjavanje nije aktivno.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Opis radnog iskustva * (najmanje 30 znakova)
                    </label>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setF("bio", e.target.value)}
                      rows={2}
                      placeholder="Opišite iskustvo i vrste poslova (samo informativni prikaz)..."
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none resize-none transition-colors"
                    />
                    <p className="text-xs text-gray-400 mt-1">{form.bio.length} znakova (najmanje 30)</p>
                  </div>
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── KORAK 2: Radno vrijeme i kategorije ── */}
          {step === 1 && (
            <AnimatedStep stepKey={1}>
              <div className="bg-gradient-to-br from-[#f97316] to-[#c2410c] px-6 py-7 text-center">
                <div className="text-6xl mb-2">🎯</div>
                <h1 className="text-xl font-black text-white mb-1">Koju vrstu posla tražite?</h1>
                <p className="text-orange-100 text-sm">
                  U starijem obrascu bilo je moguće odabrati više opcija.
                </p>
              </div>

              <div className="p-6">
                {/* Munkaidő típus */}
                <h2 className="text-sm font-black text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#f97316]" />
                  Vrsta radnog vremena
                  <span className="text-red-500">*</span>
                  <span className="ml-auto text-xs text-gray-400 font-normal">Informativni primjer</span>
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

                {/* Kategória és szakmák */}
                <h2 className="text-sm font-black text-gray-900 mb-1 flex items-center gap-2">
                  🔧 Glavna kategorija i zanimanja
                  <span className="text-red-500">*</span>
                </h2>
                <p className="text-xs text-gray-500 mb-3">
                  Ovaj primjer prikazuje odabir kategorije i jednog ili više zanimanja.
                </p>
                <select
                  value={form.parentCategory}
                  onChange={(e) => setForm((prev) => ({ ...prev, parentCategory: e.target.value, categories: [] }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white mb-3"
                >
                  <option value="">Odaberite glavnu kategoriju...</option>
                  {CATEGORY_GROUPS.map((group) => (
                    <option key={group.id} value={group.label}>{group.emoji} {group.label}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2">
                  {(CATEGORY_GROUPS.find((group) => group.label === form.parentCategory)?.items ?? []).map((cat) => {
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
                        <CategoryIcon id={cat.id} size={17} stroke="#1e3a8a" strokeWidth={1.5} className="shrink-0" />
                        {cat.label}
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
                {form.categories.length > 0 && (
                  <p className="text-xs text-[#1e3a8a] font-semibold mt-2">
                    ✓ Odabrano zanimanja: {form.categories.length}
                  </p>
                )}
              </div>
            </AnimatedStep>
          )}

          {/* ── KORAK 3: Kontakt i lokacija ── */}
          {step === 2 && (
            <AnimatedStep stepKey={2}>
              <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">📍</div>
                <h1 className="text-xl font-black text-white mb-1">Kontakt i lokacija</h1>
                <p className="text-emerald-200 text-sm">
                  Stariji informativni opis načina prikaza kontaktnih podataka.
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="📞" title="Kontaktni podaci — informativno">
                  Ova polja su dio starijeg obrasca. Registracija je pauzirana i kontaktni podaci ne šalju se niti objavljuju.
                </InfoBox>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#f97316]" />
                      Telefonski broj <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setF("phone", e.target.value)}
                      placeholder="Telefonski broj"
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-400 mt-0.5">🔒 Polje je zaključano; podaci se ne šalju.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
                        Administrativno područje (stari popis) <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={form.county}
                        onChange={(e) => setF("county", e.target.value)}
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                      >
                        <option value="">Odaberite...</option>
                        {COUNTIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-gray-400 mt-0.5">👁️ Stariji informativni prikaz</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        Mjesto (stari popis) <span className="text-red-500">*</span>
                      </label>
                      <CityAutocomplete value={form.city} onChange={(v) => setF("city", v)} />
                      <p className="text-[10px] text-gray-400 mt-0.5">👁️ Stariji informativni prikaz</p>
                    </div>
                  </div>

                  {/* Vizuális profil preview */}
                  {(form.displayName || form.firstName) && (
                    <div className="bg-gray-50 rounded-2xl border-2 border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Ilustrativni prikaz starog profila:</p>
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#1e3a8a] flex items-center justify-center text-white font-black text-lg">
                          {(form.displayName || form.firstName).charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-black text-gray-900 text-sm">
                            {form.displayName || (form.currentlyEmployed
                              ? `${form.firstName.charAt(0)}. ${form.lastName}`
                              : `${form.firstName} ${form.lastName}`)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {form.categories.slice(0, 2).map((id) => CATEGORY_ITEMS.find((category) => category.id === id)?.label).join(", ")}
                            {form.categories.length > 2 ? ` +${form.categories.length - 2}` : ""}
                          </p>
                          {form.city && <p className="text-xs text-gray-400">📍 {form.city}{form.county ? `, ${form.county}` : ""}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── KORAK 4: Račun (e-adresa i lozinka) ── */}
          {step === 3 && (
            <AnimatedStep stepKey={3}>
              <div className="bg-gradient-to-br from-purple-700 to-purple-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">🔐</div>
                <h1 className="text-xl font-black text-white mb-1">Podaci za račun — primjer</h1>
                <p className="text-purple-200 text-sm">
                  Ovo su informativna polja; ništa se ne sprema ni šalje.
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="✉️" title="Podaci za račun — informativno">
                  Ovaj dio prikazuje starija polja za prijavu. Registracija je pauzirana i ovdje se ne prikupljaju podaci.
                </InfoBox>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#f97316]" />
                      E-adresa <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setF("email", e.target.value)}
                      placeholder="ime@example.com"
                      autoComplete="email"
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-purple-600 px-3 py-3 text-sm outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-400 mt-0.5">🔒 Polje je zaključano i ne šalje se.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#f97316]" />
                      Lozinka <span className="text-red-500">*</span>
                      <span className="ml-auto text-[10px] text-gray-400 font-normal">najmanje 8 znakova</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={(e) => setF("password", e.target.value)}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-purple-600 px-3 py-3 pr-10 text-sm outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Potvrdite lozinku <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={form.password2}
                      onChange={(e) => setF("password2", e.target.value)}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      className={`w-full rounded-xl border-2 px-3 py-3 text-sm outline-none transition-colors ${
                        form.password2 && form.password !== form.password2
                          ? "border-red-400 bg-red-50"
                          : form.password2 && form.password === form.password2
                          ? "border-green-400 bg-green-50"
                          : "border-gray-200"
                      } focus:border-purple-600`}
                    />
                    {form.password2 && form.password === form.password2 && (
                      <p className="text-[10px] text-green-600 mt-0.5 font-semibold">✓ Lozinke se podudaraju</p>
                    )}
                  </div>

                  {/* Összefoglaló */}
                  <div className="bg-[#0f1f4a]/5 rounded-2xl border border-[#0f1f4a]/10 p-4">
                    <p className="text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Sažetak informativnog obrasca:</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Nadimak: <strong>{form.displayName || (form.currentlyEmployed ? `${form.firstName.charAt(0)}. ${form.lastName}` : `${form.firstName} ${form.lastName}`)}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Radno vrijeme: <strong>{form.workTypes.map((k) => WORK_TYPES.find((w) => w.key === k)?.title).join(", ")}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Zanimanja: <strong>{form.categories.length}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Lokacija: <strong>{form.city}, {form.county}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedStep>
          )}

          </fieldset>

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
                  <ChevronLeft className="w-4 h-4" /> Natrag
                </button>
              )}

              {step < TOTAL_STEPS - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black text-sm transition-colors"
                >
                  Nastavi <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={loading || REGISTRATION_PAUSED}
                  className="flex-1 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {REGISTRATION_PAUSED ? "Registracija je pauzirana" : loading ? "Registracija..." : "🎉 Registrirajte se →"}
                </button>
              )}
            </div>

            {step === 0 && (
              <p className="text-center text-xs text-gray-400 mt-3">
                Već imate račun?{" "}
                <Link href="/prijava" className="text-[#1e3a8a] font-semibold hover:underline">
                  Prijava
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
