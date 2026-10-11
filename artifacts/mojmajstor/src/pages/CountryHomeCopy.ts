import type { CountryHomeCopy, CountryDirection, CountryContentCard, CountryHomeFeedCopy } from "@workspace/country-platform";

export type CountryHomeLocale = "si" | "hr" | "ba" | "me" | "mk" | "rs-lat" | "rs-cyr";

export const homeCopy: Record<CountryHomeLocale, CountryHomeCopy> = {
  si: {
    eyebrow:"MojMajstor · Slovenija", heading:"Kje potrebujete dobro roko?", pauseTitle:"Oddaja novih vsebin in registracije so začasno ustavljene.", pauseDescription:"Odobrene objave iz lokalnega vira so prikazane, kadar so na voljo; kategorije in informativne strani ostajajo dostopne.", infoMessages:["Storitvene kategorije in zemljevid Slovenije na enem mestu.","Nasveti za dom in prenovo — preberite naše članke.","Javne objave in registracije so začasno ustavljene."], searchHeading:"Raziščite storitve",
    introEyebrow:"Za vsakim dobrim delom stoji človek", introTitle:"Dobro delo se začne z razumevanjem.", introDescription:"Za zdaj si oglejte obrti, načine sodelovanja in informacije o platformi. Oddaja novih vsebin in registracije so začasno ustavljene; odobrene lokalne objave so prikazane, kadar so na voljo. Slike so ilustrativne.",
    workflowTitle:"Kako platforma povezuje ljudi", workflowSteps:[{title:"Raziščite področja",description:"Spoznajte storitve in njihove kategorije."},{title:"Izberite svojo pot",description:"Za naročnike, mojstre in iskalce dela."},{title:"Bodite pripravljeni",description:"Javne funkcije se bodo odprle ob lokalnem zagonu."}],
    jobsTitle:"Priložnosti za delo",jobsDescription:"Pregled lokalne delovne borze.",jobsEmpty:"Trenutno ni javno objavljenih oglasov za delo. Oddaja novih vsebin je začasno ustavljena.",
    newsTitle:"Novice in ponudbe",newsEmpty:"Trenutno ni objavljenih lokalnih novic ali ponudb.",audienceTitle:"Za koga je MojMajstor?",profilesTitle:"Izpostavljeni mojstri",profilesEmpty:"V tem predogledu še ni objavljenih javnih profilov. Slike so ilustrativne in ne prikazujejo registriranih profilov.",categoriesTitle:"Storitve po kategorijah",categoriesDescription:"Oglejte si razpoložljive kategorije storitev.",infoTitle:"Več o platformi",
  },
  hr: {
    eyebrow:"MojMajstor · Hrvatska", heading:"Kome povjeriti sljedeći posao?", pauseTitle:"Slanje novih sadržaja i registracije privremeno su pauzirani.", pauseDescription:"Odobrene objave iz lokalnog izvora prikazuju se kada su dostupne; kategorije i informativne stranice ostaju dostupne.", infoMessages:["Kategorije usluga i karta Hrvatske na jednom mjestu.","Savjeti za dom i obnovu — pročitajte naše članke.","Javne objave i registracije privremeno su pauzirane."], searchHeading:"Istražite usluge",
    introEyebrow:"Iza svakog dobrog posla stoji čovjek", introTitle:"Dobar posao počinje razumijevanjem.", introDescription:"Upoznajte obrte, načine suradnje i informacije o platformi. Slanje novih sadržaja i registracije privremeno su pauzirani; odobrene lokalne objave prikazuju se kada su dostupne. Slike su ilustrativne.",
    workflowTitle:"Kako platforma povezuje ljude", workflowSteps:[{title:"Istražite područja",description:"Upoznajte usluge i njihove kategorije."},{title:"Odaberite svoj put",description:"Za naručitelje, majstore i osobe koje traže posao."},{title:"Budite spremni",description:"Javne funkcije otvorit će se uz lokalno pokretanje."}],
    jobsTitle:"Prilike za posao",jobsDescription:"Pregled lokalne burze rada.",jobsEmpty:"Trenutačno nema javno objavljenih oglasa za posao. Predaja novih sadržaja privremeno je pauzirana.",
    newsTitle:"Vijesti i ponude",newsEmpty:"Trenutačno nema objavljenih lokalnih vijesti ni ponuda.",audienceTitle:"Kome je namijenjen MojMajstor?",profilesTitle:"Istaknuti majstori",profilesEmpty:"U ovom pregledu još nema objavljenih javnih profila. Slike su ilustrativne i ne prikazuju registrirane profile.",categoriesTitle:"Usluge po kategorijama",categoriesDescription:"Pregledajte dostupne kategorije usluga.",infoTitle:"Više o platformi",
  },
  ba: {
    eyebrow:"MojMajstor · Bosna i Hercegovina", heading:"Kome povjeriti sljedeći posao?", pauseTitle:"Slanje novih sadržaja i registracije privremeno su pauzirani.", pauseDescription:"Odobrene objave iz lokalnog izvora prikazuju se kada su dostupne; kategorije i informativne stranice ostaju dostupne.", infoMessages:["Kategorije usluga i karta Bosne i Hercegovine na jednom mjestu.","Savjeti za dom i renoviranje — pročitajte naše članke.","Javne objave i registracije privremeno su pauzirani."], searchHeading:"Istražite usluge",
    introEyebrow:"Iza svakog dobrog posla stoji čovjek", introTitle:"Dobar posao počinje razumijevanjem.", introDescription:"Upoznajte zanate, načine saradnje i informacije o platformi. Slanje novih sadržaja i registracije privremeno su pauzirani; odobrene lokalne objave prikazuju se kada su dostupne. Slike su ilustrativne.",
    workflowTitle:"Kako platforma povezuje ljude", workflowSteps:[{title:"Istražite oblasti",description:"Upoznajte usluge i njihove kategorije."},{title:"Odaberite svoj put",description:"Za naručioce, majstore i osobe koje traže posao."},{title:"Budite spremni",description:"Javne funkcije otvoriće se uz lokalno pokretanje."}],
    jobsTitle:"Prilike za posao",jobsDescription:"Pregled lokalne burze rada.",jobsEmpty:"Trenutno nema javno objavljenih oglasa za posao. Predaja novih sadržaja privremeno je pauzirana.",
    newsTitle:"Vijesti i ponude",newsEmpty:"Trenutno nema objavljenih lokalnih vijesti ni ponuda.",audienceTitle:"Kome je namijenjen MojMajstor?",profilesTitle:"Istaknuti majstori",profilesEmpty:"U ovom pregledu još nema objavljenih javnih profila. Slike su ilustrativne i ne prikazuju registrovane profile.",categoriesTitle:"Usluge po kategorijama",categoriesDescription:"Pregledajte dostupne kategorije usluga.",infoTitle:"Više o platformi",
  },
  me: {
    eyebrow:"MojMajstor · Crna Gora", heading:"Kome povjeriti sljedeći posao?", pauseTitle:"Slanje novih sadržaja i registracije privremeno su pauzirani.", pauseDescription:"Odobrene objave iz lokalnog izvora prikazuju se kada su dostupne; kategorije i informativne stranice ostaju dostupne.", infoMessages:["Kategorije usluga i karta Crne Gore na jednom mjestu.","Savjeti za dom i renoviranje — pročitajte naše članke.","Javne objave i registracije privremeno su pauzirani."], searchHeading:"Istražite usluge",
    introEyebrow:"Iza svakog dobrog posla stoji čovjek", introTitle:"Dobar posao počinje razumijevanjem.", introDescription:"Upoznajte zanate, načine saradnje i informacije o platformi. Slanje novih sadržaja i registracije privremeno su pauzirani; odobrene lokalne objave prikazuju se kada su dostupne. Slike su ilustrativne.",
    workflowTitle:"Kako platforma povezuje ljude", workflowSteps:[{title:"Istražite oblasti",description:"Upoznajte usluge i njihove kategorije."},{title:"Odaberite svoj put",description:"Za naručioce, majstore i osobe koje traže posao."},{title:"Budite spremni",description:"Javne funkcije otvoriće se uz lokalno pokretanje."}],
    jobsTitle:"Prilike za posao",jobsDescription:"Pregled lokalne burze rada.",jobsEmpty:"Trenutno nema javno objavljenih oglasa za posao. Predaja novih sadržaja privremeno je pauzirana.",
    newsTitle:"Vijesti i ponude",newsEmpty:"Trenutno nema objavljenih lokalnih vijesti ni ponuda.",audienceTitle:"Kome je namijenjen MojMajstor?",profilesTitle:"Istaknuti majstori",profilesEmpty:"U ovom pregledu još nema objavljenih javnih profila. Slike su ilustrativne i ne prikazuju registrovane profile.",categoriesTitle:"Usluge po kategorijama",categoriesDescription:"Pregledajte dostupne kategorije usluga.",infoTitle:"Više o platformi",
  },
  mk: {
    eyebrow:"MojMajstor · Македонија", heading:"На кого да му ја доверите следната работа?", pauseTitle:"Испраќањето нови содржини и регистрациите се привремено паузирани.", pauseDescription:"Одобрените објави од локалниот извор се прикажуваат кога се достапни; категориите и информативните страници остануваат достапни.", infoMessages:["Категориите на услуги и картата на Македонија на едно место.","Совети за домот и реновирање — прочитајте ги нашите статии.","Јавните објави и регистрациите се привремено паузирани."], searchHeading:"Истражете ги услугите",
    introEyebrow:"Зад секоја добра работа стои човек", introTitle:"Добрата работа започнува со разбирање.", introDescription:"Запознајте ги занаетите, начините на соработка и информациите за платформата. Испраќањето нови содржини и регистрациите се привремено паузирани; одобрените локални објави се прикажуваат кога се достапни. Сликите се илустративни.",
    workflowTitle:"Како платформата ги поврзува луѓето", workflowSteps:[{title:"Истражете ги областите",description:"Запознајте ги услугите и нивните категории."},{title:"Изберете ја вашата патека",description:"За нарачатели, мајстори и лица што бараат работа."},{title:"Бидете подготвени",description:"Јавните функции ќе се отворат со локалното пуштање."}],
    jobsTitle:"Можности за работа",jobsDescription:"Преглед на локалната берза на труд.",jobsEmpty:"Во моментов нема јавно објавени огласи за работа. Објавувањето нови содржини е привремено паузирано.",
    newsTitle:"Новости и понуди",newsEmpty:"Во моментов нема објавени локални новости или понуди.",audienceTitle:"За кого е MojMajstor?",profilesTitle:"Издвоени мајстори",profilesEmpty:"Во овој преглед сè уште нема објавени јавни профили. Сликите се илустративни и не прикажуваат регистрирани профили.",categoriesTitle:"Услуги по категории",categoriesDescription:"Разгледајте ги достапните категории на услуги.",infoTitle:"Повеќе за платформата",
  },
  "rs-lat": {
    eyebrow:"MojMajstor · Srbija", heading:"Kome poveriti sledeći posao?", pauseTitle:"Objavljivanje novih sadržaja i registracije su privremeno pauzirani.", pauseDescription:"Odobrene objave iz lokalnog izvora prikazuju se kada su dostupne; kategorije i informativne stranice ostaju dostupne.", infoMessages:["Kategorije usluga i mapa Srbije na jednom mestu.","Saveti za dom i renoviranje — pročitajte naše članke.","Javne objave i registracije su privremeno pauzirani."], searchHeading:"Istražite usluge",
    introEyebrow:"Iza svakog dobrog posla stoji čovek", introTitle:"Dobar posao počinje razumevanjem.", introDescription:"Upoznajte zanate, načine saradnje i informacije o platformi. Objavljivanje novih sadržaja i registracije su privremeno pauzirani; odobrene lokalne objave prikazuju se kada su dostupne. Slike su ilustrativne.",
    workflowTitle:"Kako platforma povezuje ljude", workflowSteps:[{title:"Istražite oblasti",description:"Upoznajte usluge i njihove kategorije."},{title:"Izaberite svoj put",description:"Za naručioce, majstore i osobe koje traže posao."},{title:"Budite spremni",description:"Javne funkcije otvoriće se uz lokalno pokretanje."}],
    jobsTitle:"Prilike za posao",jobsDescription:"Pregled lokalne berze rada.",jobsEmpty:"Trenutno nema javno objavljenih oglasa za posao. Predaja novih sadržaja je privremeno pauzirana.",
    newsTitle:"Vesti i ponude",newsEmpty:"Trenutno nema objavljenih lokalnih vesti ni ponuda.",audienceTitle:"Kome je namenjen MojMajstor?",profilesTitle:"Istaknuti majstori",profilesEmpty:"U ovom pregledu još nema objavljenih javnih profila. Slike su ilustrativne i ne prikazuju registrovane profile.",categoriesTitle:"Usluge po kategorijama",categoriesDescription:"Pregledajte dostupne kategorije usluga.",infoTitle:"Više o platformi",
  },
  "rs-cyr": {
    eyebrow:"MojMajstor · Србија", heading:"Коме поверити следећи посао?", pauseTitle:"Објављивање нових садржаја и регистрације су привремено паузирани.", pauseDescription:"Одобрене објаве из локалног извора приказују се када су доступне; категорије и информативне странице остају доступне.", infoMessages:["Категорије услуга и мапа Србије на једном месту.","Савети за дом и реновирање — прочитајте наше чланке.","Јавне објаве и регистрације су привремено паузирани."], searchHeading:"Истражите услуге",
    introEyebrow:"Иза сваког доброг посла стоји човек", introTitle:"Добар посао почиње разумевањем.", introDescription:"Упознајте занате, начине сарадње и информације о платформи. Објављивање нових садржаја и регистрације су привремено паузирани; одобрене локалне објаве приказују се када су доступне. Слике су илустративне.",
    workflowTitle:"Како платформа повезује људе", workflowSteps:[{title:"Истражите области",description:"Упознајте услуге и њихове категорије."},{title:"Изаберите свој пут",description:"За наручиоце, мајсторе и особе које траже посао."},{title:"Будите спремни",description:"Јавне функције отвориће се уз локално покретање."}],
    jobsTitle:"Прилике за посао",jobsDescription:"Преглед локалне берзе рада.",jobsEmpty:"Тренутно нема јавно објављених огласа за посао. Предаја нових садржаја је привремено паузирана.",
    newsTitle:"Вести и понуде",newsEmpty:"Тренутно нема објављених локалних вести ни понуда.",audienceTitle:"Коме је намењен MojMajstor?",profilesTitle:"Истакнути мајстори",profilesEmpty:"У овом прегледу још нема објављених јавних профила. Слике су илустративне и не приказују регистроване профиле.",categoriesTitle:"Услуге по категоријама",categoriesDescription:"Прегледајте доступне категорије услуга.",infoTitle:"Више о платформи",
  },
};

