import { useState } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { User, Phone, Mail, MapPin, Lock, Check, Briefcase, Clock, Search } from "lucide-react";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
];

const SPECIALTIES = [
  "Villanyszerelő","Vízvezetékszerelő","Kőműves","Gipszkartonozó","Festő-mázolő",
  "Burkoló","Ács-tetőfedő","Asztalos","Lakatos","Kertész","Takarítás",
  "Autószerelő","Autófényező","Informatikus","Fodrász","Egyéb",
];

interface FormData {
  email: string;
  password: string;
  password2: string;
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  county: string;
  birthYear: string;
  specialty: string;
  workType: string;
  displayName: string;
  whatsapp: string;
  viber: string;
  contactPreference: string;
  bio: string;
}

export function MunkakersoRegisztracio() {
  useSeo({ title: "Munkakereső regisztráció | SZAKMESTER.hu", description: "Regisztrálj munkakeresőként a szakmester.hu oldalon — ingyenes, gyors, egyszerű." });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormData>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    phone: "", city: "", county: "",
    birthYear: "",
    specialty: "",
    workType: "full",
    displayName: "",
    whatsapp: "", viber: "",
    contactPreference: "phone",
    bio: "",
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
    if (!form.specialty) return "Válassz legalább egy szakmát";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/szakmester/auth/register-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          birthYear: form.birthYear ? Number(form.birthYear) : undefined,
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

  if (success) {
    return (
      <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Regisztráció sikeres!</h2>
          <p className="text-gray-600 mb-2">Profilod hamarosan megjelenik a <strong>Munkát keresők</strong> listájában.</p>
          <p className="text-sm text-gray-500 mb-8">Erősítsd meg az e-mail címedet: <strong>{form.email}</strong></p>
          <Link href="/munkat-keresok">
            <button className="w-full py-3 rounded-xl bg-[#0f1f4a] text-white font-bold hover:bg-[#1e3a8a] transition-colors">
              Munkakeresők megtekintése
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
          <div className="flex items-center justify-center gap-2 mt-4 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[#1e3a8a]/80 flex items-center justify-center">
              <Search className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Munkakereső regisztráció</h1>
          </div>
          <p className="text-white/60 mt-1 text-sm">Ingyenes, egyszerű — jelenj meg a listán!</p>
        </div>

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
                <User className="w-4 h-4 text-[#f97316]" /> Személyes adatok
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Keresztnév *</label>
                  <input value={form.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Gábor" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Vezetéknév *</label>
                  <input value={form.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Kovács" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Becenév / Megjelenítési név</label>
                  <input value={form.displayName} onChange={(e) => set("displayName", e.target.value)} placeholder="pl. Kovács G." className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Születési év</label>
                  <input type="number" value={form.birthYear} onChange={(e) => set("birthYear", e.target.value)} placeholder="1985" min="1950" max="2010" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
              </div>
            </div>

            {/* Belépési adatok */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Lock className="w-4 h-4 text-[#f97316]" /> Fiók adatok
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail cím *</label>
                  <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="email@example.hu" autoComplete="email" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Jelszó * (min. 8 kar.)</label>
                    <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Jelszó megerősítése *</label>
                    <input type="password" value={form.password2} onChange={(e) => set("password2", e.target.value)} autoComplete="new-password" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Elérhetőség */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Phone className="w-4 h-4 text-[#f97316]" /> Elérhetőség & Helyszín
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Telefonszám *</label>
                  <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+36 30 123 4567" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp</label>
                  <input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+36 30 ..." className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Megye *</label>
                  <select value={form.county} onChange={(e) => set("county", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none">
                    <option value="">Válassz...</option>
                    {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Település *</label>
                  <input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Budapest" className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Elérhetőség módja</label>
                  <select value={form.contactPreference} onChange={(e) => set("contactPreference", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none">
                    <option value="phone">📞 Telefon</option>
                    <option value="email">✉️ E-mail</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Szakmai adatok */}
            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-[#f97316]" /> Szakmai adatok
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Szakma *</label>
                  <select value={form.specialty} onChange={(e) => set("specialty", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none">
                    <option value="">Válassz...</option>
                    {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Munkaidő típusa</label>
                  <select value={form.workType} onChange={(e) => set("workType", e.target.value)} className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none">
                    <option value="full">Teljes munkaidő</option>
                    <option value="part">Részmunkaidő</option>
                    <option value="occasional">Alkalmi</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rövid bemutatkozás</label>
                  <textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={2} placeholder="Tapasztalatod, mit tudsz, mire vállalkozol..." className="w-full rounded-xl border-2 border-gray-200 focus:border-[#1e3a8a] px-3 py-2.5 text-sm outline-none resize-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#1e3a8a] hover:bg-[#1e40af] text-white font-bold text-sm transition-colors disabled:opacity-50"
            >
              {loading ? "Regisztráció..." : "Ingyenes regisztráció →"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Már van fiókod?{" "}
              <Link href="/belepés" className="text-[#1e3a8a] font-semibold hover:underline">Belépés</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
