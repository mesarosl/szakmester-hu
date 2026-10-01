import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Briefcase, ChevronDown, MapPin, Menu, Shield, User, Wrench, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok, SiYoutube } from "react-icons/si";
import { NetherlandsMap } from "@/components/NetherlandsMap";
import { SiteFooter } from "@/components/SiteFooter";
import PausedPages from "@/pages/PausedPages";
import CategoryJourneys from "@/pages/CategoryJourneys";

const image = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const page = (path: string) => `${basePath}/${path}/`;
const home = `${basePath}/`;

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
    label: "Ik zoek werk",
    compactLabel: ["Ik zoek", "werk"],
    eyebrow: "03 / Voor werkzoekenden",
    heading: "Op weg naar een nieuwe kans.",
    description: "WerkBijOns wil ook werkzoekenden informeren over mogelijkheden. De openbare functies zijn nog in voorbereiding.",
    cta: "Voor wie is WerkBijOns?",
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
    label: "Webshop",
    compactLabel: ["Web-", "shop"],
    eyebrow: "05 / Webshop",
    heading: "Een plek voor gereedschap en meer.",
    description: "De webshop is nog niet beschikbaar. Er zijn op dit moment geen producten te bekijken of te bestellen.",
    cta: "Meer informatie",
    href: page("webshop"),
    image: "hero-shop.jpg",
    alt: "Gereedschap en houtbewerking in een werkplaats",
  },
] as const;

const navigation = [
  ["Start", home],
  ["Categorieën", page("categorieen")],
  ["Vakmensen zoeken", page("vakmensen")],
  ["Klussenmarkt", page("klussenmarkt")],
  ["Ik zoek werk", page("werkzoekenden")],
  ["Tips en informatie", page("tips")],
  ["Over ons", page("over-ons")],
  ["Contact", page("contact")],
  ["Advertenties", page("advertenties")],
  ["Webshop", page("webshop")],
] as const;

const registrationRoles = [
  { href: "registratie/vakman", label: "Ik ben vakmens" },
  { href: "registratie/werkzoekende", label: "Ik zoek werk" },
  { href: "registratie/opdrachtgever", label: "Ik geef een opdracht" },
] as const;

const infoMessages = [
  "De Nederlandse vakgids is beschikbaar met beschrijvingen van beroepen en vakrichtingen.",
  "Openbare profielen, opdrachten en registratie zijn nog niet beschikbaar.",
  "Bekijk de informatie over het platform en de beoogde werking.",
];

