import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Boxes, BriefcaseBusiness, Building2, CalendarDays, CarFront, Check, ChevronDown, ChevronRight, CircleDollarSign, Clock3, FileText, Hammer, House, Mail, MapPin, Megaphone, PackageSearch, Phone, RotateCcw, Search, Shield, ShieldCheck, ShoppingBag, Sparkles, UserRound, UsersRound, Wrench } from "lucide-react";
import categoryCatalog from "@/data/category-catalog.nl.json";
import { AdContactPage, CommunityRulesPage, DutchAboutSections, DutchRates, DutchRoleRegistration, TyreArticleArchive, TyreChangeArticle } from "@/pages/DutchParityContent";
import "./PausedPages.css";

const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const provinces = [
  "Drenthe", "Flevoland", "Friesland", "Gelderland", "Groningen", "Limburg",
  "Noord-Brabant", "Noord-Holland", "Overijssel", "Utrecht", "Zeeland", "Zuid-Holland",
];
const routeTitles: Record<string, string> = {
  categorieen: "Categorieën", vakmensen: "Vakmensen", klussenmarkt: "Klussenmarkt",
  werkzoekenden: "Werkzoekenden", tips: "Tips en informatie", "over-ons": "Over WerkBijOns",
  contact: "Contact", advertenties: "Advertenties van vakmensen", webshop: "Online marktplaats en verhuur", inloggen: "Inloggen",
  registratie: "Registratie", tarieven: "Tarieven", privacy: "Privacyverklaring",
  voorwaarden: "Gebruiksvoorwaarden", cookiebeleid: "Cookiebeleid", impressum: "Impressum",
  "registratie/vakman": "Registratie vakmens", "registratie/werkzoekende": "Registratie werkzoekende",
  "registratie/opdrachtgever": "Registratie opdrachtgever",
  "advertenties/contact": "Advertentiecontact",
  "advertenties/communityregels": "Prikbordregels",
  "tips/wielen-wisselen": "Zelf wielen wisselen",
};
const routeUrl = (slug: string) => `${base}${slug}/`;
const homeUrl = (section?: string) => `${base}${section ? `#${section}` : ""}`;
const safeDecode = (value: string) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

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
    eyebrow: "Advertenties / Vakmensen", heading: "Een plek voor werk en vakgenoten.",
    intro: "Verken rubrieken voor professioneel contact, verblijf, evenementen en gereedschap.",
    paragraphs: [
      "De rubrieken bieden ruimte voor werk, teamvorming, verblijf, vakbijeenkomsten en gereedschap. Er zijn geen Nederlandse advertenties gepubliceerd.",
      "We tonen geen namen, beoordelingen of voorbeeldadvertenties alsof het echte aanbiedingen zijn. Informatie over plaatsingsmogelijkheden en tarieven volgt pas na officiële publicatie.",
    ], status: "Er zijn geen openbare advertenties of actieve plaatsingsmogelijkheden.",
    links: [{ label: "De Klussenmarkt", href: routeUrl("klussenmarkt") }, { label: "Informatie over tarieven", href: routeUrl("tarieven") }],
  },
  webshop: {
    eyebrow: "Online marktplaats en verhuur / WerkBijOns", heading: "De online marktplaats en verhuur zijn nog niet geopend.",
    intro: "Er zijn op dit moment geen producten, prijzen of bestelmogelijkheden beschikbaar.",
    paragraphs: [
      "De online marktplaats en verhuur zijn in voorbereiding. Via WerkBijOns kunnen momenteel geen producten worden bekeken, besteld of betaald.",
      "Zodra er officiële informatie beschikbaar is, wordt deze op deze pagina toegelicht. We tonen geen fictieve producten of prijzen.",
    ], status: "Online marktplaats en verhuur niet beschikbaar · er zijn geen bestellingen mogelijk.",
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
  "advertenties/contact": {
    eyebrow: "Advertenties / Contact", heading: "Contact over een advertentie.",
    intro: "Er is nog geen openbaar advertentiecontactkanaal of inzendformulier beschikbaar.",
    paragraphs: ["Advertenties en inzendingen worden momenteel niet aangenomen. Er zijn geen geverifieerde Nederlandse contactgegevens gepubliceerd."],
    status: "Advertentiecontact en inzendingen zijn niet beschikbaar.",
    links: [{ label: "Terug naar het prikbord", href: routeUrl("advertenties") }, { label: "Prikbordregels", href: routeUrl("advertenties/communityregels") }],
  },
  "advertenties/communityregels": {
    eyebrow: "Advertenties / Richtlijnen", heading: "Duidelijke regels voor een toekomstig prikbord.",
    intro: "Informatieve richtlijnen in voorbereiding; dit is geen officieel vastgestelde gebruiksvoorwaarde.",
    paragraphs: ["Het prikbord en de inzendmogelijkheden zijn gepauzeerd. Definitieve regels vereisen operatorgoedkeuring en publicatie."],
    status: "Informatieve richtlijnen; geen actieve advertentiedienst.",
    links: [{ label: "Terug naar het prikbord", href: routeUrl("advertenties") }, { label: "Advertentiecontact", href: routeUrl("advertenties/contact") }],
  },
};

type SearchKind = "vakmensen" | "klussenmarkt" | "werkzoekenden";
type WorkType = "full" | "part" | "occasional" | "side";
type WorkerStatus = "other" | "student" | "retired";
type SearchCriteria = {
  keyword: string;
  province: string;
  postcode: string;
  city: string;
  order: "newest" | "oldest";
  workTypes: WorkType[];
  status: WorkerStatus | "";
  categoryId: string;
  subcategoryId: string;
  subcategoryParentId: string;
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
  const parentHint = categoryId || params.get("vakrichtingParent") || "";
  const child = children.find((item) => item.id === requestedSubcategory && (!parentHint || item.parentId === parentHint));
  const subcategoryId = child?.id ?? "";
  return {
    keyword: (params.get("zoekterm") ?? "").slice(0, 120),
    province: provinces.includes(requestedProvince) ? requestedProvince : "",
    postcode: (params.get("postcode") ?? "").slice(0, 7).toUpperCase(),
    city: (params.get("plaats") ?? "").slice(0, 120),
    order: (params.get("sorteer") === "oldest" ? "oldest" : "newest") as SearchCriteria["order"],
    workTypes: requestedWorkTypes
      .filter((value, index, values) => workTypeOptions.some((option) => option.value === value) && values.indexOf(value) === index),
    status: workerStatusOptions.some((option) => option.value === requestedStatus) ? requestedStatus as WorkerStatus : "",
    categoryId,
    subcategoryId,
    subcategoryParentId: child?.parentId ?? "",
  };
}

