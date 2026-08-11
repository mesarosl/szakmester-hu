import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Check, ChevronRight, ChevronLeft, Shield, Eye, EyeOff, Briefcase, MapPin, Mail, Lock, Phone, ChevronDown } from "lucide-react";
import { MUNKAS_CATEGORIES as CATEGORIES } from "@/lib/categories";
import { searchSettlements } from "@/lib/de-at-settlements";

/* ─────────────────────────────────────────── data ─── */

const COUNTIES = [
  "Wien","Niederösterreich","Oberösterreich","Steiermark","Tirol",
  "Kärnten","Salzburg","Burgenland","Vorarlberg",
  "Bayern","Baden-Württemberg","Berlin","Brandenburg","Bremen",
  "Hamburg","Hessen","Mecklenburg-Vorpommern","Niedersachsen",
  "Nordrhein-Westfalen","Rheinland-Pfalz","Saarland","Sachsen",
  "Sachsen-Anhalt","Schleswig-Holstein","Thüringen",
];

const WORK_TYPES = [
  {
    key: "full",
    emoji: "💼",
    title: "Vollzeit",
    desc: "Montag bis Freitag, 8 Stunden täglich — ich suche eine Festanstellung",
    color: "border-[#1e3a8a] bg-[#1e3a8a]/5",
    active: "border-[#1e3a8a] bg-[#1e3a8a]/15 ring-2 ring-[#1e3a8a]/40",
    check: "bg-[#1e3a8a]",
  },
  {
    key: "part",
    emoji: "⏰",
    title: "Teilzeit",
    desc: "Einige Stunden täglich oder ein paar Tage pro Woche",
    color: "border-[#f97316] bg-[#f97316]/5",
    active: "border-[#f97316] bg-[#f97316]/15 ring-2 ring-[#f97316]/40",
    check: "bg-[#f97316]",
  },
  {
    key: "occasional",
    emoji: "🗓️",
    title: "Gelegenheitsarbeit",
    desc: "Einzelne Aufträge, projektbasiert, flexibel",
    color: "border-emerald-600 bg-emerald-50",
    active: "border-emerald-600 bg-emerald-100 ring-2 ring-emerald-400/40",
    check: "bg-emerald-600",
  },
];

/* ─────────────────────────────────────────── StepBar ─── */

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
        placeholder="z. B. Wien, Graz, München..."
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
          <p className="font-black text-white text-sm">P. Kaufmann</p>
          <p className="text-xs text-blue-200">Elektriker · IT-Fachmann</p>
        </div>
        <div className="ml-auto text-right">
          <span className="bg-green-400 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Aktiv</span>
        </div>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-green-50 border border-green-100 rounded-xl p-2 text-center">
            <Eye className="w-3.5 h-3.5 text-green-600 mx-auto mb-0.5" />
            <p className="text-[10px] font-bold text-green-800">Öffentlich</p>
            <p className="text-[10px] text-green-700">Spitzname, Beruf, Stadt</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-2 text-center">
            <EyeOff className="w-3.5 h-3.5 text-red-500 mx-auto mb-0.5" />
            <p className="text-[10px] font-bold text-red-800">Verborgen</p>
            <p className="text-[10px] text-red-700">Vollständiger Name, Telefon</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-500 pt-3 border-t border-gray-100">
          <span>📍 Wien, Niederösterreich</span>
          <span className="mx-1">·</span>
          <span>💼 Gelegenheit, Teilzeit</span>
        </div>
      </div>
    </div>
  );
}

