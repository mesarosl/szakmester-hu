/**
 * MojMajstor.eu — Dubinska SEO + Google Ads biblioteka ključnih riječi
 * Za svaki zanat 20-25 long-tail ključnih riječi koje ljudi stvarno pretražuju.
 * Izvor: Google Ads Keyword Planner + vlastito istraživanje tržišta
 */

/* ── Ključne riječi po zanatu (slug → niz ključnih riječi) ──────── */
export const PROFESSION_KEYWORDS: Record<string, string[]> = {

  /* ═══════════════════════════════════════════════════════════════
     KUĆA & STAN
  ═══════════════════════════════════════════════════════════════ */

  villanyszerelo: [
    "električar", "elektroinstalatер", "majstor elektrike",
    "elektroinstalacije ponuda", "kvar elektrike popravak", "osigurač iskočio",
    "zamjena osigurača", "nestanak struje uzrok", "električno kabliranje",
    "zamjena utičnice", "zamjena prekidača", "priključak struje",
    "faza nedostaje", "kratki spoj popravak", "zamjena strujomjera",
    "zamjena glavne ploče osigurača", "industrijski električar", "spajanje solarnih panela",
    "ugradnja punjača za EV", "spajanje pametne kuće", "zamjena LED rasvjete",
    "električar vikendom", "hitni električar", "električar s garancijom",
    "električar povoljno",
  ],

  vizvezetekszerelo: [
    "vodoinstalater", "vodoinstalater majstor", "popravak pucanja cijevi",
    "deblokada odvoda", "deblokada WC-a", "začepljen odvod",
    "zamjena slavine", "zamjena umivaoničke slavine", "zamjena bojlera",
    "popravak bojlera", "slab vodotlak", "popravak prsline cijevi",
    "traženje skrivenog kvara vode", "vlažan zid uzrok voda", "zamjena vodomjera",
    "curi iz tuš kabine", "popravak WC ispirača", "zamjena radijatora",
    "popravak podnog grijanja", "zamjena kade", "slavina s tušem",
    "hitni vodoinstalater", "vodoinstalater vikendom", "ponuda vodoinstalater",
    "povoljni vodoinstalater",
  ],

  gazszerelo: [
    "plinar", "popravak plinskog kotla", "popravak bojlera na plin",
    "zamjena plinskog kotla", "polaganje plinskih cijevi", "zamjena plinomjera",
    "instalater grijanja", "ugradnja podnog grijanja", "popravak podnog grijanja",
    "zamjena radijatora plin", "zamjena kondenzacijskog kotla", "servis ogrjevnog postrojenja",
    "zamjena termostata plin", "godišnji servis plinskog kotla", "popravak plinskog uređaja",
    "sumnja na curenje plina", "ispitivanje mirisa plina", "zamjena plinske ploče",
    "priključak od plinomjera", "plinski kotao ne pali", "grijanje ne grije",
    "hitni plinar", "plinar vikendom", "ovlašteni plinar",
    "ponuda plinar",
  ],

  komuves: [
    "zidar", "zidanje opekom", "gradnja ciglenog zida",
    "rušenje pregradnog zida", "gradnja pregradnog zida", "lijevanje betonskog temelja",
    "armiranobetonski stup", "ugradnja otvora u zid", "obnova pročelja",
    "zidarski radovi cijena", "lijevanje podne betonske ploče", "obnova zgrade zidar",
    "rušački radovi", "rušim zid zidar", "obnova stare kuće",
    "temeljivanje garaže", "betoniranje temelja ograde", "opečni stup",
    "zidarski radovi ponuda", "pouzdan zidar", "zidarska ekipa",
    "zidar Zagreb", "zidar Beograd", "zidar Split",
    "brzi zidarski radovi",
  ],

  vakolo: [
    "žbukар", "žbukanje cijena", "strojno žbukanje",
    "strojno žbukanje unutarnje", "žbukanje pročelja", "toplinsko-tehnički žbuk",
    "nanošenje dekorativnog žbuka", "EPS toplinsko-izolacijski sustav", "dryvit sustav",
    "žbukanje i izolacija pročelja", "nanošenje tankog žbuka", "unutarnje žbukanje",
    "nanošenje gips-žbuka", "popravak pukotine žbuka", "žbukanje vlažnog zida",
    "priprema za bojanje nakon žbukanja", "štuko žbuk", "dekorativno pročelje",
    "zidarska ekipa cijena", "žbukanje vikendom", "ponuda žbukanja",
    "ponuda strojnog žbukanja", "majstor žbukar", "zamjena pročeljnog žbuka",
    "popravak raspucanog žbuka",
  ],

  gipszkartonos: [
    "majstor za gipskarton", "gipskartonski pregradni zid", "gipskartonski lažni strop",
    "suha gradnja", "montaža gipskartonа cijena", "akustični strop",
    "vodootporni gipskarton za kupaonicu", "gipskarton otporan na plijesan", "rezanje GK profila",
    "gipskartonski kasetni strop", "kazetni lažni strop", "udubina za svjetiljku gipskarton",
    "lučni oblik gipskarton", "skriveni ormar gipskarton", "ponuda gipskarton",
    "toplinska izolacija gipskarton", "gipskarton za bojanje", "popravak gipskartonа",
    "pukotina na gipskartonу", "gipskarton se odvaja", "protupožarni gipskarton",
    "zvučna izolacija gipskarton", "gipskartonska ekipa", "majstor gipskarton",
    "gipskarton cijena po m²",
  ],

  festo: [
    "soboslikar ličilac", "bojanje stana", "unutarnje bojanje",
    "bojanje pročelja", "gletanje", "gletanje zidova",
    "disperzijsko bojanje", "bijelo unutarnje bojanje", "dekorativno bojanje",
    "nanošenje strukturne boje", "prskanje boje", "bojanje po tapeti",
    "bojanje vrata i prozora", "bojanje namještaja lakiranje", "bojanje drva u interijeru",
    "priprema podloge za bojanje", "kitanje prije bojanja", "cijena bojanja stana",
    "ponuda soboslikar", "soboslikar vikendom", "obnova stana soboslikar",
    "brzi soboslikar", "soboslikar Zagreb", "bojanje iznajmljenog stana",
    "cijena bojanja cijelog stana",
  ],

  tapetazo: [
    "tapetar", "lijepljenje tapete", "skidanje tapete",
    "natapanje stare tapete", "samoljepljiva tapeta", "flis tapeta",
    "postavljanje foto tapete", "izravnavanje mjehura tapete",
    "rezanje tapete", "spajanje pruga s uzorkom", "vinil tapeta",
    "papirnata tapeta", "tapeta s prugama", "tapeta kombinirana s bojom",
    "ponuda tapetar", "pomoć pri lijepljenju tapete", "tapetiranje za jedan dan",
    "tapetar Zagreb", "popravak odljepljenog ugla tapete", "tapeta od vlage",
    "plijesan ispod tapete", "cijena tapetara", "tapetar vikendom",
    "cijena tapetiranja po m²", "zamjena tapete na zidu",
  ],

  burkolo: [
    "pločičar", "postavljanje keramike", "oblaganje pločicama",
    "postavljanje zidnih pločica", "polaganje podnih pločica", "polaganje gresа",
    "oblaganje prirodnim kamenom", "mozaik pločice", "oblаgаnje terase",
    "oblaganje stepenica", "zamjena tuš kade", "postavljanje keramike u tušu",
    "postavljanje keramike u kupaonici", "postavljanje keramike u kuhinji", "zamjena pločica",
    "skidanje starih pločica", "ljepilo i fugiranje pločica", "epoksidna fuga",
    "cijena pločičara po m²", "pločičar Zagreb", "ponuda pločičar",
    "pločičar vikendom", "pareni pod", "podne pločice",
    "pločičar povoljno",
  ],

  padlos: [
    "parketar", "polaganje parketa", "polaganje laminata",
    "brušenje i lakiranje parketa", "obnova drvenog poda", "brušenje poda",
    "popravak starog parketa", "zamjena parketa", "vinil ploče za pod",
    "polaganje SPC poda", "herringbone parket", "hrastov parket",
    "uljenje poda nakon brušenja", "uklanjanje tragova gorenja s poda",
    "popravak škripanja poda", "odljepljene daske parketa", "lijepljenje poda",
    "PVC pod za bazene", "pod za dječje sobe", "ponuda parketar",
    "cijena parketara po m²", "obnova poda Zagreb", "majstor parketar",
    "parketar povoljno", "kompletna zamjena poda",
  ],

  acs: [
    "tesar krovopokrivač", "izrada krovne konstrukcije", "krovišta s rogovima",
    "krovišta s gredama", "drvena skeletna konstrukcija", "tesarski radovi cijena",
    "uređenje potkrovlja", "ojačanje krova", "daščanje",
    "zamjena rogovlja", "drveni grednički okvir", "drvena garaža",
    "tesarski radovi drvenih kuća", "drveni krov terase", "pergola tesar",
    "obnova krovne konstrukcije", "popravak krovišta", "trem s krovom",
    "ponuda tesar", "tesar za potkrovlje", "ravni krov drvena konstrukcija",
    "tesar Zagreb", "tesar vikendom", "tesarska ekipa",
    "statika drvene krovne konstrukcije",
  ],

  tetofedo: [
    "krovopokrivač", "obnova krova", "zamjena krova",
    "polaganje crijepnog krova", "popravak škriljastog krova", "bitumenski šindra",
    "EPDM ravni krov", "zamjena oluка limarska", "začepljeni oluk",
    "hidroizolacija krova", "krov propušta i prokišnjava", "slomljeni crijep",
    "zamjena sljemene letve", "ugradnja zaštite od snijega", "ugradnja krovnog prozora",
    "zamjena VELUX krovnog prozora", "limarski radovi na pročelju", "limeni pokrov",
    "obnova ravnog krova", "toplinska izolacija krova", "cijena krovopokrivača po m²",
    "ponuda krovopokrivač", "krovopokrivač Zagreb", "brzi krovopokrivač",
    "hitni popravak krova",
  ],

  szigetelo: [
    "izolater", "toplinska izolacija pročelja", "EPS polistiren izolacija",
    "kamena vuna izolacija", "poliuretanska pjena izolacija", "izolacija ravnog krova",
    "hidroizolacija podruma", "toplinska izolacija tavana", "donja izolacija krova",
    "eliminacija toplinskih mostova", "dryvit sustav pročelje", "cijena vanjske izolacije",
    "toplinska izolacija unutarnjeg zida", "izolacija zidnog grijanja", "izolacija oko otvora",
    "ponuda izolater", "uklanjanje kondenzacije", "plijesan uzrok izolacija",
    "izolaterska ekipa", "energetski učinkovita toplinska izolacija", "cijena izolacije po m²",
    "smanjenje toplinskih gubitaka", "toplinska izolacija majstor",
    "povrat sredstava za toplinsku izolaciju",
  ],

  asztalos: [
    "stolar", "izrada namještaja po mjeri", "narudžba ugradbenog ormara",
    "kuhinjski namještaj po mjeri", "ugradbeni garderobni ormar", "polica po mjeri",
    "zamjena unutarnjih vrata", "ulazna drvena vrata", "popravak okvira vrata",
    "drveno stepenište od punog drva", "drveni pod stolar", "popravak drvenog prozora",
    "zamjena prozorske brtve", "popravak namještaja stolar", "popravak ladice",
    "zamjena šarke", "sastavljanje namještaja", "sklapanje IKEA namještaja",
    "narudžba jedinstvenog drvenog stola", "dnevni boravak ormar po mjeri", "cijena stolara",
    "ponuda stolar", "stolar Zagreb", "pouzdan stolar",
    "stolar vikendom",
  ],

  lakatos: [
    "bravar", "izrada metalnih konstrukcija", "montаža vrata",
    "izrada ograde", "popravak ograde", "popravak rolete",
    "zamjena brave bravar", "otvaranje vrata bravar", "zamjena sigurnosnih vrata",
    "zavarivanje čelične ograde", "ograda za stepenište bravar", "montаža motora za vrata",
    "montаža kliznih vrata", "bravarija čelična konstrukcija", "savijanje lima",
    "izrada željeznih vrata po mjeri", "zamjena brave na kapiji", "dekorativna rešetka prozora",
    "brušenje i oštrenje", "kovački radovi", "ponuda bravar",
    "bravar Zagreb", "bravar vikendom", "hitna zamjena brave",
    "otvaranje vrata bravar",
  ],

  riaszto: [
    "instalater alarma", "ugradnja alarmnog sustava", "ugradnja kamera",
    "ugradnja CCTV kamera", "postavljanje IP kamera", "detektor pokreta",
    "sustav kontrole pristupa", "kodirано otvaranje vrata", "servis alarma",
    "alarm ne radi", "greška pri aktiviranju alarma", "GSM alarm",
    "kućni sigurnosni sustav", "ugradnja pametnog alarma",
    "toplinski detektor detektor dima", "paket cijena alarma", "proširenje alarma",
    "odobrenje alarma od strane vlasti", "servis alarma", "ponuda alarma",
    "unutarnja vanjska kamera", "pohranjivanje snimki kamera", "majstor alarm",
    "instalater alarma Zagreb", "cijena sigurnosnih sustava",
  ],

  klima: [
    "klima majstor", "ugradnja klima uređaja", "puštanje u rad klime",
    "servis klima uređaja", "čišćenje klime smrad", "klima kaplje unutra",
    "klima loše hladi", "inverter klima", "multi split klima",
    "ugradnja toplinске pumpe", "toplinská pumpa zrak-voda", "zamjena klimatizacije",
    "punjenje freona klima", "cijena punjenja klime", "unutarnja jedinica klime",
    "zamjena vanjske jedinice klime", "čišćenje kanala klime", "buka klime",
    "cijena klima majstora", "klima Zagreb", "ponuda klima majstor",
    "servis klime", "brzi klima majstor", "ovlašteni klima majstor",
    "ponuda toplinska pumpa",
  ],

  napelem: [
    "instalater solarnih panela", "solarni panel sustav", "fotonaponski panel",
    "cijena solarnih panela paketa", "cijena solarnih panela po kW", "državna subvencija za solarne panele",
    "solarne ploče kredit", "solarne ploče servis", "smanjenje učinka solarnih ploča",
    "zamjena invertera solarni", "baterija za solarne panele",
    "sustav pohrane energije", "kućni solarni paneli", "industrijski solarni paneli",
    "nosači za solarne panele na krovu", "priključak solarnih panela električar",
    "servis solarnih panela", "isplativost solarnih panela", "cijena solarnih panela 2024",
    "ponuda solarni paneli", "solarni paneli Zagreb", "solarni paneli Beograd",
    "pouzdan instalater solarnih panela", "paket solarnih panela cijena",
  ],

  medence: [
    "graditelj bazena", "gradnja vrtnog bazena", "bazen za plivanje",
    "gradnja ukopаnog bazena", "obnova bazena", "instalacije bazena",
    "ugradnja jacuzzija", "bazen s pumpom za cirkulaciju", "zamjena filtera bazena",
    "popravak pumpe bazena", "zamjena folije bazena", "keramika bazena",
    "doziranje kemikalija u bazenu", "čišćenje bazena", "oblaganje bazena",
    "fitness bazen", "dječji bazen", "SPA jacuzzi bazen",
    "poklopac bazena konstrukcija", "građevinska dozvola bazen", "ponuda bazen",
    "bazen Zagreb vrt", "zimski zastoj bazena", "bazen po mjeri",
    "kompletan bazen cijena",
  ],

  kutfuras: [
    "bušenje bunara", "bušenje arteškog bunara", "plitki bunar",
    "vrtni bunar voda", "dozvola za bunar", "dubina bunara",
    "zamjena vodomjera", "priključak vodomjera s dozvolom", "produbljivanje bunara",
    "zamjena pumpe bunara", "kvar pumpe bunara", "pregled bunara",
    "analiza pitke vode iz bunara", "onečišćenje vode bunara", "zaštita bunara",
    "revizijsko okno iznad bunara", "zamjena submerzne pumpe", "zamjena ekspanzijske posude",
    "cijena bušenja bunara po metru", "dozvola za bušenje bunara", "bušenje bunara Zagreb",
    "bušenje bunara u okolici", "majstor za bušenje bunara", "pouzdano bušenje bunara",
    "ponuda bunar",
  ],

  beepitebutor: [
    "ugradbeni namještaj", "narudžba ugradbenog ormara", "garderobni ormar po mjeri",
    "kuhinja po mjeri", "ugradbena knjižnica", "namještaj za potkrovlje",
    "ugradbena ostava ispod stepenica", "ormar za tavan", "ugradbeni okvir kreveta",
    "ugradbena polica u dnevnom boravku", "bijeli ugradbeni ormar", "klizna vrata ormar",
    "cijena ugradbenog ormara", "ugradbeni namještaj Zagreb", "majstor za namještaj",
    "namještaj po mjeri", "dizajn kuhinje", "cijena ugradbenog namještaja",
    "ponuda ugradbeni namještaj", "stolar ugradbeni namještaj",
    "dječja soba namještaj po mjeri", "uredski namještaj po mjeri", "vizualizacija namještaja",
    "ugradbeni namještaj hrast", "ugradbeni namještaj MDF",
  ],

  garazskapu: [
    "zamjena garažnih vrata", "ugradnja motora garažnih vrata", "sekcijska garažna vrata",
    "nagibna garažna vrata", "automatska garažna vrata", "daljinski upravljač garažnih vrata",
    "garažna vrata ne otvaraju", "popravak garažnih vrata", "zamjena motora vrata",
    "zamjena opruge vrata", "individualna vrata ograde", "motor kliznih vrata",
    "servis otvarača vrata", "zamjena upravljačke jedinice vrata", "zamjena brave vrata",
    "paket cijena garažnih vrata", "ponuda garažnih vrata", "garažna vrata Zagreb",
    "zavarivanje vrata ograde", "zidar stup kapije", "nehrđajuća ploča vrata",
    "garažna vrata s pojačanom zaštitom brave", "servis garažnih vrata", "narudžba vrata",
    "garažna vrata po mjeri",
  ],

  ablakcsere: [
    "zamjena prozora", "zamjena plastičnih prozora", "zamjena drvenih prozora",
    "zamjena stolarije", "toplinsko izolacijski prozor", "trostruko ostakljeni prozor",
    "zamagljeni prozor iznutra", "zamjena brtve prozora", "zamjena brtve prozora",
    "zamjena krila s okvirom", "zamjena prozora bez okvira", "ugradnja rolete",
    "popravak rolete", "zamjena remena rolete", "komarnik na prozor",
    "alarmni kontakt prozora", "sigurnosna žica prozora", "zamjena kvake prozora",
    "aluminijska klupica prozora", "cijena prozora po m²", "ponuda zamjena prozora",
    "zamjena prozora Zagreb", "energetski učinkovit prozor", "ugradnja prozora",
    "obnova stolarije",
  ],

  lomtalanitasa: [
    "odnošenje starih stvari", "odnošenje namještaja", "pražnjenje podruma",
    "pražnjenje tavana", "pražnjenje garaže", "odnošenje nepotrebnih predmeta",
    "smeće odvoz", "odnošenje krupnog otpada", "odnošenje građevinskog otpada",
    "odnošenje teškog namještaja", "pražnjenje stana preminulog", "pražnjenje iznajmljenog stana",
    "pražnjenje nekretnine", "cijena odnošenja starih stvari", "odnošenje starih stvari Zagreb",
    "odnošenje starih stvari u okolici", "odnošenje s dostavom", "odnošenje zelenog otpada",
    "odnošenje elektroničkog otpada",
    "jeftino odnošenje starih stvari", "ponuda odnošenje starih stvari", "brzo odnošenje",
    "odnošenje starih stvari na kućnoj adresi", "kompletno odnošenje starih stvari",
  ],

  fakivagas: [
    "sječa stabla", "obaranje stabla", "sječa stabla iz vrta",
    "rezanje stabla", "kresanje grana", "drobljenje panja",
    "uklanjanje panja", "sječa opasnog stabla", "eksploatacija stabla",
    "usitnjavanje stabla", "sječa susjedovog stabla", "sječa bez dozvole",
    "arborist sječa stabla", "arborist sječa uz dizalicu",
    "rezanje stabla na visini", "glodanje korijena", "najam stroja za glodanje panjeva",
    "cijena sječe stabla", "ponuda sječa stabla", "sječa stabala Zagreb",
    "sječa stabala Beograd", "pilanje stabla", "majstor za sječu stabala",
    "hitno opasno stablo",
  ],

  tuzifa: [
    "dostava drva za ogrjev", "narudžba drva", "dostava drva na kućnu adresu",
    "bagremova drva", "hrastova drva", "miješana drva za ogrjev",
    "suha cijepana drva", "cijena drva po kubnom metru", "cijena drva m³",
    "bukova drva", "grabova drva", "dostava peleta",
    "narudžba briketa", "materijal za loženje", "zimska narudžba drva",
    "drva za ogrjev Zagreb", "drva za ogrjev Beograd", "jeftina drva",
    "ponuda drva", "polusuha drva", "zalihe drva",
    "drva na tone", "dostava drva", "vrste drva za ogrjev",
    "narudžba drva online",
  ],

  takaritas: [
    "čišćenje", "generalno čišćenje", "usluga čišćenja",
    "čišćenje ureda", "tjedno čišćenje stana", "traženje čistačice",
    "pouzdana čistačica", "čišćenje prozora izvana", "čišćenje tepiha",
    "čišćenje tapeciranog namještaja kauč", "uklanjanje mrlje s tepiha", "uklanjanje kamenca",
    "čišćenje pred bojanje", "čišćenje stubišta", "čišćenje hodnika",
    "pranje vodom pod visokim pritiskom", "čišćenje sapunskim sredstvima", "redovno čišćenje",
    "cijena čišćenja po satu", "čišćenje Zagreb", "ponuda čišćenje",
    "pouzdana čistačica", "agencija za čišćenje", "čišćenje bez alergena",
    "čišćenje jednom tjedno",
  ],

  kertesz: [
    "vrtlar", "uređenje vrta", "vrtni radovi",
    "redovito košenje trave", "rezanje živice", "rezanje stabla i grmlja",
    "projektiranje i izgradnja vrta", "izgradnja sustava navodnjavanja", "automatsko navodnjavanje",
    "obnova travnjaka sjetvom", "sjetva trave", "postavljanje travnih rešetki",
    "izrada vrtnog jezera", "popločavanje vrta", "uređenje terase u vrtu",
    "tjedno održavanje vrta", "proljetna priprema vrta", "jesenski paket vrta",
    "savjetovanje o sadnji bilja", "cijena vrtlara", "ponuda vrtlar",
    "vrtlar Zagreb", "mjesečna pretplata vrtlar", "pouzdan vrtlar",
    "sređivanje vrta",
  ],

  belsepitesz: [
    "arhitekt unutarnjeg uređenja", "dekorator interijera", "projektiranje stana",
    "projektiranje unutarnjeg prostora", "vizualizacija stana", "3D projektiranje stana",
    "projektiranje kuhinje", "projektiranje kupaonice", "savjetovanje o bojama stana",
    "projektiranje stila stana", "projektant obnove doma", "raspored namještaja",
    "opremanje novog stana", "pametna rješenja za mali stan", "optimizacija prostora",
    "cijena dekoratora interijera", "ponuda dekorator interijera", "dekorator interijera Zagreb",
    "online dekorator interijera", "honorar arhitekta interijera", "majstor projektant stana",
    "projektant pred obnovu", "konzultacija o stilu stana", "povećanje vrijednosti nekretnine",
    "dekorator stana projektant",
  ],

  vizzigeteles: [
    "hidroizolacija", "hidroizolacija vlažnog zida", "hidroizolacija podruma",
    "hidroizolacija krova", "hidroizolacija ravnog krova", "hidroizolacija terase",
    "hidroizolacija balkona", "hidroizolacija kupaonice", "hidroizolacija ispod pločica",
    "hidroizolacija pri kondenzaciji", "plijesan uzrok vlaga", "hidroizolacija temeljne ploče",
    "injektiranje vlažnog zida", "kapilarna hidroizolacija", "bitumenska hidroizolacija",
    "tekuća hidroizolacija", "kristalizacijska hidroizolacija", "cijena hidroizolacije",
    "ponuda hidroizolacija", "hidroizolacija Zagreb", "popravak vlažnog zida",
    "rješenje za vlažni podrum", "majstor za hidroizolaciju", "hidroizolacija s garancijom",
    "sušenje podruma",
  ],

  /* ═══════════════════════════════════════════════════════════════
     AUTO & VOZILA
  ═══════════════════════════════════════════════════════════════ */

  autoszerelo: [
    "automehaničar", "popravak automobila", "popravak motora",
    "popravak kočnica", "zamjena ulja servis", "automehaničar povoljno",
    "automehaničar s garancijom", "zamjena kvačila", "zamjena zglobne osovine",
    "zamjena zupčaste letve", "zamjena zupčastog remena", "popravak rashladnog sustava brtva",
    "popravak glave cilindra", "popravak turbine", "čišćenje EGR ventila",
    "regeneracija DPF filtera", "zamjena lambda sonde", "zamjena ispušnog sustava",
    "auto ne pali kvar", "auto zastaje diže se para",
    "automehaničar vikendom", "ponuda automehaničar", "automehaničar Zagreb",
    "pouzdan automehaničar", "mobilni automehaničar dolazi na adresu",
  ],

  autofenyezo: [
    "autolakirar", "lakiranje automobila", "autolimar lakirar",
    "lakiranje karoserije", "poliranje farova", "poliranje automobila",
    "voskanje", "nano keramički premaz", "popravak lakа ogrebotina",
    "popravak branika lakiranje", "popravak udubine smart repair",
    "PDR popravak udubine bez lakа", "uklanjanje ogrebotine s auta",
    "lakiranje retrovizora", "usklađivanje boje automobila", "zamjena bočne lajsne lakiranje",
    "karoserijski radovi automobila cijena", "cijena lakiranja automobila", "autolakirar Zagreb",
    "ponuda autolakirar", "brzi autolakirar", "detailing automobila poliranje",
    "lakiranje vrata ogrebotina", "garancija lakiranja auta", "zaštitna folija za lak",
  ],

  autokarpitos: [
    "autotapetar", "presvlačenje sjedala", "obnova unutrašnjosti automobila",
    "popravak presvlake sjedala", "zamjena kožnog sjedala", "zamjena navlake sjedala",
    "odljepljeni stropni oblоg", "popravak obloge vrata", "čišćenje unutrašnjosti auta",
    "njega kožne unutrašnjosti auta", "džepna presvlaka ključeva", "ugradnja grijanja sjedala",
    "popravak ručice sjedala", "zamjena obloge prtljažnika", "zamjena tepiha automobila",
    "cijena autotapetara", "autotapetar Zagreb", "ponuda autotapetar",
    "pouzdan tapetar", "presvlaka oldtimera", "motociklistička kožna sjedala",
    "jedinstvena unutrašnjost automobila", "popravak rasparane kože", "brzi tapetar",
    "sređivanje unutrašnjosti automobila",
  ],

  gumis: [
    "vulkanizer", "zamjena guma", "zamjena kotača",
    "popravak defekta", "zamjena zimskih guma", "zamjena ljetnih guma",
    "centriranje guma", "indikator gaznog sloja", "podešavanje tlaka u gumama",
    "dopuna gume", "popravak gume unutarnje cijevi", "popravak gume vijak",
    "trošenje gaznog sloja", "vulkanizer vikendom", "prednarudžba zamjene kotača",
    "cijena vulkanizera", "vulkanizer Zagreb", "ponuda vulkanizer",
    "besplatno mjerenje tlaka", "pohranjivanje guma u servisu", "čuvanje kotača",
    "cijena zamjene obruča", "zamjena TPMS senzora", "balansiranje guma",
    "hitni defekt",
  ],

  keziauto: [
    "ručno pranje automobila", "pranje automobila rukom", "ručno poliranje automobila",
    "cijena ručnog pranja automobila", "čišćenje unutrašnjosti automobila", "pranje auto tepiha",
    "čišćenje stakla automobila iznutra", "ručno voskanje automobila",
    "ručna autopraonica Zagreb", "ručna autopraonica u blizini",
    "cijene ručne autopraonica", "premium ručna njega automobila",
    "detaljno pranje automobila", "auto detailing", "korekcija laka",
    "ručni keramički premaz automobila", "ručno pranje s garancijom",
    "sjajno pranje automobila", "dubinsko čišćenje automobila", "šamponiranje presvlake uz pranje",
    "tjedno ručno pranje auta", "pranje auta izvana i iznutra", "ručno pranje motora",
    "dezinfekcija unutrašnjosti autopraonica", "ponuda ručna autopraonica",
  ],

  autobonto: [
    "auto otpad", "dijelovi iz otpada", "rabljeni dijelovi",
    "jeftini dijelovi iz otpada", "rabljeni motor na prodaju",
    "rabljeni mjenjač na prodaju", "rabljeni karoserijski dijelovi",
    "rabljena vrata na prodaju", "rabljeni branik na prodaju",
    "rabljeni far na prodaju", "cijene auto otpada", "auto otpad Zagreb",
    "auto otpad u blizini", "otkup oštećenog automobila", "odvoz totalno oštećenog auta",
    "otkup neispravnog automobila", "otkup automobila za otpad",
    "odvoz auto olupine", "garancija rabljenih dijelova", "traženje dijelova iz otpada",
    "cijena rabljenih dijelova", "procjena vrijednosti auto otpada", "rabljeni električni dijelovi",
    "rabljeni kompresor klime", "radno vrijeme auto otpada",
  ],

  autovillamos: [
    "auto elektrièar", "auto elektronika", "auto elektrika majstor",
    "popravak ECU", "programiranje ECU", "zamjena startera",
    "zamjena alternatora", "zamjena akumulatora", "punjenje akumulatora",
    "test akumulatora automobila", "popravak grijača stakla", "zamjena motora brisača",
    "zamjena motora podizača prozora", "popravak elektromotora prozora",
    "zamjena LED rasvjete automobila", "popravak farova elektrika",
    "auto ne pali električni kvar", "traženje greške na kontaktu",
    "cijena auto elettrièara", "auto elektrièar Zagreb", "ponuda auto elektrièar",
    "električka dijagnostika automobila", "auto alarm električni",
    "CAN bus greška dijagnostika", "majstor auto elektrèar",
  ],

  autouvegcsere: [
    "zamjena auto stakla", "zamjena vjetrobrana", "popravak napuklog vjetrobrana",
    "popravak udarca kamenom vjetrobrana", "cijena zamjene vjetrobrana", "zamjena bočnog stakla",
    "zamjena stražnjeg stakla", "zamjena panoramskog krova", "kalibriranje vjetrobrana",
    "zamjena vjetrobrana kalibriranje kamere", "zamjena ljepila vjetrobrana",
    "folija za auto staklo", "solarna folija za auto", "zamagljeni vjetrobran iznutra",
    "zamjena vjetrobrana uz osiguranje", "zamjena auto stakla Zagreb",
    "mobilna zamjena vjetrobrana dolazi na adresu", "ponuda zamjena vjetrobrana",
    "popravak vjetrobrana smolom", "originalna zamjena auto stakla",
    "zamjena vjetrobrana s garancijom", "brza zamjena vjetrobrana",
    "zamjena auto stakla u blizini", "zamjena vjetrobrana s popustom",
    "zamjena grijanog vjetrobrana",
  ],

  klimatoltes: [
    "punjenje klime automobila", "punjenje auto klimatizacije", "punjenje rashladnog sredstva",
    "punjenje R134a", "punjenje R1234yf", "auto klima ne hladi",
    "smrad auto klime", "popravak kompresora klime", "zamjena kompresora klime",
    "zamjena filtera klime polena", "dezinfekcija sustava klime",
    "cijena punjenja klime 2024", "punjenje klime Zagreb", "servis auto klime",
    "punjenje klime u blizini", "traženje curenja klime automobila",
    "proba tlaka klime automobila", "najam klime", "cijena punjenja auto klime",
    "brzo punjenje klime automobila", "punjenje klime s garancijom",
    "servis auto klime", "zamjena remena kompresora klime",
    "ponuda punjenje klime", "zamjena kondenzatora klime",
  ],

  futomumunka: [
    "popravak ovjesa", "zamjena amortizera", "zamjena opruge",
    "popravak ovjesa", "zamjena ležaja kotača", "zamjena stabilizatora",
    "zamjena kuglastog zgloba", "popravak upravljača", "zamjena upravljačke letve",
    "zamjena zupčaste letve ovjes", "geometrija kotača podešavanje", "cijena geometrije kotača",
    "test amortizera", "auto drhti ovjes", "auto zvuči ovjes",
    "znakovi istrošenog ovjesa", "cijena zamjene ovjesa", "ovjes Zagreb",
    "ponuda ovjes", "servis ovjesa", "pouzdan majstor za ovjes",
    "kompletan paket ovjesa", "dijagnostika ovjesa", "zamjena amortizera",
    "podešavanje rasporeda kotača",
  ],

  vontas: [
    "vuča automobila", "auto vuča", "šlepanje automobila",
    "auto vuča 24 sata", "noćna vuča automobila", "auto vuča Zagreb",
    "istrošen akumulator automobila", "pokretanje automobila kabelima",
    "pokretanje automobila kabelima za pomoć", "vuča automobila s mjesta nesreće",
    "odvoz neispravnog automobila", "vuča automobila bez kotača",
    "pomoć na autocesti vuča", "cijena vuče po km", "vuča automobila Beograd",
    "ponuda vuča automobila", "auto vuča u blizini", "brza auto vuča",
    "jeftina auto vuča", "otvaranje automobila bez ključa vuča",
    "najam tegljača", "vuča kamiona", "vuča motocikla",
    "vuča automobila Sarajevo", "vuča 0-24",
  ],

  autodiagnosztika: [
    "auto dijagnostika", "čitanje greške koda", "OBD2 dijagnostika",
    "greška koda motora", "zašto se upalila lampica na nadzornoj ploči", "lampica check engine",
    "upalila se ABS lampica", "greška mjerača mase zraka", "prisilna regeneracija DPF",
    "brisanje greške koda adapterom", "greška koda EGR ventila", "lambda greška dijagnostika",
    "mjerenje tlaka turbine", "dijagnostika greške ubrizgavanja",
    "dijagnostika airbag lampice", "cijena dijagnostike", "dijagnostika Zagreb",
    "ponuda dijagnostika", "online dijagnostika automobila", "mobilna dijagnostika",
    "dijagnostika s garancijom", "cijena brisanja greške koda", "servis dijagnostike",
    "ažuriranje softvera automobila", "čitanje ECU automobila",
  ],

  muszakivizsga: [
    "tehnički pregled vozila", "pomoć pri tehničkom pregledu", "priprema za tehnički pregled",
    "provjera pred tehnički pregled", "popravak nedostataka za tehnički pregled",
    "priprema za homologaciju", "popravak mjesta greške za pregled",
    "kočioni pregled tehnički", "pregled lakog vozila", "pregled teškog vozila",
    "termin tehničkog pregleda", "istekao tehnički pregled", "pregled starog automobila",
    "priprema automobila za pregled cijena", "cijena tehničkog pregleda", "tehnički pregled Zagreb",
    "ponuda tehnički pregled", "pouzdan tehnički pregled",
    "brza priprema za pregled", "paket tehničkog pregleda",
    "paket pregleda osnovna provjera", "obavljanje kočionog pregleda", "prijenos vlasništva auta",
    "produženje tehničkog pregleda", "obavezni paket pregleda",
  ],

  teherauto: [
    "automehaničar za teretna vozila", "popravak teretnog vozila", "popravak kamiona",
    "popravak AdBlue sustava", "popravak DPF kamiona", "popravak poluprikolice",
    "popravak autobusa", "popravak kočionog sustava teretnog vozila", "zamjena kvačila kamiona",
    "popravak mjenjača teretnog vozila", "popravak motora kamiona", "elektrika kamiona",
    "tehnički pregled teškog vozila", "dijagnostika kamiona", "popravak dizalice",
    "popravak viličara", "servis podizne platforme", "ovjes kamiona",
    "zamjena guma kamiona", "cijena servisa teretnog vozila", "ponuda teretno vozilo",
    "automehaničar za teretna vozila Zagreb", "pouzdan mehaničar za kamione",
    "paket servisa teretnog vozila", "cijena servisiranja kamiona",
  ],

  /* ═══════════════════════════════════════════════════════════════
     OSTALE USLUGE
  ═══════════════════════════════════════════════════════════════ */

  fodrasz: [
    "frizer", "cijena šišanja", "bojanje kose frizer",
    "ombre balayage", "keratinski tretman kose", "ravnanje kose",
    "šišanje raskolotih vrhova", "bojanje kose plavo", "bojanje kose smeđe",
    "posvjetljivanje kose", "produženje kose", "planiranje frizure",
    "šišanje muška", "šišanje dječja", "vjenčana frizura",
    "punđa za posebnu prigodu", "masaža glave frizer",
    "frizer dolazi kući", "ponuda frizer", "frizer Zagreb",
    "frizer u blizini", "pouzdan frizer", "tjedno kod frizera",
    "paket njege kose frizer", "online termin frizer",
  ],

  kormos: [
    "manikira", "gel lak nokti", "gel nokti",
    "akrilni nokti", "ukrašavanje noktiju nail art", "ojačavanje noktiju",
    "popravak slomljenog nokta", "pedikura",
    "ljekovita pedikura", "uklanjanje kože na tabanu", "liječenje uraslog nokta",
    "paket manikire", "skidanje noktiju", "promjena boje noktiju",
    "produženje noktiju", "cijena manikire", "manikira Zagreb",
    "ponuda manikira", "dolazak manikire na kućnu adresu", "manikira vikendom",
    "online termin manikira", "vizualni nail art",
    "nokti za maturu i vjenčanje", "pouzdana manikira",
  ],

  muszempilla: [
    "umjetne trepavice", "produženje trepavica", "lijepljenje trepavica",
    "klasične trepavice", "voluminozne trepavice", "mega voluminozne trepavice",
    "nadopuna trepavica", "skidanje trepavica",
    "bojanje trepavica", "lash lift trepavice", "brow lift obrve",
    "bojanje i sređivanje obrva", "laminacija trepavica",
    "koliko traju umjetne trepavice", "cijena trepavica", "trepavice Zagreb",
    "ponuda trepavice", "dolazak za trepavice na kućnu adresu", "brze trepavice",
    "trepavice za vjenčanje", "testiranje alergije trepavice",
    "njega trepavica kod kuće", "recenzija trepavice", "termin trepavice",
    "obrazovani majstor za trepavice",
  ],

  kozmetikus: [
    "kozmetičar", "tretman lica", "hidratacijski tretman lica",
    "tretman akni kozmetičar", "tretman crvenila", "tretman pigmentnih mrlja",
    "piling lica", "mikrodermabrazija", "kemijski piling",
    "pomlađivanje kože lica", "anti-aging tretman", "ultrazvuk lica",
    "LED fototerapija lica", "hijaluron bez igle", "bojanje trepavica kozmetičar",
    "šivanje obrva", "depilacija bikinija", "voskanje depilacija",
    "IPL depilacija", "cijena kozmetičara", "kozmetičar Zagreb",
    "ponuda kozmetičar", "dolazak kozmetičara na kućnu adresu", "pouzdan kozmetičar",
    "paket njege kože kozmetičar",
  ],

  sminktetovalas: [
    "trajni makeup", "trajni makeup", "microblading obrve",
    "powder brows obrve", "ombre brows", "tetovaža obrva",
    "tetovaža eyelinera", "tetovaža usana", "lip blush",
    "trajni makeup usana", "trajni makeup kapka", "microshading",
    "nano brows", "korekcija obrva tetovažom", "cijena trajnog makeupa",
    "trajni makeup Zagreb", "ponuda trajni makeup",
    "uklanjanje trajnog makeupa", "nadopuna trajnog makeupa",
    "trajni makeup s garancijom", "termin trajni makeup",
    "obrazovani majstor za trajni makeup", "recenzija trajni makeup",
    "cijena microbladinga", "osvježavanje trajnog makeupa",
  ],

  tetovalas: [
    "tatoo majstor", "tetovaža", "tattoo studio",
    "individualni dizajn tetovaže", "mini tetovaža", "tetovaža teksta",
    "fineline tetovaža", "realistična tetovaža portret", "japanski stil tetovaže",
    "tribal tetovaža", "cover up tetovaža", "popravak tetovaže",
    "uklanjanje tetovaže laserom", "njega kože nakon tetoviranja",
    "cijena tetovaže po cm", "tetovaža Zagreb", "ponuda tetovaža",
    "termin tetovaža", "tetovaža bez igle", "tetovaža bijelom tintom",
    "tetovaža na ruci vratu", "diskretna mini tetovaža",
    "iskusni majstor tetovaže", "sterilizirana tetovaža",
    "piercing tatoo studio",
  ],

  masszor: [
    "masažer", "masaža", "švedska masaža",
    "relaksacijska masaža", "sportska masaža", "limfna masaža",
    "anticelulitna masaža", "refleksologija stopala", "aroma masaža",
    "masaža vrućim kamenjem", "masaža vrata i ramena", "masaža leđa",
    "masaža cijelog tijela", "masaža dolazi kući", "masažer dolazi na kućnu adresu",
    "cijena masažera po satu", "masažer Zagreb", "ponuda masažer",
    "pouzdan masažer", "diplomiran masažer",
    "pretplata za masažu", "paket masaže poklon",
    "masaža za trudnice", "termin masaža", "medicinska masaža",
  ],

  szemelyi: [
    "osobni trener", "fitness trener", "plan treninga",
    "vježbanje za mršavljenje", "izgradnja mišića", "trening po mjeri",
    "pomoć pri vježbanju kod kuće", "online osobni trener", "osobni trener u teretani",
    "kondicijski trening", "funkcionalni trening", "crossfit trener",
    "voditelj HIIT treninga", "savjetovanje o prehrani trener", "izračun makroa",
    "cijena trenera", "osobni trener Zagreb", "ponuda osobni trener",
    "trener za početnike", "trener za mršavljenje", "trener za žene",
    "probni sat trenera besplatno", "termin trener", "pouzdan osobni trener",
    "online paket trenera",
  ],

  joga: [
    "instruktor joge", "sat joge", "privatni sat joge",
    "instruktor pilatesa", "privatni pilates", "hatha joga",
    "vinyasa joga", "yin joga", "ashtanga joga",
    "joga za početnike", "joga za trudnice", "joga za ozljede",
    "voditelj meditacije", "instruktor disanja", "online joga",
    "cijena joge", "joga Zagreb", "ponuda joga",
    "grupna joga", "individualni sat joge", "pretplata za jogu",
    "privatni studio joge", "probni sat joge", "privatni reformer pilates",
    "obrazovani majstor joge",
  ],

  kutyaszalon: [
    "salon za pse", "šišanje psa", "njega psa",
    "grooming kućnih ljubimaca", "kupanje psa", "šišanje dlake psa",
    "rezanje noktiju psu", "čišćenje ušiju psu", "pranje zuba psu",
    "šišanje mačke", "grooming mačke", "cijene salona za pse",
    "salon za pse Zagreb", "salon za pse u blizini", "salon za pse dolazi kući",
    "mobilni salon za pse", "cijena njege psa", "termin salon za pse",
    "stiliziranje dlake psa", "kupanje psa u kadi", "mjesečna pretplata salon za pse",
    "pouzdan salon za pse", "cijena šišanja po pasmini", "paket salon za pse",
    "majstor groomer kućnih ljubimaca",
  ],

  allatsetalas: [
    "šetač pasa", "šetanje kućnih ljubimaca", "cijena šetanja psa",
    "njega psa danju", "taxi za pse", "njega životinja",
    "čuvanje psa", "sitter za psa", "usluga sittera za pse",
    "njega mačke", "hranjenje kućnog ljubimca za vrijeme odsutnosti", "sitter za kućnog ljubimca",
    "tjedna pretplata šetanja psa", "šetač pasa Zagreb",
    "šetač pasa u blizini", "cijena šetača pasa",
    "ponuda šetač pasa", "pouzdan šetač pasa",
    "reference šetača pasa", "čuvanje psa za vrijeme odmora",
    "reference skrbnika kućnih ljubimaca", "noćno čuvanje psa",
    "cijena sittera za kućnog ljubimca", "termin sitter za psa", "taxi za kućne ljubimce",
  ],

  babysitter: [
    "dadilya", "čuvanje djece", "čuvanje male djece",
    "čuvanje djece kod kuće", "traženje dadilje", "pouzdana dadilja",
    "čuvanje djece Zagreb", "cijena dadilje po satu", "ponuda dadilje",
    "reference dadilje", "dadilja s diplomom pedagoginje",
    "dadilja navečer i vikendom", "tjedno čuvanje djece",
    "čuvanje djece za dojenčad", "čuvanje bebe za vrijeme odsutnosti roditelja",
    "online provjera dadilje", "cijena čuvanja djece", "paket dadilje",
    "pedagoginja dadilja", "termin dadilja", "dadilja na poklon",
    "dadilja za produženi vikend", "tjedna pretplata dadilja",
    "čuvanje djece školske dobi", "iskustvo dadilje",
  ],

  idosgondozo: [
    "skrbnik starijih", "kućna njega", "kućna njega bolesnih",
    "čuvanje starije osobe", "traženje njegovateljiсe", "čuvanje starog roditelja",
    "kućna pomoć", "skrb o starijima", "njega srodnika",
    "njegovateljiса s diplomom za starije", "cijena skrbi o starijima", "ponuda skrb o starijima",
    "njegovatelj za starije Zagreb", "njegovatelj za starije u blizini", "pouzdan njegovatelj",
    "noćna skrb o starijima", "njega osoba s invaliditetom", "njega dementnih bolesnika",
    "dnevna njega", "noćni njegovatelj", "mjesečna pretplata skrb o starijima",
    "kućna pomoć starijima", "socijalna njega", "paket njege starijih",
    "kućna njega bolesnih cijena",
  ],

  viraguzlet: [
    "cvjećarnica", "cvijeće vezac", "narudžba buketa cvijeća",
    "ukrašavanje cviječem za vjenčanje", "vjenčani buket", "buket za vjenčanje",
    "narudžba centralnog ukrasa", "izrada vijenca", "cvijeće za grob",
    "cvijeće za pogreb", "cvijeće na poklon za rođendan",
    "dostava cvijeća na kućnu adresu", "dostava cvijeća Zagreb",
    "cijene cvjećarnice", "cvjećarnica Zagreb u blizini", "online narudžba cvijeća",
    "rezervacija cvijeća za vjenčanje", "dekoracija cviježem za event",
    "buket suhog cvijeća", "sadnica biljaka na poklon", "majstor cvijeće vezac",
    "ponuda cvijeće", "dekorator cvijeća za vjenčanje", "tečaj cvijeće vezač",
    "radno vrijeme cvjećarnice",
  ],

  szallitas: [
    "prijevoz selidba", "prijevoz namještaja", "selidba",
    "selidba stana", "selidba ureda", "cijena prijevoza namještaja",
    "prijevoz teških predmeta", "prijevoz pianina", "prijevoz bijele tehnike",
    "prijevoz hladnjaka", "prijevoz perilice", "prijevoz",
    "prijevoz Zagreb", "prijevoz Beograd", "ponuda prijevoz",
    "cijena prijevoza po km", "prijevoz vikendom", "brzi prijevoz",
    "prijevoz s pakiranjem", "prijevoz s montažom",
    "prijevoz kamionom kombijem", "prijevoz s radnicima",
    "mali prijevoz cijena", "pouzdan prijevoznik", "online rezervacija prijevoza",
  ],

  szakacs: [
    "privatni kuhar", "narudžba cateringa", "usluga kućnog kuhara",
    "narudžba privatnog kuhara", "catering za event", "catering za vjenčanje",
    "catering za rođendan", "prehrana za tvrtku", "narudžba paketa večere",
    "dostava jela narudžba", "kuhanje po individualnoj prehrani", "dostava dijetetskih obroka",
    "veganski catering", "bezglutenski meni", "narudžba bifea za event",
    "palačinke pečenje za event", "kuhanje gulaša na terenu", "BBQ catering",
    "cijena kuhara", "ponuda catering", "catering Zagreb",
    "ponuda privatni kuhar", "pouzdan catering", "cijena cateringa za vjenčanje",
    "sastav menija catering",
  ],

  rendezveny: [
    "organizator eventa", "organizacija eventa", "organizator zabave",
    "organizator poslovnog eventa", "organizator rođendana", "organizator dječje zabave",
    "organizacija tombole nagrade", "organizator gale", "organizator konferencije",
    "organizator team buildinga", "organizator završne svečanosti", "organizator božićne zabave",
    "traženje mjesta za event", "dekorator za event",
    "koordinator eventa", "paket cijena eventa", "event Zagreb",
    "ponuda event", "online organizator eventa", "event s malim budžetom",
    "iznenađenje na eventu", "event za 50 osoba", "planer programa eventa",
    "reference organizatora eventa", "event s garancijom",
  ],

  eskuvo: [
    "organizator vjenčanja", "organizacija vjenčanja", "koordinator vjenčanja",
    "dekorator vjenčanja", "traženje mjesta za vjenčanje", "paket vjenčanja",
    "dizajner pozivnica za vjenčanje", "torta za vjenčanje", "bend za vjenčanje",
    "fotograf i snimatelj vjenčanja", "pomoć pri odabiru vjenčanice",
    "catering organizator vjenčanja", "voditelj vjenčanja", "voditelj vjenčane ceremonije",
    "paket cijena vjenčanja", "vjenčanje Zagreb", "ponuda vjenčanje",
    "organizator intimnog vjenčanja", "malo vjenčanje 30 osoba", "veliko vjenčanje 200 osoba",
    "referentne fotografije vjenčanja", "mišljenje organizatora vjenčanja", "vjenčanje 2025",
    "jeftino vjenčanje organizator", "all inclusive paket vjenčanja",
  ],

  fotos: [
    "fotograf snimatelj", "fotograf vjenčanja", "fotografiranje događaja",
    "portretno fotografiranje", "fotografiranje kataloga proizvoda", "fotografiranje nekretnina",
    "snimanje dronom", "aero fotografija dronom", "fotografiranje za društvene mreže",
    "korporativno fotografiranje", "fotografiranje djece", "fotografiranje trudnice",
    "fotografiranje novorođenčeta", "fotografiranje krštenja", "fotografiranje mature",
    "fotografiranje za web stranicu", "izrada video spota", "reklamni film",
    "paket cijena fotografa", "fotograf Zagreb", "ponuda fotograf",
    "fotograf vikendom", "reference fotografa vjenčanja", "pouzdan fotograf",
    "paket fotografa s cjenikom",
  ],

  zeneszmusikus: [
    "glazbenik", "DJ", "živa glazba za event",
    "bend za vjenčanje", "DJ za vjenčanje", "party DJ",
    "glazba za poslovni event", "party DJ", "akustična glazba za event",
    "gudački kvartet za vjenčanje", "pijanist za event", "gitarist za event",
    "glazba za vjenčanje ponuda", "cijena DJ po satu", "DJ Zagreb",
    "ponuda glazbenik", "live bend za event", "disco DJ",
    "DJ oprema za event", "ozvučenje eventa DJ",
    "karaoke uređaj iznajmljivanje DJ", "DJ vikendom", "preporuka DJ reference",
    "pouzdan glazbenik", "rezervacija benda za vjenčanje",
  ],

  fordito: [
    "prevoditelj", "tumač", "stručni prijevod",
    "ovjereni prijevod isprava", "ovjereni prijevod",
    "prijevod engleski hrvatski", "prijevod njemački srpski", "medicinski prijevod",
    "prijevod pravnog teksta", "gospodarski prijevod", "tehnički prijevod",
    "simultani tumač konferencija", "prateći tumač", "telefonski tumač",
    "cijena prijevoda po riječima", "ponuda prijevod", "prijevod Zagreb",
    "brzi prijevod 24 sata", "pouzdan prevoditelj", "prijevod online",
    "prijevod prihvaćen od vlasti", "prijevod isprava za vjenčanje",
    "sudski tumač", "prijevod diplome", "prijevod s pečatom",
  ],

  konyvelő: [
    "računovođa", "računovodstvena usluga", "porezni savjetnik",
    "obračun plaća", "godišnji obračun", "PDV prijava",
    "godišnja porezna prijava pomoć", "porezna uprava", "osnivanje tvrtke računovodstvo",
    "računovodstvo za obrtnike", "računovodstvo za d.o.o.",
    "online računovodstvo", "online računovodstveni softver", "cijena računovođe mjesečno",
    "ponuda računovođa", "računovođa Zagreb", "računovođa Beograd",
    "pouzdan računovođa", "računovođa revizija",
    "promjena računovođe", "ovlašteni računovođa",
    "reference računovođe", "računovođa za startupe", "računovođa e-računi",
    "računovodstveni savjetnik",
  ],

  ugyved: [
    "odvjetnik", "pravno savjetovanje", "odvjetnički ured",
    "odvjetnik za nekretnine", "odvjetnik kupoprodajni ugovor", "ugovor o najmu",
    "odvjetnik za razvod", "pravo skrbništva nad djetetom", "bračni spor odvjetnik",
    "odvjetnik za radno pravo", "radni spor", "odvjetnik za kazneno pravo",
    "odvjetnik za naknadu štete", "odvjetnik za osnivanje tvrtke", "registracija zaštitnog znaka",
    "odvjetnik za nasljedstvo", "odvjetnik za testament", "cijena odvjetnika savjetovanje",
    "ponuda odvjetnik", "odvjetnik Zagreb", "odvjetnik Beograd",
    "online konzultacije odvjetnik", "pouzdan odvjetnik referenca",
    "besplatna prva konzultacija odvjetnik", "odvjetnička naknada honorar",
  ],

  informatikus: [
    "informatičar", "popravak računala", "popravak laptopa",
    "uklanjanje virusa", "izgradnja mreže", "izgradnja wifi mreže",
    "instalacija softvera", "instalacija Windowsa", "IT podrška",
    "spašavanje podataka iz gubitka", "zamjena SSD laptopa", "povećanje RAM-a",
    "popravak sporog laptopa", "laptop se ne pali", "zamjena ekrana laptopa",
    "postavljanje poslužitelja za mala poduzeća", "migracija u oblak IT",
    "informatičar sistemski administrator", "cijena IT po satu", "informatičar Zagreb",
    "ponuda informatičar", "IT usluge u outsourcingu",
    "cijena servisa računala", "oporavak podataka", "IT savjetovanje",
  ],

  kozossegiMedia: [
    "upravljanje društvenim mrežama", "social media menadžer", "upravljanje Facebookom",
    "upravljanje Instagramom", "kreiranje TikTok sadržaja", "upravljanje LinkedInom",
    "planiranje i raspoređivanje sadržaja", "pisanje objava social media", "hashtag strategija",
    "vođenje oglasa na društvenim mrežama", "postavljanje Facebook oglasa",
    "Google Ads kampanja", "izrada Instagram reela", "YouTube sadržaj",
    "cijena upravljanja društvenim mrežama mjesečno", "ponuda social media", "social media Zagreb",
    "online social media menadžer", "pouzdan social media stručnjak",
    "izvješće o društvenim mrežama", "strategija društvenih mreža", "izgradnja brenda social",
    "rast na društvenim mrežama", "influencer marketing", "revizija društvenih mreža",
  ],

  varrono: [
    "krojačica", "krojač", "šivanje odjeće",
    "šivanje odjeće po mjeri", "popravak skraćivanje odjeće", "skraćivanje hlača",
    "proširivanje sužavanje odjeće", "zamjena rajsferšlusa", "prišivanje gumba",
    "šivanje vjenčanog odijela", "šivanje odijela za prigodu", "šivanje zavjesa",
    "šivanje jastučnice", "šivanje dječje odjeće", "šivanje kostima",
    "cijena krojačice po satu", "krojačica Zagreb", "ponuda krojačica",
    "krojačica dolazi kući", "krojač po mjeri", "krojačnica Zagreb",
    "brzi popravak odjeće", "reference krojačice", "pouzdana krojačica",
    "narudžba krojačice", "kompletna krojačnica",
  ],

  nyelvtanar: [
    "nastavnik jezika", "privatni nastavnik", "privatni nastavnik engleskog",
    "privatni nastavnik njemačkog", "privatni nastavnik španjolskog", "privatni nastavnik francuskog",
    "privatno učenje jezika", "online nastavnik jezika", "sat online Zoom",
    "nastavnik jezika za djecu", "nastavnik jezika za odrasle",
    "priprema za jezični ispit", "priprema za B2 C1", "sat konverzacije",
    "nastavnik poslovnog engleskog", "priprema za državni jezični ispit",
    "cijena nastavnika jezika po satu", "ponuda nastavnik jezika", "nastavnik jezika Zagreb",
    "nastavnik jezika u blizini", "pouzdan nastavnik jezika", "probni sat nastavnik jezika",
    "grupni sat jezika", "intenzivni tečaj", "priprema za IELTS",
  ],

  pincer: [
    "konobar za event osoblje", "osoblje za event", "najam konobara",
    "konobar za vjenčanje", "serviranje na zabavi", "ekipa konobara",
    "bar osoblje za event", "iznajmljivanje kokteil bara za event",
    "iznajmljivanje osoblja restorana", "hostesa za event",
    "bар servis osoblje", "catering konobari", "uniforma konobara",
    "ekipa konobara cijena", "ponuda konobari", "konobar Zagreb",
    "jeftino osoblje za event", "pouzdana ekipa konobara",
    "konobar za vjenčanje", "protokol osoblje za event",
    "iznajmljivanje bara", "profesionalni konobari", "termin konobar",
    "cijena ekipe konobara", "usluga posluživanja na eventu",
  ],

  kisuzlet: [
    "mali poslovni prostor", "pomoć pri otvaranju prodavaonice", "uređenje prodavaonice",
    "čišćenje prodavaonice", "održavanje prodavaonice", "lokalni marketing za prodavaonicu",
    "lokalno oglašavanje prodavaonice", "web stranica za malu prodavaonicu", "POS blagajna",
    "blagajnički sustav za malo poduzeće", "upravljanje zalihama mala prodavaonica",
    "dekoracija prodavaonice opremanje", "uređenje izloga", "sigurnosni sustav prodavaonice",
    "alarm za prodavaonicu", "računovodstvo maloprodaje", "propisi za malu prodavaonicu",
    "cijena male prodavaonice ponuda", "mala prodavaonica Zagreb", "pomoć pri pokretanju poduzeća",
    "kampanja otvaranja prodavaonice", "savjetnik za male poslovne prostore", "franšiza prodavaonica",
    "traženje lokacije prodavaonice", "online marketing male prodavaonice",
  ],

  egyeb: [
    "ostale usluge", "majstor za ručne radove", "lokalni majstor",
    "kućanski poslovi majstor", "brzo pronalaženje stručnjaka", "pouzdan lokalni majstor",
    "stručnjak za bilo koji posao", "kućna pomoć", "ručni obrtnik",
    "lokalni poduzetnik", "samostalni poduzetnik", "slobodnjak stručnjak",
    "ponuda stručnjak", "stručnjak Zagreb", "stručnjak Beograd",
    "mojmajstor.eu stručnjak", "jeftini lokalni majstor", "zajamčeni rad",
    "reference stručnjaka", "ocjena stručnjaka", "pretraga majstora",
    "brzi stručnjak u blizini", "pouzdan poduzetnik", "stručnjak online",
    "stručnjak za posebne zadatke",
  ],
};

