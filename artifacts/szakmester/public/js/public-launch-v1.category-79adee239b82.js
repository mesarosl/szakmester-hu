/* email-registration-open:start */
/* Owner-approved email signup. Original menus and non-registration routes stay intact. */
(() => {
  const hosts={"szakmester.hu":"hu","masterbun.ro":"ro","dobrymistrz.pl":"pl","werkbijons.eu":"nl","fachmeister.eu":"at","mojmajstor.eu":"hr"};
  const actualHost=window.__HU_COPY_LOCATION__.hostname.replace(/^www\./,"");
  const artifactHosts={szakmester:"szakmester.hu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",werkbijons:"werkbijons.eu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu"};
  const artifact=window.__HU_COPY_LOCATION__.pathname.split("/")[1];
  const preview=!hosts[actualHost]&&/\.replit\.dev$/i.test(window.__HU_COPY_LOCATION__.hostname)&&!!artifactHosts[artifact];
  const host=hosts[actualHost]?actualHost:preview?artifactHosts[artifact]:actualHost;
  if(!hosts[host]||window.EmailRegistrationOpen)return;
  window.EmailRegistrationOpen=true;
  const marketPrefixes={at:"/at",de:"/de",hr:"/hrvatska",si:"/slovenija",rs:"/srbija",ba:"/bosna",me:"/crna-gora",mk:"/makedonija"};
  const slugs={
    master:["master","mester","handwerker","meserias","fachowiec","vakman","majstor"],
    worker:["worker","munkas","munkakereso","munkavallalo","arbeiter","arbeitssuchender","arbeitssuchende","arbeitnehmer","bewerber","lucrator","candidat","angajat","pracownik","kandydat","werkzoekende","werknemer","radnik","trazitelj-posla","trazilac-posla","iskalec","delavec","радник","барач","барател-на-работа"],
    megrendelo:["megrendelo","auftraggeber","arbeitgeber","client","angajator","zlecajacy","zleceniodawca","pracodawca","opdrachtgever","klant","narudzba","narucilac","narucitelj","poslodavac","narocnik","наручилац","нарачател"],
    advertiser:["advertiser","reklamozo","werbekunde","publicitate","reklamodawca","adverteerder","oglasivac"]
  };
  function target(value){
    const url=new URL(value,window.__HU_COPY_LOCATION__.href);
    if(url.hostname.replace(/^www\./,"")!==host&&!(preview&&url.origin===window.__HU_COPY_LOCATION__.origin))return null;
    // Keep the original detailed master/profile/package workflow reachable.
    // This does not bypass that workflow's existing server permissions.
    if(url.searchParams.get("view")==="details"
      ||new URLSearchParams(url.hash.split("?")[1]||"").get("view")==="details")return null;
    const pathname=preview?url.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):url.pathname;
    if(pathname==="/registration.php")return new URL("/registration.php"+url.search,"https://www."+host).href;
    const route=(url.hash.startsWith("#/")?url.hash.slice(1):pathname).split("?")[0].replace(/\/+$/,"");
    if(!/(?:^|\/)(?:regisztracio|registrierung|inregistrare|rejestracja|registratie|registracija|регистрација|регистрация)(?:\/|$)/i.test(route))return null;
    let country=hosts[host];
    for(const [key,prefix] of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
    const tail=route.split("/").filter(Boolean).pop();
    const role=Object.keys(slugs).find(key=>slugs[key].includes(tail))||"master";
    const out=new URL("/registration.php","https://www."+host);
    out.searchParams.set("country",country);out.searchParams.set("role",role);
    const script=url.searchParams.get("script")||new URLSearchParams(url.hash.split("?")[1]||"").get("script");
    if(script==="cyr")out.searchParams.set("script","cyr");
    return out.href;
  }
  const registrationWord=/(?:regisztr|registr|rejestr|inreg|регистраци)/i;
  function registrationGroup(link){
    for(let node=link.parentElement,depth=0;node&&depth<5;node=node.parentElement,depth++){
      if(node.matches("header,footer,main,body"))break;
      const trigger=node.querySelector(":scope > button,:scope > summary,:scope > h3,:scope > h4,:scope > [role=button]");
      if(trigger&&registrationWord.test(trigger.textContent))return trigger;
    }
    return null;
  }
  function linkTarget(link){
    const direct=target(link.href),group=registrationGroup(link);
    if(!group)return direct;
    const url=new URL(link.href,window.__HU_COPY_LOCATION__.href);
    if(url.searchParams.get("view")==="details"
      ||new URLSearchParams(url.hash.split("?")[1]||"").get("view")==="details")return null;
    if(url.hostname.replace(/^www\./,"")!==host&&!(preview&&url.origin===window.__HU_COPY_LOCATION__.origin))return null;
    const pathname=preview?url.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):url.pathname;
    const route=url.hash.startsWith("#/")?url.hash.slice(1):pathname;
    let country=hosts[host];
    for(const[key,prefix]of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
    const label=link.textContent.toLowerCase();
    const role=/arbeitssuch|suche.*arbeit|munkakeres|werkzoek|zoek.*werk|pracownik|szukam.*prac|lucrator|caut.*(?:munc|lucr)|radni|delav|tr[aă][žz].*pos|i[sš][cč]em.*delo|iskal|тражим.*пос|барам.*работа|барател/.test(label)?"worker"
      :/auftrag|opdracht|megrendel|zlec|client|naruc|naruč|naroc|naroč|poslod|tr[aă][žz].*majst|i[sš][cč]em.*mojstr|zoek.*vakman|szukam.*fach|caut.*meser|тражим.*мајст|барам.*мајст|послода|работода/.test(label)?"megrendelo"
      :/werbekund|adverteerd|rekl[aá]mo|ogla[sš]iv|огласува|оглаш/.test(label)?"advertiser":direct?new URL(direct).searchParams.get("role")||"master"
        :/arbeitssuch|arbeitssuche/.test(route)?"worker":/auftrag/.test(route)?"megrendelo":"master";
    if(direct){
      const out=new URL(direct);out.searchParams.set("role",role);return out.href;
    }
    const out=new URL("/registration.php","https://www."+host);
    out.searchParams.set("country",country);out.searchParams.set("role",role);
    const script=url.searchParams.get("script")||new URLSearchParams(url.hash.split("?")[1]||"").get("script");
    if(script==="cyr")out.searchParams.set("script","cyr");
    return out.href;
  }
  document.addEventListener("click",event=>{
    const link=event.target.closest?.("a[href]");
    if(!link){
      const control=event.target.closest?.("button,[role=button]");
      if(!control||control.hasAttribute("aria-expanded")||control.hasAttribute("aria-controls")
        ||control.closest("nav[aria-label*=admin],[data-admin-panel],[data-email-registration]"))return;
      const label=control.textContent.trim();
      const registrationMode=control.getAttribute("data-auth-mode")==="register"
        ||(control.getAttribute("data-action")==="auth-mode"&&control.getAttribute("data-mode")==="register");
      if(!registrationMode&&!/(?:regisztr|registr|rejestr|inreg|регистраци)/i.test(label))return;
      const url=new URL("/registration.php","https://www."+host);
      let country=hosts[host];
       const route=(window.__HU_COPY_LOCATION__.hash.startsWith("#/")?window.__HU_COPY_LOCATION__.hash.slice(1):preview?window.__HU_COPY_LOCATION__.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):window.__HU_COPY_LOCATION__.pathname).split("?")[0].replace(/\/+$/,"");
       for(const[key,prefix]of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
      url.searchParams.set("country",country);
       const script=new URLSearchParams(window.__HU_COPY_LOCATION__.search||"").get("script")||new URLSearchParams(window.__HU_COPY_LOCATION__.hash.split("?")[1]||"").get("script");
       if(script==="cyr")url.searchParams.set("script","cyr");
      event.preventDefault();event.stopImmediatePropagation();
      if(preview)window.open(url.href,"_blank","noopener");else window.__HU_COPY_LOCATION__.assign(url.href);return;
    }
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||link.target==="_blank")return;
    const next=linkTarget(link);
    if(next){event.preventDefault();event.stopImmediatePropagation();if(preview)window.open(next,"_blank","noopener");else window.__HU_COPY_LOCATION__.assign(next);}
  },true);
  const current=target(window.__HU_COPY_LOCATION__.href);if(current&&!preview)window.__HU_COPY_LOCATION__.replace(current);
  function openingCaption(trigger){
    const basic={"szakmester.hu":"E-mailes regisztráció","masterbun.ro":"Înregistrare prin e-mail","dobrymistrz.pl":"Rejestracja przez e-mail","werkbijons.eu":"Registratie via e-mail","fachmeister.eu":"Registrierung per E-Mail"};
    if(basic[host])return basic[host];
    if(/[А-Яа-яЃѓЌќЈј]/u.test(trigger.textContent))return document.documentElement.lang.startsWith("mk")?"Регистрација преку е-пошта":"Регистрација путем е-поште";
    return document.documentElement.lang.startsWith("sl")?"Registracija po e-pošti":"Registracija putem e-pošte";
  }
  function cleanRegistrationGroup(trigger){
    const caption=openingCaption(trigger),scope=trigger.parentElement;
    const paused=/szünet|paus|pauz|suspend|wstrzym|curând|binnenkort|čekanju|cekanju|чекању|пауз|nije dostupna|није доступна/i;
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const text=walker.currentNode;
      if(!paused.test(text.nodeValue))continue;
      text.nodeValue=text.nodeValue
        .replace(/registracija trenutno nije dostupna|регистрација тренутно није доступна|Derzeit pausiert\s*[·–—-]?\s*Informationen/giu,caption)
        .replace(/\s*\([^)]*(?:szünet|paus|pauz|suspend|wstrzym|curând|binnenkort|čekanju|cekanju|чекању|пауз)[^)]*\)/giu,"")
        .replace(/(?:Derzeit\s+)?(?:pausiert|pauzirano|паузирано|gepauzeerd|szünetel|suspendată|wstrzymana|paused)/giu,"")
        .replace(/^[\s·–—-]+|[\s·–—-]+$/g,"");
    }
    for(const element of scope.querySelectorAll("[aria-label],[title]"))for(const attribute of["aria-label","title"]){
      const value=element.getAttribute(attribute);if(value&&paused.test(value))element.setAttribute(attribute,caption);
    }
  }
  function addAdvertiserLink(){
    const links=[...document.querySelectorAll("a[href]")].filter(a=>linkTarget(a));
    for(const link of links){
      const trigger=registrationGroup(link);
      if(trigger)cleanRegistrationGroup(trigger);
      link.href=linkTarget(link);
      if(preview){link.target="_blank";link.rel="noopener";}
    }
    // A fourth role is available on the account page without replacing site navigation.
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addAdvertiserLink);else addAdvertiserLink();
  const observe=()=>{
    const observer=new MutationObserver(addAdvertiserLink);
    observer.observe(document.body,{childList:true,subtree:true});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",observe);else observe();
})();

