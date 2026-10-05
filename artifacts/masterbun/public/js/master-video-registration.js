(function () {
  "use strict";

  var platforms = ["youtube", "tiktok", "instagram", "facebook"];
  var values = new Map();
  var mounts = new WeakMap();
  var mountedByMarket = new Map();
  var musicCatalog = [];
  var musicStyleCatalog = [];
  var configLabels = {};
  var musicStyleIds = ["modern_pop", "acoustic", "jazz", "soul", "dynamic", "afro", "traditional"];

  var copy = {
    hu: {
      optional: "Opcionális",
      title: "Bemutatkozó videó",
      intro: "Kérhetsz rövid, álló formátumú bemutatkozó videót a szakmai profilodhoz.",
      requested: "Szeretnék bemutatkozó videót igényelni",
      waiting: "A videógenerálás az üzemeltető konfigurációjára vár. Most nem indul generálás, és videó még nem tölthető le.",
      format: "Tervezett formátum: körülbelül 25 másodperc, álló (9:16). A videó a generálás után lesz letölthető.",
      sections: "A videó három része",
      section: "to be agreed",
      rights: "Médiafelhasználási hozzájárulás",
      commentConsent: "Külön hozzájárulok a videó hozzászólási beállításának használatához, ha a közzétételt külön jóváhagyom.",
      privateNotice: "A videóelőnézet privát marad. A közösségi közzététel nem automatikus; az elkészült tartalom és a zenei elemek elérhetősége nincs ígérve.",
      stylesLater: "A zenei hangulatlista betöltése folyamatban van",
      consent: "Rendelkezem az általam megadott anyagok szükséges jogaival, és hozzájárulok ahhoz, hogy a Szakmester ezeket a kért bemutatkozó videó előkészítéséhez, illetve — üzemeltetői jóváhagyás és konfigurálás után — közzétételéhez felhasználja.",
      platforms: "Engedély a Szakmester fiókjaihoz",
      platformsHelp: "Csak azokat jelöld be, amelyekre engedélyezed, hogy a Szakmester a saját platformfiókjain közzétegye a videót. Ez nem a te fiókjaidhoz való hozzáférés.",
      platformPermission: "Engedélyezem a videó közzétételét a Szakmester {name} fiókján",
      music: "Zene",
      noMusic: "Zene nélkül",
      musicLater: "A zenekatalógus később lesz beállítva",
      invalid: "Videóigényléshez előbb fogadd el a médiafelhasználási feltételeket."
    },
    de: {
      optional: "Optional",
      title: "Vorstellungsvideo",
      intro: "Du kannst ein kurzes Hochkantvideo für dein berufliches Profil anfragen.",
      requested: "Ich möchte ein Vorstellungsvideo anfragen",
      waiting: "Die Videogenerierung wartet auf die Konfiguration durch den Betreiber. Es wird jetzt nichts generiert und noch kein Video zum Download bereitgestellt.",
      format: "Geplantes Format: etwa 25 Sekunden, Hochkant (9:16). Nach der Generierung kann das Video heruntergeladen werden.",
      sections: "Die drei Teile des Videos",
      section: "to be agreed",
      rights: "Einwilligung zur Mediennutzung",
      commentConsent: "Ich stimme der Verwendung der Kommentareinstellung nur zu, wenn ich die Veröffentlichung gesondert freigebe.",
      privateNotice: "Die Videovorschau bleibt privat. Die Veröffentlichung in sozialen Netzwerken erfolgt nicht automatisch; fertige Inhalte oder Musikbestandteile werden nicht zugesichert.",
      stylesLater: "Die Liste der Musikstile wird geladen",
      consent: "Ich bestätige, dass ich die erforderlichen Rechte an den von mir bereitgestellten Materialien habe, und willige ein, dass Szakmester sie zur Vorbereitung des angefragten Vorstellungsvideos sowie — nach Freigabe und Konfiguration durch den Betreiber — zu dessen Veröffentlichung verwendet.",
      platforms: "Freigabe für Szakmester-Konten",
      platformsHelp: "Wähle nur die Plattformen aus, auf denen Szakmester das Video über eigene Konten veröffentlichen darf. Dies gewährt keinen Zugriff auf deine Konten.",
      platformPermission: "Ich erlaube die Veröffentlichung auf dem Szakmester-Konto von {name}",
      music: "Musik",
      noMusic: "Keine Musik",
      musicLater: "Der Musikkatalog wird später eingerichtet",
      invalid: "Bitte stimme zuerst der Mediennutzung zu, um ein Video anzufragen."
    },
    nl: {
      optional: "Optioneel",
      title: "Introductievideo",
      intro: "Vraag desgewenst een korte verticale video aan voor je vakprofiel.",
      requested: "Ik wil een introductievideo aanvragen",
      waiting: "Videogeneratie wacht op configuratie door de beheerder. Er wordt nu niets gegenereerd en er is nog geen video te downloaden.",
      format: "Beoogd formaat: circa 25 seconden, verticaal (9:16). De video kan na generatie worden gedownload.",
      sections: "De drie onderdelen van de video",
      section: "to be agreed",
      rights: "Toestemming voor mediagebruik",
      commentConsent: "Ik stem alleen in met de instelling voor reacties als ik publicatie afzonderlijk goedkeur.",
      privateNotice: "Het videovoorbeeld blijft privé. Publicatie op sociale media gebeurt niet automatisch; afgewerkte inhoud of muziekonderdelen worden niet toegezegd.",
      stylesLater: "De lijst met muziekstijlen wordt geladen",
      consent: "Ik bevestig dat ik de benodigde rechten heb op het materiaal dat ik aanlever en geef Szakmester toestemming om dit te gebruiken voor de voorbereiding van de aangevraagde introductievideo en — na goedkeuring en configuratie door de beheerder — voor publicatie ervan.",
      platforms: "Toestemming voor Szakmester-accounts",
      platformsHelp: "Selecteer alleen de platforms waarop Szakmester de video via eigen accounts mag plaatsen. Dit geeft geen toegang tot jouw accounts.",
      platformPermission: "Ik geef toestemming voor plaatsing op het Szakmester-account van {name}",
      music: "Muziek",
      noMusic: "Geen muziek",
      musicLater: "De muziekcatalogus wordt later ingericht",
      invalid: "Geef eerst toestemming voor mediagebruik om een video aan te vragen."
    },
    hr: {
      optional: "Neobavezno",
      title: "Video predstavljanja",
      intro: "Možeš zatražiti kratak uspravni video za svoj profesionalni profil.",
      requested: "Želim zatražiti video predstavljanja",
      waiting: "Generiranje videa čeka konfiguraciju administratora. Sada se ništa ne generira i video još nije dostupan za preuzimanje.",
      format: "Planirani format: oko 25 sekundi, uspravno (9:16). Video će se moći preuzeti nakon generiranja.",
      sections: "Tri dijela videa",
      section: "to be agreed",
      rights: "Privola za korištenje medijskog sadržaja",
      commentConsent: "Zasebno pristajem na postavku komentara samo ako posebno odobrim objavu.",
      privateNotice: "Video pregled ostaje privatan. Objavljivanje na društvenim mrežama nije automatsko; gotov sadržaj ili muzički elementi nisu obećani.",
      stylesLater: "Učitava se popis glazbenih stilova",
      consent: "Potvrđujem da imam potrebna prava za materijale koje dostavim i pristajem da ih Szakmester upotrijebi za pripremu zatraženog videa predstavljanja te — nakon odobrenja i konfiguracije administratora — za njegovu objavu.",
      platforms: "Dopuštenje za račune platforme Szakmester",
      platformsHelp: "Odaberi samo platforme na kojima dopuštaš Szakmesteru objavu videa putem vlastitih računa. Ovo ne daje pristup tvojim računima.",
      platformPermission: "Dopuštam objavu na računu Szakmestera za platformu {name}",
      music: "Glazba",
      noMusic: "Bez glazbe",
      musicLater: "Glazbeni katalog bit će konfiguriran naknadno",
      invalid: "Zahtjev za video zahtijeva prethodnu privolu za korištenje medijskog sadržaja."
    },
    sr: {
      optional: "Nije obavezno",
      title: "Video predstavljanja",
      intro: "Možeš zatražiti kratak uspravni video za svoj profesionalni profil.",
      requested: "Želim da zatražim video predstavljanja",
      waiting: "Generisanje videa čeka konfiguraciju operatera. Sada se ništa ne generiše i video još nije dostupan za preuzimanje.",
      format: "Planirani format: oko 25 sekundi, uspravno (9:16). Video će moći da se preuzme nakon generisanja.",
      sections: "Tri dela videa",
      section: "to be agreed",
      rights: "Saglasnost za korišćenje medijskog sadržaja",
      commentConsent: "Posebno pristajem na podešavanje komentara samo ako zasebno odobrim objavljivanje.",
      privateNotice: "Video-pregled ostaje privatan. Objavljivanje na društvenim mrežama nije automatsko; gotov sadržaj ili muzički elementi nisu obećani.",
      stylesLater: "Učitava se spisak muzičkih stilova",
      consent: "Potvrđujem da imam potrebna prava za materijale koje dostavim i saglasan/saglasna sam da ih Szakmester koristi za pripremu traženog videa predstavljanja i — nakon odobrenja i konfiguracije operatera — za njegovo objavljivanje.",
      platforms: "Dozvola za naloge platforme Szakmester",
      platformsHelp: "Izaberi samo platforme na kojima dozvoljavaš Szakmesteru da objavi video preko svojih naloga. Ovo ne daje pristup tvojim nalozima.",
      platformPermission: "Dozvoljavam objavu na Szakmester nalogu za {name}",
      music: "Muzika",
      noMusic: "Bez muzike",
      musicLater: "Muzički katalog biće podešen kasnije",
      invalid: "Za zahtev za video prvo je potrebna saglasnost za korišćenje medijskog sadržaja."
    },
    "sr-Cyrl": {
      optional: "Није обавезно",
      title: "Видео представљања",
      intro: "Можеш затражити кратак усправни видео за свој професионални профил.",
      requested: "Желим да затражим видео представљања",
      waiting: "Генерисање видеа чека конфигурацију оператера. Сада се ништа не генерише и видео још није доступан за преузимање.",
      format: "Планирани формат: око 25 секунди, усправно (9:16). Видео ће моћи да се преузме након генерисања.",
      sections: "Три дела видеа",
      section: "to be agreed",
      rights: "Сагласност за коришћење медијског садржаја",
      commentConsent: "Посебно пристајем на подешавање коментара само ако одвојено одобрим објављивање.",
      privateNotice: "Видео-преглед остаје приватан. Објављивање на друштвеним мрежама није аутоматско; готов садржај или музички елементи нису обећани.",
      stylesLater: "Учитава се списак музичких стилова",
      consent: "Потврђујем да имам потребна права за материјале које доставим и сагласан/сагласна сам да их Szakmester користи за припрему траженог видеа представљања и — након одобрења и конфигурације оператера — за његово објављивање.",
      platforms: "Дозвола за налоге платформе Szakmester",
      platformsHelp: "Изабери само платформе на којима дозвољаваш Szakmester-у објаву видеа преко сопствених налога. Ово не даје приступ твојим налозима.",
      platformPermission: "Дозвољавам објаву на Szakmester налогу за {name}",
      music: "Музика",
      noMusic: "Без музике",
      musicLater: "Музички каталог ће бити подешен касније",
      invalid: "За захтев за видео прво је потребна сагласност за коришћење медијског садржаја."
    },
    bs: {
      optional: "Neobavezno",
      title: "Video predstavljanja",
      intro: "Možeš zatražiti kratak uspravni video za svoj profesionalni profil.",
      requested: "Želim zatražiti video predstavljanja",
      waiting: "Generisanje videa čeka konfiguraciju administratora. Sada se ništa ne generiše i video još nije dostupan za preuzimanje.",
      format: "Planirani format: oko 25 sekundi, uspravno (9:16). Video će se moći preuzeti nakon generisanja.",
      sections: "Tri dijela videa",
      section: "to be agreed",
      rights: "Saglasnost za korištenje medijskog sadržaja",
      commentConsent: "Posebno pristajem na postavku komentara samo ako zasebno odobrim objavu.",
      privateNotice: "Video pregled ostaje privatan. Objavljivanje na društvenim mrežama nije automatsko; gotov sadržaj ili muzički elementi nisu obećani.",
      stylesLater: "Učitava se popis muzičkih stilova",
      consent: "Potvrđujem da imam potrebna prava za materijale koje dostavim i pristajem da ih Szakmester koristi za pripremu traženog videa predstavljanja te — nakon odobrenja i konfiguracije administratora — za njegovu objavu.",
      platforms: "Dozvola za račune platforme Szakmester",
      platformsHelp: "Odaberi samo platforme na kojima dopuštaš Szakmesteru objavu videa putem vlastitih računa. Ovo ne daje pristup tvojim računima.",
      platformPermission: "Dopuštam objavu na Szakmester računu za platformu {name}",
      music: "Muzika",
      noMusic: "Bez muzike",
      musicLater: "Muzički katalog bit će konfigurisan naknadno",
      invalid: "Zahtjev za video zahtijeva prethodnu saglasnost za korištenje medijskog sadržaja."
    },
    sl: {
      optional: "Neobvezno",
      title: "Predstavitveni videoposnetek",
      intro: "Za svoj poklicni profil lahko zaprosiš za kratek pokončni videoposnetek.",
      requested: "Želim zaprositi za predstavitveni videoposnetek",
      waiting: "Ustvarjanje videoposnetka čaka na konfiguracijo upravljavca. Zdaj se nič ne ustvarja in videoposnetka še ni mogoče prenesti.",
      format: "Predvidena oblika: približno 25 sekund, pokončno (9:16). Prenos bo mogoč po ustvarjanju.",
      sections: "Trije deli videoposnetka",
      section: "to be agreed",
      rights: "Soglasje za uporabo medijev",
      commentConsent: "Ločeno soglašam z nastavitvijo komentarjev samo, če posebej odobrim objavo.",
      privateNotice: "Video predogled ostane zaseben. Objavljanje na družbenih omrežjih ni samodejno; končna vsebina ali glasbeni elementi niso zagotovljeni.",
      stylesLater: "Seznam glasbenih slogov se nalaga",
      consent: "Potrjujem, da imam potrebne pravice za gradivo, ki ga posredujem, in soglašam, da ga Szakmester uporabi za pripravo zahtevanega predstavitvenega videoposnetka ter — po odobritvi in konfiguraciji upravljavca — za njegovo objavo.",
      platforms: "Dovoljenje za račune Szakmester",
      platformsHelp: "Izberi samo platforme, na katerih dovoljuješ objavo videoposnetka prek lastnih računov Szakmester. To ne omogoča dostopa do tvojih računov.",
      platformPermission: "Dovoljujem objavo na računu Szakmester za {name}",
      music: "Glasba",
      noMusic: "Brez glasbe",
      musicLater: "Glasbeni katalog bo nastavljen pozneje",
      invalid: "Za zahtevo videoposnetka najprej podaj soglasje za uporabo medijev."
    },
    cnr: {
      optional: "Neobavezno",
      title: "Video predstavljanja",
      intro: "Možeš zatražiti kratak uspravni video za svoj profesionalni profil.",
      requested: "Želim zatražiti video predstavljanja",
      waiting: "Generisanje videa čeka konfiguraciju administratora. Sada se ništa ne generiše i video još nije dostupan za preuzimanje.",
      format: "Planirani format: oko 25 sekundi, uspravno (9:16). Video će se moći preuzeti nakon generisanja.",
      sections: "Tri dijela videa",
      section: "to be agreed",
      rights: "Saglasnost za korišćenje medijskog sadržaja",
      commentConsent: "Posebno pristajem na podešavanje komentara samo ako zasebno odobrim objavu.",
      privateNotice: "Video pregled ostaje privatan. Objavljivanje na društvenim mrežama nije automatsko; gotov sadržaj ili muzički elementi nisu obećani.",
      stylesLater: "Učitava se popis muzičkih stilova",
      consent: "Potvrđujem da imam potrebna prava za materijale koje dostavim i pristajem da ih Szakmester koristi za pripremu traženog videa predstavljanja te — nakon odobrenja i konfiguracije administratora — za njegovu objavu.",
      platforms: "Dozvola za naloge platforme Szakmester",
      platformsHelp: "Odaberi samo platforme na kojima dozvoljavaš Szakmesteru objavu videa putem sopstvenih naloga. Ovo ne daje pristup tvojim nalozima.",
      platformPermission: "Dozvoljavam objavu na Szakmester nalogu za platformu {name}",
      music: "Muzika",
      noMusic: "Bez muzike",
      musicLater: "Muzički katalog biće konfigurisan naknadno",
      invalid: "Zahtjev za video zahtijeva prethodnu saglasnost za korišćenje medijskog sadržaja."
    },
    mk: {
      optional: "Изборно",
      title: "Видео за претставување",
      intro: "Можеш да побараш кратко вертикално видео за твојот професионален профил.",
      requested: "Сакам да побарам видео за претставување",
      waiting: "Генерирањето на видеото чека конфигурација од операторот. Сега ништо не се генерира и видеото сè уште не е достапно за преземање.",
      format: "Планиран формат: околу 25 секунди, вертикално (9:16). Видеото ќе може да се преземе по генерирањето.",
      sections: "Трите делови на видеото",
      section: "to be agreed",
      rights: "Согласност за користење медиуми",
      commentConsent: "Посебно се согласувам со поставката за коментари само ако одделно го одобрам објавувањето.",
      privateNotice: "Видео-прегледот останува приватен. Објавувањето на социјалните мрежи не е автоматско; готова содржина или музички елементи не се ветени.",
      stylesLater: "Се вчитува списокот со музички стилови",
      consent: "Потврдувам дека ги имам потребните права за материјалите што ги доставувам и се согласувам Szakmester да ги користи за подготовка на побараното видео и — по одобрение и конфигурација од операторот — за негово објавување.",
      platforms: "Дозвола за сметките на Szakmester",
      platformsHelp: "Избери ги само платформите на кои дозволуваш Szakmester да го објави видеото преку свои сметки. Ова не дава пристап до твоите сметки.",
      platformPermission: "Дозволувам објава на сметката на Szakmester за {name}",
      music: "Музика",
      noMusic: "Без музика",
      musicLater: "Музичкиот каталог ќе биде конфигуриран подоцна",
      invalid: "За да побараш видео, прво мора да дадеш согласност за користење медиуми."
    },
    ro: {
      optional: "Opțional",
      title: "Videoclip de prezentare",
      intro: "Poți solicita un videoclip vertical scurt pentru profilul tău profesional.",
      requested: "Doresc să solicit un videoclip de prezentare",
      waiting: "Generarea videoclipului așteaptă configurarea administratorului. Acum nu se generează nimic, iar videoclipul nu este încă disponibil pentru descărcare.",
      format: "Format planificat: aproximativ 25 de secunde, vertical (9:16). Videoclipul va putea fi descărcat după generare.",
      sections: "Cele trei părți ale videoclipului",
      section: "to be agreed",
      rights: "Consimțământ pentru utilizarea materialelor media",
      commentConsent: "Sunt de acord separat cu setarea comentariilor doar dacă aprob distinct publicarea.",
      privateNotice: "Previzualizarea video rămâne privată. Publicarea pe rețelele sociale nu este automată; conținutul final sau elementele muzicale nu sunt promise.",
      stylesLater: "Se încarcă lista stilurilor muzicale",
      consent: "Confirm că dețin drepturile necesare asupra materialelor furnizate și sunt de acord ca Szakmester să le folosească pentru pregătirea videoclipului de prezentare solicitat și — după aprobarea și configurarea administratorului — pentru publicarea acestuia.",
      platforms: "Acord pentru conturile Szakmester",
      platformsHelp: "Selectează doar platformele pe care permiți publicarea videoclipului prin conturile proprii ale Szakmester. Aceasta nu oferă acces la conturile tale.",
      platformPermission: "Permit publicarea pe contul Szakmester pentru {name}",
      music: "Muzică",
      noMusic: "Fără muzică",
      musicLater: "Catalogul muzical va fi configurat ulterior",
      invalid: "Pentru a solicita un videoclip, acordă mai întâi consimțământul pentru utilizarea materialelor media."
    },
    pl: {
      optional: "Opcjonalnie",
      title: "Film przedstawiający",
      intro: "Możesz poprosić o krótki pionowy film do swojego profilu zawodowego.",
      requested: "Chcę poprosić o film przedstawiający",
      waiting: "Generowanie filmu czeka na konfigurację operatora. Teraz nic nie jest generowane, a film nie jest jeszcze dostępny do pobrania.",
      format: "Planowany format: około 25 sekund, pionowy (9:16). Film będzie można pobrać po wygenerowaniu.",
      sections: "Trzy części filmu",
      section: "to be agreed",
      rights: "Zgoda na wykorzystanie materiałów",
      commentConsent: "Osobno zgadzam się na ustawienie komentarzy tylko wtedy, gdy osobno zatwierdzę publikację.",
      privateNotice: "Podgląd wideo pozostaje prywatny. Publikacja w mediach społecznościowych nie odbywa się automatycznie; gotowe materiały ani elementy muzyczne nie są obiecywane.",
      stylesLater: "Wczytywanie listy stylów muzycznych",
      consent: "Potwierdzam, że mam wymagane prawa do przekazanych materiałów i zgadzam się, aby Szakmester wykorzystał je do przygotowania zamówionego filmu przedstawiającego oraz — po zatwierdzeniu i konfiguracji przez operatora — do jego publikacji.",
      platforms: "Zgoda na konta Szakmester",
      platformsHelp: "Zaznacz tylko te platformy, na których zezwalasz Szakmesterowi publikować film za pośrednictwem własnych kont. Nie daje to dostępu do Twoich kont.",
      platformPermission: "Zezwalam na publikację na koncie Szakmester: {name}",
      music: "Muzyka",
      noMusic: "Bez muzyki",
      musicLater: "Katalog muzyczny zostanie skonfigurowany później",
      invalid: "Aby poprosić o film, najpierw zaakceptuj wykorzystanie materiałów."
    },
    it: {
      optional: "Facoltativo",
      title: "Video di presentazione",
      intro: "Puoi richiedere un breve video verticale per il tuo profilo professionale.",
      requested: "Desidero richiedere un video di presentazione",
      waiting: "La generazione del video è in attesa della configurazione del gestore. Al momento non viene generato nulla e il video non è ancora scaricabile.",
      format: "Formato previsto: circa 25 secondi, verticale (9:16). Il video sarà scaricabile dopo la generazione.",
      sections: "Le tre parti del video",
      section: "to be agreed",
      rights: "Consenso all’uso dei contenuti multimediali",
      commentConsent: "Acconsento separatamente all’impostazione dei commenti solo se approvo a parte la pubblicazione.",
      privateNotice: "L’anteprima video rimane privata. La pubblicazione sui social non è automatica; non si garantiscono contenuti finali o elementi musicali.",
      stylesLater: "Caricamento dell’elenco degli stili musicali",
      consent: "Confermo di avere i diritti necessari sui materiali forniti e acconsento che Szakmester li utilizzi per preparare il video di presentazione richiesto e — dopo l’approvazione e la configurazione del gestore — per pubblicarlo.",
      platforms: "Autorizzazione per gli account Szakmester",
      platformsHelp: "Seleziona solo le piattaforme sulle quali autorizzi Szakmester a pubblicare il video tramite i propri account. Non viene autorizzato l’accesso ai tuoi account.",
      platformPermission: "Autorizzo la pubblicazione sull’account Szakmester di {name}",
      music: "Musica",
      noMusic: "Senza musica",
      musicLater: "Il catalogo musicale sarà configurato in seguito",
      invalid: "Per richiedere un video, acconsenti prima all’uso dei contenuti multimediali."
    }
  };

  var platformNames = {
    hu: { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook" }
  };

  function defaultValue() {
    return {
      schemaVersion: 1, requested: false, mediaConsent: false, commentConsent: false,
      musicStyle: "modern_pop", musicId: null, platforms: [], comments: ""
    };
  }

  function keyFor(market) {
    return market == null ? "__default__" : String(market);
  }

  function cleanValue(value) {
    return {
      schemaVersion: 1,
      requested: value.requested === true,
      mediaConsent: value.requested === true && value.mediaConsent === true,
      commentConsent: value.requested === true && value.commentConsent === true,
      musicStyle: musicStyleIds.indexOf(value.musicStyle) !== -1 ? value.musicStyle : "modern_pop",
      musicId: value.requested === true && isConfiguredMusicId(value.musicId) ? value.musicId : null,
      platforms: value.requested === true
        ? platforms.filter(function (platform) { return Array.isArray(value.platforms) && value.platforms.indexOf(platform) !== -1; })
        : [],
      comments: value.comments === undefined ? "" : value.comments
    };
  }

  function isConfiguredMusicId(id) {
    return typeof id === "string" && musicCatalog.some(function (track) { return track.id === id; });
  }

  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function localized(locale, market) {
    var original = copy[locale] || copy.hu;
    var brands = { hu: "Szakmester", de: "Fachmeister", at: "Fachmeister", nl: "WerkBijOns",
      hr: "MojMajstor", rs: "MojMajstor", si: "MojMajstor", ba: "MojMajstor", me: "MojMajstor", mk: "MojMajstor",
      ro: "MasterBun", pl: "DobryMistrz", it: "MastroLavoro" };
    var sections = { hu: "Később közösen egyeztetjük", de: "Wird später gemeinsam abgestimmt",
      nl: "Wordt later samen besproken", hr: "Naknadno ćemo dogovoriti", sr: "Naknadno ćemo dogovoriti",
      "sr-Cyrl": "Накнадно ћемо договорити", bs: "Dogovorit ćemo naknadno", sl: "Dogovorimo se pozneje",
      cnr: "Naknadno ćemo dogovoriti", mk: "Ќе се договориме подоцна",
      ro: "Vom stabili împreună mai târziu", pl: "Ustalimy wspólnie później", it: "Da concordare insieme in seguito" };
    var formats = {
      hu: "Előzetes elképzelés: körülbelül 25 másodperc, álló (9:16). A videókészítés beállításai még nincsenek véglegesítve.",
      de: "Vorläufige Idee: etwa 25 Sekunden im Hochformat (9:16). Die Einstellungen für die Videoerstellung sind noch nicht festgelegt.",
      nl: "Voorlopig idee: ongeveer 25 seconden, verticaal (9:16). De instellingen voor het maken van de video zijn nog niet vastgesteld.",
      hr: "Okvirna zamisao: oko 25 sekundi, uspravno (9:16). Postavke izrade videa još nisu određene.",
      sr: "Okvirna zamisao: oko 25 sekundi, uspravno (9:16). Podešavanja izrade videa još nisu određena.",
      "sr-Cyrl": "Оквирна замисао: око 25 секунди, усправно (9:16). Подешавања израде видеа још нису одређена.",
      bs: "Okvirna zamisao: oko 25 sekundi, uspravno (9:16). Postavke izrade videa još nisu određene.",
      sl: "Okvirna zamisel: približno 25 sekund, pokončno (9:16). Nastavitve izdelave videa še niso določene.",
      cnr: "Okvirna zamisao: oko 25 sekundi, uspravno (9:16). Podešavanja izrade videa još nisu određena.",
      mk: "Привремена замисла: околу 25 секунди, вертикално (9:16). Поставките за изработка на видеото сè уште не се утврдени.",
      ro: "Format orientativ: aproximativ 25 de secunde, vertical (9:16). Setările de realizare a videoclipului nu sunt încă stabilite.",
      pl: "Wstępna koncepcja: około 25 sekund, pionowo (9:16). Ustawienia tworzenia filmu nie są jeszcze ustalone.",
      it: "Ipotesi iniziale: circa 25 secondi, verticale (9:16). Le impostazioni di realizzazione del video non sono ancora definite."
    };
    var text = {};
    Object.keys(original).forEach(function (key) {
      text[key] = original[key].replace(/Szakmester/g, brands[market] || brands[locale] || "Szakmester");
    });
    text.section = sections[locale] || sections.hu;
    text.format = formats[locale] || formats.hu;
    return text;
  }

  function platformName(locale, platform) {
    var names = platformNames[locale] || platformNames.hu;
    return names[platform];
  }

  function createMount(container, locale, marketKey) {
    var root = node("section", "master-video-card");
    var instance = { root: root, locale: locale, marketKey: marketKey };
    mounts.set(container, instance);

    function render() {
      var text = localized(instance.locale, instance.marketKey);
      var value = values.get(instance.marketKey) || defaultValue();
      root.replaceChildren();
      root.setAttribute("aria-labelledby", "master-video-title-" + instance.id);
      var headingId = "master-video-title-" + instance.id;

      var header = node("div", "master-video-header");
      var titleWrap = node("div", "master-video-heading");
      var heading = node("h3", "master-video-title", text.title);
      heading.id = headingId;
      var badge = node("span", "master-video-optional", text.optional);
      titleWrap.append(heading, badge);
      header.append(titleWrap, node("p", "master-video-intro", text.intro));
      root.append(header);

      var requestLabel = node("label", "master-video-check master-video-request");
      var request = node("input", "master-video-checkbox");
      request.type = "checkbox";
      request.checked = value.requested;
      request.addEventListener("change", function () {
        var next = values.get(instance.marketKey) || defaultValue();
        next.requested = request.checked;
        if (!next.requested) {
          next.mediaConsent = false;
          next.platforms = [];
        }
        values.set(instance.marketKey, cleanValue(next));
        refreshMarket(instance.marketKey);
      });
      requestLabel.append(request, node("span", "", text.requested));
      root.append(requestLabel);

      var detail = node("div", "master-video-details");
      detail.hidden = !value.requested;
      var status = node("p", "master-video-note", text.waiting);
      var format = node("p", "master-video-format", text.format);
      var privateNotice = node("p", "master-video-private-notice", configLabels.privateNotice || text.privateNotice);
      detail.append(status, format, privateNotice);
      var validationError = node("div", "master-video-error", text.invalid);
      validationError.setAttribute("data-video-error", "");
      validationError.setAttribute("role", "alert");
      validationError.setAttribute("tabindex", "-1");
      validationError.hidden = true;
      detail.append(validationError);

      var sections = node("div", "master-video-sections");
      sections.append(node("h4", "master-video-subtitle", text.sections));
      var sectionList = node("ol", "master-video-section-list");
      for (var i = 1; i <= 3; i += 1) {
        var item = node("li", "master-video-section");
        item.append(node("span", "master-video-section-number", String(i)), node("span", "master-video-section-copy", text.section));
        sectionList.append(item);
      }
      sections.append(sectionList);
      detail.append(sections);

      var rights = node("fieldset", "master-video-fieldset");
      rights.disabled = !value.requested;
      var rightsLegend = node("legend", "master-video-subtitle", text.rights);
      var rightsLabel = node("label", "master-video-check master-video-consent");
      var consent = node("input", "master-video-checkbox");
      consent.type = "checkbox";
      consent.checked = value.mediaConsent;
      consent.addEventListener("change", function () {
        var next = values.get(instance.marketKey) || defaultValue();
        next.mediaConsent = consent.checked;
        values.set(instance.marketKey, cleanValue(next));
        refreshMarket(instance.marketKey);
      });
      rightsLabel.append(consent, node("span", "", text.consent));
      rights.append(rightsLegend, rightsLabel);
      detail.append(rights);

      var commentConsentLabel = node("label", "master-video-check master-video-comment-consent");
      var commentConsent = node("input", "master-video-checkbox");
      commentConsent.type = "checkbox";
      commentConsent.checked = value.commentConsent;
      commentConsent.disabled = !value.requested;
      commentConsent.addEventListener("change", function () {
        var next = values.get(instance.marketKey) || defaultValue();
        next.commentConsent = commentConsent.checked;
        values.set(instance.marketKey, cleanValue(next));
        refreshMarket(instance.marketKey);
      });
      commentConsentLabel.append(commentConsent, node("span", "", text.commentConsent));
      detail.append(commentConsentLabel);

      var social = node("fieldset", "master-video-fieldset master-video-platforms");
      social.disabled = !value.requested;
      var socialLegend = node("legend", "master-video-subtitle", text.platforms);
      social.append(socialLegend, node("p", "master-video-help", text.platformsHelp));
      platforms.forEach(function (platform) {
        var label = node("label", "master-video-check master-video-platform");
        var checkbox = node("input", "master-video-checkbox");
        checkbox.type = "checkbox";
        checkbox.checked = value.platforms.indexOf(platform) !== -1;
        checkbox.addEventListener("change", function () {
          var next = values.get(instance.marketKey) || defaultValue();
          var selected = next.platforms.filter(function (item) { return item !== platform; });
          if (checkbox.checked) selected.push(platform);
          next.platforms = selected;
          values.set(instance.marketKey, cleanValue(next));
          refreshMarket(instance.marketKey);
        });
        label.append(checkbox, node("span", "", text.platformPermission.replace("{name}", platformName(instance.locale, platform))));
        social.append(label);
      });
      detail.append(social);

      var styleField = node("div", "master-video-music-field master-video-style-field");
      var styleLabel = node("label", "master-video-music-label", configLabels.music || text.music);
      styleLabel.id = "master-video-style-label-" + instance.id;
      var styleSelect = node("select", "master-video-select master-video-style-select");
      styleSelect.setAttribute("aria-labelledby", styleLabel.id);
      styleSelect.disabled = !value.requested || musicStyleCatalog.length === 0;
      var styleDescription = node("p", "master-video-style-description", "");
      styleDescription.setAttribute("aria-live", "polite");
      styleDescription.setAttribute("aria-atomic", "true");
      styleLabel.htmlFor = "master-video-style-select-" + instance.id;
      styleSelect.id = styleLabel.htmlFor;
      if (musicStyleCatalog.length === 0) {
        var stylePlaceholder = node("option", "", text.stylesLater);
        stylePlaceholder.value = "";
        stylePlaceholder.selected = true;
        styleSelect.append(stylePlaceholder);
      } else {
        musicStyleCatalog.forEach(function (style) {
          var option = node("option", "", style.title);
          option.value = style.id;
          styleSelect.append(option);
        });
        styleSelect.value = musicStyleIds.indexOf(value.musicStyle) !== -1 ? value.musicStyle : "modern_pop";
        var selectedStyle = musicStyleCatalog.find(function (style) { return style.id === styleSelect.value; });
        styleDescription.textContent = selectedStyle ? selectedStyle.description : "";
      }
      styleSelect.addEventListener("change", function () {
        var next = values.get(instance.marketKey) || defaultValue();
        next.musicStyle = musicStyleIds.indexOf(styleSelect.value) !== -1 ? styleSelect.value : "modern_pop";
        values.set(instance.marketKey, cleanValue(next));
        var selectedStyle = musicStyleCatalog.find(function (style) { return style.id === styleSelect.value; });
        styleDescription.textContent = selectedStyle ? selectedStyle.description : "";
      });
      styleField.append(styleLabel, styleSelect, styleDescription);
      detail.append(styleField);

      var musicField = node("div", "master-video-music-field");
      var musicLabel = node("label", "master-video-music-label", text.music);
      musicLabel.id = "master-video-music-label-" + instance.id;
      var musicSelect = node("select", "master-video-select");
      musicSelect.setAttribute("aria-labelledby", musicLabel.id);
      musicSelect.disabled = !value.requested || musicCatalog.length === 0;
      if (musicCatalog.length === 0) {
        var placeholder = node("option", "", text.musicLater);
        placeholder.value = "";
        placeholder.selected = true;
        musicSelect.append(placeholder);
      } else {
        var noMusic = node("option", "", text.noMusic);
        noMusic.value = "";
        musicSelect.append(noMusic);
        musicCatalog.forEach(function (track) {
          var option = node("option", "", track.title);
          option.value = track.id;
          musicSelect.append(option);
        });
        musicSelect.value = isConfiguredMusicId(value.musicId) ? value.musicId : "";
      }
      musicSelect.addEventListener("change", function () {
        var next = values.get(instance.marketKey) || defaultValue();
        next.musicId = musicSelect.value || null;
        values.set(instance.marketKey, cleanValue(next));
      });
      musicLabel.htmlFor = "master-video-music-select-" + instance.id;
      musicSelect.id = musicLabel.htmlFor;
      musicField.append(musicLabel, musicSelect);
      detail.append(musicField);
      root.append(detail);
    }

    instance.render = render;
    instance.id = "mv-" + Math.random().toString(36).slice(2, 10);
    render();
    return instance;
  }

  function refreshMarket(marketKey) {
    var list = mountedByMarket.get(marketKey) || [];
    list.forEach(function (instance) { instance.render(); });
  }

  function mount(container, options) {
    if (!container || typeof container.appendChild !== "function") {
      throw new TypeError("MasterVideoRegistration.mount requires a DOM container.");
    }
    options = options || {};
    var locale = typeof options.locale === "string" ? options.locale : "hu";
    var marketKey = keyFor(options.market);
    var instance = mounts.get(container);
    if (instance) {
      var previousMarket = instance.marketKey;
      var previousLocale = instance.locale;
      var changed = previousMarket !== marketKey || previousLocale !== locale;
      if (previousMarket !== marketKey) {
        var previousList = mountedByMarket.get(previousMarket) || [];
        mountedByMarket.set(previousMarket, previousList.filter(function (item) { return item !== instance; }));
        instance.marketKey = marketKey;
        if (!values.has(marketKey)) values.set(marketKey, defaultValue());
        var currentList = mountedByMarket.get(marketKey) || [];
        if (currentList.indexOf(instance) === -1) currentList.push(instance);
        mountedByMarket.set(marketKey, currentList);
      }
      instance.locale = locale;
      if (instance.root.parentNode !== container) container.appendChild(instance.root);
      if (changed) instance.render();
      return instance.root;
    }
    if (!values.has(marketKey)) values.set(marketKey, defaultValue());
    instance = createMount(container, locale, marketKey);
    var list = mountedByMarket.get(marketKey) || [];
    list.push(instance);
    mountedByMarket.set(marketKey, list);
    container.appendChild(instance.root);
    return instance.root;
  }

  function getValue(market) {
    var value = values.get(keyFor(market)) || defaultValue();
    return cleanValue(value);
  }

  function reset(market) {
    var marketKey = keyFor(market);
    values.set(marketKey, defaultValue());
    refreshMarket(marketKey);
    return getValue(market);
  }

  function setMusicCatalog(tracks) {
    var seen = Object.create(null);
    var nextCatalog = [];
    if (Array.isArray(tracks)) {
      tracks.forEach(function (track) {
        if (!track || typeof track !== "object" ||
          typeof track.id !== "string" || !/^[a-z0-9_-]{1,80}$/.test(track.id) ||
          typeof track.title !== "string") return;
        var title = track.title.trim();
        if (!title || title.length > 120 || seen[track.id]) return;
        seen[track.id] = true;
        nextCatalog.push({ id: track.id, title: title });
      });
    }
    musicCatalog = nextCatalog;
    values.forEach(function (value, marketKey) {
      values.set(marketKey, cleanValue(value));
    });
    mountedByMarket.forEach(function (instances) {
      instances.forEach(function (instance) { instance.render(); });
    });
    return musicCatalog.map(function (track) { return { id: track.id, title: track.title }; });
  }

  function setStyleCatalog(rows) {
    var seen = Object.create(null);
    var nextCatalog = [];
    if (Array.isArray(rows)) {
      rows.forEach(function (row) {
        if (!row || typeof row !== "object" ||
          typeof row.id !== "string" || musicStyleIds.indexOf(row.id) === -1 ||
          typeof row.title !== "string" || typeof row.description !== "string") return;
        var title = row.title.trim();
        var description = row.description.trim();
        if (!title || title.length > 120 || description.length > 600 || seen[row.id]) return;
        seen[row.id] = true;
        nextCatalog.push({ id: row.id, title: title, description: description });
      });
    }
    musicStyleCatalog = nextCatalog;
    mountedByMarket.forEach(function (instances) {
      instances.forEach(function (instance) { instance.render(); });
    });
    return musicStyleCatalog.map(function (style) {
      return { id: style.id, title: style.title, description: style.description };
    });
  }

  function setConfigLabels(labels) {
    if (!labels || typeof labels !== "object" || Array.isArray(labels)) return {};
    configLabels = {
      music: typeof labels.music === "string" ? labels.music.slice(0, 180) : "",
      privateNotice: typeof labels.privateNotice === "string" ? labels.privateNotice.slice(0, 500) : ""
    };
    mountedByMarket.forEach(function (instances) {
      instances.forEach(function (instance) { instance.render(); });
    });
    return Object.assign({}, configLabels);
  }

  window.MasterVideoRegistration = {
    mount: mount,
    getValue: getValue,
    reset: reset,
    setMusicCatalog: setMusicCatalog,
    setStyleCatalog: setStyleCatalog,
    setConfigLabels: setConfigLabels
  };
}());