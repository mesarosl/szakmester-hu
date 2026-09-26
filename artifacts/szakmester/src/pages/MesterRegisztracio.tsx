import { useState, useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import { Link, useLocation } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { User, Building2, Phone, Mail, MapPin, Lock, ChevronRight, Check, CreditCard, FileText, ChevronDown, Star, Eye, Clock } from "lucide-react";
import { useCategoryGroups } from "@/lib/categories-live";
import { searchSettlements } from "@/lib/hu-settlements";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

type Step = 1 | 2;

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
        placeholder="pl. Budapest, Debrecen, Sopron..."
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
            alt="Mester profil fotó"
            className="w-14 h-14 rounded-full border-4 border-white object-cover shadow-md"
          />
        </div>
        <div className="absolute top-2 right-3 flex items-center gap-1 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          Aktív
        </div>
      </div>
      <div className="pt-9 pb-4 px-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-gray-900 text-sm leading-tight">{name}</h3>
            <p className="text-xs text-[#f97316] font-semibold mt-0.5">⚡ {category}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">📍 {city}, Pest megye</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-amber-400 font-bold text-xs flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-current" />4.9
            </div>
            <p className="text-[10px] text-gray-400">12 értékelés</p>
          </div>
        </div>
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Eye className="w-3 h-3" /> 248 megtekintés
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
            <Clock className="w-3 h-3" /> 8:00–17:00
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <button className="flex-1 py-1.5 bg-[#f97316] text-white text-xs font-bold rounded-lg">📞 Kapcsolat</button>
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
    { num: 1, emoji: "📝", title: "Regisztrálsz", desc: "Megadsz céges adatokat (adószám, bankszámla) és legalább egy social média profilt — TikTok, Instagram, Facebook vagy YouTube.", time: "~5 perc", color: "bg-[#f97316]" },
    { num: 2, emoji: "🔍", title: "Csapatunk átnézi", desc: "Ellenőrizzük az adószámot, bankszámlát és a közösségi oldalakat — ez biztosítja a megbízhatóságot.", time: "24 óra", color: "bg-[#1e3a8a]" },
    { num: 3, emoji: "🚀", title: "Profil él!", desc: "Megjelensz a SZAKMESTER.HU-n. Ügyfelek rátalálnak a keresőkben és közvetlenül felveszik veled a kapcsolatot.", time: "Azonnal", color: "bg-green-500" },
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
            <span className="block text-base font-bold">Hogyan működik a mester regisztráció?</span>
            <span className="text-white/50 text-xs font-normal">Kattints a részletekért — profil előnézet is van!</span>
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
              <h2 className="text-xl font-black text-white mb-1">Regisztrálj mesterként — 3 lépés</h2>
              <p className="text-blue-200 text-sm max-w-xs mx-auto">
                Átlagosan 24 órán belül aktív a profilod és elkezdesz megkereséseket kapni.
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
                <p className="font-bold text-amber-900 text-sm mb-2">✅ Amit a regisztrációval kapsz:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    "Saját profiloldal",
                    "Google keresőben megjelensz",
                    "Social média linkek",
                    "Értékelési rendszer",
                    "Közvetlen kapcsolatfelvétel",
                    "Referencia fotógaléria",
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
                  Így fog kinézni a profilod az ügyfeleknek:
                </p>
                <ProfileMockup
                  name="Kovács Gábor Villanyszerelő"
                  category="Villanyszerelő"
                  city="Budapest"
                />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Ez egy minta profil — a tiéd a saját neveiddel és fotóddal jelenik meg</p>
              </div>
            </AnimatedContent>

            {/* Close CTA */}
            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors"
            >
              Rendben, megértettem — regisztrálok! →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MesterRegisztracio() {
  useSeo({ title: "Mester regisztráció | SZAKMESTER.hu", description: "Regisztrálj mesterként a szakmester.hu oldalon és kerülj be az adatbázisba." });

  const { groups: categoryGroups, loading: categoriesLoading, error: categoriesError } = useCategoryGroups();
  const categories = categoryGroups.flatMap((group) => group.items);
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
        body: JSON.stringify({
          ...s1,
          ...s2,
          categorySlug: s2.categorySlugs[0],
          categorySlugs: [...new Set(s2.categorySlugs)],
          subcategories: s2.subcategories.filter((child) => s2.categorySlugs.includes(child.parentSlug)),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Regisztráció sikertelen");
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

  /* ── SUCCESS ── */
  if (success) {
    const displayName = s2.displayName || `${s1.firstName} ${s1.lastName}`;
    const categoryLabel = categories.find((category) => category.id === s2.categorySlugs[0])?.label ?? s2.categorySlugs[0];

    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Sikeres regisztráció! 🎉</h2>
            <p className="text-gray-600 text-sm mb-1">
              Köszönjük! <strong>{s1.email}</strong> e-mail címedre küldtük az aktiváló linket.
            </p>
            <p className="text-xs text-gray-400">
              Csapatunk átnézi a profilodat — általában 24 órán belül aktiválják.
            </p>
          </div>

          {/* Profil előnézet — teszt kép */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center flex items-center justify-center gap-2">
              <Eye className="w-3.5 h-3.5" /> Így fog kinézni a profilod:
            </p>
            <ProfileMockup
              name={displayName || "Kovács Gábor Villanyszerelő"}
              category={categoryLabel || "Villanyszerelő"}
              city={s1.city || "Budapest"}
            />
            <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-700">
              <p className="font-semibold mb-1">📸 Tipp: Tegyél fel profilfotót!</p>
              <p>A képpel rendelkező profilok <strong>3x több megkeresést</strong> kapnak. Profilod szerkesztése a belépés után elérhető.</p>
            </div>
          </div>

          <div className="space-y-2">
            <Link href="/">
              <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors text-sm">
                Vissza a főoldalra
              </button>
            </Link>
            <Link href="/belepés">
              <button className="w-full py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold hover:bg-orange-50 transition-colors text-sm">
                Belépés az e-mail aktiválás után →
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
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-4">Mester Regisztráció</h1>
          <p className="text-white/60 mt-2">Kerülj be Magyarország legjobb szakember-adatbázisába!</p>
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
                {s === 1 ? "Céges adatok" : "Profil & Social"}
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

          <div className="flex gap-3 mt-8">
            {step === 2 && (
              <button
                onClick={() => { setStep(1); setError(null); }}
                className="flex-1 py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a]/5 transition-colors"
              >
                ← Vissza
              </button>
            )}
            <button
              onClick={() => {
                if (step === 1) {
                  const err = validateStep1();
                  if (err) { setError(err); return; }
                  setError(null);
                  setStep(2);
                } else {
                  void handleSubmit();
                }
              }}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold transition-colors disabled:opacity-50"
            >
              {loading ? "Küldés..." : step === 1 ? "Tovább →" : "Regisztráció befejezése"}
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-4">
            Már van fiókod?{" "}
            <Link href="/belepés" className="text-[#f97316] font-semibold hover:underline">Belépés</Link>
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
          1. lépés — Céges adatok
        </h2>
        <p className="text-sm text-gray-500 mt-1">Ezek az adatok szükségesek a számlázáshoz és verifikációhoz.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Keresztnév *" icon={User}><TextInput value={data.firstName} onChange={(v) => set("firstName", v)} placeholder="Gábor" /></Field>
        <Field label="Vezetéknév *" icon={User}><TextInput value={data.lastName} onChange={(v) => set("lastName", v)} placeholder="Kovács" /></Field>
        <div className="sm:col-span-2">
          <Field label="Cégnév / Vállalkozó neve *" icon={Building2}><TextInput value={data.companyName} onChange={(v) => set("companyName", v)} placeholder="Kovács Gábor Vállalkozó" /></Field>
        </div>
        <Field label="Adószám *" icon={FileText}><TextInput value={data.taxNumber} onChange={(v) => set("taxNumber", v)} placeholder="12345678-1-42" /></Field>
        <Field label="Bankszámlaszám *" icon={CreditCard}><TextInput value={data.bankAccount} onChange={(v) => set("bankAccount", v)} placeholder="11111111-22222222-33333333" /></Field>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Mail className="w-4 h-4 text-[#f97316]" /> Belépési adatok</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="E-mail cím *" icon={Mail}><TextInput value={data.email} onChange={(v) => set("email", v)} placeholder="kovacs.gabor@example.hu" type="email" /></Field>
          </div>
          <Field label="Jelszó * (min. 8 karakter)" icon={Lock}><TextInput value={data.password} onChange={(v) => set("password", v)} placeholder="••••••••" type="password" /></Field>
          <Field label="Jelszó megerősítése *" icon={Lock}><TextInput value={data.password2} onChange={(v) => set("password2", v)} placeholder="••••••••" type="password" /></Field>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#f97316]" /> Elérhetőség & Helyszín</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Telefonszám *" icon={Phone}><TextInput value={data.phone} onChange={(v) => set("phone", v)} placeholder="+36 30 123 4567" type="tel" /></Field>
          <Field label="Irányítószám *" icon={MapPin}><TextInput value={data.zipCode} onChange={(v) => set("zipCode", v)} placeholder="1234" /></Field>
          <Field label="Település *" icon={MapPin}><CityAutocomplete value={data.city} onChange={(v) => set("city", v)} /></Field>
          <Field label="Megye *" icon={MapPin}>
            <select value={data.county} onChange={(e) => set("county", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors">
              <option value="">Válassz megyét...</option>
              {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Pontos cím" icon={MapPin}><TextInput value={data.address} onChange={(v) => set("address", v)} placeholder="Fő utca 12." /></Field>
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
        <p className="text-sm text-gray-500 mt-1">Ezek az adatok jelennek meg a nyilvános profilodon.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Megjelenítési név (ha eltér a cégnévtől)"><TextInput value={data.displayName} onChange={(v) => set("displayName", v)} placeholder="Kovács Gábor Villanyszerelő" /></Field>
        <div className="sm:col-span-2">
          <Field label="Szakmák / kategóriák *">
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
                        <label key={item.id} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? "border-orange-300 bg-orange-50 text-orange-800" : "border-gray-200 bg-white text-gray-700"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                          <input type="checkbox" data-testid={`input-parent-category-${item.id}`} checked={checked} disabled={disabled} onChange={() => toggleParent(item.id)} />
                          {item.emoji} {item.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </Field>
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
                            <label key={child.slug} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${checked ? "border-blue-300 bg-white text-[#1e3a8a]" : "border-blue-100 bg-white/70 text-gray-700"} ${disabled ? "opacity-50" : "cursor-pointer"}`}>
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
            <p className="text-xs text-orange-700 font-semibold mb-1.5">🔍 Nem találod a szakmádat? Javasold nekünk!</p>
            <input
              type="text"
              value={data.suggestedCategory}
              onChange={(e) => set("suggestedCategory", e.target.value)}
              placeholder="pl. Tetőfóliázó, Szalagfűrészes, Kazánszerelő..."
              maxLength={80}
              className="w-full rounded-lg border border-orange-200 focus:border-[#f97316] px-3 py-2 text-sm outline-none bg-white"
            />
            {data.suggestedCategory.trim() && (
              <p className="text-xs text-orange-600 mt-1">✓ Az admin jóváhagyás után megjelenik a listában</p>
            )}
          </div>
        </div>
        <Field label="WhatsApp szám"><TextInput value={data.whatsapp} onChange={(v) => set("whatsapp", v)} placeholder="+36 30 123 4567" /></Field>
        <Field label="Viber szám"><TextInput value={data.viber} onChange={(v) => set("viber", v)} placeholder="+36 30 123 4567" /></Field>
        <Field label="Munkaidő (hétköznap)"><TextInput value={data.workingHoursWeekday} onChange={(v) => set("workingHoursWeekday", v)} placeholder="8:00–17:00" /></Field>
        <Field label="Munkaidő (hétvége)"><TextInput value={data.workingHoursWeekend} onChange={(v) => set("workingHoursWeekend", v)} placeholder="9:00–13:00" /></Field>
        <div className="sm:col-span-2">
          <Field label="Weboldal URL"><TextInput value={data.website} onChange={(v) => set("website", v)} placeholder="https://www.kovácsvillanyszerelo.hu" type="url" /></Field>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Bemutatkozás</label>
          <textarea
            value={data.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Rövid bemutatkozás: tapasztalat, szakmai háttér, mit csinál..."
            rows={3}
            className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors resize-none"
          />
        </div>
      </div>

      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
          📱 Közösségi média
          <span className="text-xs font-normal text-red-600">* legalább egy kötelező</span>
        </h3>
        <p className="text-xs text-gray-500 mb-3">A közösségi media profilok növelik a bizalmat és segítenek az ügyfeleknek megismerni a munkáidat.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="TikTok URL"><TextInput value={data.tiktok} onChange={(v) => set("tiktok", v)} placeholder="https://tiktok.com/@felhasznalonev" /></Field>
          <Field label="Instagram URL"><TextInput value={data.instagram} onChange={(v) => set("instagram", v)} placeholder="https://instagram.com/felhasznalonev" /></Field>
          <Field label="Facebook URL"><TextInput value={data.facebook} onChange={(v) => set("facebook", v)} placeholder="https://facebook.com/oldalnev" /></Field>
          <Field label="YouTube csatorna URL"><TextInput value={data.youtube} onChange={(v) => set("youtube", v)} placeholder="https://youtube.com/@csatornanev" /></Field>
        </div>
      </div>
    </div>
  );
}
