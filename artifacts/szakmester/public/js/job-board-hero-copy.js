/* Munkaborze picture-based explainer compatibility widget v1.0.0
   Safe for the legacy public bundle; native React pages own their own widget. */
(() => {
  "use strict";
  if (window.__JOB_BOARD_HERO_COPY_SCRIPT_V1__) return;
  window.__JOB_BOARD_HERO_COPY_SCRIPT_V1__ = true;
  const loader = document.currentScript;
  const assetRoot = new URL("../", loader.src);
  const asset = (file) => new URL(file, assetRoot).href;
  const routeLocales = new Map([
    ["/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok", "hu"],
    ["/jobborse", "de"], ["/bursa-de-lucrari", "ro"], ["/gielda-zlecen", "pl"],
    ["/klussenmarkt", "nl"], ["/klussenmarkt/", "nl"], ["/burza-rada", "sr-Latn"],
    ["/бурза-рада", "sr-Cyrl"], ["/berza-poslova", "sr-Latn"], ["/берза-послова", "sr-Cyrl"],
    ["/lavori", "it"], ["/lavoro", "it"],
  ]);
  const photos = [
    ["hero-carpenter.jpg", "Asztalos dolgozik egy faanyagon a műhelyében"],
    ["hero-garden.jpg", "Idős hölgy megmutatja a kertjét"],
    ["hero-jobseeker.jpg", "Szakember villamos munkán dolgozik"],
    ["hero-masters.jpg", "Szakemberek közösen néznek át egy tervrajzot a műhelyben"],
    ["hero-shop.jpg", "Asztalos munkája és szerszámai egy műhelyben"],
  ];
  const imageFiles = loader.dataset.heroCopyImages
    ? JSON.parse(loader.dataset.heroCopyImages) : photos.map(([file]) => file);
  if (!Array.isArray(imageFiles) || imageFiles.length !== photos.length ||
      imageFiles.some((file, index) => file !== photos[index][0] &&
        file !== photos[index][0].replace(/^hero-/, "country-hero-") &&
        !/^job-board-scenes\/[a-z0-9-]+-1024\.webp$/.test(file))) {
    throw new Error("Invalid job-board hero image inventory");
  }
  const locales = {
    hu: {
      kicker: "Munkabörze / Hogyan működik?", title: "Így haladna a munka.", columns: "A folyamat lépései",
      brand: "Tervezett működés. Jelenleg tájékoztató.", tag: "Tájékoztató · a feladás szünetel",
      guide: "A részletes útmutatóhoz", search: "Keresési szempontok", paused: "A bemutató a tervezett működést ismerteti. A nyilvános regisztráció és munkafeladás jelenleg szünetel.",
      steps: [
        ["Feladat", "Feladat", "01 / A feladat leírása", "Kezdje a részletekkel.", "A tervezett feladásnál leírná a munkát, megadná a szakmát, a települést és az időzítést. A hirdetés és az ajánlatkérés 0 Ft; a munka díjáról külön állapodnának meg."],
        ["Részletek", "Részle-|tek", "02 / Hely és idő", "Csak ami a munkához kell.", "A feladat leírása, a település és az időzítés segítene a megfelelő mestereknek megérteni a kérést. A pontos cím nem jelenne meg nyilvánosan."],
        ["Helyi mesterek", "Helyi|mesterek", "03 / Elsőbbség a közelben", "Először a helyi mesterek.", "A tervezett folyamatban a megfelelő szakmájú, helyi mesterek kapnának elsőbbséget. A rendszer jelenleg nem küld munkafeladatokat vagy értesítéseket."],
        ["Ajánlatok", "Ajánla-|tok", "04 / Ön választ", "Ön dönt a megfelelő ajánlatról.", "Átnézhetné a beérkező ajánlatokat, és csak az Önnek megfelelő mestert választaná. Az ajánlatkérés 0 Ft; a munka díját külön beszélnék meg."],
        ["Megállapodás", "Megálla-|podás", "05 / További elérés és adatvédelem", "A döntés és az adatok Önnél maradnak.", "Megfelelő ajánlat hiányában 24 óra után Ön kérhetné a szélesebb megjelenést; 48 óra után az csak automatikusan, megfelelő ajánlat nélkül történne. Pontos cím és nem jóváhagyott elérhetőség nem kerülne nyilvánosságra."],
      ],
    },
    de: {
      kicker: "Arbeitsbörse / So würde es funktionieren", title: "So würde ein Auftrag starten.", columns: "Ablauf in fünf Schritten",
      brand: "Geplanter Ablauf. Derzeit nur Information.", tag: "Information · Auftragseinstellung pausiert",
      guide: "Zum ausführlichen Leitfaden", search: "Suchkriterien", paused: "Diese Übersicht beschreibt den geplanten Ablauf. Öffentliche Registrierung und Auftragseinstellung sind derzeit pausiert.",
      steps: [
        ["Aufgabe", "Aufga-|be", "01 / Aufgabe beschreiben", "Es beginnt mit den Details.", "Bei einer künftigen Anfrage würden Sie Arbeit, Gewerk, Ort und Zeitrahmen beschreiben. Veröffentlichung und Angebotsanfrage kosten 0 Ft; der Arbeitspreis wird separat vereinbart."],
        ["Details", "Details", "02 / Ort und Zeit", "Nur, was für die Arbeit zählt.", "Beschreibung, Ort und Zeit helfen passenden Handwerkern, die Anfrage einzuschätzen. Die genaue Adresse würde nicht öffentlich angezeigt."],
        ["Lokale Handwerker", "Lokale|Handwerker", "03 / Vorrang vor Ort", "Zuerst die Handwerker aus der Nähe.", "Im geplanten Ablauf hätten passende lokale Handwerker Vorrang. Derzeit versendet das System keine Aufträge oder Benachrichtigungen."],
        ["Angebote", "Ange-|bote", "04 / Sie entscheiden", "Sie wählen ein passendes Angebot.", "Sie könnten eingehende Angebote prüfen und nur einen passenden Handwerker auswählen. Die Anfrage kostet 0 Ft; der Arbeitspreis wird separat vereinbart."],
        ["Vereinbarung", "Verein-|barung", "05 / Weitere Reichweite und Datenschutz", "Entscheidung und Daten bleiben bei Ihnen.", "Gibt es kein passendes Angebot, könnten Sie nach 24 Stunden eine größere Reichweite anfragen; nach 48 Stunden würde sie nur ohne passendes Angebot automatisch erweitert. Genaue Adresse und nicht freigegebene Kontaktdaten bleiben privat."],
      ],
    },
    ro: {
      kicker: "Bursa de lucru / Cum ar funcționa", title: "Așa ar începe o lucrare.", columns: "Pașii procesului",
      brand: "Proces planificat. Momentan, doar informativ.", tag: "Informativ · publicarea este suspendată",
      guide: "Ghidul detaliat", search: "Criterii de căutare", paused: "Această prezentare descrie funcționarea planificată. Înregistrarea publică și publicarea lucrărilor sunt suspendate momentan.",
      steps: [
        ["Lucrarea", "Lucra-|rea", "01 / Descrieți lucrarea", "Totul începe cu detaliile.", "În fluxul planificat, ați descrie lucrarea, meseria, localitatea și perioada dorită. Publicarea și solicitarea ofertelor costă 0 Ft; prețul lucrării se stabilește separat."],
        ["Detalii", "Detalii", "02 / Loc și timp", "Doar ce este necesar lucrării.", "Descrierea, localitatea și perioada îi ajută pe meșterii potriviți să înțeleagă solicitarea. Adresa exactă nu ar fi publică."],
        ["Meșteri locali", "Meșteri|locali", "03 / Prioritate locală", "Mai întâi meșterii din zonă.", "În procesul planificat, meșterii locali cu specializarea potrivită ar avea prioritate. Sistemul nu trimite momentan lucrări sau notificări."],
        ["Oferte", "Ofer-|te", "04 / Dvs. alegeți", "Dvs. decideți ce ofertă vi se potrivește.", "Ați putea analiza ofertele și alege doar un meșter potrivit. Solicitarea de ofertă costă 0 Ft; prețul lucrării se stabilește separat."],
        ["Acord", "Acord", "05 / Vizibilitate și confidențialitate", "Decizia și datele rămân la dvs.", "Fără o ofertă potrivită, după 24 de ore ați putea cere extinderea vizibilității; după 48 de ore aceasta s-ar extinde automat numai dacă nu există o ofertă potrivită. Adresa exactă și contactele neaprobate rămân private."],
      ],
    },
    pl: {
      kicker: "Giełda zleceń / Jak to działa", title: "Tak zaczęłoby się zlecenie.", columns: "Kolejne etapy",
      brand: "Planowany proces. Obecnie tylko informacja.", tag: "Informacja · publikowanie wstrzymane",
      guide: "Szczegółowy przewodnik", search: "Kryteria wyszukiwania", paused: "To objaśnienie przedstawia planowany proces. Publiczna rejestracja i publikowanie zleceń są obecnie wstrzymane.",
      steps: [
        ["Zadanie", "Zada-|nie", "01 / Opisz zadanie", "Zacznij od szczegółów.", "W planowanym procesie opiszesz zadanie, branżę, miejscowość i termin. Ogłoszenie i prośba o ofertę kosztują 0 Ft; wynagrodzenie za pracę ustala się osobno."],
        ["Szczegóły", "Szcze-|góły", "02 / Miejsce i termin", "Tylko informacje potrzebne do pracy.", "Opis, miejscowość i termin pomogą fachowcom zrozumieć prośbę. Dokładny adres nie będzie publiczny."],
        ["Lokalni fachowcy", "Lokalni|fachowcy", "03 / Najpierw lokalnie", "Najpierw fachowcy z okolicy.", "W planowanym procesie pierwszeństwo będą mieli lokalni fachowcy z odpowiednią specjalizacją. System nie wysyła obecnie zleceń ani powiadomień."],
        ["Oferty", "Ofer-|ty", "04 / Ty wybierasz", "Ty wybierasz odpowiednią ofertę.", "Możesz przejrzeć zgłoszenia i wybrać tylko fachowca, którego oferta Ci odpowiada. Prośba o ofertę kosztuje 0 Ft; cenę pracy ustala się osobno."],
        ["Ustalenia", "Usta-|lenia", "05 / Zasięg i prywatność", "Decyzja i dane pozostają po Twojej stronie.", "Jeśli nie ma odpowiedniej oferty, po 24 godzinach możesz poprosić o szerszy zasięg; po 48 godzinach rozszerzy się on automatycznie tylko bez odpowiedniej oferty. Dokładny adres i niezatwierdzone dane kontaktowe pozostają prywatne."],
      ],
    },
    nl: {
      kicker: "Werkbeurs / Zo zou het werken", title: "Zo zou een klus beginnen.", columns: "De stappen",
      brand: "Gepland proces. Nu alleen ter informatie.", tag: "Informatief · plaatsen is gepauzeerd",
      guide: "Naar de uitgebreide uitleg", search: "Zoekcriteria", paused: "Deze uitleg beschrijft de geplande werking. Openbare registratie en het plaatsen van klussen zijn momenteel gepauzeerd.",
      steps: [
        ["Klus", "Klus", "01 / Beschrijf de klus", "Begin met de details.", "Bij de geplande aanvraag beschrijft u de klus, het vakgebied, de plaats en de timing. Plaatsen en offertes aanvragen kosten 0 Ft; de prijs van het werk wordt apart afgesproken."],
        ["Details", "Details", "02 / Plaats en tijd", "Alleen wat nodig is voor het werk.", "De beschrijving, plaats en timing helpen passende vakmensen de aanvraag te begrijpen. Het exacte adres wordt niet openbaar."],
        ["Lokale vakmensen", "Lokale|vakmensen", "03 / Eerst lokaal", "Eerst vakmensen uit de buurt.", "In het geplande proces krijgen lokale vakmensen met het juiste vakgebied voorrang. Het systeem verstuurt momenteel geen klussen of meldingen."],
        ["Offertes", "Offertes", "04 / U kiest", "U kiest een passende offerte.", "U kunt de reacties bekijken en alleen een passende vakman kiezen. Een offerte aanvragen kost 0 Ft; de prijs van het werk wordt apart afgesproken."],
        ["Afspraak", "Afspraak", "05 / Bereik en privacy", "De keuze en gegevens blijven bij u.", "Zonder passende offerte kunt u na 24 uur om een groter bereik vragen; na 48 uur wordt het alleen automatisch uitgebreid als er nog geen passende offerte is. Het exacte adres en niet-goedgekeurde contactgegevens blijven privé."],
      ],
    },
    "sr-Latn": {
      kicker: "Berza poslova / Kako bi funkcionisalo", title: "Ovako bi posao počeo.", columns: "Koraci procesa",
      brand: "Planirani proces. Trenutno samo informativno.", tag: "Informativno · objavljivanje je pauzirano",
      guide: "Detaljno uputstvo", search: "Kriterijumi pretrage", paused: "Ovo objašnjenje prikazuje planirani način rada. Javna registracija i objavljivanje poslova trenutno su pauzirani.",
      steps: [
        ["Zadatak", "Zada-|tak", "01 / Opišite zadatak", "Počnite od detalja.", "U planiranom procesu opisali biste posao, struku, mesto i vreme. Objavljivanje i zahtev za ponudu koštaju 0 Ft; cenu rada dogovarate posebno."],
        ["Detalji", "Detalji", "02 / Mesto i vreme", "Samo ono što je važno za posao.", "Opis, mesto i vreme pomažu odgovarajućim majstorima da razumeju zahtev. Tačna adresa ne bi bila javna."],
        ["Lokalni majstori", "Lokalni|majstori", "03 / Prednost lokalnima", "Prvo majstori iz okoline.", "U planiranom procesu prednost bi imali lokalni majstori odgovarajuće struke. Sistem trenutno ne šalje zadatke ni obaveštenja."],
        ["Ponude", "Ponude", "04 / Vi birate", "Vi odlučujete o odgovarajućoj ponudi.", "Pregledali biste ponude i izabrali samo majstora koji vam odgovara. Zahtev za ponudu košta 0 Ft; cenu rada dogovarate posebno."],
        ["Dogovor", "Dogo-|vor", "05 / Širi domet i privatnost", "Odluka i podaci ostaju kod vas.", "Ako nema odgovarajuće ponude, posle 24 sata možete zatražiti širu objavu; posle 48 sati ona bi se proširila automatski samo ako nema odgovarajuće ponude. Tačna adresa i neodobreni kontakt podaci ostaju privatni."],
      ],
    },
    "sr-Cyrl": {
      kicker: "Берза послова / Како би функционисало", title: "Овако би посао почео.", columns: "Кораци процеса",
      brand: "Планирани процес. Тренутно само информативно.", tag: "Информативно · објављивање је паузирано",
      guide: "Детаљно упутство", search: "Критеријуми претраге", paused: "Ово објашњење приказује планирани начин рада. Јавна регистрација и објављивање послова тренутно су паузирани.",
      steps: [
        ["Задатак", "Зада-|так", "01 / Опишите задатак", "Почните од детаља.", "У планираном процесу описали бисте посао, струку, место и време. Објављивање и захтев за понуду коштају 0 Ft; цену рада договарате посебно."],
        ["Детаљи", "Детаљи", "02 / Место и време", "Само оно што је важно за посао.", "Опис, место и време помажу одговарајућим мајсторима да разумеју захтев. Тачна адреса не би била јавна."],
        ["Локални мајстори", "Локални|мајстори", "03 / Предност локалнима", "Прво мајстори из околине.", "У планираном процесу предност би имали локални мајстори одговарајуће струке. Систем тренутно не шаље задатке ни обавештења."],
        ["Понуде", "Понуде", "04 / Ви бирате", "Ви одлучујете о одговарајућој понуди.", "Прегледали бисте понуде и изабрали само мајстора који вам одговара. Захтев за понуду кошта 0 Ft; цену рада договарате посебно."],
        ["Договор", "Дого-|вор", "05 / Шири домет и приватност", "Одлука и подаци остају код вас.", "Ако нема одговарајуће понуде, после 24 сата можете затражити ширу објаву; после 48 сати она би се проширила аутоматски само ако нема одговарајуће понуде. Тачна адреса и неодобрени контакт подаци остају приватни."],
      ],
    },
    it: {
      kicker: "Borsa dei lavori / Come funzionerebbe", title: "Così inizierebbe un lavoro.", columns: "Le fasi del processo",
      brand: "Processo previsto. Per ora solo informativo.", tag: "Informativo · pubblicazione sospesa",
      guide: "Guida completa", search: "Criteri di ricerca", paused: "Questa spiegazione descrive il funzionamento previsto. Registrazione pubblica e pubblicazione dei lavori sono attualmente sospese.",
      steps: [
        ["Incarico", "Inca-|rico", "01 / Descrivi l'incarico", "Si comincia dai dettagli.", "Nel flusso previsto descriveresti il lavoro, la professione, la località e i tempi. Pubblicare e richiedere preventivi costa 0 Ft; il compenso si concorda separatamente."],
        ["Dettagli", "Detta-|gli", "02 / Luogo e tempi", "Solo ciò che serve al lavoro.", "Descrizione, località e tempi aiuterebbero i professionisti adatti a capire la richiesta. L'indirizzo esatto non sarebbe pubblico."],
        ["Professionisti locali", "Locali|professionisti", "03 / Priorità locale", "Prima i professionisti della zona.", "Nel processo previsto avrebbero la priorità i professionisti locali con la competenza adatta. Al momento il sistema non invia incarichi o notifiche."],
        ["Preventivi", "Preven-|tivi", "04 / Scegli tu", "Decidi tu quale proposta fa al caso tuo.", "Potresti valutare le proposte e scegliere solo un professionista adatto. La richiesta di preventivo costa 0 Ft; il compenso si concorda separatamente."],
        ["Accordo", "Accor-|do", "05 / Portata e privacy", "Decisione e dati restano sotto il tuo controllo.", "Se non c'è una proposta adatta, dopo 24 ore potresti chiedere una maggiore diffusione; dopo 48 ore si allargherebbe automaticamente solo in assenza di offerte adatte. Indirizzo esatto e contatti non autorizzati restano privati."],
      ],
    },
  };

  const currentPath = () => {
    const raw = location.hash.split("?")[0].startsWith("#/")
      ? location.hash.split("?")[0].slice(1) : location.pathname;
    const prefix = assetRoot.pathname.replace(/\/$/, "");
    const relative = prefix && raw.startsWith(prefix + "/") ? raw.slice(prefix.length) : raw;
    try { return decodeURI(relative).replace(/\/$/, "") || "/"; } catch { return ""; }
  };

  function locale() {
    const host = location.hostname.toLowerCase().replace(/^www\./, "");
    const countries = { "szakmester.hu": "hu", "fachmeister.eu": "de", "masterbun.ro": "ro", "dobrymistrz.pl": "pl", "werkbijons.eu": "nl", "mastrolavoro.it": "it" };
    if (countries[host]) return countries[host];
    const routeLocale = routeLocales.get(currentPath().toLowerCase());
    if (routeLocale) return routeLocale;
    const lang = document.documentElement.lang.toLowerCase().replace(/_/g, "-");
    if (/^sr-(?:cyrl|rs)(?:-|$)/.test(lang)) return "sr-Cyrl";
    if (/^(?:sr|hr)(?:-|$)/.test(lang)) return "sr-Latn";
    for (const id of ["de", "ro", "pl", "nl", "it"]) if (lang === id || lang.startsWith(id + "-")) return id;
    return "hu";
  }

  function ensureCss() {
    if (document.querySelector('link[data-job-board-hero-copy-css]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = asset("css/job-board-hero-copy.css?v=1.0.0");
    link.dataset.jobBoardHeroCopyCss = "1.0.0";
    document.head.append(link);
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  const sceneAlts = {
    hu: ["A megrendelő lefotózza a javítandó fürdőszobai burkolatot", "A megrendelő telefonon megadja a munka adatait", "Egy helyi mester telefonján megnézi a munkakérést", "A megrendelő laptopon összehasonlítja az ajánlatokat", "A megrendelő és a kiválasztott mester kézfogással egyeztet"],
    de: ["Eine Auftraggeberin fotografiert die beschädigten Badfliesen", "Die Auftraggeberin trägt die Auftragsdaten am Smartphone ein", "Ein Handwerker aus der Nähe sieht die Anfrage auf seinem Smartphone", "Die Auftraggeberin vergleicht Angebote am Laptop", "Die Auftraggeberin und der ausgewählte Handwerker begrüßen sich mit Handschlag"],
    ro: ["Clienta fotografiază placarea deteriorată din baie", "Clienta introduce detaliile lucrării pe telefon", "Un meșter local vede solicitarea pe telefon", "Clienta compară ofertele pe laptop", "Clienta și meșterul ales discută și își strâng mâna"],
    pl: ["Zleceniodawczyni fotografuje uszkodzone płytki w łazience", "Zleceniodawczyni wpisuje szczegóły pracy na telefonie", "Lokalny fachowiec ogląda zapytanie na telefonie", "Zleceniodawczyni porównuje oferty na laptopie", "Zleceniodawczyni i wybrany fachowiec witają się uściskiem dłoni"],
    nl: ["Een opdrachtgever fotografeert beschadigde badkamertegels", "De opdrachtgever voert de klusgegevens op haar telefoon in", "Een lokale vakman bekijkt de aanvraag op zijn telefoon", "De opdrachtgever vergelijkt offertes op een laptop", "De opdrachtgever en de gekozen vakman begroeten elkaar met een handdruk"],
    "sr-Latn": ["Naručiteljka fotografiše oštećene pločice u kupatilu", "Naručiteljka unosi podatke o poslu na telefonu", "Lokalni majstor gleda zahtev na telefonu", "Naručiteljka upoređuje ponude na laptopu", "Naručiteljka i izabrani majstor dogovaraju posao uz rukovanje"],
    "sr-Cyrl": ["Наручитељка фотографише оштећене плочице у купатилу", "Наручитељка уноси податке о послу на телефону", "Локални мајстор гледа захтев на телефону", "Наручитељка упоређује понуде на лаптопу", "Наручитељка и изабрани мајстор договарају посао уз руковање"],
  };
  const smallFile = (file) => file.replace(/-1024\.webp$/, "-640.webp");
  const photoAlt = (index) => sceneAlts[locale()]?.[index] || photos[index][1];
  function setSceneImage(image, index) {
    const file = imageFiles[index], full = asset("images/" + file);
    if (image.src !== full) image.src = full;
    if (file.startsWith("job-board-scenes/")) {
      const variants = `${asset("images/" + smallFile(file))} 640w, ${full} 1024w`;
      if (image.srcset !== variants) image.srcset = variants;
      image.sizes = "(max-width: 900px) 100vw, 52vw";
      image.alt = image.classList.contains("is-active") ? photoAlt(index) : "";
    }
  }
  function updateNativeScenes(root) {
    const images = root.querySelectorAll(".direction-hero__image");
    if (images.length !== 5) return;
    images.forEach(setSceneImage);
    root.querySelectorAll(".direction-hero__column-art").forEach((art, index) => {
      const background = `url("${asset("images/" + smallFile(imageFiles[index]))}")`;
      if (art.style.backgroundImage !== background) art.style.backgroundImage = background;
    });
  }

  function render() {
    const language = locales[locale()] || locales.hu;
    let active = 0;
    let hovered = false;
    let focused = false;
    let timer;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const root = node("section", "direction-hero");
    root.dataset.jobBoardHeroCopyCompat = "1.0.0";
    root.setAttribute("aria-label", language.columns);
    const left = node("div", "direction-hero__left");
    const intro = node("div", "direction-hero__intro");
    const introCopy = node("div");
    introCopy.append(node("p", "direction-hero__kicker", language.kicker), node("h1", "", language.title));
    intro.append(introCopy, node("span", "direction-hero__count", "01 — 05"));
    const columns = node("nav", "direction-hero__columns");
    columns.setAttribute("aria-label", language.columns);
    const rail = node("div", "direction-hero__rail");
    rail.setAttribute("aria-hidden", "true");
    const railProgress = node("span");
    rail.append(railProgress);
    const right = node("div", "direction-hero__right");
    const columnArt = [];
    const imageNodes = photos.map(([file, alt], index) => {
      const image = node("img", "direction-hero__image");
      setSceneImage(image, index);
      image.decoding = "async";
      image.addEventListener("error", () => { image.dataset.sceneError = "true"; });
      image.alt = index === 0 ? photoAlt(index) : "";
      image.loading = index === 0 ? "eager" : "lazy";
      image.fetchPriority = index === 0 ? "high" : "auto";
      image.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      image.style.setProperty("--media-zoom", "1");
      image.style.setProperty("--media-zoom-start", "1.045");
      if (index === 0) image.classList.add("is-active");
      return image;
    });
    imageNodes.forEach((image) => right.append(image));
    const shade = node("div", "direction-hero__shade");
    shade.setAttribute("aria-hidden", "true");
    const topline = node("div", "direction-hero__topline");
    topline.setAttribute("aria-hidden", "true");
    const brand = node("span", "", language.brand);
    brand.dataset.heroCopyBrand = "";
    const count = node("span", "", "01 / 05");
    count.dataset.heroCopyCount = "";
    topline.append(brand, count);
    const story = node("div", "direction-hero__story");
    const storyEyebrow = node("p", "direction-hero__eyebrow");
    const heading = node("h2");
    const description = node("p");
    const status = node("p", "", language.paused);
    status.style.cssText = "margin-top:11px;color:#ffca9e;font-size:12px;line-height:1.45";
    const guide = node("a", "direction-hero__cta", language.guide);
    guide.href = "#job-guide";
    guide.dataset.testid = "link-job-board-guide";
    guide.addEventListener("click", (event) => {
      event.preventDefault();
      const target = root.parentElement.querySelector("#job-guide, #munkaborze-guide, .job-search__prelude, .information-guide, .how-it-works-card") || root.nextElementSibling;
      target?.scrollIntoView({ behavior: media.matches ? "auto" : "smooth", block: "start" });
    });
    guide.innerHTML += '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"></path><path d="M7 17 17 7"></path></svg>';
    const search = node("a", "", language.search);
    search.href = "#job-search-filters";
    search.style.cssText = "display:inline-block;margin-left:16px;color:#fff8f1;font-size:12px;font-weight:700;text-decoration:underline;text-underline-offset:4px";
    search.addEventListener("click", (event) => {
      event.preventDefault();
      const target = root.parentElement.querySelector("#job-search-filters, #hirdetesek, .job-search__panel, .job-live__panel");
      if (target) target.scrollIntoView({ behavior: media.matches ? "auto" : "smooth", block: "start" });
      else {
        activate(1);
        right.scrollIntoView({ behavior: media.matches ? "auto" : "smooth", block: "start" });
      }
    });
    story.append(storyEyebrow, heading, description, status, guide, search);
    const footer = node("div", "direction-hero__footer");
    footer.setAttribute("aria-hidden", "true");
    right.append(shade, topline, story, footer);
    left.append(intro, columns, rail);
    root.append(left, right);

    const selectors = language.steps.map((step, index) => {
      const button = node("button", "direction-hero__column");
      button.type = "button";
      button.style.cssText = "font:inherit;padding:0;border:0;text-align:left;cursor:pointer";
      button.setAttribute("aria-label", `${step[0]} — ${language.columns}`);
      button.setAttribute("aria-current", index === 0 ? "step" : "false");
      const art = node("span", "direction-hero__column-art");
      // Reuse the same URL as the large image. CSS layers are not fallbacks:
      // two background URLs download both images even when the first succeeds.
      art.style.backgroundImage = `url("${asset("images/" + smallFile(imageFiles[index]))}")`;
      columnArt.push(art);
      art.style.setProperty("--tile-zoom-idle", "1.08");
      art.style.setProperty("--tile-zoom-start", "1");
      art.style.setProperty("--tile-zoom-end", "1.1");
      art.setAttribute("aria-hidden", "true");
      const number = node("span", "direction-hero__column-number", `0${index + 1}`);
      number.setAttribute("aria-hidden", "true");
      const compact = node("span", "direction-hero__column-label");
      compact.setAttribute("aria-hidden", index === 0 ? "true" : "false");
      step[1].split("|").forEach((line) => compact.append(node("span", "", line)));
      const expanded = node("span", "direction-hero__column-expanded");
      expanded.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      expanded.append(node("strong", "", step[0]), node("small", "", `${language.guide} ↗`));
      button.append(art, number, compact, expanded);
      button.addEventListener("click", () => activate(index));
      button.addEventListener("mouseenter", () => activate(index));
      button.addEventListener("focus", () => activate(index));
      columns.append(button);
      return button;
    });

    function activate(index) {
      active = index;
      selectors.forEach((button, i) => {
        button.classList.toggle("is-active", i === index);
        button.setAttribute("aria-current", i === index ? "step" : "false");
        button.querySelector(".direction-hero__column-label").setAttribute("aria-hidden", i === index ? "true" : "false");
        button.querySelector(".direction-hero__column-expanded").setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      imageNodes.forEach((image, i) => {
        image.classList.toggle("is-active", i === index);
        image.alt = i === index ? photoAlt(i) : "";
        image.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      const step = language.steps[index];
      storyEyebrow.textContent = `${step[2]} / ${language.tag}`;
      heading.textContent = step[3];
      description.textContent = step[4];
      count.textContent = `0${index + 1} / 05`;
      story.classList.remove("hero-copy-story-enter");
      void story.offsetWidth;
      story.classList.add("hero-copy-story-enter");
      updateTimer();
    }
    function updateTimer() {
      clearTimeout(timer);
      const paused = hovered || focused || media.matches;
      root.classList.toggle("is-paused", paused);
      railProgress.style.animation = "none";
      void railProgress.offsetWidth;
      railProgress.style.animation = paused ? "none" : "direction-progress 8s linear forwards";
      if (!paused) timer = setTimeout(() => {
        if (root.isConnected) activate((active + 1) % language.steps.length);
        else media.removeEventListener("change", updateTimer);
      }, 8000);
    }
    root.addEventListener("mouseenter", () => { hovered = true; updateTimer(); });
    root.addEventListener("mouseleave", () => { hovered = false; updateTimer(); });
    root.addEventListener("focusin", () => { focused = true; updateTimer(); });
    root.addEventListener("focusout", (event) => {
      if (!root.contains(event.relatedTarget)) { focused = false; updateTimer(); }
    });
    media.addEventListener("change", updateTimer);
    storyEyebrow.textContent = `01 / ${language.steps[0][2]} / ${language.tag}`;
    heading.textContent = language.steps[0][3];
    description.textContent = language.steps[0][4];
    requestAnimationFrame(() => { if (root.isConnected) updateTimer(); });
    return root;
  }

  function mount() {
    const scope = window;
    const native = document.querySelector("[data-job-board-hero-copy]");
    if (native && routeLocales.has(currentPath().toLowerCase())) updateNativeScenes(native);
    if (scope.__JOB_BOARD_HERO_COPY_NATIVE__) {
      document.querySelector("[data-job-board-hero-copy-compat]")?.remove();
      return;
    }
    if (!routeLocales.has(currentPath().toLowerCase())) {
      document.querySelector("[data-job-board-hero-copy-compat]")?.remove();
      return;
    }
    const main = document.querySelector("main.job-search, .job-search") ||
      (routeLocales.has(currentPath().toLowerCase()) ? document.querySelector("main") : null);
    if (!main || main.querySelector("[data-job-board-hero-copy]") || main.querySelector("[data-job-board-hero-copy-compat]")) return;
    ensureCss();
    const panel = render();
    const prelude = main.querySelector(".job-search__prelude, [data-munkaborze-presentation], .information-guide");
    if (prelude) {
      if (!prelude.id) prelude.id = "job-guide";
    } else if (main.querySelector("[data-testid='job-guide']") && !document.getElementById("job-guide")) {
      main.querySelector("[data-testid='job-guide']").id = "job-guide";
    }
    const searchPanel = main.querySelector(".job-search__panel");
    if (searchPanel && !searchPanel.id) searchPanel.id = "job-search-filters";
    const legacySearch = main.querySelector(".job-live__panel");
    if (legacySearch && !legacySearch.id) legacySearch.id = "job-search-filters";
    main.insertBefore(panel, main.firstChild);
  }

  // Mutation callbacks run after React's DOM commit but before the next paint.
  // A later animation-frame insertion makes already-visible content jump.
  const schedule = () => mount();
  const start = () => {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    addEventListener("hashchange", schedule);
    addEventListener("popstate", schedule);
    schedule();
  };
  start();
})();