/* ── Gradovi i regije ─────────────────────────────────────── */
const COUNTY_CITIES: Record<string, string[]> = {
  "Zagreb": ["Zagreb I.", "Zagreb II.", "Zagreb III.", "Sesvete", "Dugo Selo", "Zaprešić", "Samobor", "Velika Gorica", "Jastrebarsko", "Sveta Nedelja"],
  "Beograd": ["Stari Grad", "Novi Beograd", "Zemun", "Voždovac", "Rakovica", "Čukarica", "Palilula", "Zvezdara", "Surčin", "Barajevo"],
  "Sarajevo": ["Centar", "Novo Sarajevo", "Novi Grad", "Stari Grad", "Ilidža", "Vogošća", "Hadžići", "Ilijaš"],
  "Split": ["Split", "Solin", "Kaštela", "Trogir", "Omiš", "Sinj", "Makarska"],
  "Rijeka": ["Rijeka", "Opatija", "Crikvenica", "Krk", "Čavle", "Kastav", "Bakar"],
  "Novi Sad": ["Novi Sad", "Sremska Kamenica", "Petrovaradin", "Veternik", "Futog", "Begeč", "Kovilj"],
  "Ljubljana": ["Ljubljana", "Maribor", "Celje", "Kranj", "Koper", "Velenje", "Novo Mesto"],
  "Podgorica": ["Podgorica", "Nikšić", "Bar", "Herceg Novi", "Budva", "Bijelo Polje", "Cetinje"],
  "Skopje": ["Skopje", "Bitola", "Kumanovo", "Tetovo", "Ohrid", "Veles", "Štip"],
  "Mostar": ["Mostar", "Banja Luka", "Tuzla", "Zenica", "Brčko", "Bijeljina", "Doboj"],
  "Osijek": ["Osijek", "Vinkovci", "Vukovar", "Đakovo", "Slavonski Brod", "Požega", "Nova Gradiška"],
  "Zadar": ["Zadar", "Biograd", "Benkovac", "Pag", "Šibenik", "Knin", "Drniš"],
  "Pula": ["Pula", "Rovinj", "Poreč", "Umag", "Pazin", "Labin", "Buzet"],
  "Dubrovnik": ["Dubrovnik", "Korčula", "Metković", "Ploče", "Imotski"],
  "Niš": ["Niš", "Leskovac", "Vranje", "Prokuplje", "Pirot", "Zaječar", "Bor"],
  "Kragujevac": ["Kragujevac", "Čačak", "Kraljevo", "Kruševac", "Jagodina", "Šabac", "Valjevo"],
  "Subotica": ["Subotica", "Zrenjanin", "Pančevo", "Sombor", "Kikinda", "Ruma", "Sremska Mitrovica"],
};

