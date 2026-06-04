import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDE_MS = 5000;

export interface PageSlide {
  image: string;
  tag?: string;
  title: string;
  subtitle: string;
  accent?: string;
}

interface Props {
  slides: PageSlide[];
}

export function PageHeroSlider({ slides }: Props) {
  const [cur, setCur] = useState(0);
  const [prog, setProg] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progRef  = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = (idx: number) => { setCur((idx + slides.length) % slides.length); setProg(0); };

  useEffect(() => {
    setProg(0);
    const step = 100 / (SLIDE_MS / 50);
    progRef.current  = setInterval(() => setProg(p => Math.min(p + step, 100)), 50);
    timerRef.current = setInterval(() => { setCur(p => (p + 1) % slides.length); setProg(0); }, SLIDE_MS);
    return () => { clearInterval(progRef.current!); clearInterval(timerRef.current!); };
  }, [cur, slides.length]);

  const sl = slides[cur];

  return (
    <div className="relative h-[480px] overflow-hidden">
      <AnimatePresence mode="sync">
        <motion.div
          key={cur}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          className="absolute inset-0"
        >
          <motion.img
            src={sl.image}
            alt={sl.title}
            className="w-full h-full object-cover"
            initial={{ scale: 1.0 }}
            animate={{ scale: 1.1 }}
            transition={{ duration: SLIDE_MS / 1000 + 0.9, ease: "linear" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/40 to-black/75" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={`txt-${cur}`}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            {sl.tag && (
              <span
                className="inline-block mb-5 px-5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-white"
                style={{ background: `${sl.accent ?? "#f43f5e"}cc` }}
              >
                {sl.tag}
              </span>
            )}
            <h1 className="text-4xl md:text-6xl font-sans font-bold text-white mb-4 leading-tight drop-shadow-lg">
              {sl.title}
            </h1>
            <p className="text-lg md:text-xl text-white/85 max-w-2xl mx-auto drop-shadow">
              {sl.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        onClick={() => goTo(cur - 1)}
        aria-label="Előző"
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/35 flex items-center justify-center text-white transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => goTo(cur + 1)}
        aria-label="Következő"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/35 flex items-center justify-center text-white transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute bottom-5 left-0 right-0 z-20 flex flex-col items-center gap-2.5">
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`${i + 1}. dia`}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === cur ? "w-8 bg-white" : "w-4 bg-white/35"}`}
            />
          ))}
        </div>
        <div className="w-20 h-0.5 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full" style={{ width: `${prog}%`, transition: "width 50ms linear" }} />
        </div>
      </div>
    </div>
  );
}
