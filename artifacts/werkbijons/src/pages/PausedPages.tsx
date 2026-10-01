import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Clock3, Hammer, MapPin, RotateCcw, Search, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import categoryCatalog from "@/data/category-catalog.nl.json";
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
  "registratie/vakman": "Registratie vakmens", "registratie/werkzoekende": "Registratie werkzoekende",
  "registratie/opdrachtgever": "Registratie opdrachtgever",
};
const routeUrl = (slug: string) => `${base}${slug}/`;
const homeUrl = (section?: string) => `${base}${section ? `#${section}` : ""}`;

type PageCopy = { intro: string; eyebrow: string; heading: string; paragraphs: string[]; status: string; links?: { label: string; href: string }[] };
const pages: Record<string, PageCopy> = {
  categorieen: {
    eyebrow: "Vakgebieden / Nederland", heading: "Beroepen helder uitgelegd.",
    intro: "De Nederlandse vakgids is beschikbaar met uitgebreide beschrijvingen van beroepen en vakrichtingen.",
    paragraphs: [
      "Bekijk per vakgebied wat het werk kan inhouden, welke vakrichtingen erbij horen en hoe de verschillende beroepen zich tot elkaar verhouden.",
      "De gids is informatief. Openbare vakmensenprofielen, registratie en het plaatsen of bekijken van opdrachten zijn nog gepauzeerd.",
    ], status: "De vakgids is beschikbaar · openbare profielen en opdrachten blijven gepauzeerd.",
    links: [{ label: "Bekijk de vakgids", href: routeUrl("categorieen") }, { label: "Over het platform", href: routeUrl("over-ons") }],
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
      "De vakgids bevat Nederlandse beschrijvingen van beroepen. Openbare profielen, opdrachten en registratie zijn nog niet beschikbaar.",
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
  "registratie/vakman": {
    eyebrow: "Registratie / Vakmens", heading: "Registratie voor vakmensen is gepauzeerd.",
    intro: "De inschrijving voor vakmensen is nog niet beschikbaar.",
    paragraphs: ["Dit profieltype wordt voorbereid. Je kunt je niet aanmelden, een profiel publiceren of je gegevens insturen."],
    status: "Inschrijving voor vakmensen is niet beschikbaar.",
    links: [{ label: "Over WerkBijOns", href: routeUrl("over-ons") }, { label: "Huidige platformstatus", href: homeUrl("status") }],
  },
  "registratie/werkzoekende": {
    eyebrow: "Registratie / Werkzoekende", heading: "Inschrijving als werkzoekende is gepauzeerd.",
    intro: "De inschrijving voor werkzoekenden is nog niet beschikbaar.",
    paragraphs: ["Er zijn geen openbare werkzoekendenprofielen en je kunt op dit moment geen profiel aanmaken of gegevens insturen."],
    status: "Inschrijving voor werkzoekenden is niet beschikbaar.",
    links: [{ label: "Informatie over werken", href: routeUrl("werkzoekenden") }, { label: "Huidige platformstatus", href: homeUrl("status") }],
  },
  "registratie/opdrachtgever": {
    eyebrow: "Registratie / Opdrachtgever", heading: "Inschrijving als opdrachtgever is gepauzeerd.",
    intro: "De inschrijving voor opdrachtgevers is nog niet beschikbaar.",
    paragraphs: ["Op dit moment kun je geen account aanmaken of een opdracht plaatsen."],
    status: "Inschrijving voor opdrachtgevers is niet beschikbaar.",
    links: [{ label: "Informatie over opdrachten", href: routeUrl("klussenmarkt") }, { label: "Huidige platformstatus", href: homeUrl("status") }],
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
type WorkType = "full" | "part" | "occasional" | "side";
type WorkerStatus = "other" | "student" | "retired";
type SearchCriteria = {
  keyword: string;
  province: string;
  postcode: string;
  street: string;
  city: string;
  order: "newest" | "oldest";
  workTypes: WorkType[];
  status: WorkerStatus | "";
  categoryId: string;
  subcategoryId: string;
};
const parents = categoryCatalog.parents.map((parent) => ({ ...parent, id: String(parent.id) }));
const children = categoryCatalog.children.map((child) => ({ ...child, id: String(child.id), parentId: String(child.parentId) }));
const workTypeOptions: { value: WorkType; label: string }[] = [
  { value: "full", label: "Voltijd" },
  { value: "part", label: "Deeltijd" },
  { value: "occasional", label: "Incidenteel werk" },
  { value: "side", label: "Nevenwerkzaamheden" },
];
const workerStatusOptions: { value: WorkerStatus; label: string }[] = [
  { value: "other", label: "Anders" },
  { value: "student", label: "Student" },
  { value: "retired", label: "Gepensioneerd" },
];

function queryCriteria(): SearchCriteria {
  const params = new URLSearchParams(window.location.search);
  const requestedProvince = params.get("provincie") ?? "";
  const requestedWorkTypes = (params.get("workType") ?? "").split(",") as WorkType[];
  const requestedStatus = params.get("workerStatus") ?? "";
  const requestedCategory = params.get("vakgebied") ?? "";
  const requestedSubcategory = params.get("subcategorie") ?? "";
  const categoryId = parents.some((parent) => parent.id === requestedCategory) ? requestedCategory : "";
  const subcategoryId = children.some((child) => child.parentId === categoryId && child.id === requestedSubcategory) ? requestedSubcategory : "";
  return {
    keyword: (params.get("zoekterm") ?? "").slice(0, 120),
    province: provinces.includes(requestedProvince) ? requestedProvince : "",
    postcode: (params.get("postcode") ?? "").slice(0, 7).toUpperCase(),
    street: (params.get("straat") ?? "").slice(0, 120),
    city: (params.get("plaats") ?? "").slice(0, 120),
    order: (params.get("sorteer") === "oldest" ? "oldest" : "newest") as SearchCriteria["order"],
    workTypes: requestedWorkTypes
      .filter((value, index, values) => workTypeOptions.some((option) => option.value === value) && values.indexOf(value) === index),
    status: workerStatusOptions.some((option) => option.value === requestedStatus) ? requestedStatus as WorkerStatus : "",
    categoryId,
    subcategoryId,
  };
}

function SearchPage({ kind }: { kind: SearchKind }) {
  const isMaster = kind === "vakmensen";
  const isJobs = kind === "klussenmarkt";
  const isWorkers = kind === "werkzoekenden";
  const title = isMaster ? "Zoek een vakmens" : isJobs ? "Zoek een opdracht" : "Zoek werk";
  const description = isMaster
    ? "Kies je vakgebied, woonplaats of straat. Openbare profielen zijn momenteel gepauzeerd."
    : isJobs
      ? "Kies een werkgebied en sorteervolgorde. Openbare opdrachten worden momenteel niet getoond."
      : "Stel in waar en in welke vorm je werk zoekt. Er zijn nog geen goedgekeurde profielen om te tonen.";
  const [filters, setFilters] = useState<SearchCriteria>(queryCriteria);
  const [applied, setApplied] = useState(() => window.location.search ? queryCriteria() : null);
  useEffect(() => {
    const sync = () => {
      const criteria = queryCriteria();
      setFilters(criteria);
      setApplied(window.location.search ? criteria : null);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const selectedConditions = applied ? [
    ...(applied.categoryId ? [`Vakgebied: ${parents.find((parent) => parent.id === applied.categoryId)?.name}`] : []),
    ...(applied.subcategoryId ? [`Vakrichting: ${children.find((child) => child.id === applied.subcategoryId)?.name}`] : []),
    ...(applied.keyword ? [`Zoekterm: ${applied.keyword}`] : []),
    ...(applied.province ? [`Provincie: ${applied.province}`] : []),
    ...(applied.postcode ? [`Postcode: ${applied.postcode}`] : []),
    ...(isMaster && applied.street ? [`Straat: ${applied.street}`] : []),
    ...(isJobs && applied.city ? [`Plaats: ${applied.city}`] : []),
    ...(isJobs ? [`Volgorde: ${applied.order === "newest" ? "nieuwste eerst" : "oudste eerst"}`] : []),
    ...(isWorkers ? applied.workTypes.map((type) => `Werkvorm: ${workTypeOptions.find((option) => option.value === type)?.label}`) : []),
    ...(isWorkers && applied.status ? [`Status: ${workerStatusOptions.find((option) => option.value === applied.status)?.label}`] : []),
  ] : [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (filters.keyword.trim()) next.set("zoekterm", filters.keyword.trim());
    if (filters.province) next.set("provincie", filters.province);
    if (filters.categoryId) next.set("vakgebied", filters.categoryId);
    if (filters.subcategoryId) next.set("subcategorie", filters.subcategoryId);
    if (filters.postcode.trim()) next.set("postcode", filters.postcode.trim().toUpperCase());
    if (isMaster && filters.street.trim()) next.set("straat", filters.street.trim());
    if (isJobs) {
      if (filters.city.trim()) next.set("plaats", filters.city.trim());
      next.set("sorteer", filters.order);
    }
    if (isWorkers && filters.workTypes.length) next.set("workType", filters.workTypes.join(","));
    if (isWorkers && filters.status) next.set("workerStatus", filters.status);
    const query = next.toString();
    const normalized = { ...filters, keyword: filters.keyword.trim(), postcode: filters.postcode.trim().toUpperCase() };
    const url = `${routeUrl(kind)}${query ? `?${query}` : ""}`;
    window.history.pushState({}, "", url);
    setFilters(normalized);
    setApplied(normalized);
  }
  function reset() {
    const empty: SearchCriteria = { keyword: "", province: "", postcode: "", street: "", city: "", order: "newest", workTypes: [], status: "", categoryId: "", subcategoryId: "" };
    setFilters(empty);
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
        <form className="paused-filter" onSubmit={submit} data-testid={`form-paused-search-${kind}`}>
          <div className="paused-filter__head">
            <div><span className="paused-icon"><Search size={20} /></span><div><p className="paused-eyebrow">ZOEKCRITERIA</p><h2>{isMaster ? "Wie of wat zoek je?" : isJobs ? "Wat voor opdracht?" : "Waar ben je naar op zoek?"}</h2></div></div>
            <span className="paused-pill"><i /> Zoeken gepauzeerd</span>
          </div>
          <div className="paused-fields">
            {(isMaster || isJobs) && (
              <fieldset className="paused-category-filters" data-testid="status-category-filters-informational">
                <legend>De vakgids is beschikbaar. Je kunt voorkeuren bewaren; er worden geen plaatsingen doorzocht.</legend>
                <div>
                  <label className="paused-field" htmlFor={`${kind}-category`}><span>Vakgebied</span><select id={`${kind}-category`} value={filters.categoryId} onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value, subcategoryId: "" }))} data-testid="select-category-filter"><option value="">Alle vakgebieden</option>{parents.map((parent) => <option key={parent.id} value={parent.id}>{parent.name}</option>)}</select></label>
                  <label className="paused-field" htmlFor={`${kind}-subcategory`}><span>Vakrichting</span><select id={`${kind}-subcategory`} value={filters.subcategoryId} disabled={!filters.categoryId} onChange={(event) => setFilters((current) => ({ ...current, subcategoryId: event.target.value }))} data-testid="select-subcategory-filter"><option value="">Alle vakrichtingen</option>{children.filter((child) => child.parentId === filters.categoryId).map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
                </div>
              </fieldset>
            )}
            {isWorkers && (
              <div className="paused-worker-options">
                <fieldset className="paused-category-filters" data-testid="status-worker-category-filters-informational">
                  <legend>De vakgids is beschikbaar. Je kunt voorkeuren bewaren; er worden geen profielen doorzocht.</legend>
                  <div>
                    <label className="paused-field" htmlFor="werkzoekenden-category"><span>Vakgebied</span><select id="werkzoekenden-category" value={filters.categoryId} onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value, subcategoryId: "" }))} data-testid="select-category-filter"><option value="">Alle vakgebieden</option>{parents.map((parent) => <option key={parent.id} value={parent.id}>{parent.name}</option>)}</select></label>
                    <label className="paused-field" htmlFor="werkzoekenden-subcategory"><span>Vakrichting</span><select id="werkzoekenden-subcategory" value={filters.subcategoryId} disabled={!filters.categoryId} onChange={(event) => setFilters((current) => ({ ...current, subcategoryId: event.target.value }))} data-testid="select-subcategory-filter"><option value="">Alle vakrichtingen</option>{children.filter((child) => child.parentId === filters.categoryId).map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
                  </div>
                </fieldset>
                <fieldset className="paused-work-type" data-testid="fieldset-worker-work-types">
                  <legend>Werkvorm</legend>
                  {workTypeOptions.map((option) => <label key={option.value}><input type="checkbox" checked={filters.workTypes.includes(option.value)} onChange={(event) => setFilters((current) => ({ ...current, workTypes: event.target.checked ? [...current.workTypes, option.value] : current.workTypes.filter((type) => type !== option.value) }))} data-testid={`checkbox-worktype-${option.value}`} />{option.label}</label>)}
                </fieldset>
                <label className="paused-field" htmlFor="werkzoekenden-status"><span>Profielstatus</span>
                  <select id="werkzoekenden-status" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value as WorkerStatus | "" }))} aria-describedby="worker-status-paused" data-testid="select-worker-status">
                    <option value="">Alle statussen</option>
                    {workerStatusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
                <label className="paused-field" htmlFor="werkzoekenden-country"><span>Beschikbaar land</span>
                  <select id="werkzoekenden-country" value="Nederland" disabled aria-describedby="worker-country-fixed" data-testid="select-worker-country">
                    <option>Nederland</option>
                  </select>
                </label>
                <span id="worker-status-paused" className="sr-only">Het bewaren van filters haalt geen profielen op; de openbare inhoud is gepauzeerd.</span>
                <span id="worker-country-fixed" className="sr-only">WerkBijOns is voor Nederland. Er zijn geen andere landen geconfigureerd voor deze markt.</span>
              </div>
            )}
            <label className="paused-field paused-field--wide" htmlFor={`${kind}-keyword`}>
              <span>{isMaster ? "Vakgebied of trefwoord" : isJobs ? "Soort opdracht of trefwoord" : "Trefwoord"}</span>
              <div className="paused-input-icon"><Search size={17} aria-hidden="true" /><input type="search" id={`${kind}-keyword`} maxLength={120} value={filters.keyword} onChange={(event) => setFilters((current) => ({ ...current, keyword: event.target.value }))} placeholder={isMaster ? "Bijvoorbeeld: schilderwerk" : isJobs ? "Bijvoorbeeld: renovatie" : "Bijvoorbeeld: techniek"} data-testid={`input-search-${kind}`} /></div>
            </label>
            <label className="paused-field" htmlFor={`${kind}-province`}>
              <span>Provincie</span>
              <div className="paused-input-icon"><MapPin size={17} aria-hidden="true" /><select id={`${kind}-province`} value={filters.province} onChange={(event) => setFilters((current) => ({ ...current, province: event.target.value }))} data-testid={`select-province-${kind}`}><option value="">Alle provincies</option>{provinces.map((name) => <option key={name} value={name}>{name}</option>)}</select></div>
            </label>
            {(isMaster || isWorkers) && (
              <label className="paused-field" htmlFor={`${kind}-postcode`}><span>Postcode (optioneel)</span>
                <input id={`${kind}-postcode`} autoComplete="postal-code" maxLength={7} value={filters.postcode} onChange={(event) => setFilters((current) => ({ ...current, postcode: event.target.value.toUpperCase().slice(0, 7) }))} placeholder="Bijv. 1234 AB" data-testid={`input-postcode-${kind}`} />
              </label>
            )}
            {isMaster && (
              <label className="paused-field" htmlFor="vakmensen-street"><span>Straatnaam</span>
                <input id="vakmensen-street" autoComplete="street-address" maxLength={120} value={filters.street} onChange={(event) => setFilters((current) => ({ ...current, street: event.target.value }))} placeholder="Optioneel" data-testid="input-street-vakmensen" />
              </label>
            )}
            {isJobs && (
              <>
                <label className="paused-field" htmlFor="klussenmarkt-city"><span>Plaats</span>
                  <input id="klussenmarkt-city" autoComplete="address-level2" maxLength={120} value={filters.city} onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))} placeholder="Bijvoorbeeld: Amsterdam" data-testid="input-city-klussenmarkt" />
                </label>
                <label className="paused-field" htmlFor="klussenmarkt-order"><span>Volgorde</span>
                  <select id="klussenmarkt-order" value={filters.order} onChange={(event) => setFilters((current) => ({ ...current, order: event.target.value as SearchCriteria["order"] }))} data-testid="select-order-klussenmarkt">
                    <option value="newest">Nieuwste eerst</option>
                    <option value="oldest">Oudste eerst</option>
                  </select>
                </label>
              </>
            )}
          </div>
          <div className="paused-filter__footer">
            <p>De filters bewaren alleen zoekvoorkeuren. Er worden geen profielen of opdrachten opgehaald zolang openbare plaatsingen gepauzeerd zijn.</p>
            <div><button type="button" className="paused-reset" onClick={reset} data-testid={`button-reset-${kind}`}><RotateCcw size={15} aria-hidden="true" /> Filters wissen</button><button className="paused-submit" type="submit" data-testid={`button-apply-${kind}`}>Bewaar zoekvoorkeuren <ArrowRight size={17} aria-hidden="true" /></button></div>
          </div>
        </form>
        <section className="paused-results" role="status" aria-live="polite" data-testid={`status-paused-search-${kind}`}>
          <span className="paused-results__mark"><Clock3 size={24} /></span>
          <div><p className="paused-eyebrow">HUIDIGE STATUS · {applied ? "ZOEKVOORKEUREN BEWAARD" : "OPENBAAR AANBOD"}</p><h2>{isMaster ? "Geen openbare profielen beschikbaar." : isJobs ? "Geen openbare opdrachten beschikbaar." : "Geen openbare werkmogelijkheden beschikbaar."}</h2>
            <p>Er zijn momenteel <strong>0 openbare {isMaster ? "vakmensenprofielen" : isJobs ? "opdrachten" : "vacatures of opdrachten"}</strong>. De vakgids is beschikbaar, maar er zijn nog geen openbare plaatsingen om op basis van de gekozen voorkeuren te tonen.</p>
            {applied && selectedConditions.length > 0 && <div className="paused-applied" data-testid={`list-selected-filters-${kind}`}><Check size={15} aria-hidden="true" />{selectedConditions.map((condition) => <span key={condition}>{condition}</span>)}</div>}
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
    { number: "01", title: "Ik ben vakmens", detail: "Voor vakmensen die hun werk en vakgebied onder de aandacht willen brengen.", Icon: Hammer, href: routeUrl("registratie/vakman") },
    { number: "02", title: "Ik zoek werk", detail: "Voor mensen die zich oriënteren op werkmogelijkheden.", Icon: BriefcaseBusiness, href: routeUrl("registratie/werkzoekende") },
    { number: "03", title: "Ik heb een opdracht", detail: "Voor opdrachtgevers die een vakmens voor een klus zoeken.", Icon: UsersRound, href: routeUrl("registratie/opdrachtgever") },
  ];
  return <div className="paused-role-grid" aria-label="Doelgroep van registratie">{roles.map(({ number, title, detail, Icon, href }) => <a className="paused-role" href={href} key={number} data-testid={`link-register-role-${number}`}><span>{number} / WERKBIJONS</span><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{detail}</p><b><Clock3 size={14} aria-hidden="true" /> Inschrijving niet beschikbaar <ArrowRight size={14} aria-hidden="true" /></b></a>)}</div>;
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