/* ── Top 10 ključnih riječi za Google Ads ─────────────────── */
export function getTopAdKeywords(slug: string): string[] {
  const kws = PROFESSION_KEYWORDS[slug];
  if (!kws) return [];
  return kws.slice(0, 10);
}

/* ── Sve ključne riječi za kategoriju ────────────────────────── */
export function getAllAdKeywords(slug: string): string[] {
  return PROFESSION_KEYWORDS[slug] ?? [];
}

/* ── Generator ključnih riječi (slug + opcionalna lokacija) ─────────── */
export function getCategoryKeywords(
  categoryOrSlug: string,
  city?: string,
  county?: string,
): string {
  const lc = categoryOrSlug.toLowerCase().trim();

  // Izravno podudaranje sluga
  let base: string[] | undefined = PROFESSION_KEYWORDS[lc];

  // Ako nema, pokušaj djelomično podudaranje
  if (!base) {
    const match = Object.keys(PROFESSION_KEYWORDS).find(
      (k) => lc.includes(k) || k.includes(lc) || lc.replace(/[-\s]/g, "") === k.replace(/[-\s]/g, ""),
    );
    base = match ? PROFESSION_KEYWORDS[match] : undefined;
  }

  const keywords = base ?? [categoryOrSlug, `${categoryOrSlug} stručnjak`, `${categoryOrSlug} majstor`];

  const geo: string[] = [];
  if (city) {
    geo.push(
      `${categoryOrSlug} ${city}`,
      `${categoryOrSlug} u ${city}`,
      `${categoryOrSlug} ${city} cijena`,
    );
    const nearbyCounty = Object.entries(COUNTY_CITIES).find(([, cities]) =>
      cities.some((c) => c.startsWith(city)),
    );
    if (nearbyCounty) {
      nearbyCounty[1].slice(0, 3).forEach((c) => {
        if (c !== city) geo.push(`${categoryOrSlug} ${c}`);
      });
    }
  }
  if (county) {
    geo.push(`${categoryOrSlug} ${county}`, `${categoryOrSlug} regija ${county}`);
  }

  const universal = [
    `pouzdan ${categoryOrSlug}`,
    `jeftino ${categoryOrSlug}`,
    `lokalni ${categoryOrSlug}`,
    `${categoryOrSlug} ponuda`,
    `${categoryOrSlug} pretraga`,
    `${categoryOrSlug} stručnjak`,
    `${categoryOrSlug} majstor`,
    "mojmajstor.eu",
    "traženje majstora Balkan",
  ];

  return [...new Set([...keywords, ...geo, ...universal])].join(", ");
}

