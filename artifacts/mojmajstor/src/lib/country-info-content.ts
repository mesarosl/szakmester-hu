/**
 * Localized, pre-launch information for the SI/HR/BA/RS/ME/MK country
 * catalogue routes only.
 *
 * UI contract: COUNTRY_INFO_CONTENT[locale].pages[pageKey] is always
 * { title, lead, sections: [{ title, paragraphs: string[] }] }.
 * Page keys: information, privacy, cookies, terms, about, contact,
 * howItWorks, advertising, imprint. Locale keys are si, hr, ba, rs-Latn,
 * rs-Cyrl, me and mk. The RS locale keys intentionally differ from the
 * CountryPage copy keys rs-lat and rs-cyr; map them explicitly in the UI.
 * The configured public email has not had its delivery independently checked.
 */
export type MojMajstorInfoLocale =
  | "si"
  | "hr"
  | "ba"
  | "rs-Latn"
  | "rs-Cyrl"
  | "me"
  | "mk";

export type CountryInfoPageKey =
  | "information"
  | "privacy"
  | "cookies"
  | "terms"
  | "about"
  | "contact"
  | "howItWorks"
  | "advertising"
  | "imprint";

export interface CountryInfoPage {
  title: string;
  lead: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
}

export interface MojMajstorCountryInfo {
  labels: {
    country: string;
    brand: string;
    pages: Record<CountryInfoPageKey, string>;
  };
  contact: {
    publicEmail: string;
    emailSource: "existing-site-configuration";
    emailDeliveryVerified: false;
    phone: null;
    postalAddress: null;
  };
  pages: Record<CountryInfoPageKey, CountryInfoPage>;
}

type LocaleDraft = {
  labels: Omit<MojMajstorCountryInfo["labels"], "brand">;
  pages: MojMajstorCountryInfo["pages"];
};

const page = (
  title: string,
  lead: string,
  sections: CountryInfoPage["sections"],
): CountryInfoPage => ({ title, lead, sections });

const hrPages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Informacije za Hrvatsku", "MojMajstor.eu trenutačno prikazuje informativni katalog zanimanja za Hrvatsku koji je u pripremi.", [
    { title: "Što je trenutačno dostupno", paragraphs: [
      "Možete pregledavati objavljene nazive zanimanja i podkategorija te pretraživati katalog. Riječ je o uredničkom pregledu, a ne o popisu dostupnih ili provjerenih majstora.",
      "Javni profili majstora, oglasi za posao i radnike, registracija i slanje novih sadržaja trenutačno nisu aktivirani za ovu pripremnu verziju.",
    ] },
    { title: "Što katalog ne jamči", paragraphs: [
      "Naziv zanimanja nije preporuka niti potvrda stručnosti, ovlaštenja, osiguranja, dostupnosti, cijene ili kvalitete rada određenog pružatelja usluge. U ovoj fazi ne nudimo ugovaranje niti posredovanje.",
      "Za Hrvatsku nije potvrđen oglasni paket ni cjenik. Prije eventualnog pokretanja potrebno je dovršiti uvjete korištenja i podatke o pružatelju usluge.",
    ] },
    { title: "Pitanja i pravne informacije", paragraphs: [
      "Kontaktna stranica navodi adresu e-pošte koja je upisana u postojećoj konfiguraciji web-stranice. Prije objave potrebno je potvrditi da je poštanski sandučić dostupan i dopuniti potpune podatke o pružatelju usluge.",
    ] },
  ]),
  privacy: page("Obavijest o privatnosti za Hrvatsku", "Ova obavijest opisuje trenutačni informativni katalog zanimanja za Hrvatsku i jasno navodi što još treba provjeriti o tehničkoj obradi.", [
    { title: "Tko je voditelj obrade", paragraphs: [
      "Naziv MojMajstor.eu sam po sebi ne utvrđuje identitet fizičke ili pravne osobe koja je voditelj obrade. Puni pravni naziv, adresa za dostavu i potvrđena kontaktna adresa za privatnost još nisu uneseni. To je otvoren podatak o operatoru koji treba utvrditi prije prikupljanja osobnih podataka.",
    ] },
    { title: "Katalog, preglednik i tehnički podaci", paragraphs: [
      "Na pripremljenim stranicama kataloga možete pregledavati kategorije i filtrirati prikazani popis u otvorenoj stranici. Prema pregledanom kodu, taj se upit za pretraživanje obrađuje u pregledniku, a ne šalje zasebnoj tražilici. Stranice kataloga ne traže GPS lokaciju ni pristup geolokaciji preglednika.",
      "Samo na srpskoj verziji, izbor latiničnog ili ćiriličnog pisma može se sačuvati u lokalnoj memoriji preglednika pod ključem mojmajstor:serbian-script kada promijenite pismo. To nije kolačić; izbor ostaje u pregledniku na vašem uređaju.",
      "Web-stranica učitava fontove Google Fonts s domena fonts.googleapis.com i fonts.gstatic.com. Preglednik se pritom povezuje s Googleovim poslužiteljima. Operator još treba provjeriti podatke koji se šalju, konfiguraciju, pravnu osnovu i mogući prijenos u treću zemlju za stvarno korištenu uslugu.",
      "Pri otvaranju stranice preglednik šalje tehničke zahtjeve web-stranici i servisima koji je isporučuju. U takvoj vezi mogu biti tehnički vidljivi IP adresa, vrijeme, zatražena datoteka i podaci o pregledniku. Nije potvrđeno koji se zapisi stvarno pohranjuju, koliko se čuvaju, koji ih pružatelji hostinga primaju ni po kojoj osnovi.",
    ] },
    { title: "Registracija, obrasci i objave", paragraphs: [
      "Pripremna hrvatska verzija kataloga ne prima registracije, zahtjeve za korisnički račun, oglase, ponude ni prijave preko ovih kataloških stranica. Nemojte slati povjerljive ili osjetljive podatke kroz funkciju koja još nije omogućena.",
      "U pregledanom katalogu nema stvaranja računa ni poslužiteljski pohranjenih profila pretraživanja. Ako se kasnije uvede obrazac ili druga funkcija unosa, prije aktivacije treba navesti svrhu, pravnu osnovu, primatelje, rok čuvanja i način brisanja.",
    ] },
    { title: "Vaša prava i upiti", paragraphs: [
      "Prava u vezi s osobnim podacima možete ostvarivati prema stvarnom voditelju obrade. Budući da njegov puni identitet i adresa još nisu poznati, a dostavljivost upisane e-adrese nije provjerena, ova stranica zasad ne može jamčiti pouzdan kanal za zahtjeve.",
      "U Hrvatskoj je Agencija za zaštitu osobnih podataka (AZOP) nadzorno tijelo. Aktualne podatke za kontakt pronađite na azop.hr. Obraćanje nadzornom tijelu ne isključuje druga zakonska prava.",
    ] },
    { title: "Što treba potvrditi prije pokretanja", paragraphs: [
      "Operator treba utvrditi pružatelje hostinga i fontova, stvarne poslužiteljske zapise i rokove brisanja, prijenose podataka, sigurnosne mjere i dostupan kontakt za privatnost. Otvorena pitanja ne mogu se zamijeniti općom tvrdnjom o usklađenosti.",
    ] },
  ]),
  cookies: page("Kolačići i pohrana u pregledniku", "Pripremljeni hrvatski katalog nema skočni prozor za privolu kolačića, a pregledani kod kataloga ne postavlja analitičke ni oglašivačke kolačiće.", [
    { title: "Kolačići na stranicama kataloga", paragraphs: [
      "Pregledane hrvatske komponente kataloga ne postavljaju datoteke kolačića. To što postoji kod za kolačić u neiskorištenoj UI komponenti nije dokaz da se taj kolačić postavlja na stranicama kataloga.",
      "U pregledanom kodu kataloga nisu pronađeni Google Analytics, Meta/Facebook Pixel ni drugi alati za web-analitiku. Zato se ne navode izmišljeni nazivi analitičkih kolačića, rokovi trajanja ili postavke privole.",
    ] },
    { title: "Vanjski fontovi", paragraphs: [
      "Web-stranica učitava fontove Google Fonts s Googleovih poslužitelja. To je vanjski mrežni zahtjev i nije isto što i kolačić koji postavlja ova web-stranica. Operator prije pokretanja treba provjeriti konfiguraciju, primatelje i zahtjeve za pravnu osnovu ili privolu.",
    ] },
    { title: "Lokalna pohrana i vaše postavke", paragraphs: [
      "Hrvatska stranica kataloga čuva tekst pretraživanja samo u trenutačnom stanju stranice; pregledani kod ne pohranjuje ga trajno u kolačić ili localStorage. U ovim stranicama trenutačno nema panela za promjenu privole jer alat za upravljanje privolama nije postavljen.",
      "Iznimka je srpska verzija: odabrano latinično ili ćirilično pismo može se spremiti u lokalnu pohranu preglednika pod ključem mojmajstor:serbian-script. To nije kolačić. Postavku možete ukloniti brisanjem podataka web-stranice u pregledniku; izbor može biti naznačen i parametrom script u adresi stranice.",
      "Vanjske fontove možete blokirati u postavkama preglednika ili mreže. U tom slučaju preglednik će upotrijebiti dostupne zamjenske fontove.",
    ] },
    { title: "Opseg obavijesti", paragraphs: [
      "Ovaj opis odnosi se na pripremljene hrvatske stranice kataloga, a ne automatski na druge dijelove web-stranice ili buduće usluge. Prije uvođenja neobvezne pohrane ili trećih strana treba utvrditi stvarne nazive, svrhe, pružatelje, trajanje pohrane i odgovarajući način privole.",
    ] },
  ]),
  terms: page("Napomene o korištenju za Hrvatsku", "Ove razumljive prethodne napomene opisuju trenutačno dostupan katalog. Nisu dovršeni, pravno pregledani opći uvjeti za pokrenutu uslugu posredovanja ili oglašavanja.", [
    { title: "Trenutačna usluga", paragraphs: [
      "U pripremnoj hrvatskoj verziji možete pregledati urednički popis zanimanja i podkategorija te filtrirati vidljive nazive. Registracija, prijava, javni profili, oglasi, posredovanje i obrasci za slanje sadržaja nisu omogućeni.",
      "Pregledom kataloga ne ugovarate posredovanje, radove s majstorom ni plaćeno oglašavanje. Katalog ne jamči broj ni kvalitetu pružatelja usluga.",
    ] },
    { title: "Primjereno korištenje", paragraphs: [
      "Web-stranicu koristite zakonito i nemojte ometati njezin rad, zaobilaziti ograničenja ili neovlašteno preuzimati sadržaj. Kategorije služe općem informiranju; važne stručne i zakonske uvjete provjerite zasebno.",
      "Naziv kategorije ne potvrđuje da se određena usluga trenutačno nudi u Hrvatskoj niti da je neka osoba ovlaštena za njezino obavljanje.",
    ] },
    { title: "Cijene, buduće funkcije i pružatelj", paragraphs: [
      "Za trenutačno pregledavanje kataloga ne naplaćuje se naknada i ne obećava se cijena budućih funkcija. Eventualne cijene i uvjeti usluge morali bi biti jasno priopćeni prije narudžbe i zasebno ugovoreni.",
      "Puni pravni identitet pružatelja, adresa za dostavu, podaci iz registra i porezni podaci kada su primjenjivi još nisu potvrđeni. Ove pripremne napomene zato nisu potpuna zamjena za uvjete koji će biti potrebni prije pokretanja usluge.",
    ] },
    { title: "Izmjene i obvezna prava", paragraphs: [
      "Katalog se može uređivati radi provjere i održavanja ili privremeno biti nedostupan. Ništa u ovim napomenama ne ograničava prava potrošača ili druga prava koja se prema zakonu ne mogu isključiti.",
    ] },
  ]),
  about: page("O MojMajstoru u Hrvatskoj", "MojMajstor.eu priprema informativnu hrvatsku stranicu s pregledom zanimanja koji se može pretraživati.", [
    { title: "Što pripremamo", paragraphs: [
      "Hrvatski dio nalazi se u pripremnoj fazi. Cilj je ponuditi pregled zanimanja i podkategorija kako bi posjetitelji lakše pronašli naziv usluge koja ih zanima.",
      "Ovo još nije pokrenuta usluga za povezivanje s majstorima. Javni profili, oglasi, registracija i slanje sadržaja trenutačno nisu dostupni.",
    ] },
    { title: "Bez neutemeljenih obećanja", paragraphs: [
      "Samo uvrštavanje zanimanja u katalog ne znači da su majstori provjereni, preporučeni ili certificirani, niti jamči kvalitetu ili dostupnost usluge.",
      "Za ovu zemlju nisu potvrđeni podaci o timu, pravnom obliku, sjedištu ili datumu osnivanja. Ne izmišljamo brojke ni povijest tvrtke.",
    ] },
    { title: "Prije pokretanja", paragraphs: [
      "Prije pokretanja potrebno je potvrditi lokalne podatke pružatelja usluge, pouzdane kontaktne kanale, stvarne funkcije i pravne informacije koje se na njih odnose.",
    ] },
  ]),
  contact: page("Kontakt za Hrvatsku", "Hrvatska verzija je u pripremi; na stranicama kataloga trenutačno nije aktivan kontaktni obrazac.", [
    { title: "Opći upiti", paragraphs: [
      "Postojeća konfiguracija web-stranice navodi info@mojmajstor.eu kao adresu za kontakt. Dostupnost tog poštanskog sandučića nije neovisno provjerena; operator mora potvrditi da prima poruke prije objave ili obrade upita.",
      "Ovdje ne navodimo telefonski broj ni poštansku adresu operatora jer vrijednosti iz starijih stranica nisu potvrđene.",
    ] },
    { title: "Što trenutačno možete napraviti", paragraphs: [
      "Možete pregledavati javni katalog zanimanja i pretraživati nazive. Registracija, prijave, oglasi, poslovi i kontaktni obrasci nisu omogućeni tijekom pripreme.",
      "Nemojte slati osobne isprave, podatke o plaćanju, zdravstvene ili druge povjerljive podatke putem funkcija koje nisu aktivirane.",
    ] },
    { title: "Podaci o operatoru", paragraphs: [
      "Za potpunu kontaktnu i pravnu obavijest još nedostaju pravni naziv operatora, adresa za dostavu i potvrda dostupnog kontaktnog kanala. Pogledajte otvorene podatke na stranici s podacima o pružatelju.",
    ] },
  ]),
  howItWorks: page("Kako funkcionira katalog u Hrvatskoj", "Trenutačno možete pregledati popis kategorija i filtrirati nazive u pregledniku; povezivanje s majstorima još ne funkcionira.", [
    { title: "1. Pregledajte zanimanja", paragraphs: [
      "Otvorite hrvatski katalog i odaberite zanimanje ili podkategoriju. Tako možete vidjeti urednički pripremljene nazive usluga na jednom mjestu.",
    ] },
    { title: "2. Pretražite nazive", paragraphs: [
      "Upišite riječ u pretragu kataloga. Trenutačna pretraga filtrira prikazane nazive u pregledniku; ona ne pretražuje stvarne ili provjerene majstore.",
    ] },
    { title: "3. Još nema slanja upita ni posredovanja", paragraphs: [
      "U ovoj pripremnoj verziji nema potvrđenih javnih profila ni odobrenih prijava. Preko ove stranice ne možete zatražiti ponudu ni objaviti posao, oglas ili profil majstora.",
      "Ako se funkcije naknadno aktiviraju, koraci i uvjeti bit će prikazani prije unosa podataka. Do tada samostalno provjerite stručnost, ovlaštenja, osiguranje, cijenu i reference prije ugovaranja radova.",
    ] },
  ]),
  advertising: page("Oglašavanje i suradnja u Hrvatskoj", "Za pripremni hrvatski katalog trenutačno se ne nude oglasna mjesta ni paketi za oglašavanje.", [
    { title: "Trenutačno stanje", paragraphs: [
      "Ovaj je dio Hrvatske informativni katalog u pripremi. Nema potvrđenog načina rezervacije, oglasnog inventara, podatka o dosegu, obećanog rezultata ni cjenika.",
      "U drugim dijelovima izvornog koda postoje komponente za određena oglasna mjesta. To samo po sebi ne znači da se oglasi prikazuju na ovim stranicama ili da je oglašavanje u Hrvatskoj dostupno.",
    ] },
    { title: "Upiti", paragraphs: [
      "Obrazac za oglašavanje ili obvezujući kanal za narudžbu nije aktiviran. Postojeća konfiguracija navodi info@mojmajstor.eu; prije korištenja treba potvrditi da adresa prima poruke.",
    ] },
    { title: "Prije eventualne narudžbe", paragraphs: [
      "Prije buduće ponude treba utvrditi identitet pružatelja, dostupnost za Hrvatsku, položaj oglasa, trajanje, cijenu, ciljanje i mjerenje te obveze privatnosti i označavanja. Ne obećavaju se unaprijed cijene ni rezultati.",
    ] },
  ]),
  imprint: page("Podaci o pružatelju za Hrvatsku", "Pravni identitet pružatelja usluge još nije u potpunosti potvrđen. Naziv domene nije pravni naziv tvrtke ni cjelovita obavijest o pružatelju.", [
    { title: "Poznati podaci web-stranice", paragraphs: [
      "Naziv web-stranice/brenda: MojMajstor.eu. Postojeća konfiguracija sadrži info@mojmajstor.eu; dostavljivost poruka nije neovisno provjerena.",
      "Namjerno ne navodimo naziv tvrtke, pravni oblik, sjedište, poslovnu adresu, matični ili porezni broj, odgovornu osobu ili naziv nadležnog tijela jer ti podaci nisu potvrđeni.",
    ] },
    { title: "Što treba dodati prije objave", paragraphs: [
      "Operator mora potvrditi puni pravni identitet i adresu za dostavu te provjeriti koje su obvezne oznake pružatelja i odgovorne osobe primjenjive na stvarni način rada. Ovisno o stvarnoj usluzi mogu biti potrebni dodatni podaci.",
      "Treba provjeriti i pružatelje hostinga, tehničke odgovornosti i prava na sadržaj prema stvarno korištenim uslugama i izvorima. Stariji tekstovi na web-stranici nisu pouzdan dokaz tih podataka.",
    ] },
    { title: "Nije potpuna obavijest o pružatelju", paragraphs: [
      "Nedostajući podaci izričita su zapreka objavi kao dovršenog pravnog impressuma. Ova stranica ne predstavlja potpunu obavijest o pružatelju dok operator ne dostavi i potvrdi potrebne podatke.",
    ] },
  ]),
};

