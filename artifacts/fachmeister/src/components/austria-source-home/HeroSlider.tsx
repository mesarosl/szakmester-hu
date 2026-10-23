import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;

const directions = [
  {
    id: "master",
    label: "Fachbetriebssuche",
    compactLabel: ["Fachbetriebe", "finden"],
    eyebrow: "01 / Fachbetriebssuche",
    heading: "Gute Arbeit beginnt mit dem richtigen Fachbetrieb.",
    description: "Entdecken Sie österreichische Gewerke und finden Sie Fachbetriebe in Ihrer Region.",
    cta: "Fachbetriebe entdecken",
    href: countryPath("at", "/fachbetriebssuche"),
    image: image("country-hero-carpenter.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Tischler bei der Arbeit in seiner Werkstatt",
  },
  {
    id: "jobs",
    label: "Aufträge & Jobs",
    compactLabel: ["Aufträge", "& Jobs"],
    eyebrow: "02 / Aufträge und Arbeit",
    heading: "Ein Auftrag rund ums Haus?",
    description: "Entdecken Sie veröffentlichte Kunden-Aufträge aus Österreich.",
    cta: "Kunden-Aufträge ansehen",
    href: countryPath("at", "/auftraege"),
    image: image("country-hero-garden.jpg"),
    fallback: image("hero-2-1408.webp"),
    alt: "Eine Frau zeigt ihren Garten",
  },
  {
    id: "worker",
    label: "Arbeitssuchende",
    compactLabel: ["Arbeit", "suchen"],
    eyebrow: "03 / Für Arbeitssuchende",
    heading: "Neue Möglichkeiten entdecken.",
    description: "Sehen Sie freigegebene öffentliche Profile. Arbeitgeber-Angebote gehören zu einem getrennten Bereich.",
    cta: "Arbeitssuchende ansehen",
    href: countryPath("at", "/arbeitssuchende"),
    image: image("country-hero-jobseeker.jpg"),
    fallback: image("hero-1-1408.webp"),
    alt: "Fachkraft bei Elektroarbeiten",
  },
  {
    id: "ads",
    label: "Meisteranzeigen",
    compactLabel: ["Meister", "anzeigen"],
    eyebrow: "04 / Für Fachbetriebe",
    heading: "Hinter jedem Gewerk stehen Menschen.",
    description: "Entdecken Sie den Bereich für Fachbetriebsanzeigen und handwerkliche Leistungen.",
    cta: "Meisteranzeigen ansehen",
    href: countryPath("at", "/meisteranzeigen"),
    image: image("country-hero-masters.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Fachleute besprechen gemeinsam einen Arbeitsplan",
  },
  {
    id: "shop",
    label: "Marktplatz & Miete",
    compactLabel: ["Marktplatz", "& Miete"],
    eyebrow: "05 / Fachbedarf",
    heading: "Werkzeug und Mietbedarf an einem Ort.",
    description: "Informieren Sie sich über den Online-Marktplatz und den Bereich für Mietbedarf.",
    cta: "Marktplatz öffnen",
    href: countryPath("at", "/webshop"),
    image: image("country-hero-shop.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Werkzeug und Werkstatt eines Tischlers",
  },
] as const;

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const rotationPaused = hovered || focused || reducedMotion;
  useEffect(() => {
    if (rotationPaused) return;
    const timeout = window.setTimeout(() => setActive((index) => (index + 1) % directions.length), 8000);
    return () => window.clearTimeout(timeout);
  }, [active, rotationPaused]);

  const current = directions[active];
  return (
    <section
      className={`direction-hero${rotationPaused ? " is-paused" : ""}`}
      aria-label="Entdecken Sie die fünf Bereiche von Fachmeister"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="direction-hero__left">
        <div className="direction-hero__intro">
          <div>
            <p className="direction-hero__kicker">Fachmeister / Österreich entdecken</p>
            <h1>Wohin <em>geht's?</em></h1>
          </div>
          <span className="direction-hero__count">01 — 05</span>
        </div>
        <nav className="direction-hero__columns" aria-label="Bereich auswählen">
          {directions.map((direction, index) => (
            <Link
              key={direction.id}
              href={direction.href}
              className={`direction-hero__column${index === active ? " is-active" : ""}`}
              aria-label={`${direction.label} öffnen`}
              aria-current={index === active ? "true" : undefined}
              data-testid={`link-at-hero-direction-${index + 1}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span
                className="direction-hero__column-art"
                style={{
                  backgroundImage: `url("${direction.image}")`,
                  "--tile-zoom-idle": "1.08",
                  "--tile-zoom-start": "1",
                  "--tile-zoom-end": "1.1",
                } as CSSProperties}
                aria-hidden="true"
              />
              <span className="direction-hero__column-number" aria-hidden="true">0{index + 1}</span>
              <span className="direction-hero__column-label" aria-hidden={index === active}>
                {direction.compactLabel.map((line) => <span key={line}>{line}</span>)}
              </span>
              <span className="direction-hero__column-expanded" aria-hidden={index !== active}>
                <strong>{direction.label}</strong>
                <small>Bereich öffnen ↗</small>
              </span>
            </Link>
          ))}
        </nav>
        <div className="direction-hero__rail" aria-hidden="true">
          <span key={`${active}-${rotationPaused ? "pause" : "run"}`} />
        </div>
      </div>

      <div className="direction-hero__right">
        {directions.map((direction, index) => (
          <img
            key={direction.id}
            className={`direction-hero__image${index === active ? " is-active" : ""}`}
            src={direction.image}
            alt={index === active ? direction.alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            style={{ "--media-zoom": "1", "--media-zoom-start": "1.045" } as CSSProperties}
            onError={(event) => {
              if (event.currentTarget.src !== new URL(direction.fallback, window.location.href).href) {
                event.currentTarget.src = direction.fallback;
              }
            }}
          />
        ))}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true">
          <span>Fünf Bereiche. Ein Ort.</span>
          <span>0{active + 1} / 05</span>
        </div>
        <div className="direction-hero__story" key={active} data-testid="at-hero-active-content">
          <p className="direction-hero__eyebrow">{current.eyebrow}</p>
          <h2>{current.heading}</h2>
          <p>{current.description}</p>
          <Link href={current.href} className="direction-hero__cta" data-testid="link-at-hero-active-cta">
            {current.cta}
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div className="direction-hero__footer" aria-hidden="true" />
      </div>
    </section>
  );
}
