import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, IceCream, MapPin, Clock, ArrowRight, Play, ChevronLeft, X, Smartphone } from "lucide-react";
import { AdZone } from "@/components/shared/AdZone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { recipes, stores } from "@/lib/data";
import { SEOHead } from "@/components/shared/SEOHead";
import { getRecipeImage } from "@/lib/flavorInfo";

const totalRecipeCount = recipes.length;

const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "fagyi.com – Magyarország Fagylalt Portálja",
  description: `${totalRecipeCount} házi fagylalt recept, fagyizók térképe, ízvilág kalauz és profi tippek. Fedezd fel Magyarország legnagyobb fagylalt oldalát.`,
  url: "https://fagyi.com",
  isPartOf: { "@type": "WebSite", name: "fagyi.com", url: "https://fagyi.com" },
};

const SLIDE_DURATION = 7000;

const HERO_SLIDES = [
  {
    type: "image" as const,
    image: "/images/hero-eper-waffle-tolcser.webp",
    title: "A nyár íze",
    subtitle: "Friss epres fagylalt ropogós waffle tölcsérben — 4 hozzávaló, végtelen öröm",
    cta: "Recept megtekintése",
    ctaLink: "/receptek?q=eper",
    accent: "#f43f5e",
    tag: null,
    kenBurns: "zoom-in",
  },
  {
    type: "video" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp",
    title: "Krémes tökéletesség",
    subtitle: "Bourbon vanília · tojássárgája · tejszín — ez a klasszikus crème anglaise fagylalt titka",
    cta: "Videós recept",
    ctaLink: "/receptek/klasszikus-vanilias-fagylalt",
    accent: "#f59e0b",
    tag: "Videós recept",
    kenBurns: "pan-right",
  },
  {
    type: "image" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp",
    title: "Szicíliai pisztácia",
    subtitle: "Eredeti bronte pisztáciából, sóval és olívaolajjal — az igazi olasz gelato",
    cta: "Gelato receptek",
    ctaLink: "/receptek?q=gelato",
    accent: "#16a34a",
    tag: "Gelato",
    kenBurns: "zoom-out",
  },
  {
    type: "video" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp",
    title: "Csokis szenvedély",
    subtitle: "Valrhona étcsokoládé · espresso · tengeri só — az igazi csokifüggőknek",
    cta: "Videós recept",
    ctaLink: "/receptek?q=csokolade",
    accent: "#92400e",
    tag: "Videós recept",
    kenBurns: "pan-left",
  },
  {
    type: "image" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.webp",
    title: "Bogyós nyárköszöntő",
    subtitle: "Friss málnából gép nélkül is elkészíthető — gyors, krémes, ellenállhatatlan",
    cta: "Gép nélküli receptek",
    ctaLink: "/tippek",
    accent: "#db2777",
    tag: null,
    kenBurns: "zoom-in",
  },
  {
    type: "video" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp",
    title: "Retró sundae csoda",
    subtitle: "Meleg fudge szósz · tejszínhab · pirított mogyoró — egy gombócon minden egybe ér",
    cta: "Sundae receptek",
    ctaLink: "/receptek?q=sundae",
    accent: "#b45309",
    tag: "Videós recept",
    kenBurns: "pan-right",
  },
  {
    type: "image" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.webp",
    title: "Arany tölcséres álom",
    subtitle: "Prémium ehető arany · szürke waffle · csillogó gombóc — mert te megérdemled",
    cta: "Prémium receptek",
    ctaLink: "/receptek",
    accent: "#d97706",
    tag: "Prémium",
    kenBurns: "zoom-out",
  },
  {
    type: "video" as const,
    image: "/images/fagylalt_receptek_jegkrem_fagyi/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp",
    title: "Kávés reggeli csoda",
    subtitle: "Ceremonial espresso · mascarpone · barnacukor — egy kanálban az egész Olaszország",
    cta: "Videós recept",
    ctaLink: "/receptek?q=kave",
    accent: "#1c1917",
    tag: "Videós recept",
    kenBurns: "pan-left",
  },
];

