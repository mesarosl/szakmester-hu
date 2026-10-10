import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

const base = import.meta.env.BASE_URL;
const scenes = [
  {
    id: "house",
    label: "Ház és lakás",
    caption: "Bádogosmunka, burkolás, festés, redőnyszerelés és ablaktisztítás.",
    image: `${base}images/category-scenes/house-1400.webp`,
    imageSmall: `${base}images/category-scenes/house-768.webp`,
    alt: "Bádogos ereszt szerel, burkoló csempét rak, a háttérben festenek, redőnyt szerelnek és ablakot mosnak",
  },
  {
    id: "auto",
    label: "Autó",
    caption: "Gumi, kipufogó és javítás — tapasztalt kezek az autója körül.",
    image: `${base}images/category-scenes/auto-1400.webp`,
    imageSmall: `${base}images/category-scenes/auto-768.webp`,
    alt: "Gumicsere a műhely előterében és kipufogószerelés az emelőn álló autón",
  },
  {
    id: "other",
    label: "Egyéb",
    caption: "Korrepetálás, gyermekfelügyelet, kutyaszitter és további segítség.",
    image: `${base}images/category-scenes/other-1400.webp`,
    imageSmall: `${base}images/category-scenes/other-768.webp`,
    alt: "Közös tanulás egy gyermekkel, gyermekfelügyelet és kutyagondozás",
  },
] as const;

export function CategoryScenesSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const stylesheet = `${base}css/category-scenes-slider.css`;
    if (!document.querySelector('link[data-category-scenes-style]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = stylesheet;
      link.dataset.categoryScenesStyle = "react";
      document.head.appendChild(link);
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || hovered || focused) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % scenes.length), 6500);
    return () => window.clearTimeout(timer);
  }, [active, paused, reducedMotion, hovered, focused]);

  const select = (index: number) => setActive((index + scenes.length) % scenes.length);
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") { event.preventDefault(); select(active + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); select(active - 1); }
    if (event.key === "Home") { event.preventDefault(); select(0); }
    if (event.key === "End") { event.preventDefault(); select(scenes.length - 1); }
  };

  return (
    <section
      className={`category-scenes${paused || reducedMotion ? " is-paused" : ""}`}
      aria-label="Válasszon munkaterületet"
      data-category-scenes-react=""
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="category-scenes__feature" aria-live="polite" aria-atomic="true">
        {scenes.map((scene, index) => (
          <img
            key={scene.id}
            className={`category-scenes__feature-image${index === active ? " is-active" : ""}`}
            src={scene.image}
            srcSet={`${scene.imageSmall} 768w, ${scene.image} 1400w`}
            sizes="(max-width: 600px) 100vw, 760px"
            alt={index === active ? scene.alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
        <div className="category-scenes__shade" aria-hidden="true" />
        <div className="category-scenes__feature-copy">
          <span className="category-scenes__eyebrow">Találja meg a megfelelő szakembert</span>
          <h2>{scenes[active].label}</h2>
          <p>{scenes[active].caption}</p>
        </div>
        <span className="category-scenes__counter" aria-hidden="true">0{active + 1} / 03</span>
      </div>
      <div className="category-scenes__bottom">
        <div className="category-scenes__selectors" role="group" aria-label="Munkaterület kiválasztása">
          {scenes.map((scene, index) => (
            <button
              key={scene.id}
              type="button"
              className={`category-scenes__selector${index === active ? " is-active" : ""}`}
              aria-pressed={index === active}
              aria-label={`${scene.label}: ${scene.caption}`}
              onClick={() => select(index)}
            >
              <img src={scene.image} srcSet={`${scene.imageSmall} 768w, ${scene.image} 1400w`} sizes="(max-width: 600px) 34vw, 240px" alt="" aria-hidden="true" loading="lazy" />
              <span className="category-scenes__selector-shade" aria-hidden="true" />
              <span className="category-scenes__selector-number" aria-hidden="true">0{index + 1}</span>
              <strong>{scene.label}</strong>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="category-scenes__pause"
          aria-label={paused ? "Diavetítés folytatása" : "Diavetítés szüneteltetése"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          <span>{paused ? "Folytatás" : "Szünet"}</span>
        </button>
      </div>
    </section>
  );
}
