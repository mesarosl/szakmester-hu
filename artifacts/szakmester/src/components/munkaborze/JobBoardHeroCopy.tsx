import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import "./../home/HeroSlider.css";
import sceneManifest from "./JobBoardSceneAssets.json";

type Locale = "hu" | "de" | "ro" | "pl" | "nl" | "sr-Latn" | "sr-Cyrl" | "it";

type Step = {
  label: string;
  compact: string[];
  eyebrow: string;
  heading: string;
  description: string;
};

const copy: Record<Locale, {
  kicker: string; title: string; count: string; columns: string; brand: string;
  tag: string; guide: string; search: string; paused: string; statusSuffix: string; photoAlts: string[]; steps: Step[];
}> = {
  hu: {
    kicker: "Munkabörze / Hogyan működik?", title: "Így haladna a munka.", count: "01 — 05",
    columns: "A folyamat lépései", brand: "Tervezett működés. Jelenleg tájékoztató.",
    tag: "Tájékoztató · a feladás szünetel", guide: "A részletes útmutatóhoz", search: "Keresési szempontok",
    statusSuffix: "Tájékoztató",
    photoAlts: ["Asztalos dolgozik a műhelyében", "Kertészeti munka a kertben", "Szakember villamos munkán dolgozik", "Szakemberek tervrajzot egyeztetnek", "Asztalos szerszámokkal dolgozik"],
    paused: "Ez a bemutató a tervezett működést ismerteti. A nyilvános regisztráció és munkafeladás jelenleg szünetel.",
    steps: [
      { label: "Feladat", compact: ["Feladat"], eyebrow: "01 / A feladat leírása",
        heading: "Kezdje a részletekkel.", description: "A tervezett feladásnál leírná a munkát, megadná a szakmát, a települést és az időzítést. A hirdetés és az ajánlatkérés 0 Ft; a munka díjáról külön állapodnának meg." },
      { label: "Részletek", compact: ["Részle-", "tek"], eyebrow: "02 / Hely és idő",
        heading: "Csak ami a munkához kell.", description: "A feladat leírása, a település és az időzítés segítene a megfelelő mestereknek megérteni a kérést. A pontos cím nem jelenne meg nyilvánosan." },
      { label: "Helyi mesterek", compact: ["Helyi", "mesterek"], eyebrow: "03 / Elsőbbség a közelben",
        heading: "Először a helyi mesterek.", description: "A tervezett folyamatban a megfelelő szakmájú, helyi mesterek kapnának elsőbbséget. A rendszer jelenleg nem küld munkafeladatokat vagy értesítéseket." },
      { label: "Ajánlatok", compact: ["Ajánla-", "tok"], eyebrow: "04 / Ön választ",
        heading: "Ön dönt a megfelelő ajánlatról.", description: "Átnézhetné a beérkező ajánlatokat, és csak az Önnek megfelelő mestert választaná. Az ajánlatkérés 0 Ft; a munka díját külön beszélnék meg." },
      { label: "Megállapodás", compact: ["Megálla-", "podás"], eyebrow: "05 / További elérés és adatvédelem",
        heading: "A döntés és az adatok Önnél maradnak.", description: "Megfelelő ajánlat hiányában 24 óra után Ön kérhetné a szélesebb megjelenést; 48 óra után az csak automatikusan, megfelelő ajánlat nélkül történne. Pontos cím és nem jóváhagyott elérhetőség nem kerülne nyilvánosságra." },
    ],
  },
  de: {
    kicker: "Arbeitsbörse / So würde es funktionieren", title: "So würde ein Auftrag starten.", count: "01 — 05",
    columns: "Ablauf in fünf Schritten", brand: "Geplanter Ablauf. Derzeit nur Information.",
    tag: "Information · Auftragseinstellung pausiert", guide: "Zum ausführlichen Leitfaden", search: "Suchkriterien",
    statusSuffix: "Information",
    photoAlts: ["Tischler bei der Arbeit in seiner Werkstatt", "Gartenarbeit im Garten", "Fachkraft bei Elektroarbeiten", "Handwerker besprechen einen Bauplan", "Tischler arbeitet mit Werkzeugen"],
    paused: "Diese Übersicht beschreibt den geplanten Ablauf. Öffentliche Registrierung und Auftragseinstellung sind derzeit pausiert.",
    steps: [
      { label: "Aufgabe", compact: ["Aufga-", "be"], eyebrow: "01 / Aufgabe beschreiben", heading: "Es beginnt mit den Details.",
        description: "Bei einer künftigen Anfrage würden Sie Arbeit, Gewerk, Ort und Zeitrahmen beschreiben. Veröffentlichung und Angebotsanfrage kosten 0 Ft; der Arbeitspreis wird separat vereinbart." },
      { label: "Details", compact: ["Details"], eyebrow: "02 / Ort und Zeit", heading: "Nur, was für die Arbeit zählt.",
        description: "Beschreibung, Ort und Zeit helfen passenden Handwerkern, die Anfrage einzuschätzen. Die genaue Adresse würde nicht öffentlich angezeigt." },
      { label: "Lokale Handwerker", compact: ["Lokale", "Handwerker"], eyebrow: "03 / Vorrang vor Ort", heading: "Zuerst die Handwerker aus der Nähe.",
        description: "Im geplanten Ablauf hätten passende lokale Handwerker Vorrang. Derzeit versendet das System keine Aufträge oder Benachrichtigungen." },
      { label: "Angebote", compact: ["Ange-", "bote"], eyebrow: "04 / Sie entscheiden", heading: "Sie wählen ein passendes Angebot.",
        description: "Sie könnten eingehende Angebote prüfen und nur einen passenden Handwerker auswählen. Die Anfrage kostet 0 Ft; der Arbeitspreis wird separat vereinbart." },
      { label: "Vereinbarung", compact: ["Verein-", "barung"], eyebrow: "05 / Weitere Reichweite und Datenschutz", heading: "Entscheidung und Daten bleiben bei Ihnen.",
        description: "Gibt es kein passendes Angebot, könnten Sie nach 24 Stunden eine größere Reichweite anfragen; nach 48 Stunden würde sie nur ohne passendes Angebot automatisch erweitert. Genaue Adresse und nicht freigegebene Kontaktdaten bleiben privat." },
    ],
  },
  ro: {
    kicker: "Bursa de lucru / Cum ar funcționa", title: "Așa ar începe o lucrare.", count: "01 — 05",
    columns: "Pașii procesului", brand: "Proces planificat. Momentan, doar informativ.",
    tag: "Informativ · publicarea este suspendată", guide: "Ghidul detaliat", search: "Criterii de căutare",
    statusSuffix: "Informativ",
    photoAlts: ["Tâmplar lucrând în atelier", "Lucrări de grădinărit", "Meșter lucrând la instalația electrică", "Meșteri discutând un plan", "Tâmplar lucrând cu unelte"],
    paused: "Această prezentare descrie funcționarea planificată. Înregistrarea publică și publicarea lucrărilor sunt suspendate momentan.",
    steps: [
      { label: "Lucrarea", compact: ["Lucra-", "rea"], eyebrow: "01 / Descrieți lucrarea", heading: "Totul începe cu detaliile.",
        description: "În fluxul planificat, ați descrie lucrarea, meseria, localitatea și perioada dorită. Publicarea și solicitarea ofertelor costă 0 Ft; prețul lucrării se stabilește separat." },
      { label: "Detalii", compact: ["Detalii"], eyebrow: "02 / Loc și timp", heading: "Doar ce este necesar lucrării.",
        description: "Descrierea, localitatea și perioada îi ajută pe meșterii potriviți să înțeleagă solicitarea. Adresa exactă nu ar fi publică." },
      { label: "Meșteri locali", compact: ["Meșteri", "locali"], eyebrow: "03 / Prioritate locală", heading: "Mai întâi meșterii din zonă.",
        description: "În procesul planificat, meșterii locali cu specializarea potrivită ar avea prioritate. Sistemul nu trimite momentan lucrări sau notificări." },
      { label: "Oferte", compact: ["Ofer-", "te"], eyebrow: "04 / Dvs. alegeți", heading: "Dvs. decideți ce ofertă vi se potrivește.",
        description: "Ați putea analiza ofertele și alege doar un meșter potrivit. Solicitarea de ofertă costă 0 Ft; prețul lucrării se stabilește separat." },
      { label: "Acord", compact: ["Acord"], eyebrow: "05 / Vizibilitate și confidențialitate", heading: "Decizia și datele rămân la dvs.",
        description: "Fără o ofertă potrivită, după 24 de ore ați putea cere extinderea vizibilității; după 48 de ore aceasta s-ar extinde automat numai dacă nu există o ofertă potrivită. Adresa exactă și contactele neaprobate rămân private." },
    ],
  },
  pl: {
    kicker: "Giełda zleceń / Jak to działa", title: "Tak zaczęłoby się zlecenie.", count: "01 — 05",
    columns: "Kolejne etapy", brand: "Planowany proces. Obecnie tylko informacja.",
    tag: "Informacja · publikowanie wstrzymane", guide: "Szczegółowy przewodnik", search: "Kryteria wyszukiwania",
    statusSuffix: "Informacja",
    photoAlts: ["Stolarz pracujący w warsztacie", "Prace ogrodowe", "Fachowiec przy pracy elektrycznej", "Fachowcy omawiają plan", "Stolarz pracujący z narzędziami"],
    paused: "To objaśnienie przedstawia planowany proces. Publiczna rejestracja i publikowanie zleceń są obecnie wstrzymane.",
    steps: [
      { label: "Zadanie", compact: ["Zada-", "nie"], eyebrow: "01 / Opisz zadanie", heading: "Zacznij od szczegółów.",
        description: "W planowanym procesie opiszesz zadanie, branżę, miejscowość i termin. Ogłoszenie i prośba o ofertę kosztują 0 Ft; wynagrodzenie za pracę ustala się osobno." },
      { label: "Szczegóły", compact: ["Szcze-", "góły"], eyebrow: "02 / Miejsce i termin", heading: "Tylko informacje potrzebne do pracy.",
        description: "Opis, miejscowość i termin pomogą fachowcom zrozumieć prośbę. Dokładny adres nie będzie publiczny." },
      { label: "Lokalni fachowcy", compact: ["Lokalni", "fachowcy"], eyebrow: "03 / Najpierw lokalnie", heading: "Najpierw fachowcy z okolicy.",
        description: "W planowanym procesie pierwszeństwo będą mieli lokalni fachowcy z odpowiednią specjalizacją. System nie wysyła obecnie zleceń ani powiadomień." },
      { label: "Oferty", compact: ["Ofer-", "ty"], eyebrow: "04 / Ty wybierasz", heading: "Ty wybierasz odpowiednią ofertę.",
        description: "Możesz przejrzeć zgłoszenia i wybrać tylko fachowca, którego oferta Ci odpowiada. Prośba o ofertę kosztuje 0 Ft; cenę pracy ustala się osobno." },
      { label: "Ustalenia", compact: ["Usta-", "lenia"], eyebrow: "05 / Zasięg i prywatność", heading: "Decyzja i dane pozostają po Twojej stronie.",
        description: "Jeśli nie ma odpowiedniej oferty, po 24 godzinach możesz poprosić o szerszy zasięg; po 48 godzinach rozszerzy się on automatycznie tylko bez odpowiedniej oferty. Dokładny adres i niezatwierdzone dane kontaktowe pozostają prywatne." },
    ],
  },
  nl: {
    kicker: "Werkbeurs / Zo zou het werken", title: "Zo zou een klus beginnen.", count: "01 — 05",
    columns: "De stappen", brand: "Gepland proces. Nu alleen ter informatie.",
    tag: "Informatief · plaatsen is gepauzeerd", guide: "Naar de uitgebreide uitleg", search: "Zoekcriteria",
    statusSuffix: "Informatief",
    photoAlts: ["Timmerman aan het werk in zijn werkplaats", "Tuinwerkzaamheden", "Vakman aan elektrische werkzaamheden", "Vakmensen bespreken een bouwplan", "Timmerman werkt met gereedschap"],
    paused: "Deze uitleg beschrijft de geplande werking. Openbare registratie en het plaatsen van klussen zijn momenteel gepauzeerd.",
    steps: [
      { label: "Klus", compact: ["Klus"], eyebrow: "01 / Beschrijf de klus", heading: "Begin met de details.",
        description: "Bij de geplande aanvraag beschrijft u de klus, het vakgebied, de plaats en de timing. Plaatsen en offertes aanvragen kosten 0 Ft; de prijs van het werk wordt apart afgesproken." },
      { label: "Details", compact: ["Details"], eyebrow: "02 / Plaats en tijd", heading: "Alleen wat nodig is voor het werk.",
        description: "De beschrijving, plaats en timing helpen passende vakmensen de aanvraag te begrijpen. Het exacte adres wordt niet openbaar." },
      { label: "Lokale vakmensen", compact: ["Lokale", "vakmensen"], eyebrow: "03 / Eerst lokaal", heading: "Eerst vakmensen uit de buurt.",
        description: "In het geplande proces krijgen lokale vakmensen met het juiste vakgebied voorrang. Het systeem verstuurt momenteel geen klussen of meldingen." },
      { label: "Offertes", compact: ["Offertes"], eyebrow: "04 / U kiest", heading: "U kiest een passende offerte.",
        description: "U kunt de reacties bekijken en alleen een passende vakman kiezen. Een offerte aanvragen kost 0 Ft; de prijs van het werk wordt apart afgesproken." },
      { label: "Afspraak", compact: ["Afspraak"], eyebrow: "05 / Bereik en privacy", heading: "De keuze en gegevens blijven bij u.",
        description: "Zonder passende offerte kunt u na 24 uur om een groter bereik vragen; na 48 uur wordt het alleen automatisch uitgebreid als er nog geen passende offerte is. Het exacte adres en niet-goedgekeurde contactgegevens blijven privé." },
    ],
  },
  "sr-Latn": {
    kicker: "Berza poslova / Kako bi funkcionisalo", title: "Ovako bi posao počeo.", count: "01 — 05",
    columns: "Koraci procesa", brand: "Planirani proces. Trenutno samo informativno.",
    tag: "Informativno · objavljivanje je pauzirano", guide: "Detaljno uputstvo", search: "Kriterijumi pretrage",
    statusSuffix: "Informativno",
    photoAlts: ["Stolar radi u svojoj radionici", "Radovi u bašti", "Majstor radi na električnim instalacijama", "Majstori razmatraju nacrt", "Stolar radi sa alatom"],
    paused: "Ovo objašnjenje prikazuje planirani način rada. Javna registracija i objavljivanje poslova trenutno su pauzirani.",
    steps: [
      { label: "Zadatak", compact: ["Zada-", "tak"], eyebrow: "01 / Opišite zadatak", heading: "Počnite od detalja.",
        description: "U planiranom procesu opisali biste posao, struku, mesto i vreme. Objavljivanje i zahtev za ponudu koštaju 0 Ft; cenu rada dogovarate posebno." },
      { label: "Detalji", compact: ["Detalji"], eyebrow: "02 / Mesto i vreme", heading: "Samo ono što je važno za posao.",
        description: "Opis, mesto i vreme pomažu odgovarajućim majstorima da razumeju zahtev. Tačna adresa ne bi bila javna." },
      { label: "Lokalni majstori", compact: ["Lokalni", "majstori"], eyebrow: "03 / Prednost lokalnima", heading: "Prvo majstori iz okoline.",
        description: "U planiranom procesu prednost bi imali lokalni majstori odgovarajuće struke. Sistem trenutno ne šalje zadatke ni obaveštenja." },
      { label: "Ponude", compact: ["Ponude"], eyebrow: "04 / Vi birate", heading: "Vi odlučujete o odgovarajućoj ponudi.",
        description: "Pregledali biste ponude i izabrali samo majstora koji vam odgovara. Zahtev za ponudu košta 0 Ft; cenu rada dogovarate posebno." },
      { label: "Dogovor", compact: ["Dogo-", "vor"], eyebrow: "05 / Širi domet i privatnost", heading: "Odluka i podaci ostaju kod vas.",
        description: "Ako nema odgovarajuće ponude, posle 24 sata možete zatražiti širu objavu; posle 48 sati ona bi se proširila automatski samo ako nema odgovarajuće ponude. Tačna adresa i neodobreni kontakt podaci ostaju privatni." },
    ],
  },
  "sr-Cyrl": {
    kicker: "Берза послова / Како би функционисало", title: "Овако би посао почео.", count: "01 — 05",
    columns: "Кораци процеса", brand: "Планирани процес. Тренутно само информативно.",
    tag: "Информативно · објављивање је паузирано", guide: "Детаљно упутство", search: "Критеријуми претраге",
    statusSuffix: "Информативно",
    photoAlts: ["Столар ради у својој радионици", "Радови у башти", "Мајстор ради на електричним инсталацијама", "Мајстори разматрају нацрт", "Столар ради алатом"],
    paused: "Ово објашњење приказује планирани начин рада. Јавна регистрација и објављивање послова тренутно су паузирани.",
    steps: [
      { label: "Задатак", compact: ["Зада-", "так"], eyebrow: "01 / Опишите задатак", heading: "Почните од детаља.",
        description: "У планираном процесу описали бисте посао, струку, место и време. Објављивање и захтев за понуду коштају 0 Ft; цену рада договарате посебно." },
      { label: "Детаљи", compact: ["Детаљи"], eyebrow: "02 / Место и време", heading: "Само оно што је важно за посао.",
        description: "Опис, место и време помажу одговарајућим мајсторима да разумеју захтев. Тачна адреса не би била јавна." },
      { label: "Локални мајстори", compact: ["Локални", "мајстори"], eyebrow: "03 / Предност локалнима", heading: "Прво мајстори из околине.",
        description: "У планираном процесу предност би имали локални мајстори одговарајуће струке. Систем тренутно не шаље задатке ни обавештења." },
      { label: "Понуде", compact: ["Понуде"], eyebrow: "04 / Ви бирате", heading: "Ви одлучујете о одговарајућој понуди.",
        description: "Прегледали бисте понуде и изабрали само мајстора који вам одговара. Захтев за понуду кошта 0 Ft; цену рада договарате посебно." },
      { label: "Договор", compact: ["Дого-", "вор"], eyebrow: "05 / Шири домет и приватност", heading: "Одлука и подаци остају код вас.",
        description: "Ако нема одговарајуће понуде, после 24 сата можете затражити ширу објаву; после 48 сати она би се проширила аутоматски само ако нема одговарајуће понуде. Тачна адреса и неодобрени контакт подаци остају приватни." },
    ],
  },
  it: {
    kicker: "Borsa dei lavori / Come funzionerebbe", title: "Così inizierebbe un lavoro.", count: "01 — 05",
    columns: "Le fasi del processo", brand: "Processo previsto. Per ora solo informativo.",
    tag: "Informativo · pubblicazione sospesa", guide: "Guida completa", search: "Criteri di ricerca",
    statusSuffix: "Informativo",
    photoAlts: ["Falegname al lavoro in officina", "Lavori di giardinaggio", "Tecnico al lavoro su un impianto elettrico", "Artigiani discutono un progetto", "Falegname al lavoro con gli attrezzi"],
    paused: "Questa spiegazione descrive il funzionamento previsto. Registrazione pubblica e pubblicazione dei lavori sono attualmente sospese.",
    steps: [
      { label: "Incarico", compact: ["Inca-", "rico"], eyebrow: "01 / Descrivi l'incarico", heading: "Si comincia dai dettagli.",
        description: "Nel flusso previsto descriveresti il lavoro, la professione, la località e i tempi. Pubblicare e richiedere preventivi costa 0 Ft; il compenso si concorda separatamente." },
      { label: "Dettagli", compact: ["Detta-", "gli"], eyebrow: "02 / Luogo e tempi", heading: "Solo ciò che serve al lavoro.",
        description: "Descrizione, località e tempi aiuterebbero i professionisti adatti a capire la richiesta. L'indirizzo esatto non sarebbe pubblico." },
      { label: "Professionisti locali", compact: ["Locali", "professionisti"], eyebrow: "03 / Priorità locale", heading: "Prima i professionisti della zona.",
        description: "Nel processo previsto avrebbero la priorità i professionisti locali con la competenza adatta. Al momento il sistema non invia incarichi o notifiche." },
      { label: "Preventivi", compact: ["Preven-", "tivi"], eyebrow: "04 / Scegli tu", heading: "Decidi tu quale proposta fa al caso tuo.",
        description: "Potresti valutare le proposte e scegliere solo un professionista adatto. La richiesta di preventivo costa 0 Ft; il compenso si concorda separatamente." },
      { label: "Accordo", compact: ["Accor-", "do"], eyebrow: "05 / Portata e privacy", heading: "Decisione e dati restano sotto il tuo controllo.",
        description: "Se non c'è una proposta adatta, dopo 24 ore potresti chiedere una maggiore diffusione; dopo 48 ore si allargherebbe automaticamente solo in assenza di offerte adatte. Indirizzo esatto e contatti non autorizzati restano privati." },
    ],
  },
};