const VIDEO_GALLERY = [
  {
    title: "Vaníliás fagylalt készítése",
    sub: "Crème anglaise alap lépésről lépésre",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp",
    dur: "8:24",
    link: "/receptek/klasszikus-vanilias-fagylalt",
  },
  {
    title: "Hot Fudge Sundae titka",
    sub: "Meleg csokoládé szósz és tejszínhab",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp",
    dur: "5:12",
    link: "/receptek?q=sundae",
  },
  {
    title: "Espresso Gelato – Milano stílus",
    sub: "Autentikus olasz kávégelato recept",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp",
    dur: "11:05",
    link: "/receptek?q=kave",
  },
  {
    title: "Csokis szenvedély – Valrhona",
    sub: "Prémium étcsokoládéval, tengeri sóval",
    image: "/images/fagylalt_receptek_jegkrem_fagyi/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp",
    dur: "7:38",
    link: "/receptek?q=csokolade",
  },
];

function VideoParticles({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const W = canvas.width;
    const H = canvas.height;

    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; life: number; maxLife: number; alpha: number;
    }> = [];

    const colors = [accent, "#ffffff", "#fde68a", "#fecdd3", "#fbcfe8"];

    function spawn() {
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: Math.random() * W, y: H + 10,
          vx: (Math.random() - 0.5) * 1.2, vy: -(0.5 + Math.random() * 1.5),
          size: 2 + Math.random() * 4, life: 0,
          maxLife: 120 + Math.random() * 100, alpha: 0.6 + Math.random() * 0.4,
        });
      }
    }

    let frame = 0;
    let raf: number;

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      if (frame % 4 === 0) spawn();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life++;
        const progress = p.life / p.maxLife;
        const a = p.alpha * (progress < 0.1 ? progress * 10 : progress > 0.7 ? (1 - progress) / 0.3 : 1);
        ctx!.save();
        ctx!.globalAlpha = a * 0.7;
        ctx!.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.restore();
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }
      frame++;
      raf = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(raf);
  }, [accent]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />;
}

const kenBurnsVariants = {
  "zoom-in":   { initial: { scale: 1.0, x: 0, y: 0 }, animate: { scale: 1.12, x: 0, y: 0 } },
  "zoom-out":  { initial: { scale: 1.12, x: 0, y: 0 }, animate: { scale: 1.0, x: 0, y: 0 } },
  "pan-right": { initial: { scale: 1.08, x: "-3%", y: 0 }, animate: { scale: 1.08, x: "3%", y: 0 } },
  "pan-left":  { initial: { scale: 1.08, x: "3%", y: 0 }, animate: { scale: 1.08, x: "-3%", y: 0 } },
};