/* ── Generator opisa za profil majstora ─────────────────────── */
export function getMasterDescription(
  name: string,
  category: string,
  city: string,
  county?: string,
  bio?: string,
): string {
  const loc = county ? `${city} (${county})` : city;
  const short = bio ? bio.slice(0, 100).replace(/\s+$/, "") + "…" : "";
  return `${name} – provjereni ${category} stručnjak, ${loc}. ${short} Brza ponuda, pouzdana kvaliteta. Nazovite odmah!`.trim();
}

/* ── Generator opisa za oglas / berza poslova ─────────── */
export function getJobDescription(
  title: string,
  category: string,
  city: string,
  county?: string,
  description?: string,
): string {
  const loc = county ? `${city}, ${county}` : city;
  const short = description ? description.slice(0, 120).replace(/\s+$/, "") + "…" : "";
  return `${title} – oglas za posao ${category}, ${loc}. ${short} MojMajstor.eu Berza poslova – besplatni oglas za stručnjake.`.trim();
}

/* ── Generator alt teksta za slike ─────────────────────────── */
export function getImageAlt(
  type: "master" | "job" | "category",
  name: string,
  category?: string,
  city?: string,
): string {
  if (type === "master") return `${name} ${category ?? ""} majstor fotografija – ${city ?? "Balkan"} | MojMajstor.eu`.trim();
  if (type === "job") return `${name} oglas za posao fotografija – ${category ?? ""} ${city ?? ""} | MojMajstor.eu`.trim();
  return `${name} kategorija ikona – MojMajstor.eu`;
}

