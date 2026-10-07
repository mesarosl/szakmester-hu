import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { Mail, Lock, Hammer, Search, ClipboardList, ChevronRight, ArrowLeft, Check } from "lucide-react";

type UserType = "mester" | "munkas" | "megrendelo" | null;

const TYPES = [
  {
    key: "mester" as UserType,
    emoji: "🔨",
    icon: Hammer,
    title: "Szakember vagyok",
    color: "border-[#f97316]",
    accentBg: "bg-[#f97316]/10",
    accentText: "text-[#f97316]",
    accentBtn: "bg-[#f97316] hover:bg-[#ea6c0a]",
    borderBtn: "border-[#f97316] text-[#f97316]",
    registerHref: "/regisztracio/mester",
    registerLabel: "Mester regisztráció",
    who: "Neked szól, ha…",
    whoItems: [
      "Villanyszerelő, kőműves, festő, burkoló vagy más szakiparos vagy",
      "Saját vállalkozásod van vagy egyéni vállalkozóként dolgozol",
      "Több munkát, több megrendelőt szeretnél találni",
      "Szeretnéd, hogy a környékbeli emberek megtaláljanak téged",
    ],
    notWho: "NEM neked szól, ha csak munkát keresel alkalmazottként — arra van a Munkakereső opció.",
    howItWorks: [
      { icon: "📝", text: "Regisztrálsz: megadod az adataidat, adószámodat, bankszámládat (ez szükséges a számlázáshoz)" },
      { icon: "✅", text: "Mi ellenőrizzük és jóváhagyjuk a profilodat (általában 24 órán belül)" },
      { icon: "🌍", text: "Megjelensz a Szakmester Kereső oldalon — az emberek rád találnak" },
      { icon: "💰", text: "Ingyenes alap profil, prémium kiemelés havonta 4.900 Ft-tól" },
    ],
  },
  {
    key: "munkas" as UserType,
    emoji: "🔍",
    icon: Search,
    title: "Munkát keresek",
    color: "border-[#1e3a8a]",
    accentBg: "bg-[#1e3a8a]/10",
    accentText: "text-[#1e3a8a]",
    accentBtn: "bg-[#1e3a8a] hover:bg-[#1e40af]",
    borderBtn: "border-[#1e3a8a] text-[#1e3a8a]",
    registerHref: "/regisztracio/munkas",
    registerLabel: "Munkakereső regisztráció",
    who: "Neked szól, ha…",
    whoItems: [
      "Szakmunkás vagy és szeretnél elhelyezkedni egy cégnél",
      "Munkát váltanál — jobb feltételeket vagy más szakmát keresel",
      "Építőiparban, autószerelőként, takarítóként vagy más szakmában dolgozol",
      "Munkáltatók figyelmét akarod felhívni magadra",
    ],
    notWho: "NEM neked szól, ha saját vállalkozásod van — arra van a Szakember opció.",
    howItWorks: [
      { icon: "📝", text: "Regisztrálsz: megadod a neved, telefonszámodat, szakmádat — adószám NEM kell" },
      { icon: "👀", text: "A profilod megjelenik a Munkát keresők listájában" },
      { icon: "📞", text: "A munkáltatók és vállalkozók közvetlenül felhívnak téged" },
      { icon: "🆓", text: "Teljesen ingyenes — nincs semmilyen díj" },
    ],
  },
  {
    key: "megrendelo" as UserType,
    emoji: "📋",
    icon: ClipboardList,
    title: "Munkát adok fel",
    color: "border-[#0f1f4a]",
    accentBg: "bg-[#0f1f4a]/10",
    accentText: "text-[#0f1f4a]",
    accentBtn: "bg-[#0f1f4a] hover:bg-[#1e3a8a]",
    borderBtn: "border-[#0f1f4a] text-[#0f1f4a]",
    registerHref: "/regisztracio/megrendelo",
    registerLabel: "Megrendelő regisztráció",
    who: "Neked szól, ha…",
    whoItems: [
      "Felújítást, javítást tervezel és szakembert keresel hozzá",
      "Munkahirdetést szeretnél feladni (pl. \"kőművest keresek házbontáshoz\")",
      "Vállalkozó vagy és alkalmazottat/segédet keresel",
      "Szeretnéd, hogy a szakemberek ajánlatot küldjenek neked",
    ],
    notWho: "NEM neked szól, ha te vagy a szakember — arra van a Szakember opció.",
    howItWorks: [
      { icon: "📝", text: "Regisztrálsz: csak a neved, telefonszámod és e-mail címed kell — semmi más" },
      { icon: "📣", text: "Feladod a hirdetésed a Munkabörze oldalon: leírod mi a munka, hol, mikor" },
      { icon: "📞", text: "A szakemberek megtalálnak és ajánlatot küldenek neked" },
      { icon: "🆓", text: "Teljesen ingyenes — nincs semmilyen díj" },
    ],
  },
];

