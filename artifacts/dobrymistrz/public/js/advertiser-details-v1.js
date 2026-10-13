(() => {
  "use strict";
  const LANGS = ["hu","de","ro","pl","nl","hr","sr","sl","bs","cnr","mk","it","en","tr","fr","es","pt","bg","el","da","uk","ru","ar"];
  const COUNTRIES = ["HU","AT","DE","SI","HR","RS","BA","ME","MK","NL","RO","PL","IT"];
  const ZONES = ["Europe/Budapest","Europe/Vienna","Europe/Berlin","Europe/Zagreb","Europe/Ljubljana","Europe/Belgrade","Europe/Sarajevo","Europe/Podgorica","Europe/Skopje","Europe/Warsaw","Europe/Bucharest","Europe/Amsterdam"];
  const WEEKDAYS = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
  const LEVELS = ["","none","A1","A2","B1","B2","C1","C2"];
  const NATIVE_LANG = {hu:"magyar",de:"Deutsch",ro:"română",pl:"polski",nl:"Nederlands",hr:"hrvatski",sr:"српски",sl:"slovenščina",bs:"bosanski",cnr:"crnogorski",mk:"македонски",it:"italiano",en:"English",tr:"Türkçe",fr:"français",es:"español",pt:"português",bg:"български",el:"ελληνικά",da:"dansk",uk:"українська",ru:"русский",ar:"العربية"};
  const NATIVE_COUNTRY = {HU:"Magyarország",AT:"Österreich",DE:"Deutschland",SI:"Slovenija",HR:"Hrvatska",RS:"Srbija",BA:"Bosna i Hercegovina",ME:"Crna Gora",MK:"Северна Македонија",NL:"Nederland",RO:"România",PL:"Polska",IT:"Italia"};
  const PRIVATE_COPY = {
    en:{privateSave:"Save private draft",privateSaved:"Saved privately as a draft. This is not published yet.",draftNote:"Saving keeps this as a private draft. It is not published until included in your profile submission and approved.",phoneFormat:"Enter an international number starting with +. The country prefix is never added for you.",phoneError:"Enter a valid international phone number starting with +.",emailError:"Enter a valid email address.",conflict:"This draft changed elsewhere. Your edits are still here; reload the saved version to resolve the conflict.",reloadSaved:"Reload saved draft",discardPrompt:"Reload the saved draft and discard your unsaved changes?",limitError:"Too many save attempts. Please try again later.",validationError:"Some profile details are invalid. Check the language and contact entries.",retry:"Try again"},
    hu:{privateSave:"Privát piszkozat mentése",privateSaved:"Az adatok privát piszkozatként mentve. Még nem nyilvánosak.",draftNote:"A mentés privát piszkozatot készít. Csak a profilbeküldés részeként és jóváhagyás után válik nyilvánossá.",phoneFormat:"Nemzetközi telefonszámot adjon meg + jellel. Az ország-előhívót nem egészítjük ki.",phoneError:"Érvényes, + jellel kezdődő nemzetközi telefonszámot adjon meg.",emailError:"Adjon meg érvényes e-mail-címet.",conflict:"A piszkozat időközben megváltozott. A módosításai megmaradtak; a mentett változat újratöltésével oldhatja fel az ütközést.",reloadSaved:"Mentett piszkozat újratöltése",discardPrompt:"Újratölti a mentett piszkozatot, és elveti a nem mentett módosításokat?",limitError:"Túl sok mentési kísérlet. Próbálja meg később.",validationError:"Néhány profiladat érvénytelen. Ellenőrizze a nyelvi és kapcsolati adatokat.",retry:"Újrapróbálás"},
    ro:{privateSave:"Salvează ciornă privată",privateSaved:"Salvat privat ca ciornă. Nu este publicat încă.",draftNote:"Salvarea păstrează datele într-o ciornă privată. Vor fi publicate numai după includerea în profil și aprobare.",phoneFormat:"Introduceți un număr internațional care începe cu +. Prefixul țării nu este completat automat.",phoneError:"Introduceți un număr internațional valid care începe cu +.",emailError:"Introduceți o adresă de e-mail validă.",conflict:"Ciorna s-a modificat între timp. Modificările dvs. sunt păstrate; reîncărcați versiunea salvată pentru a rezolva conflictul.",reloadSaved:"Reîncarcă ciorna salvată",discardPrompt:"Reîncărcați ciorna salvată și renunțați la modificările nesalvate?",limitError:"Prea multe încercări de salvare. Încercați mai târziu.",validationError:"Unele date din profil nu sunt valide. Verificați limbile și contactele.",retry:"Încearcă din nou"},
    pl:{privateSave:"Zapisz prywatny szkic",privateSaved:"Zapisano prywatny szkic. Nie został jeszcze opublikowany.",draftNote:"Zapis tworzy prywatny szkic. Dane zostaną opublikowane dopiero po dodaniu do zgłoszenia profilu i zatwierdzeniu.",phoneFormat:"Podaj numer międzynarodowy zaczynający się od +. Prefiks kraju nie jest dodawany automatycznie.",phoneError:"Podaj prawidłowy numer międzynarodowy zaczynający się od +.",emailError:"Podaj prawidłowy adres e-mail.",conflict:"Szkic został zmieniony w innym miejscu. Twoje zmiany pozostały; wczytaj zapisaną wersję, aby rozwiązać konflikt.",reloadSaved:"Wczytaj zapisany szkic",discardPrompt:"Wczytać zapisany szkic i odrzucić niezapisane zmiany?",limitError:"Zbyt wiele prób zapisu. Spróbuj ponownie później.",validationError:"Niektóre dane profilu są nieprawidłowe. Sprawdź języki i kontakty.",retry:"Spróbuj ponownie"},
    nl:{privateSave:"Privék concept opslaan",privateSaved:"Privé als concept opgeslagen. Het is nog niet gepubliceerd.",draftNote:"Opslaan bewaart dit als privéconcept. Publicatie gebeurt pas na opname in uw profielinzending en goedkeuring.",phoneFormat:"Voer een internationaal nummer in dat begint met +. De landcode wordt niet automatisch toegevoegd.",phoneError:"Voer een geldig internationaal telefoonnummer in dat begint met +.",emailError:"Voer een geldig e-mailadres in.",conflict:"Dit concept is elders gewijzigd. Uw wijzigingen zijn behouden; laad de opgeslagen versie opnieuw om het conflict op te lossen.",reloadSaved:"Opgeslagen concept opnieuw laden",discardPrompt:"Het opgeslagen concept opnieuw laden en uw niet-opgeslagen wijzigingen verwijderen?",limitError:"Te veel opslagpogingen. Probeer het later opnieuw.",validationError:"Sommige profielgegevens zijn ongeldig. Controleer talen en contactgegevens.",retry:"Opnieuw proberen"},
    de:{privateSave:"Privaten Entwurf speichern",privateSaved:"Privat als Entwurf gespeichert. Noch nicht veröffentlicht.",draftNote:"Beim Speichern bleibt dies ein privater Entwurf. Veröffentlicht wird er erst nach Übernahme in die Profil-Einreichung und Freigabe.",phoneFormat:"Geben Sie eine internationale Nummer mit + ein. Die Landesvorwahl wird nicht ergänzt.",phoneError:"Geben Sie eine gültige internationale Telefonnummer mit + ein.",emailError:"Geben Sie eine gültige E-Mail-Adresse ein.",conflict:"Der Entwurf wurde inzwischen geändert. Ihre Eingaben sind erhalten; laden Sie den gespeicherten Stand zur Konfliktlösung neu.",reloadSaved:"Gespeicherten Entwurf laden",discardPrompt:"Gespeicherten Entwurf laden und nicht gespeicherte Änderungen verwerfen?",limitError:"Zu viele Speicheranfragen. Bitte später erneut versuchen.",validationError:"Einige Profilangaben sind ungültig. Prüfen Sie Sprachen und Kontaktdaten.",retry:"Erneut versuchen"},
    hr:{privateSave:"Spremi privatni nacrt",privateSaved:"Privatno spremljeno kao nacrt. Još nije objavljeno.",draftNote:"Spremanjem se čuva privatni nacrt. Objavljuje se tek nakon uključivanja u prijavu profila i odobrenja.",phoneFormat:"Unesite međunarodni broj koji počinje znakom +. Pozivni broj države ne dodaje se automatski.",phoneError:"Unesite valjan međunarodni broj koji počinje znakom +.",emailError:"Unesite valjanu adresu e-pošte.",conflict:"Nacrt je u međuvremenu promijenjen. Vaše su izmjene sačuvane; ponovno učitajte spremljenu verziju za rješavanje sukoba.",reloadSaved:"Ponovno učitaj spremljeni nacrt",discardPrompt:"Ponovno učitati spremljeni nacrt i odbaciti nespremljene izmjene?",limitError:"Previše pokušaja spremanja. Pokušajte kasnije.",validationError:"Neki podaci profila nisu valjani. Provjerite jezike i kontakte.",retry:"Pokušaj ponovno"},
    sr:{privateSave:"Sačuvaj privatni nacrt",privateSaved:"Privatno sačuvano kao nacrt. Još nije objavljeno.",draftNote:"Čuvanjem se pravi privatni nacrt. Objavljuje se tek kada se uključi u prijavu profila i odobri.",phoneFormat:"Unesite međunarodni broj koji počinje znakom +. Pozivni broj zemlje se ne dodaje automatski.",phoneError:"Unesite ispravan međunarodni broj koji počinje znakom +.",emailError:"Unesite ispravnu imejl adresu.",conflict:"Nacrt je u međuvremenu izmenjen. Vaše izmene su sačuvane; ponovo učitajte sačuvanu verziju da rešite sukob.",reloadSaved:"Ponovo učitaj sačuvani nacrt",discardPrompt:"Ponovo učitati sačuvani nacrt i odbaciti nesačuvane izmene?",limitError:"Previše pokušaja čuvanja. Pokušajte kasnije.",validationError:"Neki podaci profila nisu ispravni. Proverite jezike i kontakte.",retry:"Pokušaj ponovo"},
    sl:{privateSave:"Shrani zasebni osnutek",privateSaved:"Zasebno shranjeno kot osnutek. Še ni objavljeno.",draftNote:"Shranjevanje ohrani zasebni osnutek. Objavljen bo šele po vključitvi v oddajo profila in odobritvi.",phoneFormat:"Vnesite mednarodno številko, ki se začne z +. Klicna številka države ni dodana samodejno.",phoneError:"Vnesite veljavno mednarodno telefonsko številko, ki se začne z +.",emailError:"Vnesite veljaven e-poštni naslov.",conflict:"Osnutek je bil spremenjen drugje. Vaše spremembe so ohranjene; znova naložite shranjeno različico za razrešitev.",reloadSaved:"Znova naloži shranjeni osnutek",discardPrompt:"Znova naložim shranjeni osnutek in zavržem neshranjene spremembe?",limitError:"Preveč poskusov shranjevanja. Poskusite pozneje.",validationError:"Nekateri podatki profila niso veljavni. Preverite jezike in stike.",retry:"Poskusi znova"},
    bs:{privateSave:"Sačuvaj privatni nacrt",privateSaved:"Privatno sačuvano kao nacrt. Još nije objavljeno.",draftNote:"Čuvanjem se pravi privatni nacrt. Objavljuje se tek kada se uključi u prijavu profila i odobri.",phoneFormat:"Unesite međunarodni broj koji počinje znakom +. Pozivni broj države se ne dodaje automatski.",phoneError:"Unesite ispravan međunarodni broj koji počinje znakom +.",emailError:"Unesite ispravnu e-mail adresu.",conflict:"Nacrt je u međuvremenu izmijenjen. Vaše izmjene su sačuvane; ponovo učitajte sačuvanu verziju da riješite sukob.",reloadSaved:"Ponovo učitaj sačuvani nacrt",discardPrompt:"Ponovo učitati sačuvani nacrt i odbaciti nesačuvane izmjene?",limitError:"Previše pokušaja čuvanja. Pokušajte kasnije.",validationError:"Neki podaci profila nisu ispravni. Provjerite jezike i kontakte.",retry:"Pokušaj ponovo"},
    cnr:{privateSave:"Sačuvaj privatni nacrt",privateSaved:"Privatno sačuvano kao nacrt. Još nije objavljeno.",draftNote:"Čuvanjem se pravi privatni nacrt. Objavljuje se tek kada se uključi u prijavu profila i odobri.",phoneFormat:"Unesite međunarodni broj koji počinje znakom +. Pozivni broj države se ne dodaje automatski.",phoneError:"Unesite ispravan međunarodni broj koji počinje znakom +.",emailError:"Unesite ispravnu e-poštu.",conflict:"Nacrt je u međuvremenu izmijenjen. Vaše izmjene su sačuvane; ponovo učitajte sačuvanu verziju da riješite sukob.",reloadSaved:"Ponovo učitaj sačuvani nacrt",discardPrompt:"Ponovo učitati sačuvani nacrt i odbaciti nesačuvane izmjene?",limitError:"Previše pokušaja čuvanja. Pokušajte kasnije.",validationError:"Neki podaci profila nijesu ispravni. Provjerite jezike i kontakte.",retry:"Pokušaj ponovo"},
    mk:{privateSave:"Зачувај приватна нацрт-верзија",privateSaved:"Приватно е зачувано како нацрт. Сè уште не е објавено.",draftNote:"Со зачувувањето се чува приватна нацрт-верзија. Ќе се објави дури по вклучување во пријавата на профилот и одобрување.",phoneFormat:"Внесете меѓународен број што почнува со +. Повикниот број на земјата не се додава автоматски.",phoneError:"Внесете важечки меѓународен број што почнува со +.",emailError:"Внесете важечка адреса на е-пошта.",conflict:"Нацрт-верзијата е променета на друго место. Вашите измени се зачувани; повторно вчитајте ја зачуваната верзија за да го решите судирот.",reloadSaved:"Повторно вчитај зачувана нацрт-верзија",discardPrompt:"Да се вчита зачуваната нацрт-верзија и да се отфрлат незачуваните измени?",limitError:"Премногу обиди за зачувување. Обидете се подоцна.",validationError:"Некои податоци во профилот не се важечки. Проверете ги јазиците и контактите.",retry:"Обиди се повторно"},
    "sr-Cyrl":{privateSave:"Сачувај приватни нацрт",privateSaved:"Приватно сачувано као нацрт. Још није објављено.",draftNote:"Чувањем се прави приватни нацрт. Објављује се тек када се укључи у пријаву профила и одобри.",phoneFormat:"Унесите међународни број који почиње знаком +. Позивни број земље се не додаје аутоматски.",phoneError:"Унесите исправан међународни број који почиње знаком +.",emailError:"Унесите исправну имејл адресу.",conflict:"Нацрт је у међувремену измењен. Ваше измене су сачуване; поново учитајте сачувану верзију да решите сукоб.",reloadSaved:"Поново учитај сачувани нацрт",discardPrompt:"Поново учитати сачувани нацрт и одбацити несачуване измене?",limitError:"Превише покушаја чувања. Покушајте касније.",validationError:"Неки подаци профила нису исправни. Проверите језике и контакте.",retry:"Покушај поново"}
  };
  const scriptURL = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  const currentScript = document.currentScript;
  const localeURL = new URL(currentScript && currentScript.dataset.localeUrl
    ? currentScript.dataset.localeUrl : "../data/advertiser-details-locales.json", scriptURL);
  localeURL.searchParams.set("v","2");
  let localePromise;
  function loadLocales() {
    if (!localePromise) localePromise = fetch(localeURL, {credentials:"same-origin",cache:"force-cache"})
      .then(r => { if (!r.ok) throw Error("locale"); return r.json(); }).catch(() => ({}));
    return localePromise;
  }
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeLocale = value => typeof value === "string" && /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/.test(value) ? value : "en";
  const nativeName = (kind, code, locale) => {
    try {
      const display = new Intl.DisplayNames([locale==="sr"||locale==="cnr"?"sr-Latn":locale], {type:kind});
      const name = display.of(code);
      if (name && name.toLowerCase() !== code.toLowerCase()) return name;
    } catch (_) {}
    return (kind === "language" ? NATIVE_LANG : NATIVE_COUNTRY)[code] || code;
  };
  const blankDetails = () => ({version:1,publicName:"",birthDate:"",timezone:"",availability:[],languages:[],contacts:[]});
  function normalize(data) {
    const source = data && typeof data === "object" ? data : {};
    return {
      version:1,
      publicName:String(source.publicName || "").slice(0,100),
      birthDate:/^\d{4}-\d{2}-\d{2}$/.test(String(source.birthDate || "")) ? String(source.birthDate) : "",
      timezone:ZONES.includes(source.timezone) ? source.timezone : "",
      availability:Array.isArray(source.availability) ? source.availability.filter(d=>d && Number.isInteger(Number(d.day)) && Number(d.day)>=1 && Number(d.day)<=7).map(d=>({
        day:Number(d.day),slots:Array.isArray(d.slots) ? d.slots.slice(0,2).filter(s=>s && /^\d{2}:\d{2}$/.test(s.from) && /^\d{2}:\d{2}$/.test(s.to) && s.from<s.to).map(s=>({from:s.from,to:s.to})) : []
      })).filter(d=>d.slots.length).map(d=>({...d,slots:d.slots.sort((a,b)=>a.from.localeCompare(b.from))})).sort((a,b)=>a.day-b.day) : [],
      languages:Array.isArray(source.languages) ? source.languages.filter(x => x && LANGS.includes(x.code)).map(x => ({
        code:x.code, spoken:LEVELS.includes(x.spoken) ? x.spoken : "", written:LEVELS.includes(x.written) ? x.written : "",
        listening:LEVELS.includes(x.listening) ? x.listening : "", reading:LEVELS.includes(x.reading) ? x.reading : "", motherTongue:x.motherTongue === true
      })) : [],
      contacts:Array.isArray(source.contacts) ? source.contacts.filter(x => x && COUNTRIES.includes(x.country)).map(x => ({
        country:x.country,email:String(x.email || ""),phone:String(x.phone || ""),whatsapp:String(x.whatsapp || ""),viber:String(x.viber || ""),consent:x.consent === true,
        social:Array.isArray(x.social) ? x.social.filter(u=>typeof u==="string" && /^https:\/\/[^\s]+$/i.test(u)).slice(0,8) : []
      })) : []
    };
  }
  function mount(host, options) {
    if (!host || !host.appendChild) throw new TypeError("AdvertiserDetails.mount requires a host element.");
    options = options || {};
    let locale = safeLocale(options.locale || "en"), country = String(options.country || "HU").toUpperCase();
    let role = String(options.role || "master"), endpoint = options.endpoint || "", needsBirthDate = role === "master" || role === "worker";
    let embedded = options.embedded === true, destroyed = false, busy = false, csrf = "", revision = null, epoch = 0, dirty = false, controller = null, conflict = false, changeVersion = 0;
    let value = blankDetails(), status = "loading", notice = "", noticeKind = "info", copy = {};
    const root = document.createElement("section");
    root.className = "ad-details";
    root.setAttribute("aria-label", "Advertiser details");
    host.appendChild(root);
    const t = (key, fallback) => copy[key] || fallback || key;
    const optionLevel = (selected, key) => LEVELS.map(level => `<option value="${esc(level)}"${selected === level ? " selected" : ""}>${esc(level === "" ? t("notSpecified","Not specified") : level === "none" ? t("cannot","Cannot speak/write") : level)}</option>`).join("");
    function languageName(code) { return nativeName("language", code, locale); }
    function countryName(code) { return nativeName("region", code, locale); }
    function rowLanguage(item, i) {
      return `<article class="ad-details__row" data-lang-row="${i}">
        <div class="ad-details__rowhead"><strong>${esc(languageName(item.code))}</strong><button type="button" class="ad-details__remove" data-action="remove-language" data-index="${i}" aria-label="${esc(t("remove","Remove"))} ${esc(languageName(item.code))}">${esc(t("remove","Remove"))}</button></div>
        <div class="ad-details__grid">
          <label>${esc(t("speaking","Speaking"))}<select data-field="spoken" aria-label="${esc(t("speaking","Speaking"))} — ${esc(languageName(item.code))}">${optionLevel(item.spoken)}</select></label>
          <label>${esc(t("writing","Writing"))}<select data-field="written" aria-label="${esc(t("writing","Writing"))} — ${esc(languageName(item.code))}">${optionLevel(item.written)}</select></label>
        </div>
        <label class="ad-details__check"><input type="checkbox" data-field="motherTongue"${item.motherTongue ? " checked" : ""}><span>${esc(t("motherTongue","Mother tongue"))}</span></label>
        <details><summary>${esc(t("moreLanguage","Listening and reading"))}</summary><div class="ad-details__grid ad-details__optional-skills">
          <label>${esc(t("listening","Listening"))}<select data-field="listening" aria-label="${esc(t("listening","Listening"))} — ${esc(languageName(item.code))}">${optionLevel(item.listening)}</select></label>
          <label>${esc(t("reading","Reading"))}<select data-field="reading" aria-label="${esc(t("reading","Reading"))} — ${esc(languageName(item.code))}">${optionLevel(item.reading)}</select></label>
        </div></details>
      </article>`;
    }
    function contactRow(item, i) {
      return `<article class="ad-details__row" data-contact-row="${i}">
        <div class="ad-details__rowhead"><strong>${esc(countryName(item.country))}</strong><button type="button" class="ad-details__remove" data-action="remove-contact" data-index="${i}" aria-label="${esc(t("remove","Remove"))} ${esc(countryName(item.country))}">${esc(t("remove","Remove"))}</button></div>
        <label>${esc(t("contactEmail","Public email"))}<input type="email" autocomplete="email" maxlength="200" data-field="email" value="${esc(item.email)}"></label>
        <div class="ad-details__grid">
          <label>${esc(t("phone","Phone (optional)"))}<input type="tel" autocomplete="tel" maxlength="80" data-field="phone" value="${esc(item.phone)}"></label>
          <label>WhatsApp<input type="tel" maxlength="80" data-field="whatsapp" value="${esc(item.whatsapp)}"></label>
          <label>Viber<input type="tel" maxlength="80" data-field="viber" value="${esc(item.viber)}"></label>
        </div>
        <p class="ad-details__section-intro">${esc(t("phoneFormat","Use an international number beginning with +. The country prefix is never added for you."))}</p>
        <label>${esc(t("socialProfiles","Social profile URLs (one per line, up to 8)"))}<textarea rows="3" maxlength="2400" data-field="social">${esc(item.social.join("\n"))}</textarea></label>
        <p class="ad-details__section-intro">${esc(t("availabilityNote","Any phone number you make public must be reachable during the availability periods you selected."))}</p>
        <label class="ad-details__check"><input type="checkbox" data-field="consent"${item.consent ? " checked" : ""}><span>${esc(t("contactReachableConsent",t("contactConsent","I agree that these contact details are shown publicly for this country.")))}</span></label>
      </article>`;
    }
    function identitySchedule() {
      const days = WEEKDAYS.map((day,index)=>{
        const current=value.availability.find(x=>x.day===index+1), slots=current?current.slots:[];
        return `<div class="ad-details__availability-day"><label class="ad-details__check"><input type="checkbox" data-day="${index+1}"${slots.length?" checked":""}><span>${esc(t(day,day))}</span></label>${[0,1].map(n=>`<div class="ad-details__time-slot"><label>${esc(t("morningSlot","Slot"))} ${n+1} <input type="time" data-slot="${index+1}:${n}:from" value="${esc(slots[n]?.from || (n===0?"08:00":"13:00"))}"></label><label>${esc(t("to","to"))}<input type="time" data-slot="${index+1}:${n}:to" value="${esc(slots[n]?.to || (n===0?"12:00":"17:00"))}"></label></div>`).join("")}</div>`;
      }).join("");
      return `<section class="ad-details__section"><h3>${esc(t("identityTitle","Public identity and reachability"))}</h3>
        <p class="ad-details__section-intro">${esc(t("identityNote","Your login username stays private. Choose a public name only if you want one. Your date of birth is private; only age in years may be shown publicly."))}</p>
        <label>${esc(t("publicName","Optional public name / nickname"))}<input type="text" maxlength="100" autocomplete="off" data-profile-field="publicName" value="${esc(value.publicName)}"></label><p class="ad-details__section-intro">${esc(t("publicNameNote","This is your shared chosen public name for profile submissions. Leave it empty to use the anonymous label."))}</p>
        ${needsBirthDate?`<label>${esc(t("birthDate","Date of birth (private)"))}<input type="date" data-profile-field="birthDate" value="${esc(value.birthDate)}" required></label><p class="ad-details__privacy-note">${esc(t("agePrivacy","Only your age in years may appear publicly. Your date of birth is never public."))}</p>`:""}
        <label>${esc(t("timezone","Time zone"))}<select data-profile-field="timezone"><option value="">${esc(t("chooseTimezone","Choose a time zone"))}</option>${ZONES.map(z=>`<option value="${z}"${value.timezone===z?" selected":""}>${z.replace("Europe/","").replace("_"," ")}</option>`).join("")}</select></label>
        <p class="ad-details__section-intro">${esc(t("availabilityNote","Select reachable days and up to two actual time ranges each day. Numbers are expected to be reachable during selected times."))}</p><div class="ad-details__availability">${days}</div></section>`;
    }
    function render() {
      if (destroyed) return;
      root.setAttribute("aria-label",t("title","Languages and public contacts"));
      const heading = `<header class="ad-details__head"><p class="ad-details__eyebrow">${esc(t("eyebrow","Professional profile"))}</p><h2>${esc(t("title","Languages and public contacts"))}</h2><p>${esc(t("intro","Add the skills and contact details you want customers to see."))}</p></header>`;
      if (status === "loading") {
        root.innerHTML = `${heading}<div class="ad-details__panel ad-details__loading" aria-label="${esc(t("loading","Loading"))}" aria-busy="true"><div class="ad-details__skeleton"></div><div class="ad-details__skeleton"></div><div class="ad-details__skeleton"></div></div>`;
        return;
      }
      if (status === "auth") {
        root.innerHTML = `${heading}<div class="ad-details__panel"><div class="ad-details__notice" role="status">${esc(t("auth","Please sign in to manage your profile details."))}</div></div>`;
        return;
      }
      if (status === "error") {
        root.innerHTML = `${heading}<div class="ad-details__panel"><div class="ad-details__notice" data-kind="error" role="alert">${esc(notice || t("requestError","Unable to load or save profile details."))}</div><button type="button" data-action="retry">${esc(t("retry","Try again"))}</button></div>`;
        return;
      }
      const languageChoices = LANGS.filter(code => !value.languages.some(x => x.code === code));
      const contactChoices = COUNTRIES.filter(code => !value.contacts.some(x => x.country === code));
      root.innerHTML = `${heading}<div class="ad-details__panel">
        <div class="ad-details__notice" data-kind="${esc(noticeKind)}" role="status" aria-live="polite">${esc(notice)}</div>
        ${conflict ? `<button type="button" class="ad-details__quiet" data-action="discard-reload">${esc(t("reloadSaved","Reload saved draft"))}</button>` : ""}
        ${identitySchedule()}
        <section class="ad-details__section" aria-labelledby="ad-languages-title"><h3 id="ad-languages-title">${esc(t("languages","Languages"))}</h3>
          <p class="ad-details__section-intro">${esc(t("cefr","Self-reported CEFR levels; not a certificate. C1 means fluent use in complex situations. Speaking and writing are assessed separately. Mother tongue is independent of levels."))}</p>
          <div>${value.languages.map(rowLanguage).join("")}</div>
          ${languageChoices.length ? `<div class="ad-details__add"><label>${esc(t("addLanguage","Add a language"))}<select data-add-language><option value="">${esc(t("chooseLanguage","Choose a language"))}</option>${languageChoices.map(code=>`<option value="${esc(code)}">${esc(languageName(code))}</option>`).join("")}</select></label></div>` : `<p>${esc(t("allLanguages","All available languages have been added."))}</p>`}
        </section>
        <section class="ad-details__section" aria-labelledby="ad-contacts-title"><h3 id="ad-contacts-title">${esc(t("contacts","Public contact details"))}</h3>
          <p class="ad-details__section-intro">${esc(t("countryNote","A country here is a contact override, not audience targeting. Add only contact details you choose to make public. Phone is optional."))}</p>
          <div>${value.contacts.map(contactRow).join("")}</div>
          ${contactChoices.length ? `<div class="ad-details__add"><label>${esc(t("addContact","Add contact country"))}<select data-add-contact><option value="">${esc(t("chooseCountry","Choose a country"))}</option>${contactChoices.map(code=>`<option value="${esc(code)}">${esc(countryName(code))}</option>`).join("")}</select></label></div>` : `<p>${esc(t("allCountries","All available contact countries have been added."))}</p>`}
        </section>
        ${embedded ? "" : `<p class="ad-details__section-intro">${esc(t("draftNote","Saving keeps this as a private draft. It is not published until it is included in your profile submission and approved."))}</p><div class="ad-details__actions"><button type="button" data-action="save"${busy ? " disabled" : ""}>${esc(busy?t("saving","Saving…"):t("privateSave","Save private draft"))}</button>${revision !== null ? `<small>${esc(t("savedRevision","Profile revision"))}: ${esc(revision)}</small>` : ""}</div>`}
      </div>`;
    }
    function collectDOM() {
      root.querySelectorAll("[data-lang-row]").forEach(row => {
        const item = value.languages[Number(row.dataset.langRow)]; if (!item) return;
        row.querySelectorAll("[data-field]").forEach(field => { item[field.dataset.field] = field.type === "checkbox" ? field.checked : field.value; });
      });
      root.querySelectorAll("[data-contact-row]").forEach(row => {
        const item = value.contacts[Number(row.dataset.contactRow)]; if (!item) return;
        row.querySelectorAll("[data-field]").forEach(field => { item[field.dataset.field] = field.type === "checkbox" ? field.checked : field.dataset.field==="social" ? field.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean) : field.value; });
      });
      root.querySelectorAll("[data-profile-field]").forEach(field=>{value[field.dataset.profileField]=field.value;});
      const byDay=new Map();
      root.querySelectorAll("[data-day]").forEach(box=>{if(box.checked)byDay.set(Number(box.dataset.day),[]);});
      root.querySelectorAll("[data-slot]").forEach(field=>{
        const [day,index,part]=field.dataset.slot.split(":").map((x,i)=>i<2?Number(x):x), slots=byDay.get(day);
        if(slots){slots[index]=slots[index]||{};slots[index][part]=field.value;}
      });
      value.availability=[...byDay].map(([day,slots])=>({day,slots:slots.filter(s=>s&&s.from&&s.to&&s.from<s.to).sort((a,b)=>a.from.localeCompare(b.from))})).filter(d=>d.slots.length);
    }
    function setNotice(message, kind) { notice = message; noticeKind = kind || "info"; }
    function resolveEndpoint() {
      const u = new URL(endpoint || "php/advertiser-details.php", document.baseURI);
      u.searchParams.set("country", country.toLowerCase());
      u.searchParams.set("role", role);
      const pageQuery = new URL(location.href).searchParams;
      if (pageQuery.get("script") === "cyr") u.searchParams.set("script", "cyr");
      return u;
    }
    async function request(action, body) {
      const u = resolveEndpoint(); u.searchParams.set("action", action);
      const localController = new AbortController(); controller = localController;
      const response = await fetch(u, {method:body ? "POST" : "GET",credentials:"same-origin",cache:"no-store",signal:localController.signal,
        headers:{Accept:"application/json",...(body ? {"Content-Type":"application/json","X-CSRF-Token":csrf} : {})},
        ...(body ? {body:JSON.stringify(body)} : {})});
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) throw Error(t("requestError","Unable to load or save profile details."));
      const result = await response.json();
      if (response.status === 401 || result.code === "AUTH") { const e = Error("auth"); e.auth = true; throw e; }
      if (!response.ok || result.ok !== true) {
        const code = result.code || (response.status === 409 ? "CONFLICT" : "");
        const key = ({CONFLICT:"conflict",EMAIL:"emailError",PHONE:"phoneError",DETAILS:"validationError",LANGUAGE:"validationError",LEVEL:"validationError",CONTACT:"validationError",LIMIT:"limitError",BIRTH:"birthError",AVAILABILITY:"availabilityError",SOCIAL:"socialError",NAME:"nameError"})[code];
        const error = Error(result.message || (key ? t(key) : t("requestError","Unable to load or save profile details.")));
        error.code = code; throw error;
      }
      return result;
    }
    async function refresh(clearAccount = false) {
      if (clearAccount) {
        if (controller) controller.abort();
        controller = null; value = blankDetails(); revision = null; csrf = ""; dirty = false; busy = false; conflict = false; changeVersion++;
      } else collectDOM();
      if (controller) controller.abort();
      controller = null; busy = false;
      const ticket = ++epoch;
      status = "loading"; render();
      try {
        const result = await request("status");
        if (destroyed || ticket !== epoch) return;
        if (!dirty) value = normalize(result.details);
        if (!dirty) revision = result.revision == null ? null : result.revision;
        conflict = false;
        csrf = typeof result.csrfToken === "string" ? result.csrfToken : "";
        status = "ready"; setNotice(""); render();
      } catch (error) {
        if (destroyed || ticket !== epoch) return;
        status = error.auth ? "auth" : "error";
        if (!error.auth) setNotice(error.message || t("requestError","Unable to load or save profile details."),"error");
        render();
      }
    }
    async function save() {
      if (busy || status !== "ready") return;
      collectDOM();
      const nonempty = item => [item.email,item.phone,item.whatsapp,item.viber].some(x=>x.trim() !== "") || item.social.length>0;
      const numericContact = item => [item.phone,item.whatsapp,item.viber].some(x=>x.trim()!=="");
      const invalidSocial = value.contacts.findIndex(item=>item.social.length>8 || item.social.some(raw=>{if(!/^https:\/\/[^\s]+$/i.test(raw))return true;try{return new URL(raw).protocol!=="https:";}catch(_){return true;}}));
      if(invalidSocial>=0){setNotice(t("socialError","Use up to eight valid HTTPS profile URLs per contact country."),"error");render();root.querySelector(`[data-contact-row="${invalidSocial}"] [data-field="social"]`)?.focus();return;}
      if(value.publicName.length>100){setNotice(t("nameError","A public name can contain at most 100 characters."),"error");render();return;}
      const dob=value.birthDate, birth=dob && new Date(`${dob}T00:00:00Z`);
      let age=birth && !Number.isNaN(birth.getTime()) ? new Date().getUTCFullYear()-birth.getUTCFullYear() : -1;
      if(birth && (new Date().getUTCMonth()<birth.getUTCMonth() || (new Date().getUTCMonth()===birth.getUTCMonth() && new Date().getUTCDate()<birth.getUTCDate()))) age--;
      if (needsBirthDate && (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || birth.toISOString().slice(0,10)!==dob || age<16 || age>99)) { setNotice(t("birthError","Enter a valid date of birth. You must be 16–99 years old."),"error"); render(); return; }
      for(const contact of value.contacts) if(numericContact(contact) && (!value.timezone || !value.availability.length)) { setNotice(t("availabilityError","Choose a time zone and at least one reachable time slot when publishing contact numbers."),"error"); render(); return; }
      if(value.availability.some(d=>d.slots.length>2 || d.slots.some((s,i)=>i>0 && s.from<d.slots[i-1].to))) { setNotice(t("availabilityError","Time slots must be valid, non-overlapping ranges."),"error"); render(); return; }
      const invalid = value.contacts.findIndex(item => nonempty(item) && !item.consent);
      if (invalid >= 0) {
        setNotice(t("consentRequired","Please confirm public display for every contact row containing details."),"error"); render();
        const checkbox = root.querySelector(`[data-contact-row="${invalid}"] input[data-field="consent"]`); if (checkbox) checkbox.focus();
        return;
      }
      const snapshot = normalize(value); if(!needsBirthDate) delete snapshot.birthDate;
      const savedVersion = changeVersion, ticket = ++epoch;
      busy = true; setNotice(""); render();
      try {
        const result = await request("save",{details:snapshot,revision});
        if (destroyed || ticket !== epoch) return;
        if (changeVersion === savedVersion) { value = normalize(result.details); dirty = false; }
        else dirty = true;
        revision = result.revision;
        if (typeof result.csrfToken === "string") csrf = result.csrfToken;
        conflict = false;
        setNotice(t("privateSaved","Your details are saved privately as a draft. They are not published yet."),"success");
      } catch (error) {
        if (destroyed || ticket !== epoch) return;
        if (error.auth) status = "auth";
        else { conflict = error.code === "CONFLICT"; setNotice(error.message || t("requestError","Unable to load or save profile details."),"error"); }
      } finally {
        if (!destroyed && ticket === epoch) { busy = false; render(); }
      }
    }
    root.addEventListener("change", event => {
      const target = event.target;
      if (target.matches("[data-add-language]") && target.value) {
        collectDOM(); if (!value.languages.some(x=>x.code===target.value)) value.languages.push({code:target.value,spoken:"",written:"",listening:"",reading:"",motherTongue:false});
        dirty = true; changeVersion++; setNotice(""); render(); if (typeof options.onChange === "function") options.onChange(api.getValue());
      } else if (target.matches("[data-add-contact]") && target.value) {
        collectDOM(); if (!value.contacts.some(x=>x.country===target.value)) value.contacts.push({country:target.value,email:"",phone:"",whatsapp:"",viber:"",social:[],consent:false});
        dirty = true; changeVersion++; setNotice(""); render(); if (typeof options.onChange === "function") options.onChange(api.getValue());
      } else {
        const row = target.closest("[data-lang-row],[data-contact-row]");
        if (row || target.matches("[data-profile-field],[data-day],[data-slot]")) { collectDOM(); dirty = true; changeVersion++; }
      }
    });
    root.addEventListener("input",event=>{if(event.target.matches("[data-profile-field],[data-slot]")){collectDOM();dirty=true;changeVersion++;}});
    root.addEventListener("input", event => {
      if (event.target.matches("[data-field]")) { collectDOM(); dirty = true; changeVersion++; }
    });
    root.addEventListener("click", event => {
      const button = event.target.closest("[data-action]"); if (!button) return;
      if (button.dataset.action === "remove-language") { collectDOM(); value.languages.splice(Number(button.dataset.index),1); dirty = true; changeVersion++; render(); if (typeof options.onChange === "function") options.onChange(api.getValue()); }
      if (button.dataset.action === "remove-contact") { collectDOM(); value.contacts.splice(Number(button.dataset.index),1); dirty = true; changeVersion++; render(); if (typeof options.onChange === "function") options.onChange(api.getValue()); }
      if (button.dataset.action === "save") save();
      if (button.dataset.action === "retry") refresh();
      if (button.dataset.action === "discard-reload" && window.confirm(t("discardPrompt","Reload the saved draft and discard your unsaved changes?"))) refresh(true);
    });
    const api = {
      getValue() { collectDOM(); return normalize(value); },
      setValue(data) { if(dirty){collectDOM();return api.getValue();} if (controller) controller.abort(); controller=null; value = normalize(data); status="ready"; busy=false; dirty=false; changeVersion++; setNotice(""); epoch++; render(); },
      reload() { return refresh(false); },
      destroy() { destroyed=true; epoch++; if (controller) controller.abort(); window.removeEventListener("advertiser-account-changed", accountChanged); root.remove(); }
    };
    function accountChanged() {
      refresh(false);
    }
    window.addEventListener("advertiser-account-changed", accountChanged);
    loadLocales().then(all => {
      if (destroyed) return;
      copy = {...(all[locale] || all[locale.split("-")[0]] || all.en || {}),...(all._extended?.[locale] || all._extended?.[locale.split("-")[0]] || {}),...(all._profileHints?.[locale] || all._profileHints?.[locale.split("-")[0]] || {}),...(PRIVATE_COPY[locale] || PRIVATE_COPY[locale.split("-")[0]] || {})};
      render();
    });
    if (embedded) { status="ready"; render(); }
    else refresh();
    if (typeof options.onChange === "function") {
      root.addEventListener("change", () => options.onChange(api.getValue()));
      root.addEventListener("input", () => options.onChange(api.getValue()));
    }
    return api;
  }
  function renderPublic(host, details, locale) {
    if (!host || !host.appendChild) throw new TypeError("AdvertiserDetails.renderPublic requires a host element.");
    const lang = safeLocale(locale || "en"), data = normalize({...details,birthDate:""});
    const copyPromise = loadLocales();
    const draw = async () => {
      const packs = await copyPromise, c = packs[lang] || packs[lang.split("-")[0]] || packs.en || {};
      const text = (key, fallback) => c[key] || fallback;
      const publicName=typeof details?.publicName==="string"?details.publicName.trim():"";
      const age=Number.isInteger(details?.age)&&details.age>=16&&details.age<=99?details.age:null;
      const zone=ZONES.includes(details?.timezone)?details.timezone:"";
      const schedule=Array.isArray(details?.availability)?details.availability.filter(d=>d&&Number(d.day)>=1&&Number(d.day)<=7).map(d=>`${text(WEEKDAYS[Number(d.day)-1],WEEKDAYS[Number(d.day)-1])}: ${(Array.isArray(d.slots)?d.slots:[]).slice(0,2).map(s=>`${esc(s.from)}–${esc(s.to)}`).join(", ")}`).join(" · "):"";
      const section = document.createElement("section"); section.className = "ad-details ad-details--public";
      const languages = data.languages.map(item => {
        const vals = [];
        if (item.spoken) vals.push(`${text("speaking","Speaking")} ${item.spoken}`);
        if (item.written) vals.push(`${text("writing","Writing")} ${item.written}`);
        if (item.listening) vals.push(`${text("listening","Listening")} ${item.listening}`);
        if (item.reading) vals.push(`${text("reading","Reading")} ${item.reading}`);
        if (item.motherTongue) vals.push(text("motherTongue","Mother tongue"));
        return `<li class="public-labels"><strong>${esc(nativeName("language",item.code,lang))}</strong>${vals.length?`: ${esc(vals.join(" · "))}`:""}</li>`;
      }).join("");
      const contacts = data.contacts.filter(item => item.consent && [item.email,item.phone,item.whatsapp,item.viber].some(x=>x.trim()!=="") || item.consent && item.social.length)
        .map(item => {
          const entries = [];
          if (item.email.trim()) entries.push(`<a href="mailto:${encodeURIComponent(item.email.trim())}">${esc(item.email.trim())}</a>`);
          for (const key of ["phone","whatsapp","viber"]) if (item[key].trim()) {
            const raw = item[key].trim(), tel = raw.replace(/[^\d+]/g,"");
            const href=key==="whatsapp"?`https://wa.me/${encodeURIComponent(tel.replace(/^\+/,""))}`:key==="viber"?`viber://chat?number=${encodeURIComponent(tel)}`:`tel:${encodeURIComponent(tel)}`;
            entries.push(`<span>${esc(key === "phone" ? text("phoneShort","Phone") : key)}: <a href="${esc(href)}" rel="noopener noreferrer">${esc(raw)}</a></span>`);
          }
          item.social.forEach((url,index)=>{try{const parsed=new URL(url);if(parsed.protocol==="https:")entries.push(`<a href="${esc(parsed.href)}" rel="noopener noreferrer ugc nofollow">${esc(text("communityProfile","Community profile"))} ${index+1}</a>`);}catch(_){}});
          return `<div class="ad-details__public"><h3>${esc(nativeName("region",item.country,lang))}</h3><p>${entries.join(" · ")}</p></div>`;
        }).join("");
      section.innerHTML = `<header class="ad-details__head"><h2>${esc(text("publicTitle","Languages and contacts"))}</h2><p class="ad-details__public-identity"><strong>${esc(publicName || text("anonymousMember","Anonymous member"))}</strong>${age!==null?` <span>${age} ${esc(text("yearsOld","years"))}</span>`:""}</p><p class="ad-details__label public-labels">${esc(text("selfAssessment","Language levels are self-assessed (CEFR), not certified."))}</p></header>
        ${schedule?`<div class="ad-details__public"><h3>${esc(text("reachability","Reachability"))}</h3><p>${esc(zone)} · ${schedule}</p></div>`:""}
        ${languages ? `<div class="ad-details__public"><h3>${esc(text("languages","Languages"))}</h3><ul>${languages}</ul></div>` : ""}
        ${contacts ? `<div><h3>${esc(text("contacts","Public contact details"))}</h3>${contacts}</div>` : ""}`;
      host.replaceChildren(section);
    };
    draw();
  }
  window.AdvertiserDetails = {mount,renderPublic};
  function autoMount() {
    document.querySelectorAll("[data-advertiser-details]").forEach(host => {
      if (host.__advertiserDetailsMounted) return;
      host.__advertiserDetailsMounted = true;
      const attrs = host.dataset;
      mount(host,{locale:attrs.locale,country:attrs.country,role:attrs.role,
        endpoint:new URL("php/advertiser-details.php",document.baseURI).href});
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",autoMount,{once:true});
  else autoMount();
})();
