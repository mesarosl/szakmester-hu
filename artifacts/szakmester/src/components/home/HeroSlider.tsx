import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { MASTER_BASE_PATH } from "@/lib/master-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import "./HeroSlider.css";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;

const directions = [
  {
    id: "master",
    introHeading: "Találja meg a megfelelő szakembert!",
    introDescription: "Keressen megbízható szakembereket egyszerűen és gyorsan! A Szakmester.hu oldalon hazai és külföldi mesterek hirdetései között böngészhet, legyen szó építkezésről, felújításról vagy szerelésről. Találja meg a megfelelő kivitelezőt, vagy adja fel saját hirdetését, hogy ügyfelei könnyen Önre találjanak!",
    label: "Szakemberkereső",
    compactLabel: ["Szakember-", "kereső"],
    eyebrow: "01 / Szakemberkereső",
    heading: "Találjon Megbízható Szakit vagy Hirdessen Határok Nélkül!",
    description: "A Szakmester.hu-n magyarországi és a környező országokból érkező szakemberek, tapasztalt mesterek és vállalkozások hirdetéseit találja meg. Ismerje meg a jó szakikat, böngésszen a különböző szakmák képviselői között, és találja meg az építkezéshez, felújításhoz vagy egyéb munkákhoz megfelelő szakembert! Platformunk lehetőséget biztosít a szakembereknek arra is, hogy bemutassák szolgáltatásaikat és új ügyfeleket érjenek el a magyar piacon.",
    cta: "Szakemberek keresése",
    href: MASTER_BASE_PATH,
    image: image("hero-carpenter.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Asztalos dolgozik egy faanyagon a műhelyében",
  },
  {
    id: "jobs",
    introHeading: "Munkabörze: Szerezzen új megbízásokat 60 km-es körzeten belül!",
    introDescription: "Vállalkozóként vagy mesteremberként új munkát, építőipari megbízást keres? Megrendelőink közvetlenül a platformra töltik fel elvégzendő feladataikat, amelyekről a rendszerünk azonnal, 60 km-es körzetben értesíti a megfelelő szakmakategória tagjait. Használja ki a 24 vagy 48 órás exkluzív előnyt, és küldjön árajánlatot az elsők között! Az elsőbbségi idő lejárta után a hirdetés a megrendelő engedélyével országosan is nyilvánossá válhat, a kapcsolatfelvételhez pedig kizárólag az általa nyilvánosra választott elérhetőségek jelennek meg.",
    label: "Munkabörze",
    compactLabel: ["Munka-", "börze"],
    eyebrow: "02 / Feladatok és megbízások",
    heading: "Adjon fel munkát ingyen!",
    description: "Szereléshez, felújításhoz vagy kerti munkához keres szakembert? Regisztrált ügyfélként ingyen adhat fel munkát, akár anonim megjelenéssel. Csak az Ön által engedélyezett elérhetőségek láthatók; az árat és a részleteket közvetlenül a szakemberrel egyezteti.",
    cta: "Munkalehetőségek megtekintése",
    href: JOB_BASE_PATH,
    image: image("hero-garden.jpg"),
    fallback: image("hero-2-1408.webp"),
    alt: "Idős hölgy megmutatja a kertjét",
  },
  {
    id: "worker",
    introHeading: "Álláskeresés: Találjon új munkát itthon vagy külföldön 0 Ft-ért!",
    introDescription: "Új esélyt keres a karrierjében vagy munkahelyet váltana? Regisztráljon ingyenesen, és adjon fel álláskereső hirdetést Magyarországon vagy határon túl! Ha jelenleg is van állása, de váltana, hirdethet teljesen anonim módon is. Legyen Ön diák, nyugdíjas, részmunkaidőt kereső vagy olyan turisztikai szakember, aki Ausztriában vagy Németországban szeretne elhelyezkedni: adja meg a célországot vagy a hazai megyét, és hirdetése az adminisztrátori jóváhagyást követően jelenhet meg a választott országban.",
    label: "Álláshirdetők",
    compactLabel: ["Állás-", "hirdetők"],
    eyebrow: "03 / Munkáltatóknak",
    heading: "Álláshirdetés: Toborozzon szakképzett munkaerőt határok nélkül!",
    description: "Munkatársat, szakmunkást vagy segédmunkást keres vállalkozásához? A Szakmester.hu oldalon regisztrált hazai cégek és a más országokból (például Ausztriából) hirdető mesteremberek is ingyenesen tehetik közzé álláshirdetéseiket, ha új munkaerőre van szükségük. Érje el közvetlenül azokat a motivált álláskeresőket, akik pontosan az Ön által kínált régióban vagy iparágban keresnek lehetőségeket, és találja meg a tökéletes csapattagot gyorsan, jutalékok nélkül.",
    cta: "Álláshirdetés feladása",
    href: "/allasborze-allashirdetesek-allas-kereses?nezet=allashirdetok&feladas=1",
    image: image("hero-jobseeker.jpg"),
    fallback: image("hero-1.png"),
    alt: "Szakember villamos munkán dolgozik",
  },
  {
    id: "ads",
    introHeading: "Telephelyet, gépet vagy segítséget keres?",
    introDescription: "Új telephelyre vagy gépekre lenne szüksége csapatának? Finanszírozásról, munkáshitelről tájékozódna, vagy szakmai segítséget keres? Fogalmazza meg igényét a Szakember hirdetések között, és találjon hozzá megfelelő kapcsolatot! Hirdetésében mutassa be, mire van szüksége, és milyen együttműködést keres.",
    label: "Szakember hirdetések",
    compactLabel: ["Szakember", "hirdetések"],
    eyebrow: "04 / Szakember hirdetések",
    heading: "Az Ön megoldására is szükség lehet!",
    description: "Van szabad telephelye, eladó gépe vagy hasznos szakmai megoldása? Böngésszen a szakemberek kérései között, és regisztrált felhasználóként vegye fel a kapcsolatot a hirdetőkkel! Legyen szó műhelyről, gépparkról vagy vállalkozói segítségről, a lehetőségeket és a feltételeket közvetlenül egymással egyeztethetik.",
    cta: "Hirdetések megtekintése",
    href: "/szakember-hirdetesek",
    image: image("hero-masters.jpg"),
    fallback: image("hero-3-1408.webp"),
    alt: "Szakemberek közösen néznek át egy tervrajzot a műhelyben",
  },
  {
    id: "shop",
    label: "Webshop és bérlés",
    compactLabel: ["Webshop", "és bérlés"],
    eyebrow: "05 / Webshop és bérlés",
    heading: "Webshop – Szerszámok, gépek és szakmai felszerelések",
    description: "Fedezze fel a szakmunkákhoz és kivitelezési feladatokhoz kapcsolódó termékek, szerszámok és gépek leendő kínálatát. A webshop és a bérlési lehetőségek célja, hogy a szakemberek és vállalkozások egy helyen tájékozódhassanak a munkavégzéshez szükséges eszközökről. Jelenleg nincs elérhető vásárlási vagy bérlési szolgáltatás.",
    cta: "Webshop megtekintése",
    href: "/premium-shop/index.php",
    image: image("hero-shop.jpg"),
    fallback: image("hero-3-1408.webp"),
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
  introHeading: string;
  introDescription: string;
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
    const text = (key: "label" | "eyebrow" | "heading" | "description" | "cta" | "introHeading" | "introDescription", original: string, optional = false) =>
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
      introHeading: text("introHeading", "introHeading" in fallback ? fallback.introHeading : text("heading", fallback.heading)),
      introDescription: text("introDescription", "introDescription" in fallback ? fallback.introDescription : text("description", fallback.description, true), true),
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
        if (!response.ok) throw new Error(`Hero defaults: ${response.status}`);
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
      className={`direction-hero hu-home-slider-copy${rotationPaused ? " is-paused" : ""}`}
      aria-label="Fedezze fel a Szakmester.hu öt területét"
      onMouseEnter={() => setHovered(window.matchMedia("(hover: hover) and (pointer: fine)").matches)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="direction-hero__left">
        <div className="direction-hero__intro">
          <div>
            <p className="direction-hero__kicker">Szakmester.hu / Fedezze fel</p>
            <h1>{current.introHeading}</h1>
            <p className="direction-hero__lead">{current.introDescription}</p>
          </div>
          <span className="direction-hero__count">0{active + 1} — 05</span>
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
            alt={directions[index].alt}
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
            autoPlay={false}
            muted
            playsInline
            loop
            controls
            preload="none"
            onError={() => setVideoFailed(true)}
          />
        )}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true">
          <span>Öt irány. Egy hely.</span>
          <span>0{active + 1} / 05</span>
        </div>
        <div className="direction-hero__story" key={active} data-testid="hero-active-content">
          <p className="direction-hero__eyebrow">{current.eyebrow}{paused ? " / Tájékoztató" : ""}</p>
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