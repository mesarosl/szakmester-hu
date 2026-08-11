import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";

/* ── scroll-reveal hook ── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ── step reveal animation ── */
function Step({ n, emoji, title, desc, delay, inView }: {
  n: number; emoji: string; title: string; desc: string; delay: number; inView: boolean;
}) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
      className="flex flex-col items-center text-center"
    >
      <div className="relative mb-3">
        <div className="w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl border-2 border-[#1e3a8a]/10">
          {emoji}
        </div>
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#f97316] text-white text-xs font-black flex items-center justify-center shadow">
          {n}
        </div>
      </div>
      <h3 className="text-sm font-black text-[#0f1f4a] mb-1">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed max-w-[140px]">{desc}</p>
    </div>
  );
}

/* ── 60km SVG-Visualisierung ── */
function RadiusMap({ inView }: { inView: boolean }) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "scale(1)" : "scale(0.9)",
        transition: "opacity 0.7s ease 200ms, transform 0.7s ease 200ms",
      }}
      className="relative w-full max-w-xs mx-auto"
    >
      <svg viewBox="0 0 280 260" className="w-full">
        {/* Nachbarbezirke */}
        <ellipse cx="140" cy="80" rx="55" ry="30" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" opacity="0.7" />
        <text x="140" y="76" textAnchor="middle" fontSize="8" fill="#1e40af" fontWeight="bold">Nachbarbezirk</text>
        <text x="140" y="88" textAnchor="middle" fontSize="7" fill="#3b82f6">z. B. Wien</text>

        <ellipse cx="60" cy="155" rx="42" ry="25" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" opacity="0.7" />
        <text x="60" y="151" textAnchor="middle" fontSize="7" fill="#1e40af" fontWeight="bold">Nachbar-</text>
        <text x="60" y="162" textAnchor="middle" fontSize="7" fill="#3b82f6">bezirk</text>

        <ellipse cx="220" cy="155" rx="42" ry="25" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" opacity="0.7" />
        <text x="220" y="151" textAnchor="middle" fontSize="7" fill="#1e40af" fontWeight="bold">Nachbar-</text>
        <text x="220" y="162" textAnchor="middle" fontSize="7" fill="#3b82f6">bezirk</text>

        <ellipse cx="140" cy="210" rx="55" ry="28" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" opacity="0.7" />
        <text x="140" y="207" textAnchor="middle" fontSize="8" fill="#1e40af" fontWeight="bold">Nachbarbezirk</text>
        <text x="140" y="218" textAnchor="middle" fontSize="7" fill="#3b82f6">z. B. Niederösterreich</text>

        {/* 60-km-Kreis (gestrichelt) */}
        <circle
          cx="140" cy="148" r="88"
          fill="none" stroke="#f97316" strokeWidth="2"
          strokeDasharray="8 5"
          style={{ animation: inView ? "spin 30s linear infinite" : "none" }}
        />

        {/* Umkreis-Beschriftung */}
        <text x="228" y="118" fontSize="9" fill="#f97316" fontWeight="bold">60 km</text>
        <line x1="224" y1="121" x2="217" y2="133" stroke="#f97316" strokeWidth="1.5" markerEnd="url(#arr)" />

        {/* Inserenten-Bezirk (Mitte) */}
        <ellipse cx="140" cy="148" rx="60" ry="38" fill="#0f1f4a" stroke="#1e3a8a" strokeWidth="2" />
        <text x="140" y="144" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">Ihr</text>
        <text x="140" y="156" textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">Inserat</text>
        <text x="140" y="167" textAnchor="middle" fontSize="7" fill="#93c5fd">z. B. Wien, Niederösterreich</text>

        {/* Fachleute-Icons */}
        {[
          { cx: 140, cy: 65, label: "3 Fachleute" },
          { cx: 62, cy: 120, label: "2 Fachleute" },
          { cx: 220, cy: 115, label: "4 Fachleute" },
          { cx: 75, cy: 205, label: "1 Fachmann" },
          { cx: 205, cy: 210, label: "2 Fachleute" },
        ].map((p, i) => (
          <g key={i}
            style={{
              opacity: inView ? 1 : 0,
              transition: `opacity 0.4s ease ${600 + i * 150}ms`,
            }}
          >
            <circle cx={p.cx} cy={p.cy} r="13" fill="#f97316" />
            <text x={p.cx} y={p.cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="12">👷</text>
            <text x={p.cx} y={p.cy + 18} textAnchor="middle" fontSize="6.5" fill="#1e3a8a" fontWeight="bold">{p.label}</text>
          </g>
        ))}

        {/* Pfeil-Markierungen vom Kreis nach innen */}
        {[
          { x1: 140, y1: 78, x2: 140, y2: 108 },
          { x1: 74, y1: 130, x2: 98, y2: 138 },
          { x1: 207, y1: 127, x2: 185, y2: 137 },
          { x1: 88, y1: 195, x2: 107, y2: 172 },
          { x1: 196, y1: 198, x2: 176, y2: 175 },
        ].map((a, i) => (
          <line
            key={i}
            x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2}
            stroke="#f97316" strokeWidth="1.5"
            strokeDasharray="3 3"
            style={{
              opacity: inView ? 0.8 : 0,
              transition: `opacity 0.3s ease ${900 + i * 100}ms`,
            }}
          />
        ))}

        <defs>
          <marker id="arr" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#f97316" />
          </marker>
        </defs>
      </svg>
      <p className="text-center text-xs text-gray-500 -mt-2">
        Das Inserat erreicht automatisch Fachleute im <strong>eigenen Bezirk</strong> und im <strong>60-km-Umkreis</strong>
      </p>
    </div>
  );
}

