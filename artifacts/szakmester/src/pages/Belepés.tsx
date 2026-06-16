import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useSeo } from "@/hooks/useSeo";
import { Mail, Lock, User } from "lucide-react";

export function Belepés() {
  useSeo({ title: "Belépés | SZAKMESTER.hu", description: "Lépj be a szakmester.hu fiókodba." });

  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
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
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-4">Belépés</h1>
          <p className="text-white/60 mt-2">Lépj be a fiókodba</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#f97316]" /> E-mail cím
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.hu"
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

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-center text-sm text-gray-600 mb-4">Még nincs fiókod?</p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/regisztracio/mester">
                <button className="w-full py-3 rounded-xl border-2 border-[#f97316] text-[#f97316] font-bold text-sm hover:bg-[#f97316]/5 transition-colors flex items-center justify-center gap-2">
                  <User className="w-4 h-4" /> Mester
                </button>
              </Link>
              <Link href="/regisztracio/munkas">
                <button className="w-full py-3 rounded-xl border-2 border-[#0f1f4a] text-[#0f1f4a] font-bold text-sm hover:bg-[#0f1f4a]/5 transition-colors flex items-center justify-center gap-2">
                  <User className="w-4 h-4" /> Munkakereső
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
