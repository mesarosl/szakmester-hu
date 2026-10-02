import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { User, Building2, Phone, Mail, MapPin, Lock, ChevronRight, Check, CreditCard, FileText, ChevronDown, Star, Eye, Clock } from "lucide-react";
import { MESTER_CATEGORY_GROUPS as CATEGORIES } from "@/lib/categories";
import { searchSettlements } from "@/lib/hr-settlements";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

type Step = 1 | 2;
const REGISTRATION_PAUSED = true;
const REGISTRATION_PAUSED_NOTICE =
  "Registracija je privremeno pauzirana. Ovo je stariji informativni obrazac; popisi i polja su zaključani i ništa se ne šalje. Primjeri, brojke i opisi ne predstavljaju aktualnu ponudu ni statistiku.";

interface Step1Data {
  email: string; password: string; password2: string;
  firstName: string; lastName: string;
  companyName: string; taxNumber: string; bankAccount: string;
  phone: string; zipCode: string; city: string; county: string; address: string;
}

interface Step2Data {
  displayName: string; categorySlug: string; description: string;
  whatsapp: string; viber: string; website: string;
  facebook: string; instagram: string; tiktok: string; youtube: string;
  workingHoursWeekday: string; workingHoursWeekend: string;
  suggestedCategory: string;
}