export const homeFeedCopy: Record<CountryHomeLocale, CountryHomeFeedCopy> = {
  si:{loading:"Nalaganje lokalnih javnih podatkov.",unavailable:"Lokalni javni podatki trenutno niso dosegljivi.",retry:"Poskusite znova",profilesCount:"javno objavljenih profilov mojstrov",jobsCount:"javno objavljenih oglasov za delo"},
  hr:{loading:"Učitavanje lokalnih javnih podataka.",unavailable:"Lokalni javni podaci trenutačno nisu dostupni.",retry:"Pokušajte ponovno",profilesCount:"javno objavljenih profila majstora",jobsCount:"javno objavljenih oglasa za posao"},
  ba:{loading:"Učitavanje lokalnih javnih podataka.",unavailable:"Lokalni javni podaci trenutno nisu dostupni.",retry:"Pokušajte ponovo",profilesCount:"javno objavljenih profila majstora",jobsCount:"javno objavljenih oglasa za posao"},
  me:{loading:"Učitavanje lokalnih javnih podataka.",unavailable:"Lokalni javni podaci trenutno nijesu dostupni.",retry:"Pokušajte ponovo",profilesCount:"javno objavljenih profila majstora",jobsCount:"javno objavljenih oglasa za posao"},
  mk:{loading:"Се вчитуваат локалните јавни податоци.",unavailable:"Локалните јавни податоци моментално не се достапни.",retry:"Обидете се повторно",profilesCount:"јавно објавени профили на мајстори",jobsCount:"јавно објавени огласи за работа"},
  "rs-lat":{loading:"Učitavanje lokalnih javnih podataka.",unavailable:"Lokalni javni podaci trenutno nisu dostupni.",retry:"Pokušajte ponovo",profilesCount:"javno objavljenih profila majstora",jobsCount:"javno objavljenih oglasa za posao"},
  "rs-cyr":{loading:"Учитавање локалних јавних података.",unavailable:"Локални јавни подаци тренутно нису доступни.",retry:"Покушајте поново",profilesCount:"јавно објављених профила мајстора",jobsCount:"јавно објављених огласа за посао"},
};

