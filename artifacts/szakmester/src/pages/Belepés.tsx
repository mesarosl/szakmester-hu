import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Mail, Lock, Hammer, Search, ClipboardList, ChevronRight, ArrowLeft } from "lucide-react";

type UserType = "mester" | "munkas" | "megrendelo" | null;

const USER_TYPES = [
  {
    key: "mester" as UserType,
    icon: Hammer,
    title: "Szakember vagyok",
    subtitle: "Hirdetem a szolgáltatásaimat",
    color: "border-[#f97316] hover:bg-[#f97316]/5",
    iconColor: "text-[#f97316] bg-[#f97316]/10",
    registerHref: "/regisztracio/mester",
    registerLabel: "Mester regisztráció",
  },
  {
    key: "munkas" as UserType,
    icon: Search,
    title: "Munkát keresek",
    subtitle: "Elhelyezkedem vagy állást váltok",
    color: "border-[#1e3a8a] hover:bg-[#1e3a8a]/5",
    iconColor: "text-[#1e3a8a] bg-[#1e3a8a]/10",
    registerHref: "/regisztracio/munkas",
    registerLabel: "Munkakereső regisztráció",
  },
  {
    key: "megrendelo" as UserType,
    icon: ClipboardList,
    title: "Munkát adok fel",
    subtitle: "Hirdetést teszek fel a munkabörze oldalon",
    color: "border-[#0f1f4a] hover:bg-[#0f1f4a]/5",
    iconColor: "text-[#0f1f4a] bg-[#0f1f4a]/10",
    registerHref: "/regisztracio/megrendelo",
    registerLabel: "Megrendelő regisztráció",
  },
];

export function Belepés() {
  useSeo({ title: "Belépés | SZAKMESTER.hu", description: "Lépj be a szakmester.hu fiókodba." });

  const [, navigate] = useLocation();
  const [userType, setUserType] = useState<UserType>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedType = USER_TYPES.find((t) => t.key === userType);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError("E-mail és jelszó kötelező"); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/szakmester/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(data.error ?? "Hibás e-mail vagy jelszó");
      }
      navigate("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hiba történt");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0f1f4a] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
        </div>

        {/* Step 1: Type selector */}
        {!userType && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h1 className="text-xl font-bold text-gray-900 text-center mb-2">Mi a célod?</h1>
            <p className="text-gray-500 text-sm text-center mb-6">Válassz, hogy milyen fiókba szeretnél belépni</p>

            <div className="flex flex-col gap-3">
              {USER_TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    onClick={() => setUserType(t.key)}
                    className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left group ${t.color}`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${t.iconColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900 text-sm">{t.title}</div>
                      <div className="text-xs text-gray-500 truncate">{t.subtitle}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 shrink-0" />
                  </button>
                );
              })}
            </div>

            <p className="text-center text-xs text-gray-400 mt-6">
              Még nincs fiókod? Válassz egy kategóriát és ott tudsz regisztrálni.
            </p>
          </div>
        )}

        {/* Step 2: Login form */}
        {userType && selectedType && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <button
              onClick={() => { setUserType(null); setError(null); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Vissza
            </button>

            {/* Selected type badge */}
            <div className={`flex items-center gap-2 mb-5 p-3 rounded-xl border ${selectedType.color}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedType.iconColor}`}>
                <selectedType.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-800">{selectedType.title}</div>
                <div className="text-xs text-gray-500">{selectedType.subtitle}</div>
              </div>
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-5">Belépés</h2>

            {error && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#f97316]" /> E-mail cím
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.hu"
                  autoComplete="email"
                  className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#f97316]" /> Jelszó
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-xl border-2 border-gray-200 focus:border-[#f97316] px-4 py-3 text-sm outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-base transition-colors disabled:opacity-50"
              >
                {loading ? "Belépés..." : "Belépés"}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500 mb-3">Még nincs fiókod?</p>
              <Link href={selectedType.registerHref}>
                <button className="w-full py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold text-sm hover:bg-[#0f1f4a]/5 transition-colors">
                  {selectedType.registerLabel} →
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
