import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import "./HeroSlider.css";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;

const directions = [
  {
    label: "Szakmesterek",
    compactLabel: ["Szak-", "mesterek"],
    eyebrow: "01 / Szakemberkereső",
    heading: "A jó munka jó emberrel kezdődik.",
    description: "Böngésszen a szakmák között, és ismerje meg, milyen mestert keres a következő feladathoz.",
    cta: "Szakmesterek megtekintése",
    href: MASTER_BASE_PATH,
    image: image("hero-carpenter.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Asztalos dolgozik egy faanyagon a műhelyében",
  },
  {
    label: "Munkabörze",
    compactLabel: ["Munka-", "börze"],
    eyebrow: "02 / Feladatok és megbízások",
    heading: "Van egy munka a kert körül?",
    description: "A Munkabörze a feladatok helye. A nyilvános hirdetésfeladás jelenleg szünetel; nézze meg, hogyan működik az oldal.",
    cta: "Irány a Munkabörze",
    href: JOB_BASE_PATH,
    image: image("hero-garden.jpg"),
    fallback: image("hero-2-1408.webp"),
    alt: "Idős hölgy megmutatja a kertjét",
  },
  {
    label: "Munkát keresek",
    compactLabel: ["Munkát", "keresek"],
    eyebrow: "03 / Munkavállalóknak",
    heading: "Új lehetőségek felé.",
    description: "Tájékozódjon a munkakeresőknek szóló lehetőségről. A nyilvános regisztráció jelenleg szünetel.",
    cta: "Munkakereső oldal",
    href: "/munkat-keresok",
    image: image("hero-jobseeker.jpg"),
    fallback: image("hero-1.png"),
    alt: "Szakember villamos munkán dolgozik",
  },
  {
    label: "Mesterhirdetések",
    compactLabel: ["Mester-", "hirdetések"],
    eyebrow: "04 / Mestereknek",
    heading: "A szakma mögött emberek állnak.",
    description: "Ismerje meg a mesterek hirdetési felületét. Új nyilvános hirdetések feladása átmenetileg szünetel.",
    cta: "Mesterhirdetések oldala",
    href: "/mesterek-hirdetesei",
    image: image("hero-masters.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Szakemberek közösen néznek át egy tervrajzot a műhelyben",
  },
  {
    label: "Webshop",
    compactLabel: ["Webshop"],
    eyebrow: "05 / Webshop",
    heading: "Eszközök helye. Hamarosan.",
    description: "Nézzen be a webshop felületére. Jelenleg még nincsenek megvásárolható termékek.",
    cta: "Webshop megtekintése",
    href: "/webshop",
    image: image("hero-shop.jpg"),
    fallback: image("hero-3.png"),
    alt: "Asztalos munkája és szerszámai egy műhelyben",
  },
] as const;

export function HeroSlider({ paused = false }: { paused?: boolean }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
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
      aria-label="Fedezze fel a Szakmester.hu öt területét"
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
            <p className="direction-hero__kicker">Szakmester.hu / Fedezze fel</p>
            <h1>Merre <em>induljon?</em></h1>
          </div>
          <span className="direction-hero__count">01 — 05</span>
        </div>
        <nav className="direction-hero__columns" aria-label="Válasszon területet">
          {directions.map((direction, index) => (
            <Link
              key={direction.label}
              href={direction.href}
              className={`direction-hero__column${index === active ? " is-active" : ""}`}
              aria-label={`${direction.label} oldal megnyitása`}
              aria-current={index === active ? "true" : undefined}
              data-testid={`link-hero-direction-${index + 1}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span
                className="direction-hero__column-art"
                style={{ backgroundImage: `url("${direction.image}")` }}
                aria-hidden="true"
              />
              <span className="direction-hero__column-number" aria-hidden="true">0{index + 1}</span>
              <span className="direction-hero__column-label" aria-hidden={index === active}>
                {direction.compactLabel.map((line) => <span key={line}>{line}</span>)}
              </span>
              <span className="direction-hero__column-expanded" aria-hidden={index !== active}>
                <strong>{direction.label}</strong>
                <small>Oldal megnyitása ↗</small>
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
            key={direction.label}
            className={`direction-hero__image${index === active ? " is-active" : ""}`}
            src={direction.image}
            alt={index === active ? direction.alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            onError={(event) => {
              if (event.currentTarget.src !== new URL(direction.fallback, window.location.href).href) {
                event.currentTarget.src = direction.fallback;
              }
            }}
          />
        ))}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true">
          <span>Öt irány. Egy hely.</span>
          <span>0{active + 1} / 05</span>
        </div>
        <div className="direction-hero__story" key={active} data-testid="hero-active-content">
          <p className="direction-hero__eyebrow">{current.eyebrow}{paused ? " / Tájékoztató" : ""}</p>
          <h2>{current.heading}</h2>
          <p>{current.description}</p>
          <Link href={current.href} className="direction-hero__cta" data-testid="link-hero-active-cta">
            {current.cta}
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div className="direction-hero__footer" aria-hidden="true" />
      </div>
    </section>
  );
}