function WieFunktioniertEs() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "🛡️", title: "Sie registrieren sich anonym", desc: "Ihr Name bleibt geheim — andere sehen nur Ihren Spitznamen. Falls Sie derzeit anderswo beschäftigt sind, erfährt Ihr Chef nichts davon.", time: "~3 Min.", badge: "bg-orange-100 text-orange-700" },
    { num: 2, emoji: "🎯", title: "Sie geben Ihren Beruf an", desc: "Elektriker, Maurer, Kfz-Mechaniker, Friseur... Sie können auch mehrere Berufe angeben.", time: "~1 Min.", badge: "bg-blue-100 text-blue-700" },
    { num: 3, emoji: "📱", title: "Arbeitgeber kontaktieren Sie", desc: "Geprüfte Arbeitgeber und Privatpersonen sehen Ihr Profil und machen Ihnen Angebote. Sie entscheiden, wen Sie annehmen.", time: "24–48 Std.", badge: "bg-green-100 text-green-700" },
    { num: 4, emoji: "💰", title: "Sie nehmen an — Sie werden bezahlt", desc: "Sie einigen sich, erledigen die Arbeit und erhalten Ihre Vergütung. Ganz einfach.", time: "Nach Wunsch", badge: "bg-purple-100 text-purple-700" },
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
            <span className="block text-base font-bold">Wie funktioniert die Arbeitssuchenden-Registrierung?</span>
            <span className="text-white/50 text-xs font-normal">Klicken Sie hier — Profilvorschau inklusive!</span>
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
              <h2 className="text-xl font-black text-white mb-1">Anonyme Jobsuche — 4 Schritte</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                Kostenlos. Ihr Name ist geschützt. Arbeitgeber kontaktieren Sie — nicht umgekehrt.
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
                  <p className="text-xs font-bold text-green-800 mb-1">Für alle sichtbar:</p>
                  <p className="text-[10px] text-green-700">✓ Spitzname</p>
                  <p className="text-[10px] text-green-700">✓ Beruf</p>
                  <p className="text-[10px] text-green-700">✓ Stadt, Bundesland</p>
                  <p className="text-[10px] text-green-700">✓ Arbeitszeitmodell</p>
                </div>
                <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-3 text-center">
                  <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-red-800 mb-1">Bleibt geheim:</p>
                  <p className="text-[10px] text-red-700">🔒 Ihr vollständiger Name</p>
                  <p className="text-[10px] text-red-700">🔒 Ihre Telefonnummer</p>
                  <p className="text-[10px] text-red-700">🔒 Ihre E-Mail-Adresse</p>
                  <p className="text-[10px] text-red-700">🔒 Ihr Passwort</p>
                </div>
              </div>
            </AnimatedContent>

            {/* Profile preview */}
            <AnimatedContent delay={500}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  So wird Ihr Profil für Arbeitgeber aussehen:
                </p>
                <WorkerProfileMockup />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Dies ist ein Muster — Ihres erscheint mit Ihrem eigenen Spitznamen und Beruf</p>
              </div>
            </AnimatedContent>

            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#0f1f4a] text-white font-bold text-sm transition-colors"
            >
              Verstanden — jetzt registrieren! →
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