const homeContentCopy: Record<CountryHomeLocale, {
  roles: [string,string,string];
  jobsTitle: string; jobsEyebrow: string; jobsDescription: string; jobsAction: string;
  mastersDescription: string; mastersAction: string; seekerDescription: string;
  masterAdsTitle: string; masterAdsDescription: string; masterAdsAction: string;
  shopTitle: string; shopDescription: string; shopAction: string;
  audienceDescriptions: [string,string,string]; audienceActions: [string,string,string];
  categoryDescription: string; categoryAction: string;
  aboutTitle: string; aboutDescription: string; aboutAction: string;
  contactTitle: string; contactDescription: string; contactAction: string;
  pricingTitle: string; pricingDescription: string; pricingAction: string;
}> = {
  si: {
    roles:["Mojstri","Iščem delo","Naročnik"],
    jobsTitle:"Oglasi za delo",jobsEyebrow:"Delo in naročila",jobsDescription:"Informacije o lokalni delovni borzi.",jobsAction:"Oglejte si oglase",
    mastersDescription:"Oglejte si področja storitev in njihove kategorije.",mastersAction:"Raziščite storitve",seekerDescription:"Informacije za osebe, ki iščejo delo.",
    masterAdsTitle:"Oglasi za mojstre",masterAdsDescription:"Informacije o prostoru za predstavitev storitev mojstrov.",masterAdsAction:"Informacije za mojstre",
    shopTitle:"Spletna trgovina",shopDescription:"Informacije o načrtovani ponudbi orodja.",shopAction:"Več informacij",
    audienceDescriptions:["Informacije za mojstre in predstavitev njihovih storitev.","Informacije o možnostih za iskanje dela.","Raziščite storitve za prihodnje projekte."],
    audienceActions:["Za mojstre","Za iskalce dela","Za naročnike"],categoryDescription:"Oglejte si storitve in kategorije na teh področjih.",categoryAction:"Raziščite",
    aboutTitle:"O platformi",aboutDescription:"Spoznajte namen in delovanje platforme.",aboutAction:"Več informacij",
    contactTitle:"Kontakt",contactDescription:"Informacije o tem, kako stopiti v stik s platformo.",contactAction:"Podrobnosti",
    pricingTitle:"Cenik",pricingDescription:"Informativni pregled cenovnih informacij.",pricingAction:"Pregled",
  },
  hr: {
    roles:["Majstori","Tražim posao","Naručitelj"],
    jobsTitle:"Burza rada",jobsEyebrow:"Poslovi i angažmani",jobsDescription:"Informacije o lokalnoj burzi rada.",jobsAction:"Pogledajte oglase",
    mastersDescription:"Pregledajte područja usluga i njihove kategorije.",mastersAction:"Istražite usluge",seekerDescription:"Informacije za osobe koje traže posao.",
    masterAdsTitle:"Oglasi za majstore",masterAdsDescription:"Informacije o prostoru za predstavljanje usluga majstora.",masterAdsAction:"Informacije za majstore",
    shopTitle:"Online tržište i najam",shopDescription:"Informacije o planiranoj ponudi alata.",shopAction:"Više informacija",
    audienceDescriptions:["Informacije za majstore i predstavljanje njihovih usluga.","Informacije o mogućnostima traženja posla.","Istražite usluge za buduće projekte."],
    audienceActions:["Za majstore","Za osobe koje traže posao","Za naručitelje"],categoryDescription:"Pregledajte usluge i kategorije u ovim područjima.",categoryAction:"Istražite",
    aboutTitle:"O nama",aboutDescription:"Upoznajte svrhu i način rada platforme.",aboutAction:"Više informacija",
    contactTitle:"Kontakt",contactDescription:"Informacije o kontaktiranju platforme.",contactAction:"Pojedinosti",
    pricingTitle:"Cjenik",pricingDescription:"Informativni pregled informacija o cijenama.",pricingAction:"Pregled",
  },
  ba: {
    roles:["Majstori","Tražim posao","Naručilac"],
    jobsTitle:"Oglasi za posao",jobsEyebrow:"Poslovi i angažmani",jobsDescription:"Informacije o lokalnoj burzi rada.",jobsAction:"Pogledajte oglase",
    mastersDescription:"Pregledajte područja usluga i njihove kategorije.",mastersAction:"Istražite usluge",seekerDescription:"Informacije za osobe koje traže posao.",
    masterAdsTitle:"Oglasi za majstore",masterAdsDescription:"Informacije o prostoru za predstavljanje usluga majstora.",masterAdsAction:"Informacije za majstore",
    shopTitle:"Internet trgovina",shopDescription:"Informacije o planiranoj ponudi alata.",shopAction:"Više informacija",
    audienceDescriptions:["Informacije za majstore i predstavljanje njihovih usluga.","Informacije o mogućnostima traženja posla.","Istražite usluge za buduće projekte."],
    audienceActions:["Za majstore","Za osobe koje traže posao","Za naručioce"],categoryDescription:"Pregledajte usluge i kategorije u ovim oblastima.",categoryAction:"Istražite",
    aboutTitle:"O nama",aboutDescription:"Upoznajte svrhu i način rada platforme.",aboutAction:"Više informacija",
    contactTitle:"Kontakt",contactDescription:"Informacije o kontaktiranju platforme.",contactAction:"Pojedinosti",
    pricingTitle:"Cjenovnik",pricingDescription:"Informativni pregled informacija o cijenama.",pricingAction:"Pregled",
  },
  me: {
    roles:["Majstori","Tražim posao","Naručilac"],
    jobsTitle:"Oglasi za posao",jobsEyebrow:"Poslovi i angažmani",jobsDescription:"Informacije o lokalnom tržištu rada.",jobsAction:"Pogledajte oglase",
    mastersDescription:"Pregledajte područja usluga i njihove kategorije.",mastersAction:"Istražite usluge",seekerDescription:"Informacije za osobe koje traže posao.",
    masterAdsTitle:"Oglasi za majstore",masterAdsDescription:"Informacije o prostoru za predstavljanje usluga majstora.",masterAdsAction:"Informacije za majstore",
    shopTitle:"Internet prodavnica",shopDescription:"Informacije o planiranoj ponudi alata.",shopAction:"Više informacija",
    audienceDescriptions:["Informacije za majstore i predstavljanje njihovih usluga.","Informacije o mogućnostima traženja posla.","Istražite usluge za buduće projekte."],
    audienceActions:["Za majstore","Za osobe koje traže posao","Za naručioce"],categoryDescription:"Pregledajte usluge i kategorije u ovim oblastima.",categoryAction:"Istražite",
    aboutTitle:"O nama",aboutDescription:"Upoznajte svrhu i način rada platforme.",aboutAction:"Više informacija",
    contactTitle:"Kontakt",contactDescription:"Informacije o kontaktiranju platforme.",contactAction:"Pojedinosti",
    pricingTitle:"Cjenovnik",pricingDescription:"Informativni pregled informacija o cijenama.",pricingAction:"Pregled",
  },
  mk: {
    roles:["Мајстори","Барам работа","Нарачател"],
    jobsTitle:"Огласи за работа",jobsEyebrow:"Работа и ангажмани",jobsDescription:"Информации за локалната берза на труд.",jobsAction:"Погледнете ги огласите",
    mastersDescription:"Разгледајте ги услугите и нивните категории.",mastersAction:"Истражете ги услугите",seekerDescription:"Информации за лицата што бараат работа.",
    masterAdsTitle:"Огласи за мајстори",masterAdsDescription:"Информации за просторот за претставување на услугите на мајсторите.",masterAdsAction:"Информации за мајстори",
    shopTitle:"Веб-продавница",shopDescription:"Информации за планираната понуда на алати.",shopAction:"Повеќе информации",
    audienceDescriptions:["Информации за мајсторите и претставување на нивните услуги.","Информации за можностите за барање работа.","Разгледајте услуги за идни проекти."],
    audienceActions:["За мајстори","За лицата што бараат работа","За нарачатели"],categoryDescription:"Разгледајте ги услугите и категориите во овие области.",categoryAction:"Истражете",
    aboutTitle:"За нас",aboutDescription:"Запознајте ги целта и начинот на работа на платформата.",aboutAction:"Повеќе информации",
    contactTitle:"Контакт",contactDescription:"Информации за контакт со платформата.",contactAction:"Детали",
    pricingTitle:"Ценовник",pricingDescription:"Информативен преглед на информациите за цени.",pricingAction:"Преглед",
  },
  "rs-lat": {
    roles:["Majstori","Tražim posao","Naručilac"],
    jobsTitle:"Oglasi za posao",jobsEyebrow:"Poslovi i angažmani",jobsDescription:"Informacije o lokalnoj berzi rada.",jobsAction:"Pogledajte oglase",
    mastersDescription:"Pregledajte oblasti usluga i njihove kategorije.",mastersAction:"Istražite usluge",seekerDescription:"Informacije za osobe koje traže posao.",
    masterAdsTitle:"Oglasi za majstore",masterAdsDescription:"Informacije o prostoru za predstavljanje usluga majstora.",masterAdsAction:"Informacije za majstore",
    shopTitle:"Online pijaca i iznajmljivanje",shopDescription:"Informacije o planiranoj ponudi alata.",shopAction:"Više informacija",
    audienceDescriptions:["Informacije za majstore i predstavljanje njihovih usluga.","Informacije o mogućnostima traženja posla.","Istražite usluge za buduće projekte."],
    audienceActions:["Za majstore","Za osobe koje traže posao","Za naručioce"],categoryDescription:"Pregledajte usluge i kategorije u ovim oblastima.",categoryAction:"Istražite",
    aboutTitle:"O nama",aboutDescription:"Upoznajte svrhu i način rada platforme.",aboutAction:"Više informacija",
    contactTitle:"Kontakt",contactDescription:"Informacije o kontaktiranju platforme.",contactAction:"Pojedinosti",
    pricingTitle:"Cenovnik",pricingDescription:"Informativni pregled informacija o cenama.",pricingAction:"Pregled",
  },
  "rs-cyr": {
    roles:["Мајстори","Тражим посао","Наручилац"],
    jobsTitle:"Огласи за посао",jobsEyebrow:"Послови и ангажмани",jobsDescription:"Информације о локалној берзи рада.",jobsAction:"Погледајте огласе",
    mastersDescription:"Прегледајте области услуга и њихове категорије.",mastersAction:"Истражите услуге",seekerDescription:"Информације за особе које траже посао.",
    masterAdsTitle:"Огласи за мајсторе",masterAdsDescription:"Информације о простору за представљање услуга мајстора.",masterAdsAction:"Информације за мајсторе",
    shopTitle:"Онлајн пијаца и изнајмљивање",shopDescription:"Информације о планираној понуди алата.",shopAction:"Више информација",
    audienceDescriptions:["Информације за мајсторе и представљање њихових услуга.","Информације о могућностима тражења посла.","Истражите услуге за будуће пројекте."],
    audienceActions:["За мајсторе","За особе које траже посао","За наручиоце"],categoryDescription:"Прегледајте услуге и категорије у овим областима.",categoryAction:"Истражите",
    aboutTitle:"О нама",aboutDescription:"Упознајте сврху и начин рада платформе.",aboutAction:"Више информација",
    contactTitle:"Контакт",contactDescription:"Информације о контактирању платформе.",contactAction:"Појединости",
    pricingTitle:"Ценовник",pricingDescription:"Информативни преглед информација о ценама.",pricingAction:"Преглед",
  },
};