const siPages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Informacije za Slovenijo", "MojMajstor.eu trenutno prikazuje informativni katalog storitev za Slovenijo, ki je še v pripravi.", [
    { title: "Kaj je trenutno na voljo", paragraphs: [
      "Pregledujete lahko objavljene nazive dejavnosti in podkategorij ter iščete po katalogu. Gre za uredniški pregled, ne za seznam razpoložljivih ali preverjenih izvajalcev.",
      "Javni profili mojstrov, oglasi za delo ali delavce, registracija in pošiljanje novih objav v tej pripravljalni različici še niso omogočeni.",
    ] },
    { title: "Česa katalog ne zagotavlja", paragraphs: [
      "Vnos dejavnosti ni priporočilo ali potrdilo o usposobljenosti, dovoljenju, zavarovanju, razpoložljivosti, ceni ali kakovosti dela določenega izvajalca. V tej fazi ne ponujamo posredovanja ali sklenitve pogodbe.",
      "Za Slovenijo še ni potrjenega oglasnega paketa ali cenika. Pogoje uporabe in podatke o ponudniku je treba dopolniti pred morebitnim zagonom.",
    ] },
    { title: "Vprašanja in pravne informacije", paragraphs: [
      "Kontaktna stran navaja e-poštni naslov iz obstoječe konfiguracije spletnega mesta. Pred objavo mora upravljavec potrditi, da je predal dosegljiv, in dopolniti svoje popolne podatke.",
    ] },
  ]),
  privacy: page("Obvestilo o zasebnosti za Slovenijo", "To obvestilo opisuje sedanji informativni katalog dejavnosti za Slovenijo in odkrito navaja, kaj je treba še preveriti glede tehnične obdelave.", [
    { title: "Kdo je upravljavec", paragraphs: [
      "Ime MojMajstor.eu samo po sebi ne določa, katera fizična ali pravna oseba je upravljavec. Polno pravno ime, naslov za vročanje in potrjen kontakt za zasebnost še niso objavljeni. Te podatke je treba ugotoviti pred zbiranjem osebnih podatkov.",
    ] },
    { title: "Katalog, brskalnik in tehnični podatki", paragraphs: [
      "Na pripravljenih straneh kataloga lahko pregledujete dejavnosti in filtrirate seznam v trenutno odprti strani. Po pregledani kodi se iskalni izraz ne pošlje ločeni iskalni storitvi. Strani kataloga ne zahtevajo GPS-položaja ali dostopa do lokacijske funkcije brskalnika.",
      "Samo na srbski različici se lahko izbrana latinica ali cirilica shrani v lokalni shrambi brskalnika pod ključem mojmajstor:serbian-script, ko spremenite pisavo. To ni piškotek; izbira ostane v brskalniku na vaši napravi.",
      "Spletno mesto nalaga pisave Google Fonts z domen fonts.googleapis.com in fonts.gstatic.com. Brskalnik se pri tem poveže z Googlovimi strežniki. Upravljavec mora pred zagonom preveriti podatke, ki se prenesejo, konfiguracijo, pravno podlago in morebitni prenos v tretjo državo za dejansko uporabljeno storitev.",
      "Ob odprtju strani brskalnik pošlje tehnične zahteve spletnemu mestu in storitvam, ki ga dostavljajo. Pri takih povezavah so lahko tehnično vidni naslov IP, čas, zahtevana datoteka in podatki o brskalniku. Ni potrjeno, kateri zapisi se shranjujejo, kako dolgo, kateri ponudniki gostovanja jih prejmejo in na kateri pravni podlagi.",
    ] },
    { title: "Registracija, obrazci in objave", paragraphs: [
      "Pripravljena slovenska različica kataloga prek teh strani ne sprejema registracij, zahtevkov za račun, oglasov, ponudb ali prijav. Zaupnih ali občutljivih podatkov ne pošiljajte prek funkcije, ki še ni omogočena.",
      "V pregledanem katalogu ni ustvarjanja računa ali strežniško shranjenih iskalnih profilov. Preden se pozneje omogoči obrazec ali druga funkcija vnosa, je treba določiti namen, pravno podlago, prejemnike, rok hrambe in način izbrisa.",
    ] },
    { title: "Vaše pravice in vprašanja", paragraphs: [
      "Pravice glede osebnih podatkov uveljavljate pri dejanskem upravljavcu. Ker njegovi popolni podatki in naslov še niso znani, dosegljivost vpisanega e-poštnega predala pa ni potrjena, to obvestilo še ne more zagotoviti zanesljivega kanala za zahtevke.",
      "V Sloveniji je nadzorni organ Informacijski pooblaščenec. Aktualne kontaktne podatke najdete na ip-rs.si. Obrnitev na nadzorni organ ne izključuje drugih zakonskih pravic.",
    ] },
    { title: "Kaj je treba razjasniti pred zagonom", paragraphs: [
      "Upravljavec mora opredeliti ponudnike gostovanja in pisav, dejanske strežniške zapise in roke hrambe, prenose podatkov, varnostne ukrepe ter dosegljiv kontakt za zasebnost. Odprtih vprašanj ni mogoče nadomestiti s splošno trditvijo o skladnosti.",
    ] },
  ]),
  cookies: page("Piškotki in shramba brskalnika", "Pripravljeni slovenski katalog nima okna za soglasje za piškotke; pregledana koda kataloga ne nastavlja analitičnih ali oglaševalskih piškotkov.", [
    { title: "Piškotki na straneh kataloga", paragraphs: [
      "Pregledane slovenske komponente kataloga same ne nastavljajo piškotkov. Obstoj kode za piškotek v neuporabljeni komponenti uporabniškega vmesnika ne dokazuje, da se piškotek nastavlja na straneh kataloga.",
      "V pregledani kodi kataloga nismo našli Google Analytics, Meta/Facebook Pixel ali drugega orodja spletne analitike. Zato ne navajamo izmišljenih imen analitičnih piškotkov, rokov ali nastavitev soglasja.",
    ] },
    { title: "Zunanje pisave", paragraphs: [
      "Spletno mesto nalaga pisave Google Fonts z Googlovih strežnikov. To je zunanja omrežna zahteva in ni isto kot piškotek, ki bi ga nastavilo to spletno mesto. Upravljavec mora pred zagonom preveriti konfiguracijo, prejemnike ter zahteve glede pravne podlage ali soglasja.",
    ] },
    { title: "Lokalna shramba in vaše nastavitve", paragraphs: [
      "Iskalni izraz na slovenski strani kataloga ostane samo v trenutnem stanju strani; pregledana koda ga ne shranjuje trajno v piškotek ali localStorage. Na teh straneh trenutno ni nadzorne plošče za spreminjanje soglasja, ker orodje za upravljanje soglasij ni nastavljeno.",
      "Izjema je srbska različica: izbrana latinica ali cirilica se lahko shrani v lokalno shrambo brskalnika pod ključem mojmajstor:serbian-script. To ni piškotek. Nastavitev lahko odstranite z brisanjem podatkov spletnega mesta v brskalniku; izbira je lahko navedena tudi s parametrom script v naslovu strani.",
      "Zunanje pisave lahko blokirate v nastavitvah brskalnika ali omrežja. Brskalnik bo v tem primeru uporabil razpoložljive nadomestne pisave.",
    ] },
    { title: "Obseg obvestila", paragraphs: [
      "Opis velja za pripravljene slovenske strani kataloga, ne samodejno za druge dele spletnega mesta ali prihodnje storitve. Pred uvedbo neobvezne shrambe ali tretjih ponudnikov je treba določiti dejanska imena, namene, ponudnike, obdobja hrambe in ustrezen način soglasja.",
    ] },
  ]),
  terms: page("Informacije o uporabi za Slovenijo", "Te razumljive predhodne informacije opisujejo trenutno berljivi katalog. Ne predstavljajo dokončnih, pravno pregledanih splošnih pogojev za zagnano posredniško ali oglaševalsko storitev.", [
    { title: "Trenutna storitev", paragraphs: [
      "V pripravljeni slovenski različici lahko pregledate uredniški seznam dejavnosti in podkategorij ter filtrirate prikazane nazive. Registracija, prijava, javni profili, oglasi, posredovanje in obrazci za oddajo vsebin niso omogočeni.",
      "Z ogledom kataloga ne naročite posredovanja, ne sklenete pogodbe z mojstrom in ne sklenete plačljivega oglaševalskega dogovora. Katalog ne zagotavlja števila ali kakovosti izvajalcev.",
    ] },
    { title: "Primerna uporaba", paragraphs: [
      "Spletno mesto uporabljajte zakonito in ne motite njegovega delovanja, ne obidite omejitev in ne pridobivajte vsebin brez dovoljenja. Kategorije so namenjene splošni orientaciji; pomembne strokovne in pravne pogoje preverite posebej.",
      "Naziv kategorije ne zagotavlja, da se določena storitev trenutno ponuja v Sloveniji ali da je določena oseba pooblaščena za njeno izvajanje.",
    ] },
    { title: "Cene, prihodnje funkcije in ponudnik", paragraphs: [
      "Za trenutno brskanje po katalogu se ne zaračuna pristojbina in cena prihodnjih funkcij ni obljubljena. Morebitne cene in pogoji bi morali biti jasno sporočeni pred naročilom in dogovorjeni posebej.",
      "Polna pravna identiteta ponudnika, naslov za vročanje, registrski in davčni podatki, kadar so potrebni, še niso potrjeni. Te predhodne informacije zato niso popolno nadomestilo za pogoje, ki bodo potrebni pred zagonom storitve.",
    ] },
    { title: "Spremembe in obvezne pravice", paragraphs: [
      "Katalog se lahko spreminja zaradi vzdrževanja ali preverjanja oziroma je začasno nedosegljiv. Te informacije ne omejujejo pravic potrošnikov ali drugih pravic, ki jih po zakonu ni mogoče izključiti.",
    ] },
  ]),
  about: page("O MojMajstoru v Sloveniji", "MojMajstor.eu pripravlja informativno slovensko stran s pregledom dejavnosti, po katerih je mogoče iskati.", [
    { title: "Kaj pripravljamo", paragraphs: [
      "Slovenski del je še v pripravi. Namen je ponuditi jasen pregled dejavnosti in podkategorij, da obiskovalci lažje prepoznajo naziv storitve, ki jo iščejo.",
      "To še ni zagnana storitev za povezovanje z mojstri. Javni profili, oglasi, registracija in oddaja vsebin trenutno niso na voljo.",
    ] },
    { title: "Brez neutemeljenih obljub o kakovosti", paragraphs: [
      "Sama uvrstitev dejavnosti v katalog ne pomeni, da so mojstri preverjeni, priporočeni ali certificirani, niti ne zagotavlja kakovosti ali razpoložljivosti storitve.",
      "Za to državo nimamo potrjenih podatkov o ekipi, pravni obliki, sedežu ali datumu ustanovitve. Številk ali zgodovine podjetja si ne izmišljamo.",
    ] },
    { title: "Pred zagonom", paragraphs: [
      "Pred zagonom je treba potrditi lokalne podatke ponudnika, zanesljive kontaktne poti, dejanske funkcije in potrebne pravne informacije.",
    ] },
  ]),
  contact: page("Kontakt za Slovenijo", "Slovenska različica je v pripravi; na straneh kataloga trenutno ni aktivnega kontaktnega obrazca.", [
    { title: "Splošna vprašanja", paragraphs: [
      "Obstoječa konfiguracija spletnega mesta kot kontaktni naslov navaja info@mojmajstor.eu. Dosegljivost tega predala ni bila neodvisno preverjena; upravljavec mora pred objavo ali obravnavo vprašanj potrditi, da sprejema pošto.",
      "Telefonske številke in poštnega naslova ponudnika ne navajamo, ker vrednosti s starejših strani niso potrjene.",
    ] },
    { title: "Kaj lahko storite zdaj", paragraphs: [
      "Pregledate lahko javni katalog dejavnosti in iščete po nazivih. Registracija, prijave, oglasi, delovna mesta in kontaktni obrazci med pripravo niso omogočeni.",
      "Prek funkcij, ki niso aktivirane, ne pošiljajte osebnih dokumentov, plačilnih, zdravstvenih ali drugih zaupnih podatkov.",
    ] },
    { title: "Podatki o ponudniku", paragraphs: [
      "Za popolno kontaktno in pravno obvestilo manjkajo pravno ime ponudnika, naslov za vročanje in potrditev dosegljive kontaktne poti. Oglejte si odprte podatke na strani s podatki o ponudniku.",
    ] },
  ]),
  howItWorks: page("Kako deluje katalog v Sloveniji", "Trenutno si lahko ogledate seznam kategorij in lokalno filtrirate nazive v brskalniku; povezovanje z mojstri še ni na voljo.", [
    { title: "1. Preglejte dejavnosti", paragraphs: [
      "Odprite slovenski katalog in izberite dejavnost ali podkategorijo. Tako si ogledate uredniško pripravljene nazive storitev na enem mestu.",
    ] },
    { title: "2. Poiščite nazive", paragraphs: [
      "V iskalno polje kataloga vnesite besedo. Trenutno iskanje v brskalniku filtrira prikazane nazive; ne išče resničnih ali preverjenih mojstrov.",
    ] },
    { title: "3. Brez oddaje povpraševanja ali posredovanja", paragraphs: [
      "V tej pripravljeni različici ni potrjenih javnih profilov ali odobrenih oddaj. Prek te strani ne morete zaprositi za ponudbo ali objaviti dela, oglasa ali profila mojstra.",
      "Če bodo funkcije pozneje omogočene, bodo koraki in pogoji prikazani pred vnosom podatkov. Do takrat sami preverite usposobljenost, dovoljenja, zavarovanje, ceno in reference pred naročilom dela.",
    ] },
  ]),
  advertising: page("Oglaševanje in sodelovanje v Sloveniji", "Za pripravljeni slovenski katalog trenutno ne ponujamo oglasnih mest ali oglaševalskih paketov.", [
    { title: "Trenutno stanje", paragraphs: [
      "Ta slovenski del je informativni katalog v pripravi. Ni potrjenega načina rezervacije, oglasnega prostora, podatka o dosegu, zagotovljenega rezultata ali cenika.",
      "V drugih delih izvorne kode obstajajo komponente za določene oglasne prostore. To samo po sebi ne pomeni, da se oglasi prikazujejo na straneh kataloga ali da je oglaševanje v Sloveniji na voljo.",
    ] },
    { title: "Vprašanja", paragraphs: [
      "Obrazec za oglaševanje ali zavezujoča pot za naročilo ni aktivirana. Obstoječa konfiguracija navaja info@mojmajstor.eu; pred uporabo je treba potrditi, da naslov sprejema sporočila.",
    ] },
    { title: "Pred morebitnim naročilom", paragraphs: [
      "Pred prihodnjo ponudbo je treba določiti identiteto ponudnika, razpoložljivost za Slovenijo, umestitev, trajanje, ceno, ciljanje in merjenje ter obveznosti glede zasebnosti in označevanja. Cene ali rezultati se ne obljubljajo vnaprej.",
    ] },
  ]),
  imprint: page("Podatki o ponudniku za Slovenijo", "Pravna identiteta ponudnika še ni v celoti potrjena. Ime domene ni pravno ime podjetja ali popolno obvestilo o ponudniku.", [
    { title: "Znani podatki spletnega mesta", paragraphs: [
      "Ime spletnega mesta/blagovne znamke: MojMajstor.eu. Obstoječa konfiguracija vsebuje info@mojmajstor.eu; dostavljivost ni neodvisno preverjena.",
      "Namerno ne navajamo imena podjetja, pravne oblike, sedeža, poslovnega naslova, registrske ali davčne številke, zastopnika ali odgovorne osebe, ker ti podatki niso potrjeni.",
    ] },
    { title: "Kaj je treba dopolniti pred objavo", paragraphs: [
      "Upravljavec mora potrditi polno pravno identiteto in naslov za vročanje ter preveriti obvezne podatke o ponudniku in odgovornih osebah glede na dejanski način delovanja. Glede na storitev so lahko potrebni dodatni podatki.",
      "Preveriti je treba tudi ponudnike gostovanja, tehnične odgovornosti in pravice do vsebin glede na dejansko uporabljene storitve in vire. Starejša besedila na spletnem mestu niso zanesljiv dokaz teh podatkov.",
    ] },
    { title: "Ne gre za popolno obvestilo o ponudniku", paragraphs: [
      "Manjkajoči podatki so izrecna ovira za objavo kot dokončanega pravnega obvestila. Ta stran ni popolno obvestilo o ponudniku, dokler upravljavec ne dokaže in potrdi potrebnih podatkov.",
    ] },
  ]),
};

