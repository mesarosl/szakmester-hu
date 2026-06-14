import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { ArrowRight, MessageCircle, MapPin, CheckCircle } from "lucide-react";

const STEPS = [
  {
    step: 1,
    emoji: "😟",
    sceneEmoji: "🏚️",
    title: "Gond van a ház körül?",
    desc: "Kidőlt a kerítés, elromlott a bojler, vagy felújításra szorul a lakás? Nem kell egyedül megoldani!",
    tag: "A megrendelő helyzete",
    bg: "from-slate-700 to-slate-800",
    accent: "#f97316",
    illustration: (
      <div className="relative flex flex-col items-center">
        {/* House with crack */}
        <div className="text-7xl mb-2 relative">
          🏚️
          <span className="absolute -bottom-1 -right-2 text-3xl">😟</span>
        </div>
        {/* Broken fence illustration */}
        <div className="flex gap-1 mt-2">
          {["🪵","💥","🪵","🪵"].map((e,i) => (
            <span key={i} className={`text-2xl ${i===1?"rotate-45 opacity-60":""}`}>{e}</span>
          ))}
        </div>
        <p className="text-slate-400 text-xs mt-2 italic">„Kidőlt a kerítés..."</p>
      </div>
    ),
  },
  {
    step: 2,
    emoji: "📱",
    sceneEmoji: "💬",
    title: "Adja fel a munkát — teljesen anonim!",
    desc: "Viber vagy WhatsApp üzenetben, teljesen névtelenül beküldi a feladatot. Nincs regisztráció, nincs adatmegosztás.",
    tag: "Anonim hirdetés feladás",
    bg: "from-blue-800 to-blue-900",
    accent: "#38bdf8",
    illustration: (
      <div className="relative flex flex-col items-center">
        <div className="relative">
          <span className="text-6xl">📱</span>
          {/* Viber bubble */}
          <div className="absolute -top-2 -right-4 bg-[#7360f2] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
            Viber
          </div>
          <div className="absolute -bottom-1 -right-6 bg-[#25d366] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
            WhatsApp
          </div>
        </div>
        <div className="mt-3 bg-white/10 border border-white/20 rounded-xl px-3 py-2 max-w-[160px]">
          <div className="flex items-center gap-1 mb-1">
            <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">?</div>
            <span className="text-[11px] text-slate-300 font-semibold">Anonim megrendelő</span>
          </div>
          <p className="text-[10px] text-slate-400 italic">„Kerítés javítás szükséges, Budapest XIV."</p>
        </div>
      </div>
    ),
  },
  {
    step: 3,
    emoji: "👷",
    sceneEmoji: "✅",
    title: "A helyi mester azonnal értesül!",
    desc: "A 60 km-es körzetben lévő regisztrált szakemberek azonnal értesítést kapnak és ajánlatot tehetnek. Gyors és biztonságos.",
    tag: "Helyi szakember ajánlata",
    bg: "from-green-800 to-emerald-900",
    accent: "#4ade80",
    illustration: (
      <div className="relative flex flex-col items-center">
        <div className="relative">
          <span className="text-6xl">👷</span>
          {/* Notification ping */}
          <div className="absolute -top-3 -right-3 flex items-center justify-center">
            <span className="text-2xl animate-bounce">🔔</span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 bg-white/10 border border-green-400/30 rounded-xl px-3 py-2">
          <MapPin className="w-3.5 h-3.5 text-green-400 shrink-0" />
          <div>
            <p className="text-[10px] text-green-300 font-bold">60 km-es körzeten belül</p>
            <p className="text-[10px] text-slate-400">Azonnali értesítés → ajánlat</p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1 text-green-400 text-xs font-bold">
          <CheckCircle className="w-3.5 h-3.5" /> Gyors és biztonságos
        </div>
      </div>
    ),
  },
];

function StepCard({ step, index, visible }: {
  step: typeof STEPS[0];
  index: number;
  visible: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col rounded-3xl overflow-hidden border border-white/10 shadow-2xl transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 180}ms` }}
    >
      {/* Step number badge */}
      <div className="absolute top-4 left-4 z-10">
        <div className="w-8 h-8 rounded-full bg-white/20 border border-white/40 flex items-center justify-center text-white font-black text-sm">
          {step.step}
        </div>
      </div>
      {/* Tag */}
      <div className="absolute top-4 right-4 z-10">
        <span
          className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full"
          style={{ background: `${step.accent}25`, color: step.accent, border: `1px solid ${step.accent}50` }}
        >
          {step.tag}
        </span>
      </div>

      {/* Illustration area */}
      <div className={`bg-gradient-to-br ${step.bg} pt-14 pb-6 px-6 flex items-center justify-center min-h-[180px]`}>
        {step.illustration}
      </div>

      {/* Text area */}
      <div className="bg-white/5 border-t border-white/10 p-5 flex-1">
        <h3 className="text-white font-black text-base leading-snug mb-2">
          {step.title}
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed">
          {step.desc}
        </p>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="py-16 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg,#0d1b3e 0%,#0f1f4a 50%,#1a2d5a 100%)" }}
    >
      {/* Background dots */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="container mx-auto px-4 relative z-10">

        {/* ── Marketing call-to-action banner ── */}
        <div className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-4">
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

        {/* ── Section header ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
            <MessageCircle className="w-4 h-4 text-[#f97316]" />
            <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Hogy működik?</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white">
            3 egyszerű lépés — és kész!
          </h2>
          <p className="text-slate-400 mt-2 text-sm max-w-lg mx-auto">
            Képregény-szerű folyamat: megrendelőtől a helyi mesterig — gyorsan és névtelenül
          </p>
        </div>

        {/* ── 3-step comic strip ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
          {STEPS.map((step, i) => (
            <div key={step.step} className="flex items-center gap-2 md:gap-0 md:contents">
              <StepCard step={step} index={i} visible={visible} />
              {i < STEPS.length - 1 && (
                <div className="hidden md:flex col-span-0 items-center justify-center -mx-1 z-10">
                  <div className="w-10 h-10 rounded-full bg-[#f97316] flex items-center justify-center shadow-lg shadow-orange-900/50">
                    <ArrowRight className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Progress bar ── */}
        <div className="mt-8 flex items-center justify-center gap-3">
          {STEPS.map((s, i) => (
            <div key={s.step} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-black transition-all"
                style={{
                  borderColor: visible ? "#f97316" : "rgba(255,255,255,0.2)",
                  background: visible ? "#f97316" : "transparent",
                  color: "white",
                  transitionDelay: `${i * 200 + 600}ms`,
                }}
              >
                {visible ? "✓" : s.step}
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className="h-0.5 w-16 md:w-24 rounded-full transition-all duration-1000"
                  style={{
                    background: visible ? "#f97316" : "rgba(255,255,255,0.15)",
                    transitionDelay: `${i * 200 + 800}ms`,
                  }}
                />
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-slate-500 text-xs mt-4">
          Megrendelő → Rendszer → Helyi szakember
        </p>
      </div>
    </section>
  );
}
