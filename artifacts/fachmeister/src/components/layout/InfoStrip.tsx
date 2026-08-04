import { useEffect, useRef, useState } from "react";

const MESSAGES = [
  "🚀 Die vollständige Seite wird am 20. Juli erwartet – Registrieren Sie sich jetzt und seien Sie unter den Ersten!",
  "📞 Ab 15. Juli nehmen wir Anrufe entgegen! Bereits jetzt per E-Mail und auf der Website erreichbar.",
  "🎁 Die ersten 600 Inserenten erhalten 6 Monate KOSTENLOSE Werbung! Keine versteckten Kosten, kein Vertrag – 0 Euro! Registrieren Sie sich und schalten Sie Ihr Inserat!",
  "🔨 Finden Sie Österreichs und Deutschlands beste Handwerker – schnell und zuverlässig!",
  "⭐ Die Anzahl der registrierten Handwerker wächst ständig – werden Sie auch dabei!",
  "📞 Rufen Sie uns an: +43 650 963 6300 – wir helfen Ihnen gerne!",
  "🔧 Elektriker, Installateur, Maler, Maurer – alle Berufe an einem Ort!",
  "🏠 Haus, Wohnung, Büro – finden Sie den richtigen Handwerker in Minuten!",
  "🚗 KFZ-Werkstatt, Karosserie, Lackierung – Fahrzeug-Fachleute auch verfügbar!",
  "💡 Tipps und Tricks für Heimrenovierungen – lesen Sie unsere Artikel!",
  "📋 Jobbörse: Schalten Sie Ihren Auftrag und erhalten Sie Angebote von Handwerkern!",
  "🎯 Erste 600 Registrierungen: 6 Monate Inserat völlig kostenlos – jetzt registrieren!",
  "📍 Suche im 60-km-Umkreis – finden Sie Handwerker in Ihrer Nähe!",
  "💼 Risikofrei ausprobieren: 0 Euro, kein Vertrag, jederzeit kündbar!",
  "✅ Registrieren Sie sich noch heute und werden Sie einer der ersten 600 kostenlosen Inserenten!",
];

export function InfoStrip() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCycle = () => {
    intervalRef.current = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % MESSAGES.length);
        setFade(true);
      }, 400);
    }, 4000);
  };

  useEffect(() => {
    startCycle();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="w-full bg-[#f97316] text-white py-2 overflow-hidden">
      <div className="container mx-auto px-4 flex items-center gap-3">
        <span className="text-xs font-black uppercase tracking-widest bg-white text-[#f97316] px-2 py-0.5 rounded shrink-0">
          INFO
        </span>
        <p
          className="text-sm font-medium truncate transition-all duration-400"
          style={{ opacity: fade ? 1 : 0, transition: "opacity 0.4s ease" }}
        >
          {MESSAGES[currentIndex]}
        </p>
        <div className="flex gap-1 ml-auto shrink-0">
          {MESSAGES.slice(0, 5).map((_, i) => (
            <button
              key={i}
              onClick={() => { setCurrentIndex(i); setFade(true); }}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentIndex % 5 ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
