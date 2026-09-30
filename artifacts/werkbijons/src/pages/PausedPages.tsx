import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Clock3, Hammer, MapPin, RotateCcw, Search, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import "./PausedPages.css";

const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const provinces = [
  "Drenthe", "Flevoland", "Friesland", "Gelderland", "Groningen", "Limburg",
  "Noord-Brabant", "Noord-Holland", "Overijssel", "Utrecht", "Zeeland", "Zuid-Holland",
];
const routeTitles: Record<string, string> = {
  categorieen: "Categorieën", vakmensen: "Vakmensen", klussenmarkt: "Klussenmarkt",
  werkzoekenden: "Werkzoekenden", tips: "Tips en informatie", "over-ons": "Over WerkBijOns",
  contact: "Contact", advertenties: "Advertenties", webshop: "Webshop", inloggen: "Inloggen",
  registratie: "Registratie", tarieven: "Tarieven", privacy: "Privacyverklaring",
  voorwaarden: "Gebruiksvoorwaarden", cookiebeleid: "Cookiebeleid", impressum: "Impressum",
};
const routeUrl = (slug: string) => `${base}${slug}/`;
const homeUrl = (section?: string) => `${base}${section ? `#${section}` : ""}`;

type PageCopy = { intro: string; eyebrow: string; heading: string; paragraphs: string[]; status: string; links?: { label: string; href: string }[] };
const pages: Record<string, PageCopy> = {
  categorieen: {
    eyebrow: "Vakgebieden / Nederland", heading: "Een vakgebied moet kloppen.",
    intro: "De Nederlandse vakgebieden worden zorgvuldig vertaald en beoordeeld voordat ze openbaar worden.",
    paragraphs: [
      "Een duidelijke indeling helpt opdrachtgevers en vakmensen elkaar te vinden. Daarom worden namen en omschrijvingen eerst gecontroleerd op begrijpelijkheid en passend gebruik in Nederland.",
      "Er is op dit moment nog geen goedgekeurd openbaar categorieoverzicht. We tonen bewust geen voorlopige of niet-bevestigde categorieën.",
    ], status: "Categorieën zijn nog in beoordeling.",
    links: [{ label: "Zoeken naar vakmensen", href: routeUrl("vakmensen") }, { label: "Over het platform", href: routeUrl("over-ons") }],
  },
  tips: {
    eyebrow: "Kennis / Wegwijs", heading: "Praktische informatie, zonder ruis.",
    intro: "Deze plek is bedoeld voor heldere uitleg over vakgebieden, opdrachten en het gebruik van WerkBijOns.",
    paragraphs: [
      "De redactionele informatie wordt voorbereid. Er zijn nog geen gepubliceerde tips of artikelen; we vullen deze pagina pas met gecontroleerde Nederlandse informatie.",
      "Tot die tijd lees je op de homepage hoe het platform is opgezet en wat op dit moment wel en niet beschikbaar is.",
    ], status: "Er zijn nog geen tips of artikelen gepubliceerd.",
    links: [{ label: "Zo werkt de Klussenmarkt", href: homeUrl("hoe-werkt-het") }, { label: "Bekijk de actuele status", href: homeUrl("status") }],
  },
  "over-ons": {
    eyebrow: "Over WerkBijOns", heading: "Een helder vertrekpunt voor vakmanschap.",
    intro: "WerkBijOns is een informatief platform in ontwikkeling voor Nederland.",
    paragraphs: [
      "Het platform is bedoeld om informatie over vakgebieden, vakmensen en werkopdrachten op één plek samen te brengen. Een goede match begint met duidelijke informatie en een begrijpelijke indeling.",
      "De openbare profielen, opdrachten en registratie zijn nog niet beschikbaar. De Nederlandse vakgebieden worden beoordeeld voordat ze worden gepubliceerd.",
    ], status: "In ontwikkeling · openbare onderdelen zijn gepauzeerd.",
    links: [{ label: "Voor wie is WerkBijOns?", href: homeUrl("doelgroepen") }, { label: "Stand van zaken", href: homeUrl("status") }],
  },
  contact: {
    eyebrow: "Contact / WerkBijOns", heading: "Contactgegevens zijn nog niet gepubliceerd.",
    intro: "We willen vragen zorgvuldig beantwoorden. Daarvoor is op dit moment nog geen openbaar contactkanaal beschikbaar.",
    paragraphs: [
      "Er is geen telefoonnummer, e-mailadres of contactformulier gepubliceerd. We noemen daarom geen niet-geverifieerde contactgegevens.",
      "Bekijk voor algemene informatie de homepage. Daar staat welke onderdelen in voorbereiding zijn en welke diensten momenteel niet beschikbaar zijn.",
    ], status: "Geen openbaar contactkanaal beschikbaar.",
    links: [{ label: "Terug naar de homepage", href: homeUrl() }, { label: "Over WerkBijOns", href: routeUrl("over-ons") }],
  },
  advertenties: {
    eyebrow: "Advertenties / Vakmensen", heading: "Uitgelichte profielen zijn er nog niet.",
    intro: "Deze pagina is bedoeld voor informatie over uitgelichte vakmensen en advertenties.",
    paragraphs: [
      "Er zijn momenteel geen openbare vakmensenprofielen en dus ook geen profielen om uit te lichten. We tonen geen namen, beoordelingen of voorbeeldadvertenties alsof het echte aanbiedingen zijn.",
      "Advertentiemogelijkheden en bijbehorende informatie zijn nog niet officieel gepubliceerd.",
    ], status: "Geen openbare profielen of actieve advertentiemogelijkheden.",
    links: [{ label: "Vakmensen zoeken", href: routeUrl("vakmensen") }, { label: "Informatie over tarieven", href: routeUrl("tarieven") }],
  },
  webshop: {
    eyebrow: "Webshop / WerkBijOns", heading: "De webshop is nog niet geopend.",
    intro: "Er zijn op dit moment geen producten, prijzen of bestelmogelijkheden beschikbaar.",
    paragraphs: [
      "De webshop is in voorbereiding. Er kunnen via WerkBijOns momenteel geen producten worden bekeken, besteld of betaald.",
      "Zodra er officiële informatie beschikbaar is, wordt deze op deze pagina toegelicht. We tonen geen fictieve producten of prijzen.",
    ], status: "Webshop niet beschikbaar · er zijn geen bestellingen mogelijk.",
    links: [{ label: "Bekijk de homepage", href: homeUrl() }, { label: "Tarieven en informatie", href: routeUrl("tarieven") }],
  },
  inloggen: {
    eyebrow: "Account / Toegang", heading: "Inloggen is nog niet beschikbaar.",
    intro: "De accountomgeving is nog niet actief. Er kan momenteel niet worden ingelogd.",
    paragraphs: [
      "Er zijn nog geen openbare accounts of profielen beschikbaar. Ook het aanmaken of herstellen van een account is niet mogelijk.",
      "We vragen je geen inloggegevens via een ander kanaal te versturen. Bekijk intussen de informatie over het platform en de huidige status.",
    ], status: "Inloggen en accountbeheer zijn gepauzeerd.",
    links: [{ label: "Registratiestatus", href: routeUrl("registratie") }, { label: "Over WerkBijOns", href: routeUrl("over-ons") }],
  },
  registratie: {
    eyebrow: "Registratie / Voor wie?", heading: "Drie perspectieven. Nog geen inschrijving.",
    intro: "WerkBijOns is bedoeld voor vakmensen, werkzoekenden en opdrachtgevers. Openbare registratie is nog niet beschikbaar.",
    paragraphs: [
      "De onderstaande rollen beschrijven voor wie het platform wordt ontwikkeld. Het zijn informatieve kaarten, geen actieve aanmeldroutes.",
    ], status: "Registratie is gepauzeerd · aanmelden is niet mogelijk.",
    links: [{ label: "Bekijk de actuele status", href: homeUrl("status") }],
  },
  tarieven: {
    eyebrow: "Tarieven / Informatie", heading: "Er zijn nog geen prijzen gepubliceerd.",
    intro: "Tariefinformatie wordt nog uitgewerkt. Er zijn geen actieve pakketten of officieel gepubliceerde bedragen.",
    paragraphs: [
      "We noemen geen bedragen zolang die niet officieel zijn vastgesteld. Er zijn op dit moment geen diensten of abonnementen die via deze pagina kunnen worden afgenomen.",
      "Controleer deze pagina opnieuw wanneer WerkBijOns meer informatie publiceert. De beschikbaarheid van openbare profielen en opdrachten blijft afzonderlijk gepauzeerd.",
    ], status: "Geen gepubliceerde tarieven of actieve pakketten.",
    links: [{ label: "Advertentie-informatie", href: routeUrl("advertenties") }, { label: "Stand van zaken", href: homeUrl("status") }],
  },
  privacy: {
    eyebrow: "Privacy / Officiële informatie", heading: "Privacyverklaring nog niet gepubliceerd.",
    intro: "De officiële privacyverklaring en verwerkingsinformatie zijn op dit moment niet gepubliceerd.",
    paragraphs: [
      "Deze pagina bevat geen juridisch bindende privacyvoorwaarden. Er worden hier geen gegevens genoemd over verwerkingsverantwoordelijke, doeleinden, bewaartermijnen, ontvangers of rechten, omdat officiële details ontbreken.",
      "Gebruik geen formulieren om persoonsgegevens in te sturen: publieke registratie en contactformulieren zijn niet beschikbaar.",
    ], status: "Officiële privacydetails zijn niet gepubliceerd.",
    links: [{ label: "Cookiebeleid", href: routeUrl("cookiebeleid") }, { label: "Contactstatus", href: routeUrl("contact") }],
  },
  voorwaarden: {
    eyebrow: "Voorwaarden / Officiële informatie", heading: "Gebruiksvoorwaarden nog niet gepubliceerd.",
    intro: "De officiële gebruiksvoorwaarden zijn op dit moment niet beschikbaar.",
    paragraphs: [
      "Deze pagina geeft geen juridisch advies en stelt geen voorwaarden vast. Officiële details over gebruik, aansprakelijkheid, accountregels of geschillen zijn niet gepubliceerd.",
      "De openbare platformonderdelen en registratie zijn gepauzeerd. Gebruik deze informatieve homepage daarom niet als bevestiging van een actieve dienst.",
    ], status: "Officiële gebruiksvoorwaarden zijn niet gepubliceerd.",
    links: [{ label: "Privacyverklaring", href: routeUrl("privacy") }, { label: "Impressum", href: routeUrl("impressum") }],
  },
  cookiebeleid: {
    eyebrow: "Cookies / Officiële informatie", heading: "Cookiebeleid nog niet gepubliceerd.",
    intro: "Er is nog geen officieel cookiebeleid gepubliceerd.",
    paragraphs: [
      "Deze pagina beschrijft geen niet-geverifieerde cookiecategorieën, bewaartermijnen of toestemmingskeuzes. De officiële details moeten eerst beschikbaar worden gemaakt.",
      "Voor informatie over persoonsgegevens verwijzen we naar de privacyverklaring zodra die officieel is gepubliceerd.",
    ], status: "Officiële cookie-informatie is niet gepubliceerd.",
    links: [{ label: "Privacyverklaring", href: routeUrl("privacy") }, { label: "Contactstatus", href: routeUrl("contact") }],
  },
  impressum: {
    eyebrow: "Impressum / Officiële informatie", heading: "Impressumgegevens nog niet gepubliceerd.",
    intro: "De officiële bedrijfs- en contactgegevens voor het impressum zijn nog niet openbaar beschikbaar.",
    paragraphs: [
      "Omdat geverifieerde gegevens ontbreken, publiceren we hier geen bedrijfsnaam, adres, registratienummer of verantwoordelijke persoon.",
      "Deze informatieve pagina vervangt geen wettelijk vereist impressum. Zodra officiële gegevens zijn vastgesteld, moeten die hier worden gepubliceerd.",
    ], status: "Officiële impressumgegevens zijn niet gepubliceerd.",
    links: [{ label: "Contactstatus", href: routeUrl("contact") }, { label: "Gebruiksvoorwaarden", href: routeUrl("voorwaarden") }],
  },
};

