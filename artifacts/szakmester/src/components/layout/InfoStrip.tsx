import { useEffect, useRef, useState } from "react";

const MESSAGES = [
  "🔨 Keresse meg Magyarország legjobb szakembereit gyorsan és megbízhatóan!",
  "⭐ Regisztrált mesterek száma folyamatosan növekszik – csatlakozzon Ön is!",
  "📞 Hívjon minket: 0630 654 7123 – szívesen segítünk!",
  "🏆 2024 legjobb szakember platformja – köszönjük a bizalmat!",
  "🔧 Villanyszerelő, vízszerelő, festő, kőműves – minden szakma egy helyen!",
  "🏠 Ház, lakás, iroda – megtalálja a megfelelő mestert percek alatt!",
  "🚗 Autószerviz, karosszéria, festés – autós szakemberek is elérhetők!",
  "💡 Tippek és trükkök otthoni felújításhoz – nézze meg cikkeinket!",
  "📋 Munkabörze: adja fel munkáját és kapjon ajánlatokat szakemberektől!",
  "🛡️ Minden mester minősítve és ellenőrizve – nyugodt megbízás garantálva!",
  "🌟 Kiemelt szakmesterek: Ők a legjobb értékelésűek régiójában!",
  "📍 60 km sugarú keresés – találjon mestert a közelében!",
  "💼 B2B hirdetési lehetőségek – legyen látható több ezer potenciális ügyfélnek!",
  "🎯 Hirdetés feladása egyszerűen – regisztráció után azonnal elérhető!",
  "✅ Sikeres munkák száma meghaladta az 50.000-et – köszönjük!",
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