/* ─── CityAutocomplete ─── */
function CityAutocomplete({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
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
        placeholder="Mjesto (stariji popis)"
        className={className ?? "w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors"}
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full mt-1 left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
          {results.map((s) => (
            <li key={s.zip + s.label}>
              <button type="button" onClick={() => { onChange(s.label.startsWith("Budapest") ? "Budapest" : s.label); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 hover:bg-orange-50 text-sm flex items-center justify-between gap-2">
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
          <img
            src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=80&h=80&q=80"
            alt="Primjer fotografije profila majstora"
            className="w-14 h-14 rounded-full border-4 border-white object-cover shadow-md"
          />
        </div>
        <div className="absolute top-2 right-3 flex items-center gap-1 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          Primjer
        </div>
      </div>
      <div className="pt-9 pb-4 px-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-gray-900 text-sm leading-tight">{name}</h3>
            <p className="text-xs text-[#f97316] font-semibold mt-0.5">⚡ {category}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">📍 {city}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-amber-400 font-bold text-xs flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-current" />4.9
            </div>
            <p className="text-[10px] text-gray-400">12 ocjena — primjer</p>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Eye className="w-3 h-3" /> 248 pregleda — primjer
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Clock className="w-3 h-3" /> 8:00–17:00
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <button className="flex-1 py-1.5 bg-[#f97316] text-white text-xs font-bold rounded-lg">📞 Kontakt</button>
          <span className="text-lg cursor-pointer">📘</span>
          <span className="text-lg cursor-pointer">📸</span>
          <span className="text-lg cursor-pointer">🎵</span>
        </div>
      </div>
    </div>
  );
}

/* ─── HogyMukodik ─── */
function HogyMukodik() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "📝", title: "Podaci u obrascu", desc: "Stariji obrazac traži podatke o poslovanju i barem jedan profil na društvenim mrežama.", time: "Primjer", color: "bg-[#f97316]" },
    { num: 2, emoji: "🔍", title: "Provjera profila", desc: "Ovaj korak opisuje nekadašnji postupak provjere podataka i društvenih profila.", time: "Primjer", color: "bg-[#1e3a8a]" },
    { num: 3, emoji: "🚀", title: "Prikaz profila", desc: "Primjer kako bi profil mogao izgledati; trenutačna aktivacija i javna registracija nisu dostupne.", time: "Primjer", color: "bg-green-500" },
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
            <span className="block text-base font-bold">Stariji informativni prikaz za majstore</span>
            <span className="text-white/50 text-xs font-normal">Pregled sadržaja obrasca — nije aktivna ponuda</span>
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-white/70 group-hover:text-white transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] px-6 py-7 text-center">
            <AnimatedContent>
              <div className="text-5xl mb-3">🏆</div>
              <h2 className="text-xl font-black text-white mb-1">Kako je zamišljen profil majstora — 3 koraka</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                Ovo je opis starijeg procesa, a ne obećanje aktivacije ili dostupne usluge.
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
                        <span className="text-lg">{s.emoji}</span>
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
                <p className="font-bold text-amber-900 text-sm mb-2">✅ Stavke navedene u starijem informativnom opisu:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    "Primjer javne profilne stranice",
                    "Primjer prikaza u tražilicama",
                    "Poveznice na društvene mreže",
                    "Primjer sustava ocjenjivanja",
                    "Izravni kontakt — opis starije usluge",
                    "Galerija referentnih fotografija",
                  ].map((b) => (
                    <div key={b} className="flex items-center gap-1.5 text-xs text-amber-800">
                      <Check className="w-3 h-3 text-green-600 shrink-0" />{b}
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedContent>

            {/* Profile preview */}
            <AnimatedContent delay={400}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  Primjer izgleda profila — ilustracija:
                </p>
                <ProfileMockup
                  name="Ivan Horvat — električar"
                  category="Električar"
                  city="Zagreb"
                />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Ilustrativni primjer; podaci i brojke nisu aktualni.</p>
              </div>
            </AnimatedContent>

            {/* Close CTA */}
            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors"
            >
              U redu, zatvori prikaz →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MesterRegisztracio() {
  useSeo({ title: "Majstor — informativni obrazac | MojMajstor", description: "Stariji informativni obrazac za majstore. Registracija je privremeno pauzirana i podaci se ne šalju." });

  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [s1, setS1] = useState<Step1Data>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    companyName: "", taxNumber: "", bankAccount: "",
    phone: "", zipCode: "", city: "", county: "", address: "",
  });

  const [s2, setS2] = useState<Step2Data>({
    displayName: "", categorySlug: "",
    description: "",
    whatsapp: "", viber: "",
    website: "", facebook: "", instagram: "", tiktok: "", youtube: "",
    workingHoursWeekday: "8:00–17:00",
    workingHoursWeekend: "",
    suggestedCategory: "",
  });

  function validateStep1(): string | null {
    if (!s1.email) return "E-adresa je obavezna.";
    if (!s1.email.includes("@")) return "Unesite valjanu e-adresu.";
    if (!s1.password || s1.password.length < 8) return "Lozinka mora imati najmanje 8 znakova.";
    if (s1.password !== s1.password2) return "Lozinke se ne podudaraju.";
    if (!s1.firstName || !s1.lastName) return "Ime i prezime su obavezni.";
    if (!s1.companyName) return "Naziv tvrtke ili obrta je obavezan.";
    if (!s1.taxNumber) return "Porezni broj je obavezan.";
    if (!s1.bankAccount) return "Broj bankovnog računa je obavezan.";
    if (!s1.phone) return "Telefonski broj je obavezan.";
    if (!s1.zipCode || !s1.city || !s1.county) return "Poštanski broj, mjesto i administrativno područje su obavezni.";
    return null;
  }

  function validateStep2(): string | null {
    if (!s2.categorySlug) return "Odaberite zanimanje.";
    if (!s2.tiktok && !s2.instagram && !s2.facebook && !s2.youtube) return "Dodajte barem jedan profil na društvenim mrežama (TikTok, Instagram, Facebook ili YouTube).";
    return null;
  }

  async function handleSubmit() {
    if (REGISTRATION_PAUSED) return;
    const err = validateStep2();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      if (s2.suggestedCategory.trim()) {
        fetch("/api/szakmester/suggest-category", {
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
      const res = await fetch("/php/submit.php?type=register-master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...s1, ...s2 }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Registracija nije uspjela.");
      }
      setSuccess(true);
      // Google Ads konverzió: mester regisztráció
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/mester_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'mester' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Došlo je do pogreške.");
    } finally {
      setLoading(false);
    }
  }

  /* ── SUCCESS ── */
  if (success) {
    const displayName = s2.displayName || `${s1.firstName} ${s1.lastName}`;
    const categoryLabel = (() => {
      for (const g of CATEGORIES) {
        for (const item of g.items) {
          if (item.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-") === s2.categorySlug) return item;
        }
      }
      return s2.categorySlug;
    })();

    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Registracija je uspjela! 🎉</h2>
            <p className="text-gray-600 text-sm mb-1">
              Hvala! Poslali smo poveznicu za aktivaciju na adresu <strong>{s1.email}</strong>.
            </p>
            <p className="text-xs text-gray-400">
              Tim bi pregledao profil prije aktivacije.
            </p>
          </div>

          {/* Profil előnézet — teszt kép */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center flex items-center justify-center gap-2">
              <Eye className="w-3.5 h-3.5" /> Ilustrativni prikaz profila:
            </p>
            <ProfileMockup
              name={displayName || "Ivan Horvat — električar"}
              category={categoryLabel || "Električar"}
              city={s1.city || "Zagreb"}
            />
            <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700">
              <p className="font-semibold mb-1">Ilustrativni primjer — nije aktualna ponuda</p>
              <p>Podaci, brojke i obećanja u ovom starijem prikazu nisu aktualna statistika ni opis dostupne usluge.</p>
            </div>
          </div>

          <div className="space-y-2">
            <Link href="/">
              <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors text-sm">
                Povratak na početnu
              </button>
            </Link>
            <Link href="/prijava">
              <button className="w-full py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold hover:bg-orange-50 transition-colors text-sm">
                Prijava nakon aktivacije e-adrese →
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">MOJ</span>
              <span className="text-white">MAJSTOR</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-4">Majstor — informativni obrazac</h1>
          <p className="text-white/60 mt-2">Stariji prikaz obrasca; registracija i slanje podataka nisu dostupni.</p>
        </div>

        <div role="status" aria-live="polite" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-bold">Registracija je pauzirana</p>
          <p className="mt-1">{REGISTRATION_PAUSED_NOTICE}</p>
        </div>

        {/* Hogyan működik accordion */}
        <HogyMukodik />

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                step === s ? "bg-[#f97316] text-white" : step > s ? "bg-green-500 text-white" : "bg-white/20 text-white/50"
              }`}>
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm font-medium ${step === s ? "text-white" : "text-white/50"}`}>
                {s === 1 ? "Podaci o firmi" : "Profil i društvene mreže"}
              </span>
              {s < 2 && <ChevronRight className="w-4 h-4 text-white/30" />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <fieldset disabled={REGISTRATION_PAUSED} className="m-0 min-w-0 border-0 p-0">
            <legend className="sr-only">Polja obrasca — privremeno zaključana</legend>
            {step === 1 && <Step1Form data={s1} onChange={setS1} />}
            {step === 2 && <Step2Form data={s2} onChange={setS2} />}
          </fieldset>

          <div className="flex gap-3 mt-8">
            {step === 2 && (
              <button
                onClick={() => { setStep(1); setError(null); }}
                className="flex-1 py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a]/5 transition-colors"
              >
                ← Natrag
              </button>
            )}
            <button
              onClick={() => {
                if (step === 1) {
                  if (REGISTRATION_PAUSED) {
                    setError(null);
                    setStep(2);
                    return;
                  }
                  const err = validateStep1();
                  if (err) { setError(err); return; }
                  setError(null);
                  setStep(2);
                } else {
                  void handleSubmit();
                }
              }}
              disabled={loading || (REGISTRATION_PAUSED && step === 2)}
              className="flex-1 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {step === 1 ? "Nastavi →" : REGISTRATION_PAUSED ? "Registracija je pauzirana" : loading ? "Slanje..." : "Završi registraciju"}
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-4">
            Već imate račun?{" "}
            <Link href="/prijava" className="text-[#f97316] font-semibold hover:underline">Prijava</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-[#f97316]" />}
        {label}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text" }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors"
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
          1. korak — Podaci o poslovanju
        </h2>
        <p className="text-sm text-gray-500 mt-1">Starija polja za poslovne podatke prikazana su samo informativno.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Ime *" icon={User}><TextInput value={data.firstName} onChange={(v) => set("firstName", v)} placeholder="Ime" /></Field>
        <Field label="Prezime *" icon={User}><TextInput value={data.lastName} onChange={(v) => set("lastName", v)} placeholder="Prezime" /></Field>
        <div className="sm:col-span-2">
          <Field label="Naziv tvrtke ili obrta *" icon={Building2}><TextInput value={data.companyName} onChange={(v) => set("companyName", v)} placeholder="Naziv tvrtke ili obrta" /></Field>
        </div>
        <Field label="Porezni broj *" icon={FileText}><TextInput value={data.taxNumber} onChange={(v) => set("taxNumber", v)} placeholder="Porezni broj" /></Field>
        <Field label="Broj bankovnog računa *" icon={CreditCard}><TextInput value={data.bankAccount} onChange={(v) => set("bankAccount", v)} placeholder="Broj računa" /></Field>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Mail className="w-4 h-4 text-[#f97316]" /> Podaci za prijavu</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="E-adresa *" icon={Mail}><TextInput value={data.email} onChange={(v) => set("email", v)} placeholder="ime.prezime@example.com" type="email" /></Field>
          </div>
          <Field label="Lozinka * (najmanje 8 znakova)" icon={Lock}><TextInput value={data.password} onChange={(v) => set("password", v)} placeholder="••••••••" type="password" /></Field>
          <Field label="Potvrdite lozinku *" icon={Lock}><TextInput value={data.password2} onChange={(v) => set("password2", v)} placeholder="••••••••" type="password" /></Field>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#f97316]" /> Kontakt i lokacija</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Telefonski broj *" icon={Phone}><TextInput value={data.phone} onChange={(v) => set("phone", v)} placeholder="Unesite telefonski broj" type="tel" /></Field>
          <Field label="Poštanski broj *" icon={MapPin}><TextInput value={data.zipCode} onChange={(v) => set("zipCode", v)} placeholder="Poštanski broj" /></Field>
          <Field label="Mjesto *" icon={MapPin}><CityAutocomplete value={data.city} onChange={(v) => set("city", v)} /></Field>
          <Field label="Administrativno područje * (stari popis)" icon={MapPin}>
            <select value={data.county} onChange={(e) => set("county", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors">
              <option value="">Odaberite područje...</option>
              {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Adresa" icon={MapPin}><TextInput value={data.address} onChange={(v) => set("address", v)} placeholder="Ulica i kućni broj" /></Field>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step2Form({ data, onChange }: { data: Step2Data; onChange: (d: Step2Data) => void }) {
  function set(k: keyof Step2Data, v: string) { onChange({ ...data, [k]: v }); }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <User className="w-5 h-5 text-[#f97316]" />
          2. korak — Profil i društvene mreže
        </h2>
        <p className="text-sm text-gray-500 mt-1">Ovaj dio prikazuje koja bi se polja nalazila na profilu.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Naziv za prikaz (ako se razlikuje od naziva tvrtke)"><TextInput value={data.displayName} onChange={(v) => set("displayName", v)} placeholder="Ime, prezime i zanimanje" /></Field>
        <div>
          <Field label="Zanimanje / kategorija *">
            <select value={data.categorySlug} onChange={(e) => set("categorySlug", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors">
              <option value="">Odaberite kategoriju...</option>
              {CATEGORIES.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.items.map((item) => (
                    <option key={item} value={item.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")}>
                      {item}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
          <div className="mt-2 p-3 bg-orange-50 border border-orange-100 rounded-xl">
            <p className="text-xs text-orange-700 font-semibold mb-1.5">🔍 Ne možete pronaći zanimanje? Predložite ga (samo primjer, slanje je isključeno).</p>
            <input
              type="text"
              value={data.suggestedCategory}
              onChange={(e) => set("suggestedCategory", e.target.value)}
              placeholder="Primjer naziva zanimanja"
              maxLength={80}
              className="w-full rounded-lg border border-orange-200 focus:border-[#f97316] px-3 py-2 text-sm outline-none bg-white"
            />
            {data.suggestedCategory.trim() && (
              <p className="text-xs text-orange-600 mt-1">Ovaj prijedlog se ne šalje; obrazac je pauziran.</p>
            )}
          </div>
        </div>
        <Field label="WhatsApp broj"><TextInput value={data.whatsapp} onChange={(v) => set("whatsapp", v)} placeholder="Broj telefona" /></Field>
        <Field label="Viber broj"><TextInput value={data.viber} onChange={(v) => set("viber", v)} placeholder="Broj telefona" /></Field>
        <Field label="Radno vrijeme (radni dani)"><TextInput value={data.workingHoursWeekday} onChange={(v) => set("workingHoursWeekday", v)} placeholder="npr. 8:00–17:00" /></Field>
        <Field label="Radno vrijeme (vikend)"><TextInput value={data.workingHoursWeekend} onChange={(v) => set("workingHoursWeekend", v)} placeholder="npr. 9:00–13:00" /></Field>
        <div className="sm:col-span-2">
          <Field label="Adresa web-stranice"><TextInput value={data.website} onChange={(v) => set("website", v)} placeholder="https://primjer.hr" type="url" /></Field>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Predstavljanje</label>
          <textarea
            value={data.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Kratko predstavljanje: iskustvo, stručna podloga i usluge..."
            rows={3}
            className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors resize-none"
          />
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
          📱 Društvene mreže
          <span className="text-xs font-normal text-red-600">* u starom obrascu obavezno je bilo barem jedno</span>
        </h3>
        <p className="text-xs text-gray-500 mb-3">Ovaj opis pripada starijoj verziji obrasca i ne predstavlja aktualnu uslugu.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="TikTok URL"><TextInput value={data.tiktok} onChange={(v) => set("tiktok", v)} placeholder="https://tiktok.com/@felhasznalonev" /></Field>
          <Field label="Instagram URL"><TextInput value={data.instagram} onChange={(v) => set("instagram", v)} placeholder="https://instagram.com/felhasznalonev" /></Field>
          <Field label="Facebook URL"><TextInput value={data.facebook} onChange={(v) => set("facebook", v)} placeholder="https://facebook.com/oldalnev" /></Field>
          <Field label="URL YouTube kanala"><TextInput value={data.youtube} onChange={(v) => set("youtube", v)} placeholder="https://youtube.com/" /></Field>
        </div>
      </div>
    </div>
  );
}
