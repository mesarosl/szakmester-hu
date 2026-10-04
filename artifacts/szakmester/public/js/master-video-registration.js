(function () {
  "use strict";

  var platforms = ["youtube", "tiktok", "instagram", "facebook"];
  var values = new Map();
  var mounts = new WeakMap();
  var mountedByMarket = new Map();
  var musicCatalog = [];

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
    return { schemaVersion: 1, requested: false, mediaConsent: false, musicId: null, platforms: [] };
  }

  function keyFor(market) {
    return market == null ? "__default__" : String(market);
  }

  function cleanValue(value) {
    return {
      schemaVersion: 1,
      requested: value.requested === true,
      mediaConsent: value.requested === true && value.mediaConsent === true,
      musicId: value.requested === true && isConfiguredMusicId(value.musicId) ? value.musicId : null,
      platforms: value.requested === true
        ? platforms.filter(function (platform) { return Array.isArray(value.platforms) && value.platforms.indexOf(platform) !== -1; })
        : []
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
    var text = {};
    Object.keys(original).forEach(function (key) {
      text[key] = original[key].replace(/Szakmester/g, brands[market] || brands[locale] || "Szakmester");
    });
    text.section = sections[locale] || sections.hu;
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
      detail.append(status, format);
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

  window.MasterVideoRegistration = {
    mount: mount,
    getValue: getValue,
    reset: reset,
    setMusicCatalog: setMusicCatalog
  };
}());