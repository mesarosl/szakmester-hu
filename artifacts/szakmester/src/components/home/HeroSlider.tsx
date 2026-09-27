import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useCategoryGroups } from "@/lib/categories-live";

export function HeroSlider({ paused = false }: { paused?: boolean }) {
  const { sliders } = useSiteConfig();
  const { groups } = useCategoryGroups();
  const categoryCount = groups.reduce((count, group) => count + group.items.length, 0);
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [zoom, setZoom] = useState(true);

  const goTo = useCallback((index: number) => {
    if (animating) return;
    setAnimating(true);
    setZoom(false);
    setTimeout(() => {
      setCurrent(index);
      setZoom(true);
      setAnimating(false);
    }, 500);
  }, [animating]);

  const count = sliders.length || 1;
  const next = useCallback(() => goTo((current + 1) % count), [current, goTo, count]);
  const prev = useCallback(() => goTo((current - 1 + count) % count), [current, goTo, count]);

  useEffect(() => {
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next]);

  const slide = paused ? {
    ...sliders[current],
    badge: "Szakmakategóriák és tájékoztatás",
    title: "Szakmester.hu",
    subtitle: "A szakmakategóriákat és tájékoztató oldalainkat továbbra is böngészheti. A nyilvános hirdetések átmenetileg szünetelnek.",
    cta: "Kategóriák megtekintése",
    ctaLink: "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",
    ctaSecondary: "Rólunk",
    ctaSecondaryLink: "/rolunk",
  } : (sliders[current] ?? sliders[0]);
  const imageSrc = slide.image.startsWith("http") || slide.image.startsWith("/")
    ? slide.image
    : `${import.meta.env.BASE_URL}images/${slide.image}`;
  const knownHeroMatch = /^(?:hero-([123])\.png|\/images\/hero-([123])\.png)$/i.exec(slide.image);
  const knownHeroNumber = knownHeroMatch?.[1] ?? knownHeroMatch?.[2];
  const heroSrcSet = knownHeroNumber
    ? `${imageSrc.replace(/hero-[123]\.png$/i, `hero-${knownHeroNumber}-960.webp`)} 960w, ${imageSrc.replace(/hero-[123]\.png$/i, `hero-${knownHeroNumber}-1408.webp`)} 1408w`
    : undefined;

  return (
    <div className="relative w-full h-[580px] md:h-[680px] overflow-hidden bg-[#0f1f4a]">
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: zoom ? 1 : 0 }}
      >
        <picture className="absolute inset-0 block">
          {heroSrcSet && <source type="image/webp" srcSet={heroSrcSet} sizes="100vw" />}
          <img
            src={imageSrc}
            alt={slide.title}
            width={1408}
            height={768}
            loading="eager"
            fetchPriority={current === 0 ? "high" : "auto"}
            className="w-full h-full object-cover"
            style={{
              transform: zoom ? "scale(1.08)" : "scale(1.0)",
              transition: "transform 6s ease-out, opacity 0.5s ease",
            }}
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f1f4a]/85 via-[#0f1f4a]/50 to-transparent" />
      </div>

      <div className="absolute inset-0 flex items-center z-10">
        <div className="container mx-auto px-6 md:px-12">
          <div
            className="max-w-2xl"
            style={{
              transform: zoom ? "translateY(0)" : "translateY(20px)",
              opacity: zoom ? 1 : 0,
              transition: "transform 0.6s ease, opacity 0.5s ease",
            }}
          >
            <span className="inline-block bg-[#f97316] text-white text-xs font-bold uppercase tracking-widest px-3 py-1 rounded mb-4">
              {/^\d+\+?\s+szakma kategória$/i.test(slide.badge)
                ? (categoryCount ? `${categoryCount} szakmakategória` : "Szakmakategóriák")
                : slide.badge}
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 drop-shadow-lg">
              {slide.title}
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-8 leading-relaxed max-w-xl">
              {slide.subtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href={slide.ctaLink}>
                <Button size="lg" className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-8 h-14 text-lg shadow-lg shadow-orange-500/30">
                  {slide.cta}
                </Button>
              </Link>
              <Link href={slide.ctaSecondaryLink}>
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-[#0f1f4a] font-bold px-8 h-14 text-lg bg-transparent">
                  {slide.ctaSecondary}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={prev}
        aria-label="Előző dia"
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-all hover:bg-white/40"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={next}
        aria-label="Következő dia"
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-all hover:bg-white/40"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div role="group" aria-label="Dia kiválasztása" className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
        {sliders.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            type="button"
            aria-label={`Dia ${i + 1}`}
            aria-pressed={i === current}
            className="flex h-11 w-11 items-center justify-center rounded-full"
          >
            <span aria-hidden="true" className={`transition-all rounded-full ${i === current ? "w-8 h-3 bg-[#f97316]" : "w-3 h-3 bg-white/50 hover:bg-white/80"}`} />
          </button>
        ))}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
        <div
          className="hero-progress h-full bg-[#f97316] transition-none"
          style={{
            width: "100%",
            animation: "progress 6s linear infinite",
          }}
        />
      </div>

      <style>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-progress { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