type SearchKind = "vakmensen" | "klussenmarkt" | "werkzoekenden";
function queryCriteria() {
  const params = new URLSearchParams(window.location.search);
  return {
    keyword: params.get("zoekterm") ?? "",
    province: params.get("provincie") ?? "",
    postcode: params.get("postcode") ?? "",
  };
}

function SearchPage({ kind }: { kind: SearchKind }) {
  const isMaster = kind === "vakmensen";
  const isJobs = kind === "klussenmarkt";
  const title = isMaster ? "Zoek een vakmens" : isJobs ? "Zoek een opdracht" : "Zoek werk";
  const description = isMaster
    ? "Stel je zoekvoorkeuren in. Openbare profielen zijn momenteel gepauzeerd."
    : isJobs
      ? "Geef aan welk soort klus je zoekt. Openbare opdrachten worden nog niet getoond."
      : "Zoek naar werk of opdrachten in je omgeving. Openbare vacatures en opdrachten zijn nog niet beschikbaar.";
  const [keyword, setKeyword] = useState(() => queryCriteria().keyword);
  const [province, setProvince] = useState(() => queryCriteria().province);
  const [postcode, setPostcode] = useState(() => queryCriteria().postcode);
  const [applied, setApplied] = useState(() => window.location.search ? queryCriteria() : null);
  useEffect(() => {
    const sync = () => {
      const criteria = queryCriteria();
      setKeyword(criteria.keyword);
      setProvince(criteria.province);
      setPostcode(criteria.postcode);
      setApplied(window.location.search ? criteria : null);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (keyword.trim()) next.set("zoekterm", keyword.trim());
    if (province) next.set("provincie", province);
    if (postcode.trim()) next.set("postcode", postcode.trim().toUpperCase());
    const query = next.toString();
    const url = `${routeUrl(kind)}${query ? `?${query}` : ""}`;
    window.history.pushState({}, "", url);
    setPostcode(postcode.trim().toUpperCase());
    setApplied(query ? { keyword: keyword.trim(), province, postcode: postcode.trim().toUpperCase() } : null);
  }
  function reset() {
    setKeyword("");
    setProvince("");
    setPostcode("");
    setApplied(null);
    window.history.pushState({}, "", routeUrl(kind));
  }

  return (
    <div className="paused-page paused-search-page">
      <div className="paused-page__hero">
        <div className="paused-page__wrap">
          <a className="paused-back" href={homeUrl()}><ArrowLeft size={16} /> Terug naar WerkBijOns</a>
          <div className="paused-search-hero">
            <div>
              <p className="paused-eyebrow">WERKBIJONS / {isMaster ? "VAKMENSEN" : isJobs ? "KLUSSENMARKT" : "WERKZOEKENDEN"}</p>
              <h1>{title}<em> begint hier.</em></h1>
              <p className="paused-lead">{description}</p>
            </div>
            <div className="paused-blueprint" aria-hidden="true">
              <span>01 / ZOEKEN</span>
              {isMaster ? <UserRound /> : isJobs ? <Hammer /> : <BriefcaseBusiness />}
              <b>GOED BEGINT<br />BIJ HELDERE CRITERIA.</b>
            </div>
          </div>
        </div>
      </div>
      <div className="paused-page__wrap paused-search-body">
        <form className="paused-filter" onSubmit={submit}>
          <div className="paused-filter__head">
            <div><span className="paused-icon"><Search size={20} /></span><div><p className="paused-eyebrow">ZOEKCRITERIA</p><h2>{isMaster ? "Wie of wat zoek je?" : isJobs ? "Wat voor opdracht?" : "Waar ben je naar op zoek?"}</h2></div></div>
            <span className="paused-pill"><i /> Zoeken gepauzeerd</span>
          </div>
          <div className="paused-fields">
            <label className="paused-field paused-field--wide" htmlFor={`${kind}-keyword`}>
              <span>{isMaster ? "Vakgebied of trefwoord" : isJobs ? "Soort klus of trefwoord" : "Functie of trefwoord"}</span>
              <div className="paused-input-icon"><Search size={17} /><input id={`${kind}-keyword`} value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder={isMaster ? "Bijvoorbeeld: omschrijving van je zoekvraag" : "Vul een zoekterm in"} /></div>
            </label>
            <label className="paused-field" htmlFor={`${kind}-province`}>
              <span>Provincie</span>
              <div className="paused-input-icon"><MapPin size={17} /><select id={`${kind}-province`} value={province} onChange={(event) => setProvince(event.target.value)}><option value="">Alle provincies</option>{provinces.map((name) => <option key={name} value={name}>{name}</option>)}</select></div>
            </label>
            <label className="paused-field" htmlFor={`${kind}-postcode`}>
              <span>Postcode (optioneel)</span>
              <input id={`${kind}-postcode`} autoComplete="postal-code" maxLength={7} value={postcode} onChange={(event) => setPostcode(event.target.value.toUpperCase().slice(0, 7))} placeholder="Bijv. 1234 AB" />
            </label>
          </div>
          <div className="paused-filter__footer">
            <p>Je voorkeuren worden lokaal in de adresbalk bewaard. Er worden geen resultaten opgehaald zolang openbare plaatsingen gepauzeerd zijn.</p>
            <div><button type="button" className="paused-reset" onClick={reset}><RotateCcw size={15} /> Wissen</button><button className="paused-submit" type="submit">Toon resultaten <ArrowRight size={17} /></button></div>
          </div>
        </form>
        <section className="paused-results" role="status" aria-live="polite">
          <span className="paused-results__mark"><Clock3 size={24} /></span>
          <div><p className="paused-eyebrow">HUIDIGE STATUS · {applied ? "ZOEKCRITERIA BEWAARD" : "OPENBAAR AANBOD"}</p><h2>{isMaster ? "Geen openbare profielen beschikbaar." : isJobs ? "Geen openbare opdrachten beschikbaar." : "Geen openbare werkmogelijkheden beschikbaar."}</h2>
            <p>Er zijn momenteel <strong>0 openbare {isMaster ? "vakmensenprofielen" : isJobs ? "opdrachten" : "vacatures of opdrachten"}</strong>. De publicatie is gepauzeerd, dus ook met deze zoekcriteria zijn er geen resultaten.</p>
            {applied && <div className="paused-applied"><Check size={15} /> Zoekcriteria bewaard in de URL{applied.keyword ? ` · ${applied.keyword}` : ""}{applied.province ? ` · ${applied.province}` : ""}{applied.postcode ? ` · ${applied.postcode}` : ""}</div>}
          </div>
          <a className="paused-text-link" href={homeUrl(isMaster ? "categorieen" : isJobs ? "werkbeurs" : "doelgroepen")}>Meer informatie <ArrowRight size={16} /></a>
        </section>
        <p className="paused-search-footnote">Er worden geen fictieve profielen of opdrachten getoond.</p>
      </div>
    </div>
  );
}

function RegistrationRoles() {
  const roles = [
    { number: "01", title: "Ik ben vakmens", detail: "Voor vakmensen die hun werk en vakgebied onder de aandacht willen brengen.", Icon: Hammer },
    { number: "02", title: "Ik zoek werk", detail: "Voor mensen die zich oriënteren op werkmogelijkheden.", Icon: BriefcaseBusiness },
    { number: "03", title: "Ik heb een opdracht", detail: "Voor opdrachtgevers die een vakmens voor een klus zoeken.", Icon: UsersRound },
  ];
  return <div className="paused-role-grid">{roles.map(({ number, title, detail, Icon }) => <article className="paused-role" key={number}><span>{number} / WERKBIJONS</span><Icon size={23} /><h3>{title}</h3><p>{detail}</p><b><Clock3 size={14} /> Inschrijving niet beschikbaar</b></article>)}</div>;
}

export default function PausedPages({ route }: { route: string }) {
  useEffect(() => {
    document.title = `${routeTitles[route] ?? "Pagina niet gevonden"} — WerkBijOns.eu`;
  }, [route]);
  if (route === "vakmensen" || route === "klussenmarkt" || route === "werkzoekenden") return <SearchPage kind={route} />;
  const copy = pages[route] ?? {
    eyebrow: "WerkBijOns / Informatie", heading: "Deze pagina is nog niet beschikbaar.",
    intro: "De gevraagde pagina is niet gevonden of is nog in voorbereiding.",
    paragraphs: ["WerkBijOns is een informatief platform in ontwikkeling. Openbare profielen, opdrachten en registratie zijn op dit moment niet beschikbaar."],
    status: "Pagina niet beschikbaar.",
    links: [{ label: "Bekijk de homepage", href: homeUrl() }, { label: "Contactstatus", href: routeUrl("contact") }],
  };
  const title = routeTitles[route] ?? "Pagina niet gevonden";
  return (
    <div className="paused-page">
      <div className="paused-page__hero paused-page__hero--compact">
        <div className="paused-page__wrap">
          <a className="paused-back" href={homeUrl()}><ArrowLeft size={16} /> WerkBijOns / Start</a>
          <p className="paused-eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p className="paused-lead">{copy.intro}</p>
        </div>
      </div>
      <div className="paused-page__wrap paused-page__content">
        <nav className="paused-breadcrumb" aria-label="Broodkruimel"><a href={homeUrl()}>Start</a><span>/</span><span aria-current="page">{title}</span></nav>
        <div className="paused-copy-layout">
          <article className="paused-copy">
            <p className="paused-eyebrow">WERKBIJONS / TOELICHTING</p>
            {copy.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {route === "registratie" && <RegistrationRoles />}
            <div className="paused-status"><span><Clock3 size={18} /></span><div><b>Huidige status</b><p>{copy.status}</p></div></div>
            <div className="paused-page-links">{(copy.links ?? []).map((item) => <a key={item.href} href={item.href}>{item.label}<ArrowRight size={16} /></a>)}</div>
          </article>
          <aside className="paused-aside">
            <div className="paused-aside__icon"><ShieldCheck size={25} /></div>
            <p className="paused-eyebrow">GOED OM TE WETEN</p>
            <h2>Helder over wat er wel en niet is.</h2>
            <p>WerkBijOns toont geen fictieve profielen, opdrachten, prijzen of contactgegevens. De Nederlandse inhoud wordt zorgvuldig voorbereid.</p>
            <a href={homeUrl("status")}>Bekijk de platformstatus <ArrowRight size={16} /></a>
          </aside>
        </div>
      </div>
    </div>
  );
}