function localeForPage(): Locale {
  if (typeof document === "undefined") return "hu";
  const host = location.hostname.toLowerCase().replace(/^www\./, "");
  const countries: Record<string, Locale> = { "szakmester.hu": "hu", "fachmeister.eu": "de", "masterbun.ro": "ro", "dobrymistrz.pl": "pl", "werkbijons.eu": "nl", "mastrolavoro.it": "it" };
  if (countries[host]) return countries[host];
  const raw = location.hash.startsWith("#/") ? location.hash.slice(1).split("?")[0] : location.pathname;
  const prefix = location.pathname.match(/^\/(szakmester|fachmeister|masterbun|dobrymistrz|werkbijons|mastrolavoro)(?:\/|$)/)?.[1];
  const previews: Record<string, Locale> = { szakmester: "hu", fachmeister: "de", masterbun: "ro", dobrymistrz: "pl", werkbijons: "nl", mastrolavoro: "it" };
  if (prefix) return previews[prefix];
  const path = decodeURI(raw).toLowerCase();
  if (path.startsWith("/munkaborze")) return "hu";
  if (path.startsWith("/bursa-de-lucrari")) return "ro";
  if (path.startsWith("/gielda-zlecen")) return "pl";
  if (path.startsWith("/klussenmarkt")) return "nl";
  if (path.startsWith("/бурза-рада")) return "sr-Cyrl";
  if (path.startsWith("/burza-rada")) return "sr-Latn";
  if (path.startsWith("/jobborse")) return "de";
  if (path.startsWith("/lavori") || path.startsWith("/lavoro")) return "it";
  const lang = document.documentElement.lang.toLowerCase().replace(/_/g, "-");
  if (/^sr-(?:cyrl|rs)(?:-|$)/.test(lang)) return "sr-Cyrl";
  if (/^(?:sr|hr)(?:-|$)/.test(lang)) return "sr-Latn";
  for (const code of ["de", "ro", "pl", "nl", "it"] as const) {
    if (lang === code || lang.startsWith(`${code}-`)) return code;
  }
  return "hu";
}

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function JobBoardHeroCopy() {
  const locale = localeForPage();
  // Italy remains prelaunch; retain its previous images without activating it.
  const photos = locale === "it"
    ? ["hero-carpenter.jpg", "hero-garden.jpg", "hero-jobseeker.jpg", "hero-masters.jpg", "hero-shop.jpg"]
      .map((file, index) => ({ file, small: file, alt: copy.it.photoAlts[index] }))
    : sceneManifest[locale];
  const text = copy[locale];
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const paused = hovered || focused || reducedMotion;

  useEffect(() => {
    const scope = window as Window & { __JOB_BOARD_HERO_COPY_NATIVE__?: boolean };
    scope.__JOB_BOARD_HERO_COPY_NATIVE__ = true;
    document.querySelector("[data-job-board-hero-copy-compat]")?.remove();
    return () => { scope.__JOB_BOARD_HERO_COPY_NATIVE__ = false; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % text.steps.length), 8000);
    return () => window.clearTimeout(timer);
  }, [active, paused, text.steps.length]);

  const step = text.steps[active];
  const current = photos[active];
  const guideHref = document.querySelector("[data-munkaborze-presentation]") ? "#job-guide" : "#munkaborze-guide";

  return (
    <section
      className={`direction-hero${paused ? " is-paused" : ""}`}
      aria-label={text.columns}
      data-job-board-hero-copy="v1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="direction-hero__left">
        <div className="direction-hero__intro">
          <div><p className="direction-hero__kicker">{text.kicker}</p><h1>{text.title}</h1></div>
          <span className="direction-hero__count">{text.count}</span>
        </div>
        <nav className="direction-hero__columns" aria-label={text.columns}>
          {text.steps.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`direction-hero__column${index === active ? " is-active" : ""}`}
              aria-label={`${item.label} — ${text.columns}`}
              aria-current={index === active ? "step" : undefined}
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              style={{ font: "inherit", padding: 0, border: 0, textAlign: "left", cursor: "pointer" }}
            >
              <span className="direction-hero__column-art" style={{
                backgroundImage: `url("${image(photos[index].small)}")`,
                "--tile-zoom-idle": 1.08, "--tile-zoom-start": 1, "--tile-zoom-end": 1.1,
              } as CSSProperties} aria-hidden="true" />
              <span className="direction-hero__column-number" aria-hidden="true">0{index + 1}</span>
              <span className="direction-hero__column-label" aria-hidden={index === active}>
                {item.compact.map((line) => <span key={line}>{line}</span>)}
              </span>
              <span className="direction-hero__column-expanded" aria-hidden={index !== active}>
                <strong>{item.label}</strong><small>{text.guide} ↗</small>
              </span>
            </button>
          ))}
        </nav>
        <div className="direction-hero__rail" aria-hidden="true"><span key={`${active}-${paused ? "pause" : "run"}`} /></div>
      </div>
      <div className="direction-hero__right">
        {photos.map((photo, index) => (
          <img key={photo.file} className={`direction-hero__image${index === active ? " is-active" : ""}`}
            src={image(photo.file)} srcSet={`${image(photo.small)} 640w, ${image(photo.file)} 1024w`}
            sizes="(max-width: 900px) 100vw, 52vw"
            alt={index === active ? photo.alt : ""} aria-hidden={index !== active}
            loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"}
            style={{ "--media-zoom": 1, "--media-zoom-start": 1.045 } as CSSProperties} />
        ))}
        <div className="direction-hero__shade" aria-hidden="true" />
        <div className="direction-hero__topline" aria-hidden="true"><span>{text.brand}</span><span>0{active + 1} / 05</span></div>
        <div className="direction-hero__story" key={`${locale}-${active}`}>
          <p className="direction-hero__eyebrow">{step.eyebrow} / {text.statusSuffix}</p>
          <h2>{step.heading}</h2>
          <p>{step.description}</p>
          <p className="direction-hero__status-copy" style={{ marginTop: 11, color: "#ffca9e", fontSize: 12, lineHeight: 1.45 }}>{text.paused}</p>
          <a href={guideHref} onClick={(event) => {
            event.preventDefault();
            document.querySelector("#job-guide, #munkaborze-guide, .job-search__prelude")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
          }} className="direction-hero__cta" data-testid="link-job-board-guide">
            {text.guide}<ArrowUpRight aria-hidden="true" />
          </a>
          <a className="direction-hero__secondary" href={document.querySelector("#job-search-filters") ? "#job-search-filters" : "#hirdetesek"}
            onClick={(event) => {
              event.preventDefault();
              document.querySelector("#job-search-filters, #hirdetesek, .job-search__panel")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
            }}
            style={{ display: "inline-block", marginLeft: 16, color: "#fff8f1", fontSize: 12, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 4 }}>
            {text.search}
          </a>
        </div>
        <div className="direction-hero__footer" aria-hidden="true" />
      </div>
    </section>
  );
}
