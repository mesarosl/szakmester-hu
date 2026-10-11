import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { MASTER_BASE_PATH } from "@/mirror/primary/lib/master-paths";
import { JOB_BASE_PATH } from "@/mirror/primary/lib/job-paths";
import "./HeroSlider.css";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;

const directions = [
  {
    id: "master",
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
    id: "jobs",
    label: "Munkabörze",
    compactLabel: ["Bursa de", "lucrări"],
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
    id: "worker",
    label: "Munkát keresek",
    compactLabel: ["Caut", "de lucru"],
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
    id: "ads",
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
    id: "shop",
    label: "Online piac és bérlés",
    compactLabel: ["Online piac", "és bérlés"],
    eyebrow: "05 / Online piac és bérlés",
    heading: "Eszközök helye. Hamarosan.",
    description: "Ismerje meg az online piac és a bérlés tervezett felületét. Jelenleg nincsenek megvásárolható termékek.",
    cta: "Online piac és bérlés",
    href: "/webshop",
    image: image("hero-shop.jpg"),
    fallback: image("hero-3.png"),
    alt: "Asztalos munkája és szerszámai egy műhelyben",
  },
] as const;

type HeroEntry = {
  id: string;
  label: string;
  compactLabel: string[];
  eyebrow: string;
  heading: string;
  description: string;
  cta: string;
  tileImage: string;
  tileZoom: number;
  mediaType: "image" | "video";
  mediaUrl: string;
  mediaZoom: number;
};

const validZoom = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value >= 50 && value <= 200 ? value : 100;

const localMedia = (path: unknown, kind: "image" | "video", fallback: string) =>
  typeof path === "string" &&
  /^images\/[a-zA-Z0-9/_-]+\.(?:jpe?g|png|webp|gif|mp4|webm)$/i.test(path) &&
  !path.includes("..") &&
  (kind === "video" ? /\.(?:mp4|webm)$/i : /\.(?:jpe?g|png|webp|gif)$/i).test(path)
    ? `${import.meta.env.BASE_URL}${path}`
    : fallback;

function mergeHeroEntries(entries: unknown): HeroEntry[] {
  const byId = new Map(
    Array.isArray(entries)
      ? entries.filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
          .map((item) => [item.id, item] as const)
      : []
  );
  return directions.map((fallback) => {
    const saved = byId.get(fallback.id);
    const text = (key: "label" | "eyebrow" | "heading" | "description" | "cta", original: string, optional = false) =>
      typeof saved?.[key] === "string" && (optional || (saved[key] as string).trim())
        ? (saved[key] as string).trim()
        : original;
    const requestedType = saved?.mediaType === "video" ? "video" : "image";
    const mediaUrl = localMedia(saved?.mediaUrl, requestedType, "");
    const compactLabel = Array.isArray(saved?.compactLabel) &&
      saved.compactLabel.length >= 1 && saved.compactLabel.length <= 2 &&
      saved.compactLabel.every((line: unknown) => typeof line === "string" && !!line.trim() && line.length <= 24)
        ? saved.compactLabel as string[]
        : fallback.compactLabel.slice();
    return {
      id: fallback.id,
      label: text("label", fallback.label),
      compactLabel,
      eyebrow: text("eyebrow", fallback.eyebrow, true),
      heading: text("heading", fallback.heading),
      description: text("description", fallback.description, true),
      cta: text("cta", fallback.cta),
      tileImage: localMedia(saved?.tileImage, "image", fallback.image),
      tileZoom: validZoom(saved?.tileZoom),
      mediaType: mediaUrl ? requestedType : "image",
      mediaUrl: mediaUrl || fallback.image,
      mediaZoom: validZoom(saved?.mediaZoom),
    };
  });
}

