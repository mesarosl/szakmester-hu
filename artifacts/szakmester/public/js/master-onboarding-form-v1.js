(() => {
  "use strict";
  // Private policy for this component's escaped templates, not a global/default policy.
  const markupPolicy=(()=>{try{return window.trustedTypes?.createPolicy("szakmester-master-onboarding",{createHTML:value=>value});}catch{return null;}})();
  const trustedMarkup=value=>markupPolicy?markupPolicy.createHTML(value):value;
  const isPublicWebUrl = (value) => {
    const raw = typeof value === "string" ? value.trim() : "";
    if (!/^https?:\/\//i.test(raw)) return false;
    const anchor = document.createElement("a");
    anchor.href = raw;
    return ["http:", "https:"].includes(anchor.protocol) && Boolean(anchor.hostname) && !anchor.username && !anchor.password;
  };

  const scriptHasUrl = Boolean(document.currentScript && document.currentScript.src);
  const scriptUrl = scriptHasUrl ? document.currentScript.src : window.location.href;
  const COUNTRIES = [
    ["HU", "Magyarország", "magyar"], ["AT", "Ausztria", "német"], ["DE", "Németország", "német"],
    ["SI", "Szlovénia", "szlovén"], ["HR", "Horvátország", "horvát"], ["RS", "Szerbia", "szerb"],
    ["BA", "Bosznia-Hercegovina", "bosnyák"], ["ME", "Montenegró", "montenegrói"],
    ["MK", "Észak-Macedónia", "macedón"], ["NL", "Hollandia", "holland"], ["RO", "Románia", "román"],
    ["PL", "Lengyelország", "lengyel"], ["IT", "Olaszország", "olasz"],
  ].map(([code, name, language]) => ({ code, name, language }));
  const HU_REGIONS = [
    "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
    "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
    "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
    "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
  ];
  const PLANS = {
    minimalista: { name: "Minimalista", price: 1100, categories: 3, countries: 0, photos: 8, socials: 1, ownAds: 0, shop: 0, rentals: false, description: "Magyar megjelenés, legfeljebb 3 szakmakategória." },
    profi: { name: "Profi", price: 1700, categories: 6, countries: 3, photos: 8, socials: 5, ownAds: 3, shop: 0, rentals: false, description: "Magyarország és legfeljebb 3 további ország, legfeljebb 6 kategória." },
    maximalista: { name: "Maximalista", price: 3200, categories: 12, countries: 12, photos: 8, socials: 5, ownAds: 15, shop: 0, rentals: false, description: "Magyarország és minden elérhető ország, legfeljebb 12 kategória." },
  };
  const FLOW = ["Azonosítás", "Privát vállalkozás", "Csomag", "Nyilvános hirdetés", "Képek", "Áttekintés"];
  const FIELD_LABELS = {
    HU: { yes: "Igen", no: "Nem" },
    DE: { yes: "Ja", no: "Nein", "Megjelenő vállalkozásnév": "Angezeigter Firmenname", Utca: "Straße", Házszám: "Hausnummer", "Kerület (ha releváns)": "Bezirk (falls zutreffend)", "Helyi városrész / körzet (ha van)": "Stadtteil (falls vorhanden)", Irányítószám: "Postleitzahl", Település: "Ort", "Telephely megye / tartomány (képfájlnévhez)": "Bundesland / Region", "Címkiegészítés (opcionális)": "Adresszusatz (optional)", Telefonszámok: "Telefonnummern", "Telefonszám hozzáadása": "Telefonnummer hinzufügen", "WhatsApp-szám": "WhatsApp-Nummer", "Viber-szám": "Viber-Nummer", Weboldal: "Webseite", Munkaidő: "Arbeitszeit (Hinweis)", "Messenger-hivatkozás": "Messenger-Link", "Nyilvános céges hely / térképes cím": "Öffentliche Geschäftsadresse", "Céges Google Maps-adatlap": "Google-Maps-Unternehmensprofil", "A hirdetésen megjelenő e-mail-cím": "Öffentliche E-Mail-Adresse", "Üzenetek fogadó e-mail-címe (privát)": "E-Mail für Anfragen (privat)", "A vállalkozás alapításának éve": "Gründungsjahr", "Alap szélesség": "Ausgangspunkt Breitengrad", "Alap hosszúság": "Ausgangspunkt Längengrad", "Javított pont szélesség": "Korrigierter Breitengrad", "Javított pont hosszúság": "Korrigierter Längengrad", "Sürgős telefonszám": "Notfall-Telefon", "Sürgős e-mail": "Notfall-E-Mail", "Sürgős WhatsApp": "Notfall-WhatsApp", "Sürgős Viber": "Notfall-Viber", "Rövid bemutatkozás": "Kurzbeschreibung", "Hosszú bemutatkozás": "Ausführliche Beschreibung" },
    HR: { yes: "Da", no: "Ne", "Megjelenő vállalkozásnév": "Naziv tvrtke za prikaz", Utca: "Ulica", Házszám: "Kućni broj", "Kerület (ha releváns)": "Gradska četvrt (ako je primjenjivo)", "Helyi városrész / körzet (ha van)": "Gradska četvrt (ako postoji)", Irányítószám: "Poštanski broj", Település: "Grad / mjesto", "Telephely megye / tartomány (képfájlnévhez)": "Županija / regija", "Címkiegészítés (opcionális)": "Dodatak adresi (nije obavezno)", Telefonszámok: "Telefonski brojevi", "Telefonszám hozzáadása": "Dodaj telefonski broj", "WhatsApp-szám": "WhatsApp broj", "Viber-szám": "Viber broj", Weboldal: "Web-stranica", Munkaidő: "Radno vrijeme (napomena)", "Messenger-hivatkozás": "Messenger poveznica", "Nyilvános céges hely / térképes cím": "Javna poslovna adresa", "Céges Google Maps-adatlap": "Google Maps poslovni profil", "A hirdetésen megjelenő e-mail-cím": "Javna adresa e-pošte", "Üzenetek fogadó e-mail-címe (privát)": "Adresa za upite (privatna)", "A vállalkozás alapításának éve": "Godina osnivanja", "Alap szélesség": "Početna geografska širina", "Alap hosszúság": "Početna geografska dužina", "Javított pont szélesség": "Ispravljena geografska širina", "Javított pont hosszúság": "Ispravljena geografska dužina", "Sürgős telefonszám": "Hitni telefon", "Sürgős e-mail": "Hitna adresa e-pošte", "Sürgős WhatsApp": "Hitni WhatsApp", "Sürgős Viber": "Hitni Viber", "Rövid bemutatkozás": "Kratki opis", "Hosszú bemutatkozás": "Dugi opis" },
    RS: { yes: "Da", no: "Ne" },
    BA: { yes: "Da", no: "Ne" },
    ME: { yes: "Da", no: "Ne" },
    SI: { yes: "Da", no: "Ne" },
    MK: { yes: "Да", no: "Не" },
    NL: { yes: "Ja", no: "Nee" },
    RO: { yes: "Da", no: "Nu" },
    PL: { yes: "Tak", no: "Nie" },
    IT: { yes: "Sì", no: "No" },
  };
  const FIELD_LABELS_SHARED = {
    "Megjelenő vállalkozásnév": { SI: "Prikazano ime podjetja", NL: "Weergegeven bedrijfsnaam", RO: "Denumirea afișată a firmei", PL: "Wyświetlana nazwa firmy", IT: "Nome visualizzato dell’attività", MK: "Прикажано име на фирмата", RS: "Prikazani naziv firme", BA: "Prikazani naziv firme", ME: "Prikazani naziv firme" },
    Utca: { SI: "Ulica", NL: "Straat", RO: "Stradă", PL: "Ulica", IT: "Via", MK: "Улица", RS: "Ulica", BA: "Ulica", ME: "Ulica" },
    Házszám: { SI: "Hišna številka", NL: "Huisnummer", RO: "Număr", PL: "Numer domu", IT: "Numero civico", MK: "Број", RS: "Kućni broj", BA: "Kućni broj", ME: "Kućni broj" },
    Irányítószám: { SI: "Poštna številka", NL: "Postcode", RO: "Cod poștal", PL: "Kod pocztowy", IT: "CAP", MK: "Поштенски број", RS: "Poštanski broj", BA: "Poštanski broj", ME: "Poštanski broj" },
    Település: { SI: "Kraj", NL: "Plaats", RO: "Localitate", PL: "Miejscowość", IT: "Città", MK: "Населено место", RS: "Mesto", BA: "Mjesto", ME: "Mjesto" },
    Telefonszámok: { SI: "Telefonske številke", NL: "Telefoonnummers", RO: "Numere de telefon", PL: "Numery telefonów", IT: "Numeri di telefono", MK: "Телефонски броеви", RS: "Telefonski brojevi", BA: "Telefonski brojevi", ME: "Telefonski brojevi" },
    "WhatsApp-szám": { SI: "Številka WhatsApp", NL: "WhatsApp-nummer", RO: "Număr WhatsApp", PL: "Numer WhatsApp", IT: "Numero WhatsApp", MK: "WhatsApp број", RS: "WhatsApp broj", BA: "WhatsApp broj", ME: "WhatsApp broj" },
    "Viber-szám": { SI: "Številka Viber", NL: "Viber-nummer", RO: "Număr Viber", PL: "Numer Viber", IT: "Numero Viber", MK: "Viber број", RS: "Viber broj", BA: "Viber broj", ME: "Viber broj" },
    Weboldal: { SI: "Spletna stran", NL: "Website", RO: "Site web", PL: "Strona internetowa", IT: "Sito web", MK: "Веб-страница", RS: "Veb-sajt", BA: "Web-stranica", ME: "Web-stranica" },
    "A hirdetésen megjelenő e-mail-cím": { SI: "Javni e-poštni naslov", NL: "Openbaar e-mailadres", RO: "E-mail public", PL: "Publiczny adres e-mail", IT: "E-mail pubblico", MK: "Јавна е-пошта", RS: "Javna imejl adresa", BA: "Javna e-mail adresa", ME: "Javna e-mail adresa" },
    "A vállalkozás alapításának éve": { SI: "Leto ustanovitve", NL: "Jaar van oprichting", RO: "Anul înființării", PL: "Rok założenia", IT: "Anno di fondazione", MK: "Година на основање", RS: "Godina osnivanja", BA: "Godina osnivanja", ME: "Godina osnivanja" },
    "Rövid bemutatkozás": { SI: "Kratek opis", NL: "Korte beschrijving", RO: "Descriere scurtă", PL: "Krótki opis", IT: "Descrizione breve", MK: "Краток опис", RS: "Kratak opis", BA: "Kratak opis", ME: "Kratak opis" },
    "Hosszú bemutatkozás": { SI: "Daljši opis", NL: "Uitgebreide beschrijving", RO: "Descriere detaliată", PL: "Długi opis", IT: "Descrizione dettagliata", MK: "Детален опис", RS: "Detaljan opis", BA: "Detaljan opis", ME: "Detaljan opis" },
    "Alap szélesség": { SI: "Izhodna zemljepisna širina", NL: "Basisbreedtegraad", RO: "Latitudine de bază", PL: "Szerokość bazowa", IT: "Latitudine base", MK: "Почетна географска ширина", RS: "Početna geografska širina", BA: "Početna geografska širina", ME: "Početna geografska širina" },
    "Alap hosszúság": { SI: "Izhodna zemljepisna dolžina", NL: "Basislengtegraad", RO: "Longitudine de bază", PL: "Długość bazowa", IT: "Longitudine base", MK: "Почетна географска должина", RS: "Početna geografska dužina", BA: "Početna geografska dužina", ME: "Početna geografska dužina" },
    "Kerület (ha releváns)": { SI: "Mestna četrt (če je ustrezno)", NL: "Wijk (indien van toepassing)", RO: "Sector (dacă este cazul)", PL: "Dzielnica (jeśli dotyczy)", IT: "Quartiere (se pertinente)", MK: "Општина / населба (ако е применливо)", RS: "Gradska četvrt (ako je primenljivo)", BA: "Gradska četvrt (ako je primjenjivo)", ME: "Gradska četvrt (ako je primjenjivo)" },
    "Helyi városrész / körzet (ha van)": { SI: "Četrt (če obstaja)", NL: "Wijk (indien beschikbaar)", RO: "Cartier (dacă există)", PL: "Dzielnica (jeśli istnieje)", IT: "Quartiere (se disponibile)", MK: "Населба (ако постои)", RS: "Gradska četvrt (ako postoji)", BA: "Gradska četvrt (ako postoji)", ME: "Gradska četvrt (ako postoji)" },
    "Telephely megye / tartomány (képfájlnévhez)": { SI: "Regija", NL: "Provincie / regio", RO: "Județ / regiune", PL: "Województwo / region", IT: "Provincia / regione", MK: "Регион", RS: "Okrug / region", BA: "Kanton / regija", ME: "Opština / region" },
    "Címkiegészítés (opcionális)": { SI: "Dodatek k naslovu (neobvezno)", NL: "Adresaanvulling (optioneel)", RO: "Detalii adresă (opțional)", PL: "Dodatkowe informacje o adresie (opcjonalnie)", IT: "Dettaglio indirizzo (facoltativo)", MK: "Дополнителни детали за адресата", RS: "Dodatak adresi (opciono)", BA: "Dodatak adresi (opcionalno)", ME: "Dodatak adresi (opciono)" },
    "Telefonszám hozzáadása": { SI: "Dodaj telefonsko številko", NL: "Telefoonnummer toevoegen", RO: "Adaugă număr de telefon", PL: "Dodaj numer telefonu", IT: "Aggiungi numero di telefono", MK: "Додај телефонски број", RS: "Dodaj telefonski broj", BA: "Dodaj telefonski broj", ME: "Dodaj telefonski broj" },
    Munkaidő: { SI: "Delovni čas (opomba)", NL: "Werktijden (opmerking)", RO: "Program de lucru (notă)", PL: "Godziny pracy (uwaga)", IT: "Orario di lavoro (nota)", MK: "Работно време (забелешка)", RS: "Radno vreme (napomena)", BA: "Radno vrijeme (napomena)", ME: "Radno vrijeme (napomena)" },
    "Messenger-hivatkozás": { SI: "Povezava Messenger", NL: "Messenger-link", RO: "Link Messenger", PL: "Link do Messengera", IT: "Link Messenger", MK: "Messenger врска", RS: "Messenger link", BA: "Messenger link", ME: "Messenger link" },
    "Nyilvános céges hely / térképes cím": { SI: "Javni poslovni naslov", NL: "Openbaar bedrijfsadres", RO: "Adresa publică a firmei", PL: "Publiczny adres firmy", IT: "Indirizzo pubblico dell’attività", MK: "Јавна деловна адреса", RS: "Javna poslovna adresa", BA: "Javna poslovna adresa", ME: "Javna poslovna adresa" },
    "Céges Google Maps-adatlap": { SI: "Poslovni profil Google Maps", NL: "Google Maps-bedrijfsprofiel", RO: "Profilul firmei pe Google Maps", PL: "Profil firmy w Google Maps", IT: "Profilo Google Maps dell’attività", MK: "Google Maps деловен профил", RS: "Google Maps poslovni profil", BA: "Google Maps poslovni profil", ME: "Google Maps poslovni profil" },
    "Üzenetek fogadó e-mail-címe (privát)": { SI: "Zasebni e-poštni naslov za povpraševanja", NL: "Privé e-mailadres voor aanvragen", RO: "E-mail privat pentru solicitări", PL: "Prywatny e-mail do zapytań", IT: "E-mail privato per richieste", MK: "Приватна е-пошта за прашања", RS: "Privatni imejl za upite", BA: "Privatni e-mail za upite", ME: "Privatni e-mail za upite" },
    "Javná adresa e-pošte": { HR: "Javna adresa e-pošte" },
    "Sürgős telefonszám": { SI: "Nujna telefonska številka", NL: "Spoedtelefoonnummer", RO: "Telefon de urgență", PL: "Telefon alarmowy", IT: "Telefono urgente", MK: "Телефон за итни случаи", RS: "Hitni telefon", BA: "Hitni telefon", ME: "Hitni telefon" },
    "Sürgős e-mail": { SI: "Nujni e-poštni naslov", NL: "Spoed-e-mail", RO: "E-mail de urgență", PL: "Alarmowy adres e-mail", IT: "E-mail urgente", MK: "Е-пошта за итни случаи", RS: "Hitna imejl adresa", BA: "Hitna e-mail adresa", ME: "Hitna e-mail adresa" },
    "Sürgős WhatsApp": { SI: "Nujni WhatsApp", NL: "Spoed-WhatsApp", RO: "WhatsApp de urgență", PL: "Alarmowy WhatsApp", IT: "WhatsApp urgente", MK: "WhatsApp за итни случаи", RS: "Hitni WhatsApp", BA: "Hitni WhatsApp", ME: "Hitni WhatsApp" },
    "Sürgős Viber": { SI: "Nujni Viber", NL: "Spoed-Viber", RO: "Viber de urgență", PL: "Alarmowy Viber", IT: "Viber urgente", MK: "Viber за итни случаи", RS: "Hitni Viber", BA: "Hitni Viber", ME: "Hitni Viber" },
    "Telefonszám megjelenítése": { DE: "Telefonnummer anzeigen", HR: "Prikaži telefonski broj", SI: "Prikaži telefonsko številko", NL: "Telefoonnummer tonen", RO: "Afișează numărul de telefon", PL: "Pokaż numer telefonu", IT: "Mostra numero di telefono", MK: "Прикажи телефонски број", RS: "Prikaži broj telefona", BA: "Prikaži broj telefona", ME: "Prikaži broj telefona" },
    "E-mail-cím megjelenítése": { DE: "E-Mail-Adresse anzeigen", HR: "Prikaži adresu e-pošte", SI: "Prikaži e-poštni naslov", NL: "E-mailadres tonen", RO: "Afișează adresa de e-mail", PL: "Pokaż adres e-mail", IT: "Mostra indirizzo e-mail", MK: "Прикажи е-пошта адреса", RS: "Prikaži imejl adresu", BA: "Prikaži e-mail adresu", ME: "Prikaži e-mail adresu" },
    "WhatsApp megjelenítése": { DE: "WhatsApp anzeigen", HR: "Prikaži WhatsApp", SI: "Prikaži WhatsApp", NL: "WhatsApp tonen", RO: "Afișează WhatsApp", PL: "Pokaż WhatsApp", IT: "Mostra WhatsApp", MK: "Прикажи WhatsApp", RS: "Prikaži WhatsApp", BA: "Prikaži WhatsApp", ME: "Prikaži WhatsApp" },
    "Viber megjelenítése": { DE: "Viber anzeigen", HR: "Prikaži Viber", SI: "Prikaži Viber", NL: "Viber tonen", RO: "Afișează Viber", PL: "Pokaż Viber", IT: "Mostra Viber", MK: "Прикажи Viber", RS: "Prikaži Viber", BA: "Prikaži Viber", ME: "Prikaži Viber" },
    "Google-értékelések megjelenítése": { DE: "Google-Bewertungen anzeigen", HR: "Prikaži Google recenzije", SI: "Prikaži ocene Google", NL: "Google-beoordelingen tonen", RO: "Afișează recenziile Google", PL: "Pokaż opinie Google", IT: "Mostra recensioni Google", MK: "Прикажи Google рецензии", RS: "Prikaži Google recenzije", BA: "Prikaži Google recenzije", ME: "Prikaži Google recenzije" },
    "Videóhivatkozás megjelenítése": { DE: "Videolink anzeigen", HR: "Prikaži poveznicu na video", SI: "Prikaži povezavo do videa", NL: "Videolink tonen", RO: "Afișează linkul video", PL: "Pokaż link do filmu", IT: "Mostra link video", MK: "Прикажи видео-врска", RS: "Prikaži video link", BA: "Prikaži video link", ME: "Prikaži video link" },
    "Sürgős elérhetőség beállítása": { DE: "Notfallkontakt einrichten", HR: "Postavi hitni kontakt", SI: "Nastavi nujni stik", NL: "Spoedcontact instellen", RO: "Configurează contactul de urgență", PL: "Ustaw kontakt alarmowy", IT: "Imposta contatto urgente", MK: "Постави итен контакт", RS: "Podesi hitni kontakt", BA: "Postavi hitni kontakt", ME: "Postavi hitni kontakt" },
    "Videólink megjelenítése": { DE: "Videolink anzeigen", HR: "Prikaži poveznicu na video", SI: "Prikaži povezavo do videa", NL: "Videolink tonen", RO: "Afișează linkul video", PL: "Pokaż link do filmu", IT: "Mostra link video", MK: "Прикажи видео-врска", RS: "Prikaži video link", BA: "Prikaži video link", ME: "Prikaži video link" },
  };
  const WEEKDAYS = {
    HU: ["Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat", "Vasárnap"],
    DE: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    HR: ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"],
    RS: ["Ponedeljak", "Utorak", "Sreda", "Četvrtak", "Petak", "Subota", "Nedelja"],
    BA: ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"],
    ME: ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"],
    SI: ["Ponedeljek", "Torek", "Sreda", "Četrtek", "Petek", "Sobota", "Nedelja"],
    MK: ["Понеделник", "Вторник", "Среда", "Четврток", "Петок", "Сабота", "Недела"],
    NL: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"],
    RO: ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"],
    PL: ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota", "Niedziela"],
    IT: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
  };
  const HOURS_LABELS = {
    HU: ["Nap", "Nyitvatartás", "Zárva"], DE: ["Tag", "Öffnungszeiten", "Geschlossen"],
    HR: ["Dan", "Radno vrijeme", "Zatvoreno"], RS: ["Dan", "Radno vreme", "Zatvoreno"],
    BA: ["Dan", "Radno vrijeme", "Zatvoreno"], ME: ["Dan", "Radno vrijeme", "Zatvoreno"],
    SI: ["Dan", "Delovni čas", "Zaprto"], MK: ["Ден", "Работно време", "Затворено"],
    NL: ["Dag", "Openingstijden", "Gesloten"], RO: ["Zi", "Program", "Închis"],
    PL: ["Dzień", "Godziny otwarcia", "Zamknięte"], IT: ["Giorno", "Orari", "Chiuso"],
  };
  const LISTING_SECTIONS = {
    HU: ["nyilvános adatlap", "Mit láthatnak a látogatók?", "Nyitvatartás", "Térképpont kézi megadása", "Sürgős kapcsolat", "Videóhivatkozások a hirdetésen", "Közösségi oldalak", "Bemutatkozás", "Megjelenési terület", "Szakmakategóriák és alkategóriák"],
    DE: ["Öffentliches Inserat", "Was sehen Besucher?", "Öffnungszeiten", "Kartenpunkt manuell eingeben", "Notfallkontakt", "Videolinks im Inserat", "Soziale Profile", "Über das Unternehmen", "Einsatzgebiet", "Gewerke und Unterkategorien"],
    HR: ["Javni oglas", "Što posjetitelji mogu vidjeti?", "Radno vrijeme", "Ručno unesite točku karte", "Hitni kontakt", "Video poveznice u oglasu", "Društvene mreže", "O nama", "Područje rada", "Kategorije i potkategorije djelatnosti"],
    RS: ["Javni oglas", "Šta posetioci mogu da vide?", "Radno vreme", "Ručno unesite tačku na mapi", "Hitni kontakt", "Video linkovi u oglasu", "Društvene mreže", "O nama", "Područje rada", "Kategorije i potkategorije delatnosti"],
    BA: ["Javni oglas", "Šta posjetioci mogu vidjeti?", "Radno vrijeme", "Ručno unesite tačku na karti", "Hitni kontakt", "Video linkovi u oglasu", "Društvene mreže", "O nama", "Područje rada", "Kategorije i potkategorije djelatnosti"],
    ME: ["Javni oglas", "Šta posjetioci mogu vidjeti?", "Radno vrijeme", "Ručno unesite tačku na mapi", "Hitni kontakt", "Video linkovi u oglasu", "Društvene mreže", "O nama", "Područje rada", "Kategorije i potkategorije djelatnosti"],
    SI: ["Javni oglas", "Kaj lahko vidijo obiskovalci?", "Delovni čas", "Ročni vnos točke na zemljevidu", "Nujni stik", "Video povezave v oglasu", "Družbena omrežja", "O podjetju", "Območje dela", "Kategorije in podkategorije dejavnosti"],
    MK: ["Јавен оглас", "Што можат да видат посетителите?", "Работно време", "Рачно внесување точка на мапа", "Итен контакт", "Видео-врски во огласот", "Социјални мрежи", "За нас", "Област на работа", "Категории и подкатегории"],
    NL: ["Openbare advertentie", "Wat zien bezoekers?", "Openingstijden", "Kaartpunt handmatig instellen", "Spoedcontact", "Videolinks in de advertentie", "Sociale profielen", "Over het bedrijf", "Werkgebied", "Vakgebieden en subcategorieën"],
    RO: ["Anunț public", "Ce pot vedea vizitatorii?", "Program de lucru", "Setarea manuală a punctului pe hartă", "Contact de urgență", "Linkuri video în anunț", "Profiluri sociale", "Despre activitate", "Zonă de lucru", "Categorii și subcategorii"],
    PL: ["Ogłoszenie publiczne", "Co widzą odwiedzający?", "Godziny otwarcia", "Ręczne ustawienie punktu na mapie", "Kontakt alarmowy", "Linki wideo w ogłoszeniu", "Profile społecznościowe", "O firmie", "Obszar działania", "Kategorie i podkategorie"],
    IT: ["Annuncio pubblico", "Cosa possono vedere i visitatori?", "Orari di apertura", "Imposta manualmente il punto sulla mappa", "Contatto urgente", "Link video nell’annuncio", "Profili social", "Chi siamo", "Area di intervento", "Categorie e sottocategorie"],
  };
  const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const ADVERTISER_LANGUAGES = ["hu","de","ro","pl","nl","hr","sr","sl","bs","cnr","mk","it","en","tr","fr","es","pt","bg","el","da","uk","ru","ar"];
  const ADVERTISER_LEVELS = ["","none","A1","A2","B1","B2","C1","C2"];
  const ADVERTISER_COUNTRIES = ["HU","AT","DE","SI","HR","RS","BA","ME","MK","NL","RO","PL","IT"];
  const emptyAdvertiserDetails = () => ({ version: 1, languages: [], contacts: [] });
  function normalizeAdvertiserDetails(value) {
    const source = value && typeof value === "object" ? value : {};
    return {
      version: 1,
      languages: Array.isArray(source.languages) ? source.languages
        .filter((item, index, all) => item && ADVERTISER_LANGUAGES.includes(item.code) &&
          all.findIndex((other) => other && other.code === item.code) === index)
        .map((item) => ({
          code: item.code,
          spoken: ADVERTISER_LEVELS.includes(item.spoken) ? item.spoken : "",
          written: ADVERTISER_LEVELS.includes(item.written) ? item.written : "",
          listening: ADVERTISER_LEVELS.includes(item.listening) ? item.listening : "",
          reading: ADVERTISER_LEVELS.includes(item.reading) ? item.reading : "",
          motherTongue: item.motherTongue === true,
        })) : [],
      contacts: Array.isArray(source.contacts) ? source.contacts
        .filter((item, index, all) => item && ADVERTISER_COUNTRIES.includes(item.country) &&
          all.findIndex((other) => other && other.country === item.country) === index)
        .map((item) => ({
          country: item.country,
          email: typeof item.email === "string" ? item.email : "",
          phone: typeof item.phone === "string" ? item.phone : "",
          whatsapp: typeof item.whatsapp === "string" ? item.whatsapp : "",
          viber: typeof item.viber === "string" ? item.viber : "",
          consent: item.consent === true,
        })) : [],
    };
  }
  let advertiserDetailsScriptPromise;
  const blankListing = (country = "HU") => ({
    country, displayName: "", street: "", houseNumber: "", district: "", zip: "", city: "", address: "",
    phones: [""], phoneContacts: [{ number: "", name: "", viber: false, whatsapp: false }], whatsapp: "", viber: "", website: "", socialPreviewPlatform: "", socials: { facebook: "", instagram: "", tiktok: "", twitter: "", youtube: "" },
    workingHours: "", messageEmail: "", messenger: "", googleConsent: false, googlePlaceUrl: "", publicAddress: "", shortBio: "", longBio: "", categorySlugs: [], subcategories: [],
    regionMode: "all", regions: [], province: "", mediaIds: [], websiteScreenshotMediaId: "", socialPreviewMediaId: "",
    businessRelationship: "domestic", foreignCompany: { companyName: "", taxNumber: "", address: "", phone: "" },
    publicEmail: "", publicEmailName: "", visibility: { phone: false, email: false, whatsapp: false, viber: false, googleReviews: false },
    foundedYear: "", openingHours: Array.from({ length: 7 }, (_, day) => ({ day, closed: true, from: "", to: "" })),
    sos: { enabled: false, allDay: false, phone: "", email: "", whatsapp: "", viber: "", visibility: { phone: false, email: false, whatsapp: false, viber: false } },
    extras: { cardPayment: false, guarantee: false, freeSurvey: false }, embeddedVideoUrl: "",
    storefrontMediaId: "", consents: { sharing: false, publication: false, videoSocial: "no" }, translationConfirmed: false, copiedFromCountry: "",
    videos: { enabled: false, urls: [] }, map: { lat: "", lng: "", baseLat: "", baseLng: "", proof: "" }, categorySuggestion: "",
  });
  const blankDraft = () => ({
    version: 1, formVersion: 2,
    business: {
      recordVersion: 1, companyName: "", address: "", zip: "", city: "", taxNumber: "", registryNumber: "", registeredAddress: "",
      registeredCountry: "HU", registeredStreet: "", registeredHouseNumber: "", country: "HU", street: "", houseNumber: "", euTaxNumber: "",
      officialPhone: "", billingAddress: "", billingEmail: "", billingSameAsRegistered: true,
      billingCountry: "HU", billingZip: "", billingCity: "", billingStreet: "", billingHouseNumber: "",
      phones: [""], whatsapp: "", viber: "", county: "", email: "", contactName: "", contactEmail: "", contactPhone: "",
      truthConfirmed: false, privacyAccepted: false, representationConfirmed: false, logoPublicConsent: false,
    },
    plan: "minimalista",
    advertiserDetails: emptyAdvertiserDetails(),
    terms: { accepted: false, version: "2026-10-12" },
    listings: [blankListing("HU")],
    video: { facebook: false, tiktok: false, instagram: false, youtube: false, mediaConsent: false, commentConsent: false, musicStyle: "modern_pop", comments: "" },
  });
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const attr = escapeHtml;
  const asText = (value) => typeof value === "string" ? value : "";
  const normalizeMedia = (items) => items.filter((item) =>
    item && (typeof item.id === "string" || typeof item.id === "number") &&
    ["logo", "photo", "storefront", "monogram"].includes(item.kind) && typeof item.url === "string")
    .map((item) => ({ ...item, id: String(item.id) }));
  const countryByCode = (code) => COUNTRIES.find((country) => country.code === code) || COUNTRIES[0];
  const listingFor = (draft, code) => draft.listings.find((item) => item.country === code);
  const selectedListingCount = (draft) => Math.max(0, draft.listings.length - 1);
  const unique = (items) => [...new Set(items)];

  class SzakmesterRegistrationForm extends HTMLElement {
    constructor() {
      super();
      this.state = {
        ready: false, csrfToken: "", account: null, email: "", token: "", resetToken: "", resetConfirmToken: "", resetNotBefore: "", emailSent: false,
        authMode: "register",
        step: 0, preview: false, busy: false, error: "", statusError: "", statusMessage: "", videoWarning: "",
        draft: blankDraft(), activeCountry: "HU", categories: [], categoriesState: "loading",
        subcategories: {}, media: [], localMedia: [], pendingPlan: "", showPlanConflict: false,
        publicationPaused: false, application: null, campaign: null, fieldErrors: [],
        businessVersion: "", businessSavedAt: "", companyId: "",
      };
      this.advertiserDetailsEditor = null;
      this.advertiserDetailsPanel = null;
      this.advertiserDetailsHost = null;
      this.advertiserDetailsFailed = false;
      this.handleClick = this.handleClick.bind(this);
      this.handleInput = this.handleInput.bind(this);
      this.handleChange = this.handleChange.bind(this);
      this.handleSubmit = this.handleSubmit.bind(this);
      this.handleAccountChange = this.handleAccountChange.bind(this);
      this.ignoreOwnAccountChange = false;
      this.authEpoch = 0;
      this.draftDirty = false;
    }

    connectedCallback() {
      this.ensureStyles();
      this.ensureAdvertiserDetailsPanel();
      this.addEventListener("click", this.handleClick);
      this.addEventListener("input", this.handleInput);
      this.addEventListener("change", this.handleChange);
      this.addEventListener("submit", this.handleSubmit);
      window.addEventListener("szakmester-account-change", this.handleAccountChange);
      window.addEventListener("advertiser-account-changed", this.handleAccountChange);
      this.readStartToken();
      this.render();
      void this.loadStatus();
    }

    disconnectedCallback() {
      this.removeEventListener("click", this.handleClick);
      this.removeEventListener("input", this.handleInput);
      this.removeEventListener("change", this.handleChange);
      this.removeEventListener("submit", this.handleSubmit);
      window.removeEventListener("szakmester-account-change", this.handleAccountChange);
      window.removeEventListener("advertiser-account-changed", this.handleAccountChange);
      this.revokeLocalMedia();
      this.advertiserDetailsEditor?.destroy();
      this.advertiserDetailsEditor = null;
      this.advertiserDetailsPanel?.remove();
      this.advertiserDetailsPanel = null;
      this.advertiserDetailsHost = null;
    }

    get base() {
      const raw = this.getAttribute("base") || "/szakmester/";
      return `${raw.replace(/\/+$/, "")}/`;
    }

    get endpointBase() { return `${this.base}php/master-onboarding.php`; }

    ensureStyles() {
      const cssHref = this.getAttribute("css")
        ? new URL(this.getAttribute("css"), document.baseURI).href
        : scriptHasUrl
          ? new URL("../css/master-onboarding-form-v1.css?v=master-sheet-1", scriptUrl).href
          : new URL(`${this.base}css/master-onboarding-form-v1.css`, document.baseURI).href;
      const advertiserCssHref = scriptHasUrl
        ? new URL("../css/advertiser-details-v1.css", scriptUrl).href
        : new URL(`${this.base}css/advertiser-details-v1.css`, document.baseURI).href;
      for (const [href, marker] of [[cssHref, "smOnboardingStyle"], [advertiserCssHref, "smAdvertiserDetailsStyle"]]) {
        if ([...document.querySelectorAll("link[rel=stylesheet]")].some((link) => link.href === href)) continue;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset[marker] = "1";
        document.head.append(link);
      }
    }

    ensureAdvertiserDetailsPanel() {
      if (!this.advertiserDetailsPanel) {
        const panel = document.createElement("section");
        panel.className = "sm-advertiser-details";
        panel.style.cssText = "width:min(100% - 30px,940px);margin:-8px auto 34px;background:#f1f8ed;border:1px solid #9eb59e;border-radius:0;color:#263c32;box-shadow:0 14px 35px rgba(52,75,54,.12)";
        panel.hidden = true;
        panel.innerHTML = trustedMarkup(`<div class="sm-content">
          <h2>A hirdetés nyilvános elérhetőségei és nyelvei</h2>
          <p class="sm-help">Itt a hirdetéshez külön megadott adatokat szerkeszti. A hirdetésen kizárólag az itt megadott, közzétételre engedélyezett e-mail-cím jelenhet meg, nem a regisztrációs vagy számlázási e-mail. A telefonszám, WhatsApp és Viber is külön hirdetési elérhetőség. Mentéskor ezek privát piszkozatban maradnak; csak beküldés és külön jóváhagyás után válhatnak nyilvánossá.</p>
          <div data-sm-advertiser-editor></div>
          <p class="sm-help" data-sm-advertiser-fallback hidden>A nyelvi adatlap nem tölthető be. <a href="/advertiser-details.php?country=hu&amp;role=master" target="_blank" rel="noopener">Nyissa meg külön a részletes adatlapot</a>, majd térjen vissza a piszkozathoz.</p>
        </div>`);
        this.insertAdjacentElement("afterend", panel);
        panel.querySelector(".sm-content").style.padding = "clamp(20px, 4vw, 40px) clamp(20px, 5vw, 48px)";
        panel.querySelector("h2").style.cssText = "margin:0 0 10px;font:700 clamp(21px,3vw,28px)/1.2 Fraunces,serif;letter-spacing:-.025em;color:#263c32";
        this.advertiserDetailsPanel = panel;
        this.advertiserDetailsHost = panel.querySelector("[data-sm-advertiser-editor]");
      }
      this.updateAdvertiserDetailsPanel();
      this.loadAdvertiserDetailsLibrary().then(() => {
        if (!this.isConnected || !this.advertiserDetailsHost) return;
        if (!this.advertiserDetailsEditor) {
          this.advertiserDetailsEditor = window.AdvertiserDetails.mount(this.advertiserDetailsHost, {
            locale: document.documentElement.lang || "hu",
            country: "HU",
            role: "master",
            embedded: true,
            endpoint: "/php/advertiser-details.php?country=hu&role=master",
            onChange: (details) => { this.state.draft.advertiserDetails = normalizeAdvertiserDetails(details); },
          });
          this.advertiserDetailsEditor.setValue(this.state.draft.advertiserDetails);
        }
      }).catch(() => {
        if (!this.advertiserDetailsPanel) return;
        this.advertiserDetailsFailed = true;
        const fallback = this.advertiserDetailsPanel.querySelector("[data-sm-advertiser-fallback]");
        if (fallback) fallback.hidden = false;
      });
    }

    loadAdvertiserDetailsLibrary() {
      if (window.AdvertiserDetails) return Promise.resolve();
      if (!advertiserDetailsScriptPromise) {
        const src = scriptHasUrl
          ? new URL("advertiser-details-v1.js", scriptUrl).href
          : new URL(`${this.base}js/advertiser-details-v1.js`, document.baseURI).href;
        advertiserDetailsScriptPromise = new Promise((resolve, reject) => {
          const existing = [...document.scripts].find((script) => script.src === src);
          if (existing) {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", reject, { once: true });
            if (window.AdvertiserDetails) resolve();
            return;
          }
          const script = document.createElement("script");
          script.src = src;
          script.async = true;
          script.onload = resolve;
          script.onerror = () => reject(new Error("Advertiser details library unavailable."));
          document.head.append(script);
        }).then(() => {
          if (!window.AdvertiserDetails) throw new Error("Advertiser details library unavailable.");
        });
      }
      return advertiserDetailsScriptPromise;
    }

    updateAdvertiserDetailsPanel() {
      if (!this.advertiserDetailsPanel) return;
      this.advertiserDetailsPanel.hidden = !(this.state.step === 3 && (this.state.account || this.state.preview));
      // Hidden native required controls still participate in the surrounding form.
      // Company-sheet birth date is optional; legacy profile rules stay unchanged.
      const hidden=this.advertiserDetailsPanel.hidden;
      for(const input of this.advertiserDetailsPanel.querySelectorAll("input,select,textarea,button")){
        if(input.matches('[data-profile-field="birthDate"]')&&this.state.draft.formVersion===2)input.required=false;
        if(hidden&&!input.disabled){input.disabled=true;input.dataset.smHiddenDisabled="1";}
        else if(!hidden&&input.dataset.smHiddenDisabled==="1"){input.disabled=false;delete input.dataset.smHiddenDisabled;}
      }
      const fallback = this.advertiserDetailsPanel.querySelector("[data-sm-advertiser-fallback]");
      if (fallback) fallback.hidden = !this.advertiserDetailsFailed;
    }

    setAdvertiserDetailsValue() {
      this.state.draft.advertiserDetails = normalizeAdvertiserDetails(this.state.draft.advertiserDetails);
      this.advertiserDetailsEditor?.setValue(this.state.draft.advertiserDetails);
      this.updateAdvertiserDetailsPanel();
    }

    readStartToken() {
      const url = new URL(window.location.href);
      const hashIndex = url.hash.indexOf("?");
      const hashRoute = hashIndex >= 0 ? url.hash.slice(0, hashIndex) : url.hash;
      const hashQuery = new URLSearchParams(hashIndex >= 0 ? url.hash.slice(hashIndex + 1) : "");
      const startToken = url.searchParams.get("master_start") || hashQuery.get("master_start");
      const resetToken = url.searchParams.get("master_reset") || hashQuery.get("master_reset") || url.searchParams.get("worker_reset") || hashQuery.get("worker_reset");
      const resetConfirmToken = url.searchParams.get("master_reset_confirm") || hashQuery.get("master_reset_confirm");
      if (!startToken && !resetToken && !resetConfirmToken) return;
      if (startToken) this.state.token = startToken;
      if (resetToken) {
        this.state.resetToken = resetToken;
        this.state.authMode = "reset";
      }
      if (resetConfirmToken) {
        this.state.resetConfirmToken = resetConfirmToken;
        this.state.authMode = "reset-confirm";
      }
      url.searchParams.delete("master_start");
      url.searchParams.delete("worker_reset");
      url.searchParams.delete("master_reset_confirm");
      url.searchParams.delete("master_reset");
      hashQuery.delete("master_start");
      hashQuery.delete("worker_reset");
      hashQuery.delete("master_reset_confirm");
      hashQuery.delete("master_reset");
      const remainder = hashQuery.toString();
      url.hash = hashIndex >= 0 ? `${hashRoute}${remainder ? `?${remainder}` : ""}` : url.hash;
      history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }

    async request(action, options = {}) {
      const url = `${this.endpointBase}?action=${encodeURIComponent(action)}`;
      const response = await fetch(url, {
        method: options.method || "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: options.headers || { Accept: "application/json" },
        body: options.body,
      });
      const result = await response.json().catch(() => {
        throw new Error("A biztonságos űrlapszolgáltatás nem érhető el ebben az előnézetben. Az űrlap mentés nélkül megtekinthető.");
      });
      if (!response.ok) {
        const error = new Error(typeof result.error === "string" ? result.error : `A kérés nem sikerült (HTTP ${response.status}).`);
        error.fields = normalizeFieldErrors(result.fields ?? result.fieldErrors ?? result.errors);
        throw error;
      }
      if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("A szerver érvénytelen választ adott.");
      if (typeof result.csrfToken === "string") this.state.csrfToken = result.csrfToken;
      return result;
    }

    async postJson(action, payload) {
      if (!this.state.csrfToken) throw new Error("A biztonsági token nem érhető el. Frissítse az oldalt, vagy próbálja újra később.");
      const result = await this.request(action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": this.state.csrfToken },
        body: JSON.stringify({ ...payload, csrfToken: this.state.csrfToken }),
      });
      return result;
    }

    handleAccountChange() {
      if (this.ignoreOwnAccountChange) return;
      this.authEpoch += 1;
      this.state.busy = false;
      this.state.account = null;
      this.state.csrfToken = "";
      this.state.draft = blankDraft();
      this.setAdvertiserDetailsValue();
      this.state.media = [];
      this.revokeLocalMedia();
      this.state.email = "";
      this.state.token = "";
      this.state.resetToken = "";
      this.state.resetConfirmToken = "";
      this.state.resetNotBefore = "";
      this.state.emailSent = false;
      this.state.step = 0;
      this.state.authMode = "login";
      this.state.preview = false;
      this.state.error = "";
      this.state.statusError = "";
      this.state.statusMessage = "";
      this.state.ready = false;
      this.render();
      void this.loadStatus();
    }

    mediaWithBase(items) {
      return normalizeMedia(items).map((item) => ({
        ...item,
        url: item.url.startsWith("/php/") ? `${this.base}${item.url.slice(1)}` : item.url,
      }));
    }

    async loadStatus() {
      const epoch = this.authEpoch;
      try {
        const result = await this.request("status");
        if (epoch !== this.authEpoch) return;
        const account = result.account && typeof result.account === "object" && result.account.verified === true
          ? result.account : null;
        const preserveEdits = this.state.ready && account && this.state.account?.id === account.id && this.draftDirty;
        this.state.account = account;
        this.state.publicationPaused = result.publicationPaused === true;
        this.state.application = result.application && typeof result.application === "object" ? result.application : null;
        this.state.packageAccess = result.access && typeof result.access === "object" ? result.access : null;
        this.state.campaign = result.campaign && typeof result.campaign === "object" ? result.campaign : null;
        if (!preserveEdits) {
          this.state.businessVersion = asText(result.businessVersion);
          this.state.businessSavedAt = asText(result.businessSavedAt);
          this.state.companyId = result.companyId ?? "";
          if (result.draft && typeof result.draft === "object" && account) this.mergeDraft(result.draft);
          else if (this.state.campaign?.giftAvailable === true) this.state.draft.plan = "profi";
          this.draftDirty = false;
        }
        this.state.planChoiceDirty = false;
        if (Array.isArray(result.media)) this.state.media = this.mediaWithBase(result.media);
        if (account && this.state.step === 0 && !this.state.token && !this.state.resetToken) this.state.step = 1;
        this.state.statusError = "";
      } catch (error) {
        if (epoch === this.authEpoch) this.state.statusError = error instanceof Error ? error.message : "A regisztrációs szolgáltatás nem érhető el.";
      } finally {
        if (epoch !== this.authEpoch) return;
        this.state.ready = true;
        this.render();
        void this.loadCategories();
      }
    }

    mergeDraft(incoming) {
      const fresh = blankDraft();
      const draft = {
        version: 1, formVersion: 2,
        business: { ...fresh.business, ...(incoming.business || {}) },
        advertiserDetails: normalizeAdvertiserDetails(incoming.advertiserDetails),
        plan: PLANS[incoming.plan] ? incoming.plan : (this.state.campaign?.giftAvailable === true ? "profi" : "minimalista"),
        terms: { accepted: incoming.terms?.accepted === true && incoming.terms?.version === "2026-10-12", version: "2026-10-12" },
        listings: [blankListing("HU")],
        video: {
          ...fresh.video,
          ...(incoming.video || {}),
          mediaConsent: incoming.video?.mediaConsent === true,
          commentConsent: incoming.video?.commentConsent === true,
          musicStyle: ["modern_pop", "acoustic", "jazz", "soul", "dynamic", "afro", "traditional"].includes(incoming.video?.musicStyle)
            ? incoming.video.musicStyle : "modern_pop",
        },
      };
      draft.business.phones = Array.isArray(draft.business.phones) && draft.business.phones.length
        ? draft.business.phones : [""];
      draft.business.billingSameAsRegistered = draft.business.billingSameAsRegistered !== false;
      draft.business.registeredCountry = asText(incoming.business?.registeredCountry || incoming.business?.country || draft.business.registeredCountry || "HU");
      draft.business.registeredStreet = asText(incoming.business?.registeredStreet || incoming.business?.street || draft.business.registeredStreet);
      draft.business.registeredHouseNumber = asText(incoming.business?.registeredHouseNumber || incoming.business?.houseNumber || draft.business.registeredHouseNumber);
      draft.business.country = draft.business.registeredCountry;
      draft.business.street = draft.business.registeredStreet;
      draft.business.houseNumber = draft.business.registeredHouseNumber;
      for (const key of ["companyName", "taxNumber", "registryNumber", "euTaxNumber", "registeredStreet", "registeredHouseNumber", "street", "houseNumber",
        "registeredCountry", "country", "zip", "city", "county", "officialPhone", "email", "contactName", "contactEmail", "contactPhone",
        "billingCountry", "billingZip", "billingCity", "billingStreet", "billingHouseNumber", "billingAddress", "billingEmail"]) {
        draft.business[key] = asText(draft.business[key]);
      }
      draft.listings = Array.isArray(incoming.listings) && incoming.listings.length
        ? incoming.listings.map((row) => {
          const base = blankListing(typeof row.country === "string" ? row.country : "HU");
          const visibility = { ...base.visibility, ...(row.visibility || {}) };
          for (const key of Object.keys(base.visibility)) visibility[key] = visibility[key] === true;
          const sos = { ...base.sos, ...(row.sos || {}) };
          sos.visibility = { ...base.sos.visibility, ...(row.sos?.visibility || {}) };
          for (const key of Object.keys(base.sos.visibility)) sos.visibility[key] = sos.visibility[key] === true;
          for (const key of ["phone", "email", "whatsapp", "viber"]) sos[key] = asText(sos[key]);
          const map = { ...base.map, ...(row.map || {}) };
          for (const key of ["lat", "lng", "baseLat", "baseLng", "proof"]) map[key] = asText(map[key]);
          const openingHours = Array.from({ length: 7 }, (_, day) => {
            const item = Array.isArray(row.openingHours) ? row.openingHours.find((entry) => Number(entry?.day) === day) : null;
            return item ? { day, closed: item.closed === true, from: asText(item.from), to: asText(item.to) } : { ...base.openingHours[day] };
          });
          return { ...base, ...row,
            foreignCompany: { ...base.foreignCompany, ...(row.foreignCompany || {}) },
            socials: { ...base.socials, ...(row.socialContent || {}), ...(row.socials || {}) },
            visibility, sos,
            phoneContacts: Array.isArray(row.phoneContacts) && row.phoneContacts.length
              ? row.phoneContacts.slice(0, 3).map((contact) => ({ number: asText(contact?.number), name: asText(contact?.name), viber: contact?.viber === true, whatsapp: contact?.whatsapp === true }))
              : (Array.isArray(row.phones) ? row.phones.slice(0, 3).map((number) => ({ number: asText(number), name: "", viber: false, whatsapp: false })) : base.phoneContacts),
            publicEmailName: asText(row.publicEmailName),
            extras: { ...base.extras, ...(row.extras || {}) },
            consents: { ...base.consents, ...(row.consents || {}) },
            embeddedVideoUrl: asText(row.embeddedVideoUrl),
            translationConfirmed: row.translationConfirmed === true,
            copiedFromCountry: asText(row.copiedFromCountry),
            videos: { ...base.videos, ...(row.videos || {}), enabled: row.videos?.enabled === true, urls: Array.isArray(row.videos?.urls) ? row.videos.urls.filter((url) => typeof url === "string") : [] },
            map, openingHours,
            publicEmail: asText(row.publicEmail),
            foundedYear: asText(row.foundedYear),
            categorySuggestion: asText(row.categorySuggestion),
            phones: Array.isArray(row.phones) && row.phones.length ? row.phones : [""],
            categorySlugs: Array.isArray(row.categorySlugs) ? row.categorySlugs : [],
            subcategories: Array.isArray(row.subcategories) ? row.subcategories : [],
            shortBio: typeof row.shortDescription === "string" ? row.shortDescription : typeof row.shortBio === "string" ? row.shortBio : "",
            longBio: typeof row.longDescription === "string" ? row.longDescription : typeof row.longBio === "string" ? row.longBio : "",
            regions: Array.isArray(row.regions) ? row.regions : [] };
        }) : [blankListing("HU")];
      draft.listings.forEach((listing) => {
        listing.mediaIds = Array.isArray(listing.mediaIds) ? listing.mediaIds : [];
        listing.websiteScreenshotMediaId = asText(listing.websiteScreenshotMediaId);
        listing.socialPreviewMediaId = asText(listing.socialPreviewMediaId);
        listing.storefrontMediaId = asText(listing.storefrontMediaId);
        listing.phoneContacts = Array.isArray(listing.phoneContacts) ? listing.phoneContacts.slice(0, 3) : [];
        listing.phones = listing.phoneContacts.map((contact) => asText(contact.number));
        listing.consents.videoSocial = ["no", "with_comments", "without_comments"].includes(listing.consents.videoSocial) ? listing.consents.videoSocial : "no";
      });
      this.state.draft = draft;
      this.state.activeCountry = draft.listings.some((row) => row.country === "HU") ? "HU" : draft.listings[0].country;
      this.setAdvertiserDetailsValue();
    }

    async loadCategories() {
      this.state.categoriesState = "loading";
      this.render();
      try {
        const response = await fetch(`${this.base}data/categories.json`, { cache: "no-store", credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error("A kategórialistát nem sikerült értelmezni.");
        const valid = rows.filter((row) => row && row.isActive === true && typeof row.slug === "string" && typeof row.name === "string");
        if (!valid.length) throw new Error("Jelenleg nem érhetők el aktív szakmakategóriák.");
        this.state.categories = valid;
        this.state.categoriesState = "ready";
      } catch (error) {
        this.state.categoriesState = "error";
        this.state.categoriesError = error instanceof Error ? error.message : "A kategóriák nem tölthetők be.";
      }
      this.render();
      if (this.state.categoriesState === "ready") {
        for (const listing of this.state.draft.listings) {
          for (const slug of listing.categorySlugs) void this.loadSubcategories(slug);
        }
      }
    }

    async loadSubcategories(slug) {
      if (!slug || this.state.subcategories[slug]?.status === "loading" || this.state.subcategories[slug]?.status === "ready") return;
      this.state.subcategories[slug] = { status: "loading", items: [] };
      this.render();
      try {
        const url = `${this.base}php/subcategories.php?parent=${encodeURIComponent(slug)}`;
        const response = await fetch(url, { cache: "no-store", credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rows = await response.json();
        if (!Array.isArray(rows) || !rows.every((row) => row && row.parentSlug === slug && typeof row.slug === "string" && typeof row.name === "string")) {
          throw new Error("Hibás alkategória-adat.");
        }
        this.state.subcategories[slug] = { status: "ready", items: rows };
      } catch (error) {
        this.state.subcategories[slug] = { status: "error", items: [], message: error instanceof Error ? error.message : "Nem tölthetők be az alkategóriák." };
      }
      this.render();
    }

    get listing() { return listingFor(this.state.draft, this.state.activeCountry); }

    hasCategoryLimitConflict(nextPlan) {
      const cap = PLANS[nextPlan].categories;
      const countryCap = PLANS[nextPlan].countries;
      return this.state.draft.listings.some((row) => row.categorySlugs.length > cap ||
        Object.values(row.socials).filter((value) => asText(value).trim()).length > PLANS[nextPlan].socials ||
        (nextPlan === "minimalista" && asText(row.whatsapp).trim() && asText(row.viber).trim())) ||
        selectedListingCount(this.state.draft) > countryCap ||
        this.state.media.concat(this.state.localMedia).filter((item) => item.kind === "photo").length > PLANS[nextPlan].photos;
    }

    async choosePlan(plan) {
      if (this.state.busy || !PLANS[plan]) return;
      if (plan === this.state.draft.plan && !this.state.planChoiceDirty) return;
      if (plan !== this.state.draft.plan && this.hasCategoryLimitConflict(plan)) {
        this.state.pendingPlan = plan;
        this.state.showPlanConflict = true;
        this.render();
        return;
      }
      this.state.draft.plan = plan;
      this.state.planChoiceDirty = true;
      this.render();
      await this.savePlanChoice();
    }

    async savePlanChoice() {
      if (this.state.preview || this.state.account?.verified !== true) return;
      const epoch = this.authEpoch;
      const selected = this.state.draft.plan;
      this.state.busy = true;
      this.state.error = "";
      this.state.statusMessage = "A csomagválasztás mentése folyamatban.";
      this.render();
      try {
        const result = await this.postJson("draft", { draft: this.buildDraftPayload() });
        if (epoch !== this.authEpoch) return;
        if (result.draft?.plan !== selected) throw new Error("A szerver nem igazolta vissza a kiválasztott csomagot.");
        this.state.planChoiceDirty = false;
        this.state.statusMessage = `A ${planName(selected)} csomag választását elmentettük a privát piszkozatba. A csomag még nincs aktiválva.`;
      } catch (error) {
        if (epoch !== this.authEpoch) return;
        this.state.statusMessage = "";
        this.state.error = `A csomagválasztás mentése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."} A választást ezen a lapon megtartottuk; a mentés újrapróbálásához kattintson ismét a csomagra.`;
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    async resolvePlanConflict(accept) {
      const next = this.state.pendingPlan;
      if (accept && PLANS[next]) {
        const excessPhotos = this.state.media.concat(this.state.localMedia)
          .filter((item) => item.kind === "photo")
          .slice(PLANS[next].photos);
        if (this.state.preview && excessPhotos.some((item) => !item.id.startsWith("local-"))) {
          this.state.error = "Előnézetben a szerverre feltöltött kép nem törölhető. Zárja be az előnézetet, és csak akkor hagyja jóvá a csomagváltást, ha a képtörlést is kéri.";
          this.render();
          return;
        }
        this.state.busy = true;
        this.render();
        for (const item of excessPhotos) {
          if (item.id.startsWith("local-")) {
            URL.revokeObjectURL(item.url);
            this.state.localMedia = this.state.localMedia.filter((media) => media.id !== item.id);
          } else {
            try {
              const result = await this.postJson("remove", { id: item.id });
              if (!Array.isArray(result.media)) throw new Error("A szerver nem adott vissza média-listát.");
              this.state.media = this.mediaWithBase(result.media);
              this.state.draft.listings.forEach((row) => {
                row.mediaIds = row.mediaIds.filter((id) => String(id) !== String(item.id));
                if (row.websiteScreenshotMediaId === item.id) row.websiteScreenshotMediaId = "";
                if (row.socialPreviewMediaId === item.id) row.socialPreviewMediaId = "";
              });
            } catch (error) {
              this.state.busy = false;
              this.state.error = `A csomagváltás megszakadt: a fényképek eltávolítása nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
              this.render();
              return;
            }
          }
        }
        const countryLimit = PLANS[next].countries;
        const kept = this.state.draft.listings.filter((row) => row.country === "HU")
          .concat(this.state.draft.listings.filter((row) => row.country !== "HU").slice(0, countryLimit));
        for (const row of kept) {
          row.categorySlugs = row.categorySlugs.slice(0, PLANS[next].categories);
          row.subcategories = row.subcategories.filter((sub) => row.categorySlugs.includes(sub.parentSlug));
            let keptSocial = 0;
            for (const platform of ["facebook", "tiktok", "instagram", "twitter", "youtube"]) {
              if (!asText(row.socials[platform]).trim()) continue;
              if (keptSocial >= PLANS[next].socials) row.socials[platform] = "";
              else keptSocial += 1;
            }
          if (next === "minimalista" && asText(row.whatsapp).trim() && asText(row.viber).trim()) {
            row.viber = "";
            row.visibility.viber = false;
          }
        }
        this.state.draft.listings = kept.length ? kept : [blankListing("HU")];
        this.state.draft.plan = next;
        this.state.activeCountry = this.state.draft.listings.some((row) => row.country === this.state.activeCountry)
          ? this.state.activeCountry : "HU";
      }
      this.state.pendingPlan = "";
      this.state.showPlanConflict = false;
      this.state.busy = false;
      this.state.error = "";
      this.render();
      if (accept && this.state.draft.plan === next) {
        this.state.planChoiceDirty = true;
        await this.savePlanChoice();
      }
    }

    onError(message) {
      this.state.error = message;
      this.render();
      this.querySelector('[role="alert"]')?.focus();
    }

    async handleSubmit(event) {
      const form = event.target.closest("form[data-sm-form]");
      if (!form || !this.contains(form)) return;
      event.preventDefault();
      event.stopPropagation();
      if (this.state.busy) return;
      if (this.submissionFrameLocked) return;
      this.submissionFrameLocked=true;
      requestAnimationFrame(()=>{this.submissionFrameLocked=false;});
      this.state.error = "";
      if (!form.reportValidity()) return;

      if (this.state.step === 0 && !this.state.preview) {
        if (["login", "reset-request", "reset-confirm", "reset-wait", "reset", "reset-sent"].includes(this.state.authMode)) {
          await this.handleAuthSubmit(form);
          return;
        }
        if (!this.state.token) {
          const email = form.querySelector('[name="email"]')?.value.trim().toLowerCase() || "";
          this.state.email = email;
          const epoch = this.authEpoch;
          this.state.busy = true;
          this.render();
          try {
            await this.postJson("start", { email });
            if (epoch !== this.authEpoch) return;
            this.state.emailSent = true;
            this.state.statusMessage = `Ha a cím fogadhat regisztrációs linket, elküldtük ide: ${email}. A folyamat folytatásához nyissa meg a levélben kapott hivatkozást.`;
          } catch (error) {
            if (epoch !== this.authEpoch) return;
            this.state.error = `Nem sikerült elindítani az e-mailes azonosítást. ${error instanceof Error ? error.message : "Ellenőrizze a kapcsolatot, majd próbálja újra."}`;
          } finally {
            if (epoch === this.authEpoch) {
              this.state.busy = false;
              this.render();
            }
          }
          return;
        }
        const data = new FormData(form);
        const username = String(data.get("username") || "").trim();
        const password = String(data.get("password") || "");
        const passwordConfirm = String(data.get("passwordConfirm") || "");
        if (password !== passwordConfirm) {
          this.state.error = "A két jelszó nem egyezik.";
          this.render();
          form.querySelector('[name="passwordConfirm"]')?.focus();
          return;
        }
        const epoch = this.authEpoch;
        this.state.busy = true;
        this.render();
        try {
          const result = await this.postJson("complete", { token: this.state.token, username, password, passwordConfirm });
          if (epoch !== this.authEpoch) return;
          if (!result.account || result.account.verified !== true) throw new Error("A fiók visszaigazolása hiányzik. Próbálja újra a levélben kapott linkkel.");
          this.state.account = result.account;
          this.state.token = "";
          this.state.step = 1;
          this.state.statusMessage = "Az e-mail-címet megerősítettük. A vállalkozási adatok most privát piszkozatként készíthetők elő.";
          this.ignoreOwnAccountChange = true;
          window.dispatchEvent(new Event("szakmester-account-change"));
          this.ignoreOwnAccountChange = false;
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `A fiók létrehozása nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
        } finally {
          if (epoch === this.authEpoch) {
            this.state.busy = false;
            this.render();
          }
        }
        return;
      }

      if (this.state.step === 1) {
        const business = this.state.draft.business;
        const firstBusinessSave = !this.state.businessVersion;
        if (firstBusinessSave && ![business.companyName, business.taxNumber, business.registryNumber, business.zip, business.city, business.county,
          business.registeredStreet, business.registeredHouseNumber, business.officialPhone, business.email, business.contactName].every((item) => asText(item).trim())) {
          this.state.error = "Töltse ki a cég nevét, adószámát, nyilvántartási számát, székhelyének címét és a hivatalos kapcsolattartó kötelező adatait.";
          this.render();
          return;
        }
        if (firstBusinessSave && ![business.truthConfirmed, business.privacyAccepted, business.representationConfirmed, this.state.draft.terms.accepted].every((accepted) => accepted === true)) {
          this.state.error = "A folytatáshoz fogadja el a feltételeket, az adatkezelési nyilatkozatot, a képviseleti nyilatkozatot és erősítse meg az adatok valódiságát.";
          this.render();
          this.querySelector("[data-business-truth], [data-terms-accepted]")?.focus();
          return;
        }
        if (!this.state.preview) {
          if (!this.state.account?.verified) {
            this.state.error = "A vállalkozási adatok mentéséhez megerősített, belépett fiók szükséges.";
            this.render();
            return;
          }
          const epoch = this.authEpoch;
          const draftPayload = this.buildDraftPayload();
          this.state.busy = true;
          this.render();
          try {
            const result = await this.postJson("business", {
              business: draftPayload.business,
              terms: this.state.draft.terms,
              businessVersion: this.state.businessVersion || "",
            });
            if (epoch !== this.authEpoch) return;
            if (!result.business || typeof result.business !== "object") throw new Error("A szerver nem erősítette meg a mentett cégadatokat.");
            this.state.draft.business = { ...this.state.draft.business, ...result.business };
            this.state.draft.business.registeredCountry = asText(result.business.registeredCountry || result.business.country || this.state.draft.business.registeredCountry);
            this.state.draft.business.registeredStreet = asText(result.business.registeredStreet || result.business.street || this.state.draft.business.registeredStreet);
            this.state.draft.business.registeredHouseNumber = asText(result.business.registeredHouseNumber || result.business.houseNumber || this.state.draft.business.registeredHouseNumber);
            this.state.draft.business.country = this.state.draft.business.registeredCountry;
            this.state.draft.business.street = this.state.draft.business.registeredStreet;
            this.state.draft.business.houseNumber = this.state.draft.business.registeredHouseNumber;
            this.state.businessVersion = asText(result.businessVersion);
            this.state.businessSavedAt = asText(result.businessSavedAt);
            this.state.companyId = result.companyId ?? "";
            this.state.statusMessage = asText(result.message) || "A privát vállalkozási adatokat elmentettük.";
            this.state.step = 3;
          } catch (error) {
            if (epoch === this.authEpoch) this.state.error = `A vállalkozási adatok mentése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."} A kitöltött mezőket megtartottuk.`;
          } finally {
            if (epoch === this.authEpoch) {
              this.state.busy = false;
              this.render();
              if (this.state.step === 3) this.state.draft.listings.forEach((row) => row.categorySlugs.forEach((slug) => void this.loadSubcategories(slug)));
            }
          }
          return;
        }
        this.state.step = 3;
        this.state.statusMessage = "Előnézeti mód: a cégadatokat nem mentettük.";
        this.render();
        return;
      }

      if (this.state.step === 2) {
        this.state.draft.plan = this.state.draft.plan || "minimalista";
      }

      if (this.state.step === 3) {
        const result = this.validateListings();
        if (result) { this.state.error = result; this.render(); return; }
      }

      if (this.state.step === 5) {
        if (this.state.preview) {
          this.state.statusMessage = "Előnézet: semmi nem lett elküldve vagy elmentve.";
          this.render();
          return;
        }
        if (!this.state.account || !this.state.account.verified) {
          this.state.error = "Mentéshez megerősített, belépett mesterfiók szükséges. Az űrlap előnézetét mentés nélkül továbbra is megtekintheti.";
          this.render();
          return;
        }
        this.state.videoWarning = "";
        const epoch = this.authEpoch;
        this.state.busy = true;
        this.render();
        try {
          const result = await this.postJson("draft", { draft: this.buildDraftPayload() });
          if (epoch !== this.authEpoch) return;
          if (Array.isArray(result.media)) this.state.media = result.media;
          this.state.videoWarning = typeof result.videoWarning === "string" ? result.videoWarning : "";
          this.state.statusMessage = "A privát adatlap-piszkozatot elmentettük. Nyilvános profil vagy csomag nem aktiválódott.";
        } catch (error) {
          if (epoch === this.authEpoch) this.state.error = `A piszkozat mentése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra később."} A kitöltött adatokat ezen a lapon megtartottuk.`;
        } finally {
          if (epoch === this.authEpoch) {
            this.state.busy = false;
            this.render();
          }
        }
        return;
      }
      this.state.step = Math.min(5, this.state.step + 1);
      this.state.statusMessage = "";
      this.render();
      this.querySelector(".sm-card-top h2")?.focus();
      if (this.state.step === 3) this.state.draft.listings.forEach((row) => row.categorySlugs.forEach((slug) => void this.loadSubcategories(slug)));
    }

    dispatchAuthChange() {
      this.ignoreOwnAccountChange = true;
      window.dispatchEvent(new Event("szakmester-account-change"));
      window.dispatchEvent(new Event("advertiser-account-changed"));
      this.ignoreOwnAccountChange = false;
    }

    async logout() {
      if (this.state.preview) {
        this.state.statusMessage = "Az előnézet nem hajt végre fiókműveleteket.";
        this.render();
        return;
      }
      if (this.state.busy) return;
      const epoch = this.authEpoch;
      this.state.busy = true;
      this.state.error = "";
      this.state.statusMessage = "";
      this.render();
      try {
        await this.postJson("logout", {});
        if (epoch !== this.authEpoch) return;
        this.state.account = null;
        this.state.draft = blankDraft();
        this.setAdvertiserDetailsValue();
        this.state.media = [];
        this.revokeLocalMedia();
        this.state.email = "";
        this.state.token = "";
        this.state.resetToken = "";
        this.state.resetConfirmToken = "";
        this.state.resetNotBefore = "";
        this.state.emailSent = false;
        this.state.preview = false;
        this.state.step = 0;
        this.state.authMode = "login";
        this.state.statusMessage = "Sikeresen kijelentkezett.";
        this.state.csrfToken = "";
        this.dispatchAuthChange();
        await this.loadStatus();
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `A kijelentkezés nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    async handleAuthSubmit(form) {
      const data = new FormData(form);
      const mode = this.state.authMode;
      const enteredIdentifier = String(data.get("email") || this.state.email || "").trim();
      this.state.email = mode === "login" ? enteredIdentifier : enteredIdentifier.toLowerCase();
      let action;
      let payload;
      if (mode === "login") {
        action = "login";
        payload = { email: this.state.email, password: String(data.get("password") || "") };
      } else if (mode === "reset-request") {
        action = "reset-request";
        payload = { email: this.state.email };
      } else if (mode === "reset-confirm") {
        action = "reset-confirm";
        payload = { token: this.state.resetConfirmToken };
      } else if (mode === "reset-wait") {
        return;
      } else if (mode === "reset") {
        const password = String(data.get("password") || "");
        const passwordConfirm = String(data.get("passwordConfirm") || "");
        if (password !== passwordConfirm) {
          this.state.error = "A két jelszó nem egyezik.";
          this.render();
          return;
        }
        action = "reset";
        payload = { token: this.state.resetToken, password, passwordConfirm };
      } else {
        return;
      }

      this.state.busy = true;
      this.state.error = "";
      this.state.statusMessage = "";
      const epoch = this.authEpoch;
      this.render();
      try {
        const result = await this.postJson(action, payload);
        if (epoch !== this.authEpoch) return;
        if (mode === "login") {
          if (!result.account || result.account.verified !== true) {
            throw new Error("A szerver nem igazolta vissza a belépett mesterfiókot. Ellenőrizze az e-mail-címet és a jelszót.");
          }
          this.state.account = result.account;
          this.state.draft = blankDraft();
          this.setAdvertiserDetailsValue();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.preview = false;
          this.state.authMode = "register";
          this.state.step = 1;
          this.state.statusMessage = "Sikeres belépés. A privát adatlap-piszkozat betöltése folyamatban van.";
          this.dispatchAuthChange();
          await this.loadStatus();
        } else if (mode === "reset-request") {
          this.state.authMode = "reset-sent";
          this.state.statusMessage = "Ha a megadott e-mail-címhez tartozik fiók, elküldtük a visszaállítási kérelem megerősítő e-mailjét.";
        } else if (mode === "reset-confirm") {
          this.state.resetConfirmToken = "";
          this.state.resetNotBefore = typeof result.notBefore === "string" || typeof result.notBefore === "number" ? String(result.notBefore) : "";
          const parsed = parseNotBefore(this.state.resetNotBefore);
          if (typeof result.resetToken === "string" && (!Number.isFinite(parsed) || parsed <= Date.now())) {
            this.state.resetToken = result.resetToken;
            this.state.authMode = "reset";
            this.state.statusMessage = "A visszaállítás megerősítése sikerült. Most beállíthat új jelszót.";
          } else {
            this.state.authMode = "reset-wait";
            this.state.statusMessage = "A kérést megerősítettük. A jelszó-visszaállító token csak a biztonsági várakozási idő letelte után használható; ellenőrizze e-mailjét később.";
          }
        } else if (mode === "reset") {
          this.state.account = null;
          this.state.draft = blankDraft();
          this.setAdvertiserDetailsValue();
          this.state.media = [];
          this.revokeLocalMedia();
          this.state.csrfToken = "";
          this.state.step = 0;
          this.state.authMode = "login";
          this.state.resetToken = "";
          this.state.statusMessage = "A jelszó módosítása sikerült. Jelentkezzen be az új jelszóval.";
          this.dispatchAuthChange();
          await this.loadStatus();
        }
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `A művelet nem sikerült. ${error instanceof Error ? error.message : "Ellenőrizze az adatokat, majd próbálja újra."}`;
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    validateListings(requireSubmissionConsents = false) {
      const plan = PLANS[this.state.draft.plan];
      if (selectedListingCount(this.state.draft) > plan.countries) {
        return `A ${plan.name} csomag legfeljebb ${plan.countries} további országot enged. Válasszon kevesebb országot.`;
      }
      for (const listing of this.state.draft.listings) {
        if (!listing.displayName.trim() || !listing.city.trim() || !listing.zip.trim() ||
          !listing.street.trim() || !listing.houseNumber.trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adja meg a megjelenő nevet és a címet (utca, házszám, irányítószám, település).`;
        }
        if (requireSubmissionConsents && listing.copiedFromCountry && listing.translationConfirmed !== true) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a helyi nyelvű szövegek kézi ellenőrzése után erősítse meg a fordítást. Automatikus fordítást nem végzünk.`;
        }
        if (requireSubmissionConsents && listing.copiedFromCountry &&
          (listing.regionMode !== "selected" || !listing.regions.some((region) => asText(region).trim()))) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a másolt adatlap elküldéséhez válasszon legalább egy nem üres helyi régiót.`;
        }
        if (requireSubmissionConsents && (!listing.consents.sharing || !listing.consents.publication)) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a beküldéshez külön fogadja el a megosztási és közzétételi hozzájárulást.`;
        }
        if (requireSubmissionConsents && listing.regionMode === "selected" && !listing.regions.some((region) => asText(region).trim())) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adjon meg legalább egy kiválasztott megyét vagy saját régiónevet, vagy állítsa a területet minden kiszolgált régióra.`;
        }
        if (!listing.categorySlugs.length) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: válasszon legalább egy elérhető szakmakategóriát.`;
        }
        if (listing.visibility.phone && !listing.phones.some((phone) => asText(phone).trim())) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a telefonszám nyilvános megjelenítéséhez adjon meg legalább egy hirdetési telefonszámot, vagy válassza a Nem lehetőséget.`;
        }
        if (listing.visibility.email && !asText(listing.publicEmail).trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adja meg a külön nyilvános e-mail-címet, vagy válassza a Nem lehetőséget.`;
        }
        if (listing.visibility.whatsapp && !asText(listing.whatsapp).trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adja meg a hirdetési WhatsApp-számot, vagy válassza a Nem lehetőséget.`;
        }
        if (listing.visibility.viber && !asText(listing.viber).trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: adja meg a hirdetési Viber-számot, vagy válassza a Nem lehetőséget.`;
        }
        if (listing.visibility.googleReviews && (!listing.googleConsent || !listing.googlePlaceUrl)) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: Google-értékeléshez adja meg a céges Google-linket és a külön hozzájárulást, vagy válassza a Nem lehetőséget.`;
        }
        if (listing.sos.enabled && ["phone", "email", "whatsapp", "viber"].some((key) =>
          listing.sos.visibility[key] && !asText(listing.sos[key]).trim())) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a nyilvános sürgős elérhetőséghez adja meg a választott kapcsolat módját, vagy állítsa Nem értékre.`;
        }
        if (listing.categorySlugs.length > plan.categories) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a csomag legfeljebb ${plan.categories} kategóriát enged ezen az adatlap-űrlapon. A kategóriakeret teljes hatóköre egyeztetés alatt áll.`;
        }
        if (this.state.draft.plan === "minimalista" && asText(listing.whatsapp).trim() && asText(listing.viber).trim()) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a Minimalista csomagban egy választott WhatsApp- vagy Viber-szám adható meg.`;
        }
        const enabledPhoneChannels = new Set(listing.phoneContacts.flatMap((contact) => [
          contact.whatsapp && listing.visibility.whatsapp ? "whatsapp" : "",
          contact.viber && listing.visibility.viber ? "viber" : "",
        ].filter(Boolean)));
        if (this.state.draft.plan === "minimalista" && enabledPhoneChannels.size > 1) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a Minimalista csomag egy WhatsApp- vagy Viber-csatornát enged.`;
        }
        if (listing.socialPreviewPlatform && !asText(listing.socials[listing.socialPreviewPlatform]).trim()) {
          return `${countryByCode(listing.country).name}: adja meg az elsőként választott közösségi oldal nyilvános hivatkozását.`;
        }
        if (listing.socialPreviewMediaId && !listing.socialPreviewPlatform) {
          return `${countryByCode(listing.country).name}: válassza ki, melyik közösségi oldalhoz tartozik az állókép.`;
        }
        if (Object.values(listing.socials).filter((value) => asText(value).trim()).length > plan.socials) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a ${plan.name} csomagban legfeljebb ${plan.socials} közösségi hivatkozás adható meg.`;
        }
        if (listing.shortBio.length > 500 || listing.longBio.length > 3000) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: ellenőrizze a bemutatkozások karakterszámát.`;
        }
        const coords = listing.map;
        const hasAnyCoords = [coords.lat, coords.lng, coords.baseLat, coords.baseLng].some((value) => asText(value).trim());
        if (hasAnyCoords && ![coords.lat, coords.lng, coords.baseLat, coords.baseLng].every((value) => asText(value).trim() && Number.isFinite(Number(value)))) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a térképhez mind a négy érvényes koordinátát adja meg, vagy törölje a koordinátákat.`;
        }
        if (hasAnyCoords) {
          const rad = (value) => Number(value) * Math.PI / 180;
          const dLat = rad(coords.lat) - rad(coords.baseLat);
          const dLng = rad(coords.lng) - rad(coords.baseLng);
          const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(coords.baseLat)) * Math.cos(rad(coords.lat)) * Math.sin(dLng / 2) ** 2;
          if (6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) > 2000) {
            this.state.activeCountry = listing.country;
            return `${countryByCode(listing.country).name}: a javított térképpont legfeljebb 2 km-re kerülhet az alapponttól.`;
          }
        }
        const videoUrls = listing.videos.urls.map((value) => asText(value).trim()).filter(Boolean);
        if (listing.videos.enabled && (!videoUrls.length || videoUrls.some((url) => !isPublicWebUrl(url)))) {
          this.state.activeCountry = listing.country;
          return `${countryByCode(listing.country).name}: a videó-igen választáshoz adjon meg legalább egy teljes, https:// vagy http:// kezdetű videóhivatkozást.`;
        }
        if (asText(listing.embeddedVideoUrl).trim()) {
          if (!isPublicWebUrl(listing.embeddedVideoUrl)) {
            this.state.activeCountry = listing.country;
            return `${countryByCode(listing.country).name}: adjon meg érvényes http:// vagy https:// beágyazott videóhivatkozást.`;
          }
        }
      }
      return "";
    }

    buildDraftPayload() {
      const advertiserDetails = this.advertiserDetailsEditor
        ? this.advertiserDetailsEditor.getValue()
        : this.state.draft.advertiserDetails;
      this.state.draft.advertiserDetails = normalizeAdvertiserDetails(advertiserDetails);
      const payload = {
        version: 1, formVersion: 2,
        terms: { accepted: this.state.draft.terms.accepted === true, version: "2026-10-12" },
        advertiserDetails: this.state.draft.advertiserDetails,
        business: {
          recordVersion: Number(this.state.draft.business.recordVersion) || 1,
          companyName: this.state.draft.business.companyName,
          address: [this.state.draft.business.registeredStreet, this.state.draft.business.registeredHouseNumber].filter(Boolean).join(" "),
          zip: this.state.draft.business.zip,
          city: this.state.draft.business.city,
          taxNumber: this.state.draft.business.taxNumber,
          registryNumber: this.state.draft.business.registryNumber,
          euTaxNumber: this.state.draft.business.euTaxNumber,
          registeredCountry: this.state.draft.business.registeredCountry || "HU",
          country: this.state.draft.business.registeredCountry || "HU",
          street: this.state.draft.business.registeredStreet,
          houseNumber: this.state.draft.business.registeredHouseNumber,
          registeredStreet: this.state.draft.business.registeredStreet,
          registeredHouseNumber: this.state.draft.business.registeredHouseNumber,
          registeredAddress: [this.state.draft.business.registeredStreet, this.state.draft.business.registeredHouseNumber, this.state.draft.business.zip, this.state.draft.business.city, this.state.draft.business.county].filter(Boolean).join(", "),
          officialPhone: this.state.draft.business.officialPhone,
          billingSameAsRegistered: this.state.draft.business.billingSameAsRegistered !== false,
          billingCountry: this.state.draft.business.billingSameAsRegistered === false ? this.state.draft.business.billingCountry : this.state.draft.business.registeredCountry,
          billingZip: this.state.draft.business.billingSameAsRegistered === false ? this.state.draft.business.billingZip : this.state.draft.business.zip,
          billingCity: this.state.draft.business.billingSameAsRegistered === false ? this.state.draft.business.billingCity : this.state.draft.business.city,
          billingStreet: this.state.draft.business.billingSameAsRegistered === false ? this.state.draft.business.billingStreet : this.state.draft.business.registeredStreet,
          billingHouseNumber: this.state.draft.business.billingSameAsRegistered === false ? this.state.draft.business.billingHouseNumber : this.state.draft.business.registeredHouseNumber,
          billingAddress: this.state.draft.business.billingSameAsRegistered === false
            ? [this.state.draft.business.billingStreet, this.state.draft.business.billingHouseNumber, this.state.draft.business.billingZip, this.state.draft.business.billingCity].filter(Boolean).join(", ")
            : [this.state.draft.business.registeredStreet, this.state.draft.business.registeredHouseNumber, this.state.draft.business.zip, this.state.draft.business.city].filter(Boolean).join(", "),
          billingEmail: this.state.draft.business.billingEmail,
          email: this.state.draft.business.email,
          county: this.state.draft.business.county,
          contactName: this.state.draft.business.contactName,
          contactEmail: this.state.draft.business.contactEmail,
          contactPhone: this.state.draft.business.contactPhone,
          truthConfirmed: this.state.draft.business.truthConfirmed === true,
          privacyAccepted: this.state.draft.business.privacyAccepted === true,
          representationConfirmed: this.state.draft.business.representationConfirmed === true,
          logoPublicConsent: this.state.draft.business.logoPublicConsent === true,
          phones: [...this.state.draft.business.phones],
          whatsapp: this.state.draft.business.whatsapp,
          viber: this.state.draft.business.viber,
        },
        plan: this.state.draft.plan,
        listings: this.state.draft.listings.map((listing) => ({
          country: listing.country,
          businessRelationship: listing.businessRelationship,
          foreignCompany: { ...listing.foreignCompany },
          displayName: listing.displayName,
          street: listing.street,
          houseNumber: listing.houseNumber,
          district: listing.district,
          zip: listing.zip,
          city: listing.city,
          province: listing.province || listing.regions[0] || "",
          address: listing.address,
          phones: [...listing.phoneContacts.slice(0, 3).map((contact) => asText(contact.number))],
          phoneContacts: listing.phoneContacts.slice(0, 3).map((contact) => ({
            number: asText(contact.number), name: asText(contact.name),
            viber: contact.viber === true && listing.visibility.viber === true,
            whatsapp: contact.whatsapp === true && listing.visibility.whatsapp === true,
          })),
          whatsapp: listing.whatsapp,
          viber: listing.viber,
          website: listing.website,
          socialContent: { ...listing.socials },
          socials: { ...listing.socials },
          socialPreviewPlatform: listing.socialPreviewPlatform || "",
          workingHours: listing.workingHours,
          messageEmail: listing.messageEmail,
          publicEmail: listing.publicEmail,
          publicEmailName: listing.publicEmailName,
          visibility: { ...listing.visibility },
          foundedYear: listing.foundedYear,
          openingHours: listing.openingHours.map((row, day) => ({ day, closed: row.closed === true, from: row.from || "", to: row.to || "" })),
          sos: { ...listing.sos, allDay: listing.sos.allDay === true, visibility: { ...listing.sos.visibility } },
          extras: { ...listing.extras },
          embeddedVideoUrl: listing.embeddedVideoUrl,
          storefrontMediaId: this.state.media.some((item) => item.kind === "storefront" && item.id === listing.storefrontMediaId) ? listing.storefrontMediaId : "",
          consents: { ...listing.consents },
          translationConfirmed: listing.translationConfirmed === true,
          copiedFromCountry: listing.copiedFromCountry || "",
          videos: { enabled: listing.videos.enabled === true, urls: listing.videos.urls.map((value) => asText(value).trim()).filter(Boolean) },
          map: { ...listing.map },
          categorySuggestion: listing.categorySuggestion,
          shortDescription: listing.shortBio,
          longDescription: listing.longBio,
          shortBio: listing.shortBio,
          longBio: listing.longBio,
          categorySlugs: [...listing.categorySlugs],
          subcategories: listing.subcategories.map((sub) => ({ parentSlug: sub.parentSlug, slug: sub.slug })),
          regionMode: listing.regionMode,
          regions: [...listing.regions],
          websiteScreenshotMediaId: this.state.media.some((item) => item.kind === "photo" && item.id === listing.websiteScreenshotMediaId) ? listing.websiteScreenshotMediaId : "",
          socialPreviewMediaId: this.state.media.some((item) => item.kind === "photo" && item.id === listing.socialPreviewMediaId) ? listing.socialPreviewMediaId : "",
          mediaIds: [...new Set([
            ...listing.mediaIds.filter((id) => this.state.media.some((item) => item.id === id && item.kind === "photo")),
            ...this.state.media.filter((item) => item.kind === "photo").map((item) => item.id),
          ])],
        })),
        video: {
          facebook: Boolean(this.state.draft.video.facebook),
          tiktok: Boolean(this.state.draft.video.tiktok),
          instagram: Boolean(this.state.draft.video.instagram),
          youtube: Boolean(this.state.draft.video.youtube),
          mediaConsent: Boolean(this.state.draft.video.mediaConsent),
          commentConsent: Boolean(this.state.draft.video.commentConsent),
          musicStyle: ["modern_pop", "acoustic", "jazz", "soul", "dynamic", "afro", "traditional"].includes(this.state.draft.video.musicStyle)
            ? this.state.draft.video.musicStyle : "modern_pop",
          comments: this.state.draft.video.comments,
        },
      };
      if (Object.prototype.hasOwnProperty.call(this.state.draft.video, "countryPreferences")) {
        payload.video.countryPreferences = JSON.parse(JSON.stringify(this.state.draft.video.countryPreferences));
      }
      return payload;
    }

    getFieldValue(target) {
      const parts = target.dataset.model.split(".");
      let value = this.state.draft;
      for (const part of parts) value = value?.[part];
      return value;
    }

    setFieldValue(target, value) {
      const parts = target.dataset.model.split(".");
      if (target.dataset.model === "video.musicStyle") {
        const previous = this.state.draft.video.musicStyle;
        for (const prefs of Object.values(this.state.draft.video.countryPreferences || {})) {
          if (prefs.musicStyle === previous) prefs.musicStyle = value;
        }
      }
      let object = parts[0] === "listings"
        ? listingFor(this.state.draft, parts[1])
        : this.state.draft;
      const path = parts[0] === "listings" ? parts.slice(2) : parts;
      for (const part of path.slice(0, -1)) object = object?.[part];
      if (object) object[path[path.length - 1]] = value;
    }

    handleInput(event) {
      this.draftDirty = true;
      const target = event.target;
      if (target.dataset.model && target.type !== "radio") {
        this.setFieldValue(target, target.value);
        const listingPhone = /^listings\.([A-Z]{2})\.phoneContacts\./.exec(target.dataset.model);
        if (listingPhone) {
          const listing = listingFor(this.state.draft, listingPhone[1]);
          listing.phones = listing.phoneContacts.map((contact) => asText(contact.number));
        }
        this.syncPackageFields();
        const countNode = target.closest(".sm-field")?.querySelector("[data-char-count]");
        if (countNode) countNode.textContent = `${target.value.length} / ${target.maxLength}`;
      }
      if (target.dataset.regionInput) {
        const listing = listingFor(this.state.draft, target.dataset.regionInput);
        const index = Number(target.dataset.index);
        listing.regions[index] = target.value;
      }
      if (target.dataset.emailField === "1") this.state.email = target.value;
    }

    async handleChange(event) {
      this.draftDirty = true;
      const target = event.target;
      if (target.dataset.hoursClosed) {
        const row = listingFor(this.state.draft, target.dataset.hoursClosed).openingHours[Number(target.dataset.index)];
        row.closed = target.checked;
        this.render();
        return;
      }
      if (target.dataset.model) {
        if (target.type === "checkbox" && target.dataset.model.endsWith(".regions")) {
          const listing = listingFor(this.state.draft, target.dataset.model.split(".")[1]);
          listing.regions = target.checked
            ? unique([...listing.regions, target.value])
            : listing.regions.filter((region) => region !== target.value);
        } else {
          this.setFieldValue(target, target.type === "checkbox" ? target.checked : target.type === "radio" && (target.value === "true" || target.value === "false") ? target.value === "true" : target.value);
        }
        if (target.dataset.model.endsWith(".regionMode") && this.listing.country === "HU" && target.value === "all") {
          this.listing.regions = [];
        }
      }
      if (target.dataset.categoryCountry) {
        const { categoryCountry, categorySlug } = target.dataset;
        const row = listingFor(this.state.draft, categoryCountry);
        if (target.checked) {
          if (row.categorySlugs.length >= PLANS[this.state.draft.plan].categories) {
            target.checked = false;
            this.state.categoryUpgradePrompt = { plan: this.state.draft.plan, cap: PLANS[this.state.draft.plan].categories };
            this.onError(`Ez másik csomagot igényel. A jelenlegi ${PLANS[this.state.draft.plan].name} csomag legfeljebb ${PLANS[this.state.draft.plan].categories} kategóriát engedélyez.`);
            this.render();
            return;
          }
          row.categorySlugs = unique([...row.categorySlugs, categorySlug]);
          void this.loadSubcategories(categorySlug);
        } else {
          row.categorySlugs = row.categorySlugs.filter((slug) => slug !== categorySlug);
          row.subcategories = row.subcategories.filter((sub) => sub.parentSlug !== categorySlug);
        }
        this.render();
      } else if (target.dataset.subcategoryCountry) {
        const row = listingFor(this.state.draft, target.dataset.subcategoryCountry);
        const item = { parentSlug: target.dataset.subcategoryParent, slug: target.dataset.subcategorySlug };
        row.subcategories = target.checked
          ? [...row.subcategories.filter((sub) => !(sub.parentSlug === item.parentSlug && sub.slug === item.slug)), item]
          : row.subcategories.filter((sub) => !(sub.parentSlug === item.parentSlug && sub.slug === item.slug));
        const counter = this.querySelector(`[data-subcategory-count="${codeSafe(item.parentSlug)}"]`);
        if (counter) counter.textContent = `${row.subcategories.filter((sub) => sub.parentSlug === item.parentSlug).length} vállalt alkategória kijelölve`;
        const total = this.querySelector("[data-selected-subcategories-total]");
        if (total) total.textContent = String(row.subcategories.length);
      } else if (target.dataset.countrySelect) {
        await this.selectCountry(target.dataset.countrySelect, target.checked);
      } else if (target.dataset.mediaFile) {
        const files = [...(target.files || [])];
        target.value = "";
        await this.handleFiles(target.dataset.mediaFile, files);
      } else if (target.dataset.model && (["radio","checkbox"].includes(target.type) || target.tagName === "SELECT")) this.render();
    }

    async selectCountry(code, checked) {
      if (checked) {
        const plan = PLANS[this.state.draft.plan];
        if (!listingFor(this.state.draft, code) && code !== "HU" && selectedListingCount(this.state.draft) >= plan.countries) {
          this.state.error = `${plan.name} csomagban legfeljebb ${plan.countries} további ország választható.`;
          this.render();
          return;
        }
        if (!listingFor(this.state.draft, code)) this.state.draft.listings.push(blankListing(code));
        this.state.activeCountry = code;
      } else if (code !== "HU") {
        if (listingFor(this.state.draft, code)) this.state.draft.listings = this.state.draft.listings.filter((item) => item.country !== code);
        if (this.state.activeCountry === code) this.state.activeCountry = "HU";
      }
      this.state.error = "";
      this.render();
    }

    async handleFiles(kind, files) {
      for (const file of files) {
        if (!imageTypes.has(file.type)) { this.state.error = `${file.name}: csak JPEG, PNG vagy WebP képfájl tölthető fel. SVG és más fájltípus nem engedélyezett.`; this.render(); continue; }
        if (file.size > 8 * 1024 * 1024) { this.state.error = `${file.name}: a fájl mérete legfeljebb 8 MB lehet.`; this.render(); continue; }
        if (kind === "logo" && (this.state.media.some((item) => item.kind === "logo") || this.state.localMedia.some((item) => item.kind === "logo"))) {
          this.state.error = "Már van logó. Előbb távolítsa el a meglévőt.";
          this.render();
          continue;
        }
        if (kind === "storefront" && (this.state.media.some((item) => item.kind === "storefront") || this.state.localMedia.some((item) => item.kind === "storefront"))) {
          this.state.error = "Már van feltöltött üzletfotó. Előbb távolítsa el a meglévőt.";
          this.render();
          continue;
        }
        if (kind === "photo" && this.state.media.filter((item) => item.kind === "photo").length + this.state.localMedia.filter((item) => item.kind === "photo").length >= PLANS[this.state.draft.plan].photos) {
          this.state.error = `A ${PLANS[this.state.draft.plan].name} csomagban legfeljebb ${PLANS[this.state.draft.plan].photos} referenciafotó adható meg, az opcionális logón felül.`;
          this.render();
          continue;
        }
        if (this.state.preview) {
          const url = await this.previewImageUrl(file);
          this.state.localMedia.push({ id: `local-${Date.now()}-${Math.random()}`, kind, url, name: file.name, file });
          this.state.error = "";
          this.render();
          continue;
        }
        if (!this.state.account || !this.state.account.verified || !this.state.csrfToken) {
          this.state.error = "Feltöltéshez megerősített fiók és elérhető szolgáltatás szükséges. Az előnézetben helyi, nem mentett képeket próbálhat ki.";
          this.render();
          continue;
        }
        this.state.busy = true;
        this.state.error = "";
        this.render();
        try {
          const data = new FormData();
          data.append("csrfToken", this.state.csrfToken);
          data.append("file", file);
          data.append("kind", kind);
          data.append("imageMetadata", JSON.stringify({
            countryCode: this.listing.country,
            province: this.listing.province || this.listing.regions[0] || "",
            city: this.listing.city,
            category: this.listing.categorySlugs[0] || "",
            businessName: this.state.draft.business.companyName || this.listing.displayName,
          }));
          const result = await this.request("upload", {
            method: "POST",
            headers: { Accept: "application/json", "X-CSRF-Token": this.state.csrfToken },
            body: data,
          });
          if (!Array.isArray(result.media)) throw new Error("A szerver nem adott vissza média-listát.");
          this.state.media = this.mediaWithBase(result.media);
          this.state.error = "";
        } catch (error) {
          const url = await this.previewImageUrl(file);
          this.state.localMedia.push({ id: `local-${Date.now()}-${Math.random()}`, kind, url, name: file.name, file });
          this.state.error = `A kép feltöltése nem sikerült: ${error instanceof Error ? error.message : "szolgáltatási hiba"}. A kép csak ebben a böngészőben, előnézetként látható; nem mentettük fel. Folytathatja, vagy próbálja újra.`;
        } finally {
          this.state.busy = false;
          this.render();
        }
      }
    }

    async previewImageUrl(file) {
      if (typeof createImageBitmap !== "function") return URL.createObjectURL(file);
      let bitmap;
      try {
        bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / bitmap.width, 1600 / bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("A kép-előnézet nem érhető el.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const optimized = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
        return URL.createObjectURL(optimized || file);
      } catch {
        return URL.createObjectURL(file);
      } finally {
        bitmap?.close();
      }
    }

    async removeMedia(id, kind) {
      const local = this.state.localMedia.find((item) => item.id === id);
      if (local) {
        URL.revokeObjectURL(local.url);
        this.state.localMedia = this.state.localMedia.filter((item) => item.id !== id);
        this.render();
        return;
      }
      if (this.state.preview) {
        this.onError("Az előnézet nem töröl szerverre feltöltött médiát. Lépjen ki az előnézetből, ha valóban eltávolítaná.");
        return;
      }
      if (!this.state.csrfToken) { this.onError("A biztonsági token nem érhető el; a feltöltött kép nem távolítható el most."); return; }
      this.state.busy = true;
      this.render();
      try {
        const result = await this.postJson("remove", { id });
        if (!Array.isArray(result.media)) throw new Error("A szerver nem adott vissza média-listát.");
        this.state.media = this.mediaWithBase(result.media);
      } catch (error) {
        this.state.error = `A kép eltávolítása nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
      } finally {
        this.state.busy = false;
        this.render();
      }
    }

    revokeLocalMedia() {
      this.state.localMedia.forEach((item) => URL.revokeObjectURL(item.url));
      this.state.localMedia = [];
    }

    addRepeat(type, country, index = -1) {
      const obj = type === "business" ? this.state.draft.business : listingFor(this.state.draft, country);
      if (type === "listing") {
        if (!Array.isArray(obj.phoneContacts)) obj.phoneContacts = obj.phones.map((number) => ({ number: asText(number), name: "", viber: false, whatsapp: false }));
        if (index >= 0) obj.phoneContacts.splice(index, 1);
        else if (obj.phoneContacts.length < 3) obj.phoneContacts.push({ number: "", name: "", viber: false, whatsapp: false });
        if (!obj.phoneContacts.length) obj.phoneContacts.push({ number: "", name: "", viber: false, whatsapp: false });
        obj.phones = obj.phoneContacts.map((contact) => contact.number);
        this.render();
        return;
      }
      const prop = type === "business" ? "phones" : "phones";
      if (!obj[prop]) obj[prop] = [""];
      if (index >= 0) obj[prop].splice(index, 1);
      else obj[prop].push("");
      if (!obj[prop].length) obj[prop].push("");
      this.render();
    }

    async handleClick(event) {
      const button = event.target.closest("button[data-action]");
      if (!button || !this.contains(button)) return;
      const { action } = button.dataset;
      if (action === "legacy-login" || action === "auth-mode") {
        this.state.authMode = action === "legacy-login" ? "login" : button.dataset.mode;
        this.state.step = 0;
        this.state.preview = false;
        this.state.error = "";
        this.state.statusMessage = "";
        this.render();
      } else if (action === "logout") {
        await this.logout();
      } else if (action === "preview") {
        this.state.preview = true;
        this.state.step = Math.max(1, this.state.step);
        this.state.error = "";
        this.state.statusMessage = "Előnézeti mód: adatmentés és beküldés nélkül. A megadott adatok csak a lap nyitva tartásáig maradnak a memóriában.";
        this.render();
      } else if (action === "back") {
        this.state.step = this.state.step === 3 ? 1 : Math.max(this.state.preview ? 1 : 0, this.state.step - 1);
        this.state.error = "";
        this.state.statusMessage = "";
        this.render();
      } else if (action === "edit-step") {
        this.state.step = Number(button.dataset.step);
        this.state.error = "";
        this.render();
      } else if (action === "retry-status") {
        this.state.ready = false;
        this.state.statusError = "";
        this.render();
        await this.loadStatus();
      } else if (action === "retry-categories") {
        await this.loadCategories();
      } else if (action === "open-plan-upgrade") {
        this.state.categoryUpgradePrompt = null; this.state.step = 2; this.render();
      } else if (action === "dismiss-plan-upgrade") {
        this.state.categoryUpgradePrompt = null; this.state.error = ""; this.render();
      } else if (action === "select-plan") await this.choosePlan(button.dataset.plan);
      else if (action === "resolve-plan") await this.resolvePlanConflict(button.dataset.accept === "yes");
      else if (action === "submit-application") await this.submitApplication();
      else if (action === "save-progress") await this.saveProgress();
      else if (action === "select-listing") {
        this.state.activeCountry = button.dataset.country;
        this.render();
      } else if (action === "remove-country") {
        const country = countryByCode(button.dataset.country);
        if (window.confirm(`Eltávolítja a ${country.name} adatlapot és az azon megadott cím-, szöveg-, kategória- és kapcsolatadatokat?`)) {
          this.state.draft.listings = this.state.draft.listings.filter((row) => row.country !== country.code);
          if (this.state.activeCountry === country.code) this.state.activeCountry = "HU";
          this.render();
        }
      } else if (action === "add-country") {
        const select = this.querySelector("#sm-add-country");
        if (select?.value) await this.selectCountry(select.value, true);
      } else if (action === "add-phone") this.addRepeat(button.dataset.type, button.dataset.country);
      else if (action === "remove-phone") this.addRepeat(button.dataset.type, button.dataset.country, Number(button.dataset.index));
      else if (action === "remove-media") await this.removeMedia(button.dataset.id, button.dataset.kind);
      else if (action === "suggest-category") await this.suggestCategory();
      else if (action === "map-location") await this.lookupMapLocation(button.dataset.country);
      else if (action === "add-video-url") {
        const listing = listingFor(this.state.draft, button.dataset.country);
        listing.videos.urls.push("");
        this.render();
      }
      else if (action === "retry-subcategories") {
        const slug = button.dataset.slug;
        delete this.state.subcategories[slug];
        await this.loadSubcategories(slug);
      } else if (action === "edit-country") {
        this.state.activeCountry = button.dataset.country;
        this.state.step = 3;
        this.state.error = "";
        this.render();
      } else if (action === "add-region") {
        const listing = listingFor(this.state.draft, button.dataset.country);
        if (!listing.regions.length) listing.regions = [""];
        else listing.regions.push("");
        this.render();
      } else if (action === "remove-region") {
        const listing = listingFor(this.state.draft, button.dataset.country);
        listing.regions.splice(Number(button.dataset.index), 1);
        if (!listing.regions.length) listing.regions = [""];
        this.render();
      }
      else if (action === "copy-listing") {
        const targetCountry = button.dataset.country;
        const sourceCountry = this.querySelector("#sm-copy-source")?.value;
        const source = listingFor(this.state.draft, sourceCountry);
        const current = listingFor(this.state.draft, targetCountry);
        if (source && current) {
          const copied = structuredClone(source);
          Object.assign(current, copied, {
            country: targetCountry,
            street: "", houseNumber: "", district: "", zip: "", city: "", address: "", publicAddress: "", province: "",
            messageEmail: "", categorySuggestion: "", businessRelationship: "domestic",
            foreignCompany: { companyName: "", taxNumber: "", address: "", phone: "" },
            regionMode: "selected", regions: [""], map: { lat: "", lng: "", baseLat: "", baseLng: "", proof: "" },
            consents: { sharing: false, publication: false, videoSocial: "no" },
            translationConfirmed: false, copiedFromCountry: sourceCountry,
          });
          current.phoneContacts = (copied.phoneContacts || []).slice(0, 3).map((contact) => ({ ...contact }));
          current.phones = current.phoneContacts.map((contact) => contact.number);
          this.state.activeCountry = targetCountry;
          this.state.error = "";
          this.render();
        }
      }
      else if (action === "copy-address") {
        const home = listingFor(this.state.draft, "HU");
        Object.assign(this.listing, {
          street: home.street, houseNumber: home.houseNumber, district: home.district,
          zip: home.zip, city: home.city, address: home.address,
        });
        this.render();
      } else if (action === "exit-preview") {
        this.state.preview = false;
        if (!this.state.account) this.state.step = 0;
        this.state.statusMessage = "";
        this.state.error = "";
        this.revokeLocalMedia();
        this.render();
      }
    }

    async saveProgress() {
      if (this.state.preview || !this.state.account?.verified || this.state.busy) return;
      const epoch = this.authEpoch;
      this.state.busy = true;
      this.state.error = "";
      this.render();
      try {
        const result = await this.postJson("draft", { draft: this.buildDraftPayload() });
        if (epoch !== this.authEpoch) return;
        this.state.statusMessage = result.message || "A félkész adatlapot privát piszkozatként elmentettük.";
      } catch (error) {
        if (epoch === this.authEpoch) this.state.error = `A piszkozat mentése nem sikerült. ${error instanceof Error ? error.message : ""} A kitöltött adatokat megtartottuk.`;
      } finally {
        if (epoch === this.authEpoch) { this.state.busy = false; this.render(); }
      }
    }

    async submitApplication() {
      if (this.state.busy || this.state.preview) return;
      if (this.state.application?.reviewPending === true) {
        this.onError("A korábban beküldött módosítás még tulajdonosi ellenőrzés alatt áll.");
        return;
      }
      if (!this.state.account || this.state.account.verified !== true) {
        this.onError("A kérelem beküldéséhez megerősített, belépett mesterfiók szükséges.");
        return;
      }
      if (!this.state.draft.terms.accepted) {
        this.state.error = "A beküldéshez fogadja el a csomagválasztás előtt bemutatott feltételeket.";
        this.state.step = 1;
        this.render();
        return;
      }
      if (this.state.draft.business.truthConfirmed !== true) {
        this.state.error = "A beküldéshez erősítse meg a privát vállalkozási adatok valódiságát.";
        this.state.step = 1;
        this.render();
        return;
      }
      if (!this.state.businessVersion && (this.state.draft.business.privacyAccepted !== true || this.state.draft.business.representationConfirmed !== true)) {
        this.state.error = "A beküldéshez fogadja el az adatkezelési és képviseleti nyilatkozatot.";
        this.state.step = 1;
        this.render();
        return;
      }
      const listingError = this.validateListings(true);
      if (listingError) {
        this.state.error = listingError;
        this.state.step = 3;
        this.render();
        return;
      }
      this.state.busy = true;
      this.state.error = "";
      this.state.fieldErrors = [];
      this.state.statusMessage = "";
      const epoch = this.authEpoch;
      this.render();
      try {
        const result = await this.postJson("submit", { draft: this.buildDraftPayload() });
        if (epoch !== this.authEpoch) return;
        if (Array.isArray(result.media)) this.state.media = this.mediaWithBase(result.media);
        if (result.application && typeof result.application === "object") this.state.application = result.application;
        this.state.statusMessage = this.state.application?.status === "approved"
          ? "A módosításokat külön tulajdonosi ellenőrzésre küldtük. A már jóváhagyott nyilvános hirdetés változatlan marad, amíg a tulajdonos el nem fogadja a frissítést."
          : "A jelentkezést elküldtük a tulajdonosi ellenőrzésre. A beküldés önmagában nem aktivál csomagot vagy nyilvános hirdetést.";
      } catch (error) {
        if (epoch !== this.authEpoch) return;
        this.state.error = `A jelentkezés beküldése nem sikerült. ${error instanceof Error ? error.message : "Próbálja újra."}`;
        this.state.fieldErrors = normalizeFieldErrors(error?.fields);
      } finally {
        if (epoch === this.authEpoch) {
          this.state.busy = false;
          this.render();
        }
      }
    }

    field(label, model, value, options = {}) {
      const { type = "text", required = false, placeholder = "", wide = false, maxLength, help = "", autocomplete = "", pattern = "", disabled = false, packageGroup = "" } = options;
      const attrs = `${required ? "required" : ""} ${disabled ? "disabled" : ""} ${packageGroup ? `data-package-group="${attr(packageGroup)}"` : ""} ${maxLength ? `maxlength="${maxLength}"` : ""} ${autocomplete ? `autocomplete="${autocomplete}"` : ""} ${pattern ? `pattern="${attr(pattern)}"` : ""}`;
      const privateHelp = model.startsWith("business.") ? "Valós, hivatalos adatot adjon meg. Kizárólag belső használatra; nem kerül át a nyilvános hirdetésbe." : "";
      const localizedLabel = this.localizeLabel(label, model);
      return `<label class="sm-field${wide ? " sm-field--wide" : ""}">${escapeHtml(localizedLabel)}${required ? ' <span aria-hidden="true">*</span>' : ""}
        <input class="sm-control" type="${attr(type)}" data-model="${attr(model)}" value="${attr(value)}" placeholder="${attr(placeholder)}" ${attrs}>
        ${help || privateHelp ? `<small>${help ? `${help} ` : ""}${privateHelp}</small>` : ""}</label>`;
    }

    localizeLabel(label, model) {
      const match = /^listings\.([A-Z]{2})\./.exec(model);
      if (!match || match[1] === "HU") return label;
      const country = match[1];
      const localeCode = country === "AT" ? "DE" : country;
      const contactKey = /^(phone|email|whatsapp|viber) nyilvános megjelenítése$/i.exec(label);
      if (contactKey) {
        const localizedKind = ({
          DE: { phone: "Telefon", email: "E-Mail", whatsapp: "WhatsApp", viber: "Viber" },
          HR: { phone: "Telefon", email: "E-pošta", whatsapp: "WhatsApp", viber: "Viber" },
          SI: { phone: "Telefon", email: "E-pošta", whatsapp: "WhatsApp", viber: "Viber" },
          NL: { phone: "Telefoon", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
          RO: { phone: "Telefon", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
          PL: { phone: "Telefon", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
          IT: { phone: "Telefono", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
          MK: { phone: "Телефон", email: "Е-пошта", whatsapp: "WhatsApp", viber: "Viber" },
          RS: { phone: "Telefon", email: "Imejl", whatsapp: "WhatsApp", viber: "Viber" },
          BA: { phone: "Telefon", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
          ME: { phone: "Telefon", email: "E-mail", whatsapp: "WhatsApp", viber: "Viber" },
        })[localeCode];
        if (localizedKind) return `${localizedKind[contactKey[1].toLowerCase()]} · ${localeCode === "MK" ? "јавно прикажи" : "javna vidljivost"}`;
      }
      return FIELD_LABELS[localeCode]?.[label] || FIELD_LABELS_SHARED[label]?.[localeCode] || label;
    }

    listingLocale(country) {
      return FIELD_LABELS[country === "AT" ? "DE" : country] || FIELD_LABELS.HU;
    }

    sectionLabel(country, index) {
      const code = country === "AT" ? "DE" : country;
      return (LISTING_SECTIONS[code] || LISTING_SECTIONS.HU)[index];
    }

    yesNo(model, label, value, help = "") {
      const group = `choice-${codeSafe(model.replaceAll(".", "-"))}`;
      const country = /^listings\.([A-Z]{2})\./.exec(model)?.[1] || "HU";
      const locale = this.listingLocale(country);
      const localizedLabel = this.localizeLabel(label, model);
      return `<fieldset class="sm-decision"><legend>${escapeHtml(localizedLabel)}</legend><p>${escapeHtml(help)}</p><div class="sm-decision-options">
        <label><input type="radio" name="${group}" value="true" data-model="${attr(model)}"${value === true ? " checked" : ""}><span>${escapeHtml(locale.yes)}</span></label>
        <label><input type="radio" name="${group}" value="false" data-model="${attr(model)}"${value !== true ? " checked" : ""}><span>${escapeHtml(locale.no)}</span></label>
      </div></fieldset>`;
    }

    renderOpeningHours(listing, prefix) {
      const code = listing.country;
      const localeCode = listing.country === "AT" ? "DE" : listing.country;
      const days = WEEKDAYS[localeCode] || WEEKDAYS.HU;
      const [dayLabel, hoursLabel, closedLabel] = HOURS_LABELS[localeCode] || HOURS_LABELS.HU;
      return `<div class="sm-hours-wrap"><table class="sm-hours"><thead><tr><th>${dayLabel}</th><th>${hoursLabel}</th><th>${closedLabel}</th></tr></thead><tbody>
        ${days.map((day, index) => {
          const row = listing.openingHours[index] || { day: index, closed: true, from: "", to: "" };
          return `<tr><th scope="row">${day}</th><td><div class="sm-hours-time"><label class="sr-only">${day} nyitás</label><input class="sm-control" aria-label="${day} nyitás" type="time" data-model="${prefix}.openingHours.${index}.from" value="${attr(row.from)}"${row.closed ? " disabled" : ""}><span>—</span><label class="sr-only">${day} zárás</label><input class="sm-control" aria-label="${day} zárás" type="time" data-model="${prefix}.openingHours.${index}.to" value="${attr(row.to)}"${row.closed ? " disabled" : ""}></div></td>
          <td><label class="sm-check"><input type="checkbox" data-hours-closed="${code}" data-index="${index}"${row.closed ? " checked" : ""}>${closedLabel}</label></td></tr>`;
        }).join("")}</tbody></table></div>`;
    }

    async suggestCategory() {
      const listing = this.listing;
      if (!listing?.categorySuggestion.trim() || this.state.busy) return;
      if (this.state.preview || !this.state.account?.verified) {
        this.state.statusMessage = "A kategóriajavaslat csak belépett, megerősített fiókból küldhető el. Az előnézet semmit nem küld.";
        this.render();
        return;
      }
      this.state.busy = true; this.state.error = ""; this.render();
      try {
        await this.postJson("suggest-category", { country: listing.country, suggestion: listing.categorySuggestion.trim() });
        this.state.statusMessage = "A kategória-javaslatot elküldtük privát ellenőrzésre.";
      } catch (error) {
        this.state.error = `A kategória-javaslat küldése nem sikerült. ${error instanceof Error ? error.message : "Próbálja később."}`;
      } finally { this.state.busy = false; this.render(); }
    }

    async lookupMapLocation(country) {
      const listing = listingFor(this.state.draft, country);
      if (this.state.preview || !this.state.account?.verified) {
        this.state.statusMessage = "A címkeresés csak bejelentkezett fiókból érhető el; az előnézet nem indít szolgáltatási kérést.";
        this.render();
        return;
      }
      this.state.busy = true; this.state.error = ""; this.render();
      try {
        const data = this.buildDraftPayload().listings.find((item) => item.country === country);
        const result = await this.postJson("map-location", { listing: data });
        if (!result.map || !["lat", "lng", "baseLat", "baseLng", "proof"].every((key) => typeof result.map[key] === "string")) {
          throw new Error("A térképszolgáltatás nem adott vissza ellenőrizhető koordinátákat.");
        }
        listing.map = { ...listing.map, ...result.map };
        this.state.mapAttribution = typeof result.attribution === "string" ? result.attribution : "";
        this.state.statusMessage = "A térképpontot ellenőrzött címkeresés állította be. A javított pontot legfeljebb 2 km-re mozgathatja az alaphelytől.";
      } catch (error) {
        this.state.error = `A térképcím keresése nem sikerült. ${error instanceof Error ? error.message : "Próbálja később."} Koordinátát nem találtunk ki.`;
      } finally { this.state.busy = false; this.render(); }
    }

    textarea(label, model, value, limit, help = "") {
      return `<label class="sm-field sm-field--wide">${escapeHtml(this.localizeLabel(label, model))}
        <textarea class="sm-control" data-model="${attr(model)}" maxlength="${limit}" rows="4">${escapeHtml(value)}</textarea>
        <span class="sm-count" data-char-count>${String(value || "").length} / ${limit}</span>
        ${help ? `<small>${help}</small>` : ""}</label>`;
    }

    phoneFields(obj, type, country = "") {
      const model = type === "business" ? "business.phones" : `listings.${country}.phoneContacts`;
      const label = this.localizeLabel("Telefonszámok", model);
      const addLabel = this.localizeLabel("Telefonszám hozzáadása", model);
      return `<div class="sm-field sm-field--wide"><span>${escapeHtml(label)}</span>
        ${(type === "business" ? obj.phones : (obj.phoneContacts || [])).map((phone, index) => {
          const contact = type === "business" ? null : phone;
          const phoneModel = type === "business" ? `business.phones.${index}` : `listings.${country}.phoneContacts.${index}.number`;
          return `<div class="sm-phone-contact"><div class="sm-repeat-row"><label class="sm-field"><span class="sr-only">Telefonszám ${index + 1}</span>
            <input class="sm-control" type="tel" data-model="${phoneModel}" value="${attr(contact ? contact.number : phone)}" autocomplete="tel" aria-label="Nyilvános telefonszám ${index + 1}">
          </label>${(type === "business" ? obj.phones : obj.phoneContacts).length > 1 ? `<button class="sm-btn sm-btn--quiet sm-btn--danger" type="button" data-action="remove-phone" data-type="${type}" data-country="${country}" data-index="${index}" aria-label="Telefonszám eltávolítása">Eltávolítás</button>` : ""}</div>
          ${type === "listing" ? `<div class="sm-grid">${this.field("Kit keressenek? Név vagy cégnév (opcionális)", `listings.${country}.phoneContacts.${index}.name`, contact.name, { help: "Csak kitöltés esetén jelenik meg a telefonszámhoz, Viberhez vagy WhatsApphoz. Ha üresen hagyja, nem jelenik meg név vagy felirat." })}
            <label class="sm-check"><input type="checkbox" data-model="listings.${country}.phoneContacts.${index}.whatsapp"${contact.whatsapp ? " checked" : ""}>WhatsApp ezen a számon</label>
            <label class="sm-check"><input type="checkbox" data-model="listings.${country}.phoneContacts.${index}.viber"${contact.viber ? " checked" : ""}>Viber ezen a számon</label></div>` : ""}</div>`;
        }).join("")}
        ${(type === "business" ? obj.phones : obj.phoneContacts).length < 3 ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="add-phone" data-type="${type}" data-country="${country}">+ ${escapeHtml(addLabel)}</button>` : ""}
      </div>`;
    }

    socialFields(listing) {
      const limit = PLANS[this.state.draft.plan].socials;
      const used = Object.values(listing.socials).filter((value) => asText(value).trim()).length;
      return `<p class="sm-help">Egyetlen közösségi oldal állóképe jelenhet meg, ezt Ön választja ki. Ez minden csomag alapfunkciója, külön díj nélkül. ${limit === 1 ? "Egy közösségi oldalt választhat. Másik választásához először ürítse a kitöltött hivatkozást." : "A többi megadott közösségi oldal külön lapon megnyitható link marad."}</p>
        <label class="sm-field">Képként megjelenő közösségi oldal<select data-model="listings.${attr(listing.country)}.socialPreviewPlatform">
          <option value="">Nem jelenítek meg közösségi képet</option>
          ${[["facebook","Facebook"],["instagram","Instagram"],["tiktok","TikTok"],["twitter","X / Twitter"]].map(([key,label])=>`<option value="${key}"${listing.socialPreviewPlatform===key?" selected":""}>${label}</option>`).join("")}
        </select><small>Adja meg lent a kiválasztott oldal nyilvános hivatkozását is. A képre és a többi közösségi linkre kattintva új lap nyílik meg; a látogató nem választ másik képet.</small></label>
        <label class="sm-field">A közösségi oldal állóképe<select data-model="listings.${attr(listing.country)}.socialPreviewMediaId">
          <option value="">Nincs kiválasztott állókép</option>
          ${this.state.media.filter(item=>item.kind==="photo").map((item,index)=>`<option value="${attr(item.id)}"${listing.socialPreviewMediaId===item.id?" selected":""}>${escapeHtml(item.name||`Feltöltött kép ${index+1}`)}</option>`).join("")}
        </select><small>A Képek lépésnél feltöltött saját képernyőképből választhat. A kiválasztott kép nem referenciamunkaként jelenik meg. Kép nélkül nincs közösségi képes blokk.</small></label>
        <div class="sm-grid">${["facebook", "tiktok", "instagram", "twitter", "youtube"].map((name) =>
        this.field(name==="twitter"?"X / Twitter":name[0].toUpperCase() + name.slice(1), `listings.${listing.country}.socials.${name}`, listing.socials[name], {
          type: "url", placeholder: "https://…", help: "A nyilvános adatlap hivatkozása.",
          packageGroup: "social", disabled: !asText(listing.socials[name]).trim() && used >= limit,
        })).join("")}</div><p class="sm-help">A profiloldal megnyitásával másolja ki a pontos hivatkozást: Megosztás → Hivatkozás másolása. A YouTube-csatorna is közösségi oldal; a konkrét videó hivatkozása a videómezőben adható meg.</p>`;
    }

    syncPackageFields() {
      for (const input of this.querySelectorAll("[data-package-group]")) {
        const code = input.dataset.model.split(".")[1];
        const listing = listingFor(this.state.draft, code);
        if (!listing) continue;
        const social = input.dataset.packageGroup === "social";
        const values = social ? Object.values(listing.socials) : [listing.whatsapp, listing.viber];
        const limit = social ? PLANS[this.state.draft.plan].socials : this.state.draft.plan === "minimalista" ? 1 : 2;
        input.disabled = !input.value.trim() && values.filter((value) => asText(value).trim()).length >= limit;
      }
    }

    renderStatus() {
      return `<main class="sm-shell"><div class="sm-wrap"><header class="sm-head">
        <a class="sm-brand" href="/">${this.brandMark()}</a><p class="sm-eyebrow">Mesteri tudás. Helyi bizalom.</p>
        <h1>Regisztráció szakembereknek</h1>
        <p>Az adatlapot országonként állíthatja össze. A piszkozat privát marad; csomag vagy nyilvános profil nem aktiválódik automatikusan.</p>
      </header><section class="sm-card" aria-label="Regisztráció betöltése"><div class="sm-content">
        <div class="sm-loading" role="status">A regisztrációs állapot betöltése… <div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>
      </div></section></div></main>`;
    }

    render() {
      // Removing focused controls can dispatch change/blur synchronously. Never replace the DOM recursively.
      if (this.rendering) return;
      this.rendering = true;
      try {
        this.innerHTML = trustedMarkup(this.state.ready ? this.renderApp() : this.renderStatus());
        this.updateAdvertiserDetailsPanel();
      } finally { this.rendering = false; }
    }

    renderApp() {
      const state = this.state;
      const plan = PLANS[state.draft.plan];
      const previewNotice = state.preview
        ? `<div class="sm-notice"><strong>Űrlap-előnézet.</strong> Mentés és beküldés kikapcsolva. Az adatok csak a lap nyitva tartásáig élnek.</div>` : "";
      const globalNotice = state.statusError
        ? `<div class="sm-notice sm-notice--error" role="status">A fiókállapot ellenőrzése nem sikerült: ${escapeHtml(state.statusError)}<div class="sm-inline-actions" style="margin-top:8px"><button class="sm-btn sm-btn--quiet" type="button" data-action="retry-status">Újrapróbálom</button><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Űrlap megtekintése</button></div></div>` : "";
      const pausedNotice = state.publicationPaused
        ? `<div class="sm-notice sm-notice--error" role="status"><strong>A mesterregisztráció nyilvános közzététele szünetel.</strong> Ezen a felületen kizárólag azonosítás és privát adatlap-piszkozat készíthető; aktiválás vagy nyilvános hirdetés beküldése nem történik.</div>` : "";
      const accountNotice = state.account
        ? `<div class="sm-notice sm-notice--blue">Megerősített fiók: <strong>${escapeHtml(state.account.email || "e-mail-cím ellenőrizve")}</strong>. Az adatlap mentése privát piszkozatot hoz létre; aktiválást vagy nyilvános megjelenést nem.</div>` : "";
      const message = state.statusMessage ? `<div class="sm-status" role="status">${escapeHtml(state.statusMessage)}</div>` : "";
      const videoWarning = state.videoWarning ? `<div class="sm-notice" role="status">${escapeHtml(state.videoWarning)}</div>` : "";
      const error = state.error ? `<div class="sm-alert" role="alert" tabindex="-1">${escapeHtml(state.error)}
        ${state.fieldErrors.length ? `<ul class="sm-field-errors">${state.fieldErrors.map((item) => `<li><strong>${escapeHtml(typeof item === "string" ? "" : item.field || item.path || "Mező")}:</strong> ${escapeHtml(typeof item === "string" ? item : item.message || item.error || "")}</li>`).join("")}</ul>` : ""}
        <div class="sm-inline-actions" style="margin-top:9px"><button class="sm-btn sm-btn--quiet" type="button" data-action="preview">Űrlap megtekintése mentés nélkül</button></div></div>` : "";
      const planDialog = state.showPlanConflict ? `<section class="sm-notice sm-notice--error" role="alertdialog" aria-labelledby="sm-plan-conflict-title">
        <h3 id="sm-plan-conflict-title">A csomagváltás meglévő választásokat érint</h3>
        <p>A ${escapeHtml(PLANS[state.pendingPlan].name)} csomag alacsonyabb kategória-, ország-, képszám- vagy közösségioldal-keretet adna. A folytatás kifejezetten eltávolítaná a kereten kívüli országokat, kategóriákat, azok alkategória-jelöléseit, közösségi hivatkozásokat és fényképeket. Minimalistára váltva, ha mindkét üzenetküldő meg van adva, a WhatsApp marad meg, a Viber és annak nyilvános jelölése törlődik. Elutasítás esetén semmilyen adat nem változik.</p>
        <div class="sm-inline-actions"><button class="sm-btn sm-btn--danger" type="button" data-action="resolve-plan" data-accept="yes"${state.busy ? " disabled" : ""}>Váltás és kereten túli adatok eltávolítása</button><button class="sm-btn sm-btn--secondary" type="button" data-action="resolve-plan" data-accept="no"${state.busy ? " disabled" : ""}>Mégsem</button></div>
      </section>` : "";
      const authNavigation = state.account
        ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="logout"${state.busy ? " disabled" : ""}>Kijelentkezés</button>`
        : `<div class="sm-auth-nav">
            ${state.authMode !== "login" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="login"${state.busy ? " disabled" : ""}>Belépés</button>` : ""}
            ${!["reset-request", "reset"].includes(state.authMode) ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="reset-request"${state.busy ? " disabled" : ""}>Elfelejtett jelszó</button>` : ""}
            ${state.authMode !== "register" ? `<button type="button" class="sm-btn sm-btn--quiet" data-action="auth-mode" data-mode="register"${state.busy ? " disabled" : ""}>Új regisztráció</button>` : ""}
          </div>`;
      const applicationNotice = this.renderApplicationStatus();
      const campaignNotice = this.renderCampaignNotice();
      return `<main class="sm-shell"><div class="sm-wrap">
        <header class="sm-head"><a class="sm-brand" href="/">${this.brandMark()}</a>
          <p class="sm-eyebrow">Mesterregisztráció · adatlap-előkészítés</p>
          <h1>Mutassa meg, amit jól csinál.</h1>
          <p>Először igazolja az e-mail-címét, majd készítsen privát adatlap-piszkozatot. A beküldés nem aktivál fizetős csomagot vagy nyilvános hirdetést.</p>
          <div class="sm-header-actions">${state.account ? `Bejelentkezve: <strong>${escapeHtml(state.account.email || "mesterfiók")}</strong>` : "Már van fiókja?"}${authNavigation}</div>
        </header>
        ${globalNotice}
        ${pausedNotice}
        ${applicationNotice}
        ${campaignNotice}
        ${state.account ? this.renderOwnerDashboard() : ""}
        ${state.step > 0 ? `<nav class="sm-progress" aria-label="Regisztráció lépései">${FLOW.map((label, index) =>
          `<div class="sm-progress-item${state.step === index ? " is-current" : state.step > index ? " is-done" : ""}"${state.step === index ? ' aria-current="step"' : ""}>
            <span class="sm-progress-num">${String(index + 1).padStart(2, "0")}</span><span class="sm-progress-label">${label}</span>
          </div>`).join("")}</nav>` : ""}
        <section class="sm-card">
          <div class="sm-card-top"><p class="sm-kicker">${state.preview ? "Előnézeti mód · nincs mentés" : state.account ? "Privát vállalkozási adatlap" : "Biztonságos e-mailes azonosítás"}</p>
            <h2 tabindex="-1">${this.stepTitle()}</h2><p>${this.stepSubtitle()}</p></div>
          <form data-sm-form novalidate>
            <fieldset class="sm-request-fields"${state.busy ? " disabled" : ""}>
              <div class="sm-content">${previewNotice}${accountNotice}${message}${videoWarning}${error}${planDialog}${this.stepContent()}</div>
            </fieldset>
            ${this.renderFooter()}
          </form>
        </section>
        <p class="sm-footnote" style="color:#cad5e6;text-align:center;margin-top:15px">A belépés és jelszó-visszaállítás ezen az űrlapon, külön és biztonságos fiókműveletként érhető el.</p>
      </div></main>`;
    }

    renderOwnerDashboard() {
      const app = this.state.application || {};
      const access = this.state.packageAccess;
      const approved = Boolean(access?.activePlan);
      const tier = access?.activePlan || "";
      const entitlements = approved ? PLANS[tier] : null;
      const links = approved ? [
        { title: "Saját hirdetések és munkák", href: "/hirdetes-feladasa", enabled: access?.services?.b2b === true, note: entitlements?.ownAds ? `${entitlements.ownAds} aktív saját B2B hirdetés` : "Ehhez a csomaghoz nem tartozik saját B2B hirdetés." },
        { title: "Bérbeadás", href: "/master/dashboard.php?section=products&type=rental", enabled: access?.services?.rental === true, note: access?.services?.rental ? `Engedélyezett bérlési keret: ${access.rentalLimit}.` : "Nem aktív: külön főadmin által beállított bérlési keret szükséges." },
        { title: "Webshop", href: "/master/dashboard.php?section=products&type=sale", enabled: access?.services?.shop === true, note: access?.services?.shop ? `Engedélyezett termékkeret: ${access.saleLimit}.` : "Nem aktív: megvásárolt csomag és külön főadmin-termékkeret szükséges." },
        { title: "Mesteri felület", href: "/master/dashboard.php", enabled: true, note: "Saját felület és elérhető fiókeszközök." },
      ] : [];
      return `<section class="sm-owner-dashboard"><div class="sm-owner-heading"><span class="sm-kicker">Személyes mesterfelület</span><h2>Üdvözöljük, ${escapeHtml(this.state.account.username || this.state.account.email || "mester")}.</h2>
        <p>${approved ? `${escapeHtml(planName(tier))} csomag · jóváhagyott jogosultságok` : "A piszkozatban kiválasztott csomag még nem jogosultság. A szolgáltatásokat csak adminisztrátori jóváhagyás és aktiválás után nyithatja meg."}</p></div>
        <div class="sm-owner-actions"><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="5">Hirdetés áttekintése / módosítása</button>
          <button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="2">Csomagválasztás</button>
          <a class="sm-btn sm-btn--quiet" href="${attr(`${this.base}master/dashboard.php`)}">Mesteri irányítópult</a>
          <a class="sm-btn sm-btn--quiet" href="${attr(`${this.base}master/dashboard.php#elmentett-mesterek`)}">Elmentett mesterek</a></div>
        ${approved ? `<div class="sm-entitlement-list">${links.map((link) => `<div class="sm-entitlement${link.enabled ? " is-enabled" : ""}"><div><strong>${escapeHtml(link.title)}</strong><p>${escapeHtml(link.note)}</p></div>${link.enabled ? `<a class="sm-btn sm-btn--quiet" href="${attr(`${this.base}${link.href.replace(/^\/+/, "")}`)}">Megnyitás</a>` : `<span class="sm-entitlement-off">Nem aktív</span>`}</div>`).join("")}</div>` : ""}
      </section>`;
    }

    stepTitle() {
      if (this.state.step === 0) {
        if (this.state.authMode === "login") return "Belépés mesterfiókba";
        if (this.state.authMode === "reset-request") return "Elfelejtett jelszó";
        if (this.state.authMode === "reset-confirm") return "Jelszó-visszaállítás megerősítése";
        if (this.state.authMode === "reset-wait") return "Biztonsági várakozási idő";
        if (this.state.authMode === "reset") return "Új jelszó beállítása";
        if (this.state.authMode === "reset-sent") return "Ellenőrizze az e-mailjét";
        return this.state.token ? "Fiók létrehozása" : this.state.emailSent ? "Ellenőrizze az e-mailjét" : "Kezdje az e-mail-címével";
      }
      return ["", "Privát vállalkozási és számlázási adatok", "Válasszon csomagot", "Nyilvános hirdetés és országok", "Képek és videó-hozzájárulás", "Piszkozat és kérelem áttekintése"][this.state.step];
    }

    stepSubtitle() {
      if (this.state.step === 0 && this.state.authMode === "login") return "E-mail-címmel és jelszóval léphet be meglévő mesterfiókjába.";
      if (this.state.step === 0 && this.state.authMode === "reset-request") return "Adja meg a fiókjához tartozó e-mail-címet. A válasz minden esetben azonos, a fiók létezését nem árulja el.";
      if (this.state.step === 0 && this.state.authMode === "reset-confirm") return "A visszaállítási kérelem megerősítése után újabb biztonsági várakozási idő következik.";
      if (this.state.step === 0 && this.state.authMode === "reset-wait") return "A megerősített kérelem jelszó-visszaállító tokenje a biztonsági várakozási idő leteltével használható.";
      if (this.state.step === 0 && this.state.authMode === "reset") return "Állítson be új jelszót a levélben kapott, egyszer használható hivatkozással.";
      if (this.state.step === 0 && this.state.authMode === "reset-sent") return "Ha a megadott címhez tartozik fiók, e-mailben elküldtük a további teendőket.";
      if (this.state.step === 0 && !this.state.token) return "A regisztrációs link egyszer használható és lejáró. A link megnyitása nem aktivál nyilvános profilt.";
      if (this.state.step === 0 && this.state.token) return "A levélben kapott hivatkozás igazolta az e-mail-címet. Adja meg az új fiók belépési adatait.";
      return ["", "Ezek a vállalkozás hivatalos, csak belső használatú adatai. Külön megadott és külön jóváhagyott adat nélkül semmi nem kerül át a nyilvános hirdetésbe.", "A csomagok összehasonlítása és kiválasztása a nyilvános adatlap előtt történik. A választás nem aktivál csomagot; az aktiválás tulajdonosi jóváhagyás után lehetséges.", "Minden itt megadott hirdetési adat külön nyilvános döntés. A privát vállalkozási mezők nem másolódnak át automatikusan.", "Egy opcionális logó és a csomag szerint legfeljebb 8 vagy 15 fénykép adható meg.", "A piszkozat mentése privát. Külön gombbal küldheti tulajdonosi ellenőrzésre; ez nem jelent automatikus jóváhagyást vagy aktiválást."][this.state.step];
    }

    stepContent() {
      if (this.state.step === 0) return this.renderIdentity();
      if (this.state.step === 1) return this.renderBusiness();
      if (this.state.step === 2) return this.renderPlans();
      if (this.state.step === 3) return this.renderListings();
      if (this.state.step === 4) return this.renderMedia();
      return this.renderReview();
    }

    renderIdentity() {
      if (this.state.preview) return `<div class="sm-notice">Az előnézet közvetlenül a vállalkozási adatokkal indul. A fiókazonosítási mezők nem látszanak, és nincs kitalált felhasználóazonosság.</div>`;
      if (this.state.authMode === "login") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Felhasználónév vagy e-mail-cím <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="text" required autocomplete="username" value="${attr(this.state.email)}" placeholder="felhasznalonev vagy nev@vallalkozas.hu">
        </label>
        <label class="sm-field sm-field--wide">Jelszó <span aria-hidden="true">*</span>
          <input class="sm-control" name="password" type="password" required autocomplete="current-password">
        </label>
      </div><p class="sm-footnote">A belépési adatokat csak a biztonságos belépési kérés használja; piszkozatba vagy böngészőtárhelyre nem kerülnek.</p>`;
      if (this.state.authMode === "reset-request") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Fiók e-mail-címe <span aria-hidden="true">*</span>
          <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nev@vallalkozas.hu">
          <small>A válasz nem árulja el, hogy létezik-e ilyen fiók.</small>
        </label>
      </div>`;
      if (this.state.authMode === "reset-confirm") return `<div class="sm-notice sm-notice--blue">A visszaállítási megerősítő hivatkozás a böngésző címsorából eltávolítva, csak memóriában van. A folytatáshoz erősítse meg a kérelmet.</div>`;
      if (this.state.authMode === "reset-wait") {
        const when = parseNotBefore(this.state.resetNotBefore);
        const notice = Number.isFinite(when)
          ? `A token legkorábban ${new Intl.DateTimeFormat("hu-HU", { dateStyle: "long", timeStyle: "short" }).format(new Date(when))} után használható.`
          : "A token a megerősítéstől számított 35 perc biztonsági várakozási idő után használható.";
        return `<div class="sm-notice sm-notice--blue"><strong>${escapeHtml(this.state.statusMessage || "A visszaállítási kérelmet megerősítettük.")}</strong><p>Az új jelszó beállításához használható token csak a 35 perces biztonsági várakozási idő letelte után lesz érvényes.</p><p>${escapeHtml(notice)}</p><p>Ellenőrizze e-mailjét a várakozási idő lejárta után érkező visszaállító hivatkozásért.</p></div>`;
      }
      if (this.state.authMode === "reset") return `<div class="sm-grid">
        <label class="sm-field sm-field--wide">Új jelszó <span aria-hidden="true">*</span>
          <input class="sm-control" name="password" type="password" required minlength="12" autocomplete="new-password">
          <small>Legalább 10 karakter.</small>
        </label>
        <label class="sm-field sm-field--wide">Új jelszó ismétlése <span aria-hidden="true">*</span>
          <input class="sm-control" name="passwordConfirm" type="password" required minlength="12" autocomplete="new-password">
        </label>
      </div><p class="sm-footnote">A visszaállító token az URL-ből eltávolítva, csak a művelet idejére, memóriában marad.</p>`;
      if (this.state.authMode === "reset-sent") return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">Ellenőrizze postaládáját és a levélszemét mappát. A levélben lévő megerősítő hivatkozás után 35 perces biztonsági várakozás következik; a jelszó-beállító token ezután használható.</p>`;
      if (this.state.token) return `<div class="sm-grid">
        ${this.field("Felhasználónév", "identity.username", "", { required: true, autocomplete: "username", wide: true, placeholder: "Válasszon felhasználónevet" }).replace('data-model="identity.username"', 'name="username"')}
        <label class="sm-field">Jelszó <span aria-hidden="true">*</span><input class="sm-control" type="password" name="password" required minlength="12" autocomplete="new-password"><small>Legalább 12 karakter.</small></label>
        <label class="sm-field">Jelszó ismétlése <span aria-hidden="true">*</span><input class="sm-control" type="password" name="passwordConfirm" required minlength="12" autocomplete="new-password"></label>
      </div><p class="sm-footnote">A jelszó csak a memóriában marad a fiók létrehozásáig; soha nem kerül a piszkozatba vagy a böngésző tárhelyére.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Űrlap megtekintése mentés nélkül</button>`;
      if (this.state.emailSent) return `<div class="sm-status" role="status">${escapeHtml(this.state.statusMessage)}</div>
        <p class="sm-help">A hivatkozás megnyitása után ezen az oldalon állíthatja be felhasználónevét és jelszavát. A link lejár és egyszer használható.</p>
        <button class="sm-btn sm-btn--secondary" type="button" data-action="preview" style="margin-top:14px">Űrlap megtekintése mentés nélkül</button>`;
      return `<div class="sm-grid"><label class="sm-field sm-field--wide">E-mail-cím <span aria-hidden="true">*</span>
        <input class="sm-control" name="email" data-email-field="1" type="email" required autocomplete="email" value="${attr(this.state.email)}" placeholder="nev@vallalkozas.hu">
        <small>Először csak az e-mailes ellenőrzés történik. Céges és számlázási adatot később kérünk.</small></label></div>
        <div class="sm-inline-actions" style="margin-top:19px"><button class="sm-btn sm-btn--secondary" type="button" data-action="preview">Űrlap megtekintése mentés nélkül</button></div>`;
    }

    renderBusiness() {
      const business = this.state.draft.business;
      const firstSave = !this.state.businessVersion;
      const requiredConsent = firstSave ? " required" : "";
      const countries = COUNTRIES.map((item) => `<option value="${item.code}"${business.registeredCountry === item.code ? " selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
      const billingCountries = COUNTRIES.map((item) => `<option value="${item.code}"${business.billingCountry === item.code ? " selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
      return `<div class="sm-notice sm-notice--blue"><strong>Csak privát vállalkozási adat.</strong> Ezek az adatok a hivatalos nyilvántartás-előkészítéshez szükségesek, és nem másolódnak át a külön összeállított nyilvános hirdetésbe.</div>
        <h3 class="sm-section-title">Vállalkozás azonosítása</h3><div class="sm-grid">
        ${this.field("Cég / egyéni vállalkozó hivatalos neve", "business.companyName", business.companyName, { required: firstSave, wide: true, autocomplete: "organization" })}
        ${this.field("Adószám", "business.taxNumber", business.taxNumber, { required: firstSave, autocomplete: "off" })}
        ${this.field("Cégjegyzékszám / nyilvántartási szám", "business.registryNumber", business.registryNumber, { required: firstSave, autocomplete: "off" })}
        ${this.field("EU-adószám (opcionális)", "business.euTaxNumber", business.euTaxNumber, { autocomplete: "off" })}
        <label class="sm-field">Székhely országa<select class="sm-control" data-model="business.registeredCountry">${countries}</select></label>
        ${this.field("Irányítószám", "business.zip", business.zip, { required: firstSave, autocomplete: "postal-code" })}
        ${this.field("Település", "business.city", business.city, { required: firstSave, autocomplete: "address-level2" })}
        ${this.field("Vármegye / tartomány", "business.county", business.county, { required: firstSave, autocomplete: "address-level1" })}
        ${this.field("Utca", "business.registeredStreet", business.registeredStreet, { required: firstSave, autocomplete: "address-line1" })}
        ${this.field("Házszám", "business.registeredHouseNumber", business.registeredHouseNumber, { required: firstSave })}
        </div>
        <h3 class="sm-section-title">Számlázási cím</h3>
        <label class="sm-check sm-truth-check"><input type="checkbox" data-model="business.billingSameAsRegistered"${business.billingSameAsRegistered ? " checked" : ""}> A számlázási cím megegyezik a székhellyel</label>
        ${!business.billingSameAsRegistered ? `<div class="sm-grid">
          <label class="sm-field">Ország<select class="sm-control" data-model="business.billingCountry">${billingCountries}</select></label>
          ${this.field("Irányítószám", "business.billingZip", business.billingZip, { autocomplete: "postal-code" })}
          ${this.field("Település", "business.billingCity", business.billingCity, { autocomplete: "address-level2" })}
          ${this.field("Utca", "business.billingStreet", business.billingStreet, { autocomplete: "address-line1" })}
          ${this.field("Házszám", "business.billingHouseNumber", business.billingHouseNumber)}
        </div>` : `<p class="sm-help">A számlázási cím az elfogadásig a székhely címét követi.</p>`}
        <h3 class="sm-section-title">Hivatalos kapcsolattartó</h3><div class="sm-grid">
        ${this.field("Kapcsolattartó teljes neve", "business.contactName", business.contactName, { required: firstSave, autocomplete: "name" })}
        ${this.field("Hivatalos telefonszám", "business.officialPhone", business.officialPhone, { type: "tel", required: firstSave, autocomplete: "tel" })}
        ${this.field("Hivatalos e-mail-cím", "business.email", business.email, { type: "email", required: firstSave, autocomplete: "email" })}
        ${this.field("Kapcsolattartó e-mail-címe (opcionális)", "business.contactEmail", business.contactEmail, { type: "email", autocomplete: "email" })}
        ${this.field("Kapcsolattartó telefonszáma (opcionális)", "business.contactPhone", business.contactPhone, { type: "tel", autocomplete: "tel" })}
        ${this.field("Számlafogadó e-mail-cím (opcionális)", "business.billingEmail", business.billingEmail, { type: "email", autocomplete: "email" })}
        </div><p class="sm-contact-note">A hiányzó opcionális kapcsolattartói és számlázási e-mail mezőket a rendszer az hivatalos kapcsolattartói adatokból normalizálja.</p>
        <label class="sm-check sm-truth-check"><input type="checkbox" data-business-truth data-model="business.truthConfirmed"${business.truthConfirmed ? " checked" : ""}${requiredConsent}> Igazolom, hogy a megadott cégadatok a hivatalos iratok alapján valósak.</label>
        <label class="sm-check"><input type="checkbox" data-model="business.logoPublicConsent"${business.logoPublicConsent ? " checked" : ""}> Ha később feltöltök logót, külön hozzájárulok annak nyilvános hirdetésben való megjelenítéséhez.</label>
        <section class="sm-terms" aria-labelledby="sm-terms-heading"><h3 id="sm-terms-heading">Nyilatkozatok és feltételek</h3>
          <p>Az adatok privát vállalkozás-ellenőrzési célra kerülnek rögzítésre. A hirdetés külön adatlap, amelyet csak a tulajdonos jóváhagyása után lehet közzétenni.</p>
          <ul><li><a class="sm-link" href="/#/aszf" target="_blank" rel="noopener">Általános Szerződési Feltételek</a></li><li><a class="sm-link" href="/#/adatvedelem" target="_blank" rel="noopener">Adatkezelési tájékoztató</a></li></ul>
          <label class="sm-check sm-terms-check"><input type="checkbox"${requiredConsent} data-terms-accepted data-model="terms.accepted"${this.state.draft.terms.accepted ? " checked" : ""}> Elolvastam és elfogadom a 2026-10-12 verziójú feltételeket.</label>
          <label class="sm-check"><input type="checkbox" data-model="business.privacyAccepted"${business.privacyAccepted ? " checked" : ""}${requiredConsent}> Tudomásul veszem a személyes adatok kezelését a tájékoztató szerint.</label>
          <label class="sm-check"><input type="checkbox" data-model="business.representationConfirmed"${business.representationConfirmed ? " checked" : ""}${requiredConsent}> Kijelentem, hogy jogosult vagyok a vállalkozás képviseletére és ezen adatok megadására.</label>
        </section>
        <p class="sm-footnote">${this.state.businessVersion ? `Mentett cégadat-verzió: ${escapeHtml(this.state.businessVersion)}${this.state.businessSavedAt ? ` · ${escapeHtml(this.state.businessSavedAt)}` : ""}` : "A folytatás előtt a privát vállalkozási adatokat mentjük."}</p>`;
    }

    renderVideoConsent(idPrefix) {
      const video = this.state.draft.video;
      return `<h3 class="sm-section-title">Videós tájékoztatás és hozzájárulás</h3>
        <p class="sm-help">A szakmai adatlap alapján privát videóelőnézet készíthető. A videó nem kerül automatikusan közzétételre; a közösségi felületeken történő megosztás külön döntés.</p>
        <label class="sm-check sm-video-consent"><input type="checkbox" data-model="video.mediaConsent"${video.mediaConsent ? " checked" : ""}>
          Hozzájárulok, hogy a megadott képeimből privát videóelőnézet készüljön a fiókomban.</label>
        <label class="sm-check sm-video-comment-consent"><input type="checkbox" data-model="video.commentConsent"${video.commentConsent ? " checked" : ""}>
          Külön hozzájárulok a videóhoz választott hozzászólási beállítás használatához, ha egy videó közzétételét külön jóváhagyom.</label>
        <div class="sm-check-list">
          ${["facebook", "tiktok", "instagram", "youtube"].map((platform) => `<label class="sm-check"><input type="checkbox" data-model="video.${platform}"${video[platform] ? " checked" : ""}>
            Engedélyezem, hogy a Szakmester.hu a nyilvános adatlapomból készített videót a ${platform === "facebook" ? "Facebook-oldalán" : platform[0].toUpperCase() + platform.slice(1)} felületén is közzétegye.</label>`).join("")}
        </div>
        <label class="sm-field sm-music-style">Zenei hangulat
          <select class="sm-control" data-model="video.musicStyle" aria-label="Alapértelmezett zenei hangulat">
            ${[
              ["modern_pop", "Modern pop"], ["acoustic", "Akusztikus"], ["jazz", "Jazz"],
              ["soul", "Soul"], ["dynamic", "Dinamikus"], ["afro", "Afro"], ["traditional", "Hagyományos"],
            ].map(([value, label]) => `<option value="${value}"${video.musicStyle === value ? " selected" : ""}>${label}</option>`).join("")}
          </select>
        </label>
        <label class="sm-field" style="max-width:360px;margin-top:18px">Hozzászólások a videón <span aria-hidden="true">*</span>
          <select class="sm-control" data-model="video.comments" required><option value=""${video.comments === "" ? " selected" : ""}>Válasszon…</option><option value="allow"${video.comments === "allow" ? " selected" : ""}>Hozzászólások engedélyezése</option><option value="disable"${video.comments === "disable" ? " selected" : ""}>Hozzászólások nélkül</option></select>
        </label>
        <p class="sm-footnote">A hozzászólási beállítás önmagában nem jelent közzétételi engedélyt. A közösségi közzététel minden esetben külön döntés.</p>
        <p class="sm-footnote">${idPrefix === "intro" ? "A hozzájárulások bármikor szerkeszthetők a média lépésben. Nincs előre bejelölt platform." : ""}</p>`;
    }

    renderPlans() {
      const chosen = this.state.draft.plan;
      const giftOnly = this.state.campaign?.giftAvailable === true;
      const giftMonths = this.state.campaign?.ownerInvitation === true ? 12 : 6;
      const item = PLANS[chosen];
      return `<div class="sm-notice">Havi tájékoztató csomagárak. A választás csak a privát kérelem része; az aktiválást kizárólag tulajdonosi jóváhagyás indíthatja el. A csomagjogosultságok csak aktív jóváhagyás után használhatók.</div>
        ${giftOnly ? `<div class="sm-notice sm-notice--blue"><strong>Profi · ${giftMonths} hónapos ajándék:</strong> A jogosultság kizárólag adminisztrátori jóváhagyással, aktiváláskor indul. Mindhárom csomag választható; az ajándékidő a Profi csomagra vonatkozik. ${this.state.campaign?.ownerInvitation ? "Tulajdonosi meghívó alapján." : Number.isFinite(Number(this.state.campaign?.remaining)) ? `Jelzett fennmaradó keret: ${escapeHtml(this.state.campaign.remaining)}.` : ""}</div>` : ""}
        <div class="sm-choice-grid">${Object.entries(PLANS).map(([slug, plan]) => `<button type="button" class="sm-choice${giftOnly && slug === "profi" ? " sm-choice--gift" : ""}" data-action="select-plan" data-plan="${slug}" aria-pressed="${chosen === slug}"${this.state.busy ? " disabled" : ""}>
          <span class="sm-choice-title">${plan.name}</span><span class="sm-choice-meta">${plan.price.toLocaleString("hu-HU")} Ft / hó${giftOnly && slug === "profi" ? ` · ${giftMonths} hónapos ajándék` : ""}</span>
          <span class="sm-choice-desc">${plan.description}</span>
          <span class="sm-choice-desc" style="margin-top:7px">${plan.categories} kategória és valamennyi alkategóriájuk · ${plan.countries === 0 ? "csak Magyarország" : plan.countries === 12 ? "minden meglévő ország" : `${plan.countries} további ország`} · ${plan.photos} kép + 1 opcionális logó · ${plan.socials === 1 ? "1 választott közösségi oldal; WhatsApp vagy Viber" : "valamennyi közösségi oldal; WhatsApp és Viber"}</span>
          <span class="sm-choice-desc" style="margin-top:6px">Saját aktív B2B hirdetés: ${plan.ownAds} · webshop megvásárolt csomaghoz, főadmin által beállított termékkerettel · külön bérlési keret</span>
          <span class="sm-choice-mark">${chosen === slug ? "Kiválasztva" : "Ezt választom"}</span>
        </button>`).join("")}</div>
        <div class="sm-policy"><strong>${item.name} — mi tölthető ki?</strong><ul><li>A privát vállalkozási és számlázási adatok minden csomagban külön maradnak a nyilvános hirdetéstől.</li><li>Nyilvános vállalkozásnév, cím, telefon, weboldal, munkaidő és külön, privát üzenetfogadó e-mail.</li><li>${item.categories} szakmakategória és a kiválasztott kategóriák valamennyi alkategóriája.</li><li>${item.countries === 0 ? "Csak magyar adatlap" : item.countries === 12 ? "Magyar és minden elérhető országos adatlap" : `Magyar és legfeljebb ${item.countries} további országos adatlap`}; országonként saját cím, kapcsolatok, megjelenési terület és helyi nyelvű bemutatkozás.</li><li>500 karakteres rövid és 3000 karakteres hosszú bemutatkozás.</li><li>${item.photos} referenciafotó és 1 opcionális logó.</li><li>${item.socials === 1 ? "Egy választott közösségi oldal; egy WhatsApp- vagy Viber-szám." : "Valamennyi megadott közösségi oldal, WhatsApp és Viber."} Külön videóhivatkozás is megadható.</li><li>${item.ownAds} saját aktív B2B hirdetés. A webshophoz megvásárolt csomag szükséges; az 50/100/200 termékes keretet a főadmin állítja be. A bérlésnek külön főadmini kerete van.</li><li>A közösségi videóközzététel és a kommentelés külön hozzájárulás; a használható QR-kód csak jóváhagyott, aktív adatlaphoz jelenik meg.</li></ul></div>`;
    }

    renderListings() {
      const draft = this.state.draft;
      const plan = PLANS[draft.plan];
      const chosen = new Set(draft.listings.map((item) => item.country));
      const supported = COUNTRIES;
      const listing = this.listing || blankListing("HU");
      const canAddForeign = draft.listings.filter((row) => row.country !== "HU").length < plan.countries;
      return `<div class="sm-notice sm-notice--blue">A kiválasztott ország külön hirdetési adatlapot nyit meg, saját címmel, kapcsolatokkal, nyitvatartással, bemutatkozással és kategóriákkal. A csomagkeret: ${plan.countries === 0 ? "0 további ország" : plan.countries === 3 ? "legfeljebb 3 további ország" : "minden jelenleg elérhető ország"}.</div>
        <details class="sm-plan-details"><summary>Csomag kiválasztása vagy módosítása</summary><div class="sm-content">${this.renderPlans()}</div></details>
        <div class="sm-grid">
          <label class="sm-field">Hirdetés megjelenési országa<select class="sm-control" id="sm-add-country">
            <option value="">Válasszon országot…</option>${COUNTRIES.map((country) => `<option value="${country.code}"${!chosen.has(country.code) && country.code !== "HU" && !canAddForeign ? " disabled" : ""}>${country.name}${chosen.has(country.code) ? " – hozzáadva" : country.code !== "HU" && !canAddForeign ? " – Profi vagy Maximalista csomag" : ""}</option>`).join("")}
          </select><small class="sm-help">A hozzáadott ország kiválasztásával annak meglévő adatlapját nyitja meg. Új ország hozzáadásakor a csomagkeret érvényes.</small></label><div><button type="button" class="sm-btn sm-btn--quiet" data-action="add-country">Adatlap megnyitása / ország hozzáadása</button></div>
          <div class="sm-field"><span>Országok</span><div class="sm-check-list">${supported.map((country) => `<label class="sm-check"><input type="checkbox" data-country-select="${country.code}"${chosen.has(country.code) ? " checked" : ""}${country.code === "HU" || (!chosen.has(country.code) && !canAddForeign) ? " disabled" : ""}>${country.name}</label>`).join("")}</div></div>
        </div>
        <div class="sm-country-tabs" role="tablist" aria-label="Szerkesztendő adatlap">${draft.listings.map((row) => {
          const country = countryByCode(row.country);
          return `<span class="sm-country-tab-wrap"><button type="button" class="sm-country-tab" role="tab" aria-selected="${row.country === this.state.activeCountry}" aria-pressed="${row.country === this.state.activeCountry}" data-action="select-listing" data-country="${row.country}">${country.name}</button>${row.country !== "HU" ? `<button type="button" class="sm-remove-country" data-action="remove-country" data-country="${row.country}" aria-label="${country.name} adatlap eltávolítása">×</button>` : ""}</span>`;
        }).join("")}</div>
        ${this.renderListing(listing)}
        <p class="sm-footnote">A célország mezőcímkéit az adatlap nyelvére váltjuk (${countryByCode(listing.country).language}). Ez a választás hirdetési célországot állít be; önmagában nem jelent új országos szolgáltatásindítást.</p>`;
    }

    renderListing(listing) {
      const code = listing.country;
      const prefix = `listings.${code}`;
      const foreignCompany = listing.foreignCompany || {};
      return `<section aria-label="${escapeHtml(countryByCode(code).name)} ${this.sectionLabel(code, 0)}">
        <div class="sm-country-summary"><h3 class="sm-section-title" style="margin:0;padding:0;border:0">${countryByCode(code).name} · ${this.sectionLabel(code, 0)}</h3><span class="sm-pill">Külön adatlap</span></div>
        ${code !== "HU" ? `<div class="sm-copy-listing"><label class="sm-field">Másolandó adatlap<select class="sm-control" id="sm-copy-source">${draft.listings.filter((row) => row.country !== code).map((row) => `<option value="${row.country}">${escapeHtml(countryByCode(row.country).name)}</option>`).join("")}</select></label><button type="button" class="sm-btn sm-btn--quiet" data-action="copy-listing" data-country="${code}">Adatlap másolása ebbe az országba</button><p class="sm-help">A nyilvános mezők, kategóriák és képek másolódnak. A helyi cím, régiók és térképpont üresen maradnak; a fordítást Önnek kell elvégeznie.</p></div>` : ""}
        ${listing.copiedFromCountry ? `<div class="sm-notice sm-notice--blue"><strong>Másolt adatlap a(z) ${escapeHtml(countryByCode(listing.copiedFromCountry).name)} adatlapról.</strong> Módosítsa kézzel a szövegeket a helyi nyelvre, jelölje ki a helyi régiókat, majd erősítse meg a fordítás ellenőrzését.</div>` : ""}
        ${code !== "HU" ? `<section class="sm-foreign-business"><h4>Helyi vállalkozási kapcsolat · privát ellenőrzési adat</h4>
          <label class="sm-field">Kapcsolat típusa<select class="sm-control" data-model="${prefix}.businessRelationship">
            <option value="domestic"${listing.businessRelationship === "domestic" ? " selected" : ""}>Hazai vállalkozás hirdetése ebben az országban</option>
            <option value="branch"${listing.businessRelationship === "branch" ? " selected" : ""}>Kirendeltség</option>
            <option value="subsidiary"${listing.businessRelationship === "subsidiary" ? " selected" : ""}>Leányvállalat</option>
            <option value="separate-owned-company"${listing.businessRelationship === "separate-owned-company" ? " selected" : ""}>Külön saját vállalkozás</option>
          </select><small>Külföldi hirdetéshez nem szükséges helyi vállalkozás. A külön cég adatai nem írják felül a hazai vállalkozás adatait.</small></label>
          ${listing.businessRelationship !== "domestic" ? `<div class="sm-grid sm-foreign-company-fields">
            ${this.field("Kirendeltség / vállalkozás neve", `${prefix}.foreignCompany.companyName`, foreignCompany.companyName, { autocomplete: "organization" })}
            ${this.field("Helyi adóazonosító", `${prefix}.foreignCompany.taxNumber`, foreignCompany.taxNumber)}
            ${this.field("Helyi hivatalos cím", `${prefix}.foreignCompany.address`, foreignCompany.address, { wide: true })}
            ${this.field("Helyi telefonszám", `${prefix}.foreignCompany.phone`, foreignCompany.phone, { type: "tel" })}
          </div>` : ""}
        </section>` : ""}
        <div class="sm-grid" style="margin-top:16px">
          ${this.field("Megjelenő vállalkozásnév", `${prefix}.displayName`, listing.displayName, { required: true, wide: true })}
          ${this.field("Utca", `${prefix}.street`, listing.street, { required: true })}
          ${this.field("Házszám", `${prefix}.houseNumber`, listing.houseNumber, { required: true })}
          ${this.field(code === "HU" ? "Kerület (ha releváns)" : "Helyi városrész / körzet (ha van)", `${prefix}.district`, listing.district)}
          ${this.field("Irányítószám", `${prefix}.zip`, listing.zip, { required: true, autocomplete: "postal-code" })}
          ${this.field("Település", `${prefix}.city`, listing.city, { required: true, autocomplete: "address-level2" })}
          ${this.field("Telephely megye / tartomány (képfájlnévhez)", `${prefix}.province`, listing.province || "", { autocomplete: "address-level1" })}
          ${this.field("Címkiegészítés (opcionális)", `${prefix}.address`, listing.address, { wide: true, help: "Például épület, emelet vagy egyéb címrészlet." })}
          ${this.phoneFields(listing, "listing", code)}
          ${listing.phoneContacts.some((contact) => asText(contact.number).trim()) || listing.publicEmail.trim() ? "" : `<p class="sm-notice sm-notice--blue sm-field--wide">Még nincs megadva nyilvános telefon vagy e-mail-cím. Üres elérhetőségek nem jelennek meg a hirdetésen.</p>`}
          ${this.field("WhatsApp-szám", `${prefix}.whatsapp`, listing.whatsapp, { type: "tel", packageGroup: "messenger", disabled: this.state.draft.plan === "minimalista" && !asText(listing.whatsapp).trim() && Boolean(asText(listing.viber).trim()), help: this.state.draft.plan === "minimalista" ? "WhatsApp vagy Viber: egy választható. Váltáshoz először ürítse a másik számot." : "A WhatsApp és a Viber egyaránt megadható." })}
          ${this.field("Viber-szám", `${prefix}.viber`, listing.viber, { type: "tel", packageGroup: "messenger", disabled: this.state.draft.plan === "minimalista" && !asText(listing.viber).trim() && Boolean(asText(listing.whatsapp).trim()) })}
        ${this.field("Weboldal", `${prefix}.website`, listing.website, { type: "url", placeholder: "https://…" })}
          ${this.field("Munkaidő", `${prefix}.workingHours`, listing.workingHours, { wide: true, placeholder: "Például H–P 8:00–17:00" })}
          ${this.field("Messenger-hivatkozás", `${prefix}.messenger`, listing.messenger || "", { type: "url", wide: true, placeholder: "https://m.me/…" })}
          ${this.field("Nyilvános céges hely / térképes cím", `${prefix}.publicAddress`, listing.publicAddress || "", { wide: true, help: "Csak azt a helyet adja meg, amelyet a nyilvános hirdetésen is meg szeretne mutatni. A számlázási címet nem másoljuk át." })}
          ${this.field("Céges Google Maps-adatlap", `${prefix}.googlePlaceUrl`, listing.googlePlaceUrl || "", { type: "url", wide: true, placeholder: "https://maps.google.com/…" })}
          <label class="sm-check"><input type="checkbox" data-model="${attr(prefix)}.googleConsent"${listing.googleConsent === true ? " checked" : ""}>Hozzájárulok a megadott céges Google-hely és a hitelesen elérhető Google-értékelés megjelenítéséhez a nyilvános hirdetésemen. A térkép a látogató külön kattintása után töltődik be.</label>
          ${this.field("A hirdetésen megjelenő e-mail-cím", `${prefix}.publicEmail`, listing.publicEmail || "", { type: "email", wide: true, help: "Külön megadott cím; a privát vállalkozási és számlázási e-mail nem másolódik ide." })}
          ${this.field("A nyilvános e-mailhez tartozó név", `${prefix}.publicEmailName`, listing.publicEmailName || "", { wide: true, help: "Például: Ügyfélszolgálat. Ez a név az e-mail mellett jelenhet meg." })}
          ${this.field("Üzenetek fogadó e-mail-címe (privát)", `${prefix}.messageEmail`, listing.messageEmail, { type: "email", wide: true, help: "Az érdeklődők üzenetei ide érkezhetnek; ez az e-mail nem lesz nyilvános." })}
        </div>
        <h3 class="sm-section-title">${this.sectionLabel(code, 1)}</h3>
        <p class="sm-help">Minden döntés külön érvényes. A „Nem” választás is teljes döntés, és az elérhetőséget elrejti.</p>
        <div class="sm-decision-grid">
          ${this.yesNo(`${prefix}.visibility.phone`, "Telefonszám megjelenítése", listing.visibility.phone, "A nyilvános telefonszám a hirdetési telefonok közül jelenik meg.")}
          ${this.yesNo(`${prefix}.visibility.email`, "E-mail-cím megjelenítése", listing.visibility.email, "Csak a fent külön megadott nyilvános e-mail jelenhet meg.")}
          ${this.yesNo(`${prefix}.visibility.whatsapp`, "WhatsApp megjelenítése", listing.visibility.whatsapp, "A WhatsApp gomb csak külön igen esetén látható.")}
          ${this.yesNo(`${prefix}.visibility.viber`, "Viber megjelenítése", listing.visibility.viber, "A Viber gomb csak külön igen esetén látható.")}
          ${this.yesNo(`${prefix}.visibility.googleReviews`, "Google-értékelések megjelenítése", listing.visibility.googleReviews, "A Google-hozzájárulás és a helylink külön is szükséges.")}
        </div>
        <h3 class="sm-section-title">${this.sectionLabel(code, 2)}</h3><p class="sm-help">Csak megadott időpontok jelennek meg. A „Zárva” napokat üresen hagyjuk.</p>
        ${this.renderOpeningHours(listing, prefix)}
        ${this.field("A vállalkozás alapításának éve", `${prefix}.foundedYear`, listing.foundedYear || "", { placeholder: "Például 2018", help: "Évként, szövegként tároljuk; csak akkor adja meg, ha biztos benne." })}
        <h3 class="sm-section-title">${this.sectionLabel(code, 3)}</h3>
        <p class="sm-help">Nem végzünk cím-geokódolást, és nem jelzünk hamis helymeghatározást. Ha rendelkezik megbízható koordinátákkal, adja meg az alaphelyet és a javított pontot. A javítás legfeljebb 2 km lehet.</p>
        <div class="sm-grid">
          ${this.field("Alap szélesség", `${prefix}.map.baseLat`, listing.map.baseLat, { placeholder: "47.4979" })}
          ${this.field("Alap hosszúság", `${prefix}.map.baseLng`, listing.map.baseLng, { placeholder: "19.0402" })}
          ${this.field("Javított pont szélesség", `${prefix}.map.lat`, listing.map.lat, { placeholder: "47.4979" })}
          ${this.field("Javított pont hosszúság", `${prefix}.map.lng`, listing.map.lng, { placeholder: "19.0402" })}
        </div>
        <div class="sm-inline-actions sm-map-actions"><button type="button" class="sm-btn sm-btn--quiet" data-action="map-location" data-country="${code}"${this.state.busy ? " disabled" : ""}>Cím alapján ellenőrzött térképpont keresése</button>
          ${this.state.mapAttribution ? `<small>${escapeHtml(this.state.mapAttribution)}</small>` : ""}</div>
        <h3 class="sm-section-title">${this.sectionLabel(code, 4)}</h3>${this.yesNo(`${prefix}.sos.enabled`, "Sürgős elérhetőség beállítása", listing.sos.enabled, "Ha nincs ilyen szolgáltatása, válassza a Nem lehetőséget.")}
        ${listing.sos.enabled ? `<div class="sm-grid">
          <label class="sm-check sm-field--wide"><input type="checkbox" data-model="${prefix}.sos.allDay"${listing.sos.allDay ? " checked" : ""}>SOS 0–24, éjjel-nappal elérhető</label>
          ${this.field("Sürgős telefonszám", `${prefix}.sos.phone`, listing.sos.phone, { type: "tel" })}
          ${this.field("Sürgős e-mail", `${prefix}.sos.email`, listing.sos.email, { type: "email" })}
          ${this.field("Sürgős WhatsApp", `${prefix}.sos.whatsapp`, listing.sos.whatsapp, { type: "tel" })}
          ${this.field("Sürgős Viber", `${prefix}.sos.viber`, listing.sos.viber, { type: "tel" })}
        </div><div class="sm-decision-grid">
          ${["phone", "email", "whatsapp", "viber"].map((key) => this.yesNo(`${prefix}.sos.visibility.${key}`, `${key} nyilvános megjelenítése`, listing.sos.visibility[key], "Külön nyilvános döntés.")).join("")}
        </div>` : ""}
        <h3 class="sm-section-title">Extra szolgáltatások</h3><div class="sm-check-list">
          <label class="sm-check"><input type="checkbox" data-model="${prefix}.extras.cardPayment"${listing.extras.cardPayment ? " checked" : ""}>Bankkártyás fizetés</label>
          <label class="sm-check"><input type="checkbox" data-model="${prefix}.extras.guarantee"${listing.extras.guarantee ? " checked" : ""}>Garanciát vállalok</label>
          <label class="sm-check"><input type="checkbox" data-model="${prefix}.extras.freeSurvey"${listing.extras.freeSurvey ? " checked" : ""}>Ingyenes felmérést biztosítok</label>
        </div>
        ${this.field("Beágyazható videó URL (opcionális)", `${prefix}.embeddedVideoUrl`, listing.embeddedVideoUrl, { type: "url", wide: true, placeholder: "https://…" })}
        <h3 class="sm-section-title">${this.sectionLabel(code, 5)}</h3>
        ${this.yesNo(`${prefix}.videos.enabled`, "Videóhivatkozás megjelenítése", listing.videos.enabled, "Igen esetén adjon meg közvetlen, megnyitható videólinket. Nem esetén egyetlen videólink sem jelenik meg.")}
        ${listing.videos.enabled ? `<div class="sm-grid">${(listing.videos.urls.length ? listing.videos.urls : [""]).map((url, index) => this.field(`Videólink ${index + 1}`, `${prefix}.videos.urls.${index}`, url, { type: "url", wide: true, placeholder: "https://…" })).join("")}
          <button type="button" class="sm-btn sm-btn--quiet" data-action="add-video-url" data-country="${code}">Videólink hozzáadása</button>
        </div><p class="sm-help">Nyissa meg a videót a nyilvános platformján, majd válassza a Megosztás → Hivatkozás másolása lehetőséget.</p>` : ""}
        <h3 class="sm-section-title">${this.sectionLabel(code, 6)}</h3>${this.socialFields(listing)}
        <h3 class="sm-section-title">${this.sectionLabel(code, 7)} · ${countryByCode(code).language}</h3>
        <div class="sm-grid">${this.textarea("Rövid bemutatkozás", `${prefix}.shortBio`, listing.shortBio, 500)}
          ${this.textarea("Hosszú bemutatkozás", `${prefix}.longBio`, listing.longBio, 3000)}</div>
        <h3 class="sm-section-title">${this.sectionLabel(code, 8)}</h3>
        ${code === "HU" ? this.renderHuRegions(listing, prefix) : this.renderForeignRegions(listing, prefix)}
        <h3 class="sm-section-title">${this.sectionLabel(code, 9)}</h3>
        <p class="sm-help">Több szakmát is kijelölhet, különböző kategóriákból: a ${PLANS[this.state.draft.plan].name} csomagban legfeljebb ${PLANS[this.state.draft.plan].categories} kategóriát ezen az adatlapon. Minden kiválasztott szakmánál külön jelölje be, mely alkategóriákban vállal munkát. Egy szakma kijelölése nem jelöli ki automatikusan az összes alkategóriát.</p>
        ${this.renderCategoryList(listing)}
        <div class="sm-category-suggestion"><label class="sm-field">Hiányzó kategória javaslata
          <input class="sm-control" data-model="${prefix}.categorySuggestion" value="${attr(listing.categorySuggestion)}" maxlength="120" placeholder="Milyen szakmát hiányol?">
          <small>A javaslatot a belépett fiókhoz kapcsolva, privát e-mailben kérjük ellenőrzésre; nem adunk automatikus kategóriát a hirdetéshez.</small></label>
          <button type="button" class="sm-btn sm-btn--quiet" data-action="suggest-category"${this.state.busy ? " disabled" : ""}>Kategóriajavaslat elküldése</button></div>
        ${listing.copiedFromCountry ? `<label class="sm-check sm-truth-check"><input type="checkbox" data-model="${prefix}.translationConfirmed"${listing.translationConfirmed ? " checked" : ""}> Kézzel ellenőriztem és a helyi nyelvre javítottam a másolt szövegeket.</label>` : ""}
        <section class="sm-terms sm-listing-consents"><h3>Hirdetéshez kapcsolódó hozzájárulások</h3>
          <label class="sm-check"><input type="checkbox" data-model="${prefix}.consents.sharing"${listing.consents.sharing ? " checked" : ""}> Hozzájárulok az adatlap Szakmester.hu oldalain történő megosztásához.</label>
          <label class="sm-check"><input type="checkbox" data-model="${prefix}.consents.publication"${listing.consents.publication ? " checked" : ""}> Hozzájárulok a hirdetés nyilvánosságra hozatalához a tulajdonosi jóváhagyás után.</label>
          <label class="sm-field">Videó közösségi megosztása<select class="sm-control" data-model="${prefix}.consents.videoSocial">
            <option value="no"${listing.consents.videoSocial === "no" ? " selected" : ""}>Nem engedélyezem</option>
            <option value="with_comments"${listing.consents.videoSocial === "with_comments" ? " selected" : ""}>Engedélyezem, hozzászólásokkal</option>
            <option value="without_comments"${listing.consents.videoSocial === "without_comments" ? " selected" : ""}>Engedélyezem, hozzászólások nélkül</option>
          </select><small>A választás önmagában nem tesz közzé videót. A meglévő platformkapcsolók továbbra is külön, önkéntes engedélyek.</small></label>
        </section>
      </section>`;
    }

    renderHuRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-HU" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? " checked" : ""}>Minden magyarországi megye és Budapest</label>
        <label class="sm-check"><input type="radio" name="sm-region-HU" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? " checked" : ""}>Csak az általam kiválasztott megyék / régiók</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-category-list">${HU_REGIONS.map((region) => `<label class="sm-check sm-category-item"><input type="checkbox" data-model="${prefix}.regions" value="${attr(region)}"${listing.regions.includes(region) ? " checked" : ""}>${region}</label>`).join("")}</div>` : ""}`;
    }

    renderForeignRegions(listing, prefix) {
      return `<div class="sm-check-list"><label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="all" data-model="${prefix}.regionMode"${listing.regionMode === "all" ? " checked" : ""}>Minden általam kiszolgált régió ebben az országban</label>
        <label class="sm-check"><input type="radio" name="sm-region-${codeSafe(listing.country)}" value="selected" data-model="${prefix}.regionMode"${listing.regionMode === "selected" ? " checked" : ""}>Saját magam adom meg a régiók neveit</label></div>
        ${listing.regionMode === "selected" ? `<div class="sm-grid" style="margin-top:12px">${(listing.regions.length ? listing.regions : [""]).map((region, index) => `<div class="sm-repeat-row"><label class="sm-field">Régió / megye neve ${index + 1}<input class="sm-control" data-region-input="${listing.country}" data-index="${index}" value="${attr(region)}" placeholder="Saját megnevezés"></label>
          ${listing.regions.length > 1 ? `<button type="button" class="sm-btn sm-btn--quiet sm-btn--danger" data-action="remove-region" data-country="${listing.country}" data-index="${index}">Eltávolítás</button>` : ""}</div>`).join("")}
          <button type="button" class="sm-btn sm-btn--quiet" data-action="add-region" data-country="${listing.country}">+ Régió hozzáadása</button></div>
          <p class="sm-help">Nincs előre megadott régiólista. Írja be azokat a régióneveket, amelyeket valóban szeretne megadni.</p>` : ""}`;
    }

    renderCategoryList(listing) {
      if (this.state.categoriesState === "loading") return `<div class="sm-loading" role="status">Az élő szakmakategóriák betöltése…<div class="sm-skeleton"></div><div class="sm-skeleton"></div></div>`;
      if (this.state.categoriesState === "error") return `<div class="sm-notice sm-notice--error" role="alert">A kategóriák nem tölthetők be: ${escapeHtml(this.state.categoriesError || "szolgáltatási hiba")} <button class="sm-btn sm-btn--quiet" type="button" data-action="retry-categories">Újrapróbálom</button></div>`;
      const categories = [...this.state.categories].sort((a,b) => Number(listing.categorySlugs.includes(b.slug)) - Number(listing.categorySlugs.includes(a.slug)));
      const upgradeBanner = this.state.categoryUpgradePrompt ? `<div class="sm-notice sm-notice--error" role="alert" data-category-upgrade-prompt><strong>Ez másik csomagot igényel.</strong> A jelenlegi ${escapeHtml(PLANS[this.state.draft.plan].name)} csomag legfeljebb ${PLANS[this.state.draft.plan].categories} szakmakategóriát engedélyez (Minimalista: 3, Profi: 6, Maximalista: 12). <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="sm-btn sm-btn--primary" data-action="open-plan-upgrade">Csomagváltás megnyitása</button><button type="button" class="sm-btn sm-btn--quiet" data-action="dismiss-plan-upgrade">Maradok ennél a csomagnál</button></div></div>` : "";
      return `${upgradeBanner}<p class="sm-notice sm-notice--blue" role="status">${listing.categorySlugs.length} / ${PLANS[this.state.draft.plan].categories} kategória kiválasztva · <span data-selected-subcategories-total>${listing.subcategories.length}</span> vállalt alkategória. A kijelölt szakmák és alkategóriáik a lista elején láthatók; további szakmákat az alattuk lévő jelölőnégyzetekkel adhat hozzá.</p>
        <div class="sm-category-list">${categories.map((category) => {
        const checked = listing.categorySlugs.includes(category.slug);
        const sub = this.state.subcategories[category.slug];
        return `<label class="sm-category-item"><input type="checkbox" data-category-country="${listing.country}" data-category-slug="${attr(category.slug)}"${checked ? " checked" : ""}>${escapeHtml(category.name)}</label>
          ${checked ? `<div class="sm-subcats"><h4>${escapeHtml(category.name)} · alkategóriák</h4>
            <p class="sm-help">Csak azokat a munkákat jelölje be, amelyeket ténylegesen vállal. Nem szükséges minden alkategóriát kiválasztani.</p>
            <p class="sm-help" data-subcategory-count="${codeSafe(category.slug)}">${listing.subcategories.filter((item) => item.parentSlug === category.slug).length} vállalt alkategória kijelölve</p>
            ${!sub || sub.status === "loading" ? `<div class="sm-loading" role="status">Az alkategóriák betöltése…<div class="sm-skeleton"></div></div>`
              : sub.status === "error" ? `<div class="sm-notice sm-notice--error" role="alert">${escapeHtml(sub.message)} <button type="button" class="sm-btn sm-btn--quiet" data-action="retry-subcategories" data-slug="${attr(category.slug)}">Újrapróbálom</button></div>`
                : sub.items.length ? `<div class="sm-subcat-grid">${sub.items.map((item) => `<label class="sm-check"><input type="checkbox" data-subcategory-country="${listing.country}" data-subcategory-parent="${attr(category.slug)}" data-subcategory-slug="${attr(item.slug)}"${listing.subcategories.some((selected) => selected.parentSlug === category.slug && selected.slug === item.slug) ? " checked" : ""}>${escapeHtml(item.name)}</label>`).join("")}</div>`
                  : `<p class="sm-help">Ehhez a kategóriához jelenleg nincs élő alkategória.</p>`}
          </div>` : ""}`;
      }).join("")}</div>`;
    }

    renderMedia() {
      const photos = this.state.media.concat(this.state.localMedia);
      return `<div class="sm-notice sm-notice--blue">A ${PLANS[this.state.draft.plan].name} csomaghoz legfeljebb ${PLANS[this.state.draft.plan].photos} referenciafotó és külön egy opcionális logó adható meg. A logó nem számít bele a nyolc képbe. JPEG, PNG vagy WebP, fájlonként legfeljebb 8 MB; SVG nem engedélyezett.</div>
        <div class="sm-grid">
          <div class="sm-field sm-field--wide">Logó <span class="sm-help">Opcionális, egy fájl. Ha üresen hagyja, a szerver csak a kérelem beküldésekor készít monogramot; ez nem jelent feltöltött logót. Nyilvános megjelenéséhez a privát cégadatoknál külön hozzájárulás szükséges.</span>
            <div class="sm-upload-box"><label for="sm-upload-logo">Logófájl kiválasztása</label><input id="sm-upload-logo" data-media-file="logo" type="file" accept="image/jpeg,image/png,image/webp"></div></div>
          <div class="sm-field sm-field--wide">Munkákról készült képek <span class="sm-help">Referenciafotók: ${photos.filter((item) => item.kind === "photo").length} / ${PLANS[this.state.draft.plan].photos} · a logó külön számít</span>
            <div class="sm-upload-box"><label for="sm-upload-photo">Képek kiválasztása</label><input id="sm-upload-photo" data-media-file="photo" type="file" accept="image/jpeg,image/png,image/webp" multiple></div></div>
          <div class="sm-field sm-field--wide">Üzletfotó <span class="sm-help">Egy külön üzlet- vagy műhelyfotó; nem számít bele a referenciafotók keretébe. Ugyanaz a feltöltés több országos adatlaphoz is kiválasztható.</span>
            <div class="sm-upload-box"><label for="sm-upload-storefront">Üzletfotó kiválasztása</label><input id="sm-upload-storefront" data-media-file="storefront" type="file" accept="image/jpeg,image/png,image/webp"></div></div>
        </div>
        ${this.state.draft.listings.map((listing) => `<label class="sm-field">${escapeHtml(countryByCode(listing.country).name)} — üzletfotó<select data-model="listings.${attr(listing.country)}.storefrontMediaId"><option value="">Nincs kijelölve</option>${this.state.media.filter((item) => item.kind === "storefront").map((item) => `<option value="${attr(item.id)}"${listing.storefrontMediaId === item.id ? " selected" : ""}>${escapeHtml(item.name || "Feltöltött üzletfotó")}</option>`).join("")}</select></label>`).join("")}
        <section class="sm-notice sm-notice--blue"><h3>Saját weboldal képernyőképe — opcionális</h3><p>A fenti képkiválasztóval feltöltheti weboldala képernyőképét, majd itt kijelölheti. A kép a meglévő képkeretbe számít bele, és csak a hirdetés jóváhagyása után jelenik meg nyilvánosan.</p>
        ${this.state.draft.listings.map((listing) => `<label class="sm-field">${escapeHtml(countryByCode(listing.country).name)} — weboldal képernyőképe<select data-model="listings.${attr(listing.country)}.websiteScreenshotMediaId"><option value="">Nem jelenítek meg képernyőképet</option>${this.state.media.filter((item) => item.kind === "photo").map((item,index) => `<option value="${attr(item.id)}"${listing.websiteScreenshotMediaId === item.id ? " selected" : ""}>${escapeHtml(item.name || `Feltöltött kép ${index+1}`)}</option>`).join("")}</select></label>`).join("")}</section>
        ${photos.length ? `<div class="sm-media-grid">${photos.map((item) => `<figure class="sm-media"><img src="${attr(item.url)}" alt="${item.kind === "logo" || item.kind === "monogram" ? "Vállalkozás logója" : item.kind === "storefront" ? "Üzletfotó" : "Munkáról készült kép"}" loading="lazy"><figcaption>${item.kind === "logo" ? "Logó" : item.kind === "monogram" ? "Beküldéskor generált monogram" : item.kind === "storefront" ? "Üzletfotó" : item.name ? `Csak helyi előnézet · ${escapeHtml(item.name)}` : "Fénykép"}</figcaption>
          ${item.kind !== "monogram" ? `<button type="button" data-action="remove-media" data-id="${attr(item.id)}" data-kind="${item.kind}" aria-label="Kép eltávolítása">×</button>` : ""}</figure>`).join("")}</div>` : `<div class="sm-loading" style="margin-top:12px">Még nincs feltöltött kép. Üres logó esetén a szerver csak a beküldéskor készít monogramot.</div>`}
        ${this.state.draft.listings.map(listing=>`<label class="sm-field">${escapeHtml(countryByCode(listing.country).name)} — közösségi oldal állóképe<select data-model="listings.${attr(listing.country)}.socialPreviewMediaId"><option value="">Nincs kiválasztott állókép</option>${this.state.media.filter(item=>item.kind==="photo").map((item,index)=>`<option value="${attr(item.id)}"${listing.socialPreviewMediaId===item.id?" selected":""}>${escapeHtml(item.name||`Feltöltött kép ${index+1}`)}</option>`).join("")}</select><small>A Kapcsolatok lépésnél választott közösségi oldalhoz tartozik; egyetlen kattintható állóképként jelenik meg.</small></label>`).join("")}
        ${this.state.localMedia.length ? `<p class="sm-notice sm-notice--error">A helyi előnézeti képek nem kerülnek a piszkozatba, és bezáráskor törlődnek.</p>` : ""}
        ${this.renderVideoConsent("media")}
        <h3 class="sm-section-title">Későbbi tartalmak</h3><p class="sm-help">A közösségi képek importját vagy beágyazását nem ígérjük; tetszőleges platformtartalmat nem töltünk le. Ebben a regisztrációban nincs videógenerálás vagy promóciós publikálás.</p>`;
    }

    renderReview() {
      const draft = this.state.draft;
      const categoryName = (slug) => this.state.categories.find((item) => item.slug === slug)?.name || slug;
      return `<div class="sm-notice">A privát piszkozat mentése és a külön jelentkezés-beküldés két külön művelet. A beküldés után a tulajdonos ellenőrzi a jelentkezést. Nincs automatikus aktiválás vagy nyilvános közzététel.</div>
        ${this.state.preview ? `<div class="sm-notice sm-notice--error"><strong>Előnézeti mód:</strong> az alábbi adatok nem menthetők és nem kerülnek beküldésre. Az előnézet működésének kipróbálásához az űrlap mezői érvényesítve vannak. ${this.state.account ? "A fiókazonosítás valós, de mentés nem történik." : "Nincs bejelentkezett fiók."}</div>` : ""}
        <div class="sm-review-list">
          <section class="sm-review-block"><div class="sm-review-head"><h3>1. Vállalkozás és számlázás · privát</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="1">Szerkesztés</button></div>
            <p><strong>Vállalkozás:</strong> ${escapeHtml(draft.business.companyName || "Nincs megadva")}</p><p><strong>Hivatalos székhely:</strong> ${escapeHtml([draft.business.address, draft.business.zip, draft.business.city, draft.business.county].filter(Boolean).join(", ") || "Nincs megadva")}</p>
            <p><strong>Adószám:</strong> ${escapeHtml(draft.business.taxNumber || "Nincs megadva")} · <strong>Bejelentett cím:</strong> ${escapeHtml(draft.business.registeredAddress || "Nincs megadva")}</p>
            <p><strong>Hivatalos telefon:</strong> ${escapeHtml(draft.business.officialPhone || "Nincs megadva")} · <strong>Vállalkozási e-mail:</strong> ${escapeHtml(draft.business.email || "Nincs megadva")}</p>
            <p><strong>Kapcsolattartó:</strong> ${escapeHtml(draft.business.contactName || "Nincs megadva")} · ${escapeHtml(draft.business.contactEmail || "Nincs megadva")} · ${escapeHtml(draft.business.contactPhone || "Nincs megadva")}</p>
            <p><strong>Számlázási e-mail:</strong> ${escapeHtml(draft.business.billingEmail || "Nincs megadva")} · <strong>Valóságerősítés:</strong> ${draft.business.truthConfirmed ? "elfogadva" : "nincs elfogadva"} · <span class="sm-private-label">kizárólag privát</span></p></section>
          <section class="sm-review-block"><div class="sm-review-head"><h3>2. Csomag · ${escapeHtml(PLANS[draft.plan].price.toLocaleString("hu-HU"))} Ft / hó</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="2">Szerkesztés</button></div>
            <p><strong>${planName(draft.plan)}</strong> · ${this.state.campaign?.giftAvailable === true && draft.plan === "profi" ? `Profi ${this.state.campaign?.ownerInvitation ? 12 : 6} hónapos ajándék; csak adminisztrációs aktiválással, automatikus fizetős hosszabbítás nélkül` : "12 hónapos szokásos időtartam"} · a csomag nincs aktiválva.</p><p>${PLANS[draft.plan].categories} kategória · ${PLANS[draft.plan].countries} további országkeret · ${PLANS[draft.plan].photos} kép + opcionális logó · ${PLANS[draft.plan].socials === 1 ? "1 választott" : "valamennyi megadott"} közösségi oldal · ${PLANS[draft.plan].ownAds} saját aktív hirdetés · webshop: megvásárolt csomaghoz, főadmin által beállított 50/100/200 termékes keret; külön bérlési keret.</p></section>
          ${draft.listings.map((listing) => `<section class="sm-review-block"><div class="sm-review-head"><h3>3. ${escapeHtml(countryByCode(listing.country).name)} · nyilvános hirdetés</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-country" data-country="${listing.country}">Szerkesztés</button></div>
            <p><strong>Megjelenő név:</strong> ${escapeHtml(listing.displayName || "Nincs megadva")}</p>
            ${listing.country !== "HU" ? `<p><strong>Vállalkozási kapcsolat:</strong> ${escapeHtml(({ domestic: "Hazai vállalkozás adatai", branch: "Kirendeltség", subsidiary: "Leányvállalat", "separate-owned-company": "Külön saját vállalkozás" })[listing.businessRelationship] || "Hazai vállalkozás adatai")}${listing.foreignCompany?.companyName ? ` · ${escapeHtml(listing.foreignCompany.companyName)}` : ""}</p>` : ""}
            <p><strong>Cím:</strong> ${escapeHtml([listing.street, listing.houseNumber, listing.district, listing.zip, listing.city, listing.address].filter(Boolean).join(", ") || "Nincs megadva")}</p>
            <p><strong>Nyilvános telefonszám:</strong> ${listing.visibility.phone ? escapeHtml(listing.phones.filter(Boolean).join(", ") || "Nincs megadva") : "Nem jelenik meg"} · <strong>Nyilvános e-mail:</strong> ${listing.visibility.email ? escapeHtml(listing.publicEmail || "Nincs megadva") : "Nem jelenik meg"}</p>
            <p><strong>WhatsApp:</strong> ${listing.visibility.whatsapp ? escapeHtml(listing.whatsapp || "Nincs megadva") : "Nem jelenik meg"} · <strong>Viber:</strong> ${listing.visibility.viber ? escapeHtml(listing.viber || "Nincs megadva") : "Nem jelenik meg"} · <strong>Google-értékelés:</strong> ${listing.visibility.googleReviews ? "Igen" : "Nem"}</p>
            <p><strong>Üzenetek fogadó e-mail-címe:</strong> ${listing.messageEmail ? "megadva (privát, nem hirdetési e-mail)" : "nincs megadva"}</p>
            <p><strong>Alapítás éve:</strong> ${escapeHtml(listing.foundedYear || "Nincs megadva")} · <strong>Videólinkek:</strong> ${listing.videos.enabled ? `${listing.videos.urls.length} hivatkozás` : "Nem jelennek meg"}</p>
            <p><strong>Sürgős kapcsolat:</strong> ${listing.sos.enabled ? ["phone", "email", "whatsapp", "viber"].filter((kind) => listing.sos.visibility[kind]).join(", ") || "nincs nyilvános elérhetőség" : "nincs beállítva"}</p>
            <p><strong>Kategóriák:</strong> ${escapeHtml(listing.categorySlugs.map(categoryName).join(", ") || "Nincs kiválasztva")}</p>
            <p><strong>Vállalt alkategóriák:</strong> ${escapeHtml(listing.subcategories.map((selected) => {
              const category = this.state.categories.find((item) => item.slug === selected.parentSlug);
              const child = this.state.subcategories[selected.parentSlug]?.items.find((item) => item.slug === selected.slug);
              return `${category?.name || selected.parentSlug}: ${child?.name || selected.slug}`;
            }).join("; ") || "Nincs külön alkategória kijelölve; ez nem jelenti az összes munka vállalását.")}</p>
            <p><strong>Bemutatkozás:</strong> ${listing.shortBio.length} / 500 és ${listing.longBio.length} / 3000 karakter</p></section>`).join("")}
          <section class="sm-review-block"><div class="sm-review-head"><h3>4. Képek és videó-hozzájárulások</h3><button class="sm-btn sm-btn--quiet" type="button" data-action="edit-step" data-step="4">Szerkesztés</button></div>
            <p><strong>Feltöltött logó:</strong> ${this.state.media.some((item) => item.kind === "logo") ? "1" : "nincs"} · <strong>Fényképek:</strong> ${this.state.media.filter((item) => item.kind === "photo").length}</p>
            <p><strong>Videóközzétételi platformok:</strong> ${["facebook", "tiktok", "instagram", "youtube"].filter((name) => draft.video[name]).join(", ") || "nincs engedélyezett platform"} · <strong>Kommentek:</strong> ${draft.video.comments === "disable" ? "nélkül" : "engedélyezve"}</p>
            <p><strong>Privát videóelőnézet:</strong> ${draft.video.mediaConsent ? "engedélyezve" : "nincs engedélyezve"} · <strong>Zenei hangulat:</strong> ${escapeHtml(({
              modern_pop: "Modern pop", acoustic: "Akusztikus", jazz: "Jazz", soul: "Soul", dynamic: "Dinamikus", afro: "Afro", traditional: "Hagyományos",
            })[draft.video.musicStyle] || "Modern pop")}</p>
            <p><strong>Hozzászólási beállítás külön hozzájárulása:</strong> ${draft.video.commentConsent ? "megadva" : "nincs megadva"}</p>
            <p>Videó ebből az űrlapból nem kerül automatikusan közzétételre. <strong>Megosztás kikapcsolva:</strong> minden közösségi közzététel külön döntést igényel.</p></section>
        </div>
        ${this.state.account && this.state.account.verified && !this.state.preview
          ? `<section class="sm-private-video-link"><div><span class="sm-private-video-kicker">Privát videóműhely</span><strong>Készítsen elő egy márkázott videóelőnézetet</strong><p>A videó a fiókjában marad, amíg Ön külön nem hagyja jóvá.</p></div><a class="sm-btn" href="${attr(`${this.base}php/video/preview.php`)}">Videóelőnézet megnyitása</a></section>`
          : ""}
        <p class="sm-footnote">A belépési adatok nem szerepelnek a piszkozatban. Nincs helyi tárhelybe írás; a piszkozat csak a szerverre menthető bejelentkezett, megerősített fiókkal.</p>`;
    }

    renderFooter() {
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "reset-sent") return "";
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "reset-wait") return "";
      if (this.state.step === 0 && !this.state.preview && this.state.authMode === "register" && !this.state.token && this.state.emailSent) return "";
      const backButton = this.state.step > (this.state.preview ? 1 : 0)
        ? `<button type="button" class="sm-btn sm-btn--secondary" data-action="back">Vissza</button>` : `<span></span>`;
      let label = "Tovább";
      if (this.state.step === 1) label = this.state.preview ? "Tovább mentés nélkül" : "Mentés és tovább";
      if (this.state.step === 0 && !this.state.preview) {
        if (this.state.authMode === "login") label = "Belépés";
        else if (this.state.authMode === "reset-request") label = "Jelszó-visszaállító link kérése";
        else if (this.state.authMode === "reset-confirm") label = "Kérelem megerősítése";
        else if (this.state.authMode === "reset") label = "Jelszó módosítása";
        else label = this.state.token ? "Fiók létrehozása" : "Ellenőrző link kérése";
      }
      if (this.state.step === 5) label = this.state.preview ? "Előnézet lezárása" : "Privát piszkozat mentése";
      const application = this.state.application;
      const canResubmit = application?.status === "rejected";
      return `<div class="sm-footer-actions">${backButton}
        ${[3,4].includes(this.state.step) && !this.state.preview ? `<button class="sm-btn sm-btn--secondary" type="button" data-action="save-progress"${this.state.busy ? " disabled" : ""}>Piszkozat mentése</button>` : ""}
        ${this.state.step === 5 && this.state.preview
          ? `<button type="button" class="sm-btn" data-action="exit-preview">Előnézet lezárása</button>`
          : this.state.step === 5
            ? `<div class="sm-final-actions"><button class="sm-btn sm-btn--secondary" type="submit"${this.state.busy ? " disabled" : ""}>${this.state.busy ? "Mentés…" : label}</button>
              <button class="sm-btn" type="button" data-action="submit-application"${this.state.busy || ["pending", "suspended", "excluded"].includes(application?.status) || application?.reviewPending === true ? " disabled" : ""}>${this.state.busy ? "Beküldés…" : application?.status === "approved" ? "Módosítás küldése ellenőrzésre" : canResubmit ? "Javítások újbóli beküldése" : "Jelentkezés beküldése ellenőrzésre"}</button>
              <small>A beküldés nem aktivál csomagot. Jóváhagyásról külön értesítést kap.</small></div>`
            : `<button class="sm-btn" type="submit"${this.state.busy ? " disabled" : ""}>${this.state.busy ? "Feldolgozás…" : label}</button>`}
      </div>`;
    }

    renderApplicationStatus() {
      const app = this.state.application;
      if (!app || typeof app !== "object") return "";
      const labels = { pending: "Tulajdonosi ellenőrzésre vár", rejected: "Javítás szükséges · újraküldhető", approved: "Jóváhagyva", suspended: "Felfüggesztve", excluded: "Kizárva" };
      const fields = normalizeFieldErrors(app.fields);
      const pkg = app.package && typeof app.package === "object" ? app.package : null;
      return `<section class="sm-application-status" aria-label="Jelentkezés állapota">
        <div><span class="sm-kicker">Jelentkezés állapota</span><h2>${escapeHtml(labels[app.status] || "Jelentkezés")}</h2></div>
        ${app.status === "pending" ? `<p>A jelentkezést a tulajdonos vizsgálja át. A csomag és a nyilvános adatlap még nem aktív.</p>` : ""}
        ${app.status === "approved" && app.reviewPending === true ? `<p>Frissített adatok várnak tulajdonosi elfogadásra. Az eredetileg jóváhagyott hirdetés továbbra is nyilvános változatként marad érvényben.</p>` : ""}
        ${app.status === "rejected" ? `<p><strong>Indok:</strong> ${escapeHtml(app.reason || "A tulajdonos javítást kért.")}</p>
          ${fields.length ? `<div><strong>Érintett mezők és teendők</strong><ul>${fields.map((item) => `<li>${escapeHtml(typeof item === "string" ? item : `${item.field || item.path || "Mező"}: ${item.message || item.error || ""}`)}</li>`).join("")}</ul></div>` : ""}
          ${app.note ? `<p><strong>További megjegyzés:</strong> ${escapeHtml(app.note)}</p>` : ""}
          <p>Javítsa az adatokat, mentse a piszkozatot, majd küldje be újra. Az újraküldés ismét tulajdonosi ellenőrzésre kerül.</p>` : ""}
        ${app.status === "approved" ? `<div class="sm-approval-facts">
          ${app.registrationNumber ? `<p><strong>Regisztrációs szám:</strong> <code>${escapeHtml(app.registrationNumber)}</code></p>` : ""}
          ${pkg ? `<p><strong>Jóváhagyott csomag:</strong> ${escapeHtml(planName(pkg.tier))} · <strong>érvényesség:</strong> ${escapeHtml(pkg.startsAt || "—")} – ${escapeHtml(pkg.endsAt || "—")}</p>` : ""}
          <p>A nyilvános adatlap csak a külön jóváhagyott adatokból készül.</p></div>` : ""}
        ${["suspended", "excluded"].includes(app.status) ? `<p><strong>Indok:</strong> ${escapeHtml(app.reason || "Nincs megadva")}</p>${app.note ? `<p>${escapeHtml(app.note)}</p>` : ""}` : ""}
      </section>`;
    }

    renderCampaignNotice() {
      if (this.state.campaign?.ownerInvitation === true) return `<div class="sm-notice sm-notice--blue"><strong>Tulajdonosi meghívó: 1 év ajándék Profi</strong><p>12 hónap a jóváhagyott aktiválás napjától, automatikus fizetős hosszabbítás nélkül.</p></div>`;
      const campaign = this.state.campaign;
      if (!campaign || typeof campaign !== "object" || campaign.giftAvailable !== true) return "";
      const country = countryByCode(campaign.country || "HU");
      return `<div class="sm-notice sm-notice--blue"><strong>${escapeHtml(country.name)} · ajándék Profi program</strong>
        <p>6 hónap az aktiválás napjától. A keret csak jóváhagyáskor csökken; a beküldött vagy függőben lévő kérelem nem foglal helyet.</p>
        ${Number.isFinite(Number(campaign.remaining)) ? `<p class="sm-campaign-remaining">Jelzett fennmaradó keret: ${escapeHtml(campaign.remaining)}</p>` : ""}
        <p>Az aktiválást követő lejárat előtt 14 nappal e-mailes értesítés érkezik.</p></div>`;
    }

    brandMark() {
      const host = window.location.hostname.toLowerCase();
      const brands = [
        ["mojmajstor.eu", "MOJMAJSTOR"], ["fachmeister.eu", "FACHMEISTER"],
        ["werkbijons.eu", "WERKBIJONS"], ["masterbun.ro", "MASTERBUN"],
        ["dobrymistrz.pl", "DOBRYMISTRZ"], ["szakmester.hu", "SZAKMESTER"],
      ];
      const mark = brands.find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] || "SZAKMESTER";
      return `${escapeHtml(mark)}<sup>®</sup>`;
    }
  }

  function planName(plan) { return PLANS[plan]?.name || PLANS.minimalista.name; }
  function codeSafe(value) { return String(value).replace(/[^A-Za-z0-9_-]/g, ""); }
  function normalizeFieldErrors(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value.trim()) return value.split(/\n+/).map((message) => message.trim()).filter(Boolean);
    if (value && typeof value === "object") return Object.entries(value).map(([field, message]) => ({ field, message: String(message) }));
    return [];
  }
  function parseNotBefore(value) {
    const text = String(value || "");
    if (/^\d{10,13}$/.test(text)) {
      const numeric = Number(text);
      return numeric < 1e12 ? numeric * 1000 : numeric;
    }
    return Date.parse(text);
  }

  if (!customElements.get("szakmester-registration-form")) {
    customElements.define("szakmester-registration-form", SzakmesterRegistrationForm);
  }
})();