export function Belepés() {
  useSeo({ title: "Belépés | SZAKMESTER.hu", description: "Lépj be a szakmester.hu fiókodba." });

  const [, navigate] = useLocation();
  const [selectedKey, setSelectedKey] = useState<UserType>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = TYPES.find((t) => t.key === selectedKey);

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
    <div className="min-h-screen bg-[#0f1f4a] py-10 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-4xl font-black">
              <span className="text-[#f97316]">SZAK</span>
              <span className="text-white">MESTER</span>
            </span>
          </Link>
        </div>

        {/* Step 1: Type selector with full explanation */}
        {!selectedKey && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-black text-white">Kinek szól ez az oldal?</h1>
              <p className="text-white/60 mt-2 text-sm max-w-md mx-auto">
                Mielőtt belép vagy regisztrál, válassza ki melyik csoportba tartozik!<br />
                Ez meghatározza, hogy milyen fiókot fog kapni.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.key} className={`bg-white rounded-3xl shadow-xl overflow-hidden border-2 ${t.color}`}>
                    {/* Header */}
                    <button
                      className="w-full flex items-center gap-4 px-6 py-5 hover:bg-gray-50 transition-colors text-left"
                      onClick={() => setSelectedKey(t.key)}
                    >
                      <div className="text-5xl">{t.emoji}</div>
                      <div className="flex-1">
                        <div className={`text-xl font-black ${t.accentText}`}>{t.title}</div>
                        <div className="text-sm text-gray-500 mt-0.5">{t.whoItems[0]}</div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                    </button>

                    {/* Explanation body */}
                    <div className="px-6 pb-6 border-t border-gray-100 pt-4">
                      <p className="text-sm font-bold text-gray-700 mb-2">{t.who}</p>
                      <ul className="space-y-1.5 mb-4">
                        {t.whoItems.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-gray-700">
                            <Check className={`w-4 h-4 mt-0.5 shrink-0 ${t.accentText}`} />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-400 italic mb-4">{t.notWho}</p>

                      <p className="text-sm font-bold text-gray-700 mb-2">Hogyan működik?</p>
                      <div className="space-y-2 mb-5">
                        {t.howItWorks.map((step) => (
                          <div key={step.icon} className="flex items-start gap-2 text-sm text-gray-600">
                            <span className="text-base shrink-0">{step.icon}</span>
                            <span>{step.text}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <Link href={t.registerHref} className="flex-1">
                          <button className={`w-full py-2.5 rounded-xl ${t.accentBtn} text-white font-bold text-sm transition-colors`}>
                            Regisztráció →
                          </button>
                        </Link>
                        <button
                          onClick={() => { setSelectedKey(t.key); setShowLogin(true); }}
                          className={`flex-1 py-2.5 rounded-xl border-2 ${t.borderBtn} font-bold text-sm hover:bg-gray-50 transition-colors`}
                        >
                          Már van fiókom — Belépés
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Step 2: Login form (after clicking "Már van fiókom") */}
        {selectedKey && selected && showLogin && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <button
              onClick={() => { setSelectedKey(null); setShowLogin(false); setError(null); }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Vissza
            </button>

            <div className={`flex items-center gap-3 mb-6 p-3 rounded-xl border-2 ${selected.color} ${selected.accentBg}`}>
              <span className="text-3xl">{selected.emoji}</span>
              <div>
                <div className={`font-black text-base ${selected.accentText}`}>{selected.title}</div>
                <div className="text-xs text-gray-500">Belépés ehhez a fiók típushoz</div>
              </div>
            </div>

            <h2 className="text-lg font-black text-gray-900 mb-5">Belépés</h2>

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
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
                className={`w-full py-3.5 rounded-xl ${selected.accentBtn} text-white font-black text-base transition-colors disabled:opacity-50`}
              >
                {loading ? "Belépés..." : "Belépés"}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500 mb-3">Még nincs fiókod?</p>
              <Link href={selected.registerHref}>
                <button className={`w-full py-3 rounded-xl border-2 ${selected.borderBtn} font-bold text-sm hover:bg-gray-50 transition-colors`}>
                  {selected.registerLabel} →
                </button>
              </Link>
            </div>
          </div>
        )}

        {/* Step 2 alt: User selected type but hasn't clicked login yet — show login card */}
        {selectedKey && selected && !showLogin && (
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <button
              onClick={() => setSelectedKey(null)}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Vissza
            </button>
            <div className="text-center">
              <div className="text-6xl mb-3">{selected.emoji}</div>
              <h2 className={`text-xl font-black ${selected.accentText} mb-2`}>{selected.title}</h2>
              <div className="flex flex-col gap-3 mt-6">
                <Link href={selected.registerHref}>
                  <button className={`w-full py-3.5 rounded-xl ${selected.accentBtn} text-white font-black text-base transition-colors`}>
                    Még nincs fiókom — Regisztrálok →
                  </button>
                </Link>
                <button
                  onClick={() => setShowLogin(true)}
                  className={`w-full py-3.5 rounded-xl border-2 ${selected.borderBtn} font-bold text-base hover:bg-gray-50 transition-colors`}
                >
                  Már van fiókom — Belépés
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