const baPages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Informacije za Bosnu i Hercegovinu", "MojMajstor.eu trenutno prikazuje informativni katalog zanimanja za Bosnu i Hercegovinu koji je u pripremi.", [
    { title: "Šta je trenutno dostupno", paragraphs: [
      "Možete pregledati objavljene nazive zanimanja i potkategorija te pretraživati katalog. Riječ je o uredničkom pregledu, a ne o popisu dostupnih ili provjerenih majstora.",
      "Javni profili majstora, oglasi za posao ili radnike, registracija i slanje novih sadržaja u ovoj pripremnoj verziji još nisu omogućeni.",
    ] },
    { title: "Šta katalog ne garantuje", paragraphs: [
      "Naziv zanimanja nije preporuka niti potvrda stručnosti, ovlaštenja, osiguranja, dostupnosti, cijene ili kvaliteta rada određenog pružaoca usluge. U ovoj fazi ne nudimo posredovanje ni sklapanje ugovora.",
      "Za Bosnu i Hercegovinu nije potvrđen oglasni paket ni cjenovnik. Uslove korištenja i podatke o pružaocu usluge treba dopuniti prije eventualnog pokretanja.",
    ] },
    { title: "Pitanja i pravne informacije", paragraphs: [
      "Kontaktna stranica navodi adresu e-pošte upisanu u postojećoj konfiguraciji web-stranice. Prije objave operator treba potvrditi da je poštanski sandučić dostupan i dopuniti potpune podatke o pružaocu usluge.",
    ] },
  ]),
  privacy: page("Obavještenje o privatnosti za Bosnu i Hercegovinu", "Ovo obavještenje opisuje trenutni informativni katalog zanimanja za Bosnu i Hercegovinu i otvoreno navodi šta još treba provjeriti o tehničkoj obradi.", [
    { title: "Ko je voditelj obrade", paragraphs: [
      "Naziv MojMajstor.eu sam po sebi ne utvrđuje identitet fizičkog ili pravnog lica koje je voditelj obrade. Puni pravni naziv, adresa za dostavu i potvrđen kontakt za privatnost još nisu navedeni. Te podatke treba utvrditi prije prikupljanja ličnih podataka.",
    ] },
    { title: "Katalog, preglednik i tehnički podaci", paragraphs: [
      "Na pripremljenim stranicama kataloga možete pregledati kategorije i filtrirati prikazani popis u otvorenoj stranici. Prema pregledanom kodu, taj se pojam za pretragu ne šalje posebnoj tražilici. Stranice kataloga ne traže GPS lokaciju ni pristup geolokaciji preglednika.",
      "Samo na srpskoj verziji, izbor latiničnog ili ćiriličnog pisma može se sačuvati u lokalnoj memoriji preglednika pod ključem mojmajstor:serbian-script kada promijenite pismo. To nije kolačić; izbor ostaje u pregledniku na vašem uređaju.",
      "Web-stranica učitava fontove Google Fonts s domena fonts.googleapis.com i fonts.gstatic.com. Preglednik se pri tome povezuje s Googleovim serverima. Operator prije pokretanja treba provjeriti podatke koji se prenose, konfiguraciju, pravnu osnovu i mogući prijenos u treću zemlju za stvarno korištenu uslugu.",
      "Pri otvaranju stranice preglednik šalje tehničke zahtjeve web-stranici i servisima koji je isporučuju. U takvoj vezi mogu biti tehnički vidljivi IP adresa, vrijeme, zatražena datoteka i podaci o pregledniku. Nije potvrđeno koji se zapisi pohranjuju, koliko dugo, koji ih pružaoci hostinga primaju ni po kojoj osnovi.",
    ] },
    { title: "Registracija, obrasci i objave", paragraphs: [
      "Pripremna verzija za Bosnu i Hercegovinu preko ovih stranica kataloga ne prima registracije, zahtjeve za račun, oglase, ponude ni prijave. Nemojte slati povjerljive ili osjetljive podatke putem funkcije koja još nije omogućena.",
      "U pregledanom katalogu nema kreiranja računa ni serverski pohranjenih profila pretrage. Ako se kasnije uvede obrazac ili druga funkcija unosa, prije aktivacije treba navesti svrhu, pravnu osnovu, primaoce, rok čuvanja i način brisanja.",
    ] },
    { title: "Vaša prava i upiti", paragraphs: [
      "Prava u vezi s ličnim podacima možete ostvarivati prema stvarnom voditelju obrade. Budući da njegov puni identitet i adresa još nisu poznati, a dostavljivost navedene e-adrese nije potvrđena, ova stranica zasad ne može garantovati pouzdan kanal za zahtjeve.",
      "Nadležno tijelo zavisi od mjerodavnog propisa i okolnosti obrade u Bosni i Hercegovini. Operator treba potvrditi nadležnost i unijeti provjerene podatke za kontakt tijela prije nego što pruži lokalne upute za pritužbu.",
    ] },
    { title: "Šta treba razjasniti prije pokretanja", paragraphs: [
      "Operator treba utvrditi pružaoce hostinga i fontova, stvarne serverske zapise i rokove čuvanja, prenose podataka, sigurnosne mjere i dostupan kontakt za privatnost. Otvorena pitanja ne mogu se zamijeniti općom tvrdnjom o usklađenosti.",
    ] },
  ]),
  cookies: page("Kolačići i pohrana u pregledniku", "Pripremljeni katalog za Bosnu i Hercegovinu nema prozor za saglasnost za kolačiće; pregledani kod kataloga ne postavlja analitičke ni oglašivačke kolačiće.", [
    { title: "Kolačići na stranicama kataloga", paragraphs: [
      "Pregledane komponente kataloga za Bosnu i Hercegovinu same ne postavljaju datoteke kolačića. Postojanje koda za kolačić u neiskorištenoj UI komponenti nije dokaz da se taj kolačić postavlja na stranicama kataloga.",
      "U pregledanom kodu kataloga nisu pronađeni Google Analytics, Meta/Facebook Pixel ni drugi alati za web-analitiku. Zato ne navodimo izmišljene nazive analitičkih kolačića, rokove trajanja ili postavke saglasnosti.",
    ] },
    { title: "Vanjski fontovi", paragraphs: [
      "Web-stranica učitava fontove Google Fonts s Googleovih servera. To je vanjski mrežni zahtjev, a ne isto što i kolačić koji postavlja ova web-stranica. Operator prije pokretanja treba provjeriti konfiguraciju, primaoce i zahtjeve za pravnu osnovu ili saglasnost.",
    ] },
    { title: "Lokalna pohrana i vaše postavke", paragraphs: [
      "Tekst pretrage na stranici kataloga ostaje samo u trenutnom stanju stranice; pregledani kod ga ne pohranjuje trajno u kolačić ili localStorage. Na ovim stranicama trenutno nema panela za promjenu saglasnosti jer alat za upravljanje saglasnostima nije postavljen.",
      "Izuzetak je srpska verzija: izabrano latinično ili ćirilično pismo može se sačuvati u lokalnoj pohrani preglednika pod ključem mojmajstor:serbian-script. To nije kolačić. Postavku možete ukloniti brisanjem podataka web-stranice u pregledniku; izbor može biti naveden i parametrom script u adresi stranice.",
      "Vanjske fontove možete blokirati u postavkama preglednika ili mreže. Preglednik će tada koristiti dostupne zamjenske fontove.",
    ] },
    { title: "Opseg obavještenja", paragraphs: [
      "Ovaj opis odnosi se na pripremljene stranice kataloga za Bosnu i Hercegovinu, a ne automatski na druge dijelove web-stranice ili buduće usluge. Prije uvođenja neobavezne pohrane ili trećih strana treba utvrditi stvarne nazive, svrhe, pružaoce, trajanje pohrane i odgovarajući način saglasnosti.",
    ] },
  ]),
  terms: page("Informacije o korištenju za Bosnu i Hercegovinu", "Ove razumljive prethodne informacije opisuju trenutno dostupan katalog. Nisu dovršeni, pravno pregledani opći uslovi za pokrenutu uslugu posredovanja ili oglašavanja.", [
    { title: "Trenutna usluga", paragraphs: [
      "U pripremnoj verziji možete pregledati urednički popis zanimanja i potkategorija te filtrirati prikazane nazive. Registracija, prijava, javni profili, oglasi, posredovanje i obrasci za slanje sadržaja nisu omogućeni.",
      "Pregledom kataloga ne ugovarate posredovanje, ne sklapate ugovor s majstorom niti plaćeni oglasni aranžman. Katalog ne garantuje broj ni kvalitet pružalaca usluga.",
    ] },
    { title: "Primjereno korištenje", paragraphs: [
      "Web-stranicu koristite zakonito i nemojte ometati njen rad, zaobilaziti ograničenja ili neovlašteno preuzimati sadržaj. Kategorije služe općoj orijentaciji; važne stručne i zakonske uslove provjerite posebno.",
      "Naziv kategorije ne potvrđuje da se određena usluga trenutno nudi u Bosni i Hercegovini niti da je određena osoba ovlaštena da je obavlja.",
    ] },
    { title: "Cijene, buduće funkcije i pružalac", paragraphs: [
      "Za trenutno pregledanje kataloga ne naplaćuje se naknada i ne obećava se cijena budućih funkcija. Eventualne cijene i uslovi morali bi biti jasno navedeni prije narudžbe i posebno dogovoreni.",
      "Puni pravni identitet pružaoca, adresa za dostavu, registracijski i porezni podaci kada su primjenjivi još nisu potvrđeni. Ove pripremne informacije zato nisu potpuna zamjena za uslove potrebne prije pokretanja usluge.",
    ] },
    { title: "Izmjene i obavezna prava", paragraphs: [
      "Katalog se može uređivati radi održavanja ili provjere ili privremeno biti nedostupan. Ništa u ovim informacijama ne ograničava potrošačka ili druga zakonska prava koja se ne mogu isključiti.",
    ] },
  ]),
  about: page("O MojMajstoru u Bosni i Hercegovini", "MojMajstor.eu priprema informativnu stranicu s pregledom zanimanja za Bosnu i Hercegovinu koju je moguće pretraživati.", [
    { title: "Šta pripremamo", paragraphs: [
      "Dio za Bosnu i Hercegovinu je u pripremnoj fazi. Cilj je ponuditi pregled zanimanja i potkategorija kako bi posjetioci lakše prepoznali naziv usluge koja ih zanima.",
      "Ovo još nije pokrenuta usluga povezivanja s majstorima. Javni profili, oglasi, registracija i slanje sadržaja trenutno nisu dostupni.",
    ] },
    { title: "Bez neutemeljenih obećanja o kvalitetu", paragraphs: [
      "Samo uvrštavanje zanimanja u katalog ne znači da su majstori provjereni, preporučeni ili certificirani, niti garantuje kvalitet ili dostupnost usluge.",
      "Za ovu zemlju nisu potvrđeni podaci o timu, pravnom obliku, sjedištu ili datumu osnivanja. Ne izmišljamo brojke ni historiju firme.",
    ] },
    { title: "Prije pokretanja", paragraphs: [
      "Prije pokretanja treba potvrditi lokalne podatke pružaoca, pouzdane kontaktne kanale, stvarne funkcije i potrebne pravne informacije.",
    ] },
  ]),
  contact: page("Kontakt za Bosnu i Hercegovinu", "Verzija za Bosnu i Hercegovinu je u pripremi; na stranicama kataloga trenutno nema aktivnog kontakt obrasca.", [
    { title: "Opći upiti", paragraphs: [
      "Postojeća konfiguracija web-stranice navodi info@mojmajstor.eu kao adresu za kontakt. Dostupnost tog sandučeta nije nezavisno provjerena; operator treba potvrditi da prima poruke prije objave ili obrade upita.",
      "Telefonski broj i poštansku adresu operatora ne navodimo jer vrijednosti sa starijih stranica nisu potvrđene.",
    ] },
    { title: "Šta trenutno možete uraditi", paragraphs: [
      "Možete pregledati javni katalog zanimanja i pretraživati nazive. Registracija, prijave, oglasi, poslovi i kontaktni obrasci nisu omogućeni tokom pripreme.",
      "Nemojte slati lične dokumente, podatke o plaćanju, zdravstvene ili druge povjerljive podatke putem funkcija koje nisu aktivirane.",
    ] },
    { title: "Podaci o operatoru", paragraphs: [
      "Za potpunu kontaktnu i pravnu obavijest još nedostaju pravni naziv operatora, adresa za dostavu i potvrda dostupnog kontaktnog kanala. Pogledajte otvorene podatke na stranici s podacima o pružaocu.",
    ] },
  ]),
  howItWorks: page("Kako funkcioniše katalog u Bosni i Hercegovini", "Trenutno možete pregledati popis kategorija i lokalno filtrirati nazive u pregledniku; povezivanje s majstorima još nije dostupno.", [
    { title: "1. Pregledajte zanimanja", paragraphs: [
      "Otvorite katalog za Bosnu i Hercegovinu i izaberite zanimanje ili potkategoriju. Tako ćete na jednom mjestu vidjeti urednički pripremljene nazive usluga.",
    ] },
    { title: "2. Pretražite nazive", paragraphs: [
      "Unesite riječ u pretragu kataloga. Trenutna pretraga filtrira prikazane nazive u pregledniku; ne pretražuje stvarne niti provjerene majstore.",
    ] },
    { title: "3. Još nema slanja upita ni posredovanja", paragraphs: [
      "U ovoj pripremnoj verziji nema potvrđenih javnih profila ni odobrenih prijava. Preko ove stranice ne možete zatražiti ponudu ni objaviti posao, oglas ili profil majstora.",
      "Ako se funkcije kasnije aktiviraju, koraci i uslovi bit će prikazani prije unosa podataka. Do tada samostalno provjerite stručnost, ovlaštenja, osiguranje, cijenu i reference prije ugovaranja radova.",
    ] },
  ]),
  advertising: page("Oglašavanje i saradnja u Bosni i Hercegovini", "Za pripremni katalog u Bosni i Hercegovini trenutno se ne nude oglasna mjesta ni paketi za oglašavanje.", [
    { title: "Trenutno stanje", paragraphs: [
      "Ovaj dio je informativni katalog u pripremi. Nema potvrđenog načina rezervacije, oglasnog prostora, podatka o dosegu, obećanog rezultata ni cjenovnika.",
      "U drugim dijelovima izvornog koda postoje komponente za određena oglasna mjesta. To samo po sebi ne znači da se oglasi prikazuju na ovim stranicama ili da je oglašavanje u Bosni i Hercegovini dostupno.",
    ] },
    { title: "Upiti", paragraphs: [
      "Obrazac za oglašavanje ili obavezujući kanal za narudžbu nije aktiviran. Postojeća konfiguracija navodi info@mojmajstor.eu; prije korištenja treba potvrditi da adresa prima poruke.",
    ] },
    { title: "Prije eventualne narudžbe", paragraphs: [
      "Prije buduće ponude treba utvrditi identitet pružaoca, dostupnost za Bosnu i Hercegovinu, položaj oglasa, trajanje, cijenu, ciljanje i mjerenje te obaveze privatnosti i označavanja. Cijene ili rezultati ne obećavaju se unaprijed.",
    ] },
  ]),
  imprint: page("Podaci o pružaocu za Bosnu i Hercegovinu", "Pravni identitet pružaoca usluge još nije u potpunosti potvrđen. Naziv domene nije pravni naziv firme ni potpuna obavijest o pružaocu.", [
    { title: "Poznati podaci web-stranice", paragraphs: [
      "Naziv web-stranice/brenda: MojMajstor.eu. Postojeća konfiguracija sadrži info@mojmajstor.eu; dostavljivost nije nezavisno provjerena.",
      "Namjerno ne navodimo naziv firme, pravni oblik, sjedište, poslovnu adresu, registracijski ili porezni broj, zastupnika ili odgovornu osobu jer ti podaci nisu potvrđeni.",
    ] },
    { title: "Šta treba dopuniti prije objave", paragraphs: [
      "Operator mora potvrditi puni pravni identitet i adresu za dostavu te provjeriti obavezne podatke o pružaocu i odgovornim osobama prema stvarnom načinu rada. Zavisno od usluge mogu biti potrebni dodatni podaci.",
      "Treba provjeriti i pružaoce hostinga, tehničke odgovornosti i prava na sadržaj prema stvarno korištenim uslugama i izvorima. Stariji tekstovi web-stranice nisu pouzdan dokaz tih podataka.",
    ] },
    { title: "Nije potpuna obavijest o pružaocu", paragraphs: [
      "Nedostajući podaci izričita su prepreka objavi kao završenog pravnog impressuma. Ova stranica nije potpuna obavijest o pružaocu dok operator ne dokaže i potvrdi potrebne podatke.",
    ] },
  ]),
};

