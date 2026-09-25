import { useState, useEffect } from "react";
import { Link } from "wouter";
import { X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const ADS = [
  {
    title: "Werben Sie bei uns!",
    body: "Erreichen Sie 50.000+ Handwerker und Hausbesitzer in Österreich & Deutschland. Premium-Banner-Positionen verfügbar!",
    cta: "Zur Werbung",
    color: "from-[#1e3a8a] to-[#1e40af]",
    link: "/werbematerialien",
  },
  {
    title: "Als Handwerker registrieren!",
    body: "Kostenloses Profil, unbegrenzte Angebote. Treten Sie Österreichs & Deutschlands größter Handwerker-Datenbank bei.",
    cta: "Kostenlos registrieren",
    color: "from-[#c2410c] to-[#f97316]",
    link: "/registrierung/handwerker",
  },
];

export function FloatingAd() {
  const [visible, setVisible] = useState(false);
  const [adIndex, setAdIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const timer = setTimeout(() => {
      setAdIndex(Math.floor(Math.random() * ADS.length));
      setEntering(true);
      setVisible(true);
      setPosition({ x: window.innerWidth - 360, y: window.innerHeight - 280 });
    }, 10000);
    return () => clearTimeout(timer);
  }, [dismissed]);

  useEffect(() => {
    if (!visible || dismissed) return;
    const timer = setTimeout(() => {
      setVisible(false);
    }, 15000);
    return () => clearTimeout(timer);
  }, [visible, dismissed]);

  if (!visible || dismissed) return null;

  const ad = ADS[adIndex];

  return (
    <div
      className="fixed z-50 w-[320px] rounded-xl shadow-2xl overflow-hidden"
      style={{
        bottom: "24px",
        right: "24px",
        animation: entering ? "slideUp 0.5s ease forwards" : undefined,
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      <div className={`bg-gradient-to-br ${ad.color} p-5 text-white relative`}>
        <button
          onClick={() => { setVisible(false); setDismissed(true); }}
          className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 rounded-full p-1 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded">
            Anzeige
          </span>
        </div>

        <h3 className="text-lg font-black mb-2">{ad.title}</h3>
        <p className="text-sm text-white/85 mb-4 leading-relaxed">{ad.body}</p>

        <Link href={ad.link} onClick={() => { setVisible(false); setDismissed(true); }}>
          <Button
            size="sm"
            className="w-full bg-white text-[#1e3a8a] hover:bg-gray-100 font-bold flex items-center gap-2"
          >
            {ad.cta}
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      <div className="bg-white px-5 py-2 text-xs text-gray-400 flex justify-between items-center">
        <span>fachmeister.eu Anzeige</span>
        <button
          onClick={() => { setVisible(false); setDismissed(true); }}
          className="text-gray-400 hover:text-gray-600 underline"
        >
          Schließen
        </button>
      </div>
    </div>
  );
}
