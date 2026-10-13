// Explicit platform-owned fictional promotional examples. Never member records.
const roles=['nurse','caregiver','it','gardener','waiter','electrician','cook','cleaner','warehouse','driver'];
const countries={
 hu:['szakmester.hu','szakmester','Budapest','Magyarország'],
 ro:['masterbun.ro','masterbun','București','România'],
 pl:['dobrymistrz.pl','dobrymistrz','Warszawa','Polska'],
 nl:['werkbijons.eu','werkbijons','Amsterdam','Nederland'],
 at:['fachmeister.eu','fachmeister','Wien','Österreich'],
 de:['fachmeister.eu','fachmeister','Berlin','Deutschland'],
 hr:['mojmajstor.eu','mojmajstor','Zagreb','Hrvatska'],
 rs:['mojmajstor.eu','mojmajstor','Beograd','Srbija'],
 rsCyr:['mojmajstor.eu','mojmajstor','Београд','Србија'],
 si:['mojmajstor.eu','mojmajstor','Ljubljana','Slovenija'],
 ba:['mojmajstor.eu','mojmajstor','Sarajevo','Bosna i Hercegovina'],
 me:['mojmajstor.eu','mojmajstor','Podgorica','Crna Gora'],
 mk:['mojmajstor.eu','mojmajstor','Скопје','Северна Македонија'],
};
const professions={
 hu:['Ápolónő','Betegápoló','Informatikus','Kertész','Felszolgáló','Villanyszerelő','Szakácsnő','Takarító','Raktáros','Futár'],
 ro:['Asistentă medicală','Îngrijitor de persoane','Specialist IT','Grădinăreasă','Ospătar','Electrician','Bucătăreasă','Lucrătoare în curățenie','Lucrător în depozit','Curier'],
 pl:['Pielęgniarka','Opiekun osób chorych','Specjalista IT','Ogrodniczka','Kelner','Elektryk','Kucharka','Pracownica sprzątająca','Pracownik magazynu','Kurier'],
 nl:['Verpleegkundige','Verzorgende','IT-specialist','Hovenier','Kelner','Elektricien','Kok','Schoonmaakmedewerker','Magazijnmedewerker','Bezorger'],
 at:['Krankenpflegerin','Pflegehelfer','IT-Fachkraft','Gärtnerin','Kellner','Elektriker','Köchin','Reinigungskraft','Lagermitarbeiter','Zusteller'],
 de:['Krankenpflegerin','Pflegehelfer','IT-Fachkraft','Gärtnerin','Kellner','Elektriker','Köchin','Reinigungskraft','Lagermitarbeiter','Zusteller'],
 hr:['Medicinska sestra','Njegovatelj','IT stručnjak','Vrtlarica','Konobar','Električar','Kuharica','Čistačica','Skladištar','Dostavljač'],
 rs:['Medicinska sestra','Negovatelj','IT stručnjak','Baštovanka','Konobar','Električar','Kuvarica','Spremačica','Magacioner','Dostavljač'],
 rsCyr:['Медицинска сестра','Неговатељ','ИТ стручњак','Баштованка','Конобар','Електричар','Куварица','Спремачица','Магационер','Достављач'],
 si:['Medicinska sestra','Negovalec','IT strokovnjak','Vrtnarka','Natakar','Električar','Kuharica','Čistilka','Skladiščnik','Dostavljavec'],
 ba:['Medicinska sestra','Njegovatelj','IT stručnjak','Vrtlarka','Konobar','Električar','Kuharica','Čistačica','Skladištar','Dostavljač'],
 me:['Medicinska sestra','Njegovatelj','IT stručnjak','Baštovanka','Konobar','Električar','Kuvarica','Čistačica','Magacioner','Dostavljač'],
 mk:['Медицинска сестра','Негувател','ИТ специјалист','Градинарка','Келнер','Електричар','Готвачка','Хигиеничарка','Магационер','Доставувач'],
};
const names={
 hu:['Anna','Bence','Márk','Eszter','Dániel','Ádám','Nóra','Júlia','Gábor','Zoltán'],
 ro:['Ana','Mihai','Andrei','Elena','Alexandru','David','Ioana','Maria','Cristian','Radu'],
 pl:['Anna','Piotr','Michał','Zofia','Kamil','Jakub','Katarzyna','Agnieszka','Tomasz','Paweł'],
 nl:['Emma','Daan','Lars','Sophie','Thomas','Bram','Julia','Lisa','Tim','Jesse'],
 at:['Anna','Lukas','Florian','Katharina','Daniel','Simon','Laura','Julia','Markus','Andreas'],
 de:['Anna','Lukas','Felix','Lena','Jonas','Max','Laura','Julia','Paul','Leon'],
 hr:['Ana','Ivan','Marko','Petra','Luka','Josip','Ivana','Maja','Nikola','Ante'],
 rs:['Ana','Milan','Marko','Jelena','Nikola','Stefan','Milica','Marija','Petar','Luka'],
 rsCyr:['Ана','Милан','Марко','Јелена','Никола','Стефан','Милица','Марија','Петар','Лука'],
 si:['Ana','Luka','Marko','Nina','Jan','Matej','Maja','Petra','Rok','Nejc'],
 ba:['Amina','Amir','Emir','Lejla','Adnan','Tarik','Emina','Sara','Haris','Kenan'],
 me:['Ana','Milan','Marko','Jelena','Nikola','Stefan','Milica','Marija','Petar','Luka'],
 mk:['Ана','Александар','Марко','Елена','Никола','Стефан','Марија','Сара','Петар','Дамјан'],
};
// [title, summary, demoLabel, register, contact, note, headline, body, imageAlt, filename marker, error, retry]
const copy={
 hu:['Téged is megtalálhatnak itt!','Nemzetközi lehetőségek munkakeresőknek – helyi nyelven, a saját országod oldalán.','Kitalált bemutató hirdetés','Ingyenes munkakeresői regisztráció','Információ','A szereplők és a képek kitalált, AI-val készített bemutató példák, nem valódi regisztrált munkakeresők.','Ha te megtaláltad ezt a hirdetést, téged is megtalálhatnak itt!','A mesterek és a munkát kínálók megismerhetik a bemutatkozásodat az általad választott országokban. A munkakeresői regisztráció ingyenes. A nyilvános megjelenéshez külön hozzájárulás és jóváhagyás szükséges; a megtalálás és a munkalehetőség nem garantált.','AI-val készített bemutató munkakereső','bemutato','A bemutató hirdetések nem tölthetők be.','Újrapróbálom'],
 ro:['Și tu poți fi găsit aici!','Oportunități internaționale pentru cei care caută de lucru, în limba locală, pe site-ul țării tale.','Anunț demonstrativ fictiv','Înregistrare gratuită pentru cei care caută de lucru','Informații','Persoanele și imaginile sunt exemple fictive create cu AI, nu persoane reale înregistrate în căutarea unui loc de muncă.','Dacă tu ai găsit acest anunț, și alții te pot găsi aici!','Meseriașii și cei care oferă de lucru pot descoperi prezentarea ta în țările pe care le alegi. Înregistrarea pentru cei care caută de lucru este gratuită. Publicarea necesită consimțământ și aprobare separate; vizibilitatea și găsirea unui loc de muncă nu sunt garantate.','Persoană fictivă în căutarea unui loc de muncă, imagine creată cu AI','exemplu','Anunțurile demonstrative nu pot fi încărcate.','Încearcă din nou'],
 pl:['Ciebie też mogą tutaj znaleźć!','Międzynarodowe możliwości dla osób szukających pracy – w lokalnym języku, na stronie Twojego kraju.','Fikcyjne ogłoszenie pokazowe','Bezpłatna rejestracja osoby szukającej pracy','Informacje','Osoby i zdjęcia to fikcyjne przykłady stworzone przy użyciu AI, a nie prawdziwi zarejestrowani kandydaci.','Skoro Ty znalazłeś to ogłoszenie, inni też mogą Cię tutaj znaleźć!','Fachowcy i osoby oferujące pracę mogą poznać Twoją prezentację w wybranych przez Ciebie krajach. Rejestracja osób szukających pracy jest bezpłatna. Publikacja wymaga osobnej zgody i zatwierdzenia; odnalezienie profilu ani znalezienie pracy nie są gwarantowane.','Fikcyjna osoba szukająca pracy, zdjęcie wygenerowane przez AI','przyklad','Nie można załadować ogłoszeń pokazowych.','Spróbuj ponownie'],
 nl:['Ook jij kunt hier gevonden worden!','Internationale mogelijkheden voor werkzoekenden, in de lokale taal op de website van jouw land.','Fictieve voorbeeldadvertentie','Gratis registreren als werkzoekende','Informatie','De personen en beelden zijn fictieve, met AI gemaakte voorbeelden, geen echte geregistreerde werkzoekenden.','Als jij deze advertentie hebt gevonden, kunnen anderen jou hier ook vinden!','Vakmensen en mensen die werk aanbieden kunnen jouw presentatie ontdekken in de landen die jij kiest. Registreren als werkzoekende is gratis. Voor openbare publicatie zijn aparte toestemming en goedkeuring nodig; gevonden worden of werk vinden wordt niet gegarandeerd.','Fictieve werkzoekende, beeld gemaakt met AI','voorbeeld','De voorbeeldadvertenties konden niet worden geladen.','Opnieuw proberen'],
 at:['Auch du kannst hier gefunden werden!','Internationale Möglichkeiten für Arbeitssuchende – in der Landessprache auf der Website deines Landes.','Fiktive Beispielanzeige','Kostenlos als arbeitssuchend registrieren','Information','Personen und Bilder sind fiktive, KI-generierte Beispiele und keine echten registrierten Arbeitssuchenden.','Wenn du diese Anzeige gefunden hast, können andere dich hier ebenfalls finden!','Fachleute und Auftraggeber können deine Vorstellung in den von dir gewählten Ländern entdecken. Die Registrierung für Arbeitssuchende ist kostenlos. Eine öffentliche Veröffentlichung benötigt eine gesonderte Einwilligung und Freigabe; Sichtbarkeit und Beschäftigung werden nicht garantiert.','Fiktive arbeitssuchende Person, KI-generiertes Bild','beispiel','Die Beispielanzeigen konnten nicht geladen werden.','Erneut versuchen'],
 hr:['I tebe mogu pronaći ovdje!','Međunarodne mogućnosti za tražitelje posla – na lokalnom jeziku i stranici tvoje zemlje.','Izmišljeni ogledni oglas','Besplatna registracija za tražitelje posla','Informacije','Osobe i slike izmišljeni su primjeri izrađeni umjetnom inteligencijom, a ne stvarni registrirani tražitelji posla.','Ako si ti pronašao ovaj oglas, i drugi mogu pronaći tebe ovdje!','Majstori i oni koji nude posao mogu upoznati tvoje predstavljanje u zemljama koje odabereš. Registracija za tražitelje posla je besplatna. Javna objava zahtijeva zasebnu privolu i odobrenje; pronalazak profila ili posla nije zajamčen.','Izmišljeni tražitelj posla, slika izrađena umjetnom inteligencijom','primjer','Ogledni oglasi nisu se mogli učitati.','Pokušaj ponovno'],
 rs:['I tebe mogu pronaći ovde!','Međunarodne mogućnosti za one koji traže posao – na lokalnom jeziku i stranici tvoje zemlje.','Izmišljeni primer oglasa','Besplatna registracija za one koji traže posao','Informacije','Osobe i slike su izmišljeni primeri napravljeni pomoću veštačke inteligencije, a ne stvarni registrovani tražioci posla.','Ako si ti pronašao ovaj oglas, i drugi mogu pronaći tebe ovde!','Majstori i oni koji nude posao mogu upoznati tvoje predstavljanje u zemljama koje odabereš. Registracija za one koji traže posao je besplatna. Javna objava zahteva zasebnu saglasnost i odobrenje; pronalazak profila ili posla nije garantovan.','Izmišljeni tražilac posla, slika napravljena veštačkom inteligencijom','primer','Primeri oglasa nisu mogli da se učitaju.','Pokušaj ponovo'],
 rsCyr:['И тебе могу пронаћи овде!','Међународне могућности за оне који траже посао – на локалном језику и страници твоје земље.','Измишљени пример огласа','Бесплатна регистрација за оне који траже посао','Информације','Особе и слике су измишљени примери направљени помоћу вештачке интелигенције, а не стварни регистровани тражиоци посла.','Ако си ти пронашао овај оглас, и други могу пронаћи тебе овде!','Мајстори и они који нуде посао могу упознати твоје представљање у земљама које одабереш. Регистрација за оне који траже посао је бесплатна. Јавна објава захтева засебну сагласност и одобрење; проналазак профила или посла није гарантован.','Измишљени тражилац посла, слика направљена вештачком интелигенцијом','primer','Примери огласа нису могли да се учитају.','Покушај поново'],
 si:['Tudi tebe lahko najdejo tukaj!','Mednarodne možnosti za iskalce zaposlitve – v lokalnem jeziku na strani tvoje države.','Izmišljen predstavitveni oglas','Brezplačna registracija za iskalce zaposlitve','Informacije','Osebe in slike so izmišljeni primeri, ustvarjeni z umetno inteligenco, ne resnični registrirani iskalci zaposlitve.','Če si ti našel ta oglas, lahko drugi tukaj najdejo tudi tebe!','Mojstri in ponudniki dela lahko spoznajo tvojo predstavitev v državah, ki jih izbereš. Registracija za iskalce zaposlitve je brezplačna. Javna objava zahteva ločeno soglasje in odobritev; najdljivost in zaposlitev nista zagotovljeni.','Izmišljen iskalec zaposlitve, slika ustvarjena z umetno inteligenco','primer','Predstavitvenih oglasov ni mogoče naložiti.','Poskusi znova'],
 ba:['I tebe mogu pronaći ovdje!','Međunarodne mogućnosti za osobe koje traže posao – na lokalnom jeziku i stranici tvoje zemlje.','Izmišljeni primjer oglasa','Besplatna registracija za osobe koje traže posao','Informacije','Osobe i slike su izmišljeni primjeri napravljeni pomoću umjetne inteligencije, a ne stvarne registrovane osobe koje traže posao.','Ako si ti pronašao ovaj oglas, i drugi mogu pronaći tebe ovdje!','Majstori i oni koji nude posao mogu upoznati tvoje predstavljanje u zemljama koje odabereš. Registracija za osobe koje traže posao je besplatna. Javna objava zahtijeva zasebnu saglasnost i odobrenje; pronalazak profila ili posla nije garantovan.','Izmišljena osoba koja traži posao, slika napravljena umjetnom inteligencijom','primjer','Primjeri oglasa nisu se mogli učitati.','Pokušaj ponovo'],
 me:['I tebe mogu pronaći ovdje!','Međunarodne mogućnosti za osobe koje traže posao – na lokalnom jeziku i stranici tvoje zemlje.','Izmišljeni primjer oglasa','Besplatna registracija za osobe koje traže posao','Informacije','Osobe i slike su izmišljeni primjeri napravljeni pomoću vještačke inteligencije, a ne stvarne registrovane osobe koje traže posao.','Ako si ti pronašao ovaj oglas, i drugi mogu pronaći tebe ovdje!','Majstori i oni koji nude posao mogu upoznati tvoje predstavljanje u zemljama koje odabereš. Registracija za osobe koje traže posao je besplatna. Javna objava zahtijeva zasebnu saglasnost i odobrenje; pronalazak profila ili posla nije garantovan.','Izmišljena osoba koja traži posao, slika napravljena vještačkom inteligencijom','primjer','Primjeri oglasa nijesu mogli da se učitaju.','Pokušaj ponovo'],
 mk:['И тебе можат да те најдат тука!','Меѓународни можности за барателите на работа – на локалниот јазик и страницата на твојата земја.','Измислен пример на оглас','Бесплатна регистрација за баратели на работа','Информации','Лицата и сликите се измислени примери создадени со вештачка интелигенција, а не вистински регистрирани баратели на работа.','Ако ти го најде овој оглас, и други можат да те најдат тука!','Мајсторите и оние што нудат работа можат да ја запознаат твојата презентација во земјите што ќе ги избереш. Регистрацијата за барателите на работа е бесплатна. За јавно објавување се потребни посебна согласност и одобрение; наоѓањето на профилот или работа не е гарантирано.','Измислен барател на работа, слика создадена со вештачка интелигенција','primer','Примерите на огласи не можеа да се вчитаат.','Обиди се повторно'],
};
copy.de=copy.at;
const advertising=require('./advertising-copy.cjs');
for(const [locale,headline] of Object.entries(advertising.headline)){
 const [title,summary,body,retry]=advertising.context[locale];
 Object.assign(copy[locale],{0:title,1:summary,6:headline,7:body,11:retry});
}
const regionCodes={hu:"HU",ro:"RO",pl:"PL",nl:"NL",at:"AT",de:"DE",hr:"HR",rs:"RS",si:"SI",ba:"BA",me:"ME",mk:"MK",tr:"TR"};
const languageTags={hu:"hu",ro:"ro",pl:"pl",nl:"nl",at:"de-AT",de:"de",hr:"hr",rs:"sr-Latn",rsCyr:"sr-Cyrl",si:"sl",ba:"bs",me:"sr-Latn",mk:"mk"};
const controls={
 hu:["Hirdetés országa","Lakóhely","Minden ország","További bemutatók"],
 ro:["Țara anunțului","Domiciliu","Toate țările","Mai multe exemple"],
 pl:["Kraj ogłoszenia","Miejsce zamieszkania","Wszystkie kraje","Więcej przykładów"],
 nl:["Land van de advertentie","Woonplaats","Alle landen","Meer voorbeelden"],
 at:["Land der Anzeige","Wohnort","Alle Länder","Weitere Beispiele"],
 de:["Land der Anzeige","Wohnort","Alle Länder","Weitere Beispiele"],
 hr:["Zemlja oglasa","Mjesto stanovanja","Sve zemlje","Više primjera"],
 rs:["Zemlja oglasa","Mesto stanovanja","Sve zemlje","Još primera"],
 rsCyr:["Земља огласа","Место становања","Све земље","Још примера"],
 si:["Država oglasa","Kraj bivanja","Vse države","Več primerov"],
 ba:["Zemlja oglasa","Mjesto stanovanja","Sve zemlje","Još primjera"],
 me:["Zemlja oglasa","Mjesto stanovanja","Sve zemlje","Još primjera"],
 mk:["Земја на огласот","Место на живеење","Сите земји","Повеќе примери"]
};
const cityOrder=["hu","ro","pl","nl","at","de","hr","rs","si","ba","me","mk"];
const cities={
 hu:["Budapest","Bukarest","Varsó","Amszterdam","Bécs","Berlin","Zágráb","Belgrád","Ljubljana","Szarajevó","Podgorica","Szkopje"],
 ro:["Budapesta","București","Varșovia","Amsterdam","Viena","Berlin","Zagreb","Belgrad","Ljubljana","Sarajevo","Podgorica","Skopje"],
 pl:["Budapeszt","Bukareszt","Warszawa","Amsterdam","Wiedeń","Berlin","Zagrzeb","Belgrad","Lublana","Sarajewo","Podgorica","Skopje"],
 nl:["Boedapest","Boekarest","Warschau","Amsterdam","Wenen","Berlijn","Zagreb","Belgrado","Ljubljana","Sarajevo","Podgorica","Skopje"],
 de:["Budapest","Bukarest","Warschau","Amsterdam","Wien","Berlin","Zagreb","Belgrad","Ljubljana","Sarajevo","Podgorica","Skopje"],
 hr:["Budimpešta","Bukurešt","Varšava","Amsterdam","Beč","Berlin","Zagreb","Beograd","Ljubljana","Sarajevo","Podgorica","Skoplje"],
 si:["Budimpešta","Bukarešta","Varšava","Amsterdam","Dunaj","Berlin","Zagreb","Beograd","Ljubljana","Sarajevo","Podgorica","Skopje"],
 rsCyr:["Будимпешта","Букурешт","Варшава","Амстердам","Беч","Берлин","Загреб","Београд","Љубљана","Сарајево","Подгорица","Скопље"],
 mk:["Будимпешта","Букурешт","Варшава","Амстердам","Виена","Берлин","Загреб","Белград","Љубљана","Сараево","Подгорица","Скопје"]
};
cities.at=cities.de;cities.rs=cities.hr;cities.ba=cities.hr;cities.me=cities.hr;
const cyrLetters='абвгдѓежзѕиїјклљмнњопрстќуфхцчџшщъыьэюя'.split('');
const latinLetters=['a','b','v','g','d','gj','e','zh','z','dz','i','i','j','k','l','lj','m','n','nj','o','p','r','s','t','kj','u','f','h','c','ch','dj','sh','sht','','y','','e','yu','ya'];
function slug(value){return [...value.toLowerCase()].map(c=>latinLetters[cyrLetters.indexOf(c)]??c).join('').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function dataset(){
 const locales={},records=[];
 for(const[locale,[domain,brand,city,countryName]]of Object.entries(countries)){
  const[title,summary,demoLabel,register,contact,note,headline,body,alt,marker,error,retry]=copy[locale];
   const displayNames=new Intl.DisplayNames([languageTags[locale]],{type:"region"});
   const [countryLabel,residenceLabel,allCountries,more]=controls[locale];
   locales[locale]={title,summary,demoLabel,register,contact,note,error,retry,headline,body,imageAlt:alt,
    countryLabel,residenceLabel,allCountries,more,
    countryNames:Object.fromEntries(Object.entries(regionCodes).map(([code,region])=>[code,displayNames.of(region)])),
    cityNames:Object.fromEntries(cityOrder.map((code,index)=>[code,cities[locale][index]]))};
  const country=locale==='rsCyr'?'rs':locale,script=locale==='rsCyr'||locale==='mk'?'cyr':'lat';
  for(let i=0;i<roles.length;i++){
   const profession=professions[locale][i],displayName=names[locale][i];
   const imageFile=[brand,slug(countryName),slug(city),slug(profession),slug(displayName),marker,script].join('-')+'.webp';
   records.push({id:`PROMO-${locale}-${roles[i]}`,country,script,displayName,profession,roleKey:roles[i],city,countryName,domain,email:'info@'+domain,imageFile,imageUrl:'/assets/worker-promo/'+imageFile,imageAlt:`${alt}: ${displayName}, ${profession}, ${city}; ${domain}`,headline,body,registrationUrl:`https://www.${domain}/registration.php?country=${country}&role=worker${locale==='rsCyr'?'&script=cyr':''}`,status:'demo',source:'platform-marketing',isFictional:true});
  }
 }
  return require('./details.cjs').extend({version:2,locales,records,professions,roles});
}
module.exports={dataset,roles,countries};
if(require.main===module){const fs=require('node:fs');fs.mkdirSync('generated-artifacts/worker-promo',{recursive:true});fs.writeFileSync('generated-artifacts/worker-promo/worker-promo-ads.json',JSON.stringify(dataset(),null,2));console.log('130 transparently fictional, localized promotional examples; no member accounts or phone numbers.');}