function App() {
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
            <div className="header-slogan">Laten we samenwerken.</div>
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
        <div className="mobile-slogan">Laten we samenwerken.</div>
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

        <section className="status-band" id="status" aria-labelledby="status-heading">
          <div className="status-band__inner">
            <strong id="status-heading">Openbare profielen, werkopdrachten en registratie zijn nog niet beschikbaar.</strong>
            <p>WerkBijOns is een informatieve homepage. De vakgids beschrijft Nederlandse beroepen; openbare profielen, opdrachten en registratie blijven gepauzeerd.</p>
          </div>
        </section>
        <div className="search-ribbon">WerkBijOns · vakmensen zoeken</div>

        <div className="map-section" id="vakmensen">
          <NetherlandsMap />
        </div>

        <div className="home-editorial">
          <aside className="banner-region banner-region--top" aria-label="Platforminformatie over vakgebieden">
            <div className="banner-region__list">
              <article className="banner-card banner-card--leaderboard">
                <img className="banner-card__image" src={image("hero-3-1408.webp")} alt="Timmerman meet hout in een werkplaats — illustratie" loading="lazy" />
                <div className="banner-card__content">
                  <p className="banner-card__eyebrow">Platforminformatie</p>
                  <h2 className="banner-card__title">Een Nederlandse gids voor vakgebieden</h2>
                  <div className="banner-card__body">
                    <p>Lees wat beroepen en vakrichtingen inhouden. De gids is informatief; openbare profielen en opdrachten zijn niet beschikbaar.</p>
                  </div>
                  <div className="banner-card__actions">
                    <a className="banner-card__cta" href={page("categorieen")}>Bekijk de vakgids <span aria-hidden="true">↗</span></a>
                  </div>
                </div>
              </article>
            </div>
          </aside>

          <section className="promotions-editorial" aria-labelledby="home-promotions-title">
            <div className="editorial-shell">
              <div className="promotions-editorial__heading">
                <div>
                  <span className="editorial-kicker">WerkBijOns / Informatie</span>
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

          <section className="editorial-workflow" id="hoe-werkt-het" aria-labelledby="workflow-heading">
            <div className="workflow-inner">
              <div className="workflow-title">
                <span className="editorial-kicker">Hoe werkt het?</span>
                <h2 id="workflow-heading">Zo is de Klussenmarkt bedoeld.</h2>
                <p>Een korte uitleg van het beoogde proces. Op dit moment zijn nieuwe opdrachten en openbare profielen nog niet actief.</p>
              </div>
              <div className="workflow-rows">
                <article className="workflow-row">
                  <div className="workflow-copy"><span className="workflow-number">01 / OPDRACHTGEVER</span><h3>Een opdracht beschrijven</h3><p>Een opdrachtgever zou de werkzaamheden en de gewenste vakrichting kunnen omschrijven. Het insturen van openbare opdrachten is momenteel niet mogelijk.</p></div>
                  <img src={image("hero-garden.jpg")} alt="Voorbeeld van een tuinopdracht — illustratie" loading="lazy" />
                </article>
                <article className="workflow-row">
                  <div className="workflow-copy"><span className="workflow-number">02 / KLUSSENMARKT</span><h3>De juiste vakrichting vinden</h3><p>De Klussenmarkt is opgezet om opdrachten aan relevante vakgebieden te koppelen. Er worden nu geen meldingen of nieuwe opdrachten verstuurd.</p></div>
                  <img src={image("hero-jobseeker.jpg")} alt="Een vakman aan het werk — illustratie" loading="lazy" />
                </article>
                <article className="workflow-row">
                  <div className="workflow-copy"><span className="workflow-number">03 / VAKMAN</span><h3>Contact en afspraken</h3><p>Wanneer de openbare onderdelen beschikbaar zijn, kunnen opdrachtgever en vakman de verdere afspraken bespreken. Er zijn nog geen openbare profielen.</p></div>
                  <img src={image("hero-carpenter.jpg")} alt="Timmerman aan het werk — illustratie" loading="lazy" />
                </article>
              </div>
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

          <section className="editorial-audiences" id="doelgroepen" aria-labelledby="audiences-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head">
                <div><span className="editorial-kicker">Drie perspectieven, één ontmoetingsplek</span><h2 id="audiences-heading">Voor wie is WerkBijOns?</h2></div>
                <p>Openbare registratie is nog niet mogelijk. Bekijk alvast voor wie het platform bedoeld is.</p>
              </div>
              <div className="editorial-audiences__grid">
                {[
                  { number: "01", title: "Ik ben vakman", text: "Een plek om straks je vakgebied en diensten onder de aandacht te brengen.", src: "hero-carpenter.jpg", alt: "Timmerman werkt in zijn werkplaats — illustratie", status: "Registratie nog niet beschikbaar" },
                  { number: "02", title: "Ik zoek werk", text: "Informatie voor mensen die een volgende stap in hun werk zoeken.", src: "hero-jobseeker.jpg", alt: "Vakman bezig met een elektrische installatie — illustratie", status: "Openbare functies in voorbereiding" },
                  { number: "03", title: "Ik heb een opdracht", text: "Een vertrekpunt om straks een vakman voor een klus te vinden.", src: "hero-garden.jpg", alt: "Tuinwerk als voorbeeld van een mogelijke opdracht — illustratie", status: "Opdrachten plaatsen niet beschikbaar" },
                ].map((item) => (
                  <article className="editorial-audience" key={item.number}>
                    <img src={image(item.src)} alt={item.alt} loading="lazy" />
                    <div className="editorial-audience__body">
                      <span className="editorial-audience__number">{item.number} / WERKBIJONS</span>
                      <h3>{item.title}</h3><p>{item.text}</p><span className="editorial-audience__status">{item.status}</span>
                    </div>
                  </article>
                ))}
              </div>
              <p className="editorial-audiences__note">De foto's zijn illustraties. Het zijn geen profielen van geregistreerde vakmensen of opdrachtgevers.</p>
            </div>
          </section>

          <section className="editorial-stats" aria-label="Huidige openbare inhoud">
            <div className="editorial-shell editorial-stats__grid">
              <div className="editorial-stat"><strong>0</strong><span>Openbare profielen van vakmensen</span></div>
              <div className="editorial-stat"><strong>0</strong><span>Openbare werkopdrachten</span></div>
              <div className="editorial-stat"><strong>Informatieve gids</strong><span>Nederlandse vakgebieden</span></div>
            </div>
          </section>

          <section className="editorial-top" id="adverteren" aria-labelledby="top-heading">
            <div className="editorial-shell editorial-top__layout">
              <div><span className="editorial-kicker">Uitgelichte vakmensen</span><h2 id="top-heading">Top 6 vakmensen</h2><p>Deze plek is bedoeld voor uitgelichte profielen. Omdat er nog geen openbare profielen zijn, tonen we hier geen namen of beoordelingen.</p></div>
              <div className="editorial-top__card" role="status">
                <img src={image("prof-villanyszerelo.png")} alt="Vakman aan het werk — illustratie, geen profiel" loading="lazy" />
                <div><h3>Er zijn nog geen profielen uitgelicht.</h3><p>De afbeelding is uitsluitend ter illustratie; dit is geen profiel van een geregistreerde vakman.</p></div>
              </div>
            </div>
          </section>

          <section className="editorial-pricing" id="tarieven" aria-labelledby="pricing-heading">
            <div className="editorial-shell">
              <div className="pricing-head">
                <div><span className="editorial-kicker">Tarieven</span><h2 id="pricing-heading">Informatie over tarieven</h2></div>
                <p>De tariefinformatie wordt nog uitgewerkt. Er zijn op dit moment geen actieve pakketten of gepubliceerde prijzen. Zodra informatie beschikbaar is, wordt die hier helder toegelicht.</p>
              </div>
              <div className="pricing-note" role="note">Dit is uitsluitend een informatieve toelichting. We noemen geen bedragen of voorwaarden zolang die niet officieel zijn vastgesteld.</div>
            </div>
          </section>

          <section className="editorial-categories" id="categorieen" aria-labelledby="categories-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head">
                <div><span className="editorial-kicker">Op basis van vakgebieden</span><h2 id="categories-heading">Vakgebieden</h2><p>Verken beroepen en vakrichtingen in de Nederlandse vakgids.</p></div>
              </div>
              <div className="editorial-categories__pending">
                <span className="editorial-categories__mark" aria-hidden="true">i</span>
                <div><h3>Bekijk de vakgids.</h3><p>Lees korte en uitgebreide beschrijvingen van beroepen en hun onderliggende vakrichtingen. Openbare profielen, registratie en opdrachten zijn afzonderlijk gepauzeerd.</p><a className="editorial-link" href={page("categorieen")}>Alle beroepen en vakgebieden <span aria-hidden="true">↗</span></a></div>
              </div>
            </div>
          </section>

          <section className="editorial-information" id="informatie" aria-labelledby="information-heading">
            <div className="editorial-shell">
              <div className="editorial-section-head"><div><span className="editorial-kicker">Meer informatie</span><h2 id="information-heading">Ook de details tellen.</h2></div></div>
              <div className="editorial-information__grid">
                <a className="editorial-information__item" href="#over"><span>01 / OVER ONS</span><h3>Over WerkBijOns ↗</h3><p>Lees over het doel en de ontwikkeling van het platform.</p></a>
                <div className="editorial-information__item" id="contact"><span>02 / VRAGEN</span><h3>Contact</h3><p>Openbare contactgegevens zijn nog niet beschikbaar.</p></div>
                <a className="editorial-information__item" href="#tarieven"><span>03 / INFORMATIE</span><h3>Tarieven ↗</h3><p>Lees wat er op dit moment wel en nog niet bekend is.</p></a>
                <div className="editorial-information__item" id="webshop"><span>04 / WEBSHOP</span><h3>Webshop</h3><p>Er zijn momenteel geen producten of bestelmogelijkheden beschikbaar.</p></div>
              </div>
            </div>
          </section>

          <div className="editorial-footer-strip">
            <div className="editorial-shell editorial-footer-strip__inner">
              <span><MapPin size={17} aria-hidden="true" />Nederlandse vakgebieden</span>
              <span><Wrench size={17} aria-hidden="true" />Informatie per vakgebied</span>
              <span><Shield size={17} aria-hidden="true" />Heldere stand van zaken</span>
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