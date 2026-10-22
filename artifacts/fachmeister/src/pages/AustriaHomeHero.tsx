import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";

type AustriaDirection = {
  id: string;
  label: string;
  shortLines: string[];
  eyebrow: string;
  heading: string;
  description: string;
  action: string;
  href: string;
  image: string;
  alt: string;
};

const localImage = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;

const directions: AustriaDirection[] = [
  {
    id: "masters",
    label: "Fachbetriebe",
    shortLines: ["Fach-", "betriebe"],
    eyebrow: "01 / Fachbetriebssuche",
    heading: "Gute Arbeit beginnt mit dem richtigen Fachbetrieb.",
    description: "Entdecken Sie Gewerke und freigegebene Fachbetriebe in Ihrer Nähe.",
    action: "Fachbetriebe suchen",
    href: countryPath("at", "/fachbetriebssuche"),
    image: "hero-fachbetrieb-tischler.webp",
    alt: "Tischler bei der Arbeit in einer Werkstatt",
  },
  {
    id: "jobs",
    label: "Aufträge & Jobs",
    shortLines: ["Aufträge", "& Jobs"],
    eyebrow: "02 / Aufträge und Arbeit",
    heading: "Der nächste Auftrag beginnt mit den richtigen Details.",
    description: "Durchsuchen Sie veröffentlichte Aufträge und Jobangebote in Österreich.",
    action: "Zur Jobbörse",
    href: countryPath("at", "/auftraege"),
    image: "hero-auftrag-gartenarbeit.webp",
    alt: "Eine ältere Frau zeigt ihren Garten",
  },
  {
    id: "workers",
    label: "Arbeitssuchende",
    shortLines: ["Arbeit", "suchende"],
    eyebrow: "03 / Arbeitssuchende",
    heading: "Neue Möglichkeiten beginnen mit einem guten Überblick.",
    description: "Finden Sie Informationen und veröffentlichte Profile für die Arbeitssuche.",
    action: "Arbeitssuche öffnen",
    href: countryPath("at", "/arbeitssuchende"),
    image: "hero-arbeitssuche-handwerk.webp",
    alt: "Fachkraft bei Elektroarbeiten",
  },
  {
    id: "ads",
    label: "Meisteranzeigen",
    shortLines: ["Meister-", "anzeigen"],
    eyebrow: "04 / Für Fachbetriebe",
    heading: "Machen Sie Ihr Gewerk sichtbar.",
    description: "Der bestehende Bereich für Fachbetriebsanzeigen und deren Verwaltung.",
    action: "Meisteranzeigen ansehen",
    href: "/at/meisteranzeigen",
    image: "hero-meisteranzeigen-planung.webp",
    alt: "Fachleute betrachten gemeinsam einen Bauplan",
  },
  {
    id: "market",
    label: "Markt & Vermietung",
    shortLines: ["Markt", "& Vermietung"],
    eyebrow: "05 / Fachbedarf",
    heading: "Werkzeug und Fachbedarf für den nächsten Einsatz.",
    description: "Öffnen Sie den vorhandenen Marktplatz für Produkte und Vermietung.",
    action: "Marktplatz öffnen",
    href: "/at/webshop",
    image: "hero-markt-werkstatt.webp",
    alt: "Tischler und Werkzeuge in einer Werkstatt",
  },
];

export function AustriaHomeHero({ heading }: { heading: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || focused || reducedMotion) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % directions.length), 8000);
    return () => window.clearTimeout(timer);
  }, [active, paused, focused, reducedMotion]);

  const selected = directions[active];
  return (
    <section
      className={`direction-hero at-home-direction-hero${paused || focused ? " is-paused" : ""}`}
      aria-label="Fachmeister Österreich entdecken"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="direction-hero__left">
        <div className="direction-hero__intro">
          <div>
            <p className="direction-hero__kicker">Fachmeister Österreich / Entdecken</p>
            <h1>{heading}</h1>
          </div>
          <span className="direction-hero__count">0{active + 1} — 05</span>
        </div>
        <nav className="direction-hero__columns" aria-label="Bereich auswählen">
          {directions.map((direction, index) => (
            <Link
              key={direction.id}
              href={direction.href}
              className={`direction-hero__column${index === active ? " is-active" : ""}`}
              aria-label={`${direction.label}: ${direction.action}`}
              aria-current={index === active ? "true" : undefined}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span
                className="direction-hero__column-art"
                style={{ backgroundImage: `url("${localImage(direction.image)}")` } as CSSProperties}
                aria-hidden="true"
              />
              <span className="direction-hero__column-number" aria-hidden="true">0{index + 1}</span>
              <span className="direction-hero__column-label" aria-hidden={index === active}>
                {direction.shortLines.map(line => <span key={line}>{line}</span>)}
              </span>
              <span className="direction-hero__column-expanded" aria-hidden={index !== active}>
                <strong>{direction.label}</strong><small>{direction.action} ↗</small>
              </span>
            </Link>
          ))}
        </nav>
        <div className="direction-hero__rail" aria-hidden="true"><span key={`${active}-${paused ? "pause" : "run"}`} /></div>
      </div>
      <div className="direction-hero__right">
        {directions.map((direction, index) => (
          <img
            key={direction.id}
            className={`direction-hero__image${index === active ? " is-active" : ""}`}
            src={localImage(direction.image)}
            alt={index === active ? direction.alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
          />
        ))}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true">
          <span>Fünf Bereiche. Ein Österreich.</span><span>0{active + 1} / 05</span>
        </div>
        <div className="direction-hero__story" key={selected.id}>
          <p className="direction-hero__eyebrow">{selected.eyebrow}</p>
          <h2>{selected.heading}</h2>
          <p>{selected.description}</p>
          <Link href={selected.href} className="direction-hero__cta">
            {selected.action}<ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div className="direction-hero__footer" aria-hidden="true" />
      </div>
    </section>
  );
}