/* ── Zeitstrahl: was passiert und wann ── */
function Timeline({ inView }: { inView: boolean }) {
  const events = [
    { time: "0 Min.", icon: "📝", label: "Inserat aufgeben", desc: "Auftragsart, Ort und Beschreibung angeben — anonym", color: "bg-[#0f1f4a]" },
    { time: "1 Min.", icon: "🔍", label: "System sucht", desc: "Findet automatisch verfügbare Fachleute in der Kategorie und im Umkreis", color: "bg-[#1e3a8a]" },
    { time: "2 Min.", icon: "📨", label: "Benachrichtigungen verschickt", desc: "Alle betreffenden Fachleute erhalten eine Nachricht — per E-Mail und auf der Seite", color: "bg-[#f97316]" },
    { time: "1–24 Std.", icon: "📞", label: "Angebote kommen", desc: "Fachleute rufen Sie direkt an oder schreiben Ihnen. Kein Vermittler!", color: "bg-emerald-600" },
    { time: "Einigung", icon: "🤝", label: "Einigung und Auftrag", desc: "Sie entscheiden, mit wem Sie arbeiten — Preis und Bedingungen direkt verhandelt", color: "bg-purple-600" },
  ];

  return (
    <div className="relative">
      {/* Vertical line */}
      <div
        className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-[#0f1f4a] via-[#f97316] to-purple-600"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "scaleY(1)" : "scaleY(0)",
          transformOrigin: "top",
          transition: "opacity 0.5s ease 200ms, transform 0.8s ease 200ms",
        }}
      />
      <div className="space-y-4">
        {events.map((ev, i) => (
          <div
            key={i}
            className="flex gap-4"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "translateX(0)" : "translateX(-20px)",
              transition: `opacity 0.5s ease ${300 + i * 150}ms, transform 0.5s ease ${300 + i * 150}ms`,
            }}
          >
            <div className={`w-12 h-12 rounded-xl ${ev.color} flex items-center justify-center text-xl shrink-0 shadow-md`}>
              {ev.icon}
            </div>
            <div className="flex-1 bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
              <div className="flex items-center justify-between mb-0.5">
                <p className="font-black text-sm text-gray-900">{ev.label}</p>
                <span className="text-[10px] font-bold text-white bg-gray-400 rounded-full px-2 py-0.5 shrink-0">{ev.time}</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">{ev.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main export ── */
export function MunkaborzeExplainer() {
  const stepsView = useInView(0.1);
  const mapView = useInView(0.1);
  const timelineView = useInView(0.1);
  const privacyView = useInView(0.1);

  return (
    <div className="bg-gradient-to-b from-[#f0f4ff] to-white border-b border-gray-100">

      {/* ── Kopfbereich ── */}
      <div className="container mx-auto px-4 pt-12 pb-6 text-center">
        <span className="inline-block bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
          Wie funktioniert es?
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-[#0f1f4a] mb-2">
          Vom Inserat bis zur Einigung — in 5 Schritten
        </h2>
        <p className="text-gray-500 text-sm max-w-xl mx-auto">
          Sie geben den Auftrag auf, wir erledigen den Rest. Alle passenden Fachleute in Ihrem Umkreis werden <strong>automatisch benachrichtigt</strong>.
        </p>
      </div>

      {/* ── 5 Schritte ── */}
      <div ref={stepsView.ref} className="container mx-auto px-4 pb-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 relative">
          {/* Verbindungslinien auf Desktop */}
          <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-[#1e3a8a] via-[#f97316] to-emerald-500 z-0" />

          {[
            { emoji: "📝", title: "Auftrag beschreiben", desc: "Gewerk, Ort, kurze Beschreibung — dauert 2 Minuten" },
            { emoji: "🔍", title: "System sucht", desc: "Findet alle passenden Fachleute im Umkreis" },
            { emoji: "📨", title: "Benachrichtigung geht raus", desc: "Jeder Fachmann erhält eine sofortige Benachrichtigung" },
            { emoji: "📞", title: "Angebote kommen", desc: "Fachleute rufen Sie direkt an" },
            { emoji: "✅", title: "Auftrag erledigt", desc: "Sie entscheiden — kein Vermittler, keine überflüssigen Gebühren" },
          ].map((s, i) => (
            <div key={i} className="relative z-10">
              <Step
                n={i + 1}
                emoji={s.emoji}
                title={s.title}
                desc={s.desc}
                delay={i * 120}
                inView={stepsView.inView}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── 60-km-Kreis + Zeitstrahl zweispaltig ── */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid md:grid-cols-2 gap-8 items-start">

          {/* Links: 60-km-Visualisierung */}
          <div ref={mapView.ref}>
            <div className="text-center mb-4">
              <h3 className="text-lg font-black text-[#0f1f4a] mb-1">
                📍 60-km-Umkreisfilter
              </h3>
              <p className="text-sm text-gray-500">
                Nicht nur der eigene Bezirk — auch Fachleute aus Nachbarbezirken erhalten die Benachrichtigung, wenn sie im 60-km-Umkreis liegen.
              </p>
            </div>
            <RadiusMap inView={mapView.inView} />
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Eigener Bezirk", color: "bg-[#0f1f4a]", text: "text-white" },
                { label: "Nachbar-\nbezirke", color: "bg-blue-100", text: "text-blue-800" },
                { label: "60-km-\nUmkreisgrenze", color: "border-2 border-dashed border-[#f97316] bg-orange-50", text: "text-orange-700" },
              ].map((item) => (
                <div key={item.label} className={`${item.color} ${item.text} rounded-xl px-2 py-2 text-[10px] font-bold leading-tight`}>
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Rechts: Zeitstrahl */}
          <div ref={timelineView.ref}>
            <div className="mb-4">
              <h3 className="text-lg font-black text-[#0f1f4a] mb-1">
                ⏱️ Was passiert mit dem Inserat?
              </h3>
              <p className="text-sm text-gray-500">
                Innerhalb von Minuten beginnt die Benachrichtigung der Fachleute — Sie müssen nichts weiter tun.
              </p>
            </div>
            <Timeline inView={timelineView.inView} />
          </div>
        </div>
      </div>

      {/* ── Datenschutz + CTA-Banner ── */}
      <div ref={privacyView.ref} className="bg-[#0f1f4a] py-8">
        <div
          className="container mx-auto px-4"
          style={{
            opacity: privacyView.inView ? 1 : 0,
            transform: privacyView.inView ? "translateY(0)" : "translateY(16px)",
            transition: "opacity 0.5s ease, transform 0.5s ease",
          }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
              {[
                { icon: "🔒", title: "Vollständig anonym", desc: "Ihr Name und Ihre Telefonnummer bleiben im Inserat verborgen" },
                { icon: "🆓", title: "Kostenlos", desc: "Inserat aufgeben und Angebote erhalten ist völlig gebührenfrei" },
                { icon: "⚡", title: "Sofort", desc: "Die Benachrichtigung erreicht alle Fachleute in Minuten" },
                { icon: "🤝", title: "Direkt", desc: "Kein Vermittler — Abschluss direkt zwischen Ihnen und dem Fachmann" },
              ].map((item) => (
                <div key={item.title} className="text-center">
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <p className="text-white font-black text-xs">{item.title}</p>
                  <p className="text-blue-300 text-[10px] mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="shrink-0">
              <Link href="/regisztracio/megrendelo">
                <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-2xl shadow-lg transition-all hover:scale-105 text-sm whitespace-nowrap">
                  🚀 Inserat kostenlos aufgeben →
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