const STATS = [
  { num: String(totalRecipeCount), label: "Recept" },
  { num: "50+", label: "Fagyizó" },
  { num: "18", label: "Kategória" },
  { num: "10 000+", label: "Olvasó" },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [appModal, setAppModal] = useState<"android" | "ios" | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = (idx: number) => { setCurrentSlide(idx); setProgress(0); };
  const goNext = () => goTo((currentSlide + 1) % HERO_SLIDES.length);
  const goPrev = () => goTo((currentSlide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  useEffect(() => {
    if (isPaused) return;
    setProgress(0);
    const step = 100 / (SLIDE_DURATION / 50);
    progressRef.current = setInterval(() => setProgress((p) => Math.min(p + step, 100)), 50);
    timerRef.current = setInterval(() => { setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length); setProgress(0); }, SLIDE_DURATION);
    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentSlide, isPaused]);

  return (
    <>
      <SEOHead
        title={`fagyi.com – Magyarország #1 Fagylalt Portálja | ${totalRecipeCount} Recept`}
        description={`Fedezd fel Magyarország legnagyobb fagylalt oldalát. ${totalRecipeCount} házi fagylalt recept: gelato, sorbet, parfé, keto, diétás, cukorbeteg, gyerekeknek receptek lépésről-lépésre. Fagyizók térképe és profi tippek.`}
        keywords="fagylalt recept, házi fagylalt, fagyi recept, gelato recept, sorbet recept, fagyizók Magyarország, házi fagyi, vanílias fagylalt, csokoládé fagylalt"
        canonical="/"
        jsonLd={homeJsonLd}
      />
    <div className="dark-home min-h-screen">

      {/* ── HERO SLIDER ── */}
      <section
        className="relative h-[88vh] min-h-[620px] w-full overflow-hidden bg-black"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <AnimatePresence mode="wait">
          {(() => {
            const slide = HERO_SLIDES[currentSlide];
            const kb = kenBurnsVariants[slide.kenBurns as keyof typeof kenBurnsVariants];
            return (
              <motion.div key={currentSlide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.0 }} className="absolute inset-0">
                <motion.img src={slide.image} alt={slide.title} initial={kb.initial} animate={kb.animate} transition={{ duration: SLIDE_DURATION / 1000 + 1, ease: "linear" }} className="w-full h-full object-cover" style={{ opacity: 0.65 }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
                {slide.type === "video" && <VideoParticles accent={slide.accent} />}
                {slide.type === "video" && (
                  <motion.div className="absolute inset-0 pointer-events-none" animate={{ opacity: [0, 0.04, 0, 0.03, 0] }} transition={{ duration: 0.12, repeat: Infinity, repeatDelay: 3 + Math.random() * 5 }} style={{ background: "linear-gradient(transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)" }} />
                )}
              </motion.div>
            );
          })()}
        </AnimatePresence>

        <button onClick={goPrev} className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110" aria-label="Előző">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button onClick={goNext} className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110" aria-label="Következő">
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-20">
          <AnimatePresence mode="wait">
            <motion.div key={`text-${currentSlide}`} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.65 }} className="flex flex-col items-center">
              {HERO_SLIDES[currentSlide].tag && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }} className="flex items-center gap-2 mb-5 px-4 py-1.5 rounded-full text-sm font-bold text-white backdrop-blur-md border border-white/30" style={{ background: `${HERO_SLIDES[currentSlide].accent}cc` }}>
                  {HERO_SLIDES[currentSlide].type === "video" && (
                    <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </motion.span>
                  )}
                  {HERO_SLIDES[currentSlide].tag}
                </motion.div>
              )}

              <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white drop-shadow-lg mb-5 leading-tight">
                {HERO_SLIDES[currentSlide].title.split(" ").map((word, i, arr) =>
                  i === arr.length - 1
                    ? <span key={i} className="italic" style={{ color: HERO_SLIDES[currentSlide].accent }}> {word}</span>
                    : <span key={i}>{word} </span>
                )}
              </h1>
              <p className="text-base md:text-xl text-white/88 max-w-2xl font-light mb-9 drop-shadow-md leading-relaxed">{HERO_SLIDES[currentSlide].subtitle}</p>

              <div className="flex flex-wrap gap-3 justify-center">
                <Link href={HERO_SLIDES[currentSlide].ctaLink}>
                  <Button size="lg" className="rounded-full text-base md:text-lg px-8 py-6 text-white border-0 shadow-2xl transition-all hover:scale-105" style={{ background: HERO_SLIDES[currentSlide].accent, boxShadow: `0 0 40px -8px ${HERO_SLIDES[currentSlide].accent}` }} data-testid="btn-hero-recipes">
                    {HERO_SLIDES[currentSlide].cta}
                    {HERO_SLIDES[currentSlide].type === "video" ? <Play className="ml-2 w-4 h-4 fill-white" /> : <ChevronRight className="ml-2 w-5 h-5" />}
                  </Button>
                </Link>
                <Link href="/uzletek">
                  <Button size="lg" variant="outline" className="rounded-full text-base md:text-lg px-8 py-6 bg-white/10 backdrop-blur-md border-white/30 text-white hover:bg-white hover:text-black transition-all" data-testid="btn-hero-stores">
                    Fagyizót keresek
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-30">
          <div className="w-full h-[3px] bg-white/15">
            <motion.div className="h-full" style={{ width: `${progress}%`, background: HERO_SLIDES[currentSlide].accent }} transition={{ ease: "linear" }} />
          </div>
          <div className="flex justify-center gap-2 py-4">
            {HERO_SLIDES.map((slide, idx) => (
              <button key={idx} onClick={() => goTo(idx)} className="group flex items-center gap-1.5" data-testid={`btn-slide-${idx}`} aria-label={`Slide ${idx + 1}`}>
                {slide.type === "video"
                  ? <span className={`flex items-center justify-center w-6 h-6 rounded-full border transition-all ${idx === currentSlide ? "border-white bg-white/20 scale-110" : "border-white/40 bg-transparent group-hover:border-white/70"}`}>
                      <Play className={`w-2.5 h-2.5 fill-white ${idx === currentSlide ? "opacity-100" : "opacity-50"}`} />
                    </span>
                  : <span className={`block rounded-full transition-all ${idx === currentSlide ? "w-6 h-2.5 scale-100" : "w-2.5 h-2.5 bg-white/40 group-hover:bg-white/70"}`} style={idx === currentSlide ? { background: HERO_SLIDES[currentSlide].accent } : {}} />
                }
              </button>
            ))}
          </div>
        </div>

        <div className="absolute top-6 right-6 z-30 text-white/60 text-sm font-mono backdrop-blur-sm bg-black/20 px-3 py-1 rounded-full border border-white/10">
          {currentSlide + 1} / {HERO_SLIDES.length}
        </div>
      </section>

      {/* ── APP DOWNLOAD STRIP ── */}
      <section className="bg-gradient-to-r from-[#120A06] via-[#1f1009] to-[#120A06] border-b border-white/10 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <Smartphone className="w-8 h-8 text-accent flex-shrink-0 hidden sm:block" />
              <div>
                <p className="text-white font-bold text-base leading-tight">Töltsd le a fagyi.com appot!</p>
                <p className="text-white/50 text-xs">Receptek · Fagyizók · Tippek — mindig kéznél, ingyenes</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setAppModal("android")}
                className="flex items-center gap-2.5 bg-black/60 hover:bg-black/80 text-white border border-white/20 px-4 py-2.5 rounded-2xl transition-all hover:scale-105 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#3DDC84]" aria-hidden="true"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4483.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1367 1.0729L4.841 5.4207a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3435-4.1021-2.6892-7.5743-6.1185-9.4396"/></svg>
                <div className="text-left">
                  <p className="text-[10px] text-white/60 uppercase tracking-wider leading-none">Letöltés</p>
                  <p className="text-sm font-bold leading-tight">Android</p>
                </div>
              </button>
              <button
                onClick={() => setAppModal("ios")}
                className="flex items-center gap-2.5 bg-black/60 hover:bg-black/80 text-white border border-white/20 px-4 py-2.5 rounded-2xl transition-all hover:scale-105 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                <div className="text-left">
                  <p className="text-[10px] text-white/60 uppercase tracking-wider leading-none">Letöltés</p>
                  <p className="text-sm font-bold leading-tight">iPhone / iPad</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="border-y border-accent/20 bg-accent/5 py-7">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-accent/20">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex flex-col items-center py-3 px-4 text-center"
              >
                <span className="gold-gradient font-serif font-extrabold text-4xl leading-none">{s.num}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground mt-2 font-semibold">{s.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED RECIPES ── */}
      <section className="py-24 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-3">Válogatott receptek</p>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Legjobb Receptek</h2>
              <p className="text-muted-foreground text-lg max-w-xl">Készíts kézműves fagylaltot otthon! Válogatott receptjeinkkel garantált a siker.</p>
            </div>
            <Link href="/receptek" className="hidden md:flex items-center text-accent font-bold hover:underline" data-testid="link-all-recipes">
              Összes recept <ChevronRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
            {recipes.slice(0, 3).map((recipe, i) => (
              <motion.div key={recipe.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ delay: i * 0.1, duration: 0.6 }}>
                <Link href={`/receptek/${recipe.slug}`} className="block h-full" data-testid={`btn-recipe-${recipe.id}`}>
                  <Card className="overflow-hidden border border-border shadow-lg group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl bg-card h-full cursor-pointer">
                    <div className="h-64 overflow-hidden relative">
                      <img src={getRecipeImage(recipe)} alt={recipe.title} loading="lazy" width={400} height={256} className="w-full h-full object-cover card-img transform group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-accent border border-accent/30">
                        {recipe.difficulty}
                      </div>
                      {recipe.hasVideo && (
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                          <Play className="w-3 h-3 fill-white" /> Videós
                        </div>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">{recipe.category}</p>
                      <h3 className="text-xl font-bold font-serif mb-2 group-hover:text-accent transition-colors text-foreground">{recipe.title}</h3>
                      <div className="flex items-center text-muted-foreground text-sm mb-6">
                        <Clock className="w-4 h-4 mr-1" /> {recipe.time} elkészítés
                      </div>
                      <div className="w-full rounded-full border border-accent/30 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors py-2 text-sm font-medium text-center">
                        Mutasd a receptet
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Ad between rows */}
          <div className="my-6">
            <AdZone type="leaderboard" />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
            {recipes.slice(3, 6).map((recipe, i) => (
              <motion.div key={recipe.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ delay: i * 0.1, duration: 0.6 }}>
                <Link href={`/receptek/${recipe.slug}`} className="block h-full" data-testid={`btn-recipe-${recipe.id}`}>
                  <Card className="overflow-hidden border border-border shadow-lg group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl bg-card h-full cursor-pointer">
                    <div className="h-64 overflow-hidden relative">
                      <img src={getRecipeImage(recipe)} alt={recipe.title} loading="lazy" width={400} height={256} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-accent border border-accent/30">
                        {recipe.difficulty}
                      </div>
                      {recipe.hasVideo && (
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                          <Play className="w-3 h-3 fill-white" /> Videós
                        </div>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">{recipe.category}</p>
                      <h3 className="text-xl font-bold font-serif mb-2 group-hover:text-accent transition-colors text-foreground">{recipe.title}</h3>
                      <div className="flex items-center text-muted-foreground text-sm mb-6">
                        <Clock className="w-4 h-4 mr-1" /> {recipe.time} elkészítés
                      </div>
                      <div className="w-full rounded-full border border-accent/30 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors py-2 text-sm font-medium text-center">
                        Mutasd a receptet
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/receptek">
              <Button className="rounded-full px-10 bg-primary text-white font-bold shadow-lg hover:bg-primary/90">
                Összes recept megtekintése <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── AD + SPONSOR ── */}
      <section className="bg-muted/30 py-10">
        <div className="container mx-auto px-4 space-y-6">
          <AdZone type="leaderboard" />
          <div className="rounded-2xl border border-accent/20 bg-card p-6 flex flex-col md:flex-row items-center gap-6 shadow-sm">
            <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-accent/10 flex items-center justify-center text-4xl">🍦</div>
            <div className="flex-1 text-center md:text-left">
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-1">Kiemelt szponzorunk</p>
              <h3 className="text-xl font-serif font-bold text-foreground mb-1">Az Ön cégének neve itt jelenhet meg</h3>
              <p className="text-sm text-muted-foreground">
                Érjen el havonta <span className="font-bold text-accent">50 000+</span> fagylaltrajongót! Szponzori és hirdetési lehetőségekért írjon nekünk.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link href="/kontakt">
                <Button variant="outline" className="rounded-full border-accent text-accent hover:bg-accent hover:text-accent-foreground font-bold px-6">
                  Szponzorálok!
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── ÍZVILÁG + SIDEBAR AD ── */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row gap-16">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-3">Fedezd fel</p>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Ízvilág</h2>
            <p className="text-muted-foreground text-lg mb-10">Milyen kedved van ma? Válaszd ki a kedvencedet!</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: "Vanília",    emoji: "🍦", image: "/images/fagylalt_receptek_jegkrem_fagyi/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.webp",    q: "vanília",   accent: "from-amber-500/70 to-yellow-700/70" },
                { name: "Csokoládé", emoji: "🍫", image: "/images/fagylalt_receptek_jegkrem_fagyi/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.webp", q: "csokoládé", accent: "from-amber-900/80 to-stone-800/80" },
                { name: "Eper",      emoji: "🍓", image: "/images/fagylalt_receptek_jegkrem_fagyi/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.webp",      q: "eper",      accent: "from-rose-500/70 to-red-700/70" },
                { name: "Pisztácia", emoji: "🌿", image: "/images/fagylalt_receptek_jegkrem_fagyi/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.webp",    q: "pisztácia", accent: "from-green-600/70 to-emerald-800/70" },
                { name: "Citrom",    emoji: "🍋", image: "/images/fagylalt_receptek_jegkrem_fagyi/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.webp", q: "citrom", accent: "from-yellow-400/70 to-lime-600/70" },
                { name: "Málna",     emoji: "🫐", image: "/images/fagylalt_receptek_jegkrem_fagyi/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.webp",       q: "málna",     accent: "from-fuchsia-500/70 to-rose-700/70" },
                { name: "Karamell",  emoji: "🍬", image: "/images/fagylalt_receptek_jegkrem_fagyi/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.webp", q: "karamell",  accent: "from-orange-500/70 to-amber-700/70" },
                { name: "Kókusz",    emoji: "🥥", image: "/images/fagylalt_receptek_jegkrem_fagyi/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.webp",    q: "kókusz",    accent: "from-cyan-400/70 to-sky-600/70" },
              ].map((flavor, i) => (
                <motion.div key={flavor.name} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <Link href={`/receptek?q=${encodeURIComponent(flavor.q)}`} className="block aspect-square rounded-2xl overflow-hidden relative group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 border border-border/50" aria-label={`${flavor.name} receptek`}>
                    <img src={flavor.image} alt={flavor.name} loading="lazy" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                    <div className={`absolute inset-0 bg-gradient-to-t ${flavor.accent} opacity-50 group-hover:opacity-40 transition-opacity duration-500`} />
                    <div className="absolute top-2 left-2 text-xl drop-shadow-lg select-none group-hover:scale-125 transition-transform duration-300">{flavor.emoji}</div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                      <span className="text-white font-bold font-serif text-sm drop-shadow block">{flavor.name}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="mt-8">
              <Link href="/izek" className="inline-flex items-center gap-2 text-accent font-bold hover:underline text-sm">
                Összes íz felfedezése <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:w-[300px] flex-shrink-0 flex items-center justify-center">
            <div className="sticky top-24">
              <AdZone type="rectangle" />
            </div>
          </div>
        </div>
      </section>

      {/* ── VIDEÓS GALÉRIA ── */}
      <section className="py-24 bg-muted/20 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-3">Mozgóképes receptek</p>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Videós Galéria</h2>
              <p className="text-muted-foreground text-lg max-w-xl">Nézd meg lépésről lépésre, hogyan készülnek a legjobb fagylaltok.</p>
            </div>
            <Link href="/receptek?hasVideo=true" className="hidden md:flex items-center text-accent font-bold hover:underline">
              Összes videó <ChevronRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VIDEO_GALLERY.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
              >
                <Link href={v.link}>
                  <div className="group rounded-2xl overflow-hidden relative cursor-pointer border border-border/50 bg-card shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="aspect-video overflow-hidden relative">
                      <img src={v.image} alt={v.title} loading="lazy" className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" />
                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      {/* Play button - appears on hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-2xl">
                          <Play className="w-6 h-6 fill-card text-card ml-1" />
                        </div>
                      </div>
                      {/* Duration badge */}
                      <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs text-white font-mono font-medium">
                        {v.dur}
                      </div>
                      {/* Video label bottom-left */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full border border-white/40 bg-white/10">
                          <Play className="w-2.5 h-2.5 fill-accent text-accent" />
                        </span>
                        <span className="text-xs text-accent font-semibold uppercase tracking-wider">Videós recept</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-serif font-bold text-foreground text-base leading-snug mb-1 group-hover:text-accent transition-colors">{v.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{v.sub}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOPS PREVIEW ── */}
      <section className="py-24 bg-background relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-3">Felfedezésre vár</p>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Kiemelt Üzleteink</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Látogass el Magyarország legkiválóbb cukrászdáiba és fagyizóiba.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {stores.slice(0, 3).map((store, i) => (
              <motion.div key={store.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-card p-6 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-border cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold font-serif text-foreground">{store.name}</h3>
                    <p className="text-xs text-accent uppercase tracking-widest font-semibold mt-1">{store.city}</p>
                  </div>
                  <div className="bg-accent/15 text-accent font-bold px-2 py-1 rounded text-sm flex items-center gap-1 border border-accent/20">
                    ★ {store.rating}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground flex items-center mb-2">
                  <MapPin className="w-4 h-4 mr-1 text-primary flex-shrink-0" /> {store.address}
                </p>
                <p className="text-sm text-muted-foreground flex items-center mb-6">
                  <Clock className="w-4 h-4 mr-1 text-secondary flex-shrink-0" /> {store.hours}
                </p>
                <Link href="/uzletek">
                  <Button variant="ghost" className="w-full text-accent hover:bg-accent/10 hover:text-accent rounded-xl border border-accent/20">
                    Megnézem
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/uzletek">
              <Button size="lg" className="rounded-full px-12 bg-foreground text-background hover:bg-foreground/90 font-bold">
                Térkép megnyitása
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── AD ZONE 2 ── */}
      <section className="bg-muted/20 py-12">
        <div className="container mx-auto px-4">
          <AdZone type="leaderboard" />
        </div>
      </section>

      {/* ── APP INSTALL MODAL ── */}
      <AnimatePresence>
        {appModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0"
            onClick={() => setAppModal(null)}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`px-6 pt-6 pb-4 ${appModal === "android" ? "bg-[#3DDC84]" : "bg-black"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {appModal === "android" ? (
                      <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white" aria-hidden="true"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4483.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1367 1.0729L4.841 5.4207a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3435-4.1021-2.6892-7.5743-6.1185-9.4396"/></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                    )}
                    <div>
                      <p className="text-white font-bold text-lg leading-tight">
                        {appModal === "android" ? "Android telepítés" : "iPhone / iPad telepítés"}
                      </p>
                      <p className="text-white/80 text-xs">fagyi.com – ingyenes app</p>
                    </div>
                  </div>
                  <button onClick={() => setAppModal(null)} className="text-white/80 hover:text-white p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-sm text-muted-foreground font-medium">
                  {appModal === "android"
                    ? "A fagyi.com app ingyenesen telepíthető Android telefonra Chrome böngészőből:"
                    : "A fagyi.com app ingyenesen telepíthető iPhone-ra és iPadre Safari böngészőből:"}
                </p>

                {appModal === "android" ? (
                  <ol className="space-y-3">
                    {[
                      { step: "1", icon: "🌐", text: "Nyisd meg a fagyi.com oldalt Chrome böngészőben" },
                      { step: "2", icon: "⋮", text: "Koppints a jobb felső sarokban lévő hárompontos menüre (⋮)" },
                      { step: "3", icon: "📲", text: 'Válaszd az „Alkalmazás telepítése" vagy „Hozzáadás a kezdőképernyőhöz" lehetőséget' },
                      { step: "4", icon: "✅", text: "Koppints a Telepítés gombra — kész! Az ikon megjelenik a kezdőképernyőn." },
                    ].map(({ step, icon, text }) => (
                      <li key={step} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#3DDC84]/20 text-[#2a9e5c] flex items-center justify-center text-xs font-bold">{step}</span>
                        <span className="text-sm text-foreground leading-relaxed"><span className="mr-1">{icon}</span>{text}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <ol className="space-y-3">
                    {[
                      { step: "1", icon: "🌐", text: "Nyisd meg a fagyi.com oldalt Safari böngészőben (iPhone-on)" },
                      { step: "2", icon: "📤", text: "Koppints az alsó eszköztáron lévő megosztás ikonra (□ nyíllal)" },
                      { step: "3", icon: "➕", text: `Görgess le és válaszd a "Hozzáadás a kezdőképernyőhöz" lehetőséget` },
                      { step: "4", icon: "✅", text: `Koppints a "Hozzáadás" gombra — kész! Az ikon megjelenik a kezdőképernyőn.` },
                    ].map(({ step, icon, text }) => (
                      <li key={step} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">{step}</span>
                        <span className="text-sm text-foreground leading-relaxed"><span className="mr-1">{icon}</span>{text}</span>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground text-center">
                    🍦 Az app offline is megnyílik · Ingyenes · Nincs app store szükséges
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── NEWSLETTER ── */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)" }} />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <IceCream className="w-16 h-16 mx-auto mb-6 text-white" />
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Maradj Gombóc Közelben!</h2>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Iratkozz fel hírlevelünkre, hogy elsőként értesülj az új receptekről, a szezonális ízekről és a legjobb hazai fagyizókról.
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="E-mail címed..."
              className="px-6 py-4 rounded-full text-foreground flex-1 focus:outline-none focus:ring-4 focus:ring-white/30 border-0 shadow-inner bg-white"
              required
              data-testid="input-newsletter"
            />
            <Button size="lg" className="rounded-full px-8 py-6 bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg border-0 shadow-lg" data-testid="btn-newsletter">
              Feliratkozom
            </Button>
          </form>
          <p className="text-sm text-white/50 mt-4">Nincs spam. Bármikor leiratkozhatsz.</p>
        </div>
      </section>
    </div>
    </>
  );
}