function SearchPage({ kind }: { kind: SearchKind }) {
  const isMaster = kind === "vakmensen";
  const isJobs = kind === "klussenmarkt";
  const isWorkers = kind === "werkzoekenden";
  const title = isMaster ? "Zoek een vakmens" : isJobs ? "Zoek een opdracht" : "Zoek werkzoekenden";
  const description = isMaster
    ? "Kies een vakrichting, met of zonder vakgebied, en zoek op regio. Openbare profielen zijn momenteel gepauzeerd."
    : isJobs
      ? "Kies een werkgebied en sorteervolgorde. Openbare opdrachten worden momenteel niet getoond."
      : "Zoek werkzoekenden op vakgebied, regio en gewenste werkvorm. Openbare werkzoekendenprofielen zijn momenteel gepauzeerd.";
  const [filters, setFilters] = useState<SearchCriteria>(queryCriteria);
  const [applied, setApplied] = useState(() => window.location.search ? queryCriteria() : null);
  useEffect(() => {
    if (!isMaster) return;
    const url = new URL(window.location.href);
    ["vakgebied", "subcategorie", "vakrichtingParent", "straat"].forEach((key) => url.searchParams.delete(key));
    if (filters.categoryId) url.searchParams.set("vakgebied", filters.categoryId);
    if (filters.subcategoryId) {
      url.searchParams.set("subcategorie", filters.subcategoryId);
      url.searchParams.set("vakrichtingParent", filters.subcategoryParentId);
    }
    window.history.replaceState(window.history.state, "", url);
  }, [isMaster, filters.categoryId, filters.subcategoryId, filters.subcategoryParentId]);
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
    ...(applied.subcategoryId ? [`Vakrichting: ${children.find((child) => child.id === applied.subcategoryId && child.parentId === applied.subcategoryParentId)?.name}`] : []),
    ...(applied.keyword ? [`Zoekterm: ${applied.keyword}`] : []),
    ...(applied.province ? [`Provincie: ${applied.province}`] : []),
    ...(applied.postcode ? [`Postcode: ${applied.postcode}`] : []),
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
    if (filters.subcategoryId) {
      next.set("subcategorie", filters.subcategoryId);
      next.set("vakrichtingParent", filters.subcategoryParentId);
    }
    if (filters.postcode.trim()) next.set("postcode", filters.postcode.trim().toUpperCase());
    if (isJobs) {
      if (filters.city.trim()) next.set("plaats", filters.city.trim());
      next.set("sorteer", filters.order);
    }
    if (isWorkers && filters.workTypes.length) next.set("workType", filters.workTypes.join(","));
    if (isWorkers && filters.status) next.set("workerStatus", filters.status);
    const query = next.toString();
    const normalized = { ...filters, keyword: filters.keyword.trim(), postcode: filters.postcode.trim().toUpperCase() };
    const url = `${routeUrl(kind)}${query ? `?${query}` : ""}`;
    window.history.replaceState(window.history.state, "", url);
    setFilters(normalized);
    setApplied(normalized);
  }
  function reset() {
    const empty: SearchCriteria = { keyword: "", province: "", postcode: "", city: "", order: "newest", workTypes: [], status: "", categoryId: "", subcategoryId: "", subcategoryParentId: "" };
    setFilters(empty);
    setApplied(null);
    window.history.replaceState(window.history.state, "", routeUrl(kind));
  }

  return (
    <div className="paused-page paused-search-page">
      {isJobs && <SearchInformationGuide kind="job" />}
      <div className="paused-page__hero">
        <div className="paused-page__wrap">
          <nav className="paused-hero-breadcrumb" aria-label="Broodkruimel"><a href={homeUrl()}>Start</a><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{routeTitles[kind]}</span></nav>
          <div className="paused-search-hero">
            <div>
              <p className="paused-eyebrow">WERKBIJONS / {isMaster ? "VAKMENSEN" : isJobs ? "KLUSSENMARKT" : "WERKZOEKENDEN"}</p>
              <h1>{title}<em> begint hier.</em></h1>
              <p className="paused-lead">{description}</p>
            </div>
            <div className="paused-blueprint" aria-hidden="true">
              <span>01 / ZOEKEN</span>
              {isMaster ? <UserRound /> : isJobs ? <Hammer /> : <BriefcaseBusiness />}
              <b>{isWorkers ? <>VIND VAKMENSEN<br />DIE WERK ZOEKEN.</> : <>GOED BEGINT<br />BIJ HELDERE CRITERIA.</>}</b>
            </div>
          </div>
        </div>
      </div>
      <div className="paused-page__wrap paused-search-body">
        <form className="paused-filter" onSubmit={submit} data-testid={`form-paused-search-${kind}`} data-independent-master-filter={isMaster ? "true" : undefined}>
          <div className="paused-filter__head">
            <div><span className="paused-icon"><Search size={20} /></span><div><p className="paused-eyebrow">ZOEKCRITERIA</p><h2>{isMaster ? "Wie of wat zoek je?" : isJobs ? "Wat voor opdracht?" : "Welke werkzoekende past?"}</h2></div></div>
            <span className="paused-pill"><i /> Zoeken gepauzeerd</span>
          </div>
          <div className="paused-fields">
            {(isMaster || isJobs) && (
              <fieldset className="paused-category-filters" data-testid="status-category-filters-informational">
                <legend>De vakgids is beschikbaar. Je kunt voorkeuren bewaren; er worden geen plaatsingen doorzocht.</legend>
                <div>
                  <label className="paused-field" htmlFor={`${kind}-category`}><span>Vakgebied</span><select id={`${kind}-category`} value={filters.categoryId} onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value, subcategoryId: current.subcategoryParentId === event.target.value || !event.target.value ? current.subcategoryId : "", subcategoryParentId: current.subcategoryParentId === event.target.value || !event.target.value ? current.subcategoryParentId : "" }))} data-testid="select-category-filter"><option value="">Alle vakgebieden</option>{parents.map((parent) => <option key={parent.id} value={parent.id}>{parent.name}</option>)}</select></label>
                  <label className="paused-field" htmlFor={`${kind}-subcategory`}><span>Vakrichting</span><select id={`${kind}-subcategory`} value={filters.subcategoryId ? `${filters.subcategoryParentId}:${filters.subcategoryId}` : ""} onChange={(event) => { const chosen = children.find((child) => `${child.parentId}:${child.id}` === event.target.value && (!filters.categoryId || child.parentId === filters.categoryId)); setFilters((current) => ({ ...current, subcategoryId: chosen?.id ?? "", subcategoryParentId: chosen?.parentId ?? "" })); }} data-testid="select-subcategory-filter"><option value="">Alle vakrichtingen</option>{children.filter((child) => !filters.categoryId || child.parentId === filters.categoryId).map((child) => <option key={`${child.parentId}:${child.id}`} value={`${child.parentId}:${child.id}`}>{child.name}{!filters.categoryId ? ` — ${parents.find((parent) => parent.id === child.parentId)?.name ?? ""}` : ""}</option>)}</select></label>
                </div>
              </fieldset>
            )}
            {isWorkers && (
              <div className="paused-worker-options">
                <fieldset className="paused-category-filters" data-testid="status-worker-category-filters-informational">
                  <legend>De vakgids is beschikbaar. Je kunt voorkeuren bewaren; er worden geen werkzoekendenprofielen doorzocht.</legend>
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
              <span>{isMaster ? "Vakgebied of trefwoord" : isJobs ? "Soort opdracht of trefwoord" : "Vakgebied of trefwoord"}</span>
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
          <div><p className="paused-eyebrow">HUIDIGE STATUS · {applied ? "ZOEKVOORKEUREN BEWAARD" : "OPENBAAR AANBOD"}</p><h2>{isMaster ? "Geen openbare vakmensenprofielen beschikbaar." : isJobs ? "Geen openbare opdrachten beschikbaar." : "Geen openbare werkzoekendenprofielen beschikbaar."}</h2>
            <p>Er zijn momenteel <strong>0 openbare {isMaster ? "vakmensenprofielen" : isJobs ? "opdrachten" : "werkzoekendenprofielen"}</strong>. De vakgids is beschikbaar, maar er zijn geen openbare gegevens om op basis van de gekozen voorkeuren te tonen.</p>
            {applied && selectedConditions.length > 0 && <div className="paused-applied" data-testid={`list-selected-filters-${kind}`}><Check size={15} aria-hidden="true" />{selectedConditions.map((condition) => <span key={condition}>{condition}</span>)}</div>}
          </div>
          <a className="paused-text-link" href={homeUrl(isMaster ? "categorieen" : isJobs ? "werkbeurs" : "doelgroepen")}>Meer informatie <ArrowRight size={16} /></a>
        </section>
        {isMaster && <SearchInformationGuide kind="master" />}
        {isWorkers && <SearchInformationGuide kind="worker" />}
        <p className="paused-search-footnote">Er worden geen fictieve profielen of opdrachten getoond.</p>
        <section className="paused-search-context" aria-labelledby="paused-search-context-title">
          <div><p className="paused-eyebrow">VERDER OP WERKBIJONS</p><h2 id="paused-search-context-title">Andere informatie die je kan helpen.</h2></div>
          <a href={routeUrl("categorieen")}><span><Wrench size={19} aria-hidden="true" /></span><b>Bekijk de vakgids</b><small>Verken beroepen en vakrichtingen</small><ArrowRight size={15} aria-hidden="true" /></a>
          <a href={routeUrl("tips")}><span><FileText size={19} aria-hidden="true" /></span><b>Tips en informatie</b><small>Lees de platformuitleg</small><ArrowRight size={15} aria-hidden="true" /></a>
          <a href={routeUrl("registratie")}><span><UsersRound size={19} aria-hidden="true" /></span><b>Voor wie is WerkBijOns?</b><small>Bekijk de drie perspectieven</small><ArrowRight size={15} aria-hidden="true" /></a>
        </section>
      </div>
    </div>
  );
}

