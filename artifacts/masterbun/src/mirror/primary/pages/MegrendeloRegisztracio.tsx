import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { User, Phone, Mail, MapPin, Lock, Check, ClipboardList, ChevronDown, Eye, Calendar, Star } from "lucide-react";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

interface FormData {
  email: string; password: string; password2: string;
  firstName: string; lastName: string;
  phone: string; city: string; county: string; companyName: string;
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

/* ─── JobPostingMockup ─── */
function JobPostingMockup({ name, city }: { name: string; city: string }) {
  return (
    <div className="border-2 border-gray-100 rounded-2xl overflow-hidden shadow-md bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] px-4 py-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">🏠 Kőműves</span>
          <span className="ml-auto text-[10px] text-white/60 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Ma feladva
          </span>
        </div>
        <h3 className="font-black text-white text-sm leading-tight">Fürdőszoba felújítás csempézéssel</h3>
        <p className="text-xs text-blue-200 mt-1 flex items-center gap-1">📍 {city || "Budapest"}, Pest megye</p>
      </div>
      {/* Body */}
      <div className="p-4">
        <p className="text-xs text-gray-600 leading-relaxed mb-3">
          10 m² fürdőszoba teljes felújítása szükséges — burkolás, csempézés, szaniter csere...
        </p>
        <div className="flex items-center gap-3 text-[10px] text-gray-500 mb-3 pb-3 border-b border-gray-100">
          <span className="flex items-center gap-1">⏰ Határidő: 2026. aug. 1.</span>
          <span className="flex items-center gap-1">👤 {name || "Nagy János"}</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex-1 py-1.5 bg-[#f97316] text-white text-[10px] font-bold rounded-lg">📞 Ajánlatot adok</button>
          <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <Eye className="w-3 h-3" /> 14 megtekintés
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── HogyMukodik ─── */
function HogyMukodik() {
  const [open, setOpen] = useState(false);

  const steps = [
    { num: 1, emoji: "📝", title: "Ingyenesen regisztrálsz", desc: "Pár mezőt töltesz ki — 2 perc az egész. Nem kell kártya, nem kell előleg.", time: "~2 perc", badge: "bg-orange-100 text-orange-700" },
    { num: 2, emoji: "📋", title: "Hirdetést adsz fel", desc: "Leírod a munkát: mi kell, hol, mikor. Csatolhatsz fotókat is a pontosabb ajánlatokhoz.", time: "~3 perc", badge: "bg-blue-100 text-blue-700" },
    { num: 3, emoji: "🤝", title: "Szakemberek ajánlkoznak", desc: "Ellenőrzött, értékelt mesterek keresnek meg téged — te választasz a legjobb ajánlatból.", time: "24–48 óra", badge: "bg-green-100 text-green-700" },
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
            <span className="block text-base font-bold">Hogyan működik a megrendelői regisztráció?</span>
            <span className="text-white/50 text-xs font-normal">Kattints — hirdetés előnézet is van!</span>
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-white/70 group-hover:text-white transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Hero */}
          <div className="bg-gradient-to-br from-[#f97316] to-[#c2410c] px-6 py-7 text-center">
            <AnimatedContent>
              <div className="text-5xl mb-3">🏗️</div>
              <h2 className="text-xl font-black text-white mb-1">Adj fel munkahirdetést ingyen!</h2>
              <p className="text-orange-100 text-sm max-w-xs mx-auto">
                Regisztrálj, add le a munkát — ellenőrzött szakemberek fognak megkeresni téged.
              </p>
            </AnimatedContent>
          </div>

          <div className="p-6">
            {/* Steps */}
            <div className="space-y-3 mb-6">
              {steps.map((s, i) => (
                <AnimatedContent key={s.num} delay={i * 100}>
                  <div className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-[#f97316] text-white font-black text-sm flex items-center justify-center shrink-0">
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

            {/* Benefits */}
            <AnimatedContent delay={300}>
              <div className="bg-green-50 border-2 border-green-100 rounded-2xl p-4 mb-6">
                <p className="font-bold text-green-900 text-sm mb-2">✅ Miért jobb ez mint a hagyományos keresés?</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    "Ingyenes hirdetésfeladás",
                    "Ellenőrzött szakemberek",
                    "Több ajánlat = jobb ár",
                    "Te választasz",
                    "Értékelések alapján dönthetsz",
                    "Gyors reagálás 24–48h",
                  ].map((b) => (
                    <div key={b} className="flex items-center gap-1.5 text-xs text-green-800">
                      <Check className="w-3 h-3 text-green-600 shrink-0" />{b}
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedContent>

            {/* Job posting preview */}
            <AnimatedContent delay={400}>
              <div className="mb-5">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  Így fog kinézni a hirdetésed a szakembereknek:
                </p>
                <JobPostingMockup name="Nagy János" city="Budapest" />
                <p className="text-[10px] text-gray-400 mt-2 text-center">Ez egy minta hirdetés — a tiéd a saját adataiddal jelenik meg</p>
              </div>
            </AnimatedContent>

            {/* Masters stats */}
            <AnimatedContent delay={500}>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { num: "500+", label: "Ellenőrzött mester" },
                  { num: "4.8★", label: "Átlagos értékelés" },
                  { num: "24h", label: "Átlagos válasz" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center bg-[#0f1f4a]/5 rounded-xl py-3">
                    <p className="font-black text-[#f97316] text-lg leading-none">{stat.num}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </AnimatedContent>

            <button
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors"
            >
              Rendben, regisztrálok ingyen! →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MegrendeloRegisztracio() {
  useSeo({ title: "Megrendelő regisztráció | SZAKMESTER.hu", description: "Regisztrálj megrendelőként és adj fel munkahirdetéseket a Munkabörze oldalon." });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormData>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    phone: "", city: "", county: "", companyName: "",
  });

  function set(k: keyof FormData, v: string) { setForm({ ...form, [k]: v }); }

  function validate(): string | null {
    if (!form.email || !form.email.includes("@")) return "Érvényes e-mail cím kötelező";
    if (!form.password || form.password.length < 8) return "Jelszó minimum 8 karakter";
    if (form.password !== form.password2) return "A két jelszó nem egyezik";
    if (!form.firstName || !form.lastName) return "Keresztnév és Vezetéknév kötelező";
    if (!form.phone) return "Telefonszám kötelező";
    if (!form.county) return "Megye kötelező";
    if (!form.city) return "Település kötelező";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/php/submit.php?type=register-megrendelo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Regisztráció sikertelen");
      }
      setSuccess(true);
      // Google Ads konverzió: megrendelő regisztráció
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/megrendelo_reg' });
      (window as any).gtag?.('event', 'sign_up', { method: 'megrendelo' });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setLoading(false);
    }
  }

  /* ── SUCCESS ── */
  if (success) {
    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Regisztráció sikeres! 🎉</h2>
            <p className="text-gray-600 text-sm mb-1">
              Fiókod elkészült — most már feladhatod a munkahirdetéseidet.
            </p>
            <p className="text-xs text-gray-400">Erősítsd meg az e-mail címedet: <strong>{form.email}</strong></p>
          </div>

          {/* Hirdetés előnézet — teszt kép */}
          <div className="mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center flex items-center justify-center gap-2">
              <Eye className="w-3.5 h-3.5" /> Így fog kinézni a hirdetésed:
            </p>
            <JobPostingMockup
              name={`${form.firstName} ${form.lastName}`}
              city={form.city || "Budapest"}
            />
            <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-100 text-xs text-orange-800">
              <p className="font-semibold mb-1">📸 Tipp: Tegyél fel fotókat a munkáról!</p>
              <p>A képes hirdetések <strong>2x több ajánlatot</strong> kapnak a szakemberektől.</p>
            </div>
          </div>

          {/* Next steps */}
          <div className="bg-blue-50 rounded-xl p-4 mb-5">
            <p className="text-xs font-bold text-blue-900 mb-2">🚀 Következő lépések:</p>
            <div className="space-y-1.5">
              {[
                "Erősítsd meg az e-mail cím",
                "Adj fel első munkahirdetésed",
                "Válaszd ki a legjobb ajánlatot",
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-2 text-xs text-blue-800">
                  <span className="w-5 h-5 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-[10px] shrink-0">{i + 1}</span>
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok">
              <button className="w-full py-3 rounded-xl bg-[#f97316] text-white font-bold hover:bg-[#ea6c0a] transition-colors text-sm">
                Hirdetést adok fel →
              </button>
            </Link>
            <Link href="/">
              <button className="w-full py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a]/5 transition-colors text-sm">
                Vissza a főoldalra
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
          <div className="flex items-center justify-center gap-2 mt-4 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[#0f1f4a]/80 border border-white/20 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Megrendelő regisztráció</h1>
          </div>
          <p className="text-white/60 mt-1 text-sm">Adj fel munkahirdetést — gyorsan, egyszerűen, ingyen!</p>
        </div>

        {/* Hogyan működik accordion */}
        <HogyMukodik />

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
            {/* Személyes adatok */}
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <User className="w-4 h-4 text-[#f97316]" /> Kapcsolattartó adatai
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Keresztnév *</label>
                  <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="János" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Vezetéknév *</label>
                  <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Nagy" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cégnév (opcionális)</label>
                  <input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Nagy Kft. (ha cég nevében rendel)" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>
            </div>

            {/* Fiók adatok */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Lock className="w-4 h-4 text-[#f97316]" /> Fiók adatok
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail cím *</label>
                  <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="email@example.hu" autoComplete="email" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Jelszó * (min. 8 kar.)</label>
                    <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Jelszó megerősítése *</label>
                    <input type="password" value={form.password2} onChange={(e) => set("password2", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Elérhetőség */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <MapPin className="w-4 h-4 text-[#f97316]" /> Elérhetőség
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Telefonszám *</label>
                  <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+36 30 123 4567" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Megye *</label>
                  <select value={form.county} onChange={(e) => set("county", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none">
                    <option value="">Válassz...</option>
                    {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Település *</label>
                  <input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Budapest" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Regisztráció..." : "Regisztráció — azonnal feladhatok hirdetést →"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Már van fiókod?{" "}
              <Link href="/belepés" className="text-[#f97316] font-semibold hover:underline">Belépés</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