/* email-registration-open:end */
/* Published build injects the shared, locally translated copy below. */
(function () {
  'use strict';
  var marketing = {"hu":{"notice":"A szakmester.hu élesben működik, a regisztráció nyitva áll. A nyilvános profilok és hirdetések adminisztrátori jóváhagyás után jelennek meg.","general":"Ismerje meg a szakmákat, a helyi lehetőségeket és a platform szolgáltatásait.","worker":"Mutassa be tapasztalatát és elképzeléseit: a munkakeresői hirdetés és a munkakeresés díjmentes.","master":"A részletes szakmai adatlap segít bemutatni tudását és szolgáltatásait a megrendelőknek.","jobs":"A részletes feladatleírás és a helyszín segít megtalálni a munkához illő szakembert.","registration":"E-mailes regisztráció","title":"Regisztrációs kód","intro":"A regisztráció folytatásához érvényes regisztrációs kód szükséges.","label":"Adja meg a regisztrációs kódot","submit":"Kód ellenőrzése","error":"A megadott kód nem érvényes. A regisztráció nem folytatható.","unavailable":"A kódot nem sikerült ellenőrizni. A regisztráció nem folytatható.","close":"Vissza a böngészéshez","description":"Szakmák, helyi szakemberek, munkabörze és díjmentes munkakeresői lehetőségek."},"de":{"notice":"Wir starten im November. Die Registrierung per E-Mail ist geöffnet; öffentliche Profile und Anzeigen benötigen eine gesonderte Freigabe.","general":"Entdecken Sie Berufe, lokale Möglichkeiten und die Leistungen der Plattform.","worker":"Stellen Sie Ihre Erfahrung vor: Stellengesuche und die Arbeitssuche sind kostenlos.","master":"Ein ausführliches Fachprofil stellt Ihr Können und Ihre Leistungen vor.","jobs":"Eine genaue Aufgabenbeschreibung und der Standort helfen bei der Auswahl des passenden Fachbetriebs.","registration":"Registrierung per E-Mail","title":"Registrierungscode","intro":"Für die Registrierung ist ein gültiger Registrierungscode erforderlich.","label":"Registrierungscode eingeben","submit":"Code prüfen","error":"Dieser Code ist ungültig. Die Registrierung kann nicht fortgesetzt werden.","unavailable":"Der Code konnte nicht geprüft werden. Die Registrierung kann nicht fortgesetzt werden.","close":"Weiter stöbern","description":"Berufe, lokale Fachbetriebe, Aufträge und kostenlose Möglichkeiten für Arbeitssuchende."},"hr":{"notice":"Počinjemo u studenome. Registracija e-poštom je otvorena; javni profili i oglasi zahtijevaju zasebno odobrenje.","general":"Upoznajte zanimanja, lokalne mogućnosti i usluge platforme.","worker":"Predstavite svoje iskustvo: oglas tražitelja posla i traženje posla su besplatni.","master":"Detaljan stručni profil predstavlja vaše vještine i usluge.","jobs":"Detaljan opis zadatka i lokacija pomažu u odabiru odgovarajućeg majstora.","registration":"Registracija e-poštom","title":"Registracijski kod","intro":"Za nastavak registracije potreban je važeći registracijski kod.","label":"Unesite registracijski kod","submit":"Provjeri kod","error":"Kod nije važeći. Registracija se ne može nastaviti.","unavailable":"Kod nije moguće provjeriti. Registracija se ne može nastaviti.","close":"Natrag na pregledavanje","description":"Zanimanja, lokalni majstori, poslovi i besplatne mogućnosti za tražitelje posla."},"sr":{"notice":"Počinjemo u novembru. Registracija putem e-pošte je otvorena; javni profili i oglasi zahtevaju posebno odobrenje.","general":"Upoznajte zanimanja, lokalne mogućnosti i usluge platforme.","worker":"Predstavite svoje iskustvo: oglas tražioca posla i traženje posla su besplatni.","master":"Detaljan stručni profil predstavlja vaše veštine i usluge.","jobs":"Detaljan opis zadatka i lokacija pomažu u izboru odgovarajućeg majstora.","registration":"Registracija e-poštom","title":"Registracioni kod","intro":"Za nastavak registracije potreban je važeći registracioni kod.","label":"Unesite registracioni kod","submit":"Proveri kod","error":"Kod nije važeći. Registracija se ne može nastaviti.","unavailable":"Kod nije moguće proveriti. Registracija se ne može nastaviti.","close":"Nazad na pregledanje","description":"Zanimanja, lokalni majstori, poslovi i besplatne mogućnosti za tražioce posla."},"sr-Cyrl":{"notice":"Почињемо у новембру. Регистрација путем е-поште је отворена; јавни профили и огласи захтевају посебно одобрење.","general":"Упознајте занимања, локалне могућности и услуге платформе.","worker":"Представите своје искуство: оглас тражиоца посла и тражење посла су бесплатни.","master":"Детаљан стручни профил представља ваше вештине и услуге.","jobs":"Детаљан опис задатка и локација помажу у избору одговарајућег мајстора.","registration":"Регистрација путем е-поште","title":"Регистрациони код","intro":"За наставак регистрације потребан је важећи регистрациони код.","label":"Унесите регистрациони код","submit":"Провери код","error":"Код није важећи. Регистрација се не може наставити.","unavailable":"Код није могуће проверити. Регистрација се не може наставити.","close":"Назад на прегледање","description":"Занимања, локални мајстори, послови и бесплатне могућности за тражиоце посла."},"nl":{"notice":"We starten in november. Registratie via e-mail is beschikbaar; openbare profielen en advertenties vereisen afzonderlijke goedkeuring.","general":"Ontdek beroepen, lokale mogelijkheden en de diensten van het platform.","worker":"Presenteer uw ervaring: een werkzoekendenadvertentie en werk zoeken zijn gratis.","master":"Een uitgebreid vakprofiel laat uw vaardigheden en diensten zien.","jobs":"Een duidelijke opdrachtomschrijving en locatie helpen bij het vinden van de juiste vakman.","registration":"Registratie via e-mail","title":"Registratiecode","intro":"Voor registratie is een geldige registratiecode nodig.","label":"Voer de registratiecode in","submit":"Code controleren","error":"Deze code is ongeldig. De registratie kan niet doorgaan.","unavailable":"De code kon niet worden gecontroleerd. De registratie kan niet doorgaan.","close":"Verder bekijken","description":"Beroepen, lokale vakmensen, opdrachten en gratis mogelijkheden voor werkzoekenden."},"ro":{"notice":"Începem în noiembrie. Înregistrarea prin e-mail este disponibilă; profilurile și anunțurile publice necesită aprobare separată.","general":"Descoperiți meserii, oportunități locale și serviciile platformei.","worker":"Prezentați-vă experiența: anunțul persoanei în căutarea unui loc de muncă și căutarea sunt gratuite.","master":"Un profil profesional detaliat vă prezintă competențele și serviciile.","jobs":"O descriere detaliată a lucrării și localitatea ajută la alegerea meseriașului potrivit.","registration":"Înregistrare prin e-mail","title":"Cod de înregistrare","intro":"Pentru înregistrare este necesar un cod de înregistrare valid.","label":"Introduceți codul de înregistrare","submit":"Verifică codul","error":"Codul nu este valid. Înregistrarea nu poate continua.","unavailable":"Codul nu a putut fi verificat. Înregistrarea nu poate continua.","close":"Înapoi la navigare","description":"Meserii, meseriași locali, lucrări și oportunități gratuite pentru persoanele în căutarea unui loc de muncă."},"pl":{"notice":"Zaczynamy w listopadzie. Rejestracja przez e-mail jest dostępna; publiczne profile i ogłoszenia wymagają osobnego zatwierdzenia.","general":"Poznaj zawody, lokalne możliwości i usługi platformy.","worker":"Przedstaw swoje doświadczenie: ogłoszenie osoby szukającej pracy i poszukiwanie pracy są bezpłatne.","master":"Szczegółowy profil zawodowy przedstawia Twoje umiejętności i usługi.","jobs":"Dokładny opis zlecenia i lokalizacja pomagają wybrać odpowiedniego fachowca.","registration":"Rejestracja przez e-mail","title":"Kod rejestracyjny","intro":"Do rejestracji potrzebny jest ważny kod rejestracyjny.","label":"Wpisz kod rejestracyjny","submit":"Sprawdź kod","error":"Kod jest nieprawidłowy. Nie można kontynuować rejestracji.","unavailable":"Nie udało się sprawdzić kodu. Nie można kontynuować rejestracji.","close":"Wróć do przeglądania","description":"Zawody, lokalni fachowcy, zlecenia i bezpłatne możliwości dla osób szukających pracy."},"it":{"notice":"Iniziamo a novembre. Fino ad allora la registrazione è sospesa. Vi chiediamo ancora un po’ di pazienza.","general":"Scopri mestieri, opportunità locali e servizi della piattaforma.","worker":"Presenta la tua esperienza: l’annuncio e la ricerca di lavoro sono gratuiti.","master":"Un profilo professionale dettagliato presenta le tue competenze e i tuoi servizi.","jobs":"Una descrizione dettagliata e la località aiutano a trovare il professionista adatto.","registration":"Registrazione con codice di accesso","title":"Codice di registrazione","intro":"Per registrarti occorre un codice di registrazione valido.","label":"Inserisci il codice di registrazione","submit":"Verifica codice","error":"Il codice non è valido. La registrazione non può proseguire.","unavailable":"Non è stato possibile verificare il codice. La registrazione non può proseguire.","close":"Torna a navigare","description":"Mestieri, professionisti locali, incarichi e opportunità gratuite per chi cerca lavoro."}};
  var pause = /(?:szünetel|szüneteltetés|regisztráció.{0,30}szünet|nyilvános.{0,80}nem (?:fogad|érhet)|regisztráció.{0,60}nem fogad|hirdetés.{0,80}nem (?:fogad|érhet)|november.{0,70}(?:fogad|kezd|indul)|(?:registration|Registrierung|Registratie|rejestracj|Înregistr|înregistr|registrazion|Registracija|prijav|регистрац).{0,80}(?:paus|suspend|wstrzym|gesperrt|sospes|čekanju|чекању)|(?:nyilvános|public|öffentlic|publieke|publiczn|javna|javno|јавн).{0,80}(?:paus|suspend|gesperrt|wstrzym|sospes|obustav|przerwa)|(?:Ab November|Vanaf november|Din noiembrie|Od listopada|Da novembre|Od studenoga|Od novembra|Од новембра))/i;
  var cleanText = function cleanText(value, locale = "hu") {
  const copy = marketing[locale] || marketing.hu;
  if (!pause.test(value)) return value;
  if (/^[\s\S]*(?:Belépés|Anmelden|Logowanie)\s*[–-]\s*(?:szünetel|pausiert|wstrzym)/i.test(value))
    return value.replace(/\s*[–-]\s*(?:szünetel|pausiert|wstrzym\w*)/i, "");
  if (/^\s*(?:Regisztráció|Profilok|Beküldés|Munkahirdetés-feladás).{0,25}(?:szünetel|szünetelő)\s*$/i.test(value))
    return copy.registration;
  return value.split(/(?<=[.!?])\s+/).map(sentence => {
    if (!pause.test(sentence)) return sentence;
    // Keep clearly labelled illustrative adverts; never imply real applicants.
    if (/bemutató hirdetés/i.test(sentence)) return "Bemutató hirdetés: ez a kártya a hirdetések megjelenését szemlélteti.";
    if (/regisztráció|registration|Registrierung|registratie|rejestracj|înregistr|registrazion|registracija|регистрац/i.test(sentence)) return copy.registration + ".";
    if (/munkakeres|álláskeres|Arbeitssuch|werkzoek|szukając|căutarea unui loc|tražitel|tražioc|тражио/i.test(sentence)) return copy.worker;
    if (/munkabör|munkafeladat|feladatfeladás|munkahirdetés|megrendelő|Auftrag|opdracht|zleceni|lucrări|burza/i.test(sentence)) return copy.jobs;
    if (/mesterprofil|szakember|szakmai|Fachprofil|vakprofiel|profil zawodowy/i.test(sentence)) return copy.master;
    return copy.general;
  }).join(" ");
};
  var script = document.currentScript;
  var base = script ? new URL('../', script.src) : new URL('./', document.baseURI);
  var endpoint = new URL('php/registration-access.php', base);
  // HU is open. Keep the former prelaunch gate only on unchanged sister sites.
  var huRegistrationOpen = /^(?:www\.)?szakmester\.hu$/i.test(window.__HU_COPY_LOCATION__.hostname) ||
    base.pathname === '/szakmester/';
  var queued = false;
  var modal = null;
  var previousFocus = null;
  var registrationPath = /(?:regisztraci[oó]|registrierung|registratie|registracija|registraci[jy]|registrazione|inregistrare|rejestracja|signup|register|регистраци|munkakereso-jelentkezes\.php|account-jelentkezes\.php)/i;

  function locale() {
    var lang = document.documentElement.lang || 'hu';
    var route = window.__HU_COPY_LOCATION__.hash || window.__HU_COPY_LOCATION__.pathname;
    if (/\/sr(?:\/|$)/i.test(route)) return /sr-Cyrl/i.test(lang) ? 'sr-Cyrl' : 'sr';
    if (/\/hr(?:\/|$)/i.test(route)) return 'hr';
    return marketing[lang] ? lang : marketing[lang.split('-')[0]] ? lang.split('-')[0] : 'hu';
  }
  function copy() {
    var context = window.CountryRegistrationContext && window.CountryRegistrationContext.resolve(window.__HU_COPY_LOCATION__, base);
    var local = context && window.CountryRegistrationGateCopy && window.CountryRegistrationGateCopy[context.locale];
    return local ? Object.assign({}, marketing[locale()], local) : marketing[locale()];
  }
  function isRegistrationRoute() {
    if (huRegistrationOpen) return false;
    var route = (window.__HU_COPY_LOCATION__.hash.indexOf('#/') === 0 ? window.__HU_COPY_LOCATION__.hash.slice(1) : window.__HU_COPY_LOCATION__.pathname);
    try { route = decodeURIComponent(route); } catch (_) {}
    return registrationPath.test(route) && !/[?&](?:mode|action)=login(?:&|$)/i.test(route + window.__HU_COPY_LOCATION__.search);
  }
  function element(tag, text) {
    var item = document.createElement(tag);
    if (text) item.textContent = text;
    return item;
  }
  function makeGate(dialog) {
    var c = copy();
    var root = element(dialog ? 'dialog' : 'section');
    root.className = 'registration-access-gate';
    root.setAttribute('data-registration-access-gate', '');
    var heading = element(dialog ? 'h2' : 'h1', c.title);
    heading.id = dialog ? 'registration-access-modal-heading' : 'registration-access-heading';
    root.setAttribute('aria-labelledby', heading.id);
    root.appendChild(heading);
    root.appendChild(element('p', c.intro));
    var form = element('form');
    var input = element('input');
    input.id = dialog ? 'registration-access-modal-code' : 'registration-access-code';
    input.name = 'registrationCode';
    input.type = 'text';
    input.required = true;
    input.maxLength = 128;
    input.autocomplete = 'off';
    input.spellcheck = false;
    var label = element('label', c.label);
    label.htmlFor = input.id;
    form.appendChild(label);
    form.appendChild(input);
    var submit = element('button', c.submit);
    submit.type = 'submit';
    form.appendChild(submit);
    var error = element('p');
    error.setAttribute('role', 'alert');
    error.setAttribute('aria-live', 'assertive');
    root.appendChild(form);
    root.appendChild(error);
    var back = element(dialog ? 'button' : 'a', c.close);
    back.className = 'registration-access-back';
    if (dialog) {
      back.type = 'button';
      back.addEventListener('click', function () { root.close(); });
      root.addEventListener('close', function () {
        input.value = '';
        if (previousFocus && previousFocus.isConnected) previousFocus.focus();
        previousFocus = null;
      });
    } else back.href = base.pathname + (window.__HU_COPY_LOCATION__.hash.indexOf('#/') === 0 ? '#/' : '');
    root.appendChild(back);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (submit.disabled || !form.reportValidity()) return;
      submit.disabled = true;
      error.textContent = '';
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 10000);
      fetch(endpoint.href, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationCode: input.value })
      }).then(function (response) {
        // No success path: no codes have been issued.
        error.textContent = response.status === 403 ? copy().error : copy().unavailable;
      }).catch(function () { error.textContent = copy().unavailable; }).finally(function () {
        clearTimeout(timeout);
        submit.disabled = false;
      });
    });
    return root;
  }
  function openGate() {
    previousFocus = document.activeElement;
    if (modal) modal.remove();
    modal = makeGate(true);
    document.body.appendChild(modal);
    modal.showModal();
    modal.querySelector('input').focus();
  }
  function sanitize(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent || parent.closest('script, style, textarea, [data-registration-access-gate], [data-country-registration-page], [data-public-start-info], [data-demo-notice]'))
          return NodeFilter.FILTER_REJECT;
        return (pause.test(node.nodeValue) || (huRegistrationOpen && /^\s*A regisztráció átmenetileg\s*\.?\s*$/i.test(node.nodeValue))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var items = [];
    while (walker.nextNode()) items.push(walker.currentNode);
    items.forEach(function (item) {
      var cleaned = huRegistrationOpen && /^\s*A regisztráció átmenetileg\s*\.?\s*$/i.test(item.nodeValue)
        ? copy().registration : cleanText(item.nodeValue, locale());
      if (cleaned !== item.nodeValue) item.nodeValue = cleaned;
    });
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(function (meta) {
      if (pause.test(meta.content)) meta.content = cleanText(meta.content, locale());
    });
  }
  function renderInfo() {
    // INFO is a site control, not an advertisement. Keep its React parent.
    var badge = Array.prototype.find.call(document.querySelectorAll('span'), function (item) {
      return item.textContent.trim() === 'INFO' && item.parentElement.querySelector('p') &&
        !item.closest('[data-public-info-fallback]');
    });
    var fallback = document.querySelector('[data-public-info-fallback]');
    if (!badge) {
      var main = document.querySelector('main');
      if (!main || !main.parentElement) return;
      if (!fallback) {
        fallback = element('aside');
        fallback.className = 'public-info-fallback';
        fallback.setAttribute('data-public-info-fallback', '');
        fallback.setAttribute('data-public-start-info', '');
        fallback.appendChild(element('span', 'INFO'));
        fallback.appendChild(element('p', copy().notice));
        main.parentElement.insertBefore(fallback, main);
      }
      if (fallback.querySelector('p').textContent !== copy().notice) fallback.querySelector('p').textContent = copy().notice;
      return;
    }
    if (fallback) fallback.remove();
    var paragraph = badge.parentElement.querySelector('p');
    paragraph.removeAttribute('data-public-start-info');
    var strip = badge.parentElement.parentElement;
    var notice = strip.querySelector('#public-start-info-message');
    if (!notice) {
      notice = element('p');
      notice.id = 'public-start-info-message';
      notice.className = 'container mx-auto px-4 public-start-info-message';
      notice.setAttribute('data-public-start-info', '');
      strip.insertBefore(notice, badge.parentElement);
    }
    if (notice.textContent !== copy().notice) notice.textContent = copy().notice;
    // The existing rotating INFO messages and their buttons stay available.
    // This is the only availability announcement; let phones wrap it completely.
    paragraph.style.whiteSpace = 'normal';
    paragraph.style.overflow = 'visible';
    paragraph.style.textOverflow = 'clip';
    paragraph.style.minWidth = '0';
  }
  function renderRouteGate() {
    var existing = document.getElementById('registration-access-inline');
    if (!isRegistrationRoute()) {
      if (existing) existing.remove();
      document.querySelectorAll('[data-registration-gated-source]').forEach(function (item) {
        item.removeAttribute('data-registration-gated-source');
      });
      return;
    }
    // Preserve the full presentation. Only the requested registration form is gated.
    document.querySelectorAll('main form, szakmester-registration-form').forEach(function (item) {
      if (!item.closest('[data-registration-access-gate], [data-country-registration-page]')) item.setAttribute('data-registration-gated-source', '');
    });
    if (!existing) {
      var main = document.querySelector('main') || document.getElementById('root');
      if (!main) return;
      existing = makeGate(false);
      existing.id = 'registration-access-inline';
      var info = document.getElementById('public-start-info-message');
      if (main.id === 'root' && info && info.parentElement.parentElement)
        info.parentElement.parentElement.insertBefore(existing, info.parentElement.nextSibling);
      else main.insertBefore(existing, main.firstChild);
    }
  }
  function refresh() {
    queued = false;
    if (!document.body) return;
    var route = window.__HU_COPY_LOCATION__.hash.indexOf('#/') === 0 ? window.__HU_COPY_LOCATION__.hash.slice(1) : window.__HU_COPY_LOCATION__.pathname;
    if (/\/(?:admin[^/]*|moderator[^/]*|fiok|fiók|account|konto|nalog|racun|teszteredmenyek)(?:\/|[?#]|$)/i.test(route)) return;
    renderInfo();
    sanitize(document.body);
    sanitize(document.head);
    renderRouteGate();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(refresh);
  }
  document.addEventListener('click', function (event) {
    if (huRegistrationOpen) return;
    if (!(event.target instanceof Element)) return;
    var control = event.target.closest('a, button');
    if (control && control.closest('[data-country-registration-page]')) return;
    if (control && control.tagName === 'A' && window.CountryRegistrationContext) {
      var navigation = new URL(control.href, window.__HU_COPY_LOCATION__.href);
      if (navigation.origin === window.__HU_COPY_LOCATION__.origin && window.CountryRegistrationContext.resolve(navigation, base)) return;
    }
    if (!control || control.closest('[data-registration-access-gate], nav[aria-label*="admin"], [data-admin-panel]')) return;
    if (/\/(?:admin[^/]*|moderator[^/]*)(?:\/|[?#]|$)/i.test(window.__HU_COPY_LOCATION__.hash || window.__HU_COPY_LOCATION__.pathname)) return;
    var destination = control.getAttribute('href') || '';
    var registrationMode = (control.getAttribute('data-action') === 'auth-mode' && control.getAttribute('data-mode') === 'register') ||
      control.getAttribute('data-auth-mode') === 'register';
    var registrationCta = !control.hasAttribute('aria-expanded') && !control.hasAttribute('aria-controls') &&
      registrationPath.test(control.textContent);
    if (!registrationPath.test(destination) && !registrationMode && !registrationCta) return;
    // A route to a private login is not a new registration.
    if (/[?&](?:mode|action)=login(?:&|$)/i.test(destination)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openGate();
  }, true);
  document.addEventListener('submit', function (event) {
    if (huRegistrationOpen) return;
    if (event.target.closest('[data-registration-access-gate], [data-country-registration-page]')) return;
    if (isRegistrationRoute()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openGate();
    }
  }, true);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, { once: true });
  else schedule();
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['content', 'lang']
  });
}());