function SearchInformationGuide({ kind }: { kind: "job" | "master" | "worker" }) {
  const slides = kind === "job"
    ? [
      { title: "Een opdracht omschrijven", text: "Een opdrachtgever zou de werkzaamheden en het gewenste vakgebied duidelijk beschrijven.", image: "job-steps.svg", alt: "Schematische stappen van een opdracht" },
      { title: "Passende vakmensen vinden", text: "Vakgebied en locatie kunnen helpen om een opdracht bij het juiste werk te laten aansluiten.", image: "job-privacy.svg", alt: "Schematische informatie over een opdracht" },
      { title: "Afspraken rechtstreeks maken", text: "De prijs en uitvoering zouden opdrachtgever en vakmens onderling afspreken; er zijn geen opdrachten gepubliceerd.", image: "job-steps.svg", alt: "Schematische weergave van het proces" },
    ]
    : kind === "worker"
      ? [
      { title: "Zoek een werkzoekende", text: "Werkgevers kunnen straks profielen verkennen op vakgebied, ervaring en regio. Openbaar zoeken is gepauzeerd.", image: "worker-profile.svg", alt: "Schematische werkzoekendenprofielkaart" },
      { title: "Kies passende criteria", text: "Vakgebied, gewenste werkvorm en regio helpen profielen te vinden die bij het werk passen.", image: "worker-path.svg", alt: "Schematische route door zoekcriteria" },
      { title: "Bekijk beschikbare profielen", text: "Er zijn nu geen openbare werkzoekendenprofielen; deze gids haalt geen gegevens op.", image: "worker-profile.svg", alt: "Schematische profielweergave" },
      ]
      : [
        { title: "Een vakprofiel opbouwen", text: "Een vakmens zou werk, vakgebied en ervaring in een profiel kunnen samenbrengen.", image: "worker-profile.svg", alt: "Schematische profielkaart" },
        { title: "Een vakgebied kiezen", text: "De Nederlandse vakgids beschrijft beroepen en onderliggende vakrichtingen.", image: "worker-path.svg", alt: "Schematische gidsroute" },
        { title: "Profiel zichtbaar maken", text: "Openbare profielen en registratie zijn gepauzeerd; de illustratie is geen echt profiel.", image: "worker-profile.svg", alt: "Illustratieve, niet-actieve profielweergave" },
      ];
  const [active, setActive] = useState(0);
  const current = slides[active];
  return (
    <section className={`paused-information-guide paused-information-guide--${kind}`} aria-label={kind === "job" ? "Uitleg over de Klussenmarkt" : kind === "worker" ? "Werkzoekenden zoeken" : "Uitleg over het vakmensenprofiel"}>
      <div className="paused-information-guide__art">
        <img src={`${base}images/information-hub/${current.image}`} alt={current.alt} />
        <span>0{active + 1} / 0{slides.length}</span>
      </div>
      <div className="paused-information-guide__copy">
        <p className="paused-eyebrow">WERKBIJONS / {kind === "job" ? "KLUSSENMARKT" : kind === "worker" ? "WERKZOEKENDEN" : "VAKMENSEN"}</p>
        <h2>{current.title}</h2>
        <p>{current.text}</p>
        <strong className="paused-guide-notice">Informatieve gids · geen inzending of registratie</strong>
        <div className="paused-information-guide__controls">
          <div role="group" aria-label="Kies een stap">
            {slides.map((slide, index) => (
              <button key={slide.title} type="button" aria-label={`Stap ${index + 1}: ${slide.title}`} aria-current={active === index ? "step" : undefined} onClick={() => setActive(index)}>{String(index + 1).padStart(2, "0")}</button>
            ))}
          </div>
          <div>
            <button type="button" disabled={active === 0} onClick={() => setActive((step) => Math.max(0, step - 1))}>Vorige stap</button>
            <button type="button" disabled={active === slides.length - 1} onClick={() => setActive((step) => Math.min(slides.length - 1, step + 1))}>Volgende stap <ArrowRight size={14} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function RegistrationRoles() {
  const roles = [
    { number: "01", title: "Ik ben vakmens", detail: "Voor vakmensen die hun werk en vakgebied onder de aandacht willen brengen.", Icon: Hammer, href: routeUrl("registratie/vakman") },
    { number: "02", title: "Ik ben werkzoekende", detail: "Voor mensen die hun profiel voor werkgevers willen presenteren.", Icon: BriefcaseBusiness, href: routeUrl("registratie/werkzoekende") },
    { number: "03", title: "Ik heb een opdracht", detail: "Voor opdrachtgevers die een vakmens voor een klus zoeken.", Icon: UsersRound, href: routeUrl("registratie/opdrachtgever") },
  ];
  return <div className="paused-role-grid" aria-label="Doelgroep van registratie">{roles.map(({ number, title, detail, Icon, href }) => <a className="paused-role" href={href} key={number} data-testid={`link-register-role-${number}`}><span>{number} / WERKBIJONS</span><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{detail}</p><b><Clock3 size={14} aria-hidden="true" /> Inschrijving niet beschikbaar <ArrowRight size={14} aria-hidden="true" /></b></a>)}</div>;
}

function TipsArchive() {
  return <section className="paused-route-section paused-editorial" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading">
      <div><p className="paused-eyebrow">TIPS EN TRUCS / VAKKENNIS</p><h2 id="route-supplement-title">Praktische kennis op één plek.</h2><p>Nieuwe artikelen verschijnen hier zodra ze in het Nederlandse archief zijn gepubliceerd.</p></div>
      <span className="paused-count">0 <small>artikelen</small></span>
    </div>
    <div className="paused-articles-empty" role="status"><span><BookOpen size={27} aria-hidden="true" /></span><h3>Er zijn nog geen artikelen gepubliceerd.</h3><p>Nieuwe tips verschijnen hier zodra ze worden gepubliceerd. Tot die tijd tonen we geen voorbeeldteksten, titels of auteurs.</p></div>
  </section>;
}

const adCategories = [
  { key: "team", number: "01", label: "Team & werk", prompt: "Vind mensen voor je volgende project.", description: "Voor werk, een team of professioneel contact.", Icon: UsersRound },
  { key: "accommodation", number: "02", label: "Verblijf", prompt: "Een fijne plek na een werkdag.", description: "Aanbod of vraag naar verblijf voor werk.", Icon: MapPin },
  { key: "events", number: "03", label: "Evenementen", prompt: "Nieuwe vakgesprekken beginnen hier.", description: "Voor bijeenkomsten, trainingen en evenementen.", Icon: CalendarDays },
  { key: "tools", number: "04", label: "Gereedschap", prompt: "Goed gereedschap vindt zijn weg.", description: "Voor gereedschap en machines.", Icon: Hammer },
];

function AdsBoard() {
  const [category, setCategory] = useState("alles");
  const [query, setQuery] = useState("");
  const jumpToResults = () => document.getElementById("ads-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return <section className="paused-route-section paused-listing-hub" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading">
      <div><p className="paused-eyebrow">HET PRIKBORD VOOR VAKMENSEN</p><h2 id="route-supplement-title">Waar wil je rondkijken?</h2><p>Een plek voor teamvorming, verblijf, vakbijeenkomsten en gereedschap. De Nederlandse advertenties zelf zijn nog niet gepubliceerd.</p></div>
      <button type="button" className="paused-outline-button" onClick={jumpToResults}>Bekijk het prikbord <ArrowRight size={16} aria-hidden="true" /></button>
    </div>
    <div className="paused-listing-tools">
      <div className="paused-topic-tabs" role="group" aria-label="Filter advertentierubrieken">
        <button type="button" className={category === "alles" ? "is-active" : ""} aria-pressed={category === "alles"} onClick={() => setCategory("alles")}>Alle rubrieken</button>
        {adCategories.map((item) => <button type="button" key={item.key} className={category === item.key ? "is-active" : ""} aria-pressed={category === item.key} onClick={() => setCategory(item.key)}>{item.label}</button>)}
      </div>
      <label className="paused-editorial-search"><Search size={17} aria-hidden="true" /><span className="sr-only">Zoek in advertenties</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Zoek in advertenties" /></label>
    </div>
    <div className="paused-ad-category-grid">
      {adCategories.map(({ key, number, label, prompt, description, Icon }) => <button className={`paused-ad-category paused-ad-category--${key}`} type="button" key={key} onClick={() => { setCategory(key); jumpToResults(); }}>
        <span><Icon size={20} aria-hidden="true" /></span><small>RUBRIEK / {number}</small><b>{label}</b><strong>{prompt}</strong><em>{description}</em><i>Bekijk advertenties <ArrowUpRight size={14} aria-hidden="true" /></i>
      </button>)}
    </div>
    <div className="paused-listing-results" id="ads-results">
      <div className="paused-results-toolbar"><div><p className="paused-eyebrow">HET PRIKBORD</p><h3>{category === "alles" ? "Advertenties van vakmensen" : adCategories.find((item) => item.key === category)?.label}</h3><p>Hier verschijnen goedgekeurde advertenties zodra ze gepubliceerd zijn.</p></div><span className="paused-count">0 <small>advertenties</small></span></div>
      <div className="paused-listing-empty" role="status"><span><Megaphone size={23} aria-hidden="true" /></span><div><h3>{query ? "Geen advertenties gevonden." : "Er zijn nog geen advertenties geplaatst."}</h3><p>{query ? `Er zijn geen openbare advertenties die bij “${query}” passen. Pas je zoekterm aan of wis de filters.` : "Geen openbare vakmensenprofielen of advertenties zijn beschikbaar. We tonen geen voorbeeldadvertenties alsof het echte aanbiedingen zijn."}</p>{(query || category !== "alles") && <button type="button" className="paused-inline-action" onClick={() => { setQuery(""); setCategory("alles"); }}>Wis filters</button>}</div></div>
    </div>
    <section className="paused-ad-submission"><div><p className="paused-eyebrow">VOOR VAKMENSEN</p><h3>Adverteren op dit prikbord?</h3><p>Plaatsingsmogelijkheden en voorwaarden zijn nog niet officieel gepubliceerd. Openbare inzending is niet beschikbaar.</p></div><a href={routeUrl("tarieven")}>Tarieven bekijken <ArrowRight size={16} aria-hidden="true" /></a></section>
    <section className="paused-ad-context"><div><p className="paused-eyebrow">ZOEK JE ALS OPDRACHTGEVER EEN VAKMENS?</p><h3>De Klussenmarkt heeft een eigen plek.</h3><p>Dit prikbord is bedoeld voor advertenties van vakmensen. Opdrachten staan los van deze advertentierubrieken en zijn momenteel gepauzeerd.</p></div><a href={routeUrl("klussenmarkt")}>Over de Klussenmarkt <ChevronRight size={16} aria-hidden="true" /></a></section>
  </section>;
}

const shopGroups = [
  { key: "wonen", label: "Woningproducten", Icon: House, categories: ["Bouwmaterialen", "Installatiemateriaal", "Gereedschap en machines", "Woning en interieur", "Verf en oppervlaktebehandeling"] },
  { key: "auto", label: "Autoproducten", Icon: CarFront, categories: ["Onderdelen", "Autogereedschap", "Verzorging en reiniging", "Autoaccessoires", "Banden en velgen"] },
  { key: "overig", label: "Overige producten", Icon: Boxes, categories: ["Persoonlijke beschermingsmiddelen", "Tuin- en buitenartikelen", "Industriële benodigdheden", "Seizoensproducten", "Werkkleding"] },
];
const shopServiceGroups = ["Huis / Wonen", "Auto / Voertuig", "Overige diensten"];

function WebshopCatalog() {
  const [group, setGroup] = useState(shopGroups[0].key);
  const [subcategory, setSubcategory] = useState("");
  const [serviceGroup, setServiceGroup] = useState("alles");
  const currentGroup = shopGroups.find((item) => item.key === group) ?? shopGroups[0];
  return <section className="paused-route-section paused-shop" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading">
      <div><p className="paused-eyebrow">ONLINE MARKTPLAATS / ASSORTIMENT</p><h2 id="route-supplement-title">Waar wil je rondkijken?</h2><p>Kies een productgroep en een rubriek. Het assortiment wordt pas getoond wanneer er echte producten zijn gepubliceerd.</p></div>
      <span className="paused-shop-state"><i /> Assortiment niet beschikbaar</span>
    </div>
    <div className="paused-shop-layout">
      <aside className="paused-shop-sidebar" aria-label="Filters voor online marktplaats en verhuur">
        <div className="paused-shop-sidebar-heading"><span>RUBRIEKEN</span><b>Productgroepen</b></div>
        <div className="paused-shop-group-list" role="group" aria-label="Kies een productgroep">{shopGroups.map(({ key, label, Icon }) => <button type="button" key={key} className={group === key ? "is-active" : ""} aria-pressed={group === key} onClick={() => { setGroup(key); setSubcategory(""); }}><Icon size={18} aria-hidden="true" /><span>{label}</span><ChevronRight size={16} aria-hidden="true" /></button>)}</div>
        <div className="paused-shop-subhead"><span>SUBRUBRIEKEN</span><b>{currentGroup.label}</b></div>
        <div className="paused-shop-sublist" role="group" aria-label={`Subrubrieken van ${currentGroup.label}`}>
          <button type="button" aria-pressed={!subcategory} className={!subcategory ? "is-active" : ""} onClick={() => setSubcategory("")}><span>Alles in deze groep</span><ChevronRight size={14} aria-hidden="true" /></button>
          {currentGroup.categories.map((item, index) => <button type="button" key={item} data-testid={`button-product-category-${group}-${index}`} aria-pressed={subcategory === item} className={subcategory === item ? "is-active" : ""} onClick={() => setSubcategory(item)}><span>{item}</span><ChevronRight size={14} aria-hidden="true" /></button>)}
        </div>
        <div className="paused-shop-service">
          <span>APARTE FILTER</span><b>Vakgebied</b><p>Onafhankelijk van de productgroep; de ene keuze verandert de andere niet.</p>
          <div role="group" aria-label="Filter op vakgebied">
            <button type="button" aria-pressed={serviceGroup === "alles"} className={serviceGroup === "alles" ? "is-active" : ""} onClick={() => setServiceGroup("alles")}>Alles</button>
            {shopServiceGroups.map((item) => <button type="button" key={item} aria-pressed={serviceGroup === item} className={serviceGroup === item ? "is-active" : ""} onClick={() => setServiceGroup(item)}>{item}</button>)}
          </div>
        </div>
        <div className="paused-shop-company">
          <span>OF BEKIJK OP BEDRIJF</span><label htmlFor="shop-company-select">Bedrijf kiezen</label>
          <div><select id="shop-company-select" disabled value="unavailable" aria-describedby="shop-company-help"><option value="unavailable">Nog geen bedrijf beschikbaar</option></select><ChevronDown size={15} aria-hidden="true" /></div>
          <p id="shop-company-help">Zodra bedrijven deelnemen, kun je ze hier selecteren.</p>
        </div>
      </aside>
      <div className="paused-shop-content">
        <div className="paused-shop-results-top"><b>AANBOD</b><span><i /> In voorbereiding</span></div>
        <div className="paused-shop-context" aria-live="polite"><span>Producten /</span><b>{currentGroup.label}</b>{subcategory && <><span>/</span><b>{subcategory}</b></>}</div>
        <div className="paused-shop-service-context" aria-live="polite"><span>Vakgebied:</span><b>{serviceGroup === "alles" ? "Alles" : serviceGroup}</b><span>· onafhankelijk filter</span></div>
        <div className="paused-shop-empty" role="status"><span><PackageSearch size={25} aria-hidden="true" /></span><div><p className="paused-eyebrow">NOG GEEN PRODUCTEN</p><h3>Er zijn nog geen producten om te tonen.</h3><p>Er staan geen bedrijven of producten op de online marktplaats. De rubrieken zijn te verkennen, maar bestellen en kopen is nog niet mogelijk.</p><a href={routeUrl("contact")}>Een vraag? Bekijk de contactpagina <ArrowUpRight size={16} aria-hidden="true" /></a></div></div>
      </div>
    </div>
    <div className="paused-shop-ad">
      <div className="paused-section-heading"><div><p className="paused-eyebrow">02 / WEERGAVE VAN ADVERTENTIES</p><h2>Geen standaardsjabloon.<br /><em>Wel karakter.</em></h2></div><p>Productadvertenties krijgen een eigen overzichtelijke plek: ruimte voor beeld, informatie en de aanbieder.</p></div>
      <div className="paused-shop-ad-note" role="note"><Shield size={18} aria-hidden="true" /><span><b>Visuele lay-outvoorvertoning.</b> De onderstaande kaart is geen product, geen aanbod en niet te koop. Er zijn geen bedrijven of producten gepubliceerd.</span></div>
      <div className="paused-product-preview">
        <div className="paused-product-preview__visual"><span><PackageSearch size={30} aria-hidden="true" /><Sparkles className="paused-preview-sparkle" size={16} aria-hidden="true" /></span><b>WEERGAVEVOORBEELD</b><small>Geen productafbeelding</small></div>
        <div className="paused-product-preview__copy"><p className="paused-eyebrow">LAY-OUT / GEEN ECHTE ADVERTENTIE</p><h3>Een helder productoverzicht.</h3><p>Deze grafische indeling laat alleen de bedoelde kaartstructuur zien. Er staat geen product of verkoper achter.</p><span>Prijs niet gepubliceerd</span></div>
      </div>
      <div className="paused-shop-preview-foot"><b>Structuurvoorbeeld, geen live advertentie.</b><span>Alleen goedgekeurde gegevens kunnen als productadvertentie worden gepubliceerd.</span></div>
    </div>
    <div className="paused-shop-bottom"><article><p className="paused-eyebrow">TWEE VERSCHILLENDE INDELINGEN</p><h3>Productgroep en vakgebied zijn niet hetzelfde.</h3><p>De productgroepen Woning, Auto en Overige producten zijn alleen bedoeld om de producten op de online marktplaats te ordenen.</p></article><article><p className="paused-eyebrow">VAKMENSEN ZOEKEN</p><h3>Een andere categorie, een ander doel.</h3><p>De vakgebieden Huis / Wonen, Auto / Voertuig en Overige diensten staan los van productrubrieken.</p><a href={routeUrl("categorieen")}>Naar de vakgids <ArrowRight size={15} aria-hidden="true" /></a></article></div>
  </section>;
}

function RatesOverview() {
  const plans = [
    { number: "01", Icon: ShieldCheck },
    { number: "02", Icon: Sparkles },
    { number: "03", Icon: CircleDollarSign },
  ];
  return <section className="paused-route-section paused-pricing" aria-labelledby="route-supplement-title">
    <div className="paused-pricing-heading"><p className="paused-eyebrow">TARIEVEN / PAKKETINFORMATIE</p><h2 id="route-supplement-title">De mogelijkheden op een rij.</h2><p>De Nederlandse pakketnamen, prijzen en voorwaarden zijn nog niet gepubliceerd.</p></div>
    <div className="paused-pricing-grid">{plans.map(({ number, Icon }) => <article className={`paused-pricing-card paused-pricing-card--${number}`} key={number}><span className="paused-pricing-number">{number} / WERKBIJONS</span><span className="paused-pricing-icon"><Icon size={21} aria-hidden="true" /></span><h3>Pakketnaam niet gepubliceerd</h3><p>Officiële pakketomschrijving is nog niet beschikbaar.</p><div><b>Prijs niet gepubliceerd</b><span>Pakketinhoud niet gepubliceerd</span></div></article>)}</div>
    <div className="paused-pricing-feature"><span><CircleDollarSign size={28} aria-hidden="true" /></span><div><p className="paused-eyebrow">AANVULLENDE INFORMATIE</p><h3>Geen pakketvoorwaarden beschikbaar.</h3><p>Ook eventuele extra mogelijkheden, kortingen en aanmeldvoorwaarden zijn niet voor Nederland gepubliceerd.</p><b><Clock3 size={15} aria-hidden="true" /> Informatie in voorbereiding</b></div></div>
    <div className="paused-recommend-panel">
      <div className="paused-recommend-heading"><span><Mail size={21} aria-hidden="true" /></span><div><p className="paused-eyebrow">VAKMENSEN AANBEVELEN</p><h3>Ken je een goede vakmens?</h3><p>Het aanbevelingsformulier is nog niet beschikbaar.</p></div></div>
      <form onSubmit={(event) => event.preventDefault()}><fieldset disabled><label>E-mailadres van de vakmens<input type="email" autoComplete="off" placeholder="Niet beschikbaar" /></label><button type="submit">Aanbeveling versturen <ArrowRight size={15} aria-hidden="true" /></button><label className="paused-recommend-consent"><input type="checkbox" /> Ik geef toestemming om de aanbeveling te versturen.</label></fieldset></form>
      <p className="paused-form-disabled-note" role="status"><ShieldCheck size={15} aria-hidden="true" /> Er worden geen e-mailadressen verzameld of aanbevelingen verstuurd.</p>
    </div>
    <section className="paused-pricing-free" aria-label="Tarieven voor overige onderdelen">
      <article><span><Search size={22} aria-hidden="true" /></span><p className="paused-eyebrow">VOOR WERKZOEKENDEN</p><h3>Kosten en voorwaarden</h3><p>Er is geen Nederlandse tariefinformatie gepubliceerd.</p><b>Niet gepubliceerd</b></article>
      <article><span><Hammer size={22} aria-hidden="true" /></span><p className="paused-eyebrow">OPDRACHTEN PLAATSEN</p><h3>Kosten en voorwaarden</h3><p>Werkopdrachten plaatsen en de bijbehorende voorwaarden zijn gepauzeerd.</p><b>Niet gepubliceerd</b></article>
    </section>
  </section>;
}

function AboutOverview() {
  const steps = [
    { number: "01", title: "Oriënteer", text: "Bekijk de Nederlandse vakgids en lees over beroepen en vakrichtingen.", Icon: Search, href: routeUrl("categorieen"), action: "Naar de vakgids" },
    { number: "02", title: "Kies je route", text: "De informatie is ingedeeld voor vakmensen, werkzoekenden en opdrachtgevers.", Icon: UsersRound, href: routeUrl("registratie"), action: "Voor wie?" },
    { number: "03", title: "Bekijk de status", text: "Openbare profielen, opdrachten en aanmeldingen blijven gepauzeerd.", Icon: Clock3, href: homeUrl("status"), action: "Platformstatus" },
  ];
  return <section className="paused-route-section paused-about" aria-labelledby="route-supplement-title">
    <div className="paused-about-intro"><span><Building2 size={23} aria-hidden="true" /></span><div><p className="paused-eyebrow">OVER HET PLATFORM</p><h2 id="route-supplement-title">Informatie die ruimte laat voor duidelijkheid.</h2><p>WerkBijOns brengt vakgebieden en werkgerelateerde informatie samen voor Nederland. De vakgids is beschikbaar; interactieve marktplaatsfuncties zijn nog in ontwikkeling.</p></div></div>
    <div className="paused-about-principles"><div><span>01</span><h3>Nederlandse vakgids</h3><p>Beroepen en vakrichtingen zijn beschreven voor de Nederlandse markt.</p></div><div><span>02</span><h3>Heldere status</h3><p>Beschikbaarheid wordt per onderdeel getoond; een voorbereiding is geen actieve dienst.</p></div><div><span>03</span><h3>Geen verzonnen aanbod</h3><p>Er verschijnen geen fictieve profielen, opdrachten, prijzen of contactgegevens.</p></div></div>
    <div className="paused-about-steps"><div className="paused-section-heading"><div><p className="paused-eyebrow">WEGWIJS OP HET PLATFORM</p><h2>Waar wil je beginnen?</h2></div></div>{steps.map(({ number, title, text, Icon, href, action }) => <a href={href} className="paused-about-step" key={number}><span>{number}</span><Icon size={20} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div><b>{action} <ArrowUpRight size={15} aria-hidden="true" /></b></a>)}</div>
  </section>;
}

function ContactOverview() {
  return <section className="paused-route-section paused-contact" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading"><div><p className="paused-eyebrow">CONTACT / INFORMATIE</p><h2 id="route-supplement-title">Contactkanalen</h2><p>Officiële gegevens worden pas getoond zodra ze geverifieerd en gepubliceerd zijn.</p></div></div>
    <div className="paused-contact-layout">
      <div className="paused-contact-options">
        <article><span><Mail size={20} aria-hidden="true" /></span><div><b>E-mail</b><p>Geen openbaar e-mailadres gepubliceerd.</p><small>NIET BESCHIKBAAR</small></div></article>
        <article><span><Phone size={20} aria-hidden="true" /></span><div><b>Telefoon</b><p>Geen openbaar telefoonnummer gepubliceerd.</p><small>NIET BESCHIKBAAR</small></div></article>
        <article><span><MapPin size={20} aria-hidden="true" /></span><div><b>Adres</b><p>Geen openbaar bezoek- of postadres gepubliceerd.</p><small>NIET BESCHIKBAAR</small></div></article>
      </div>
      <form className="paused-contact-form" onSubmit={(event) => event.preventDefault()}>
        <div><p className="paused-eyebrow">BERICHT / FORMULIER</p><h3>Contactformulier</h3><p>Een bericht versturen is nog niet mogelijk.</p></div>
        <fieldset disabled aria-describedby="contact-form-status">
          <label>Naam<input type="text" autoComplete="name" placeholder="Je naam" /></label>
          <label>E-mailadres<input type="email" autoComplete="email" placeholder="naam@voorbeeld.nl" /></label>
          <label>Onderwerp<select defaultValue=""><option value="">Kies een onderwerp</option><option>Algemene vraag</option><option>Platforminformatie</option></select></label>
          <label>Bericht<textarea rows={4} placeholder="Je bericht" /></label>
          <button type="submit">Bericht versturen <ArrowRight size={16} aria-hidden="true" /></button>
        </fieldset>
        <p id="contact-form-status" className="paused-form-disabled-note" role="status"><Clock3 size={15} aria-hidden="true" /> Contactformulier niet beschikbaar; voer geen persoonsgegevens in.</p>
      </form>
    </div>
    <div className="paused-contact-hours"><CalendarDays size={19} aria-hidden="true" /><span><b>Openingstijden</b><small>Niet gepubliceerd</small></span><span><b>Sociale kanalen</b><small>Niet gepubliceerd</small></span></div>
  </section>;
}

const legalSections: Record<string, { label: string; title: string; sections: string[] }> = {
  privacy: { label: "PRIVACY / INFORMATIESTRUCTUUR", title: "Onderwerpen van de privacyverklaring", sections: ["Verwerkingsverantwoordelijke", "Persoonsgegevens en doeleinden", "Rechtsgrond en bewaartermijnen", "Ontvangers en doorgifte", "Rechten van betrokkenen", "Contact en klachten"] },
  voorwaarden: { label: "GEBRUIKSVOORWAARDEN / INFORMATIESTRUCTUUR", title: "Onderwerpen van de gebruiksvoorwaarden", sections: ["Algemene bepalingen", "Gegevens van de aanbieder", "Omschrijving van de dienst", "Registratie en account", "Advertenties plaatsen", "Kosten en betalingen", "Beperking van aansprakelijkheid", "Intellectueel eigendom", "Wijziging en beëindiging", "Toepasselijk recht"] },
  cookiebeleid: { label: "COOKIES / INFORMATIESTRUCTUUR", title: "Onderwerpen van het cookiebeleid", sections: ["Wat zijn cookies?", "Noodzakelijke cookies", "Analytische cookies", "Functionele cookies", "Marketingcookies", "Cookies beheren en verwijderen", "Toestemming intrekken"] },
  impressum: { label: "IMPRESSUM / INFORMATIESTRUCTUUR", title: "Gegevens die officieel moeten worden aangevuld", sections: ["Gegevens van de websitebeheerder", "Hostingprovider", "Auteursrecht", "Disclaimer", "Toepasselijk recht en jurisdictie", "Toezichthoudende instanties"] },
};

function LegalOverview({ route }: { route: string }) {
  const legal = legalSections[route];
  if (!legal) return null;
  if (route === "privacy") {
    const rights = ["Recht op inzage", "Recht op rectificatie", "Recht op gegevenswissing", "Recht op beperking", "Recht op overdraagbaarheid", "Recht op bezwaar"];
    return <section className="paused-route-section paused-legal paused-legal-privacy" aria-labelledby="route-supplement-title">
      <div className="paused-legal-disclaimer"><ShieldCheck size={20} aria-hidden="true" /><div><b>De officiële Nederlandse privacyverklaring is niet gepubliceerd.</b><p>Er worden geen lokale gegevensverwerkingsclaims, bewaartermijnen of contactgegevens verondersteld.</p></div></div>
      <section className="paused-legal-block"><h2 id="route-supplement-title">1. Gegevens van de verwerkingsverantwoordelijke</h2><div className="paused-legal-operator"><b>Verwerkingsverantwoordelijke</b><span>Officiële gegevens niet gepubliceerd</span><b>Vestigingsadres</b><span>Niet gepubliceerd</span><b>Contactgegevens</b><span>Niet gepubliceerd</span></div></section>
      <section className="paused-legal-block"><h2>2. Verwerkte persoonsgegevens en doeleinden</h2><div className="paused-legal-table" role="table" aria-label="Informatie over gegevensverwerking"><div role="row"><b role="columnheader">Gegevenstype</b><b role="columnheader">Doel</b><b role="columnheader">Rechtsgrond</b></div><div role="row"><span role="cell">Overzicht niet gepubliceerd</span><span role="cell">Niet gepubliceerd</span><span role="cell">Niet gepubliceerd</span></div></div></section>
      <section className="paused-legal-block"><h2>3. Je rechten</h2><div className="paused-legal-rights">{rights.map((item) => <article key={item}><b>{item}</b><span>De officiële Nederlandse toelichting is niet gepubliceerd.</span></article>)}</div><p className="paused-legal-subnote">De wijze waarop privacyverzoeken kunnen worden ingediend en behandeld, is niet bekendgemaakt.</p></section>
      <section className="paused-legal-block"><h2>4. Bewaartermijnen</h2><div className="paused-legal-rows"><span>Officieel overzicht van bewaartermijnen</span><b>Niet gepubliceerd</b></div></section>
      <section className="paused-legal-block"><h2>5. Doorgifte aan derden</h2><div className="paused-legal-rows"><span>Ontvangers en eventuele doorgifte</span><b>Niet gepubliceerd</b></div></section>
      <section className="paused-legal-block"><h2>6. Klachten en rechtsmiddelen</h2><div className="paused-legal-rows"><span>Officiële contact- en klachtenroute</span><b>Niet gepubliceerd</b></div></section>
      <div className="paused-legal-alert" role="note"><ShieldCheck size={19} aria-hidden="true" /><p>Dit overzicht is geen privacyverklaring en geeft geen juridisch advies.</p></div>
    </section>;
  }
  if (route === "cookiebeleid") {
    const categories = [
      { title: "Noodzakelijk", tone: "necessary" },
      { title: "Analytisch", tone: "analytics" },
      { title: "Functioneel", tone: "functional" },
      { title: "Marketing", tone: "marketing" },
    ];
    return <section className="paused-route-section paused-legal paused-cookie" aria-labelledby="route-supplement-title">
      <div className="paused-legal-disclaimer"><ShieldCheck size={20} aria-hidden="true" /><div><b>De cookie-inventaris voor Nederland is niet gepubliceerd.</b><p>De onderstaande onderdelen tonen alleen de structuur van het beleid; ze bevestigen niet dat deze cookies worden gebruikt.</p></div></div>
      <section className="paused-legal-block"><h2 id="route-supplement-title">Wat is een cookie?</h2><div className="paused-legal-empty">De officiële Nederlandse toelichting is nog niet beschikbaar.</div></section>
      <section className="paused-legal-block"><h2>1. Categorieën cookies</h2><div className="paused-cookie-groups">{categories.map(({ title, tone }) => <article className={`paused-cookie-card paused-cookie-card--${tone}`} key={title}><div><span>{title.toUpperCase()}</span><b>{title} cookies</b></div><p>Gebruik en doel niet officieel beschreven.</p><div className="paused-legal-table" role="table" aria-label={`Cookie-informatie: ${title}`}><div role="row"><b role="columnheader">Cookienaam</b><b role="columnheader">Bewaartermijn</b><b role="columnheader">Doel</b></div><div role="row"><span role="cell">Niet gepubliceerd</span><span role="cell">Niet gepubliceerd</span><span role="cell">Niet gepubliceerd</span></div></div></article>)}</div></section>
      <section className="paused-legal-block"><h2>2. Cookies beheren en verwijderen</h2><div className="paused-legal-empty">De Nederlandse instructies en instellingen zijn niet gepubliceerd.</div></section>
      <section className="paused-legal-block"><h2>3. Toestemming intrekken</h2><div className="paused-legal-empty">Een officiële toestemmings- of intrekkingsprocedure is niet beschreven.</div></section>
      <div className="paused-legal-alert" role="note"><ShieldCheck size={19} aria-hidden="true" /><p>Dit is geen cookiebeleid en bevestigt geen gebruik van analytics-, marketing- of functionele cookies.</p></div>
    </section>;
  }
  if (route === "impressum") {
    return <section className="paused-route-section paused-legal paused-impressum" aria-labelledby="route-supplement-title">
      <div className="paused-legal-disclaimer"><Building2 size={20} aria-hidden="true" /><div><b>De officiële Nederlandse impressumgegevens zijn niet gepubliceerd.</b><p>Er zijn geen bedrijfsnaam, adres, registratiegegevens of contactgegevens geverifieerd.</p></div></div>
      <section className="paused-legal-block"><h2 id="route-supplement-title">Gegevens van de websitebeheerder</h2><div className="paused-legal-operator"><b>Naam en rechtsvorm</b><span>Niet gepubliceerd</span><b>Vestigingsadres</b><span>Niet gepubliceerd</span><b>Telefoon en e-mail</b><span>Niet gepubliceerd</span><b>Registratiegegevens</b><span>Niet gepubliceerd</span></div></section>
      <section className="paused-legal-block"><h2>Hostingprovider</h2><div className="paused-legal-rows"><span>Naam en contactgegevens van de hostingprovider</span><b>Niet gepubliceerd</b></div></section>
      <section className="paused-legal-block"><h2>Auteursrecht</h2><div className="paused-legal-empty">Officiële Nederlandse auteursrechtinformatie is niet gepubliceerd.</div></section>
      <section className="paused-legal-block"><h2>Disclaimer</h2><div className="paused-legal-empty">Een officiële Nederlandse disclaimer is niet gepubliceerd.</div></section>
      <section className="paused-legal-block"><h2>Toepasselijk recht en jurisdictie</h2><div className="paused-legal-empty">Officiële gegevens zijn niet gepubliceerd.</div></section>
      <section className="paused-legal-block"><h2>Toezichthoudende instanties</h2><div className="paused-legal-rows"><span>Bevoegde instanties en contactgegevens</span><b>Niet gepubliceerd</b></div></section>
      <div className="paused-legal-alert" role="note"><ShieldCheck size={19} aria-hidden="true" /><p>Deze pagina vervangt geen wettelijk vereist impressum.</p></div>
    </section>;
  }
  return <section className="paused-route-section paused-legal" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading"><div><p className="paused-eyebrow">{legal.label}</p><h2 id="route-supplement-title">{legal.title}</h2><p>Deze inhoudsstructuur vervangt geen officiële juridische informatie. De Nederlandse juridische tekst is niet gepubliceerd.</p></div><span className="paused-legal-mark"><FileText size={22} aria-hidden="true" /></span></div>
    <div className="paused-legal-list">{legal.sections.map((item, index) => <article key={item}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{item}</h3><p>Officiële Nederlandse details zijn niet gepubliceerd.</p></div><b>In voorbereiding</b></article>)}</div>
    <div className="paused-legal-alert" role="note"><ShieldCheck size={19} aria-hidden="true" /><p>Gebruik deze overzichtspagina niet als juridisch advies, voorwaarden of privacyverklaring.</p></div>
  </section>;
}

function RoleRegistrationForm({ route }: { route: string }) {
  const role = route.endsWith("vakman") ? "vakmens" : route.endsWith("werkzoekende") ? "werkzoekende" : "opdrachtgever";
  const roleIntro = role === "vakmens" ? "Een profiel zou vakgebied, werkervaring en contactvoorkeuren bevatten." : role === "werkzoekende" ? "Een profiel zou werkvoorkeuren en vakgebieden bevatten." : "Een account zou bedoeld zijn om opdrachten voor te bereiden.";
  return <section className="paused-route-section paused-role-registration" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading"><div><p className="paused-eyebrow">ACCOUNT AANMAKEN / {role.toUpperCase()}</p><h2 id="route-supplement-title">Registratieformulier</h2><p>{roleIntro} Aanmelden is niet mogelijk zolang deze functie gepauzeerd is.</p></div><span className="paused-form-state"><i /> Gepauzeerd</span></div>
    <div className="paused-registration-layout">
      <div className="paused-registration-context"><span><UserRound size={22} aria-hidden="true" /></span><p className="paused-eyebrow">JE GEKOZEN ROL</p><h3>{role === "vakmens" ? "Ik ben vakmens" : role === "werkzoekende" ? "Ik ben werkzoekende" : "Ik heb een opdracht"}</h3><p>{roleIntro}</p><div><Clock3 size={16} aria-hidden="true" /> Inschrijving niet beschikbaar</div><a href={routeUrl("registratie")}>Andere rol bekijken <ArrowRight size={15} aria-hidden="true" /></a></div>
      <form className="paused-registration-form" onSubmit={(event) => event.preventDefault()}>
        <div className="paused-form-heading"><b>Accountgegevens</b><span>Alle velden uitgeschakeld</span></div>
        <fieldset disabled aria-describedby="registration-form-status">
          <div className="paused-form-two"><label>Voornaam<input autoComplete="given-name" placeholder="Voornaam" /></label><label>Achternaam<input autoComplete="family-name" placeholder="Achternaam" /></label></div>
          <label>E-mailadres<input type="email" autoComplete="email" placeholder="naam@voorbeeld.nl" /></label>
          {role === "vakmens" && <label>Vakgebied<select defaultValue=""><option value="">Kies een vakgebied</option>{parents.map((parent) => <option key={parent.id}>{parent.name}</option>)}</select></label>}
          {role === "opdrachtgever" && <label>Organisatie<input autoComplete="organization" placeholder="Organisatienaam" /></label>}
          <label>Wachtwoord<input type="password" autoComplete="new-password" placeholder="Minimaal 8 tekens" /></label>
          <label className="paused-consent"><input type="checkbox" /> Ik ga akkoord met de voorwaarden en privacyverklaring.</label>
          <button type="submit">Account aanmaken <ArrowRight size={16} aria-hidden="true" /></button>
        </fieldset>
        <p className="paused-form-disabled-note" id="registration-form-status" role="status"><ShieldCheck size={15} aria-hidden="true" /> Formulier uitgeschakeld. Er worden geen gegevens verstuurd of opgeslagen.</p>
      </form>
    </div>
    <details className="paused-role-guide">
      <summary><span><FileText size={19} aria-hidden="true" /></span><span><b>Hoe verloopt een registratie?</b><small>De beoogde stappen en beoordeling</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
      <div className="paused-role-guide__body"><div className="paused-role-guide__intro"><p className="paused-eyebrow">INFORMATIE OVER DE INSCHRIJVING</p><h3>De openbare registratie is gepauzeerd.</h3><p>Deze procesindeling is informatief; er kan geen aanvraag worden ingediend of beoordeeld.</p></div><div className="paused-role-guide__steps"><article><b>01</b><h4>Gegevens voorbereiden</h4><p>De benodigde gegevens zijn nog niet officieel vastgesteld.</p></article><article><b>02</b><h4>Informatie aanvullen</h4><p>Rolgebonden velden en voorwaarden worden niet gepubliceerd.</p></article><article><b>03</b><h4>Beoordeling</h4><p>Een bevestigings- of beoordelingsproces is niet beschikbaar.</p></article></div></div>
    </details>
    <section className="paused-profile-preview" aria-label="Profielstructuur niet gepubliceerd">
      <div><p className="paused-eyebrow">PROFIELWEERGAVE / STRUCTUURVOORBEELD</p><h3>Geen openbaar profielvoorbeeld.</h3><p>Profielgegevens en afbeeldingen zijn niet gepubliceerd. Dit is geen bestaand of actief account.</p></div>
      <div className="paused-profile-skeleton" aria-hidden="true"><span></span><i></i><i></i><i></i><b>GEEN PROFIEL</b></div>
    </section>
  </section>;
}

function LoginPanel() {
  return <section className="paused-route-section paused-login" aria-labelledby="route-supplement-title">
    <div className="paused-section-heading"><div><p className="paused-eyebrow">ACCOUNT / INLOGGEN</p><h2 id="route-supplement-title">Accounttoegang</h2><p>Inloggen, wachtwoordherstel en accountbeheer zijn niet actief.</p></div><span className="paused-form-state"><i /> Gepauzeerd</span></div>
    <div className="paused-login-layout">
      <div className="paused-login-aside"><span><ShieldCheck size={24} aria-hidden="true" /></span><h3>Je account is nog niet beschikbaar.</h3><p>Stuur geen wachtwoorden of accountgegevens via andere kanalen. Er zijn nog geen openbare accounts.</p><a href={routeUrl("registratie")}>Registratiestatus <ArrowRight size={15} aria-hidden="true" /></a></div>
      <form className="paused-login-form" onSubmit={(event) => event.preventDefault()}>
        <div><p className="paused-eyebrow">WELKOM TERUG</p><h3>Inloggen</h3></div>
        <fieldset disabled aria-describedby="login-form-status"><label>E-mailadres<input type="email" autoComplete="email" placeholder="naam@voorbeeld.nl" /></label><label>Wachtwoord<input type="password" autoComplete="current-password" placeholder="Je wachtwoord" /></label><button type="submit">Inloggen <ArrowRight size={16} aria-hidden="true" /></button></fieldset>
        <div className="paused-login-links"><button type="button" disabled>Wachtwoord vergeten?</button><a href={routeUrl("registratie")}>Nog geen account? Registratiestatus</a></div>
        <p className="paused-form-disabled-note" id="login-form-status" role="status"><Clock3 size={15} aria-hidden="true" /> Accounttoegang is momenteel uitgeschakeld.</p>
      </form>
    </div>
  </section>;
}

function RouteSupplement({ route }: { route: string }) {
  if (route === "tips") return <TyreArticleArchive />;
  if (route === "advertenties") return <><AdsBoard /><div className="paused-page-links"><a href={routeUrl("advertenties/contact")}>Contact over advertenties <ArrowRight size={16} /></a><a href={routeUrl("advertenties/communityregels")}>Prikbordregels <ArrowRight size={16} /></a></div></>;
  if (route === "advertenties/contact") return <AdContactPage />;
  if (route === "advertenties/communityregels") return <CommunityRulesPage />;
  if (route === "webshop") return <WebshopCatalog />;
  if (route === "tarieven") return <DutchRates />;
  if (route === "over-ons") return <><AboutOverview /><DutchAboutSections /></>;
  if (route === "contact") return <ContactOverview />;
  if (route === "inloggen") return <LoginPanel />;
  if (route.startsWith("registratie/")) return <DutchRoleRegistration route={route} />;
  if (legalSections[route]) return <LegalOverview route={route} />;
  return null;
}

export default function PausedPages({ route }: { route: string }) {
  useEffect(() => {
    document.title = `${route.startsWith("tips/") ? "Artikel niet beschikbaar" : routeTitles[route] ?? "Pagina niet gevonden"} — WerkBijOns.eu`;
  }, [route]);
  if (route === "vakmensen" || route === "klussenmarkt" || route === "werkzoekenden") return <SearchPage kind={route} />;
  if (route.startsWith("tips/")) {
    if (route === "tips/wielen-wisselen") return <TyreChangeArticle />;
    const articleSlug = route.slice("tips/".length).split("/")[0];
    const requestedTitle = safeDecode(articleSlug).replace(/[-_]+/g, " ").trim();
    return <div className="paused-page">
      <div className="paused-page__hero paused-page__hero--compact"><div className="paused-page__wrap">
        <nav className="paused-hero-breadcrumb" aria-label="Broodkruimel"><a href={homeUrl()}>Start</a><ChevronRight size={14} aria-hidden="true" /><a href={routeUrl("tips")}>Tips en informatie</a><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">Artikel</span></nav>
        <p className="paused-eyebrow">ARTIKELARCHIEF / {requestedTitle || "INFORMATIE"}</p><h1>Dit artikel is nog niet beschikbaar.</h1><p className="paused-lead">Er is geen gepubliceerd artikel met gecontroleerde Nederlandse inhoud om te tonen.</p>
      </div></div>
      <div className="paused-page__wrap paused-page__content"><article className="paused-article-empty" role="status"><span><FileText size={25} aria-hidden="true" /></span><div><p className="paused-eyebrow">NIET GEPUBLICEERD</p><h2>Geen artikel om te lezen.</h2><p>Het artikelarchief wordt gevuld wanneer redactionele informatie is beoordeeld en gepubliceerd. Er zijn geen voorbeeldteksten of auteurs toegevoegd.</p><a href={routeUrl("tips")}>Terug naar tips en informatie <ArrowRight size={16} aria-hidden="true" /></a></div></article></div>
    </div>;
  }
  const copy = pages[route] ?? {
    eyebrow: "WerkBijOns / Informatie", heading: "Deze pagina is nog niet beschikbaar.",
    intro: "De gevraagde pagina is niet gevonden of is nog in voorbereiding.",
    paragraphs: ["WerkBijOns is een informatief platform in ontwikkeling. Openbare profielen, opdrachten en registratie zijn op dit moment niet beschikbaar."],
    status: "Pagina niet beschikbaar.",
    links: [{ label: "Bekijk de homepage", href: homeUrl() }, { label: "Contactstatus", href: routeUrl("contact") }],
  };
  const title = routeTitles[route] ?? "Pagina niet gevonden";
  const wideRoute = ["tips", "advertenties", "webshop", "tarieven", "over-ons", "contact"].includes(route) || route.startsWith("registratie/");
  return (
    <div className="paused-page">
      <div className="paused-page__hero paused-page__hero--compact">
        <div className="paused-page__wrap">
          <nav className="paused-hero-breadcrumb" aria-label="Broodkruimel"><a href={homeUrl()}>Start</a><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{title}</span></nav>
          <p className="paused-eyebrow">{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p className="paused-lead">{copy.intro}</p>
        </div>
      </div>
      <div className="paused-page__wrap paused-page__content">
        <div className={`paused-copy-layout${wideRoute ? " paused-copy-layout--wide" : ""}`}>
          <article className="paused-copy">
            <p className="paused-eyebrow">WERKBIJONS / TOELICHTING</p>
            {["contact", "privacy", "voorwaarden", "cookiebeleid", "impressum", "advertenties/contact"].includes(route) && <section className="paused-status" aria-label="Gezamenlijke beheerder">
              <span><Building2 size={18} /></span>
              <div><b>Dezelfde beheerder als Szakmester.hu</b><p>WerkBijOns wordt beheerd door de beheerder van Szakmester.hu. De definitieve juridische gegevens en lokale contactgegevens zijn nog niet geverifieerd.</p>
                <a href="https://www.szakmester.hu/#/kontakt" target="_blank" rel="noopener noreferrer">Contactpagina van de gezamenlijke beheerder ↗</a>
              </div>
            </section>}
            {copy.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            {route === "registratie" && <RegistrationRoles />}
            <div className="paused-status"><span><Clock3 size={18} /></span><div><b>Huidige status</b><p>{copy.status}</p></div></div>
            <div className="paused-page-links">{(copy.links ?? []).map((item) => <a key={item.href} href={item.href}>{item.label}<ArrowRight size={16} /></a>)}</div>
            <RouteSupplement route={route} />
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