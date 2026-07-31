import { useEffect, useRef, useState } from "react";

const MESSAGES = [
  "🏆 #1 portal za majstore na Balkanu – pridruži se već danas!",
  "⚡ Odgovor u 24 sata – pronađi majstora brzo i sigurno!",
  "🔧 70+ zanata – električ ar, vodoinstalater, zidar i još mnogo više!",
  "📍 Pronađi majstora u blizini – pretraži po županiji ili gradu!",
  "✅ Provjereni majstori – kvaliteta garantirana!",
  "💰 Besplatno oglašavanje za majstore – registriraj se bez troškova!",
  "🎁 Prvih 600 oglašivača dobiva 6 mjeseci BESPLATNOG oglašavanja!",
  "🔨 Tesar, krovopokrivač, stolar, keramičar – sve na jednom portalu!",
  "🏠 Kuća, stan, ured – pronađi odgovarajućeg majstora u minutama!",
  "🚗 Automehaničar, vulkanizer, autolakirer – auto stručnjaci dostupni!",
  "💡 Savjeti i trikovi za obnovu doma – pogledaj naše članke!",
  "📋 Burza rada: objavi posao i dobij ponude od majstora!",
  "🎯 Prvih 600 registriranih: 6 mjeseci oglašavanja potpuno besplatno!",
  "📍 Pretraga u krugu od 60 km – pronađi majstora u blizini!",
  "💼 Isprobaj bez rizika: 0 kuna, bez ugovora, odjavi se kada želiš!",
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