export function HeroSlider({ paused = false }: { paused?: boolean }) {
  const [entries, setEntries] = useState<HeroEntry[]>(() => mergeHeroEntries(null));
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const base = import.meta.env.BASE_URL;
    const load = async () => {
      // Loopia serves the protected admin configuration through PHP. Vite's local
      // preview cannot execute PHP, so it uses the bundled default JSON instead.
      try {
        const response = await fetch(`${base}api/content.php`, { cache: "no-store" });
        if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
          const data = await response.json();
          if (Array.isArray(data?.homeHero?.entries)) {
            if (mounted) setEntries(mergeHeroEntries(data.homeHero.entries));
            return;
          }
        }
      } catch (error) {
        console.warn("A slider adminbeállításai nem érhetők el; helyi alapadatok betöltése.", error);
      }
      try {
        const response = await fetch(`${base}data/home-hero-defaults.json`, { cache: "no-store" });
        if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return;
        const data = await response.json();
        if (mounted) setEntries(mergeHeroEntries(data.entries));
      } catch (error) {
        console.error("A slider beállításai nem tölthetők be; a beépített adatok látszanak.", error);
      }
    };
    void load();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const rotationPaused = hovered || focused || reducedMotion;
  useEffect(() => {
    if (rotationPaused) return;
    const timeout = window.setTimeout(() => setActive((index) => (index + 1) % entries.length), 8000);
    return () => window.clearTimeout(timeout);
  }, [active, rotationPaused, entries.length]);

  const current = entries[active];
  useEffect(() => setVideoFailed(false), [active, current.mediaUrl]);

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
          {entries.map((direction, index) => {
            const fallback = directions[index];
            return (
            <Link
              key={direction.id}
              href={fallback.href}
              className={`direction-hero__column${index === active ? " is-active" : ""}`}
              aria-label={`${direction.label} oldal megnyitása`}
              aria-current={index === active ? "true" : undefined}
              data-testid={`link-hero-direction-${index + 1}`}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span
                className="direction-hero__column-art"
                style={{
                  backgroundImage: `url("${direction.tileImage}")`,
                  "--tile-zoom-idle": String((direction.tileZoom / 100) * 1.08),
                  "--tile-zoom-start": String(direction.tileZoom / 100),
                  "--tile-zoom-end": String((direction.tileZoom / 100) * 1.1),
                } as CSSProperties}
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
            );
          })}
        </nav>
        <div className="direction-hero__rail" aria-hidden="true">
          <span key={`${active}-${rotationPaused ? "pause" : "run"}`} />
        </div>
      </div>

      <div className="direction-hero__right">
        {entries.map((direction, index) => (
          <img
            key={direction.id}
            className={`direction-hero__image${index === active ? " is-active" : ""}`}
            src={direction.mediaType === "image" ? direction.mediaUrl : direction.tileImage}
            alt={index === active ? directions[index].alt : ""}
            aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            style={{
              "--media-zoom": String(direction.mediaZoom / 100),
              "--media-zoom-start": String((direction.mediaZoom / 100) * 1.045),
            } as CSSProperties}
            onError={(event) => {
              if (event.currentTarget.src !== new URL(directions[index].fallback, window.location.href).href) {
                event.currentTarget.src = directions[index].fallback;
              }
            }}
          />
        ))}
        {current.mediaType === "video" && !videoFailed && (
          <video
            key={current.mediaUrl}
            className="direction-hero__video"
            src={current.mediaUrl}
            poster={current.tileImage}
            style={{ "--media-zoom": String(current.mediaZoom / 100) } as CSSProperties}
            autoPlay={!reducedMotion}
            muted
            playsInline
            loop
            controls={reducedMotion}
            preload="metadata"
            onError={() => setVideoFailed(true)}
          />
        )}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true">
          <span>Öt irány. Egy hely.</span>
          <span>0{active + 1} / 05</span>
        </div>
        <div className="direction-hero__story" key={active} data-testid="hero-active-content">
          <p className="direction-hero__eyebrow">{current.eyebrow}{paused ? " / Informații" : ""}</p>
          <h2>{current.heading}</h2>
          <p>{current.description}</p>
          <Link href={directions[active].href} className="direction-hero__cta" data-testid="link-hero-active-cta">
            {current.cta}
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div className="direction-hero__footer" aria-hidden="true" />
      </div>
    </section>
  );
}