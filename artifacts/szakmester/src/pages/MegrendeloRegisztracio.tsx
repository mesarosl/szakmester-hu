import { useState } from "react";
import { Link } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { User, Phone, Mail, MapPin, Lock, Check, ClipboardList } from "lucide-react";

const COUNTIES = [
  "Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád","Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves",
  "Jász-Nagykun-Szolnok","Komárom-Esztergom","Nógrád","Pest","Somogy",
  "Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala",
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
  companyName: string;
}

export function MegrendeloRegisztracio() {
  useSeo({ title: "Megrendelő regisztráció | SZAKMESTER.hu", description: "Regisztrálj megrendelőként és adj fel munkahirdetéseket a Munkabörze oldalon." });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormData>({
    email: "", password: "", password2: "",
    firstName: "", lastName: "",
    phone: "", city: "", county: "",
    companyName: "",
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
      const res = await fetch("/api/szakmester/auth/register-megrendelo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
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
          <p className="text-gray-600 mb-2">
            Fiókod elkészült — most már feladhatod a munkahirdetéseidet a Munkabörze oldalon.
          </p>
          <p className="text-sm text-gray-500 mb-8">Erősítsd meg az e-mail címedet: <strong>{form.email}</strong></p>
          <div className="flex flex-col gap-3">
            <Link href="/munkaborze">
              <button className="w-full py-3 rounded-xl bg-[#f97316] text-white font-bold hover:bg-[#ea6c0a] transition-colors">
                Hirdetést adok fel →
              </button>
            </Link>
            <Link href="/">
              <button className="w-full py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold hover:bg-[#0f1f4a]/5 transition-colors">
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
          <p className="text-white/60 mt-1 text-sm">Adj fel munkahirdetést a Munkabörze oldalon — gyorsan, egyszerűen!</p>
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