export function MunkakersoRegisztracio() {
  useSeo({
    title: "Arbeitssuchenden-Registrierung | FACHMEISTER.eu",
    description: "Registrieren Sie sich als Arbeitssuchender — kostenlos, anonym, einfach.",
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
      if (!form.firstName.trim() || !form.lastName.trim()) return "Bitte geben Sie Ihren Namen an!";
    }
    if (step === 1) {
      if (form.workTypes.length === 0) return "Bitte wählen Sie mindestens ein Arbeitszeitmodell aus!";
      if (form.categories.length === 0) return "Bitte wählen Sie mindestens einen Beruf aus!";
    }
    if (step === 2) {
      if (!form.phone.trim()) return "Telefonnummer ist erforderlich";
      if (!form.county) return "Bitte wählen Sie ein Bundesland aus";
      if (!form.city.trim()) return "Bitte geben Sie die Stadt an";
    }
    if (step === 3) {
      if (!form.email.includes("@")) return "Eine gültige E-Mail-Adresse ist erforderlich";
      if (form.password.length < 8) return "Das Passwort muss mindestens 8 Zeichen lang sein";
      if (form.password !== form.password2) return "Die Passwörter stimmen nicht überein";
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
            .map((id) => CATEGORIES.find((c) => c.id === id)?.label ?? id)
            .join(", "),
          workType: form.workTypes.join(","),
          bio: form.bio.trim(),
          contactPreference: "phone",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Registrierung fehlgeschlagen");
      }
      setSuccess(true);
      // Google Ads Konversion: Arbeitssuchenden-Registrierung
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/munkas_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'munkas' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  }

  /* ── Erfolgreich ── */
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
          <h2 className="text-2xl font-black text-gray-900 mb-2">Erfolgreich registriert!</h2>
          <p className="text-gray-600 mb-1 text-sm">
            Ihr Profil erscheint bald auf der Seite <strong>Arbeitssuchende</strong>.
          </p>
          <p className="text-xs text-gray-400 mb-8">
            Arbeitgeber und Unternehmen werden Ihr Profil sehen — sie werden Sie kontaktieren.
          </p>
          <div className="bg-[#1e3a8a]/5 rounded-2xl p-4 mb-6 text-left">
            <p className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wide mb-2">Was in Ihrem Profil erscheint:</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.displayName || `${form.firstName.charAt(0)}. ${form.lastName}`} (Spitzname)
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.categories.map((id) => CATEGORIES.find((c) => c.id === id)?.label).join(", ")}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 shrink-0" />
                {form.city}, {form.county}
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs font-bold text-red-600 mb-1">🔒 Was VERBORGEN bleibt:</p>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Ihr vollständiger Name: {form.firstName} {form.lastName}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <EyeOff className="w-4 h-4 text-red-400 shrink-0" />
                Ihre Telefonnummer: {form.phone}
              </div>
            </div>
          </div>
          <Link href="/munkat-keresok">
            <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors">
              Arbeitssuchende ansehen →
            </button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── Layout ── */
  return (
    <div className="min-h-screen bg-[#0f1f4a] py-10 px-4">
      <div className="max-w-xl mx-auto">

        {/* Logo */}
        <div className="text-center mb-6">
          <Link href="/">
            <span className="text-3xl font-black">
              <span className="text-[#f97316]">FACH</span>
              <span className="text-white">MEISTER</span>
            </span>
          </Link>
        </div>

        {/* Wie funktioniert es Accordion */}
        <WieFunktioniertEs />

        {/* Step bar */}
        <StepBar step={step} total={TOTAL_STEPS} />

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* ── SCHRITT 0: Identität + Datenschutz ── */}
          {step === 0 && (
            <AnimatedStep stepKey={0}>
              {/* Hero-Illustration */}
              <div className="bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] px-6 py-8 text-center">
                <div className="text-7xl mb-3" style={{ animation: "pulse 2s infinite" }}>🛡️</div>
                <h1 className="text-xl font-black text-white mb-1">Ihr Name bleibt geheim</h1>
                <p className="text-blue-200 text-sm max-w-xs mx-auto">
                  Falls Sie derzeit beschäftigt sind, wird Ihr aktueller Arbeitgeber nicht erfahren, dass Sie einen neuen Job suchen.
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="🤫" title="Warum ist das gut für Sie?">
                  <p>In Ihrem Profil erscheint <strong>nur Ihr Spitzname</strong> — z. B. „M. Kaufmann" oder „Peter Elektriker".</p>
                  <p className="mt-1">Ihre <strong>Telefonnummer und Ihren vollständigen Namen</strong> erhält nur, wem Sie diese selbst mitteilen.</p>
                </InfoBox>

                {/* Visualisierung: was sichtbar vs. verborgen */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-3 text-center">
                    <Eye className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-green-800 mb-1">Für alle sichtbar:</p>
                    <p className="text-xs text-green-700">✓ Spitzname</p>
                    <p className="text-xs text-green-700">✓ Beruf</p>
                    <p className="text-xs text-green-700">✓ Stadt, Bundesland</p>
                  </div>
                  <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-3 text-center">
                    <EyeOff className="w-5 h-5 text-red-500 mx-auto mb-1" />
                    <p className="text-xs font-bold text-red-800 mb-1">Bleibt geheim:</p>
                    <p className="text-xs text-red-700">🔒 Vollständiger Name</p>
                    <p className="text-xs text-red-700">🔒 Telefonnummer</p>
                    <p className="text-xs text-red-700">🔒 E-Mail</p>
                  </div>
                </div>

                {/* Derzeit beschäftigt Toggle */}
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
                    <p className="font-bold text-sm text-gray-900">Ich bin derzeit anderweitig beschäftigt</p>
                    <p className="text-xs text-gray-500">Wir schlagen automatisch einen Spitznamen vor, um Ihre Privatsphäre zu schützen</p>
                  </div>
                </button>

                {/* Felder */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Vorname <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.firstName}
                        onChange={(e) => setF("firstName", e.target.value)}
                        placeholder="Peter"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Bleibt geheim</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Nachname <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.lastName}
                        onChange={(e) => setF("lastName", e.target.value)}
                        placeholder="Kaufmann"
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">🔒 Bleibt geheim</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Spitzname / Anzeigename
                    </label>
                    <input
                      value={form.displayName}
                      onChange={(e) => setF("displayName", e.target.value)}
                      placeholder={
                        form.currentlyEmployed
                          ? `z. B. ${form.lastName ? form.firstName.charAt(0) + ". " + form.lastName : "P. Kaufmann"}`
                          : `z. B. ${form.firstName || "Peter"} Elektriker`
                      }
                      className="w-full rounded-xl border-2 border-[#1e3a8a]/40 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none transition-colors bg-blue-50/40"
                    />
                    <p className="text-[10px] text-[#1e3a8a] mt-0.5 font-medium">
                      👁️ Dies wird öffentlich angezeigt. Wenn Sie es leer lassen, wird es automatisch ausgefüllt.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Kurze Vorstellung (optional)
                    </label>
                    <textarea
                      value={form.bio}
                      onChange={(e) => setF("bio", e.target.value)}
                      rows={2}
                      placeholder="z. B. Ich arbeite seit 15 Jahren als Elektriker, hauptsächlich bei Wohnungsrenovierungen..."
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none resize-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── SCHRITT 1: Arbeitszeitmodell + Kategorien ── */}
          {step === 1 && (
            <AnimatedStep stepKey={1}>
              <div className="bg-gradient-to-br from-[#f97316] to-[#c2410c] px-6 py-7 text-center">
                <div className="text-6xl mb-2">🎯</div>
                <h1 className="text-xl font-black text-white mb-1">Welche Art von Arbeit suchen Sie?</h1>
                <p className="text-orange-100 text-sm">
                  Mehreres möglich — alles ankreuzen, was auf Sie zutrifft
                </p>
              </div>

              <div className="p-6">
                {/* Arbeitszeitmodell */}
                <h2 className="text-sm font-black text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#f97316]" />
                  Arbeitszeitmodell
                  <span className="text-red-500">*</span>
                  <span className="ml-auto text-xs text-gray-400 font-normal">Mehrfachauswahl möglich</span>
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

                {/* Kategorien */}
                <h2 className="text-sm font-black text-gray-900 mb-1 flex items-center gap-2">
                  🔧 Beruf / Kategorie
                  <span className="text-red-500">*</span>
                  <span className="ml-auto text-xs text-gray-400 font-normal">Mehrfachauswahl möglich</span>
                </h2>
                <p className="text-xs text-gray-500 mb-3">
                  Arbeitgeber und Auftraggeber, die in Ihrem gewählten Berufsfeld suchen, werden Ihr Profil sehen.
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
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
                        <span>{cat.emoji}</span>
                        {cat.label}
                        {isActive && <Check className="w-3 h-3 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
                {form.categories.length > 0 && (
                  <p className="text-xs text-[#1e3a8a] font-semibold mt-2">
                    ✓ {form.categories.length} Beruf(e) ausgewählt
                  </p>
                )}
              </div>
            </AnimatedStep>
          )}

          {/* ── SCHRITT 2: Kontakt + Standort ── */}
          {step === 2 && (
            <AnimatedStep stepKey={2}>
              <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">📍</div>
                <h1 className="text-xl font-black text-white mb-1">Wo sind Sie und wie kann man Sie erreichen?</h1>
                <p className="text-emerald-200 text-sm">
                  Ihre Telefonnummer wird nur weitergegeben, wenn Sie es wünschen
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="📞" title="Ihre Telefonnummer ist geschützt">
                  Ihre Telefonnummer erscheint nicht öffentlich in Ihrem Profil. Sie wird vom System nur weitergegeben, wenn Sie eine Kontaktanfrage genehmigen.
                </InfoBox>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#f97316]" />
                      Telefonnummer <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setF("phone", e.target.value)}
                      placeholder="+43 660 123 4567"
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-400 mt-0.5">🔒 Wird nicht öffentlich angezeigt</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
                        Bundesland <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={form.county}
                        onChange={(e) => setF("county", e.target.value)}
                        className="w-full rounded-xl border-2 border-gray-200 focus:border-emerald-600 px-3 py-3 text-sm outline-none transition-colors"
                      >
                        <option value="">Bitte wählen...</option>
                        {COUNTIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-gray-400 mt-0.5">👁️ Erscheint in Ihrem Profil</p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                        Stadt <span className="text-red-500">*</span>
                      </label>
                      <CityAutocomplete value={form.city} onChange={(v) => setF("city", v)} />
                      <p className="text-[10px] text-gray-400 mt-0.5">👁️ Erscheint in Ihrem Profil</p>
                    </div>
                  </div>

                  {/* Visuelles Profil-Preview */}
                  {(form.displayName || form.firstName) && (
                    <div className="bg-gray-50 rounded-2xl border-2 border-gray-100 p-4">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">Vorschau — so erscheint Ihr Profil:</p>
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
                            {form.categories.slice(0, 2).map((id) => CATEGORIES.find((c) => c.id === id)?.label).join(", ")}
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

          {/* ── SCHRITT 3: Konto (E-Mail + Passwort) ── */}
          {step === 3 && (
            <AnimatedStep stepKey={3}>
              <div className="bg-gradient-to-br from-purple-700 to-purple-900 px-6 py-7 text-center">
                <div className="text-6xl mb-2">🔐</div>
                <h1 className="text-xl font-black text-white mb-1">Konto erstellen</h1>
                <p className="text-purple-200 text-sm">
                  Ihre E-Mail bleibt ebenfalls geheim — sie wird nur für die Anmeldung benötigt
                </p>
              </div>

              <div className="p-6">
                <InfoBox emoji="✉️" title="Wozu wird die E-Mail-Adresse benötigt?">
                  Die E-Mail-Adresse wird für die Anmeldung benötigt — <strong>wir geben sie niemals an Dritte weiter</strong> und sie erscheint nicht in Ihrem Profil. Falls Sie Ihr Passwort vergessen, können wir es darüber zurücksetzen.
                </InfoBox>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#f97316]" />
                      E-Mail-Adresse <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setF("email", e.target.value)}
                      placeholder="beispiel@gmail.com"
                      autoComplete="email"
                      className="w-full rounded-xl border-2 border-gray-200 focus:border-purple-600 px-3 py-3 text-sm outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-400 mt-0.5">🔒 Wird niemals öffentlich angezeigt</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#f97316]" />
                      Passwort <span className="text-red-500">*</span>
                      <span className="ml-auto text-[10px] text-gray-400 font-normal">mindestens 8 Zeichen</span>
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
                      Passwort bestätigen <span className="text-red-500">*</span>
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
                      <p className="text-[10px] text-green-600 mt-0.5 font-semibold">✓ Stimmt überein</p>
                    )}
                  </div>

                  {/* Zusammenfassung */}
                  <div className="bg-[#0f1f4a]/5 rounded-2xl border border-[#0f1f4a]/10 p-4">
                    <p className="text-xs font-black text-gray-700 mb-2 uppercase tracking-wide">Zusammenfassung — Ihre Angaben:</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Spitzname: <strong>{form.displayName || (form.currentlyEmployed ? `${form.firstName.charAt(0)}. ${form.lastName}` : `${form.firstName} ${form.lastName}`)}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Arbeitszeitmodell: <strong>{form.workTypes.map((k) => WORK_TYPES.find((w) => w.key === k)?.title).join(", ")}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Berufe: <strong>{form.categories.length} Kategorie(n)</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        <span>Standort: <strong>{form.city}, {form.county}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedStep>
          )}

          {/* ── Fehler + Navigation ── */}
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
                  <ChevronLeft className="w-4 h-4" /> Zurück
                </button>
              )}

              {step < TOTAL_STEPS - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0f1f4a] hover:bg-[#1e3a8a] text-white font-black text-sm transition-colors"
                >
                  Weiter <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-sm transition-colors disabled:opacity-50"
                >
                  {loading ? "Laden..." : "🎉 Kostenlos registrieren →"}
                </button>
              )}
            </div>

            {step === 0 && (
              <p className="text-center text-xs text-gray-400 mt-3">
                Haben Sie bereits ein Konto?{" "}
                <Link href="/belepés" className="text-[#1e3a8a] font-semibold hover:underline">
                  Hier anmelden
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