const srPages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Informacije za Srbiju", "MojMajstor.eu trenutno prikazuje informativni katalog zanimanja za Srbiju koji je u pripremi.", [
    { title: "Šta je trenutno dostupno", paragraphs: [
      "Možete pregledati objavljene nazive zanimanja i potkategorija i pretraživati katalog. Reč je o uredničkom pregledu, a ne o spisku dostupnih ili proverenih majstora.",
      "Javni profili majstora, oglasi za posao ili radnike, registracija i slanje novih sadržaja u ovoj pripremnoj verziji još nisu omogućeni.",
    ] },
    { title: "Šta katalog ne garantuje", paragraphs: [
      "Naziv zanimanja nije preporuka niti potvrda stručnosti, ovlašćenja, osiguranja, dostupnosti, cene ili kvaliteta rada određenog pružaoca usluge. U ovoj fazi ne nudimo posredovanje ni sklapanje ugovora.",
      "Za Srbiju nije potvrđen oglasni paket ni cenovnik. Uslove korišćenja i podatke o pružaocu usluge treba dopuniti pre eventualnog pokretanja.",
    ] },
    { title: "Pitanja i pravne informacije", paragraphs: [
      "Kontakt stranica navodi adresu e-pošte upisanu u postojećoj konfiguraciji veb-sajta. Pre objave operator treba da potvrdi da je sanduče dostupno i dopuni potpune podatke o pružaocu usluge.",
    ] },
  ]),
  privacy: page("Obaveštenje o privatnosti za Srbiju", "Ovo obaveštenje opisuje trenutni informativni katalog zanimanja za Srbiju i otvoreno navodi šta još treba proveriti o tehničkoj obradi.", [
    { title: "Ko je rukovalac", paragraphs: [
      "Naziv MojMajstor.eu sam po sebi ne utvrđuje identitet fizičkog ili pravnog lica koje je rukovalac. Puni pravni naziv, adresa za dostavu i potvrđen kontakt za privatnost još nisu navedeni. Te podatke treba utvrditi pre prikupljanja podataka o ličnosti.",
    ] },
    { title: "Katalog, pregledač i tehnički podaci", paragraphs: [
      "Na pripremljenim stranicama kataloga možete pregledati kategorije i filtrirati prikazani spisak u otvorenoj stranici. Prema pregledanom kodu, izraz za pretragu ne šalje se posebnom pretraživaču. Stranice kataloga ne traže GPS lokaciju niti pristup geolokaciji pregledača.",
      "Samo na srpskoj verziji, izbor latinice ili ćirilice može se sačuvati u lokalnoj memoriji pregledača pod ključem mojmajstor:serbian-script kada promijenite pismo. To nije kolačić; izbor ostaje u pregledaču na vašem uređaju.",
      "Veb-sajt učitava fontove Google Fonts sa domena fonts.googleapis.com i fonts.gstatic.com. Pregledač se tada povezuje sa Google serverima. Operator treba da proveri podatke koji se prenose, konfiguraciju, pravni osnov i mogući prenos u treću zemlju za stvarno korišćenu uslugu.",
      "Pri otvaranju stranice pregledač šalje tehničke zahteve veb-sajtu i servisima koji ga isporučuju. U takvoj vezi tehnički mogu biti vidljivi IP adresa, vreme, tražena datoteka i podaci o pregledaču. Nije potvrđeno koji se zapisi stvarno čuvaju, koliko dugo, koji ih hosting provajderi primaju ni po kom osnovu.",
    ] },
    { title: "Registracija, obrasci i objave", paragraphs: [
      "Pripremna verzija kataloga za Srbiju preko ovih stranica ne prima registracije, zahteve za nalog, oglase, ponude ni prijave. Nemojte slati poverljive ili osetljive podatke putem funkcije koja još nije omogućena.",
      "U pregledanom katalogu nema kreiranja naloga ni serverski sačuvanih profila pretrage. Ako se kasnije uvede obrazac ili druga funkcija unosa, pre aktivacije treba navesti svrhu, pravni osnov, primaoce, rok čuvanja i način brisanja.",
    ] },
    { title: "Vaša prava i pritužbe", paragraphs: [
      "Prava u vezi sa podacima o ličnosti možete ostvarivati prema stvarnom rukovaocu. Budući da njegov puni identitet i adresa još nisu poznati, a dostavljivost navedene e-adrese nije potvrđena, ova stranica zasad ne može garantovati pouzdan kanal za zahteve.",
      "Nadležni organ za zaštitu podataka o ličnosti u Srbiji je Poverenik za informacije od javnog značaja i zaštitu podataka o ličnosti. Aktuelne kontakt-podatke treba proveriti na poverenik.rs. Obraćanje organu ne isključuje druga zakonska prava.",
    ] },
    { title: "Šta treba razjasniti pre pokretanja", paragraphs: [
      "Operator treba da utvrdi hosting i pružaoce fontova, stvarne serverske zapise i rokove čuvanja, prenose podataka, bezbednosne mere i dostupan kontakt za privatnost. Otvorena pitanja ne mogu se zameniti opštom tvrdnjom o usklađenosti.",
    ] },
  ]),
  cookies: page("Kolačići i skladištenje u pregledaču", "Pripremljeni katalog za Srbiju nema prozor za saglasnost za kolačiće; pregledani kod kataloga ne postavlja analitičke ni reklamne kolačiće.", [
    { title: "Kolačići na stranicama kataloga", paragraphs: [
      "Pregledane komponente kataloga za Srbiju same ne postavljaju datoteke kolačića. Postojanje koda za kolačić u nekorišćenoj UI komponenti nije dokaz da se taj kolačić postavlja na stranicama kataloga.",
      "U pregledanom kodu kataloga nisu pronađeni Google Analytics, Meta/Facebook Pixel ni drugi alati za veb-analitiku. Zato ne navodimo izmišljene nazive analitičkih kolačića, rokove trajanja ili postavke saglasnosti.",
    ] },
    { title: "Spoljni fontovi", paragraphs: [
      "Veb-sajt učitava fontove Google Fonts sa Google servera. To je spoljni mrežni zahtev, a ne isto što i kolačić koji postavlja ovaj veb-sajt. Operator treba da proveri konfiguraciju, primaoce i zahteve za pravni osnov ili saglasnost pre pokretanja.",
    ] },
    { title: "Lokalno skladištenje i vaše postavke", paragraphs: [
      "Tekst pretrage na stranici kataloga ostaje samo u trenutnom stanju stranice; pregledani kod ga ne čuva trajno u kolačiću ili localStorage. Na ovim stranicama trenutno nema panela za promenu saglasnosti jer alat za upravljanje saglasnostima nije podešen.",
      "Izuzetak je srpska verzija: izabrana latinica ili ćirilica može se sačuvati u lokalnoj pohrani pregledača pod ključem mojmajstor:serbian-script. To nije kolačić. Postavku možete ukloniti brisanjem podataka veb-sajta u pregledaču; izbor može biti naveden i parametrom script u adresi stranice.",
      "Spoljne fontove možete blokirati u postavkama pregledača ili mreže. Pregledač će tada koristiti dostupne zamenske fontove.",
    ] },
    { title: "Opseg obaveštenja", paragraphs: [
      "Ovaj opis odnosi se na pripremljene stranice kataloga za Srbiju, a ne automatski na druge delove veb-sajta ili buduće usluge. Pre uvođenja neobaveznog skladištenja ili trećih strana treba utvrditi stvarne nazive, svrhe, pružaoce, trajanje čuvanja i odgovarajući način saglasnosti.",
    ] },
  ]),
  terms: page("Informacije o korišćenju za Srbiju", "Ove razumljive prethodne informacije opisuju trenutno dostupan katalog. Nisu dovršeni, pravno pregledani opšti uslovi za pokrenutu uslugu posredovanja ili oglašavanja.", [
    { title: "Trenutna usluga", paragraphs: [
      "U pripremnoj verziji možete pregledati urednički spisak zanimanja i potkategorija i filtrirati prikazane nazive. Registracija, prijava, javni profili, oglasi, posredovanje i obrasci za slanje sadržaja nisu omogućeni.",
      "Pregledom kataloga ne ugovarate posredovanje, ne sklapate ugovor sa majstorom niti plaćeni reklamni aranžman. Katalog ne garantuje broj ni kvalitet pružalaca usluga.",
    ] },
    { title: "Primereno korišćenje", paragraphs: [
      "Veb-sajt koristite zakonito i nemojte ometati njegov rad, zaobilaziti ograničenja ili neovlašćeno preuzimati sadržaj. Kategorije služe opštoj orijentaciji; važne stručne i zakonske uslove proverite posebno.",
      "Naziv kategorije ne potvrđuje da se određena usluga trenutno nudi u Srbiji niti da je određeno lice ovlašćeno da je obavlja.",
    ] },
    { title: "Cene, buduće funkcije i pružalac", paragraphs: [
      "Za trenutno pregledanje kataloga ne naplaćuje se naknada i ne obećava se cena budućih funkcija. Eventualne cene i uslovi morali bi biti jasno saopšteni pre naručivanja i posebno dogovoreni.",
      "Puni pravni identitet pružaoca, adresa za dostavu, registracioni i poreski podaci kada su primenljivi još nisu potvrđeni. Ove pripremne informacije zato nisu potpuna zamena za uslove potrebne pre pokretanja usluge.",
    ] },
    { title: "Izmene i obavezna prava", paragraphs: [
      "Katalog se može menjati radi održavanja ili provere ili privremeno biti nedostupan. Ništa u ovim informacijama ne ograničava potrošačka ili druga prava koja se po zakonu ne mogu isključiti.",
    ] },
  ]),
  about: page("O MojMajstoru u Srbiji", "MojMajstor.eu priprema informativnu stranicu za Srbiju sa pregledom zanimanja koji se može pretraživati.", [
    { title: "Šta pripremamo", paragraphs: [
      "Deo za Srbiju je u pripremnoj fazi. Cilj je da ponudi pregled zanimanja i potkategorija kako bi posetioci lakše prepoznali naziv usluge koja ih zanima.",
      "Ovo još nije pokrenuta usluga povezivanja sa majstorima. Javni profili, oglasi, registracija i slanje sadržaja trenutno nisu dostupni.",
    ] },
    { title: "Bez neutemeljenih obećanja o kvalitetu", paragraphs: [
      "Samo uvrštavanje zanimanja u katalog ne znači da su majstori provereni, preporučeni ili sertifikovani, niti garantuje kvalitet ili dostupnost usluge.",
      "Za ovu zemlju nisu potvrđeni podaci o timu, pravnom obliku, sedištu ili datumu osnivanja. Ne izmišljamo brojke ni istoriju firme.",
    ] },
    { title: "Pre pokretanja", paragraphs: [
      "Pre pokretanja treba potvrditi lokalne podatke pružaoca, pouzdane kontaktne kanale, stvarne funkcije i potrebne pravne informacije.",
    ] },
  ]),
  contact: page("Kontakt za Srbiju", "Verzija za Srbiju je u pripremi; na stranicama kataloga trenutno nema aktivnog kontakt obrasca.", [
    { title: "Opšti upiti", paragraphs: [
      "Postojeća konfiguracija veb-sajta navodi info@mojmajstor.eu kao kontakt-adresu. Dostupnost tog sandučeta nije nezavisno proverena; operator treba da potvrdi da prima poruke pre objave ili obrade upita.",
      "Telefonski broj i poštansku adresu operatora ne navodimo jer vrednosti sa starijih stranica nisu potvrđene.",
    ] },
    { title: "Šta trenutno možete da uradite", paragraphs: [
      "Možete pregledati javni katalog zanimanja i pretraživati nazive. Registracija, prijave, oglasi, poslovi i kontakt obrasci nisu omogućeni tokom pripreme.",
      "Nemojte slati lične isprave, podatke o plaćanju, zdravstvene ili druge poverljive podatke putem funkcija koje nisu aktivirane.",
    ] },
    { title: "Podaci o operatoru", paragraphs: [
      "Za potpuno kontaktno i pravno obaveštenje još nedostaju pravni naziv operatora, adresa za dostavu i potvrda dostupnog kontakt-kanala. Pogledajte otvorene podatke na stranici sa podacima o pružaocu.",
    ] },
  ]),
  howItWorks: page("Kako funkcioniše katalog u Srbiji", "Trenutno možete pregledati spisak kategorija i lokalno filtrirati nazive u pregledaču; povezivanje sa majstorima još nije dostupno.", [
    { title: "1. Pregledajte zanimanja", paragraphs: [
      "Otvorite katalog za Srbiju i izaberite zanimanje ili potkategoriju. Tako ćete na jednom mestu videti urednički pripremljene nazive usluga.",
    ] },
    { title: "2. Pretražite nazive", paragraphs: [
      "Unesite reč u pretragu kataloga. Trenutna pretraga filtrira prikazane nazive u pregledaču; ne pretražuje stvarne niti proverene majstore.",
    ] },
    { title: "3. Još nema slanja upita ni posredovanja", paragraphs: [
      "U ovoj pripremnoj verziji nema potvrđenih javnih profila ni odobrenih prijava. Putem ove stranice ne možete zatražiti ponudu ni objaviti posao, oglas ili profil majstora.",
      "Ako se funkcije kasnije aktiviraju, koraci i uslovi biće prikazani pre unosa podataka. Do tada samostalno proverite stručnost, ovlašćenja, osiguranje, cenu i reference pre ugovaranja radova.",
    ] },
  ]),
  advertising: page("Oglašavanje i saradnja u Srbiji", "Za pripremni katalog u Srbiji trenutno se ne nude oglasna mesta ni paketi za oglašavanje.", [
    { title: "Trenutno stanje", paragraphs: [
      "Ovaj deo je informativni katalog u pripremi. Nema potvrđenog načina rezervacije, oglasnog prostora, podatka o dosegu, obećanog rezultata ni cenovnika.",
      "U drugim delovima izvornog koda postoje komponente za određena oglasna mesta. To samo po sebi ne znači da se oglasi prikazuju na ovim stranicama ili da je oglašavanje u Srbiji dostupno.",
    ] },
    { title: "Upiti", paragraphs: [
      "Obrazac za oglašavanje ili obavezujući kanal za naručivanje nije aktiviran. Postojeća konfiguracija navodi info@mojmajstor.eu; pre korišćenja treba potvrditi da adresa prima poruke.",
    ] },
    { title: "Pre eventualnog naručivanja", paragraphs: [
      "Pre buduće ponude treba utvrditi identitet pružaoca, dostupnost za Srbiju, položaj oglasa, trajanje, cenu, ciljanje i merenje te obaveze privatnosti i označavanja. Cene ili rezultati ne obećavaju se unapred.",
    ] },
  ]),
  imprint: page("Podaci o pružaocu za Srbiju", "Pravni identitet pružaoca usluge još nije u potpunosti potvrđen. Naziv domena nije pravni naziv firme ni potpuno obaveštenje o pružaocu.", [
    { title: "Poznati podaci veb-sajta", paragraphs: [
      "Naziv veb-sajta/brenda: MojMajstor.eu. Postojeća konfiguracija sadrži info@mojmajstor.eu; dostavljivost nije nezavisno proverena.",
      "Namerno ne navodimo naziv firme, pravni oblik, sedište, poslovnu adresu, registracioni ili poreski broj, zastupnika ili odgovorno lice jer ti podaci nisu potvrđeni.",
    ] },
    { title: "Šta treba dopuniti pre objave", paragraphs: [
      "Operator mora da potvrdi puni pravni identitet i adresu za dostavu i proveri obavezne podatke o pružaocu i odgovornim licima prema stvarnom načinu rada. Zavisno od usluge mogu biti potrebni dodatni podaci.",
      "Treba proveriti i hosting provajdere, tehničke odgovornosti i prava na sadržaj prema stvarno korišćenim uslugama i izvorima. Stariji tekstovi veb-sajta nisu pouzdan dokaz tih podataka.",
    ] },
    { title: "Nije potpuno obaveštenje o pružaocu", paragraphs: [
      "Nedostajući podaci izričita su prepreka objavi kao završenog pravnog impresuma. Ova stranica nije potpuno obaveštenje o pružaocu dok operator ne dokaže i potvrdi potrebne podatke.",
    ] },
  ]),
};

