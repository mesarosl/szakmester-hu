import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Lock, Eye, EyeOff, ChevronRight, UserCheck, Hammer } from "lucide-react";

/* ── Real worker photo collage data ───────────────────── */
const WORKER_PHOTOS = [
  {
    url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=85",
    label: "Építőmunkás",
    emoji: "🏗️",
    tall: true,
  },
  {
    url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=85",
    label: "Festő & Mázoló",
    emoji: "🖌️",
    tall: false,
  },
  {
    url: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=85",
    label: "Villanyszerelő",
    emoji: "⚡",
    tall: false,
  },
  {
    url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=85",
    label: "Építész csapat",
    emoji: "👷",
    tall: true,
  },
  {
    url: "https://images.unsplash.com/photo-1588854337115-1c67d9247e4d?auto=format&fit=crop&w=600&q=85",
    label: "Asztalos",
    emoji: "🪵",
    tall: false,
  },
  {
    url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=85",
    label: "Gipszkartonozó",
    emoji: "🧱",
    tall: false,
  },
];

/* ── Vertical timeline steps with real photos ──────────── */
const STEPS = [
  {
    number: "01",
    side: "left" as const,
    accent: "#f97316",
    bg: "from-orange-500/10 to-amber-500/5",
    border: "border-orange-500/30",
    label: "MEGRENDELŐ",
    title: "Ingyenes hirdetés feladása egyszerű regisztráció után",
    desc: "Adja fel a munkát percek alatt — ingyenesen. Egy rövid regisztráció után azonnal megjelenik a hirdetése, és a szakemberek ajánlatokat küldenek Önnek.",
    photoUrl: "https://images.unsplash.com/photo-1609234656388-0ff363383899?auto=format&fit=crop&w=700&q=85",
    photoCaption: "Ingyenes hirdetés feladás — percek alatt",
    overlay: (
      <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
        <div className="bg-black/70 backdrop-blur-md border border-white/20 rounded-xl p-3 flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">?</div>
          <div>
            <p className="text-orange-300 text-[11px] font-black">Anonim megrendelő</p>
            <p className="text-white/70 text-[10px] italic">„Kidőlt a kerítés, Budapest XIV."</p>
          </div>
          <div className="ml-auto flex gap-1.5">
            <span className="text-[9px] bg-[#7360f2] text-white px-1.5 py-0.5 rounded-full font-bold">Viber</span>
            <span className="text-[9px] bg-[#25d366] text-white px-1.5 py-0.5 rounded-full font-bold">WA</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-green-400 text-[11px] font-bold bg-black/50 rounded-lg px-3 py-1.5 backdrop-blur-sm">
          <Lock className="w-3 h-3" /> Személyes adat nem kerül nyilvánosságra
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
    photoUrl: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=700&q=85",
    photoCaption: "Szakember csapat — azonnal értesítve",
    overlay: (
      <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
        <div className="bg-black/70 backdrop-blur-md border border-sky-400/30 rounded-xl p-3">
          <p className="text-sky-300 text-[10px] font-black mb-1.5">60 km-es körzetben találva:</p>
          {["👷 Kovács Péter — 12 km", "🔧 Szabó János — 28 km"].map((m) => (
            <div key={m} className="flex items-center gap-1.5 mb-1">
              <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span className="text-white/80 text-[10px]">{m}</span>
              <span className="ml-auto text-[9px] bg-sky-400/20 text-sky-300 px-1.5 py-0.5 rounded-full font-bold">🔔</span>
            </div>
          ))}
        </div>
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
    photoUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=700&q=85",
    photoCaption: "Helyi mester — megbízható munka",
    overlay: (
      <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
        <div className="bg-black/70 backdrop-blur-md border border-green-400/30 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck className="w-4 h-4 text-green-400" />
            <span className="text-green-300 text-[11px] font-black">Kovács Péter mester</span>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <span className="text-[9px] bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full font-bold">🏗️ Kőműves</span>
            <span className="text-[9px] bg-green-400/20 text-green-300 border border-green-400/30 px-2 py-0.5 rounded-full font-bold">🧱 Burkoló</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-green-400 text-[11px] font-bold bg-black/50 rounded-lg px-3 py-1.5 backdrop-blur-sm">
          ✅ Munka elvégezve — elégedett megrendelő
        </div>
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

/* ── Worker photo step card ────────────────────────────── */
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
      {/* Text column */}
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

      {/* Center connector */}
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

      {/* Photo column */}
      <div className={`flex-1 ${isLeft ? "md:pl-8" : "md:order-1 md:pr-8"}`}>
        <div className="relative rounded-3xl overflow-hidden h-full min-h-[260px] shadow-2xl">
          <img
            src={step.photoUrl}
            alt={step.photoCaption}
            className="w-full h-full object-cover"
            style={{ minHeight: 260 }}
          />
          {/* Dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          {/* Caption top-left */}
          <div
            className="absolute top-4 left-4 text-[11px] font-black px-3 py-1 rounded-full"
            style={{ background: `${step.accent}dd`, color: "#0f1f4a" }}
          >
            {step.photoCaption}
          </div>
          {/* Overlay content */}
          {step.overlay}
        </div>
      </div>

      {/* Mobile step number */}
      <div
        className="md:hidden absolute -top-4 left-4 w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-white shadow-xl z-10"
        style={{ background: step.accent }}
      >
        {step.number}
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [visible, setVisible] = useState(false);
  const [photosVisible, setPhotosVisible] = useState(false);
  const [regVisible, setRegVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const regRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const makeObs = (setter: (v: boolean) => void, threshold = 0.1) =>
      new IntersectionObserver(([e]) => { if (e.isIntersecting) setter(true); }, { threshold });
    const obs1 = makeObs(setVisible);
    const obs2 = makeObs(setPhotosVisible, 0.15);
    const obs3 = makeObs(setRegVisible, 0.2);
    if (ref.current) obs1.observe(ref.current);
    if (photosRef.current) obs2.observe(photosRef.current);
    if (regRef.current) obs3.observe(regRef.current);
    return () => { obs1.disconnect(); obs2.disconnect(); obs3.disconnect(); };
  }, []);

  return (
    <>
      {/* ── Marketing call-to-action banner ── */}
      <div style={{ background: "linear-gradient(160deg,#0d1b3e 0%,#0f1f4a 100%)" }} className="py-8">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: "🏠", text: "Haben Sie eine Aufgabe am Haus?", sub: "Finden Sie sofort den passenden Handwerker!", cta: "Handwerker suchen", href: "/meister", accent: "#f97316" },
            { icon: "🚗", text: "Hat der Nachbar Ihren Zaun beschädigt?", sub: "Finden Sie sofort einen Fachmann!", cta: "Inserat aufgeben", href: "/jobborse", accent: "#fbbf24" },
          ].map((item) => (
            <div key={item.text} className="flex items-center gap-4 rounded-2xl p-5 border"
              style={{ background: `${item.accent}12`, borderColor: `${item.accent}30` }}>
              <span className="text-4xl shrink-0">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-base leading-snug">{item.text}</p>
                <p className="font-bold mt-0.5" style={{ color: item.accent }}>{item.sub}</p>
              </div>
              <Link href={item.href}>
                <button className="shrink-0 font-black text-sm px-4 py-2.5 rounded-xl transition-all hover:brightness-110 whitespace-nowrap shadow-lg"
                  style={{ background: item.accent, color: "#0f1f4a" }}>
                  {item.cta} →
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ── Worker photo collage ── */}
      <section
        ref={photosRef}
        className="py-14 border-t border-white/5"
        style={{ background: "#0a1628" }}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-3">
              <Hammer className="w-4 h-4 text-[#f97316]" />
              <span className="text-[#f97316] text-xs font-black uppercase tracking-widest">Regisztrált szakembereink</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white">
              Megbízható helyi mesterek
            </h2>
            <p className="text-slate-400 mt-2 text-sm max-w-lg mx-auto">
              Építőmunkásoktól a festőkig — minden szakma egy helyen
            </p>
          </div>

          {/* Photo grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-5xl mx-auto">
            {WORKER_PHOTOS.map((photo, i) => (
              <div
                key={photo.url}
                className={`relative rounded-2xl overflow-hidden group cursor-pointer transition-all duration-500 ${
                  photosVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
                } ${photo.tall ? "row-span-2" : ""}`}
                style={{
                  transitionDelay: `${i * 80}ms`,
                  aspectRatio: photo.tall ? undefined : "4/3",
                  height: photo.tall ? "100%" : undefined,
                  minHeight: photo.tall ? "360px" : "180px",
                }}
              >
                <img
                  src={photo.url}
                  alt={photo.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                {/* Label */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                  <span className="text-lg">{photo.emoji}</span>
                  <span className="text-white font-black text-sm drop-shadow">{photo.label}</span>
                </div>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-[#f97316]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/meister">
              <button className="inline-flex items-center gap-2 border-2 border-[#f97316] text-[#f97316] hover:bg-[#f97316] hover:text-[#0f1f4a] font-black px-6 py-3 rounded-xl transition-all">
                Alle Handwerker durchsuchen →
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Main how-it-works section ── */}
      <section
        ref={ref}
        className="py-16 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg,#0d1b3e 0%,#0f1f4a 50%,#1a2d5a 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "32px 32px" }}
        />
        <div className="container mx-auto px-4 relative z-10">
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
            <h3 className="text-2xl font-black text-white">Mit lát rólad nyilvánosan a rendszer?</h3>
            <p className="text-slate-500 text-sm mt-1">Regisztrálj — és te döntöd el, mi kerül ki a lapra</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {REGISTRATION_CARDS.map((card, i) => (
              <div
                key={card.title}
                className={`rounded-2xl p-5 border transition-all duration-500 ${
                  regVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}
                style={{ background: `${card.color}08`, borderColor: `${card.color}30`, transitionDelay: `${i * 120}ms` }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${card.color}20`, color: card.color }}>
                  {card.icon}
                </div>
                <h4 className="text-white font-black mb-1">{card.title}</h4>
                <p className="text-slate-400 text-xs leading-relaxed mb-3">{card.desc}</p>
                <ul className="space-y-1.5">
                  {card.items.map((item) => (
                    <li key={item} className="text-xs font-semibold" style={{ color: card.color }}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/anmelden">
              <button className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-xl shadow-lg shadow-orange-900/30 transition-all hover:scale-105">
                <UserCheck className="w-4 h-4" />
                Kostenlos registrieren — nur Name erforderlich
                <ChevronRight className="w-4 h-4" />
              </button>
            </Link>
            <p className="text-slate-600 text-xs mt-2">Kostenloser Zugang · Keine versteckten Gebühren · Jederzeit kündbar</p>
          </div>
        </div>
      </section>
    </>
  );
}
