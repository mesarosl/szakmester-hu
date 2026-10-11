import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Briefcase, ChevronDown, MapPin, Menu, Shield, User, Wrench, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { HomeCategoryMapBrowser } from "@/components/HomeCategoryMapBrowser";
import { HomeInsurancePanel, SiteFooter } from "@/components/SiteFooter";
import PausedPages from "@/pages/PausedPages";
import CategoryJourneys from "@/pages/CategoryJourneys";
import categoryCatalog from "@/data/category-catalog.nl.json";
import { startBrandFavicon } from "@/lib/brand-favicon";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const page = (path: string) => `${basePath}/${path}/`;
const home = `${basePath}/`;
const homeCategoryGroups = categoryCatalog.groups.map((group) => {
  const groupParents = categoryCatalog.parents.filter((parent) => parent.groupId === group.id);
  const representative = groupParents[0];
  return {
    ...group,
    count: groupParents.length,
    example: representative,
    href: representative ? page(`categorieen/${encodeURIComponent(representative.urlSlug)}`) : page("categorieen"),
  };
});
const homeJobSlides = [
  { title: "Zo werkt de Klussenmarkt", text: "Een praktische uitleg voor huishoudens die een vakmens zoeken. De stappen tonen de beoogde werking; plaatsen en reageren is gepauzeerd.", image: "information-hub/job-steps.svg", alt: "Illustratie bij de uitleg van de Klussenmarkt" },
  { title: "1. Plaats de opdracht", text: "Omschrijf de werkzaamheden, kies een vakgebied en geef aan waar het werk moet gebeuren. Openbare opdrachtplaatsing is nu niet beschikbaar.", image: "information-hub/job-steps.svg", alt: "Schematische illustratie van een opdracht" },
  { title: "2. Vakmensen uit de omgeving", text: "De beoogde werking brengt de opdracht onder de aandacht van passende vakmensen. Er worden nu geen opdrachten of reacties verwerkt.", image: "information-hub/job-steps.svg", alt: "Schematische illustratie van de route naar vakmensen" },
  { title: "3. Bekijk reacties en kies", text: "De opdrachtgever kan reacties bekijken en zelf bepalen met wie verder wordt gesproken. Deze functie is gepauzeerd.", image: "information-hub/job-steps.svg", alt: "Schematische illustratie van reacties op een opdracht" },
  { title: "Geen passende reactie?", text: "De uitleg beschrijft hoe een opdracht verder onder de aandacht kan komen als er geen geschikte reactie is. Dit is geen actieve functie.", image: "information-hub/job-steps.svg", alt: "Schematische illustratie van de verdere verspreiding" },
  { title: "Gegevens en privacy", text: "De toelichting laat zien hoe opdrachtgegevens bedoeld zijn te worden behandeld. Er worden via deze uitleg geen gegevens verzameld.", image: "information-hub/job-privacy.svg", alt: "Schematische privacy-illustratie bij opdrachten" },
] as const;