const mePages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Informacije za Crnu Goru", "MojMajstor.eu trenutno prikazuje informativni katalog zanimanja za Crnu Goru koji je u pripremi.", [
    { title: "Šta je trenutno dostupno", paragraphs: [
      "Možete pregledati objavljene nazive zanimanja i potkategorija i pretraživati katalog. Riječ je o uredničkom pregledu, a ne o spisku dostupnih ili provjerenih majstora.",
      "Javni profili majstora, oglasi za posao ili radnike, registracija i slanje novih sadržaja u ovoj pripremnoj verziji još nijesu omogućeni.",
    ] },
    { title: "Šta katalog ne garantuje", paragraphs: [
      "Naziv zanimanja nije preporuka niti potvrda stručnosti, ovlašćenja, osiguranja, dostupnosti, cijene ili kvaliteta rada određenog pružaoca usluge. U ovoj fazi ne nudimo posredovanje ni sklapanje ugovora.",
      "Za Crnu Goru nije potvrđen oglasni paket ni cjenovnik. Uslove korišćenja i podatke o pružaocu usluge treba dopuniti prije eventualnog pokretanja.",
    ] },
    { title: "Pitanja i pravne informacije", paragraphs: [
      "Kontakt stranica navodi adresu e-pošte upisanu u postojećoj konfiguraciji veb-sajta. Prije objave operator treba da potvrdi da je sanduče dostupno i dopuni potpune podatke o pružaocu usluge.",
    ] },
  ]),
  privacy: page("Obavještenje o privatnosti za Crnu Goru", "Ovo obavještenje opisuje trenutni informativni katalog zanimanja za Crnu Goru i otvoreno navodi šta još treba provjeriti o tehničkoj obradi.", [
    { title: "Ko je rukovalac", paragraphs: [
      "Naziv MojMajstor.eu sam po sebi ne utvrđuje identitet fizičkog ili pravnog lica koje je rukovalac. Puni pravni naziv, adresa za dostavu i potvrđen kontakt za privatnost još nijesu navedeni. Te podatke treba utvrditi prije prikupljanja podataka o ličnosti.",
    ] },
    { title: "Katalog, pregledač i tehnički podaci", paragraphs: [
      "Na pripremljenim stranicama kataloga možete pregledati kategorije i filtrirati prikazani spisak u otvorenoj stranici. Prema pregledanom kodu, izraz za pretragu ne šalje se posebnom pretraživaču. Stranice kataloga ne traže GPS lokaciju niti pristup geolokaciji pregledača.",
      "Veb-sajt učitava fontove Google Fonts sa domena fonts.googleapis.com i fonts.gstatic.com. Pregledač se tada povezuje sa Google serverima. Operator treba da provjeri podatke koji se prenose, konfiguraciju, pravni osnov i mogući prenos u treću zemlju za stvarno korišćenu uslugu.",
      "Pri otvaranju stranice pregledač šalje tehničke zahtjeve veb-sajtu i servisima koji ga isporučuju. U takvoj vezi tehnički mogu biti vidljivi IP adresa, vrijeme, tražena datoteka i podaci o pregledaču. Nije potvrđeno koji se zapisi stvarno čuvaju, koliko dugo, koji ih hosting provajderi primaju ni po kom osnovu.",
    ] },
    { title: "Registracija, obrasci i objave", paragraphs: [
      "Pripremna verzija kataloga za Crnu Goru preko ovih stranica ne prima registracije, zahtjeve za nalog, oglase, ponude ni prijave. Nemojte slati povjerljive ili osjetljive podatke putem funkcije koja još nije omogućena.",
      "U pregledanom katalogu nema kreiranja naloga ni serverski sačuvanih profila pretrage. Ako se kasnije uvede obrazac ili druga funkcija unosa, prije aktivacije treba navesti svrhu, pravni osnov, primaoce, rok čuvanja i način brisanja.",
    ] },
    { title: "Vaša prava i pritužbe", paragraphs: [
      "Prava u vezi sa podacima o ličnosti možete ostvarivati prema stvarnom rukovaocu. Budući da njegov puni identitet i adresa još nijesu poznati, a dostavljivost navedene e-adrese nije potvrđena, ova stranica zasad ne može garantovati pouzdan kanal za zahtjeve.",
      "Operator treba da potvrdi nadležno tijelo za zaštitu podataka u Crnoj Gori i unese njegove važeće podatke za kontakt prije nego što navede lokalni postupak za pritužbe.",
    ] },
    { title: "Šta treba razjasniti prije pokretanja", paragraphs: [
      "Operator treba da utvrdi hosting i pružaoce fontova, stvarne serverske zapise i rokove čuvanja, prenose podataka, bezbjednosne mjere i dostupan kontakt za privatnost. Otvorena pitanja ne mogu se zamijeniti opštom tvrdnjom o usklađenosti.",
    ] },
  ]),
  cookies: page("Kolačići i skladištenje u pregledaču", "Pripremljeni katalog za Crnu Goru nema prozor za saglasnost za kolačiće; pregledani kod kataloga ne postavlja analitičke ni reklamne kolačiće.", [
    { title: "Kolačići na stranicama kataloga", paragraphs: [
      "Pregledane komponente kataloga za Crnu Goru same ne postavljaju datoteke kolačića. Postojanje koda za kolačić u nekorišćenoj UI komponenti nije dokaz da se taj kolačić postavlja na stranicama kataloga.",
      "U pregledanom kodu kataloga nijesu pronađeni Google Analytics, Meta/Facebook Pixel ni drugi alati za veb-analitiku. Zato ne navodimo izmišljene nazive analitičkih kolačića, rokove trajanja ili postavke saglasnosti.",
    ] },
    { title: "Spoljni fontovi", paragraphs: [
      "Veb-sajt učitava fontove Google Fonts sa Google servera. To je spoljni mrežni zahtjev, a ne isto što i kolačić koji postavlja ovaj veb-sajt. Operator treba da provjeri konfiguraciju, primaoce i zahtjeve za pravni osnov ili saglasnost prije pokretanja.",
    ] },
    { title: "Lokalno skladištenje i vaše postavke", paragraphs: [
      "Tekst pretrage na stranici kataloga ostaje samo u trenutnom stanju stranice; pregledani kod ga ne čuva trajno u kolačiću ili localStorage. Na ovim stranicama trenutno nema panela za promjenu saglasnosti jer alat za upravljanje saglasnostima nije podešen.",
      "Izuzetak je srpska verzija: izabrana latinica ili ćirilica može se sačuvati u lokalnoj pohrani pregledača pod ključem mojmajstor:serbian-script. To nije kolačić. Postavku možete ukloniti brisanjem podataka veb-sajta u pregledaču; izbor može biti naveden i parametrom script u adresi stranice.",
      "Spoljne fontove možete blokirati u postavkama pregledača ili mreže. Pregledač će tada koristiti dostupne zamjenske fontove.",
    ] },
    { title: "Opseg obavještenja", paragraphs: [
      "Ovaj opis odnosi se na pripremljene stranice kataloga za Crnu Goru, a ne automatski na druge djelove veb-sajta ili buduće usluge. Prije uvođenja neobaveznog skladištenja ili trećih strana treba utvrditi stvarne nazive, svrhe, pružaoce, trajanje čuvanja i odgovarajući način saglasnosti.",
    ] },
  ]),
  terms: page("Informacije o korišćenju za Crnu Goru", "Ove razumljive prethodne informacije opisuju trenutno dostupan katalog. Nijesu dovršeni, pravno pregledani opšti uslovi za pokrenutu uslugu posredovanja ili oglašavanja.", [
    { title: "Trenutna usluga", paragraphs: [
      "U pripremnoj verziji možete pregledati urednički spisak zanimanja i potkategorija i filtrirati prikazane nazive. Registracija, prijava, javni profili, oglasi, posredovanje i obrasci za slanje sadržaja nijesu omogućeni.",
      "Pregledom kataloga ne ugovarate posredovanje, ne sklapate ugovor sa majstorom niti plaćeni reklamni aranžman. Katalog ne garantuje broj ni kvalitet pružalaca usluga.",
    ] },
    { title: "Primjereno korišćenje", paragraphs: [
      "Veb-sajt koristite zakonito i nemojte ometati njegov rad, zaobilaziti ograničenja ili neovlašćeno preuzimati sadržaj. Kategorije služe opštoj orijentaciji; važne stručne i zakonske uslove provjerite posebno.",
      "Naziv kategorije ne potvrđuje da se određena usluga trenutno nudi u Crnoj Gori niti da je određeno lice ovlašćeno da je obavlja.",
    ] },
    { title: "Cijene, buduće funkcije i pružalac", paragraphs: [
      "Za trenutno pregledanje kataloga ne naplaćuje se naknada i ne obećava se cijena budućih funkcija. Eventualne cijene i uslovi morali bi biti jasno saopšteni prije naručivanja i posebno dogovoreni.",
      "Puni pravni identitet pružaoca, adresa za dostavu, registracioni i poreski podaci kada su primjenjivi još nijesu potvrđeni. Ove pripremne informacije zato nijesu potpuna zamjena za uslove potrebne prije pokretanja usluge.",
    ] },
    { title: "Izmjene i obavezna prava", paragraphs: [
      "Katalog se može mijenjati radi održavanja ili provjere ili privremeno biti nedostupan. Ništa u ovim informacijama ne ograničava potrošačka ili druga prava koja se po zakonu ne mogu isključiti.",
    ] },
  ]),
  about: page("O MojMajstoru u Crnoj Gori", "MojMajstor.eu priprema informativnu stranicu za Crnu Goru sa pregledom zanimanja koji se može pretraživati.", [
    { title: "Šta pripremamo", paragraphs: [
      "Dio za Crnu Goru je u pripremnoj fazi. Cilj je da ponudi pregled zanimanja i potkategorija kako bi posjetioci lakše prepoznali naziv usluge koja ih zanima.",
      "Ovo još nije pokrenuta usluga povezivanja sa majstorima. Javni profili, oglasi, registracija i slanje sadržaja trenutno nijesu dostupni.",
    ] },
    { title: "Bez neutemeljenih obećanja o kvalitetu", paragraphs: [
      "Samo uvrštavanje zanimanja u katalog ne znači da su majstori provjereni, preporučeni ili sertifikovani, niti garantuje kvalitet ili dostupnost usluge.",
      "Za ovu zemlju nijesu potvrđeni podaci o timu, pravnom obliku, sjedištu ili datumu osnivanja. Ne izmišljamo brojke ni istoriju firme.",
    ] },
    { title: "Prije pokretanja", paragraphs: [
      "Prije pokretanja treba potvrditi lokalne podatke pružaoca, pouzdane kontaktne kanale, stvarne funkcije i potrebne pravne informacije.",
    ] },
  ]),
  contact: page("Kontakt za Crnu Goru", "Verzija za Crnu Goru je u pripremi; na stranicama kataloga trenutno nema aktivnog kontakt obrasca.", [
    { title: "Opšti upiti", paragraphs: [
      "Postojeća konfiguracija veb-sajta navodi info@mojmajstor.eu kao kontakt-adresu. Dostupnost tog sandučeta nije nezavisno provjerena; operator treba da potvrdi da prima poruke prije objave ili obrade upita.",
      "Telefonski broj i poštansku adresu operatora ne navodimo jer vrijednosti sa starijih stranica nijesu potvrđene.",
    ] },
    { title: "Šta trenutno možete da uradite", paragraphs: [
      "Možete pregledati javni katalog zanimanja i pretraživati nazive. Registracija, prijave, oglasi, poslovi i kontakt obrasci nijesu omogućeni tokom pripreme.",
      "Nemojte slati lične isprave, podatke o plaćanju, zdravstvene ili druge povjerljive podatke putem funkcija koje nijesu aktivirane.",
    ] },
    { title: "Podaci o operatoru", paragraphs: [
      "Za potpuno kontaktno i pravno obavještenje još nedostaju pravni naziv operatora, adresa za dostavu i potvrda dostupnog kontakt-kanala. Pogledajte otvorene podatke na stranici sa podacima o pružaocu.",
    ] },
  ]),
  howItWorks: page("Kako funkcioniše katalog u Crnoj Gori", "Trenutno možete pregledati spisak kategorija i lokalno filtrirati nazive u pregledaču; povezivanje sa majstorima još nije dostupno.", [
    { title: "1. Pregledajte zanimanja", paragraphs: [
      "Otvorite katalog za Crnu Goru i izaberite zanimanje ili potkategoriju. Tako ćete na jednom mjestu vidjeti urednički pripremljene nazive usluga.",
    ] },
    { title: "2. Pretražite nazive", paragraphs: [
      "Unesite riječ u pretragu kataloga. Trenutna pretraga filtrira prikazane nazive u pregledaču; ne pretražuje stvarne niti provjerene majstore.",
    ] },
    { title: "3. Još nema slanja upita ni posredovanja", paragraphs: [
      "U ovoj pripremnoj verziji nema potvrđenih javnih profila ni odobrenih prijava. Putem ove stranice ne možete zatražiti ponudu ni objaviti posao, oglas ili profil majstora.",
      "Ako se funkcije kasnije aktiviraju, koraci i uslovi biće prikazani prije unosa podataka. Do tada samostalno provjerite stručnost, ovlašćenja, osiguranje, cijenu i reference prije ugovaranja radova.",
    ] },
  ]),
  advertising: page("Oglašavanje i saradnja u Crnoj Gori", "Za pripremni katalog u Crnoj Gori trenutno se ne nude oglasna mjesta ni paketi za oglašavanje.", [
    { title: "Trenutno stanje", paragraphs: [
      "Ovaj dio je informativni katalog u pripremi. Nema potvrđenog načina rezervacije, oglasnog prostora, podatka o dosegu, obećanog rezultata ni cjenovnika.",
      "U drugim djelovima izvornog koda postoje komponente za određena oglasna mjesta. To samo po sebi ne znači da se oglasi prikazuju na ovim stranicama ili da je oglašavanje u Crnoj Gori dostupno.",
    ] },
    { title: "Upiti", paragraphs: [
      "Obrazac za oglašavanje ili obavezujući kanal za naručivanje nije aktiviran. Postojeća konfiguracija navodi info@mojmajstor.eu; prije korišćenja treba potvrditi da adresa prima poruke.",
    ] },
    { title: "Prije eventualnog naručivanja", paragraphs: [
      "Prije buduće ponude treba utvrditi identitet pružaoca, dostupnost za Crnu Goru, položaj oglasa, trajanje, cijenu, ciljanje i mjerenje te obaveze privatnosti i označavanja. Cijene ili rezultati ne obećavaju se unaprijed.",
    ] },
  ]),
  imprint: page("Podaci o pružaocu za Crnu Goru", "Pravni identitet pružaoca usluge još nije u potpunosti potvrđen. Naziv domena nije pravni naziv firme ni potpuno obavještenje o pružaocu.", [
    { title: "Poznati podaci veb-sajta", paragraphs: [
      "Naziv veb-sajta/brenda: MojMajstor.eu. Postojeća konfiguracija sadrži info@mojmajstor.eu; dostavljivost nije nezavisno provjerena.",
      "Namjerno ne navodimo naziv firme, pravni oblik, sjedište, poslovnu adresu, registracioni ili poreski broj, zastupnika ili odgovorno lice jer ti podaci nijesu potvrđeni.",
    ] },
    { title: "Šta treba dopuniti prije objave", paragraphs: [
      "Operator mora da potvrdi puni pravni identitet i adresu za dostavu i provjeri obavezne podatke o pružaocu i odgovornim licima prema stvarnom načinu rada. Zavisno od usluge mogu biti potrebni dodatni podaci.",
      "Treba provjeriti i hosting provajdere, tehničke odgovornosti i prava na sadržaj prema stvarno korišćenim uslugama i izvorima. Stariji tekstovi veb-sajta nijesu pouzdan dokaz tih podataka.",
    ] },
    { title: "Nije potpuno obavještenje o pružaocu", paragraphs: [
      "Nedostajući podaci izričita su prepreka objavi kao završenog pravnog impresuma. Ova stranica nije potpuno obavještenje o pružaocu dok operator ne dokaže i potvrdi potrebne podatke.",
    ] },
  ]),
};

