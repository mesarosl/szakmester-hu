(function () {
  "use strict";

  var endpointName = "php/community-suggestions.php";
  var ownScript = document.currentScript;
  var assetBase = ownScript ? new URL("../", ownScript.src) : new URL("./", location.href);
  // Also support pages that load this script directly, without the ad loader.
  if (!document.querySelector("link[href*='community-forms.css']")) {
    var stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    var stylesheetUrl = new URL("css/community-forms.css", assetBase);
    stylesheetUrl.searchParams.set("v", ownScript ? new URL(ownScript.src).searchParams.get("v") || "worker-1" : "worker-1");
    stylesheet.href = stylesheetUrl.href;
    document.head.appendChild(stylesheet);
  }
  var marketCodes = {
    hu: "hu", at: "at", de: "de", si: "si", hr: "hr", ba: "ba",
    me: "me", rs: "rs", "rs-cyr": "rs-cyr", mk: "mk", nl: "nl",
    ro: "ro", pl: "pl", it: "it"
  };
  var marketsByPrefix = {
    szakmester: "hu", fachmeister: "at", meister: "de", mojmajstor: "si",
    mojmajstorhr: "hr", mojmajstorba: "ba", mojmajstorme: "me",
    mojmajstorsr: "rs", werkbijons: "nl", masterbun: "ro",
    dobrymistrz: "pl", mastrolavoro: "it"
  };

  var copy = {
    hu: {
      eyebrow: "Közösségi ajánlások", title: "Tegyük együtt jobbá a szakemberkeresést",
      intro: "Egy megbízható mester ajánlása és egy hiányzó szakma jelzése is sokat segít.",
      masterTitle: "Ismer egy jó mestert? Hívja meg!", masterText: "Adja meg a meghívott szakember nevét és e-mail-címét: neki küldjük el a Szakmester.hu meghívóját.",
      categoryTitle: "Hiányzik egy szakma?", categoryText: "Javasoljon új kategóriát vagy alkategóriát, hogy könnyebb legyen megtalálni a megfelelő szakembert.",
      workerTitle: "Ismer egy álláskeresőt? Szóljon neki!",
      workerText: "Hívja meg munkát kereső ismerősét! Magyarországon és minden olyan országban kereshet új állást, ahol felületeink elérhetők. A meghívót a megadott személynek küldjük.",
      workerName: "Az álláskereső neve", workerNamePlaceholder: "Az ismerőse neve",
      workerHint: "A meghívott neve és e-mail-címe kötelező. Telefonszámot csak akkor adjon meg, ha Viberen vagy WhatsAppon is elküldené a meghívót.",
      workerRequiredContact: "Adjon meg legalább egy adatot: nevet, telefonszámot vagy e-mail-címet.",
      workerAlt: "Nyugdíjas férfi, nő, diák és diplomaosztós sapkát viselő friss diplomás egy közösségben", submitWorker: "Meghívó küldése e-mailben",
      successWorker: "Köszönjük, megkaptuk az álláskereső ajánlását.",
      name: "A szakember neve", phone: "Telefonszám", company: "Cégnév", email: "E-mail-cím",
      category: "Javasolt kategória", subcategory: "Javasolt alkategória", message: "Üzenet vagy kiegészítés",
      choose: "Adja meg legalább a kategóriát vagy az alkategóriát.",
      contactHint: "A név, telefonszám, cégnév és e-mail közül legalább egyet adjon meg.",
      consent: "Hozzájárulok, hogy a megadott adatokat a Szakmester szerkesztősége ajánlásom áttekintéséhez felhasználja.",
      submitMaster: "Meghívó küldése e-mailben", submitCategory: "Kategória javaslata", sending: "Küldés folyamatban…",
      successMaster: "A meghívót átadtuk a levelezőszervernek.", successCategory: "Köszönjük, hogy segíti a munkánkat! A szakmajavaslatot megkaptuk, átnézzük.",
      failure: "A küldés most nem sikerült. Kérjük, próbálja újra.", genericError: "Ellenőrizze a megadott adatokat.",
      requiredContact: "Adjon meg legalább egy elérhetőséget: nevet, telefonszámot, cégnevet vagy e-mail-címet.",
      requiredCategory: "Adjon meg kategóriát vagy alkategóriát.", consentError: "A küldéshez kérjük, járuljon hozzá az adatok szerkesztőségnek történő továbbításához.",
      privacy: "Az adatokat kizárólag a szerkesztőség kapja meg ellenőrzésre; az ajánlott mestert nem értesítjük automatikusan.",
      cardMasterAlt: "Mester dolgozik műhelyében", cardCategoryAlt: "Szakember kategóriajavaslatot tekint át",
      namePlaceholder: "Például: Kovács Péter", phonePlaceholder: "+36 30 123 4567",
      companyPlaceholder: "Vállalkozás neve", emailPlaceholder: "nev@pelda.hu",
      categoryPlaceholder: "Például: Lakásfelújítás", subcategoryPlaceholder: "Például: Parkettázás",
      messagePlaceholder: "Milyen szakmát vagy szolgáltatást keresett?"
    },
    de: {
      eyebrow: "Empfehlungen aus der Gemeinschaft", title: "Gemeinsam das Branchenverzeichnis verbessern",
      intro: "Empfehlen Sie einen zuverlässigen Handwerker oder melden Sie ein fehlendes Gewerk.",
      masterTitle: "Einen Handwerker empfehlen", masterText: "Wer sollte in unserem Verzeichnis nicht fehlen?",
      categoryTitle: "Fehlt ein Gewerk?", categoryText: "Schlagen Sie eine neue Kategorie oder Unterkategorie vor.",
      name: "Name des Handwerkers", phone: "Telefonnummer", company: "Firmenname", email: "E-Mail-Adresse",
      category: "Vorgeschlagene Kategorie", subcategory: "Vorgeschlagene Unterkategorie", message: "Nachricht oder Ergänzung",
      choose: "Bitte mindestens Kategorie oder Unterkategorie angeben.",
      contactHint: "Bitte mindestens Name, Telefonnummer, Firmenname oder E-Mail angeben.",
      consent: "Ich bin einverstanden, dass die Redaktion die angegebenen Daten zur Prüfung meines Vorschlags erhält.",
      submitMaster: "Handwerker empfehlen", submitCategory: "Kategorie vorschlagen", sending: "Wird gesendet…",
      successMaster: "Vielen Dank. Ihre Empfehlung ist bei uns eingegangen.", successCategory: "Vielen Dank. Ihr Vorschlag ist bei uns eingegangen.",
      failure: "Senden nicht möglich. Bitte versuchen Sie es später erneut.", genericError: "Bitte überprüfen Sie Ihre Angaben.",
      requiredContact: "Bitte mindestens eine Kontaktangabe ergänzen.",
      requiredCategory: "Bitte eine Kategorie oder Unterkategorie angeben.", consentError: "Bitte stimmen Sie der Weitergabe an die Redaktion zu.",
      privacy: "Die Angaben werden nur zur Prüfung an die Redaktion übermittelt. Der empfohlene Handwerker wird nicht automatisch benachrichtigt.",
      cardMasterAlt: "Handwerker bei der Arbeit in seiner Werkstatt", cardCategoryAlt: "Handwerker prüft einen Vorschlag am Tablet",
      namePlaceholder: "Zum Beispiel: Peter Müller", phonePlaceholder: "+49 30 123456",
      companyPlaceholder: "Name des Betriebs", emailPlaceholder: "name@beispiel.de",
      categoryPlaceholder: "Zum Beispiel: Renovierung", subcategoryPlaceholder: "Zum Beispiel: Parkettverlegung",
      messagePlaceholder: "Welche Tätigkeit oder Leistung haben Sie gesucht?"
    },
    nl: {
      eyebrow: "Aanbevelingen uit de community", title: "Samen maken we de bedrijvengids beter",
      intro: "Tip een betrouwbare vakman of laat weten welk beroep nog ontbreekt.",
      masterTitle: "Beveel een vakman aan", masterText: "Wie mag er volgens u niet ontbreken in onze bedrijvengids?",
      categoryTitle: "Ontbreekt er een beroep?", categoryText: "Stel een nieuwe categorie of subcategorie voor.",
      name: "Naam van de vakman", phone: "Telefoonnummer", company: "Bedrijfsnaam", email: "E-mailadres",
      category: "Voorgestelde categorie", subcategory: "Voorgestelde subcategorie", message: "Bericht of toelichting",
      choose: "Vul minstens een categorie of subcategorie in.",
      contactHint: "Vul minstens een naam, telefoonnummer, bedrijfsnaam of e-mailadres in.",
      consent: "Ik geef toestemming om de ingevulde gegevens met de redactie te delen voor beoordeling van mijn suggestie.",
      submitMaster: "Vakman aanbevelen", submitCategory: "Categorie voorstellen", sending: "Verzenden…",
      successMaster: "Bedankt, uw aanbeveling is ontvangen.", successCategory: "Bedankt, uw voorstel is ontvangen.",
      failure: "Verzenden is niet gelukt. Probeer het later opnieuw.", genericError: "Controleer uw gegevens.",
      requiredContact: "Vul minstens één contactgegeven in.",
      requiredCategory: "Vul een categorie of subcategorie in.", consentError: "Geef toestemming om uw gegevens met de redactie te delen.",
      privacy: "Alleen de redactie ontvangt uw gegevens om de suggestie te beoordelen. De aanbevolen vakman krijgt niet automatisch bericht.",
      cardMasterAlt: "Vakman aan het werk in zijn werkplaats", cardCategoryAlt: "Vakman bekijkt een suggestie op een tablet",
      namePlaceholder: "Bijvoorbeeld: Peter de Vries", phonePlaceholder: "+31 20 123 4567",
      companyPlaceholder: "Naam van het bedrijf", emailPlaceholder: "naam@voorbeeld.nl",
      categoryPlaceholder: "Bijvoorbeeld: Renovatie", subcategoryPlaceholder: "Bijvoorbeeld: Parket leggen",
      messagePlaceholder: "Welke dienst of welk beroep zocht u?"
    },
    sl: {
      eyebrow: "Predlogi skupnosti", title: "Skupaj izboljšajmo imenik obrtnikov",
      intro: "Priporočite zanesljivega mojstra ali sporočite, katera dejavnost manjka.",
      masterTitle: "Priporočite mojstra", masterText: "Kdo bi po vašem mnenju moral biti v našem imeniku?",
      categoryTitle: "Manjka dejavnost?", categoryText: "Predlagajte novo kategorijo ali podkategorijo.",
      name: "Ime mojstra", phone: "Telefonska številka", company: "Ime podjetja", email: "E-poštni naslov",
      category: "Predlagana kategorija", subcategory: "Predlagana podkategorija", message: "Sporočilo ali pojasnilo",
      choose: "Vnesite vsaj kategorijo ali podkategorijo.",
      contactHint: "Vnesite vsaj ime, telefonsko številko, podjetje ali e-poštni naslov.",
      consent: "Strinjam se, da uredništvo prejme navedene podatke za pregled mojega predloga.",
      submitMaster: "Priporočite mojstra", submitCategory: "Predlagajte kategorijo", sending: "Pošiljanje…",
      successMaster: "Hvala, priporočilo smo prejeli.", successCategory: "Hvala, predlog smo prejeli.",
      failure: "Pošiljanje ni uspelo. Poskusite znova pozneje.", genericError: "Preverite vnesene podatke.",
      requiredContact: "Vnesite vsaj en kontaktni podatek.",
      requiredCategory: "Vnesite kategorijo ali podkategorijo.", consentError: "Za pošiljanje soglašajte s posredovanjem podatkov uredništvu.",
      privacy: "Podatke prejme le uredništvo za pregled predloga. Priporočeni mojster ne bo samodejno obveščen.",
      cardMasterAlt: "Mojster pri delu v svoji delavnici", cardCategoryAlt: "Mojster pregleduje predlog na tablici",
      namePlaceholder: "Na primer: Peter Novak", phonePlaceholder: "+386 1 123 4567",
      companyPlaceholder: "Ime podjetja", emailPlaceholder: "ime@primer.si",
      categoryPlaceholder: "Na primer: Prenova", subcategoryPlaceholder: "Na primer: Polaganje parketa",
      messagePlaceholder: "Katero storitev ali dejavnost ste iskali?"
    },
    hr: {
      eyebrow: "Prijedlozi zajednice", title: "Zajedno poboljšajmo imenik majstora",
      intro: "Preporučite pouzdanog majstora ili javite koja djelatnost nedostaje.",
      masterTitle: "Preporučite majstora", masterText: "Koga bismo trebali dodati u imenik?",
      categoryTitle: "Nedostaje djelatnost?", categoryText: "Predložite novu kategoriju ili potkategoriju.",
      name: "Ime majstora", phone: "Broj telefona", company: "Naziv tvrtke", email: "E-adresa",
      category: "Predložena kategorija", subcategory: "Predložena potkategorija", message: "Poruka ili dodatno objašnjenje",
      choose: "Unesite kategoriju ili potkategoriju.",
      contactHint: "Unesite barem ime, telefon, naziv tvrtke ili e-adresu.",
      consent: "Dajem suglasnost da uredništvo primi navedene podatke radi pregleda prijedloga.",
      submitMaster: "Preporučite majstora", submitCategory: "Predložite kategoriju", sending: "Slanje…",
      successMaster: "Hvala, preporuka je zaprimljena.", successCategory: "Hvala, prijedlog je zaprimljen.",
      failure: "Slanje nije uspjelo. Pokušajte ponovno kasnije.", genericError: "Provjerite unesene podatke.",
      requiredContact: "Unesite barem jedan kontaktni podatak.",
      requiredCategory: "Unesite kategoriju ili potkategoriju.", consentError: "Za slanje dajte suglasnost za prosljeđivanje podataka uredništvu.",
      privacy: "Podatke prima samo uredništvo radi pregleda. Preporučeni majstor neće automatski biti obaviješten.",
      cardMasterAlt: "Majstor radi u svojoj radionici", cardCategoryAlt: "Majstor pregledava prijedlog na tabletu",
      namePlaceholder: "Na primjer: Petar Horvat", phonePlaceholder: "+385 1 123 4567",
      companyPlaceholder: "Naziv obrta ili tvrtke", emailPlaceholder: "ime@primjer.hr",
      categoryPlaceholder: "Na primjer: Adaptacija", subcategoryPlaceholder: "Na primjer: Postavljanje parketa",
      messagePlaceholder: "Koju ste uslugu ili djelatnost tražili?"
    },
    bs: {
      eyebrow: "Prijedlozi zajednice", title: "Zajedno unaprijedimo imenik majstora",
      intro: "Preporučite pouzdanog majstora ili javite koja djelatnost nedostaje.",
      masterTitle: "Preporučite majstora", masterText: "Koga bismo trebali dodati u imenik?",
      categoryTitle: "Nedostaje djelatnost?", categoryText: "Predložite novu kategoriju ili potkategoriju.",
      name: "Ime majstora", phone: "Broj telefona", company: "Naziv firme", email: "E-adresa",
      category: "Predložena kategorija", subcategory: "Predložena potkategorija", message: "Poruka ili dodatno objašnjenje",
      choose: "Unesite kategoriju ili potkategoriju.",
      contactHint: "Unesite barem ime, telefon, naziv firme ili e-adresu.",
      consent: "Dajem saglasnost da redakcija primi navedene podatke radi pregleda prijedloga.",
      submitMaster: "Preporučite majstora", submitCategory: "Predložite kategoriju", sending: "Slanje…",
      successMaster: "Hvala, preporuka je zaprimljena.", successCategory: "Hvala, prijedlog je zaprimljen.",
      failure: "Slanje nije uspjelo. Pokušajte ponovo kasnije.", genericError: "Provjerite unesene podatke.",
      requiredContact: "Unesite barem jedan kontaktni podatak.",
      requiredCategory: "Unesite kategoriju ili potkategoriju.", consentError: "Za slanje dajte saglasnost za prosljeđivanje podataka redakciji.",
      privacy: "Podatke prima samo redakcija radi pregleda. Preporučeni majstor neće biti automatski obaviješten.",
      cardMasterAlt: "Majstor radi u svojoj radionici", cardCategoryAlt: "Majstor pregledava prijedlog na tabletu",
      namePlaceholder: "Na primjer: Petar Hadžić", phonePlaceholder: "+387 33 123 456",
      companyPlaceholder: "Naziv obrta ili firme", emailPlaceholder: "ime@primjer.ba",
      categoryPlaceholder: "Na primjer: Renoviranje", subcategoryPlaceholder: "Na primjer: Postavljanje parketa",
      messagePlaceholder: "Koju ste uslugu ili djelatnost tražili?"
    },
    sr: {
      eyebrow: "Предлози заједнице", title: "Заједно унапређујемо именик мајстора",
      intro: "Препоручите поузданог мајстора или јавите која делатност недостаје.",
      masterTitle: "Препоручите мајстора", masterText: "Кога треба да додамо у именик?",
      categoryTitle: "Недостаје делатност?", categoryText: "Предложите нову категорију или поткатегорију.",
      name: "Име мајстора", phone: "Број телефона", company: "Назив фирме", email: "Имејл адреса",
      category: "Предложена категорија", subcategory: "Предложена поткатегорија", message: "Порука или додатно објашњење",
      choose: "Унесите категорију или поткатегорију.",
      contactHint: "Унесите бар име, телефон, назив фирме или имејл адресу.",
      consent: "Сагласан/на сам да редакција добије наведене податке ради прегледа предлога.",
      submitMaster: "Препоручите мајстора", submitCategory: "Предложите категорију", sending: "Слање…",
      successMaster: "Хвала, препорука је примљена.", successCategory: "Хвала, предлог је примљен.",
      failure: "Слање није успело. Покушајте поново касније.", genericError: "Проверите унете податке.",
      requiredContact: "Унесите бар један контакт податак.",
      requiredCategory: "Унесите категорију или поткатегорију.", consentError: "За слање дајте сагласност за прослеђивање података редакцији.",
      privacy: "Податке добија само редакција ради прегледа. Препоручени мајстор неће бити аутоматски обавештен.",
      cardMasterAlt: "Мајстор ради у својој радионици", cardCategoryAlt: "Мајстор прегледа предлог на таблету",
      namePlaceholder: "На пример: Петар Петровић", phonePlaceholder: "+381 11 123 4567",
      companyPlaceholder: "Назив предузећа", emailPlaceholder: "ime@primer.rs",
      categoryPlaceholder: "На пример: Реновирање", subcategoryPlaceholder: "На пример: Постављање паркета",
      messagePlaceholder: "Коју сте услугу или делатност тражили?"
    },
    "sr-cyr": {
      eyebrow: "Предлози заједнице", title: "Заједно унапређујемо именик мајстора",
      intro: "Препоручите поузданог мајстора или јавите која делатност недостаје.",
      masterTitle: "Препоручите мајстора", masterText: "Кога треба да додамо у именик?",
      categoryTitle: "Недостаје делатност?", categoryText: "Предложите нову категорију или поткатегорију.",
      name: "Име мајстора", phone: "Број телефона", company: "Назив фирме", email: "Имејл адреса",
      category: "Предложена категорија", subcategory: "Предложена поткатегорија", message: "Порука или додатно објашњење",
      choose: "Унесите категорију или поткатегорију.",
      contactHint: "Унесите бар име, телефон, назив фирме или имејл адресу.",
      consent: "Сагласан/на сам да редакција добије наведене податке ради прегледа предлога.",
      submitMaster: "Препоручите мајстора", submitCategory: "Предложите категорију", sending: "Слање…",
      successMaster: "Хвала, препорука је примљена.", successCategory: "Хвала, предлог је примљен.",
      failure: "Слање није успело. Покушајте поново касније.", genericError: "Проверите унете податке.",
      requiredContact: "Унесите бар један контакт податак.",
      requiredCategory: "Унесите категорију или поткатегорију.", consentError: "За слање дајте сагласност за прослеђивање података редакцији.",
      privacy: "Податке добија само редакција ради прегледа. Препоручени мајстор неће бити аутоматски обавештен.",
      cardMasterAlt: "Мајстор ради у својој радионици", cardCategoryAlt: "Мајстор прегледа предлог на таблету",
      namePlaceholder: "На пример: Петар Петровић", phonePlaceholder: "+381 11 123 4567",
      companyPlaceholder: "Назив предузећа", emailPlaceholder: "ime@primer.rs",
      categoryPlaceholder: "На пример: Реновирање", subcategoryPlaceholder: "На пример: Постављање паркета",
      messagePlaceholder: "Коју сте услугу или делатност тражили?"
    },
    mk: {
      eyebrow: "Предлози од заедницата", title: "Заедно го подобруваме именикот на мајстори",
      intro: "Препорачајте сигурен мајстор или кажете која дејност недостасува.",
      masterTitle: "Препорачајте мајстор", masterText: "Кој треба да го додадеме во именикот?",
      categoryTitle: "Недостасува дејност?", categoryText: "Предложете нова категорија или поткатегорија.",
      name: "Име на мајсторот", phone: "Телефонски број", company: "Име на фирмата", email: "Е-пошта",
      category: "Предложена категорија", subcategory: "Предложена поткатегорија", message: "Порака или објаснување",
      choose: "Внесете категорија или поткатегорија.",
      contactHint: "Внесете барем име, телефон, фирма или е-пошта.",
      consent: "Се согласувам редакцијата да ги добие наведените податоци за да го разгледа предлогот.",
      submitMaster: "Препорачајте мајстор", submitCategory: "Предложете категорија", sending: "Се испраќа…",
      successMaster: "Ви благодариме, препораката е примена.", successCategory: "Ви благодариме, предлогот е примен.",
      failure: "Испраќањето не успеа. Обидете се повторно подоцна.", genericError: "Проверете ги внесените податоци.",
      requiredContact: "Внесете барем еден контакт-податок.",
      requiredCategory: "Внесете категорија или поткатегорија.", consentError: "За испраќање согласете се податоците да ѝ се достават на редакцијата.",
      privacy: "Податоците ги добива само редакцијата за преглед. Препорачаниот мајстор нема автоматски да биде известен.",
      cardMasterAlt: "Мајстор работи во својата работилница", cardCategoryAlt: "Мајстор разгледува предлог на таблет",
      namePlaceholder: "На пример: Петар Петров", phonePlaceholder: "+389 2 123 456",
      companyPlaceholder: "Име на фирмата", emailPlaceholder: "ime@primer.mk",
      categoryPlaceholder: "На пример: Реновирање", subcategoryPlaceholder: "На пример: Поставување паркет",
      messagePlaceholder: "Која услуга или дејност ја баравте?"
    },
    ro: {
      eyebrow: "Recomandări din comunitate", title: "Îmbunătățim împreună catalogul de meseriași",
      intro: "Recomandați un meseriaș de încredere sau semnalați o meserie care lipsește.",
      masterTitle: "Recomandați un meseriaș", masterText: "Pe cine ar trebui să adăugăm în catalog?",
      categoryTitle: "Lipsește o meserie?", categoryText: "Propuneți o categorie sau o subcategorie nouă.",
      name: "Numele meseriașului", phone: "Număr de telefon", company: "Numele firmei", email: "Adresă de e-mail",
      category: "Categorie propusă", subcategory: "Subcategorie propusă", message: "Mesaj sau explicații",
      choose: "Completați categoria sau subcategoria.",
      contactHint: "Completați cel puțin numele, telefonul, firma sau adresa de e-mail.",
      consent: "Sunt de acord ca redacția să primească datele indicate pentru a analiza sugestia mea.",
      submitMaster: "Recomandați un meseriaș", submitCategory: "Propuneți o categorie", sending: "Se trimite…",
      successMaster: "Vă mulțumim, recomandarea a fost primită.", successCategory: "Vă mulțumim, sugestia a fost primită.",
      failure: "Trimiterea nu a reușit. Încercați din nou mai târziu.", genericError: "Verificați datele introduse.",
      requiredContact: "Completați cel puțin o modalitate de contact.",
      requiredCategory: "Completați categoria sau subcategoria.", consentError: "Pentru trimitere, acceptați transmiterea datelor către redacție.",
      privacy: "Datele ajung doar la redacție pentru verificare. Meseriașul recomandat nu va fi notificat automat.",
      cardMasterAlt: "Meseriaș la lucru în atelierul său", cardCategoryAlt: "Meseriașul analizează o sugestie pe tabletă",
      namePlaceholder: "De exemplu: Petru Popescu", phonePlaceholder: "+40 21 123 4567",
      companyPlaceholder: "Numele firmei", emailPlaceholder: "nume@exemplu.ro",
      categoryPlaceholder: "De exemplu: Renovări", subcategoryPlaceholder: "De exemplu: Montaj parchet",
      messagePlaceholder: "Ce serviciu sau meserie căutați?"
    },
    pl: {
      eyebrow: "Polecenia społeczności", title: "Razem ulepszajmy katalog fachowców",
      intro: "Poleć sprawdzonego fachowca lub zgłoś brakującą specjalizację.",
      masterTitle: "Poleć fachowca", masterText: "Kogo warto dodać do naszego katalogu?",
      categoryTitle: "Brakuje specjalizacji?", categoryText: "Zaproponuj nową kategorię lub podkategorię.",
      name: "Imię i nazwisko fachowca", phone: "Numer telefonu", company: "Nazwa firmy", email: "Adres e-mail",
      category: "Proponowana kategoria", subcategory: "Proponowana podkategoria", message: "Wiadomość lub wyjaśnienie",
      choose: "Podaj kategorię lub podkategorię.",
      contactHint: "Podaj przynajmniej imię, telefon, nazwę firmy lub adres e-mail.",
      consent: "Zgadzam się na przekazanie podanych danych redakcji w celu sprawdzenia mojego zgłoszenia.",
      submitMaster: "Poleć fachowca", submitCategory: "Zaproponuj kategorię", sending: "Wysyłanie…",
      successMaster: "Dziękujemy, otrzymaliśmy polecenie.", successCategory: "Dziękujemy, otrzymaliśmy propozycję.",
      failure: "Nie udało się wysłać. Spróbuj ponownie później.", genericError: "Sprawdź podane informacje.",
      requiredContact: "Podaj przynajmniej jedną daną kontaktową.",
      requiredCategory: "Podaj kategorię lub podkategorię.", consentError: "Aby wysłać, wyraź zgodę na przekazanie danych redakcji.",
      privacy: "Dane otrzymuje wyłącznie redakcja do weryfikacji. Polecony fachowiec nie zostanie automatycznie powiadomiony.",
      cardMasterAlt: "Fachowiec pracuje w swoim warsztacie", cardCategoryAlt: "Fachowiec przegląda propozycję na tablecie",
      namePlaceholder: "Na przykład: Piotr Kowalski", phonePlaceholder: "+48 22 123 4567",
      companyPlaceholder: "Nazwa firmy", emailPlaceholder: "adres@przyklad.pl",
      categoryPlaceholder: "Na przykład: Remonty", subcategoryPlaceholder: "Na przykład: Układanie parkietu",
      messagePlaceholder: "Jakiej usługi lub specjalizacji szukasz?"
    },
    it: {
      eyebrow: "Consigli dalla comunità", title: "Miglioriamo insieme l’elenco degli artigiani",
      intro: "Consiglia un professionista affidabile o segnala una categoria mancante.",
      masterTitle: "Consiglia un artigiano", masterText: "Chi non dovrebbe mancare nel nostro elenco?",
      categoryTitle: "Manca una professione?", categoryText: "Proponi una nuova categoria o sottocategoria.",
      name: "Nome del professionista", phone: "Numero di telefono", company: "Nome dell’azienda", email: "Indirizzo e-mail",
      category: "Categoria proposta", subcategory: "Sottocategoria proposta", message: "Messaggio o dettagli",
      choose: "Inserisci una categoria o una sottocategoria.",
      contactHint: "Inserisci almeno nome, telefono, azienda o indirizzo e-mail.",
      consent: "Acconsento a trasmettere i dati indicati alla redazione per valutare la mia segnalazione.",
      submitMaster: "Consiglia un artigiano", submitCategory: "Proponi una categoria", sending: "Invio in corso…",
      successMaster: "Grazie, abbiamo ricevuto la segnalazione.", successCategory: "Grazie, abbiamo ricevuto la proposta.",
      failure: "Invio non riuscito. Riprova più tardi.", genericError: "Controlla i dati inseriti.",
      requiredContact: "Inserisci almeno un recapito.",
      requiredCategory: "Inserisci una categoria o sottocategoria.", consentError: "Per inviare, acconsenti alla trasmissione dei dati alla redazione.",
      privacy: "I dati saranno inviati solo alla redazione per una verifica. Il professionista consigliato non riceverà una notifica automatica.",
      cardMasterAlt: "Artigiano al lavoro nella sua officina", cardCategoryAlt: "Artigiano consulta una proposta su un tablet",
      namePlaceholder: "Per esempio: Pietro Rossi", phonePlaceholder: "+39 06 1234 5678",
      companyPlaceholder: "Nome dell’attività", emailPlaceholder: "nome@esempio.it",
      categoryPlaceholder: "Per esempio: Ristrutturazioni", subcategoryPlaceholder: "Per esempio: Posa parquet",
      messagePlaceholder: "Quale servizio o professione stavi cercando?"
    }
  };

  function languageKey() {
    var lang = (document.documentElement.lang || "").toLowerCase();
    if (/^sr.*(cyrl|cyr)/.test(lang)) return "sr-cyr";
    if (/^sr/.test(lang)) return "sr";
    if (/^bs/.test(lang)) return "bs";
    if (/^mk/.test(lang)) return "mk";
    var key = lang.split("-")[0];
    return copy[key] ? key : "hu";
  }

  function currentMarket() {
    var routed = normalizedRoute().toLowerCase().split("/").filter(Boolean)[0];
    if (marketCodes[routed]) return routed === "rs" && /^sr.*(cyrl|cyr)/.test(document.documentElement.lang.toLowerCase()) ? "rs-cyr" : routed;
    var explicit = document.documentElement.getAttribute("data-market");
    if (explicit && marketCodes[explicit.toLowerCase()]) return explicit.toLowerCase();
    var loader = document.querySelector("script[data-market]");
    if (loader && marketCodes[(loader.getAttribute("data-market") || "").toLowerCase()]) {
      return loader.getAttribute("data-market").toLowerCase();
    }
    var pathParts = normalizedRoute().toLowerCase().split("/").filter(Boolean);
    var prefix = pathParts[0] || "";
    var routeMap = {
      szakmester: "hu", fachmeister: "at", werkbijons: "nl", mojmajstor: "si",
      masterbun: "ro", dobrymistrz: "pl", mastrolavoro: "it"
    };
    if (routeMap[prefix]) return routeMap[prefix];
    if (prefix === "de") return "de";
    if (prefix === "si") return "si";
    if (prefix === "hr") return "hr";
    if (prefix === "ba") return "ba";
    if (prefix === "me") return "me";
    if (prefix === "rs") return /^sr.*(cyrl|cyr)/.test(document.documentElement.lang.toLowerCase()) ? "rs-cyr" : "rs";
    if (prefix === "mk") return "mk";
    if (prefix === "nl") return "nl";
    if (prefix === "ro") return "ro";
    if (prefix === "pl") return "pl";
    if (prefix === "it") return "it";
    if (prefix === "at") return "at";
    var host = location.hostname || new URL(location.origin).hostname;
    var hostMarkets = {"szakmester.hu":"hu","fachmeister.eu":"at","mojmajstor.eu":"si","werkbijons.eu":"nl","masterbun.ro":"ro","dobrymistrz.pl":"pl","mastrolavoro.it":"it"};
    return hostMarkets[host.replace(/^www\./,"")] || marketsByPrefix[assetBase.pathname.split("/").filter(Boolean)[0]] || "hu";
  }

  function normalizedRoute() {
    var path = location.hash.indexOf("#/") === 0 ? location.hash.slice(1).split(/[?#]/)[0] : location.pathname;
    var base = assetBase.pathname.replace(/\/$/,"");
    if (base && (path === base || path.indexOf(base + "/") === 0)) path = path.slice(base.length) || "/";
    return path.replace(/\/+$/,"") || "/";
  }
  function isHome() {
    return /^\/(?:de|at|si|hr|ba|me|rs(?:\/(?:latin|cyrillic|latn|cyrl))?|mk|nl|ro|pl|it)?$/.test(normalizedRoute());
  }

  function el(tag, className, value) {
    var item = document.createElement(tag);
    if (className) item.className = className;
    if (value !== undefined) item.textContent = value;
    return item;
  }

  function inputField(form, key, label, placeholder, type, autocomplete, multiline) {
    var wrap = el("div", "community-form__field");
    var id = form.id + "-" + key;
    var labelNode = el("label", "community-form__label", label);
    labelNode.htmlFor = id;
    var field = multiline ? el("textarea", "community-form__control") : el("input", "community-form__control");
    field.id = id;
    field.name = key;
    if (!multiline) {
      field.type = type || "text";
      field.autocomplete = autocomplete || "off";
      if (type === "email") field.maxLength = 254;
      else field.maxLength = ({name:160,phone:40,company:200,category:180,subcategory:180,message:2000})[key] || 200;
    } else {
      field.rows = 3;
      field.maxLength = 2000;
    }
    field.placeholder = placeholder;
    if (key === "website") {
      field.tabIndex = -1;
      field.autocomplete = "off";
      field.setAttribute("aria-hidden", "true");
    }
    wrap.append(labelNode, field);
    form.appendChild(wrap);
    return field;
  }

  function makeForm(kind, t) {
    var isMaster = kind === "master";
    var isWorker = kind === "worker";
    var invitation = currentMarket() === "hu" && (isMaster || isWorker);
    var id = "community-" + kind + "-" + Math.random().toString(36).slice(2, 8);
    var form = el("form", "community-form");
    form.id = id;
    form.noValidate = true;
    form.dataset.kind = kind;
    form.setAttribute("aria-label", isWorker ? t.workerTitle : isMaster ? t.masterTitle : t.categoryTitle);
    var fields = {};
    if (isMaster || isWorker) {
      fields.name = inputField(form, "name", (isWorker ? t.workerName : t.name) + (invitation ? " (kötelező)" : ""), isWorker ? t.workerNamePlaceholder : t.namePlaceholder, "text", "name");
      fields.phone = inputField(form, "phone", invitation ? "A meghívott telefonszáma (nem kötelező)" : t.phone, t.phonePlaceholder, "tel", "tel");
      if (isMaster) fields.company = inputField(form, "company", t.company, t.companyPlaceholder, "text", "organization");
      fields.email = inputField(form, "email", invitation ? "A meghívott e-mail-címe (kötelező)" : t.email, t.emailPlaceholder, "email", "email");
      if (invitation) {
        fields.name.required = true;
        fields.name.setAttribute("required", "");
        fields.email.required = true;
        fields.email.setAttribute("required", "");
        var channelWrap = el("div", "community-form__field");
        var channelLabel = el("label", "community-form__label", "Telefonos meghívó küldési módja");
        fields.channel = el("select", "community-form__control");
        fields.channel.name = "channel"; fields.channel.id = id + "-channel";
        channelLabel.htmlFor = fields.channel.id;
        [["", "Válasszon: Viber vagy WhatsApp"], ["whatsapp", "WhatsApp"], ["viber", "Viber"]].forEach(function(option) {
          var node = el("option", "", option[1]); node.value = option[0]; fields.channel.appendChild(node);
        });
        function updateChannel() {
          channelWrap.hidden = !fields.phone.value.trim();
          fields.channel.disabled = channelWrap.hidden;
          fields.channel.required = !channelWrap.hidden;
          if (channelWrap.hidden) fields.channel.value = "";
        }
        fields.phone.addEventListener("input", updateChannel);
        fields.updateChannel = updateChannel;
        channelWrap.append(channelLabel, fields.channel); form.appendChild(channelWrap);
        updateChannel();
      }
      var hint = el("p", "community-form__hint", invitation ? copy.hu.workerHint : isWorker ? t.workerHint : t.contactHint);
      hint.id = id + "-hint";
      fields.email.setAttribute("aria-describedby", hint.id);
      form.appendChild(hint);
    } else {
      fields.category = inputField(form, "category", t.category, t.categoryPlaceholder, "text", "off");
      fields.subcategory = inputField(form, "subcategory", t.subcategory, t.subcategoryPlaceholder, "text", "off");
      fields.message = inputField(form, "message", t.message, t.messagePlaceholder, null, null, true);
    }

    var websiteWrap = el("div", "community-form__trap");
    var websiteLabel = el("label", "", "Website");
    fields.website = el("input");
    fields.website.type = "text";
    fields.website.name = "website";
    fields.website.tabIndex = -1;
    fields.website.autocomplete = "off";
    fields.website.setAttribute("aria-hidden", "true");
    websiteWrap.setAttribute("aria-hidden", "true");
    websiteLabel.appendChild(fields.website);
    websiteWrap.appendChild(websiteLabel);
    form.appendChild(websiteWrap);

    var consentRow = el("label", "community-form__consent");
    fields.consent = el("input");
    fields.consent.type = "checkbox";
    fields.consent.name = "consent";
    fields.consent.value = "true";
    var consentCopy = el("span", "", (invitation ? "Jogosult vagyok a megadott személynek egyszeri meghívót küldeni, és kérem annak elküldését." : t.consent) + " ");
    var privacy = el("span", "community-form__privacy", invitation ? "A megadott adatok a meghívotté, nem a meghívóé. Nem készül nyilvános profil, és nem iratkoztatjuk fel hírlevélre. A telefonos üzenetet Ön küldi el az alkalmazásban." : t.privacy);
    consentCopy.appendChild(privacy);
    consentRow.append(fields.consent, consentCopy);
    form.appendChild(consentRow);

    fields.status = el("div", "community-form__status");
    fields.status.setAttribute("role", "status");
    fields.status.setAttribute("aria-live", "polite");
    fields.status.tabIndex = -1;
    form.appendChild(fields.status);

    var submit = el("button", "community-form__submit", isWorker ? t.submitWorker : isMaster ? t.submitMaster : t.submitCategory);
    submit.type = "submit";
    fields.submit = submit;
    form.appendChild(submit);
    return {form:form, fields:fields, submit:submit, kind:kind};
  }

  function card(kind, t) {
    var isMaster = kind === "master";
    var isWorker = kind === "worker";
    var article = el("article", "community-card community-card--" + kind);
    var visual = el("div", "community-card__visual");
    var image = el("img");
    image.src = new URL("images/" + (isWorker ? "szakmester-allaskeresok-kozossege.webp" : isMaster ? "community-recommend.jpg" : "community-category.jpg"), assetBase).href;
    image.alt = isWorker ? t.workerAlt : isMaster ? t.cardMasterAlt : t.cardCategoryAlt;
    image.loading = "eager";
    image.decoding = "async";
    visual.appendChild(image);
    if (currentMarket() !== "hu") {
      var visualTag = el("span", "community-card__visual-tag", isMaster ? "01" : "02");
      visual.appendChild(visualTag);
    }
    var body = el("div", "community-card__body");
    var heading = el("h3", "", isWorker ? t.workerTitle : isMaster ? t.masterTitle : t.categoryTitle);
    var description = el("p", "community-card__description", isWorker ? t.workerText : isMaster ? t.masterText : t.categoryText);
    body.append(heading, description);
    var form = makeForm(kind, t);
    body.appendChild(form.form);
    article.append(visual, body);
    return {article:article, form:form};
  }

  function endpointFor(root) {
    var explicit = root.getAttribute("data-endpoint") || document.documentElement.getAttribute("data-community-endpoint");
    if (explicit) return new URL(explicit, location.href).toString();
    var loader = document.querySelector("script[src*='network-ad-slider.js'][data-api]");
    if (assetBase.pathname === "/" && loader && /ad-slider\.php/.test(loader.dataset.api || "")) {
      return new URL(loader.dataset.api.replace("ad-slider.php","community-suggestions.php"), location.origin).toString();
    }
    return new URL(endpointName, assetBase).toString();
  }

  function displayError(form, message, field) {
    form.fields.status.className = "community-form__status is-error";
    form.fields.status.textContent = message;
    if (field) {
      field.setAttribute("aria-invalid", "true");
      field.focus();
    } else form.fields.status.focus();
  }

  function submitForm(formInfo, root, t, market) {
    var form = formInfo.form, fields = formInfo.fields, kind = formInfo.kind;
    var invitation = market === "hu" && (kind === "master" || kind === "worker");
    form.addEventListener("input", function(event) {
      if (event.target && event.target.removeAttribute) event.target.removeAttribute("aria-invalid");
    });
    form.addEventListener("change", function(event) {
      if (event.target && event.target.removeAttribute) event.target.removeAttribute("aria-invalid");
    });
    form.addEventListener("submit", async function(event) {
      event.preventDefault();
      fields.status.textContent = "";
      fields.status.className = "community-form__status";
      form.querySelectorAll("[data-invitation-share]").forEach(function(node) { node.remove(); });
      if (fields.website.value.trim()) return;
      if (kind === "master" || kind === "worker") {
        if (invitation) {
          if (!fields.name.value.trim()) return displayError(formInfo, "Adja meg a meghívott nevét.", fields.name);
          if (!fields.email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) return displayError(formInfo, "Adja meg a meghívott érvényes e-mail-címét.", fields.email);
          if (fields.phone.value.trim()) {
            var digits = fields.phone.value.replace(/\D/g, "");
            if (digits.startsWith("06")) digits = "36" + digits.slice(2);
            if (!/^[1-9]\d{7,14}$/.test(digits)) return displayError(formInfo, "Adjon meg érvényes telefonszámot országkóddal, például +36 30 123 4567.", fields.phone);
            if (!["viber", "whatsapp"].includes(fields.channel.value)) return displayError(formInfo, "Válasszon Vibert vagy WhatsAppot.", fields.channel);
          }
        }
        var hasContact = [fields.name, fields.phone, fields.company, fields.email].filter(Boolean).some(function(field) { return field.value.trim(); });
        if (!hasContact) return displayError(formInfo, kind === "worker" ? t.workerRequiredContact : t.requiredContact, fields.name);
        if (fields.email.value.trim() && fields.email.validity && !fields.email.validity.valid) {
          return displayError(formInfo, t.genericError, fields.email);
        }
      } else if (!fields.category.value.trim() && !fields.subcategory.value.trim()) {
        return displayError(formInfo, t.requiredCategory, fields.category);
      }
      if (!fields.consent.checked) return displayError(formInfo, t.consentError, fields.consent);

      var payload = {kind:kind, market:market, consent:true, website:""};
      ["name", "phone", "company", "email", "category", "subcategory", "message"].forEach(function(key) {
        if (fields[key] && fields[key].value.trim()) payload[key] = fields[key].value.trim();
      });
      if (invitation && fields.phone.value.trim()) payload.channel = fields.channel.value;
      fields.submit.disabled = true;
      fields.submit.textContent = t.sending;
      form.setAttribute("aria-busy", "true");
      try {
        var response = await fetch(endpointFor(root), {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify(payload),
          credentials:"same-origin"
        });
        var result = await response.json().catch(function() { return {}; });
        if (!response.ok || !result || typeof result.message !== "string" || typeof result.id !== "string") {
          throw new Error(result && typeof result.error === "string" ? result.error : t.failure);
        }
        fields.status.className = "community-form__status is-success";
        fields.status.textContent = result.message || (kind === "worker" ? t.successWorker : kind === "master" ? t.successMaster : t.successCategory);
        form.reset();
        if (fields.updateChannel) fields.updateChannel();
        if (invitation && payload.phone) {
          var phone = payload.phone.replace(/\D/g, "");
          if (phone.startsWith("06")) phone = "36" + phone.slice(2);
          var invitationUrl = "https://www.szakmester.hu/#/regisztracio/" + (kind === "worker" ? "munkas" : "mester");
          var text = "Kedves " + payload.name + "! Meghívom a Szakmester.hu közösségébe. " + (kind === "worker" ? "Ismerje meg az álláskeresők lehetőségeit: " : "Mutassa be szakmai munkáját és ismerje meg a lehetőségeket: ") + invitationUrl;
          var share = el("div", "community-form__share"); share.dataset.invitationShare = "";
          share.appendChild(el("p", "community-form__hint", "Az e-mailes meghívót átadtuk a levelezőszervernek. A telefonos meghívó címzettje: " + payload.name + " (" + payload.phone + "). Az üzenetet az alkalmazásban Ön küldi el."));
          if (payload.channel === "whatsapp") {
            var link = el("a", "community-form__submit", "WhatsApp-meghívó megnyitása");
            link.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);
            link.target = "_blank"; link.rel = "noopener noreferrer"; share.appendChild(link);
          } else {
            share.appendChild(el("p", "community-form__hint", "A Viber nem támogat megbízható előkitöltést a telefonszámos beszélgetésben. Másolja a kész szöveget, majd nyissa meg a címzettet és illessze be."));
            var ready = el("textarea", "community-form__control"); ready.value = text; ready.readOnly = true; ready.rows = 4; ready.setAttribute("aria-label", "Másolható Viber-meghívó");
            var copyButton = el("button", "community-form__submit", "Meghívó másolása"); copyButton.type = "button";
            copyButton.addEventListener("click", async function() {
              try {
                if (!window.navigator?.clipboard) throw new Error("Clipboard unavailable");
                await window.navigator.clipboard.writeText(text); copyButton.textContent = "Meghívó másolva";
              } catch (_) { ready.focus(); ready.select(); copyButton.textContent = "Jelölje ki és másolja a fenti szöveget"; }
            });
            var viber = el("a", "community-form__submit", "Címzett megnyitása Viberben");
            viber.href = "viber://chat?number=" + encodeURIComponent("+" + phone);
            share.append(ready, copyButton, viber);
          }
          fields.status.after(share);
        }
      } catch (error) {
        displayError(formInfo, error && error.message ? error.message : t.failure);
      } finally {
        fields.submit.disabled = false;
        fields.submit.textContent = kind === "worker" ? t.submitWorker : kind === "master" ? t.submitMaster : t.submitCategory;
        form.removeAttribute("aria-busy");
      }
    });
  }

  function build(root) {
    if (!root) return;
    var key = languageKey();
    var t = copy[key] || copy.hu;
    var market = currentMarket();
    var withWorker = key === "hu" && market === "hu" && isHome();
    var stamp = key + ":" + market + (withWorker ? ":worker" : "");
    if (root.dataset.communityReady === stamp) return;
    root.dataset.communitySuggestions = "";
    root.removeAttribute("aria-labelledby");
    var section = el("section", "community-suggestions");
    section.dataset.communityRendered = "";
    section.setAttribute("aria-labelledby", "community-suggestions-title");
    var intro = el("header", "community-suggestions__header");
    intro.append(el("p", "community-suggestions__eyebrow", t.eyebrow), el("h2", "", t.title), el("p", "community-suggestions__intro", withWorker ? "Egy megbízható mester vagy álláskereső ajánlása és egy hiányzó szakma jelzése is sokat segít." : t.intro));
    intro.querySelector("h2").id = "community-suggestions-title";
    var grid = el("div", "community-suggestions__grid");
    var master = card("master", t);
    var category = card("category", t);
    grid.append(master.article, category.article);
    var worker;
    if (withWorker) {
      grid.classList.add("community-suggestions__grid--with-worker");
      worker = card("worker", t);
      grid.appendChild(worker.article);
    }
    section.append(intro, grid);
    root.dataset.communityReady = stamp;
    root.className = "community-suggestions-mount";
    var oldHeading = root.querySelector("#recommend-heading");
    if (oldHeading) oldHeading.remove();
    root.replaceChildren(section);
    submitForm(master.form, root, t, market);
    submitForm(category.form, root, t, market);
    if (worker) submitForm(worker.form, root, t, market);
  }

  function findPricing() {
    var direct = document.querySelector("section[aria-label='Szakmester csomagok'], [data-package-section]");
    if (direct) return direct;
    var headings = Array.from(document.querySelectorAll("h1,h2,h3"));
    for (var i = 0; i < headings.length; i += 1) {
      if (/csomag|paket|pakket|pachet|pacchett|пакет|pakiet/i.test(headings[i].textContent || "")) {
        var section = headings[i].closest("section");
        if (section) return section;
      }
    }
    var paused = document.querySelector(".paused-pricing-grid");
    return paused ? paused.parentElement : null;
  }

  function scan() {
    if (/\/admin(?:\/|$)/.test(location.pathname)) return;
    var explicit = document.querySelectorAll("[data-community-suggestions]");
    explicit.forEach(build);
    var oldHeading = document.querySelector("#recommend-heading");
    if (oldHeading) {
      var oldSection = oldHeading.closest("section") || oldHeading.parentElement;
      if (oldSection && !oldSection.dataset.communityReady) {
        oldSection.dataset.communityReady = "";
        build(oldSection);
      }
      return;
    }
    if (explicit.length || !isHome()) return;
    var pricing = findPricing();
    if (!pricing || pricing.querySelector("[data-community-rendered]")) return;
    var target = el("div", "community-suggestions-mount");
    target.dataset.communitySuggestions = "";
    pricing.appendChild(target);
    build(target);
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function() { pending = false; scan(); }, 80);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan, {once:true});
  else scan();
  new MutationObserver(schedule).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:["lang","data-market"]});
  window.addEventListener("hashchange", schedule);
  window.addEventListener("popstate", schedule);
})();