import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Lock, Eye, EyeOff, ChevronRight, UserCheck, Hammer, Bell } from "lucide-react";

/* ── Vertical timeline steps ───────────────────────────── */
const STEPS = [
  {
    number: "01",
    side: "left" as const,
    accent: "#f97316",
    bg: "from-orange-500/10 to-amber-500/5",
    border: "border-orange-500/30",
    label: "MEGRENDELŐ",
    title: "Gond van a házon? Írja le anonim!",
    desc: "Adja meg a feladatot teljesen névtelenül — csak Viber vagy WhatsApp-on. Nincs regisztráció, nincs adatmegosztás. A személyes adatai titkosak maradnak.",
    scene: (
      <div className="relative flex flex-col items-center justify-center h-full gap-4 py-6">
        <div className="relative">
          <div className="text-[80px] leading-none">🏚️</div>
          <div className="absolute -bottom-2 -right-4 text-[40px]">😟</div>
        </div>
        <div className="w-full max-w-[200px] bg-white/10 border border-white/20 rounded-2xl p-3 text-left">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">?</div>
            <span className="text-orange-300 text-xs font-black">Anonim megrendelő</span>
          </div>
          <p className="text-slate-300 text-xs italic leading-relaxed">„Kidőlt a kerítés, Budapest XIV. Ajánlatot várok."</p>
          <div className="flex gap-2 mt-2">
            <span className="text-[10px] bg-[#7360f2] text-white px-2 py-0.5 rounded-full font-bold">Viber</span>
            <span className="text-[10px] bg-[#25d366] text-white px-2 py-0.5 rounded-full font-bold">WhatsApp</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-green-400 text-xs font-bold">
          <Lock className="w-3.5 h-3.5" /> Személyes adat nem kerül nyilvánosságra
        </div>
      </div>
    ),
  },
  {
    number: "02",
    side: "right" as const,
    accent: "#38bdf8",
    bg: "from-sky-500/10 to-blue-500/5",
    border: "border-sky-500/30",
    label: "RENDSZER",
    title: "A rendszer megkeresi a közelben lévő mestereket",
    desc: "A 60 km-es körzeten belül regisztrált, ellenőrzött szakemberek azonnal értesítést kapnak a munkáról. Gyors, biztonságos, átlátható.",
    scene: (
      <div className="relative flex flex-col items-center justify-center h-full gap-4 py-6">
        <div className="relative">
          <div className="text-[70px] leading-none">🗺️</div>
          {/* Distance ring */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-sky-400/50 animate-ping" style={{ animationDuration: "3s" }} />
          </div>
        </div>
        <div className="flex flex-col gap-2 w-full max-w-[220px]">
          {["👷 Kovács Péter — 12 km", "🔧 Szabó János — 28 km", "🏗️ Nagy Zoltán — 45 km"].map((m) => (
            <div key={m} className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2">
              <span className="text-[10px] text-sky-300 font-semibold">{m}</span>
              <span className="ml-auto text-[10px] bg-sky-400/20 text-sky-300 px-1.5 py-0.5 rounded-full font-bold">🔔</span>
            </div>
          ))}
        </div>
        <p className="text-sky-300 text-xs font-bold">60 km-es körzetben — automatikus értesítés</p>
      </div>
    ),
  },
  {
    number: "03",
    side: "left" as const,
    accent: "#4ade80",
    bg: "from-green-500/10 to-emerald-500/5",
    border: "border-green-500/30",
    label: "MESTER",
    title: "A helyi mester ajánlatot tesz és elvégzi a munkát",
    desc: "A regisztrált mester csak a nevét és szakmáját teszi nyilvánossá. A kapcsolatfelvétel a rendszeren belül, biztonságosan zajlik.",
    scene: (
      <div className="relative flex flex-col items-center justify-center h-full gap-4 py-6">
        <div className="relative">
          <div className="text-[80px] leading-none">👷</div>
          <div className="absolute -top-3 -right-3 text-[30px] animate-bounce">✅</div>
        </div>
        <div className="w-full max-w-[200px] bg-white/10 border border-green-400/30 rounded-2xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck className="w-4 h-4 text-green-400" />
            <span className="text-green-300 text-xs font-black">Kovács Péter mester</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className="text-[10px] bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full font-bold">🏗️ Kőműves</span>
            <span className="text-[10px] bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full font-bold">🧱 Burkoló</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
            <EyeOff className="w-3 h-3" /> Telefonszám privát
          </div>
        </div>
        <div className="text-green-400 text-xs font-bold">Munka elvégezve — elégedett megrendelő ✓</div>
      </div>
    ),
  },
];

/* ── Registration explainer ────────────────────────────── */
const REGISTRATION_CARDS = [
  {
    icon: <Eye className="w-5 h-5" />,
    color: "#f97316",
    title: "Nyilvánosság",
    desc: "Csak a neved (vagy beceneved) és a választott 1-2 szakmád látható mindenki számára.",
    items: ["👤 Keresztnév vagy becenév", "🔨 1-2 szakma kategória"],
  },
  {
    icon: <Lock className="w-5 h-5" />,
    color: "#38bdf8",
    title: "Titkos marad",
    desc: "Telefonszámod, email-ed, pontos lakcímed senki sem látja — csak te döntöd el.",
    items: ["📵 Telefonszám", "📧 Email cím", "🏠 Pontos cím"],
  },
  {
    icon: <UserCheck className="w-5 h-5" />,
    color: "#4ade80",
    title: "Mit kapsz",
    desc: "Regisztrálva megjelensz a Mesterkereső-ben ÉS feladhatsz hirdetést a Munkabörze-n.",
    items: ["🔍 Megjelenés a keresőben", "📋 Munkabörze hozzáférés"],
  },
];

/* ── Step component ───────────────────────────────────── */
function TimelineStep({ step, index, visible }: {
  step: typeof STEPS[0];
  index: number;
  visible: boolean;
}) {
  const isLeft = step.side === "left";
  return (
    <div
      className={`relative flex flex-col md:flex-row items-stretch gap-0 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      }`}
      style={{ transitionDelay: `${index * 250}ms` }}
    >
      {/* Left column — text (always on left for odd, right for even) */}
      <div className={`flex-1 flex flex-col justify-center ${isLeft ? "md:pr-8" : "md:order-2 md:pl-8"}`}>
        <div className={`bg-gradient-to-br ${step.bg} border ${step.border} rounded-3xl p-7 h-full flex flex-col justify-center`}>
          <div className="flex items-center gap-3 mb-4">
            <span
              className="text-xs font-black px-3 py-1 rounded-full"
              style={{ background: `${step.accent}25`, color: step.accent, border: `1px solid ${step.accent}50` }}
            >
              {step.label}
            </span>
          </div>
          <h3 className="text-white font-black text-xl md:text-2xl leading-snug mb-3">
            {step.title}
          </h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            {step.desc}
          </p>
        </div>
      </div>

      {/* Center connector (number bubble) */}
      <div className="hidden md:flex flex-col items-center justify-center w-16 shrink-0 relative">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center font-black text-xl text-white shadow-2xl z-10 relative"
          style={{ background: step.accent, boxShadow: `0 0 24px ${step.accent}60` }}
        >
          {step.number}
        </div>
        {index < STEPS.length - 1 && (
          <div
            className="absolute top-14 bottom-0 w-0.5 -mb-8"
            style={{ background: `linear-gradient(to bottom, ${step.accent}80, transparent)` }}
          />
        )}
      </div>

      {/* Right column — scene illustration */}
      <div className={`flex-1 ${isLeft ? "md:pl-8" : "md:order-1 md:pr-8"}`}>
        <div
          className="rounded-3xl h-full min-h-[240px] flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #1a2d5a 0%, #0f1f4a 100%)", border: `1px solid ${step.accent}25` }}
        >
          {step.scene}
        </div>
      </div>

      {/* Mobile step number */}
      <div
        className="md:hidden absolute -top-4 left-4 w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-white shadow-xl"
        style={{ background: step.accent }}
      >
        {step.number}
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [visible, setVisible] = useState(false);
  const [regVisible, setRegVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const regRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs1 = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    const obs2 = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setRegVisible(true); },
      { threshold: 0.2 }
    );
    if (ref.current) obs1.observe(ref.current);
    if (regRef.current) obs2.observe(regRef.current);
    return () => { obs1.disconnect(); obs2.disconnect(); };
  }, []);

  return (
    <>
      {/* ── Marketing call-to-action banner ── */}
      <div
        className="py-8"
        style={{ background: "linear-gradient(160deg,#0d1b3e 0%,#0f1f4a 100%)" }}
      >
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              icon: "🏠",
              text: "Van egy elvégzendő feladat a házon?",
              sub: "Keressen egy jó szakembert!",
              cta: "Szakembert keresek",
              href: "/szakmesterek",
              accent: "#f97316",
            },
            {
              icon: "🚗",
              text: "Nekiütközött a szomszéd kerítésének?",
              sub: "Keressen azonnal kettőt!",
              cta: "Hirdetést feladok",
              href: "/munkaborze",
              accent: "#fbbf24",
            },
          ].map((item) => (
            <div
              key={item.text}
              className="flex items-center gap-4 rounded-2xl p-5 border"
              style={{ background: `${item.accent}12`, borderColor: `${item.accent}30` }}
            >
              <span className="text-4xl shrink-0">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-base leading-snug">{item.text}</p>
                <p className="font-bold mt-0.5" style={{ color: item.accent }}>{item.sub}</p>
              </div>
              <Link href={item.href}>
                <button
                  className="shrink-0 font-black text-sm px-4 py-2.5 rounded-xl transition-all hover:brightness-110 whitespace-nowrap shadow-lg"
                  style={{ background: item.accent, color: "#0f1f4a" }}
                >
                  {item.cta} →
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main how-it-works section ── */}
      <section
        ref={ref}
        className="py-16 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg,#0d1b3e 0%,#0f1f4a 50%,#1a2d5a 100%)" }}
      >
        {/* Background dots */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="container mx-auto px-4 relative z-10">
          {/* Section header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <Hammer className="w-4 h-4 text-[#f97316]" />
              <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Hogy működik?</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white">
              3 lépés — megrendelőtől a mesterig
            </h2>
            <p className="text-slate-400 mt-2 text-sm max-w-lg mx-auto">
              Egyszerű, anonim, gyors — a személyes adatok mindig biztonságban
            </p>
          </div>

          {/* Vertical timeline */}
          <div className="flex flex-col gap-10 md:gap-16 max-w-5xl mx-auto">
            {STEPS.map((step, i) => (
              <TimelineStep key={step.number} step={step} index={i} visible={visible} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Registration explainer ── */}
      <section
        ref={regRef}
        className="py-12 border-t border-white/5"
        style={{ background: "#0a1628" }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-black text-white">
              Mit lát rólad nyilvánosan a rendszer?
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              Regisztrálj — és te döntöd el, mi kerül ki a lapra
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {REGISTRATION_CARDS.map((card, i) => (
              <div
                key={card.title}
                className={`rounded-2xl p-5 border transition-all duration-500 ${
                  regVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
                style={{
                  background: `${card.color}08`,
                  borderColor: `${card.color}30`,
                  transitionDelay: `${i * 120}ms`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${card.color}20`, color: card.color }}
                >
                  {card.icon}
                </div>
                <h4 className="text-white font-black mb-1">{card.title}</h4>
                <p className="text-slate-400 text-xs leading-relaxed mb-3">{card.desc}</p>
                <ul className="space-y-1.5">
                  {card.items.map((item) => (
                    <li key={item} className="text-xs font-semibold" style={{ color: card.color }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/regisztracio">
              <button className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-xl shadow-lg shadow-orange-900/30 transition-all hover:scale-105">
                <UserCheck className="w-4 h-4" />
                Regisztrálok ingyen — csak nevet adok meg
                <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
            <p className="text-slate-600 text-xs mt-2">Ingyenes belépés · Nincs rejtett díj · Bármikor törölhető</p>
          </div>
        </div>
      </section>
    </>
  );
}