const mkPages: Record<CountryInfoPageKey, CountryInfoPage> = {
  information: page("Информации за Северна Македонија", "MojMajstor.eu во моментов прикажува информативен каталог на занимања за Северна Македонија што е во подготовка.", [
    { title: "Што е достапно во моментов", paragraphs: [
      "Можете да ги разгледате објавените називи на занимања и поткатегории и да пребарувате во каталогот. Ова е уреднички преглед, а не список на достапни или проверени мајстори.",
      "Јавните профили на мајстори, огласите за работа или работници, регистрацијата и испраќањето нови содржини сè уште не се активирани во оваа подготвителна верзија.",
    ] },
    { title: "Што не гарантира каталогот", paragraphs: [
      "Називот на занимање не е препорака ниту потврда за стручност, овластување, осигурување, достапност, цена или квалитет на работата на одреден давател на услуга. Во оваа фаза не нудиме посредување или склучување договор.",
      "За Северна Македонија не е потврден огласен пакет ниту ценовник. Условите за користење и податоците за давателот на услугата треба да се дополнат пред евентуално започнување.",
    ] },
    { title: "Прашања и правни информации", paragraphs: [
      "Страницата за контакт ја наведува адресата за е-пошта внесена во постојната конфигурација на веб-страницата. Пред објавување, операторот треба да потврди дека поштенското сандаче е достапно и да ги дополни целосните податоци за давателот на услугата.",
    ] },
  ]),
  privacy: page("Известување за приватност за Северна Македонија", "Ова известување го опишува сегашниот информативен каталог на занимања за Северна Македонија и јасно наведува што треба да се провери во врска со техничката обработка.", [
    { title: "Кој е контролор", paragraphs: [
      "Називот MojMajstor.eu сам по себе не го утврдува идентитетот на физичкото или правното лице што е контролор. Целосниот правен назив, адресата за достава и потврдениот контакт за приватност сè уште не се наведени. Овие податоци треба да се утврдат пред собирање лични податоци.",
    ] },
    { title: "Каталог, прелистувач и технички податоци", paragraphs: [
      "На подготвените страници од каталогот можете да ги разгледувате категориите и да ја филтрирате прикажаната листа во отворената страница. Според прегледаниот код, пребарувањето не се испраќа до посебен пребарувач. Страниците на каталогот не бараат GPS-локација или пристап до геолокацијата на прелистувачот.",
      "Само на српската верзија, изборот на латиница или кирилица може да се зачува во локалната меморија на прелистувачот под клучот mojmajstor:serbian-script кога ќе го смените писмото. Тоа не е колаче; изборот останува во прелистувачот на вашиот уред.",
      "Веб-страницата вчитува фонтови од Google Fonts преку fonts.googleapis.com и fonts.gstatic.com. Прелистувачот се поврзува со серверите на Google. Операторот треба да ги провери податоците што се пренесуваат, конфигурацијата, правната основа и евентуалниот пренос во трета земја за услугата што навистина се користи.",
      "Кога ќе отворите страница, прелистувачот испраќа технички барања до веб-страницата и услугите што ја испорачуваат. Притоа технички може да бидат видливи IP-адресата, времето, побараната датотека и податоците за прелистувачот. Не е потврдено кои записи навистина се чуваат, колку долго, кои хостинг-провајдери ги добиваат и врз која основа.",
    ] },
    { title: "Регистрација, формулари и објави", paragraphs: [
      "Подготвителната верзија на каталогот за Северна Македонија преку овие страници не прима регистрации, барања за сметка, огласи, понуди или пријави. Не испраќајте доверливи или чувствителни податоци преку функција што сè уште не е овозможена.",
      "Во прегледаниот каталог нема креирање сметка ниту профили за пребарување зачувани на сервер. Ако подоцна се активира формулар или друга функција за внесување податоци, пред активирање треба да се наведат целта, правната основа, примателите, рокот на чување и начинот на бришење.",
    ] },
    { title: "Вашите права и прашања", paragraphs: [
      "Правата во врска со личните податоци можете да ги остварите пред вистинскиот контролор. Бидејќи неговиот целосен идентитет и адреса сè уште не се познати, а доставливоста на наведената е-пошта не е потврдена, оваа страница засега не може да гарантира сигурен канал за барања.",
      "Операторот треба да го потврди надлежниот орган за заштита на личните податоци во Северна Македонија и да ги внесе неговите проверени контакт-податоци пред да објави локални насоки за жалба.",
    ] },
    { title: "Што треба да се разјасни пред започнување", paragraphs: [
      "Операторот треба да ги утврди хостинг-провајдерите и давателите на фонтови, вистинските серверски записи и роковите на чување, преносите на податоци, безбедносните мерки и достапниот контакт за приватност. Отворените прашања не може да се заменат со општа изјава за усогласеност.",
    ] },
  ]),
  cookies: page("Колачиња и складирање во прелистувачот", "Подготвениот каталог за Северна Македонија нема прозорец за согласност за колачиња; прегледаниот код на каталогот не поставува аналитички или рекламни колачиња.", [
    { title: "Колачиња на страниците на каталогот", paragraphs: [
      "Прегледаните компоненти на каталогот за Северна Македонија самите не поставуваат датотеки со колачиња. Постоењето код за колаче во некористена компонента на корисничкиот интерфејс не докажува дека тоа колаче се поставува на страниците на каталогот.",
      "Во прегледаниот код на каталогот не се пронајдени Google Analytics, Meta/Facebook Pixel или други алатки за веб-аналитика. Затоа не наведуваме измислени имиња на аналитички колачиња, рокови или поставки за согласност.",
    ] },
    { title: "Надворешни фонтови", paragraphs: [
      "Веб-страницата вчитува фонтови од Google Fonts преку серверите на Google. Тоа е надворешно мрежно барање, а не исто што и колаче поставено од оваа веб-страница. Операторот треба да ја провери конфигурацијата, примателите и барањата за правна основа или согласност пред започнување.",
    ] },
    { title: "Локално складирање и ваши поставки", paragraphs: [
      "Текстот за пребарување на страницата од каталогот останува само во тековната состојба на страницата; прегледаниот код не го складира трајно во колаче или localStorage. На овие страници во моментов нема панел за промена на согласноста бидејќи не е поставена алатка за управување со согласност.",
      "Исклучок е српската верзија: избраната латиница или кирилица може да се зачува во локалната меморија на прелистувачот под клучот mojmajstor:serbian-script. Тоа не е колаче. Поставката може да ја отстраните со бришење на податоците за веб-страницата во прелистувачот; изборот може да биде наведен и со параметарот script во адресата на страницата.",
      "Можете да ги блокирате надворешните фонтови во поставките на прелистувачот или мрежата. Тогаш прелистувачот ќе користи достапни заменски фонтови.",
    ] },
    { title: "Опсег на известувањето", paragraphs: [
      "Овој опис се однесува на подготвените страници на каталогот за Северна Македонија, а не автоматски и на други делови од веб-страницата или идни услуги. Пред воведување незадолжително складирање или трети страни, треба да се утврдат вистинските имиња, цели, даватели, рокови на складирање и соодветниот начин на согласност.",
    ] },
  ]),
  terms: page("Информации за користење за Северна Македонија", "Овие разбирливи претходни информации го опишуваат каталогот што моментално може да се разгледува. Тие не се конечни, правно прегледани општи услови за активирана услуга за посредување или огласување.", [
    { title: "Тековната услуга", paragraphs: [
      "Во подготвителната верзија можете да прегледате уреднички список на занимања и поткатегории и да ги филтрирате прикажаните називи. Регистрацијата, најавата, јавните профили, огласите, посредувањето и формуларите за испраќање содржина не се овозможени.",
      "Со прегледување на каталогот не нарачувате посредување, не склучувате договор со мајстор ниту платен договор за огласување. Каталогот не гарантира број или квалитет на давателите на услуги.",
    ] },
    { title: "Соодветно користење", paragraphs: [
      "Користете ја веб-страницата законски и не попречувајте ја нејзината работа, не заобиколувајте ограничувања и не преземајте содржина без дозвола. Категориите служат за општа ориентација; важните стручни и законски услови проверете ги одделно.",
      "Називот на категорија не потврдува дека одредена услуга моментално се нуди во Северна Македонија или дека одредено лице е овластено да ја извршува.",
    ] },
    { title: "Цени, идни функции и давател", paragraphs: [
      "За моменталното разгледување на каталогот не се наплаќа и не се ветува цена за идни функции. Евентуалните цени и услови би морале јасно да бидат соопштени пред нарачка и посебно договорени.",
      "Целосниот правен идентитет на давателот, адресата за достава, регистарските и даночните податоци кога се применливи сè уште не се потврдени. Овие подготвителни информации затоа не се целосна замена за условите што ќе бидат потребни пред започнување на услуга.",
    ] },
    { title: "Промени и задолжителни права", paragraphs: [
      "Каталогот може да се менува заради одржување или проверка или привремено да биде недостапен. Ништо во овие информации не ги ограничува потрошувачките или другите законски права што не може да се исклучат.",
    ] },
  ]),
  about: page("За MojMajstor во Северна Македонија", "MojMajstor.eu подготвува информативна страница за Северна Македонија со пребарлив преглед на занимања.", [
    { title: "Што подготвуваме", paragraphs: [
      "Делот за Северна Македонија е во фаза на подготовка. Целта е да понуди јасен преглед на занимањата и поткатегориите за посетителите полесно да го препознаат називот на услугата што ја бараат.",
      "Ова сè уште не е активирана услуга за поврзување со мајстори. Јавните профили, огласите, регистрацијата и испраќањето содржини моментално не се достапни.",
    ] },
    { title: "Без неосновани ветувања за квалитет", paragraphs: [
      "Самото внесување занимање во каталогот не значи дека мајсторите се проверени, препорачани или сертифицирани, ниту гарантира квалитет или достапност на услугата.",
      "За оваа земја нема потврдени податоци за тимот, правниот облик, седиштето или датумот на основање. Не измислуваме бројки или историја на компанија.",
    ] },
    { title: "Пред започнување", paragraphs: [
      "Пред започнување треба да се потврдат локалните податоци за давателот, сигурните контакт-канали, вистинските функции и потребните правни информации.",
    ] },
  ]),
  contact: page("Контакт за Северна Македонија", "Верзијата за Северна Македонија е во подготовка; на страниците на каталогот моментално нема активен контакт-формулар.", [
    { title: "Општи прашања", paragraphs: [
      "Постојната конфигурација на веб-страницата ја наведува info@mojmajstor.eu како контакт-адреса. Достапноста на ова поштенско сандаче не е независно проверена; операторот треба да потврди дека прима пораки пред објавување или обработка на прашања.",
      "Телефонски број и поштенска адреса на операторот не наведуваме бидејќи вредностите од постарите страници не се потврдени.",
    ] },
    { title: "Што можете да направите сега", paragraphs: [
      "Можете да го прегледате јавниот каталог на занимања и да пребарувате називи. Регистрацијата, пријавите, огласите, работните места и контакт-формуларите не се овозможени додека трае подготовката.",
      "Не испраќајте лични документи, податоци за плаќање, здравствени или други доверливи податоци преку функции што не се активирани.",
    ] },
    { title: "Податоци за операторот", paragraphs: [
      "За целосно контактно и правно известување сè уште недостасуваат правниот назив на операторот, адреса за достава и потврда на достапен контакт-канал. Погледнете ги отворените податоци на страницата за давателот.",
    ] },
  ]),
  howItWorks: page("Како функционира каталогот во Северна Македонија", "Моментално можете да го прегледате списокот на категории и локално да ги филтрирате називите во прелистувачот; поврзувањето со мајстори сè уште не е достапно.", [
    { title: "1. Разгледајте ги занимањата", paragraphs: [
      "Отворете го каталогот за Северна Македонија и изберете занимање или поткатегорија. Така на едно место ќе ги видите уреднички подготвените називи на услуги.",
    ] },
    { title: "2. Пребарајте називи", paragraphs: [
      "Внесете збор во пребарувањето на каталогот. Тековното пребарување ги филтрира прикажаните називи во прелистувачот; не пребарува вистински или проверени мајстори.",
    ] },
    { title: "3. Сè уште нема испраќање барање или посредување", paragraphs: [
      "Во оваа подготвителна верзија нема потврдени јавни профили или одобрени пријави. Преку оваа страница не можете да побарате понуда ниту да објавите работа, оглас или профил на мајстор.",
      "Ако функциите се активираат подоцна, чекорите и условите ќе бидат прикажани пред внесување податоци. Дотогаш самостојно проверете ја стручноста, овластувањата, осигурувањето, цената и препораките пред да договорите работа.",
    ] },
  ]),
  advertising: page("Огласување и соработка во Северна Македонија", "За подготвителниот каталог за Северна Македонија моментално не се нудат огласни места или пакети за огласување.", [
    { title: "Моментална состојба", paragraphs: [
      "Овој дел е информативен каталог во подготовка. Нема потврден начин за резервација, огласен простор, податок за досег, ветен резултат или ценовник.",
      "Во други делови од изворниот код има компоненти за одредени огласни места. Тоа само по себе не значи дека на овие страници се прикажуваат огласи или дека огласувањето во Северна Македонија е достапно.",
    ] },
    { title: "Прашања", paragraphs: [
      "Формулар за огласување или обврзувачки канал за нарачка не е активиран. Постојната конфигурација ја наведува info@mojmajstor.eu; пред користење треба да се потврди дека адресата прима пораки.",
    ] },
    { title: "Пред евентуална нарачка", paragraphs: [
      "Пред идна понуда треба да се утврдат идентитетот на давателот, достапноста за Северна Македонија, местото на огласот, траењето, цената, насочувањето и мерењето, како и обврските за приватност и означување. Не се ветуваат цени или резултати однапред.",
    ] },
  ]),
  imprint: page("Податоци за давателот за Северна Македонија", "Правниот идентитет на давателот на услугата сè уште не е целосно потврден. Името на доменот не е правен назив на компанија ниту целосно известување за давателот.", [
    { title: "Познати податоци за веб-страницата", paragraphs: [
      "Име на веб-страницата/бренд: MojMajstor.eu. Постојната конфигурација ја содржи info@mojmajstor.eu; испораката на е-пошта не е независно проверена.",
      "Намерно не наведуваме име на компанија, правен облик, седиште, деловна адреса, регистрациски или даночен број, застапник или одговорно лице бидејќи овие податоци не се потврдени.",
    ] },
    { title: "Што треба да се дополни пред објавување", paragraphs: [
      "Операторот мора да го потврди целосниот правен идентитет и адресата за достава и да провери кои задолжителни податоци за давателот и одговорните лица се применуваат на вистинскиот начин на работа. Во зависност од услугата може да бидат потребни дополнителни податоци.",
      "Треба да се проверат и хостинг-провајдерите, техничките одговорности и правата на содржините според услугите и изворите што навистина се користат. Постарите текстови на веб-страницата не се сигурен доказ за овие податоци.",
    ] },
    { title: "Не е целосно известување за давателот", paragraphs: [
      "Податоците што недостасуваат се изречна пречка страницата да се објави како довршен правен импресум. Оваа страница не е целосно известување за давателот додека операторот не ги докаже и потврди потребните податоци.",
    ] },
  ]),
};