function HomeJobGuide() {
  const [active, setActive] = useState(0);
  const current = homeJobSlides[active];
  return (
    <section className="editorial-workflow" id="hoe-werkt-het" aria-labelledby="workflow-heading">
      <div className="workflow-inner">
        <div className="workflow-title">
          <span className="editorial-kicker">Klussenmarkt / uitleg in zes delen</span>
          <h2 id="workflow-heading">Zo is de Klussenmarkt bedoeld.</h2>
          <p>De Klussenmarkt is bedoeld om huishoudens en vakmensen bij elkaar te brengen. Plaatsen en reageren is gepauzeerd.</p>
        </div>
        <div className="home-job-guide" aria-label="Uitleg Klussenmarkt">
          <figure className="home-job-guide__image"><img src={image(current.image)} alt={`${current.alt} — illustratie`} loading="lazy" /><figcaption>Illustratie · geen openbare opdracht</figcaption></figure>
          <div className="home-job-guide__copy">
            <span className="workflow-number">{active === 0 ? "INLEIDING" : active < 4 ? `STAP 0${active} / 03` : `TOELICHTING 0${active - 3} / 02`}</span>
            <h3>{current.title}</h3>
            <p>{current.text}</p>
            <div className="home-job-guide__controls">
              <div role="group" aria-label="Kies een onderdeel van de Klussenmarkt-uitleg">
                {homeJobSlides.map((slide, index) => <button type="button" key={slide.title} aria-label={`Onderdeel ${index + 1}: ${slide.title}`} aria-current={index === active ? "step" : undefined} onClick={() => setActive(index)}>{String(index + 1).padStart(2, "0")}</button>)}
              </div>
              <div>
                <button type="button" disabled={active === 0} onClick={() => setActive((step) => Math.max(0, step - 1))}>Vorige</button>
                <button type="button" disabled={active === homeJobSlides.length - 1} onClick={() => setActive((step) => Math.min(homeJobSlides.length - 1, step + 1))}>Volgende <ArrowUpRight size={14} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const homeRolePresentations = [
  {
    id: "werkzoekenden",
    title: "Werkzoekenden zoeken",
    description: "Werkgevers kunnen straks werkzoekendenprofielen verkennen. Er zijn nu geen openbare profielen en deze uitleg verstuurt niets.",
    image: "information-hub/worker-profile.svg",
    alt: "Illustratie van een werkzoekendenprofiel",
    stages: ["Zoek op vakgebied en regio", "Bekijk werkervaring en voorkeuren", "Werkgever neemt contact op zodra profielen beschikbaar zijn"],
    href: page("werkzoekenden"),
    action: "Naar werkzoekenden zoeken",
  },
  {
    id: "vakman",
    title: "Een vakprofiel opbouwen",
    description: "Vakmensen kunnen hun werk en vakgebieden presenteren. Registratie, profielpublicatie en pakketkeuze zijn gepauzeerd.",
    image: "hero-carpenter.jpg",
    alt: "Timmerman aan het werk — illustratie",
    stages: ["Account en basisgegevens", "Profiel en werkgebied", "Pakketoverzicht en controle — geen aanvraag"],
    href: page("registratie/vakman"),
    action: "Bekijk de registratiestatus",
  },
] as const;

function HomeProfilePresentations() {
  return (
    <section className="home-profile-presentations" aria-labelledby="profile-presentations-heading">
      <div className="editorial-shell">
        <div className="editorial-section-head">
          <div><span className="editorial-kicker">Profielen / uitleg</span><h2 id="profile-presentations-heading">Voor mensen die werk zoeken én aanbieden.</h2></div>
          <p>De volgende presentaties laten zien hoe verschillende profielen bedoeld zijn. Inschrijven en openbaar zoeken blijven gepauzeerd.</p>
        </div>
        <div className="home-profile-presentations__grid">
          {homeRolePresentations.map((item, index) => (
            <article className="home-profile-presentation" key={item.id}>
              <img src={image(item.image)} alt={item.alt} loading="lazy" />
              <div className="home-profile-presentation__body">
                <span>0{index + 1} / {index === 0 ? "WERKZOEKENDEN" : "VAKMENSEN"}</span>
                <h3>{item.title}</h3><p>{item.description}</p>
                <ol>{item.stages.map((stage, stageIndex) => <li key={stage}><b>0{stageIndex + 1}</b>{stage}</li>)}</ol>
                <a href={item.href}>{item.action} <ArrowUpRight size={15} aria-hidden="true" /></a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const directions = [
  {
    id: "vakmensen",
    label: "Vakmensen",
    compactLabel: ["Vak-", "mensen"],
    eyebrow: "01 / Vakmensen zoeken",
    heading: "Goed werk begint met de juiste vakman.",
    description: "Ontdek hoe het vakmensenoverzicht bedoeld is om vraag en vakmanschap bij elkaar te brengen.",
    cta: "Meer over vakgebieden",
    href: page("vakmensen"),
    image: "hero-carpenter.jpg",
    alt: "Timmerman aan het werk in zijn werkplaats",
  },
  {
    id: "klussen",
    label: "Klussenmarkt",
    compactLabel: ["Klussen-", "markt"],
    eyebrow: "02 / Opdrachten en werk",
    heading: "Een klus in huis of in de tuin?",
    description: "De Klussenmarkt is bedoeld voor opdrachten en werk. Openbare plaatsingen zijn op dit moment nog niet beschikbaar.",
    cta: "Naar de Klussenmarkt",
    href: page("klussenmarkt"),
    image: "hero-garden.jpg",
    alt: "Tuinwerk als voorbeeld van een mogelijke opdracht",
  },
  {
    id: "werkzoekenden",
    label: "Werkzoekenden",
    compactLabel: ["Werk-", "zoekenden"],
    eyebrow: "03 / Werkzoekenden zoeken",
    heading: "Vind werkzoekenden voor je team.",
    description: "Werkgevers kunnen straks openbare profielen van werkzoekenden vinden. Profielen en zoeken zijn nu gepauzeerd.",
    cta: "Zoek werkzoekenden",
    href: page("werkzoekenden"),
    image: "hero-jobseeker.jpg",
    alt: "Vakmens aan het werk aan een elektrische installatie",
  },
  {
    id: "vakmensen-adverteren",
    label: "Advertenties van vakmensen",
    compactLabel: ["Vakmensen", "advertenties"],
    eyebrow: "04 / Voor vakmensen",
    heading: "Achter elk vak staat een mens.",
    description: "Lees hoe de presentatie van vakmensen eruit kan zien zodra openbare profielen beschikbaar zijn.",
    cta: "Bekijk de huidige status",
    href: page("advertenties"),
    image: "hero-masters.jpg",
    alt: "Vakmensen bekijken samen een bouwtekening",
  },
  {
    id: "webshop",
    label: "Online marktplaats en verhuur",
    compactLabel: ["Online marktplaats", "en verhuur"],
    eyebrow: "05 / Online marktplaats en verhuur",
    heading: "Een plek voor gereedschap en meer.",
    description: "De online marktplaats en verhuur zijn nog niet beschikbaar. Er zijn op dit moment geen producten te bekijken of te bestellen.",
    cta: "Meer informatie",
    href: page("webshop"),
    image: "hero-shop.jpg",
    alt: "Gereedschap en houtbewerking in een werkplaats",
  },
] as const;

const navigation = [
  ["Start", home],
  ["Vakmensen", page("vakmensen")],
  ["Klussenmarkt", page("klussenmarkt")],
  ["Werkzoekenden", page("werkzoekenden")],
  ["Tips en trucs", page("tips")],
  ["Contact", page("contact")],
  ["Advertenties van vakmensen", page("advertenties")],
  ["Online marktplaats en verhuur", page("webshop")],
  ["Categorieën", page("categorieen")],
  ["Over ons", page("over-ons")],
] as const;

const registrationRoles = [
  { href: "registratie/vakman", label: "Ik ben vakmens" },
  { href: "registratie/werkzoekende", label: "Ik ben werkzoekende" },
  { href: "registratie/opdrachtgever", label: "Ik geef een opdracht" },
] as const;

const infoMessages = [
  "De Nederlandse vakgids is beschikbaar met beschrijvingen van beroepen en vakrichtingen.",
  "Openbare profielen, opdrachten en registratie zijn nog niet beschikbaar.",
  "Bekijk de informatie over het platform en de beoogde werking.",
];

function App() {
  useEffect(startBrandFavicon, []);
  const route = window.location.pathname.startsWith(`${basePath}/`)
    ? window.location.pathname.slice(basePath.length).replace(/^\/+|\/+$/g, "")
    : "unknown";
  const isHome = route === "";
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [infoIndex, setInfoIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (hovered || focused || reducedMotion) return;
    const timeout = window.setTimeout(() => setActive((current) => (current + 1) % directions.length), 8000);
    return () => window.clearTimeout(timeout);
  }, [active, hovered, focused, reducedMotion]);

  const current = directions[active];
  const selectActive = (index: number) => setActive(index);
  const isCurrentPage = (href: string) => window.location.pathname.replace(/\/+$/, "") === href.replace(/\/+$/, "");

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Ga naar de inhoud</a>
      <header className="site-header">
        <div className="header-main">
          <div className="header-inner">
            <a className="wordmark" href={home} aria-label="WerkBijOns.eu — naar de startpagina">
              <span>WERK</span>BIJONS<small>.eu</small>
            </a>
            <div className="header-slogan">Laten we samenwerken!</div>
            <div className="header-actions">
              <div className="header-social" aria-label="Sociale media">
                <span aria-label="Facebook" title="Facebook"><SiFacebook size={16} /></span>
                <span aria-label="TikTok" title="TikTok"><SiTiktok size={16} /></span>
                <span aria-label="YouTube" title="YouTube"><SiYoutube size={16} /></span>
                <span aria-label="Instagram" title="Instagram"><SiInstagram size={16} /></span>
              </div>
              <a className="header-action" href={page("inloggen")} title="Inloggen is nog niet beschikbaar">
                <User size={14} aria-hidden="true" /><span>Inloggen</span>
              </a>
              <div className="header-registration">
                <button
                  className="header-action header-action--primary"
                  type="button"
                  aria-expanded={registrationOpen}
                  aria-controls="registration-options"
                  data-testid="button-registration-options"
                  onClick={() => setRegistrationOpen((open) => !open)}
                >
                  <span>Registratie gepauzeerd</span><ChevronDown size={13} aria-hidden="true" />
                </button>
                <div
                  className="header-registration-menu"
                  id="registration-options"
                  hidden={!registrationOpen}
                  onKeyDown={(event) => { if (event.key === "Escape") setRegistrationOpen(false); }}
                >
                  <p>Inschrijving is niet beschikbaar.</p>
                  {registrationRoles.map(({ href, label }) => (
                    <a key={href} href={page(href)} data-testid={`link-register-${href.split("/")[1]}`}>
                      {label}<span aria-hidden="true">→</span>
                    </a>
                  ))}
                </div>
              </div>
              <button
                className="mobile-menu-toggle"
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
                aria-controls="mobile-navigation"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
        <nav className="site-desktop-nav" aria-label="Hoofdnavigatie">
          <ul>
            {navigation.map(([label, href]) => <li key={href}><a href={href} aria-current={isCurrentPage(href) ? "page" : undefined}>{label}</a></li>)}
          </ul>
        </nav>
        <div className="mobile-slogan">Laten we samenwerken!</div>
        <div className="mobile-social" aria-label="Sociale media">
          <span aria-label="Facebook" title="Facebook"><SiFacebook size={17} /></span>
          <span aria-label="TikTok" title="TikTok"><SiTiktok size={17} /></span>
          <span aria-label="YouTube" title="YouTube"><SiYoutube size={17} /></span>
          <span aria-label="Instagram" title="Instagram"><SiInstagram size={17} /></span>
        </div>
        <div className="site-mobile-nav" id="mobile-navigation" hidden={!menuOpen}>
          <div className="mobile-nav-inner">
            <nav className="mobile-nav-links" aria-label="Mobiele hoofdnavigatie">
              {navigation.map(([label, href]) => (
                <a key={href} href={href} aria-current={isCurrentPage(href) ? "page" : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
              ))}
            </nav>
            <nav className="mobile-account-nav" aria-label="Account en gepauzeerde registratie">
              <a href={page("inloggen")} onClick={() => setMenuOpen(false)}>Inloggen — gepauzeerd</a>
              <div>
                <strong>Registratie — gepauzeerd</strong>
                {registrationRoles.map(({ href, label }) => (
                  <a key={href} href={page(href)} data-testid={`link-register-${href.split("/")[1]}`} onClick={() => setMenuOpen(false)}>{label}</a>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </header>

      <div className="info-strip" role="status">
        <span className="info-strip__badge">INFO</span>
        <span className="info-strip__message" key={infoIndex}>{infoMessages[infoIndex]}</span>
        <div className="info-strip__dots" aria-label="Informatieberichten">
          {infoMessages.map((message, index) => (
            <button
              key={message}
              type="button"
              aria-label={`Informatiebericht ${index + 1}`}
              aria-current={index === infoIndex}
              onClick={() => setInfoIndex(index)}
            />
          ))}
        </div>
      </div>

      <main id="main">
        {isHome ? (
        <>
        <section
          className={`direction-hero${hovered || focused || reducedMotion ? " is-paused" : ""}`}
          id="top"
          aria-label="Ontdek de vijf onderdelen van WerkBijOns"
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
                <p className="direction-hero__kicker">WerkBijOns / Ontdek</p>
                <h1>Waar <em>beginnen?</em></h1>
              </div>
              <span className="direction-hero__count">0{active + 1} — 05</span>
            </div>
            <nav className="direction-hero__columns" aria-label="Kies een onderdeel">
              {directions.map((direction, index) => (
                <a
                  key={direction.id}
                  href={direction.href}
                  className={`direction-hero__column${active === index ? " is-active" : ""}`}
                  aria-label={`${direction.label} bekijken`}
                  aria-current={active === index ? "true" : undefined}
                  onMouseEnter={() => selectActive(index)}
                  onFocus={() => selectActive(index)}
                >
                  <span
                    className="direction-hero__column-art"
                    style={{ backgroundImage: `url("${image(direction.image)}")` } as CSSProperties}
                    aria-hidden="true"
                  />
                  <span className="direction-hero__column-number" aria-hidden="true">0{index + 1}</span>
                  <span className="direction-hero__column-label" aria-hidden={active === index}>
                    {direction.compactLabel.map((line) => <span key={line}>{line}</span>)}
                  </span>
                  <span className="direction-hero__column-expanded" aria-hidden={active !== index}>
                    <strong>{direction.label}</strong>
                    <small>Onderdeel bekijken ↗</small>
                  </span>
                </a>
              ))}
            </nav>
            <div className="direction-hero__rail" aria-hidden="true"><span key={active} /></div>
          </div>
          <div className="direction-hero__right">
            {directions.map((direction, index) => (
              <img
                key={direction.id}
                className={`direction-hero__image${active === index ? " is-active" : ""}`}
                src={image(direction.image)}
                alt={active === index ? direction.alt : ""}
                aria-hidden={active !== index}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                style={{ "--media-zoom": "1", "--media-zoom-start": "1.045" } as CSSProperties}
              />
            ))}
            <div className="direction-hero__shade" aria-hidden="true" />
            <div className="direction-hero__topline" aria-hidden="true">
              <span>Vijf onderdelen. Eén plek.</span><span>0{active + 1} / 05</span>
            </div>
            <div className="direction-hero__story" key={active}>
              <p className="direction-hero__eyebrow">{current.eyebrow} / Informatie</p>
              <h2>{current.heading}</h2>
              <p>{current.description}</p>
              <a className="direction-hero__cta" href={current.href}>
                {current.cta}<ArrowUpRight aria-hidden="true" />
              </a>
            </div>
            <div className="direction-hero__footer" aria-hidden="true" />
          </div>
        </section>

        <div className="home-editorial">
          <aside className="banner-region banner-region--top" aria-label="Platforminformatie over vakgebieden">
            <div className="editorial-shell home-category-promo">
              <img className="home-category-promo__visual" src={image("hero-masters.jpg")} alt="Vakmens aan het werk — illustratie van de vakgids" />
              <div className="home-category-promo__content">
                <div className="home-category-promo__copy">
                  <span className="editorial-kicker">Nederlandse vakgids</span>
                  <h2>Ontdek 139 beroepen in drie vakgroepen.</h2>
                  <p>Van huis en wonen tot auto en vervoer: de vakgids helpt je de juiste richting te vinden.</p>
                  <a href={page("categorieen")}>Bekijk alle vakgebieden <ArrowUpRight size={16} aria-hidden="true" /></a>
                </div>
                <div className="home-category-promo__groups" aria-label="Vakgroepen in de Nederlandse gids">
                  {homeCategoryGroups.map((group) => (
                    <a href={group.href} key={group.id}>
                      <span>{group.count} beroepen</span><strong>{group.name}</strong><ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <section className="status-band" id="status" aria-labelledby="status-heading">
            <div className="status-band__inner">
              <strong id="status-heading">Openbare profielen, werkopdrachten en registratie zijn nog niet beschikbaar.</strong>
              <p>De Nederlandse vakgids is beschikbaar. Openbare vakmensenprofielen, opdrachten en registratie blijven gepauzeerd.</p>
            </div>
          </section>
          <div className="search-ribbon">Vakgebieden in Nederland · 139 beroepen in 3 groepen</div>
          <div className="map-section" id="vakmensen"><HomeCategoryMapBrowser /></div>

          <aside className="editorial-middle-banner" aria-label="Advertentieplaatsing 2">
            <div className="editorial-shell editorial-promo-strip editorial-promo-strip--tips">
              <span className="editorial-promo-strip__number">02 / TIPS EN TRUCS</span>
              <div><strong>Praktische vakinformatie volgt hier.</strong><p>Er zijn nog geen artikelen gepubliceerd.</p></div>
              <a href={page("tips")}>Naar tips en trucs <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </aside>

          <section className="promotions-editorial" aria-labelledby="home-promotions-title">
            <div className="editorial-shell">
              <div className="promotions-editorial__heading">
                <div>
                  <span className="editorial-kicker">Advertentieplaatsing 2 / WerkBijOns</span>
                  <h2 id="home-promotions-title">Nieuws en aanbiedingen</h2>
                </div>
                <p>Hier is ruimte voor actueel nieuws en aanbiedingen. Zolang openbare plaatsingen stilliggen, vindt u hier informatie over de status van het platform.</p>
              </div>
              <div className="promotions-empty" role="status">
                <div className="promotions-empty__image">
                  <img src={image("hero-carpenter.jpg")} alt="Timmerman aan het werk in een werkplaats — illustratie" loading="lazy" />
                </div>
                <div className="promotions-empty__body">
                  <span className="editorial-kicker">Juiste plek</span>
                  <h3>Wegwijs worden hoeft niet te wachten.</h3>
                  <p>Ontdek hoe WerkBijOns is opgezet. De vakgids is beschikbaar; openbare profielen, opdrachten en aanbiedingen zijn nu niet beschikbaar.</p>
                  <div className="promotions-empty__actions">
                    <a className="editorial-link" href={page("categorieen")}>Vakgebieden <span aria-hidden="true">↗</span></a>
                    <a className="editorial-link" href="#over">Over WerkBijOns <span aria-hidden="true">↗</span></a>
                  </div>
                  <span className="promotions-empty__status">Er zijn momenteel geen gepubliceerde nieuwsberichten of aanbiedingen.</span>
                </div>
              </div>
            </div>
          </section>

          <section className="editorial-intro" id="over" aria-labelledby="intro-heading">
            <div className="editorial-shell editorial-intro__grid">
              <div>
                <span className="editorial-kicker">Achter elk vak staat een mens</span>
                <h2 id="intro-heading">Goed werk begint met <em>elkaar begrijpen.</em></h2>
                <p>Of je nu vakman, vakvrouw, werkzoekende of opdrachtgever bent: een helder vertrekpunt helpt. WerkBijOns brengt informatie over vakgebieden en de manier waarop het platform is bedoeld bij elkaar.</p>
                <div className="editorial-intro__steps" aria-label="Informatie op WerkBijOns">
                  <span><b>01</b> Vakgebieden</span><span><b>02</b> Inzicht in de werking</span><span><b>03</b> Stand van zaken</span>
                </div>
              </div>
              <figure className="editorial-intro__visual">
                <img src={image("hero-masters.jpg")} alt="Vakmensen bekijken samen een bouwtekening — illustratie" loading="lazy" />
                <figcaption>Illustratie · verschillende vakgebieden</figcaption>
              </figure>
            </div>
          </section>

          <section className="editorial-stats" aria-label="Huidige openbare inhoud">
            <div className="editorial-shell editorial-stats__grid">
              <div className="editorial-stat"><strong>139</strong><span>Beroepen in de Nederlandse gids</span></div>
              <div className="editorial-stat"><strong>3</strong><span>Vakgroepen</span></div>
              <div className="editorial-stat"><strong>0</strong><span>Openbare vakmensenprofielen</span></div>
              <div className="editorial-stat"><strong>0</strong><span>Openbare werkopdrachten</span></div>
            </div>
          </section>

          <section className="editorial-jobs" id="werkbeurs" aria-labelledby="jobs-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head">
                <div><span className="editorial-kicker">Klussenmarkt</span><h2 id="jobs-heading">Recente opdrachten</h2></div>
                <p>Er worden geen voorbeelden of niet-bestaande opdrachten getoond.</p>
              </div>
              <div className="editorial-empty-jobs" role="status">
                <div className="editorial-empty-jobs__icon"><Briefcase size={29} strokeWidth={1.6} aria-hidden="true" /></div>
                <div><h3>Er zijn momenteel geen openbare opdrachten.</h3><p>Het plaatsen en bekijken van werkopdrachten is tijdelijk niet beschikbaar. Deze pagina licht alleen de beoogde werking toe.</p></div>
              </div>
            </div>
          </section>

          <section className="editorial-audiences editorial-group-links" id="doelgroepen" aria-labelledby="audiences-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head">
                <div><span className="editorial-kicker">Verken de vakgids</span><h2 id="audiences-heading">Waar wil je beginnen?</h2></div>
                <p>Open de twee grootste vakgroepen en bekijk de beroepen die erbij horen.</p>
              </div>
              <div className="editorial-audiences__grid">
                {homeCategoryGroups.slice(0, 2).map((group, index) => (
                  <a className="editorial-audience" href={group.href} key={group.id}>
                    <img src={image(index === 0 ? "hero-carpenter.jpg" : "hero-garden.jpg")} alt={`${group.name} — illustratie`} loading="lazy" />
                    <div className="editorial-audience__body">
                      <span className="editorial-audience__number">0{index + 1} / {group.count} BEROEPEN</span>
                      <h3>{group.name}</h3><p>{group.example?.shortDescription}</p><span className="editorial-audience__status">Bekijk de Nederlandse vakgids</span>
                    </div>
                  </a>
                ))}
              </div>
              <p className="editorial-audiences__note">De foto's zijn illustraties van vakgebieden; het zijn geen profielen van geregistreerde vakmensen.</p>
            </div>
          </section>

          <HomeJobGuide />
          <HomeProfilePresentations />

          <section className="editorial-visibility" aria-labelledby="visibility-heading">
            <div className="editorial-shell editorial-visibility__inner">
              <div><span className="editorial-kicker">Openbare zichtbaarheid</span><h2 id="visibility-heading">Nog geen profielen of werkadvertenties.</h2><p>Registratie, openbare vakmensenprofielen en werkopdrachten zijn gepauzeerd. De stappen hieronder zijn uitleg, geen aanmeldroute.</p></div>
              <div className="editorial-visibility__steps">
                <div><b>01 / VAKMENS</b><strong>Presenteer je vak.</strong><span>Profiel en openbare zichtbaarheid zijn gepauzeerd.</span></div>
                <div><b>02 / WERKZOEKENDE</b><strong>Vindbaar voor werkgevers.</strong><span>Werkzoekendenprofielen zijn niet openbaar.</span></div>
                <div><b>03 / OPDRACHTGEVER</b><strong>Deel een klus.</strong><span>Opdrachten plaatsen en reacties bekijken is gepauzeerd.</span></div>
              </div>
            </div>
          </section>

          <section className="editorial-referral" id="adverteren" aria-labelledby="referral-heading">
            <div className="editorial-shell editorial-referral__layout">
              <div><span className="editorial-kicker">Voor vakmensen</span><h2 id="referral-heading">Ken je een goede vakmens?</h2><p>De registratie- en aanbevelingsfuncties zijn nog niet actief. Er worden geen persoonsgegevens verzameld.</p></div>
              <form className="editorial-referral__form" onSubmit={(event) => event.preventDefault()}>
                <label>E-mailadres van de vakmens<input type="email" autoComplete="off" placeholder="Niet beschikbaar" disabled /></label>
                <label><input type="checkbox" disabled /> Ik geef toestemming om een aanbeveling te versturen.</label>
                <button type="submit" disabled>Aanbeveling versturen <ArrowUpRight size={15} aria-hidden="true" /></button>
                <small role="status">Formulier niet beschikbaar · er wordt niets verstuurd.</small>
              </form>
            </div>
          </section>

          <aside className="editorial-middle-banner editorial-middle-banner--contact" aria-label="Advertentieplaatsing 3">
            <div className="editorial-shell editorial-promo-strip">
              <span className="editorial-promo-strip__number">03 / CONTACT</span>
              <div><strong>Vragen over WerkBijOns?</strong><p>Er zijn nog geen openbare contactkanalen gepubliceerd.</p></div>
              <a href={page("contact")}>Contactstatus bekijken <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </aside>

          <HomeInsurancePanel />

          <section className="editorial-categories" id="categorieen" aria-labelledby="categories-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head">
                <div><span className="editorial-kicker">Op basis van vakgebieden</span><h2 id="categories-heading">Vakgebieden</h2><p>Verken beroepen en vakrichtingen in de Nederlandse vakgids.</p></div>
              </div>
              <div className="editorial-categories__groups">
                {homeCategoryGroups.map((group, index) => (
                  <a className={`editorial-category-group editorial-category-group--${index + 1}`} key={group.id} href={group.href}>
                    <span className="editorial-category-group__number">0{index + 1} / VAKGIDS</span>
                    <span className="editorial-category-group__count">{group.count} beroepen</span>
                    <h3>{group.name}</h3>
                    <p>{group.example?.shortDescription ?? "Verken de beroepen en vakrichtingen in de Nederlandse vakgids."}</p>
                    <span className="editorial-category-group__link">Bekijk dit vakgebied <ArrowUpRight size={16} aria-hidden="true" /></span>
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section className="editorial-information" id="informatie" aria-labelledby="information-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head"><div><span className="editorial-kicker">Meer informatie</span><h2 id="information-heading">Ook de details tellen.</h2></div></div>
              <div className="editorial-information__grid">
                <a className="editorial-information__item" href="#over"><span>01 / OVER ONS</span><h3>Over WerkBijOns ↗</h3><p>Lees over het doel en de ontwikkeling van het platform.</p></a>
                <a className="editorial-information__item" id="contact" href={page("contact")}><span>02 / VRAGEN</span><h3>Contact ↗</h3><p>Openbare contactgegevens zijn nog niet beschikbaar.</p></a>
                <a className="editorial-information__item" href={page("tarieven")}><span>03 / INFORMATIE</span><h3>Tarieven ↗</h3><p>Bekijk de stand van zaken rond pakketten en prijzen.</p></a>
              </div>
            </div>
          </section>

          <div className="editorial-footer-strip">
            <div className="editorial-shell editorial-footer-strip__inner">
              <span><MapPin size={17} aria-hidden="true" />Vakgebieden in Nederland</span>
              <span><Wrench size={17} aria-hidden="true" />Duidelijke informatie</span>
              <span><Shield size={17} aria-hidden="true" />Geen fictief aanbod</span>
            </div>
          </div>
        </div>
        </>
        ) : route === "categorieen" || route.startsWith("categorieen/") ? (
          <CategoryJourneys route={route} />
        ) : <PausedPages route={route} />}
      </main>
      <SiteFooter home={home} page={page} />
    </div>
  );
}

export default App;