export function makeCountryHomeContent(locale: CountryHomeLocale, paths: Record<string,string>, groupLabels: string[]) {
  const text = homeContentCopy[locale];
  const [masters, seekers, clients] = text.roles;
  const directions: CountryDirection[] = [
    {title:masters,eyebrow:`01 / ${masters}`,description:text.mastersDescription,action:text.mastersAction,href:paths.categories,image:"country-hero-carpenter.jpg"},
    {title:text.jobsTitle,eyebrow:`02 / ${text.jobsEyebrow}`,description:text.jobsDescription,action:text.jobsAction,href:paths.jobs,image:"country-hero-garden.jpg"},
    {title:seekers,eyebrow:`03 / ${seekers}`,description:text.seekerDescription,action:seekers,href:paths.seeking,image:"country-hero-jobseeker.jpg"},
    {title:text.masterAdsTitle,eyebrow:`04 / ${masters}`,description:text.masterAdsDescription,action:text.masterAdsAction,href:paths.masterAds,image:"country-hero-masters.jpg"},
    {title:text.shopTitle,eyebrow:`05 / ${text.shopTitle}`,description:text.shopDescription,action:text.shopAction,href:paths.shop,image:"country-hero-shop.jpg"},
  ];
  const audiences: CountryContentCard[] = [
    {title:masters,description:text.audienceDescriptions[0],href:paths.masters,image:"country-hero-carpenter.jpg",action:text.audienceActions[0]},
    {title:seekers,description:text.audienceDescriptions[1],href:paths.seeking,image:"country-hero-jobseeker.jpg",action:text.audienceActions[1]},
    {title:clients,description:text.audienceDescriptions[2],href:paths.categories,image:"country-hero-garden.jpg",action:text.audienceActions[2]},
  ];
  const categories: CountryContentCard[] = groupLabels.map((title,index)=>({
    title,description:text.categoryDescription,href:paths.categories,action:text.categoryAction,
    image:`country-hero-${["carpenter","garden","shop"][index]}.jpg`,
  }));
  const info: CountryContentCard[] = [
    {title:text.aboutTitle,description:text.aboutDescription,href:paths.about,action:text.aboutAction},
    {title:text.contactTitle,description:text.contactDescription,href:paths.contact,action:text.contactAction},
    {title:text.pricingTitle,description:text.pricingDescription,href:paths.pricing,action:text.pricingAction},
  ];
  return {directions,audiences,categories,info};
}