const labels = {
  si: {
    country: "Slovenija",
    pages: {
      information: "Informacije", privacy: "Zasebnost", cookies: "Piškotki", terms: "Pogoji uporabe",
      about: "O nas", contact: "Kontakt", howItWorks: "Kako deluje", advertising: "Oglaševanje",
      imprint: "Podatki o ponudniku",
    },
  },
  hr: {
    country: "Hrvatska",
    pages: {
      information: "Informacije", privacy: "Privatnost", cookies: "Kolačići", terms: "Uvjeti korištenja",
      about: "O nama", contact: "Kontakt", howItWorks: "Kako funkcionira", advertising: "Oglašavanje",
      imprint: "Podaci o pružatelju",
    },
  },
  ba: {
    country: "Bosna i Hercegovina",
    pages: {
      information: "Informacije", privacy: "Privatnost", cookies: "Kolačići", terms: "Uslovi korištenja",
      about: "O nama", contact: "Kontakt", howItWorks: "Kako funkcioniše", advertising: "Oglašavanje",
      imprint: "Podaci o pružaocu",
    },
  },
  "rs-Latn": {
    country: "Srbija",
    pages: {
      information: "Informacije", privacy: "Privatnost", cookies: "Kolačići", terms: "Uslovi korišćenja",
      about: "O nama", contact: "Kontakt", howItWorks: "Kako funkcioniše", advertising: "Oglašavanje",
      imprint: "Podaci o pružaocu",
    },
  },
  me: {
    country: "Crna Gora",
    pages: {
      information: "Informacije", privacy: "Privatnost", cookies: "Kolačići", terms: "Uslovi korišćenja",
      about: "O nama", contact: "Kontakt", howItWorks: "Kako funkcioniše", advertising: "Oglašavanje",
      imprint: "Podaci o pružaocu",
    },
  },
  mk: {
    country: "Северна Македонија",
    pages: {
      information: "Информации", privacy: "Приватност", cookies: "Колачиња", terms: "Услови за користење",
      about: "За нас", contact: "Контакт", howItWorks: "Како функционира", advertising: "Огласување",
      imprint: "Податоци за давателот",
    },
  },
} satisfies Record<Exclude<MojMajstorInfoLocale, "rs-Cyrl">, Omit<LocaleDraft["labels"], "brand">>;

