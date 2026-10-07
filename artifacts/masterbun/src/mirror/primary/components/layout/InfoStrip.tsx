import { useEffect, useRef, useState } from "react";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";

export function InfoStrip() {
  const { infoMessages } = useSiteConfig();
  const messages = infoMessages;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCycle = () => {
    intervalRef.current = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % Math.max(messages.length, 1));
        setFade(true);
      }, 400);
    }, 4000);
  };

  useEffect(() => {
    startCycle();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [messages.length]);

  if (messages.length === 0) return null;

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
          {messages[currentIndex % messages.length]}
        </p>
        <div className="flex gap-1 ml-auto shrink-0">
          {messages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Mesajul ${i + 1} din bara informativă`}
              onClick={() => { setCurrentIndex(i); setFade(true); }}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentIndex % messages.length ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