/* ── Berza poslova SEO ključne riječi (rotirajuća velika lista) ─────────── */
const BERZA_POSLOVA_KW_POOL = [
  "berza poslova stručnjak", "mogućnosti posla za stručnjake", "električar angažman", "zidar angažman", "posao soboslikar", "vodoinstalater angažman", "tesar posao", "pločičar posao", "angažman za gipskarton", "vrtlar angažman", "posao čišćenja", "automehaničar angažman", "vulkanizer posao", "angažman klima majstor", "posao informatičar",
  "besplatni oglas za posao stručnjak", "stručni posao Balkan", "angažman lokalnog majstora", "oglas za posao obnove", "oglas za posao gradnje", "oglas za posao stolar", "angažman bravar", "oglas za posao krovopokrivač", "angažman plinar", "posao instalater solarnih panela",
  "berza poslova Zagreb", "berza poslova Beograd", "berza poslova Sarajevo", "berza poslova Split", "berza poslova Rijeka", "berza poslova Novi Sad", "berza poslova Ljubljana", "berza poslova Podgorica", "berza poslova Skopje", "berza poslova Osijek", "berza poslova Niš", "berza poslova Mostar", "berza poslova Kragujevac", "berza poslova Subotica",
  "pretraga posla stručnjak", "angažman za stručne radove", "posao koji treba obaviti", "lokalna ponuda posla", "berza poslova mojmajstor.eu", "besplatni oglas za obnovu", "berza poslova 2025",
];