function toSerbianCyrillic(value: string): string {
  const protectedTerms = [
    "info@mojmajstor.eu",
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "MojMajstor.eu",
    "Google Fonts",
    "Google Analytics",
    "Meta/Facebook Pixel",
    "localStorage",
    "mojmajstor:serbian-script",
    "script=lat",
    "script=cyr",
    "GPS",
    "IP",
  ];
  const placeholders: string[] = [];
  let protectedValue = value;
  protectedTerms.forEach(term => {
    const placeholder = `\uE000${placeholders.length}\uE001`;
    if (protectedValue.includes(term)) {
      placeholders.push(term);
      protectedValue = protectedValue.replaceAll(term, placeholder);
    }
  });
  const cyrillic = protectedValue
    .replace(/Dž/g, "Џ").replace(/DŽ/g, "Џ").replace(/dž/g, "џ")
    .replace(/Lj/g, "Љ").replace(/LJ/g, "Љ").replace(/lj/g, "љ")
    .replace(/Nj/g, "Њ").replace(/NJ/g, "Њ").replace(/nj/g, "њ")
    .replace(/[Đ]/g, "Ђ").replace(/[đ]/g, "ђ")
    .replace(/[Č]/g, "Ч").replace(/[č]/g, "ч")
    .replace(/[Ć]/g, "Ћ").replace(/[ć]/g, "ћ")
    .replace(/[Š]/g, "Ш").replace(/[š]/g, "ш")
    .replace(/[Ž]/g, "Ж").replace(/[ž]/g, "ж")
    .replace(/[A]/g, "А").replace(/[B]/g, "Б").replace(/[V]/g, "В").replace(/[G]/g, "Г")
    .replace(/[D]/g, "Д").replace(/[E]/g, "Е").replace(/[Z]/g, "З").replace(/[I]/g, "И")
    .replace(/[J]/g, "Ј").replace(/[K]/g, "К").replace(/[L]/g, "Л").replace(/[M]/g, "М")
    .replace(/[N]/g, "Н").replace(/[O]/g, "О").replace(/[P]/g, "П").replace(/[R]/g, "Р")
    .replace(/[S]/g, "С").replace(/[T]/g, "Т").replace(/[U]/g, "У").replace(/[F]/g, "Ф")
    .replace(/[H]/g, "Х").replace(/[C]/g, "Ц").replace(/[a]/g, "а").replace(/[b]/g, "б")
    .replace(/[v]/g, "в").replace(/[g]/g, "г").replace(/[d]/g, "д").replace(/[e]/g, "е")
    .replace(/[z]/g, "з").replace(/[i]/g, "и").replace(/[j]/g, "ј").replace(/[k]/g, "к")
    .replace(/[l]/g, "л").replace(/[m]/g, "м").replace(/[n]/g, "н").replace(/[o]/g, "о")
    .replace(/[p]/g, "п").replace(/[r]/g, "р").replace(/[s]/g, "с").replace(/[t]/g, "т")
    .replace(/[u]/g, "у").replace(/[f]/g, "ф").replace(/[h]/g, "х").replace(/[c]/g, "ц");
  return cyrillic.replace(/\uE000(\d+)\uE001/g, (_match, index: string) => placeholders[Number(index)]);
}

function cyrillicPage(source: CountryInfoPage): CountryInfoPage {
  return {
    title: toSerbianCyrillic(source.title),
    lead: toSerbianCyrillic(source.lead),
    sections: source.sections.map(section => ({
      title: toSerbianCyrillic(section.title),
      paragraphs: section.paragraphs.map(toSerbianCyrillic),
    })),
  };
}

const rsCyrLabels = {
  country: "Србија",
  brand: "MojMajstor.eu",
  pages: Object.fromEntries(
    Object.entries(labels["rs-Latn"].pages).map(([key, value]) => [key, toSerbianCyrillic(value)]),
  ) as Record<CountryInfoPageKey, string>,
};

const commonContact = {
  publicEmail: "info@mojmajstor.eu",
  emailSource: "existing-site-configuration",
  emailDeliveryVerified: false,
  phone: null,
  postalAddress: null,
} as const;

function locale(
  countryLabels: LocaleDraft["labels"],
  pages: LocaleDraft["pages"],
): MojMajstorCountryInfo {
  return {
    labels: { ...countryLabels, brand: "MojMajstor.eu" },
    contact: commonContact,
    pages,
  };
}

const rsCyrPages = Object.fromEntries(
  Object.entries(srPages).map(([key, value]) => [key, cyrillicPage(value)]),
) as Record<CountryInfoPageKey, CountryInfoPage>;

export const COUNTRY_INFO_CONTENT: Record<MojMajstorInfoLocale, MojMajstorCountryInfo> = {
  si: locale(labels.si, siPages),
  hr: locale(labels.hr, hrPages),
  ba: locale(labels.ba, baPages),
  "rs-Latn": locale(labels["rs-Latn"], srPages),
  "rs-Cyrl": locale(rsCyrLabels, rsCyrPages),
  me: locale(labels.me, mePages),
  mk: locale(labels.mk, mkPages),
};