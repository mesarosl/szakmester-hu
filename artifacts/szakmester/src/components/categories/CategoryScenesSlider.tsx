import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import artworkManifest from "./CategorySceneAssets.json";

const base = import.meta.env.BASE_URL;
const artwork = artworkManifest.hu;
const tradeCaptions = [
  "Szegélyezés és ereszmunka családi házakon.",
  "Precíz csempézés fürdőszobákban és otthonokban.",
  "Tiszta, gondos festés minden helyiségben.",
  "Gumicsere és kerékszerviz a műhelyben.",
  "Átvizsgálás és javítás a motorháztető alatt.",
  "Személyre szabott segítség a tanuláshoz.",
  "Figyelmes gyermekfelügyelet a család otthonában.",
  "Megbízható kutyasétáltatás a környéken.",
];
const scenes = artwork.scenes.map((scene, index) => ({
  ...scene,
  id: `trade-${index + 1}`,
  image: `${base}images/category-scenes/${scene.image}?v=category-scenes-eight-9`,
  imageSmall: `${base}images/category-scenes/${scene.small}?v=category-scenes-eight-9`,
  caption: tradeCaptions[index],
}));

export function CategoryScenesSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const updateViewport = () => document.documentElement.style.setProperty(
      "--category-scenes-page-width", `${document.documentElement.clientWidth}px`
    );
    updateViewport();
    window.addEventListener("resize", updateViewport);
    const stylesheet = `${base}css/category-scenes-slider.css?v=category-scenes-eight-11`;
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
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", updateViewport);
    };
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
      aria-label="Válasszon szakmát"
      data-category-scenes-eight=""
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
            srcSet={`${scene.imageSmall} 640w, ${scene.image} 1024w`}
            sizes="(max-width: 767px) 100vw, 52vw"
            alt={index === active ? scene.alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
            width="1024"
            height="576"
          />
        ))}
        <div className="category-scenes__shade" aria-hidden="true" />
        <img className="category-scenes__feature-logo" src={`${base}images/category-scenes/${artwork.logo}?v=category-scenes-eight-9`} alt="" aria-hidden="true" />
        <div className="category-scenes__feature-copy">
          <span className="category-scenes__eyebrow">Szakemberek, akikre számíthat</span>
          <h2>{scenes[active].label}</h2>
          <p>{scenes[active].caption}</p>
        </div>
        <span className="category-scenes__counter" aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / 08
        </span>
        <button
          type="button"
          className="category-scenes__pause"
          aria-label={paused ? "Diavetítés folytatása" : "Diavetítés szüneteltetése"}
          aria-pressed={paused}
          data-testid="category-scenes-pause"
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          <span>{paused ? "Folytatás" : "Szünet"}</span>
        </button>
      </div>
      <div className="category-scenes__bottom">
        <div className="category-scenes__selectors" role="group" aria-label="Szakma kiválasztása">
          {scenes.map((scene, index) => (
            <button
              key={scene.id}
              type="button"
              className={`category-scenes__selector${index === active ? " is-active" : ""}`}
              aria-pressed={index === active}
              aria-label={`${scene.label}: ${scene.alt}`}
              data-testid={`category-trade-${scene.id}`}
              onClick={() => select(index)}
            >
              <img src={scene.imageSmall} alt="" aria-hidden="true" loading="lazy" width="640" height="360" />
              <span className="category-scenes__selector-shade" aria-hidden="true" />
              <img className="category-scenes__selector-logo" src={`${base}images/category-scenes/${artwork.logo}?v=category-scenes-eight-9`} alt="" aria-hidden="true" />
              <span className="category-scenes__selector-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <strong>{scene.label}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