export function getMunkaborzeKeywords(): string {
  return BERZA_POSLOVA_KW_POOL.join(", ");
}

/* ── SEO za pretragu majstora ─────────────────────────────── */
export function getSzakmesterekKeywords(activeCategory?: string, activeCity?: string): string {
  const base = [
    "pretraga majstora", "traženje majstora Balkan", "pouzdan majstor", "lokalni majstor", "mojmajstor.eu",
    "pretraga električara", "pretraga vodoinstalatera", "pretraga zidara", "pretraga soboslikara", "pretraga stolara",
    "pretraga pločičara", "pretraga plinara", "pretraga krovopokrivača", "pretraga klima majstora", "pretraga automehaničara",
    "pretraga frizera", "pretraga manikire", "pretraga masažera", "pretraga računovođe", "pretraga prevoditelja",
    "stručnjak Zagreb", "stručnjak Beograd", "stručnjak Sarajevo", "stručnjak Split", "stručnjak Rijeka", "stručnjak Novi Sad",
    "besplatna pretraga stručnjaka", "pretraga za stručne radove", "lokalni pretraživač majstora", "74 kategorije zanata",
  ];
  const filtered: string[] = [];
  if (activeCategory) {
    filtered.push(
      `${activeCategory} pretraga`,
      `${activeCategory} stručnjak`,
      `pouzdan ${activeCategory}`,
      `${activeCategory} ponuda`,
    );
  }
  if (activeCity) {
    filtered.push(`stručnjak ${activeCity}`, `majstor ${activeCity}`);
    if (activeCategory) filtered.push(`${activeCategory} ${activeCity}`);
  }
  return [...filtered, ...base].join(", ");
}
