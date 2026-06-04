export interface Recipe {
  id: number;
  title: string;
  slug: string;
  description: string;
  metaDescription: string;
  category: string;
  difficulty: string;
  time: string;
  servings: number;
  image: string;
  hasVideo: boolean;
  keywords: string[];
  ingredients?: string[];
  steps?: string[];
}

export const recipeCategories = [
  'Összes',
  'Klasszikus Fagylalt',
  'Gelato',
  'Sorbet',
  'Parfé',
  'Granita',
  'Gyümölcs',
  'Vegán',
  'Cukormentes',
  'Diétás',
  'Keto',
  'Cukorbeteg',
  'Protein',
  'Gyerekeknek',
  'Tölcséres',
  'Sundae',
  'Prémium',
  'Alkoholos',
  'Különleges',
];

export const recipes: Recipe[] = [
  // 1-12: Klasszikus Fagylalt
  {
    id: 1, title: 'Klasszikus Vaníliás Fagylalt', slug: 'klasszikus-vanilias-fagylalt',
    description: 'Az igazi házi vaníliás fagylalt titka a friss bourbon vanília és a tojássárgája alapú crème anglaise. Krémes, gazdag és tökéletes minden alkalomra.',
    metaDescription: 'Házi vaníliás fagylalt recept lépésről-lépésre. Krémes, gazdag vanília fagyi bourbon vaníliával és friss tojással — az otthoni fagylaltok királya.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['vaníliás fagylalt recept', 'házi fagylalt', 'fagylalt recept otthon', 'vanília fagyi', 'házi fagyi recept'],
    ingredients: ['500 ml tejszín (30%)', '250 ml teljes tej', '6 tojássárgája', '150 g cukor', '2 rúd bourbon vanília', 'csipet só'],
    steps: ['Vágd fel a vaníliarudakat, kaparj ki a magokat.', 'Melegítsd fel a tejet és a tejszínt a vaníliarúddal 80°C-ra.', 'Keverd össze a tojássárgákat a cukorral fehéredésig.', 'Lassan öntsd a meleg tejszínt a tojáshoz, folyamatosan keverve.', 'Főzd 82°C-ra sűrűsödésig, majd szűrd le.', 'Hűtsd le teljesen, majd fagylaltozd le a gépben 25-30 percig.', 'Tedd mélyhűtőbe 2-4 órára szilárdulni.']
  },
  {
    id: 2, title: 'Frissítő Epres Sorbet', slug: 'frissito-epres-sorbet',
    description: 'Friss, érett eprekből készült tojásmentes sorbet — könnyű, frissítő és tele van természetes ízzel. Vegán és gluténmentes is egyben.',
    metaDescription: 'Epres sorbet recept friss eperből, tojás nélkül. Könnyű, vegán és gyönyörű mályvaszínű fagylalt recept nyárra.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: true,
    keywords: ['epres sorbet recept', 'eper fagylalt recept', 'vegán fagylalt', 'tojás nélküli fagylalt', 'könnyű fagylalt recept'],
    ingredients: ['600 g friss eper', '150 g cukor', '2 ek citromlé', '100 ml víz', 'friss bazsalikom (opcionális)'],
    steps: ['Mosd meg és tisztítsd meg az epret.', 'Főzz cukorszirupot a vízből és cukorból, hűtsd le.', 'Turmixold össze az epret a citromlével és a sziruppal.', 'Szűrd át egy szitán a magok eltávolításához.', 'Fagylaltozd le a gépben 20-25 percig, vagy fagyaszd meg és 2 óránként keverd fel.']
  },
  {
    id: 3, title: 'Sűrű Csokis Parfé', slug: 'suru-csokis-parfe',
    description: 'Gazdag belga csokoládéval készült parfé — gép nélkül is elkészíthető! Mély, intenzív csokoládéíz minden kanálban.',
    metaDescription: 'Csokis parfé recept fagylaltgép nélkül. Gazdag belga csokoládéval készült házi parfé — egyszerű és ellenállhatatlan.',
    category: 'Parfé', difficulty: 'Haladó', time: '45 perc', servings: 8,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['csokis parfé', 'csokoládé fagylalt recept', 'fagylalt gép nélkül', 'házi parfé', 'csokoládé fagyi'],
    ingredients: ['200 g étcsokoládé (70%)', '4 tojás', '80 g cukor', '300 ml tejszín', '2 ek kávé (opcionális)', 'csipet só'],
    steps: ['Olvasd fel a csokoládét gőz felett, hűtsd 40°C-ra.', 'Verd fel a tojássárgákat a cukor felével.', 'Verd habbá a tojásfehérjéket a maradék cukorral.', 'Verd kemény habbá a tejszínt.', 'Forgasd össze a csokoládét a tojássárgájával, majd adjuk hozzá a többi összetevőt.', 'Töltsd formába és fagyaszd 6+ óráig.']
  },
  {
    id: 4, title: 'Mandulatejszínes Gelato', slug: 'mandulatejszines-gelato',
    description: 'Olasz stílusú mandulás gelato, amely kevesebb tejszínt és több tejet tartalmaz — ezért sűrűbb és intenzívebb ízű mint a fagylalt.',
    metaDescription: 'Mandulás gelato recept olasz módra. Kevés tejszín, sok íz — ez az igazi olasz fagylalt titka.',
    category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: true,
    keywords: ['gelato recept', 'mandulás gelato', 'olasz fagylalt recept', 'házi gelato', 'olasz fagyi'],
    ingredients: ['500 ml teljes tej', '100 ml tejszín', '150 g darált mandula', '4 tojássárgája', '130 g cukor', '1 tk mandulaaroma'],
    steps: ['Pirítsd meg a darált mandulát szárazon.', 'Forrósítsd fel a tejet és a tejszínt, add hozzá a mandulát.', 'Főzd 10 percig, majd szűrd le.', 'Keverd össze a tojássárgákat a cukorral, majd főzd crème anglaise-t.', 'Hűtsd le és fagylaltozd le a gépben.']
  },
  {
    id: 5, title: 'Hűsítő Citromos Granita', slug: 'husito-citromos-granita',
    description: 'Szicíliai stílusú citrom granita — a legegyszerűbb nyári hűsítő, amelyhez nincs szükség fagylaltgépre. Friss, sav és édes egyszerre.',
    metaDescription: 'Citromos granita recept szicíliai módra, gép nélkül. Friss citromból készül, 3 hozzávalóból — tökéletes nyári hűsítő.',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['granita recept', 'citromos granita', 'szicíliai granita', 'gép nélküli fagylalt', 'fagyi recept könnyű'],
    ingredients: ['300 ml friss citromlé (kb. 6 citrom)', '200 ml víz', '150 g cukor', 'citromhéj', 'friss menta'],
    steps: ['Főzz cukorszirupot a vízből és cukorból.', 'Facsard ki a citromokat, keverd össze a sziruppal.', 'Add hozzá a lereszelt citromhéjat.', 'Öntsd sekély tepsibe, tedd a mélyhűtőbe.', 'Minden 30 percben kaparj fel villával 3-4 órán át.', 'Tálald friss mentával díszítve.']
  },
  {
    id: 6, title: 'Málnás Joghurtfagyi', slug: 'malnas-joghurtfagyi',
    description: 'Görög joghurtból és friss málnából készült könnyű, savas fagyi. Kevesebb zsír, több fehérje, ugyanolyan isteni íz.',
    metaDescription: 'Málnás joghurtfagyi recept görög joghurttal. Könnyű, fehérjedús és frissítő fagylalt recept diétázóknak és egészségtudatosoknak.',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '25 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['joghurtfagyi', 'málnás fagylalt', 'görög joghurt fagylalt', 'könnyű fagyi', 'diétás fagylalt recept'],
    ingredients: ['400 g görög joghurt', '250 g friss málna', '100 g méz', '2 ek citromlé', '1 tk vaníliaesszencia'],
    steps: ['Turmixold össze a málnát a mézzel és citromlével.', 'Szűrd le a magokat.', 'Keverd össze a joghurttal és a vaníliával.', 'Fagylaltozd le a gépben vagy fagyaszd meg és 2 óránként kavard fel.']
  },
  {
    id: 7, title: 'Sós Karamell Extázis', slug: 'sos-karamell-extazis',
    description: 'A sós-édes kontraszt csodája — házi karamell szósszal és fleur de sel-lel. Ez a recept a leggyakrabban kért fagylalt a hazai cukrászdákban.',
    metaDescription: 'Sós karamell fagylalt recept házi karamell szósszal. Az édes-sós kombináció titka — prémium fagyi otthon.',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '50 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: true,
    keywords: ['sós karamell fagylalt', 'karamell fagyi recept', 'házi karamell szósz', 'prémium fagylalt', 'sós édes fagyi'],
    ingredients: ['200 g cukor (karamellhez)', '100 ml tejszín (karamellhez)', '50 g vaj', '1 tk fleur de sel', '500 ml tejszín (fagylalthoz)', '4 tojássárgája', '80 g cukor (fagylalthoz)'],
    steps: ['Készíts száraz karamellt a cukorból.', 'Lassan öntsd hozzá a meleg tejszínt és a vajat, keverd sima masszává.', 'Add hozzá a sót.', 'Készíts crème anglaise-t a tojássárgájákból és tejszínből.', 'Keverd össze a lehűtött karamellt a tejszínes alappal.', 'Fagylaltozd le a gépben, tálaláskor locsold meg karamell szósszal.']
  },
  {
    id: 8, title: 'Kókuszos Trópusi Álom', slug: 'kokuszos-tropusi-alom',
    description: 'Kókusztej alapú vegán fagylalt, amely teljesen tojás- és tejtermékmentes. Gazdag, krémes és intenzíven kókuszos — még a nem vegánok is imádják.',
    metaDescription: 'Kókuszos vegán fagylalt recept kókusztejből. Tojásmentes, tejmentes — tökéletes vegán fagyi recept otthon.',
    category: 'Vegán', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['vegán fagylalt recept', 'kókuszos fagyi', 'tejmentes fagylalt', 'vegán fagyi recept', 'kókusztej fagylalt'],
    ingredients: ['2 doboz kókusztej (full fat)', '80 g kókuszcukor', '2 ek kókuszolaj', '1 tk vanília', '50 g pirított kókuszreszelék'],
    steps: ['Hűtsd le a kókusztejet egy éjszakán át.', 'Vedd ki a szilárd részt, ferd fel krémmé.', 'Keverd össze a kókuszcukorral és a vaníliával.', 'Fagylaltozd le a gépben.', 'Tálaláskor szórd meg pirított kókuszreszelékkel.']
  },
  {
    id: 9, title: 'Erdei Gyümölcs Varázs', slug: 'erdei-gyumolcs-varazs',
    description: 'Vegyes erdei gyümölcsből — áfonya, fekete ribizli, szeder — készült intenzív sorbet. Tele van antioxidánsokkal és frissítő savas ízzel.',
    metaDescription: 'Erdei gyümölcssörbet recept áfonyával, szederrel és fekete ribizlivel. Frissítő, vitaminban gazdag nyári fagylalt.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '25 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['erdei gyümölcs fagylalt', 'sorbet recept', 'áfonya fagyi', 'szeder fagylalt recept', 'gyümölcsfagyi'],
    ingredients: ['300 g vegyes erdei gyümölcs (fagyasztott vagy friss)', '150 g cukor', '100 ml víz', '2 ek citromlé'],
    steps: ['Készíts cukorszirupot.', 'Turmixold össze a gyümölcsöt a sziruppal és citromlével.', 'Szűrd le egy szitán.', 'Fagylaltozd le a gépben vagy fagyaszd meg és kavarj fel 2 óránként.']
  },
  {
    id: 10, title: 'Bourbon Vaníliás Gelato', slug: 'bourbon-vanilias-gelato',
    description: 'Olasz technikával készített vaníliás gelato, amely sűrűbb és krémesebb mint a hagyományos fagylalt. A bourbon vanília intenzív aromája minden kanalban érződik.',
    metaDescription: 'Bourbon vaníliás gelato recept olasz technikával. Sűrűbb és intenzívebb mint a fagylalt — az igazi olasz élmény.',
    category: 'Gelato', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['vaníliás gelato', 'olasz gelato recept', 'bourbon vanília', 'gelato otthon', 'fagylalt recept'],
    ingredients: ['700 ml teljes tej', '150 ml tejszín', '5 tojássárgája', '150 g cukor', '2 bourbon vaníliarúd', '20 g kukoricakeményítő'],
    steps: ['Nyisd fel a vaníliarudakat, kapard ki a magokat.', 'Melegítsd fel a tejet a vaníliarúddal.', 'Keverd össze a tojássárgákat, cukrot és keményítőt.', 'Lassan öntsd a meleg tejet a tojáshoz, főzd sűrűre.', 'Hűtsd le teljesen, fagylaltozd le a gépben.']
  },
  {
    id: 11, title: 'Tejcsokoládés Gianduja', slug: 'tejcsokolades-gianduja',
    description: 'Piemonte-i stílusú mogyorós-csokoládé gelato — a Nutella ihletésére. Pirított mogyoró és tejcsokoládé tökéletes harmóniája.',
    metaDescription: 'Gianduja mogyorós-csokoládé gelato recept. Pirított mogyoróval és tejcsokoládéval — a piemonte-i fagylalt legendája.',
    category: 'Gelato', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['mogyorós fagylalt', 'csokoládé mogyoró gelato', 'gianduja fagyi', 'piemonte gelato', 'nutella fagylalt recept'],
    ingredients: ['500 ml teljes tej', '100 ml tejszín', '150 g pirított mogyoró', '100 g tejcsokoládé', '4 tojássárgája', '120 g cukor'],
    steps: ['Pirítsd meg a mogyorót, darald durvára.', 'Melegítsd fel a tejet a mogyoróval, áztatsd 20 percig.', 'Szűrd le, majd főzd crème anglaise-t a tojással.', 'Olvasd bele a csokoládét, hűtsd le.', 'Fagylaltozd le a gépben.']
  },
  {
    id: 12, title: 'Spanyol Turron Fagylalt', slug: 'spanyol-turron-fagylalt',
    description: 'Mandulás spanyol turron ihletésére készített luxus fagylalt. Pirított mandula, méz és egy csipet fahéj teszi tökéletessé.',
    metaDescription: 'Turrón ihlette mandulás fagylalt recept. Spanyol stílusú prémium fagyi mézzel és pirított mandulával.',
    category: 'Különleges', difficulty: 'Haladó', time: '55 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['mandulás fagylalt recept', 'turron fagylalt', 'mézes fagyi', 'prémium fagylalt', 'különleges fagyi recept'],
    ingredients: ['200 g darált pirított mandula', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '100 g méz', '80 g cukor', '1 tk fahéj'],
    steps: ['Pirítsd meg a mandulát, darald finomra.', 'Főzd a tejszínt a mandulával 10 percig.', 'Készíts mézes crème anglaise-t.', 'Szűrd le a mandulát, keverd a krémbe.', 'Hűtsd le és fagylaltozd le.']
  },
  // 13-24: Gyümölcs és Sorbet
  {
    id: 13, title: 'Barack és Levendula Sorbet', slug: 'barack-es-levendula-sorbet',
    description: 'Érett sárga barack és provançal levendula különleges párosítása. Floral és gyümölcsös egyszerre — nyár tányéron.',
    metaDescription: 'Barack levendula sorbet recept. Friss sárga baracból és ételminőségű levendulával — provanszál stílusú nyári fagylalt.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['barack sorbet', 'levendulás fagylalt', 'barack fagylalt recept', 'gyümölcs sorbet', 'őszibarack fagyi'],
    ingredients: ['600 g érett sárga barack', '150 g cukor', '100 ml víz', '1 tk ételminőségű levendula', '2 ek citromlé'],
    steps: ['Hámozd meg és kövezd ki a barackot.', 'Főzz levendulás cukorszirupot, szűrd le.', 'Turmixold össze a barackot a sziruppal.', 'Fagylaltozd le vagy kavarj fel fagyasztás közben.']
  },
  {
    id: 14, title: 'Mangó-Kókusz Trópusi Fagyi', slug: 'mango-kokusz-tropusi-fagyi',
    description: 'Alfonsó mangó és kókusztej kombinációja — mintha egy karibi strandon lennél. Teljesen vegán, tele trópusi ízzel.',
    metaDescription: 'Mangó kókusz vegán fagylalt recept. Alfonsó mangóból és kókusztejből készül — trópusi vegán fagyi.',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: true,
    keywords: ['mangó fagylalt recept', 'kókuszos fagyi', 'vegán sorbet', 'trópusi fagylalt', 'mangó fagyi'],
    ingredients: ['2 érett mangó', '200 ml kókusztej', '80 g cukor', '2 ek lime lé', 'friss menta'],
    steps: ['Hámozd és kockázd fel a mangót.', 'Turmixold össze az összes hozzávalót.', 'Kóstold és igazítsd az édességet.', 'Fagylaltozd le gépben vagy fagyaszd mélyhűtőben.']
  },
  {
    id: 15, title: 'Görögdinnye Granita', slug: 'gorogdinnye-granita',
    description: 'Frissítő görögdinnye granita — a legkönnyebb nyári jégkrém. Mindössze 3 hozzávaló kell és 10 perc munka!',
    metaDescription: 'Görögdinnye granita recept, csak 3 hozzávalóval, gép nélkül. A legjobb nyári hűsítő — frissítő és könnyű fagylalt.',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['görögdinnye fagylalt', 'granita recept', 'görögdinnye fagyi', 'könnyű fagylalt', 'gép nélküli fagyi'],
    ingredients: ['1 kg görögdinnye', '3 ek cukor', '2 ek lime lé', 'friss menta'],
    steps: ['Távolítsd el a magokat a görögdinnyéből.', 'Turmixold össze a cukorral és lime lével.', 'Öntsd sekély tepsibe, tedd a mélyhűtőbe.', 'Kaparj fel villával 30 percenként 3 óráig.']
  },
  {
    id: 16, title: 'Ananász Korianderes Sorbet', slug: 'ananasz-korianderes-sorbet',
    description: 'Friss ananász és friss koriander szokatlan, de csodálatos párosítása. Ez a sorbet a legeredetibb nyári fogás a barátaid előtt.',
    metaDescription: 'Ananász korianderes sorbet recept. Friss ananász és koriander különleges kombinációja — egyedi nyári fagylalt.',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['ananász sorbet', 'ananász fagylalt recept', 'különleges sorbet', 'egzotikus fagyi', 'trópusi sorbet'],
    ingredients: ['1 egész ananász', '120 g cukor', '150 ml víz', '1 csokor friss koriander', '1 lime leve'],
    steps: ['Hámozd meg és kockázd fel az ananászt.', 'Főzz szirupot korianderes infúzióval.', 'Turmixold össze az ananászt a sziruppal.', 'Szűrd le, fagylaltozd le gépben.']
  },
  {
    id: 17, title: 'Cseresznye-Amaretto Fagylalt', slug: 'cseresznye-amaretto-fagylalt',
    description: 'Érett feketefánk cseresznyéből és amarettó liőrrel készített felnőtt fagylalt. Gazdag, komplex íz — tökéletes fagyis desszert vacsoravendégeknek.',
    metaDescription: 'Cseresznyés amaretto fagylalt recept. Érett cseresznyéből és amarettóval — felnőtt ízek prémium fagylaltban.',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['cseresznyés fagylalt', 'amaretto fagyi', 'alkoholos fagylalt recept', 'prémium fagyi', 'felnőtt fagylalt'],
    ingredients: ['500 g friss meggy/cseresznye', '2 ek amaretto', '500 ml tejszín', '4 tojássárgája', '120 g cukor'],
    steps: ['Kövezd ki és főzd le a cseresznyét a cukor felével és az amarettóval.', 'Hűtsd le a cseresznyemasszát.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze és fagylaltozd le a gépben.']
  },
  {
    id: 18, title: 'Égő Málna Sorbet', slug: 'ego-malna-sorbet',
    description: 'Intenzív málnás sorbet egy csipet cayenne borssal — a meleg-hideg kontraszt meglepő és ellenállhatatlan. Profi gasztronómiás fogás egyszerűen.',
    metaDescription: 'Fűszeres málna sorbet recept cayenne borssal. Egyedi és meglepő fagylalt ízkombináció — profi gasztronómiás recept.',
    category: 'Különleges', difficulty: 'Közepes', time: '20 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['málnás sorbet', 'málna fagylalt recept', 'különleges fagyi', 'fűszeres fagylalt', 'gasztronómiás recept'],
    ingredients: ['500 g friss vagy fagyasztott málna', '150 g cukor', '150 ml víz', '1 tk citromlé', '1/4 tk cayenne bors'],
    steps: ['Főzz cukorszirupot a cayenne borssal.', 'Szűrd le a borsot.', 'Turmixold össze a málnával.', 'Szűrd le a magokat, fagylaltozd le.']
  },
  {
    id: 19, title: 'Sárgabarack Mandulás Fagylalt', slug: 'sargabarack-mandulasos-fagylalt',
    description: 'Érett hazai sárgabarackból és pirított mandulából készített nyári fagylalt. A pirított mandula mélyíti az alapízt és roppanós textúrát ad.',
    metaDescription: 'Sárgabarack mandulás fagylalt recept. Érett hazai barackból pirított mandulával — nyári prémium fagyi otthon.',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['sárgabarack fagylalt', 'barack fagyi recept', 'mandulás fagylalt', 'nyári fagylalt', 'gyümölcsfagyi recept'],
    ingredients: ['500 g érett sárgabarack', '100 g pirított szeletelt mandula', '400 ml tejszín', '4 tojássárgája', '130 g cukor'],
    steps: ['Hámozd és főzd le a barackot a cukor felével.', 'Turmixold pürévé, hűtsd le.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze a barackpürével, fagylaltozd le.', 'Az utolsó 5 percben add hozzá a pirított mandulát.']
  },
  {
    id: 20, title: 'Fekete Ribizli Cassis Sorbet', slug: 'fekete-ribizli-cassis-sorbet',
    description: 'Intenzív fekete ribizliből és crème de cassis liőrrel készített szín- és ízgazdag sorbet. Párizsi cukrászdák kedvence Magyarországon.',
    metaDescription: 'Fekete ribizli sorbet recept crème de cassis-szal. Intenzív, gazdag ízű prémium sorbet recept.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['fekete ribizli sorbet', 'cassis fagylalt', 'ribizlis fagyi', 'bogyós fagylalt recept', 'sorbet recept'],
    ingredients: ['400 g fekete ribizli', '150 g cukor', '100 ml víz', '2 ek crème de cassis', '1 ek citromlé'],
    steps: ['Főzz cukorszirupot.', 'Turmixold össze a ribizlivel.', 'Szűrd le a magokat.', 'Add hozzá a cassis-t.', 'Fagylaltozd le gépben.']
  },
  {
    id: 21, title: 'Barackos Joghurt Popsicle', slug: 'barackos-joghurt-popsicle',
    description: 'Házilag elkészíthető jégkrém pálcán — gyerekeknek és felnőtteknek egyaránt. Görög joghurt és érett barack tökéletes párosítása.',
    metaDescription: 'Barackos joghurt jégkrém recept pálcán. Házi popsicle görög joghurttal és barackal — egészséges nyári édesség gyerekeknek.',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: true,
    keywords: ['jégkrém pálcán recept', 'házi popsicle', 'gyümölcsös jégkrém', 'gyerek fagylalt recept', 'barackos jégkrém'],
    ingredients: ['300 g görög joghurt', '200 g érett barack', '3 ek méz', '1 tk vanília', 'friss bazsalikom'],
    steps: ['Turmixold össze a barackot a mézzel.', 'Rétegezd váltakozva a joghurttal a formákba.', 'Szúrj bele pálcikákat.', 'Fagyaszd be 6+ óráig.']
  },
  {
    id: 22, title: 'Kiwi-Lime Sorbet', slug: 'kiwi-lime-sorbet',
    description: 'Élénkzöld kiwi és friss lime kombinációja — egzotikus, savas, tele C-vitaminnal. Ez a sorbet szó szerint megvilágosítja az ízlelőbimbókat.',
    metaDescription: 'Kiwi lime sorbet recept. Friss kiwiből és lime-ból — vitamindús, élénkzöld nyári fagylalt recept.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['kiwi sorbet', 'kiwi fagylalt recept', 'lime sorbet', 'trópusi fagyi', 'zöld sorbet'],
    ingredients: ['8 érett kiwi', '150 g cukor', '100 ml víz', '2 lime leve és héja', '1 tk glükózszirup'],
    steps: ['Hámozd meg a kiwit.', 'Főzz lime-os cukorszirupot.', 'Turmixold össze a kiwit a sziruppal.', 'Szűrd le, fagylaltozd le.']
  },
  {
    id: 23, title: 'Szilva-Fahéj Sorbet', slug: 'szilva-fahej-sorbet',
    description: 'Őszi szilvából és fahéjjal fűszerezett téli sorbet — igen, fagyit lehet ősszel is csinálni! A befőtt és a forró tea kellemes ellentéte.',
    metaDescription: 'Szilva fahéj sorbet recept. Érett szilvából fűszeres fahéjjal — őszi-téli különleges fagylalt recept.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '25 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['szilva fagylalt recept', 'szilvas sorbet', 'fahéjas fagyi', 'őszi fagylalt', 'szilva recept'],
    ingredients: ['600 g érett szilva', '150 g barna cukor', '1 tk fahéj', '1/4 tk szegfűszeg', '100 ml vörös bor'],
    steps: ['Kövezd ki a szilvát, süsd a sütőben 200°C-on 20 percig.', 'Turmixold össze a fűszerekkel.', 'Szűrd le.', 'Fagylaltozd le gépben.']
  },
  {
    id: 24, title: 'Grapefruit-Rozmaringas Granita', slug: 'grapefruit-rozmaringas-granita',
    description: 'Friss grépfrút és rozmaring ékszerdoboza — ez a granita a legjobb palota-tisztítő fogás egy nehéz vacsora után. Aperitifként is tálalható.',
    metaDescription: 'Grapefruit rozmaringgal granita recept. Keserű grépfrútból és friss rozmaringgal — palotisztítónak is tökéletes.',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['grapefruit granita', 'rozmaringos fagylalt', 'grépfrút fagyi', 'fűszeres granita', 'különleges granita'],
    ingredients: ['4 nagy grapefruit leve', '150 g cukor', '100 ml víz', '2 ág friss rozmaring'],
    steps: ['Főzz rozmaringgal infundált szirupot.', 'Szűrd le a rozmaringot.', 'Facsard ki a grépfrútot.', 'Keverd össze, öntsd tepsibe.', 'Kaparj fel villával 2-3 óráig.']
  },
  // 25-36: Csokoládé variációk
  {
    id: 25, title: 'Belga Étcsokoládé Gelato', slug: 'belga-etcsokolade-gelato',
    description: '72%-os belga étcsokoládéból készített intenzív gelato. Sötét, mély és gazdag — egy valódi csokoládérajongónak nem kell több ennél.',
    metaDescription: 'Belga étcsokoládé gelato recept 72%-os csokoládéval. Sötét, intenzív olasz stílusú fagylalt — csokiimádóknak.',
    category: 'Gelato', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: true,
    keywords: ['csokoládé gelato', 'étcsokoládé fagylalt', 'belga csokoládé fagyi', 'intenzív csoki recept', 'gelato recept'],
    ingredients: ['200 g belga étcsokoládé (72%)', '500 ml teljes tej', '100 ml tejszín', '4 tojássárgája', '100 g cukor', '2 ek kakaópor'],
    steps: ['Olvasd fel a csokoládét gőz felett.', 'Melegítsd fel a tejet a kakaóporral.', 'Készíts tojásos crème anglaise-t.', 'Keverd bele a csokoládét.', 'Hűtsd le, fagylaltozd le.']
  },
  {
    id: 26, title: 'Fehér Csokoládé Málna Swirl', slug: 'feher-csokolade-malna-swirl',
    description: 'Krémes fehér csokoládé fagylalt éles málna szósszal — a rózsaszín csíkok nemcsak gyönyörűek, de íz-robbanást is okoznak.',
    metaDescription: 'Fehér csokoládé fagylalt málna swirllel. Krémes fehér csoki és friss málna kombinációja — gyönyörű és ízletes.',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '50 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['fehér csokoládé fagylalt', 'málnás fagyi', 'swirl fagylalt', 'csinos fagylalt recept', 'fehér csoki fagyi'],
    ingredients: ['150 g fehér csokoládé', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '80 g cukor', '200 g málna (szószhoz)'],
    steps: ['Olvasd fel a fehér csokoládét.', 'Készíts tejszínes crème anglaise-t.', 'Keverd bele a csokoládét.', 'Főzz málna szószt.', 'Fagylaltozd le, a végén forgasd bele a málna szószt.']
  },
  {
    id: 27, title: 'Rocky Road Fagylalt', slug: 'rocky-road-fagylalt',
    description: 'Kakaós alapba szórva: mini marshmallow, törött dió és csokoládé chips. Az amerikai klasszikus házilag elkészítve.',
    metaDescription: 'Rocky road fagylalt recept házilag. Csokis alap marshmallow-val és dióval — az ikonikus amerikai fagylalt.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 8,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['rocky road fagylalt', 'marshmallows fagyi', 'csokis fagylalt recept', 'diós fagylalt', 'amerikai fagylalt'],
    ingredients: ['500 ml tejszín', '250 ml tej', '4 tojássárgája', '100 g cukor', '60 g kakaópor', '150 g mini marshmallow', '100 g dió', '80 g csokoládé chips'],
    steps: ['Készíts kakaós crème anglaise-t.', 'Hűtsd le teljesen.', 'Fagylaltozd le a gépben.', 'Az utolsó pár percben add hozzá a feltétet.']
  },
  {
    id: 28, title: 'Mint Choc Chip', slug: 'mint-choc-chip',
    description: 'Friss mentalevéllel és ropogós étcsokoládé forgácsokkal készített klasszikus fagylalt. A friss és intenzív mentalé adja az egyedi ízt.',
    metaDescription: 'Mentaleveles csokis fagylalt recept. Friss mentával és csokoládéforgáccsal — az ikonikus Mint Choc Chip magyarosan.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['menta csokis fagylalt', 'mentaleveles fagyi', 'csoki chips fagylalt', 'klasszikus fagylalt recept', 'menta fagyi'],
    ingredients: ['1 nagy csokor friss mentalevél', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '120 g cukor', '100 g étcsokoládé'],
    steps: ['Forrósítsd fel a tejet a mentával.', 'Hagyd ázni 30 percig, szűrd le.', 'Készíts crème anglaise-t.', 'Hűtsd le.', 'Fagylaltozd le, vegyél bele apróra vágott csokoládét.']
  },
  {
    id: 29, title: 'Kakaó-Kardamom Gelato', slug: 'kakao-kardamom-gelato',
    description: 'A közép-keleti ízvilágból inspirálódva: kakaó és kardamom rendkívüli párosítása. Egzotikus, meleg fűszer és intenzív kakaóíz.',
    metaDescription: 'Kakaó kardamom gelato recept. Egzotikus fűszeres fagylalt — közép-keleti ihletésű csokis gelato.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['kardamomos fagylalt', 'fűszeres gelato', 'egzotikus fagyi', 'különleges fagylalt recept', 'csoki fűszeres'],
    ingredients: ['60 g holland kakaópor', '1 tk őrölt kardamom', '500 ml tej', '100 ml tejszín', '4 tojássárgája', '120 g cukor'],
    steps: ['Keverd össze a kakaót és kardamomot.', 'Forrósítsd fel a tejet.', 'Keverd a tojást a cukorral és kakaóval.', 'Főzd crème anglaise-t, hűtsd le.', 'Fagylaltozd le.']
  },
  {
    id: 30, title: 'Csoki-Narancs Torroncino', slug: 'csoki-narancs-torroncino',
    description: 'Narancslikőrrel, kandírozott narancshéjjal és étcsokoládéval készített olasz ihletésű parfé. Tökéletes ünnepi desszert.',
    metaDescription: 'Csokoládé narancs parfé recept kandírozott narancshéjjal. Ünnepi olasz stílusú fagyi — csokis narancs kombináció.',
    category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['csokoládé narancs fagylalt', 'narancslikőr fagyi', 'ünnepi fagylalt', 'parfé recept', 'csoki narancs dessert'],
    ingredients: ['200 g étcsokoládé', '4 tojás', '100 g cukor', '300 ml tejszín', '50 ml Grand Marnier', '80 g kandírozott narancshéj'],
    steps: ['Olvasd fel a csokoládét.', 'Verd fel a tojásokat a cukorral.', 'Verd kemény habbá a tejszínt.', 'Forgasd össze Grand Marnier-rel.', 'Add hozzá a narancshéjat, fagyaszd meg.']
  },
  {
    id: 31, title: 'Hot Fudge Sundae Fagylalt', slug: 'hot-fudge-sundae-fagylalt',
    description: 'Az ikonikus amerikai sundae itthon: vaníliás alap, forró csokoládé szósz, tejszínhab, cseresznye és pörkölt mogyoró.',
    metaDescription: 'Hot fudge sundae recept házilag. Vaníliás fagylalt forró csokoládéval és tejszínhabbal — az igazi sundae otthon.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['sundae recept', 'hot fudge fagylalt', 'csokis fagylalt desszert', 'sundae otthon', 'fagylalt desszert'],
    ingredients: ['4 gombóc vaníliás fagylalt', '200 g étcsokoládé', '100 ml tejszín', '50 g vaj', '100 g mogyoró', 'tejszínhab', 'cseresznye'],
    steps: ['Készíts forró csokoládé szószt a csokoládéból, tejszínből és vajból.', 'Pirítsd meg a mogyorót.', 'Gombócolj vaníliát a tálba.', 'Öntsd rá a forró csoki szószt.', 'Díszítsd tejszínhabbal és cseresznyével.']
  },
  {
    id: 32, title: 'Fekete Szezám Gelato', slug: 'fekete-szezam-gelato',
    description: 'Japán ihletésű fekete szezám gelato — diószerű, sötét és váratlanul krémes. A leginstagrammosabb fagylalt amit valaha etted.',
    metaDescription: 'Fekete szezám gelato recept japán módra. Diószerű, intenzív ízű sötét fagylalt — egzotikus és látványos.',
    category: 'Különleges', difficulty: 'Haladó', time: '50 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['fekete szezám fagylalt', 'japán gelato', 'egzotikus fagyi recept', 'szezámos fagylalt', 'különleges gelato'],
    ingredients: ['100 g fekete szezámpaszta', '500 ml teljes tej', '100 ml tejszín', '4 tojássárgája', '120 g cukor'],
    steps: ['Keverd el a szezámpasztát a tejben.', 'Melegítsd fel 70°C-ra.', 'Készíts tojásos crème anglaise-t.', 'Hűtsd le, fagylaltozd le.']
  },
  {
    id: 33, title: 'Mályvacukor Csokoládé Swirl', slug: 'malyvacukor-csokolade-swirl',
    description: 'Puha házi mályvacukorral és csokoládé szósszal forgatott fagylalt. A lágy és a roppanós, az édes és a keserű kontrasztja.',
    metaDescription: 'Mályvacukros csokoládé fagylalt recept. Házi marshmallow és csokoládé swirl — édes és krémes szenzáció.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['marshmallow fagylalt', 'mályvacukros fagyi', 'csokoládé swirl recept', 'krémes fagylalt', 'édes fagyi recept'],
    ingredients: ['200 g mini marshmallow', '100 g étcsokoládé szósz', '500 ml tejszín', '250 ml tej', '3 tojássárgája', '100 g cukor', '1 tk vanília'],
    steps: ['Készíts vaníliás crème anglaise-t.', 'Hűtsd le.', 'Fagylaltozd le gépben.', 'Az utolsó percben add hozzá a marshmallowt.', 'Forgasd bele a csokoládé szószt.']
  },
  {
    id: 34, title: 'Tiramisu Fagylalt', slug: 'tiramisu-fagylalt',
    description: 'Az olasz klasszikus, fagylalt formában. Mascarpone, erős espresso, savoiardi és kakaópor — tökéletes talpra esett kombináció.',
    metaDescription: 'Tiramisu fagylalt recept mascarponéval és espresso-val. Az olasz klasszikus desszert fagylalt változata.',
    category: 'Különleges', difficulty: 'Haladó', time: '55 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: true,
    keywords: ['tiramisu fagylalt recept', 'mascarpone fagyi', 'kávés fagylalt', 'olasz fagylalt', 'tiramisu recept'],
    ingredients: ['250 g mascarpone', '3 tojás', '100 g cukor', '100 ml erős espresso', '2 ek Kahlúa', '100 g savoiardi', 'kakaópor szóráshoz'],
    steps: ['Szétválasztsd a tojásokat.', 'Verd fel a sárgáját a cukorral fehéredésig.', 'Keverd bele a mascarponét.', 'Verd fel a fehérjéket és forgasd bele.', 'Morzsold bele az espressóba mártott savoiardit.', 'Fagyaszd meg, szórj rá kakaóport.']
  },
  {
    id: 35, title: 'Pisztáciás Fehér Csokoládé Fagylalt', slug: 'pisztacias-feher-csokolade-fagylalt',
    description: 'Szicíliai pisztáciapaszta és fehér csokoládé luxusos találkozása. Az egzotikus és édes kombináció megfizethetetlen élményt ad.',
    metaDescription: 'Pisztácia fehér csokoládé fagylalt recept. Szicíliai pisztáciapasztával és fehér csokival — prémium fagyi.',
    category: 'Különleges', difficulty: 'Haladó', time: '50 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['pisztáciás fagylalt', 'fehér csokoládé fagyi', 'pisztácia gelato recept', 'szicíliai fagylalt', 'prémium fagyi'],
    ingredients: ['100 g szicíliai pisztáciapaszta', '150 g fehér csokoládé', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '80 g cukor'],
    steps: ['Olvasd fel a fehér csokoládét.', 'Keverd el benne a pisztáciapasztát.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze, hűtsd le.', 'Fagylaltozd le.']
  },
  {
    id: 36, title: 'Csokoládés Karamellás Pretzel Fagylalt', slug: 'csokolades-karamellas-pretzel-fagylalt',
    description: 'Sós-édes-ropogós kombináció: csokoládés alapba süllyesztett karamellás pretzel darabok. Az édes és sós bűvös egyensúlya.',
    metaDescription: 'Csokoládés karamellás pretzel fagylalt recept. Sós pretzel, karamell és csoki — szenzációs édes-sós fagylalt.',
    category: 'Különleges', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['sós édes fagylalt', 'pretzeles fagyi', 'karamellás fagylalt recept', 'ropogós fagylalt', 'csokoládés fagyi'],
    ingredients: ['60 g kakaópor', '200 g törött pretzel', '150 g karamell szósz', '500 ml tejszín', '4 tojássárgája', '100 g cukor', '100 ml tej'],
    steps: ['Készíts kakaós crème anglaise-t.', 'Hűtsd le, fagylaltozd le.', 'Forgasd bele a karamell szószt és a pretzel darabokat.', 'Fagyaszd meg 2 óráig.']
  },
  // 37-48: Vegán és Cukormentes
  {
    id: 37, title: 'Avokádó Lime Vegán Fagylalt', slug: 'avokado-lime-vegan-fagylalt',
    description: 'Érett avokádóból és friss lime-ból készített vegán krémfagylalt — gazdag, krémes, egészséges zsírokkal teli. Nem eszel majd mást.',
    metaDescription: 'Avokádó lime vegán fagylalt recept. Érett avokádóból és lime-ból készül — krémes, egészséges és vegán.',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['avokádó fagylalt', 'vegán fagylalt recept', 'avokádó fagyi', 'egészséges fagylalt', 'vegán fagyi'],
    ingredients: ['3 érett avokádó', '200 ml kókusztej', '3 lime leve és héja', '80 g agavé szirup', '1 tk vanília', 'csipet só'],
    steps: ['Vedd ki az avokádók húsát.', 'Turmixold össze az összes hozzávalóval.', 'Kóstold, igazítsd az édességet.', 'Fagyaszd meg vagy fagylaltozd le gépben.']
  },
  {
    id: 38, title: 'Banán "Fagylalt" Egy Hozzávalóból', slug: 'banan-fagylalt-egy-hozzavaloval',
    description: 'A világ legegyszerűbb fagylaltja: csak fagyasztott banán kell hozzá! Krémesebb mint gondolnád, és tökéletesen édes természetes cukorral.',
    metaDescription: 'Banán fagylalt recept egy hozzávalóból. Fagyasztott banánból készített vegán, cukormentes fagyi — perc alatt kész.',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '5 perc', servings: 2,
    image: '/images/recipe-8.png', hasVideo: true,
    keywords: ['banán fagylalt', 'egyhozzávalós fagyi', 'cukormentes fagylalt', 'vegán fagylalt', 'diétás fagyi recept'],
    ingredients: ['4 érett banán (fagyasztva)', 'feltétek ízlés szerint (kakaópor, mogyoróvaj, áfonya)'],
    steps: ['Hámozd meg és szeld fel a banánokat.', 'Fagyaszd le legalább 4 órán át.', 'Turmixold vagy robotold krémesre.', 'Azonnal tálald vagy tedd vissza a mélyhűtőbe.']
  },
  {
    id: 39, title: 'Epres Chia Mag Vegán Fagyi', slug: 'epres-chia-mag-vegan-fagyi',
    description: 'Chia maggal dúsított eprés vegán fagylalt — tele Omega-3-mal, rosttal és antioxidánsokkal. Finom és egészséges.',
    metaDescription: 'Epres chia mag vegán fagylalt recept. Egészséges, teli Omega-3-mal és antioxidánsokkal — vegán eper fagyi.',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['chia mag fagylalt', 'vegán eper fagyi', 'egészséges fagylalt recept', 'szuperélelmiszer fagyi', 'vegán fagyi otthon'],
    ingredients: ['400 g eper', '200 ml kókusztej', '3 ek chia mag', '60 g agavé', '1 tk vanília', '1 ek citromlé'],
    steps: ['Turmixold össze az epret a kókusztejjel.', 'Add hozzá a chia magot, pihentesd 15 percig.', 'Fagylaltozd le gépben.']
  },
  {
    id: 40, title: 'Steviás Mézes Levendula Fagylalt', slug: 'stevias-mezes-levendula-fagylalt',
    description: 'Steviával édesített, levenduláillatú tejes fagylalt cukorbetegeknek és cukrot kerülőknek. Természetes és kifinomult.',
    metaDescription: 'Cukormentes levendulás fagylalt recept steviával. Természetes édesítővel — diabétikus és cukormentes fagyi.',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '30 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['cukormentes fagylalt recept', 'steviás fagyi', 'diabétikus fagylalt', 'levendulás fagyi', 'cukor nélküli fagylalt'],
    ingredients: ['500 ml tejszín', '250 ml tej', '2 tk stevia por', '2 tk száraz levendula', '4 tojássárgája', '1 tk vanília'],
    steps: ['Főzz levendulás tejes infúziót.', 'Szűrd le, készíts steviás crème anglaise-t.', 'Hűtsd le, fagylaltozd le.']
  },
  {
    id: 41, title: 'Kakaós Kókuszos Vegán Parfé', slug: 'kakaos-kokuszos-vegan-parfe',
    description: 'Kókusztejből és nyers kakaóból készített vegán parfé. Gép nélkül is elkészíthető, és senki sem fogja hinni, hogy tejmentes.',
    metaDescription: 'Vegán csokoládé parfé recept kókusztejből. Tejmentes, tojásmentes és gép nélkül is elkészíthető.',
    category: 'Vegán', difficulty: 'Közepes', time: '20 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['vegán parfé', 'csokoládé vegán fagyi', 'kókuszos parfé recept', 'gép nélküli vegán fagylalt', 'tejmentes fagyi'],
    ingredients: ['2 doboz kókusztej', '4 ek nyers kakaópor', '100 g kókuszcukor', '1 tk vanília', '1 ek kókuszolaj'],
    steps: ['Hűtsd le a kókusztejet, vedd ki a szilárd részt.', 'Verd habbá.', 'Add hozzá a kakaóport és cukrot.', 'Tedd formába, fagyaszd.']
  },
  {
    id: 42, title: 'Mandulatejes Eper-Vanília Fagylalt', slug: 'mandulatejes-eper-vanilla-fagylalt',
    description: 'Mandulatejes alapra épülő vegán fagylalt, amelyet az eper és vanília tesz teljessé. Laktózmentes és tojásmentes.',
    metaDescription: 'Mandulatejes vegán fagylalt recept eperrel. Laktózmentes, tojásmentes — tökéletes vegán eprés fagyi.',
    category: 'Vegán', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['mandulatejes fagylalt', 'vegán fagyi', 'laktózmentes fagylalt', 'tojásmentes fagyi', 'mandulás vegán recept'],
    ingredients: ['500 ml mandulattej', '200 g eper', '80 g juharcukor', '2 ek kukoricakeményítő', '1 tk vanília'],
    steps: ['Keverj keményítőt kevés mandulattejbe.', 'Melegítsd fel a maradék mandulatejet.', 'Keverd bele a keményítőt, főzd sűrűre.', 'Adj hozzá turmixolt epret.', 'Hűtsd le, fagylaltozd le.']
  },
  {
    id: 43, title: 'Xylitoles Vaníliás Fagylalt', slug: 'xylitoles-vanilias-fagylalt',
    description: 'Xylitolos cukormentes vaníliás fagylalt — fogbarát és alacsony glikémiás indexű. Tökéletes azoknak, akik nem mondhatnak le a fagylaltról.',
    metaDescription: 'Xylitoles cukormentes vaníliás fagylalt recept. Fogbarát, alacsony glikémiás indexű — egészséges vanília fagyi.',
    category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['xylitolos fagylalt', 'cukormentes fagylalt recept', 'alacsony kalória fagyi', 'fogyókúrás fagylalt', 'cukor nélküli vanília fagyi'],
    ingredients: ['500 ml tejszín', '250 ml tej', '4 tojássárgája', '150 g xilit', '2 vaníliarúd'],
    steps: ['Készíts vaníliás crème anglaise-t xylitollal.', 'Hűtsd le teljesen.', 'Fagylaltozd le a gépben.']
  },
  {
    id: 44, title: 'Cashew Krémes Vegán Fagylalt', slug: 'cashew-kremes-vegan-fagylalt',
    description: 'Beáztatott cashew dióból készített ultra-krémes vegán fagylalt alap — tejmentes, de gazdagabb mint bármi más. Add hozzá a kedvenc feltéted!',
    metaDescription: 'Cashew dióból készített vegán fagylalt alap recept. Ultra krémes, tejmentes — a legjobb vegán fagylalt alap.',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['cashew fagylalt', 'vegán fagyi alap', 'diós fagylalt vegán', 'krémes vegán fagyi', 'vegán fagylalt alap recept'],
    ingredients: ['300 g nyers cashew (8 óráig áztatva)', '400 ml kókusztej', '80 g juharcukor', '2 tk vanília', '2 ek kókuszolaj', 'csipet só'],
    steps: ['Szűrd le az áztatott cashewt.', 'Turmixold el az összes hozzávalóval selymesre.', 'Add hozzá a kedvenc feltéteket (bogyós gyümölcs, kakaó, fűszer).', 'Fagyaszd le gépben vagy mélyhűtőben.']
  },
  {
    id: 45, title: 'Eritritolos Eperjoghurt Fagyi', slug: 'eritritolos-eperjoghurt-fagyi',
    description: 'Eritritollal édesített, görög joghurtos eper fagylalt — kalóriaszegény és cukormentes, de ízletes és krémes.',
    metaDescription: 'Eritritolos cukormentes eper fagylalt recept. Alacsony kalória, cukormentes — tökéletes diétás fagyi görög joghurttal.',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['eritritolos fagylalt', 'diétás fagylalt recept', 'cukormentes eper fagyi', 'kalóriaszegény fagylalt', 'fogyókúrás fagyi'],
    ingredients: ['400 g görög joghurt (0%)', '200 g eper', '100 g eritritol', '1 ek citromlé', '1 tk vanília'],
    steps: ['Turmixold össze az epret az eritritollal.', 'Keverd a joghurthoz.', 'Fagylaltozd le gépben.']
  },
  {
    id: 46, title: 'Kókuszos Mangó Jégpálca', slug: 'kokuszos-mango-jegpalca',
    description: 'Trópusi jégkrém pálcán kókusz és mangó rétegekkel. Gyerekek és felnőttek kedvence — teljesen vegán és tele vitaminnal.',
    metaDescription: 'Kókuszos mangó jégkrém pálcán recept. Vegán, vitamindús és gyönyörű rétegekkel — trópusi nyári édesség.',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-8.png', hasVideo: true,
    keywords: ['mangó jégkrém pálcán', 'kókuszos fagylalt recept', 'vegán jégkrém', 'trópusi fagyi', 'gyerek fagylalt recept'],
    ingredients: ['2 érett mangó', '400 ml kókusztej', '4 ek juharcukor', '1 lime leve'],
    steps: ['Turmixold a mangót lime lével.', 'Önts a formák aljára mangóréteget.', 'Keverd össze a kókusztejet a juharcukorral, öntsd rá.', 'Szúrj bele pálcikákat, fagyaszd.']
  },
  {
    id: 47, title: 'Zöldteas Matcha Gelato', slug: 'zoldteas-matcha-gelato',
    description: 'Japán ceremonial grade matcha porból készített élénkzöld gelato. Finom keserű-édes íz és gyönyörű szín.',
    metaDescription: 'Matcha zöldtea gelato recept. Japán ceremonial matcha porból — élénkzöld, enyhe keserű-édes olasz fagylalt.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['matcha fagylalt', 'zöldtea fagyi', 'japán gelato recept', 'matcha gelato', 'zöldtea fagylalt recept'],
    ingredients: ['3 ek ceremonial grade matcha', '500 ml teljes tej', '100 ml tejszín', '4 tojássárgája', '130 g cukor'],
    steps: ['Keverd el a matchat kevés forró vízzel simára.', 'Melegítsd fel a tejet.', 'Készíts matchás crème anglaise-t.', 'Hűtsd le, fagylaltozd le.']
  },
  {
    id: 48, title: 'Tamarind-Chili Mexikói Fagylalt', slug: 'tamarind-chili-mexikoi-fagylalt',
    description: 'Mexikói utcai fagyik ihletésére: tamarind, chili és lime szokatlan, de addiktív kombinációja. Édes-savanyú-csípős.',
    metaDescription: 'Tamarind chili mexikói fagylalt recept. Szokatlan édes-csípős kombináció — mexikói stílusú street food fagyi.',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['mexikói fagylalt', 'csípős fagyi recept', 'tamarind fagylalt', 'fűszeres fagyi', 'street food fagylalt'],
    ingredients: ['100 g tamarind paszta', '2 chili paprika', '150 g cukor', '500 ml kókusztej', '1 lime', 'só'],
    steps: ['Felold a tamarindot 200 ml meleg vízben, szűrd le.', 'Turmixold a chilit.', 'Főzz szirupot a tamarinddal és chilivel.', 'Keverd a kókusztejjel.', 'Fagylaltozd le.']
  },
  // 49-60: Olasz és francia klasszikusok
  {
    id: 49, title: 'Stracciatella Gelato', slug: 'stracciatella-gelato',
    description: 'Az igazi bergamói stracciatella: vaníliás tejszínes alapba csorgatott forró csokoládé, ami finom pelyhekre törik. Egyik legikonikusabb olasz fagylalt.',
    metaDescription: 'Stracciatella gelato recept olasz módra. Vaníliás tejszínes alapba csurgatott csokoládéval — az ikonikus bergamói fagylalt.',
    category: 'Gelato', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['stracciatella gelato', 'csokis olasz fagylalt', 'gelato recept', 'stracciatella fagyi', 'bergamói fagylalt'],
    ingredients: ['500 ml teljes tej', '150 ml tejszín', '4 tojássárgája', '130 g cukor', '1 vaníliarúd', '100 g étcsokoládé (csurgatáshoz)'],
    steps: ['Készíts vaníliás tejszínes gelato alapot.', 'Fagylaltozd le a gépben.', 'Olvasd fel a csokoládét.', 'Amikor kész a fagyi, lassan csorgatd bele a csokoládét.', 'Keverd fel gyorsan, hogy pelyhek képeződhessenek.']
  },
  {
    id: 50, title: 'Cassata Siciliana Fagylalt', slug: 'cassata-siciliana-fagylalt',
    description: 'Szicíliai casata ihletésére: ricotta alapú fagylalt kandírozott gyümölcsökkel és pisztáciával. Ünnepi és szín-gazdag.',
    metaDescription: 'Cassata siciliana fagylalt recept ricottával. Szicíliai ünnepi fagylalt kandírozott gyümölccsel és pisztáciával.',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['cassata fagylalt', 'ricotta fagyi', 'szicíliai fagylalt', 'kandírozott gyümölcses fagyi', 'ünnepi fagylalt'],
    ingredients: ['400 g friss ricotta', '200 ml tejszín', '150 g cukor', '100 g kandírozott narancs és meggy', '80 g pisztácia', '2 ek Maraschino likőr'],
    steps: ['Szűrd le a ricottát.', 'Verd fel a tejszínt kemény habbá.', 'Keverd össze a ricottát a cukorral és likőrrel.', 'Forgasd bele a tejszínhabot és a gyümölcsöket.', 'Tedd formába, fagyaszd.']
  },
  {
    id: 51, title: 'Bomba Gelato', slug: 'bomba-gelato',
    description: 'Olasz gelato bomba — különböző ízű gelato rétegek egymás belsejébe töltve, majd formában fagyasztva. Ünnepi desszert show-stoppernek.',
    metaDescription: 'Bomba gelato recept házilag. Olasz rétegelt fagylalt bomba desszert — lenyűgöző ünnepi fagylalt.',
    category: 'Különleges', difficulty: 'Haladó', time: '90 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['gelato bomba', 'rétegelt fagylalt', 'ünnepi fagylalt recept', 'olasz fagylalt torta', 'show stopper dessert'],
    ingredients: ['500 ml stracciatella gelato', '500 ml pisztáciás gelato', '500 ml epres sorbet', 'tejszínhab szóráshoz'],
    steps: ['Bélelj ki egy gömb formát epres sorbettel.', 'Fagyaszd 30 percig.', 'Tölts bele pisztáciást.', 'Tegyél a közepébe stracciatellas réteget.', 'Fagyaszd 4+ óráig, borítsd ki, díszítsd.']
  },
  {
    id: 52, title: 'Semifreddo Limoncello', slug: 'semifreddo-limoncello',
    description: 'Olasz félkemény parfé citrom és limoncello likőrrel. Nem igényel fagylaltgépet — fagyasztóban is tökéletesen megsül.',
    metaDescription: 'Limoncello semifreddo recept gép nélkül. Olasz félkemény parfé citrommal — könnyű és látványos ünnepi desszert.',
    category: 'Parfé', difficulty: 'Közepes', time: '30 perc', servings: 8,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['semifreddo recept', 'limoncello fagyi', 'olasz parfé', 'citromos fagylalt', 'gép nélküli fagylalt'],
    ingredients: ['4 tojás', '150 g cukor', '500 ml tejszín', '100 ml limoncello', '3 citrom leve és héja'],
    steps: ['Verd fel a tojásokat a cukorral meleg vízfürdő felett 5 percig.', 'Verd kemény habbá a tejszínt.', 'Add hozzá a limoncellot és citromlevet.', 'Forgasd össze, tedd formába, fagyaszd 6 óráig.']
  },
  {
    id: 53, title: 'Gianduja Parfé', slug: 'gianduja-parfe',
    description: 'Mogyorókrémből és tejcsokoládéból készített olasz stílusú parfé. Hasonló a Nutella ízhez, de luxusabb és házilag igazi.',
    metaDescription: 'Gianduja mogyorókrémes parfé recept. Mogyoró és tejcsokoládé luxus parfé — gép nélkül is tökéletes.',
    category: 'Parfé', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['mogyorókrémes parfé', 'gianduja recept', 'fagylalt gép nélkül', 'csokoládé mogyoró parfé', 'házi parfé recept'],
    ingredients: ['150 g mogyorókrém', '100 g tejcsokoládé', '4 tojás', '80 g cukor', '300 ml tejszín'],
    steps: ['Olvasd fel a csokoládét.', 'Keverd bele a mogyorókrémet.', 'Verd fel a tojásokat a cukorral.', 'Verd kemény habbá a tejszínt.', 'Forgasd össze, fagyaszd.']
  },
  {
    id: 54, title: 'Nougat Parfé', slug: 'nougat-parfe',
    description: 'Mézes nugát, pirított mandula és fehér csokoládé egy krémes parfében. Egy falat Mediterráneum.',
    metaDescription: 'Nugát parfé recept pirított mandulával. Mézes nugát és fehér csokoládé krémes parfé — mediterrán desszert.',
    category: 'Parfé', difficulty: 'Haladó', time: '50 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['nugát parfé recept', 'mandulás parfé', 'mézes fagylalt', 'fehér csokoládé parfé', 'parfé recept'],
    ingredients: ['200 g nugát', '100 g fehér csokoládé', '100 g pirított mandula', '4 tojás', '300 ml tejszín', '80 g cukor'],
    steps: ['Olvasd fel a nugátot és fehér csokoládét.', 'Verd fel a tojásokat.', 'Verd habbá a tejszínt.', 'Forgasd össze, add hozzá a mandulát.', 'Fagyaszd.']
  },
  {
    id: 55, title: 'Profiteroles Fagylalt Töltés', slug: 'profiteroles-fagylalt-toltes',
    description: 'Mini éclairok és profiterolok vaníliás fagylalttal töltve, csokiszószban úszva. Francia cukrászat és olasz fagylalt tökéletes házassága.',
    metaDescription: 'Fagylaltos profiteroles recept. Mini éclairok vaníliás fagylalttal és forró csokoládéval — klasszikus francia-olasz desszert.',
    category: 'Különleges', difficulty: 'Haladó', time: '90 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['profiteroles recept', 'fagylaltos profiterole', 'éclaire fagylalt', 'francia desszert', 'vaníliás fagylalt desszert'],
    ingredients: ['250 g choux tészta', '500 ml vaníliás fagylalt', '200 g étcsokoládé', '200 ml tejszín', '50 g vaj'],
    steps: ['Süsd meg a choux tésztát.', 'Vágd félbe, töltsd meg fagylalttal.', 'Készíts csokiszószt.', 'Locsold rá a csokiszószt, azonnal tálald.']
  },
  {
    id: 56, title: 'Paris-Brest Fagylalt', slug: 'paris-brest-fagylalt',
    description: 'A kerékpáros klasszikus, fagylalt átgondolásban: pralinés mogyorófagylalt, krémes choux karikában. Elképesztő vendégváró.',
    metaDescription: 'Paris-Brest fagylalt recept pralinés mogyorókrémmel. Klasszikus francia tészta és olasz fagylalt találkozása.',
    category: 'Különleges', difficulty: 'Haladó', time: '120 perc', servings: 8,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['Paris-Brest recept', 'pralinés fagylalt', 'choux tészta fagylalt', 'mogyorós fagyi', 'francia desszert fagylalt'],
    ingredients: ['choux tészta', '500 ml pralinés mogyorós fagylalt', '200 g mogyoró pralin', 'porcukor', 'tejszínhab'],
    steps: ['Süsd meg a choux karikaformában.', 'Hűtsd le.', 'Vágd szét vízszintesen.', 'Töltsd meg fagylalttal.', 'Szórd meg pralinnal és porcukorral.']
  },
  {
    id: 57, title: 'Vacherin Desszert', slug: 'vacherin-desszert',
    description: 'Francia vacherin: ropogós meringue, gazdag fagylalt és friss gyümölcs három rétegben. Az elegáns vendégváró.',
    metaDescription: 'Vacherin desszert recept meringuevel és fagylalttal. Francia elegáns desszert — merignue, fagylalt és gyümölcs rétegekben.',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['vacherin recept', 'meringue fagylalt', 'francia fagylalt desszert', 'tojásfehérje fagylalt', 'elegáns fagylalt'],
    ingredients: ['4 tojásfehérje', '200 g cukor', '500 ml fagylalt (eper és vanília)', '200 g bogyós gyümölcs', 'tejszínhab'],
    steps: ['Készíts meringue korongokat 100°C-on 2 óráig.', 'Hűtsd le teljesen.', 'Gombócolj fagylaltot a meringue-re.', 'Borítsd be tejszínhabbal.', 'Díszítsd gyümölcsökkel, tálald azonnal.']
  },
  {
    id: 58, title: 'Affogato', slug: 'affogato',
    description: 'Az olasz kávézók tíz perc alatt elkészíthető legendás desszertje: forró espresso vaníliás fagylalt gombócra öntve. Egyszerűség maximuma.',
    metaDescription: 'Affogato recept — espresso vaníliás fagylalton. Az olasz kávéház klasszikus 5 perces fagylalt desszertje.',
    category: 'Különleges', difficulty: 'Könnyű', time: '5 perc', servings: 2,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['affogato recept', 'kávés fagylalt', 'espresso fagylalt', 'olasz kávézó desszert', 'gyors fagylalt desszert'],
    ingredients: ['2 gombóc prémium vaníliás gelato', '2 adag forró espresso', 'Amaretto likőr (opcionális)', 'pirított mandulalapok'],
    steps: ['Tegyél 1-1 gombóc fagylaltot 2 kis pohárba.', 'Süss friss espresso-t.', 'Öntsd rá azonnal a forró espresso-t.', 'Tálald azonnal pirított mandulával és amarettóval.']
  },
  {
    id: 59, title: 'Granita al Caffè', slug: 'granita-al-caffe',
    description: 'Szicíliai reggeli kultúriális élmény: kávé granita tejszínhabbal és brioche-al. Palermói kávézók utcai büszkeségüknek tartják.',
    metaDescription: 'Granita al caffè recept szicíliai módra. Kávé granita tejszínhabbal — reggeli szicíliai café kultúra.',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['kávé granita', 'caffè granita', 'szicíliai granita', 'kávés fagylalt recept', 'olasz kávé desszert'],
    ingredients: ['400 ml erős eszpresszó kávé', '80 g cukor', 'tejszínhab (tálaláshoz)', 'brioche (tálaláshoz)'],
    steps: ['Főzz erős kávét.', 'Adj hozzá cukrot, keverd el.', 'Hűtsd le, öntsd sekély tepsibe.', 'Kaparj fel villával 2-3 óráig.', 'Tálald tejszínhabbal és brioche-val.']
  },
  {
    id: 60, title: 'Spaghetti Fagylalt', slug: 'spaghetti-fagylalt',
    description: 'A gyerekek és felnőttek kedvence: spagetti formájúra préselt epres és vaníliás fagylalt tejszínhab és epres szósz szőnyegén.',
    metaDescription: 'Spaghetti fagylalt recept házilag. Spagetti formájú eprés és vaníliás fagylalt — gyerekek kedvence itthon.',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: true,
    keywords: ['spaghetti fagylalt', 'spagetti fagyit', 'fagylalt dekoráció', 'gyerek fagylalt recept', 'kreatív fagyi'],
    ingredients: ['500 ml vaníliás fagylalt', '200 g eper', '50 g porcukor', 'tejszínhab', 'fehér csokoládé reszelve'],
    steps: ['Turmixold az epret a porcukorral epres szósszá.', 'Öntsd a tányérra a tejszínhabot.', 'Nyomj a vaníliás fagylaltot krumplinyomón át spagetti formában a tejszínre.', 'Öntsd rá az epres szószt.', 'Szórd meg fehér csokoládé reszelékkel.']
  },
  // 61-72: Fagylaltos desszertek
  {
    id: 61, title: 'Fagylalt Sandwich', slug: 'fagylalt-sandwich',
    description: 'Puha csokoládés brownie-tészta korongok közé préselt vaníliás fagylalt. Az ikonikus amerikai street food édessége.',
    metaDescription: 'Fagylalt sandwich recept brownie-val. Puha csokis korongok közé préselt fagylalt — az igazi american fagylalt szendvics.',
    category: 'Különleges', difficulty: 'Közepes', time: '45 perc', servings: 8,
    image: '/images/recipe-3.png', hasVideo: true,
    keywords: ['fagylalt szendvics recept', 'ice cream sandwich', 'brownie fagylalt', 'csokoládé fagylalt szendvics', 'fagylalt desszert'],
    ingredients: ['250 g csokoládés tészta (brownie)', '500 ml vaníliás fagylalt', '100 g étcsokoládé'], 
    steps: ['Süss lapos brownie lapokat.', 'Hűtsd le teljesen.', 'Gombócolj fagylaltot az egyik lapra.', 'Nyomj rá a másik lapot.', 'Fagyaszd be 1 óráig.', 'Szeleteld és tálald.']
  },
  {
    id: 62, title: 'Fagylalt Torta', slug: 'fagylalt-torta',
    description: 'Több réteg különböző fagylalt, morzsás alap és gyümölcsös tükörglazúr. Tökéletes születésnapi torta nyáron.',
    metaDescription: 'Fagylalt torta recept házilag. Többrétegű fagylalt torta gyümölcsös glazúrral — nyári születésnapi torta.',
    category: 'Különleges', difficulty: 'Haladó', time: '90 perc', servings: 12,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['fagylalt torta recept', 'jégkrém torta', 'születésnapi fagylalt torta', 'réteges fagyi', 'nyári torta'],
    ingredients: ['200 g keksz alap', '500 ml csokis fagylalt', '500 ml vaníliás fagylalt', '500 ml epres fagylalt', '200 ml tejszín', 'gyümölcsök díszítésre'],
    steps: ['Készíts keksz alapot formában.', 'Fagyaszd 30 percig.', 'Töltsd rá a csokis réteget.', 'Fagyaszd 30 percig.', 'Töltsd rá a vaníliásat és eprest is.', 'Fagyaszd éjszakán át.', 'Díszítsd gyümölcsökkel.']
  },
  {
    id: 63, title: 'Mochi Fagylalt', slug: 'mochi-fagylalt',
    description: 'Japán glutinous rizstészta gömböcök mini fagylalt töltéssel. Ragacsos, krémes és imádnivalóan aprók.',
    metaDescription: 'Mochi fagylalt recept házilag. Japán rizstészta gömböc fagylalt töltelékkel — egzotikus és imádnivaló desszert.',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 12,
    image: '/images/recipe-8.png', hasVideo: true,
    keywords: ['mochi fagylalt recept', 'japán fagylalt', 'rizstészta fagyi', 'mochi recept', 'japán édesség'],
    ingredients: ['200 g glutinous rizsliszt (mochi-ko)', '250 ml víz', '80 g cukor', 'étkezési keményítő', '500 ml tetszőleges fagylalt'],
    steps: ['Gombócolj kis fagylalt golyókat, fagyaszd be.', 'Főzd meg a mochi tésztát mikróban 3 percig.', 'Nyújtsd ki a porcukorba mártott tésztát.', 'Vágj köröket, csomagold bele a fagylalt golyókat.', 'Zárj be és fagyaszd.']
  },
  {
    id: 64, title: 'Fagylalt Rollok', slug: 'fagylalt-rollok',
    description: 'Thai street food fagylalt technikával: hűtött marble lapon gyorsan kikevert és felrollt fagylalt. Vizuálisan lenyűgöző.',
    metaDescription: 'Fagylalt rollok recept thai technikával. Keveréssel formázott felrollt fagylalt — thai street food stílus.',
    category: 'Különleges', difficulty: 'Haladó', time: '30 perc', servings: 2,
    image: '/images/recipe-2.png', hasVideo: true,
    keywords: ['fagylalt roll', 'thai fagylalt recept', 'rolled ice cream', 'stir fried ice cream', 'thai street food fagyi'],
    ingredients: ['400 ml tejszín', '200 ml tej', '80 g cukor', '1 tk vanília', 'feltétek: eper, csoki, oreo'],
    steps: ['Keverd össze a fagylalt alapot.', 'Öntsd jégzselatinra vagy nagyon hideg lapos tepsibe.', 'Kapard és keverje össze spatulával.', 'Nyújtsd ki vékony réteggé.', 'Rollold fel spatulával és tálald.']
  },
  {
    id: 65, title: 'Fagylalt Waffles', slug: 'fagylalt-waffles',
    description: 'Ropogós gofri tálban tálalt prémium fagylalt. A hideg és meleg, ropogós és krémes kontrasztja felülmúlhatatlan.',
    metaDescription: 'Fagylalt waffles recept ropogós gofri tálban. Meleg gofri és krémes fagylalt — a kontraszt desszertje.',
    category: 'Különleges', difficulty: 'Közepes', time: '20 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['fagylalt waffles', 'gofri fagylalt recept', 'meleg gofri fagylalttal', 'fagylalt tál', 'waffle fagyi'],
    ingredients: ['4 belga gofri', '8 gombóc kedvenc fagylalt', 'karamell szósz', 'tejszínhab', 'gyümölcsök'],
    steps: ['Süss ropogósra gofrikat.', 'Hajlítsd tálforma alá (azonnal, amíg meleg).', 'Tölts bele 2 gombóc fagylaltot.', 'Locsold meg szósszal.', 'Tálald azonnal.']
  },
  {
    id: 66, title: 'Dondurma Nyúló Fagylalt', slug: 'dondurma-nyulo-fagylalt',
    description: 'Török dondurma — salep lisztjával és masztix gyantával készített ellenállóan rugalmas fagylalt. Egy kanalba húz és nem esik le!',
    metaDescription: 'Dondurma nyúló fagylalt recept salep liszttel. Török rugalmas fagylalt — nem esik le a kanalról sem!',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['dondurma recept', 'nyúló fagylalt', 'török fagylalt recept', 'salep fagylalt', 'rugalmas fagyi'],
    ingredients: ['500 ml teljes tej', '100 ml tejszín', '150 g cukor', '1 ek salep liszt', '1/2 tk masztix gyanta', '1 tk rózsa víz'],
    steps: ['Keverd el a salep lisztet tejben.', 'Melegítsd fel az összes hozzávalót.', 'Főzd 10 percig folyamatosan keverve.', 'Hűtsd le, fagylaltozd le.', 'Nyújtsd ki és hajtogasd meg többször.']
  },
  {
    id: 67, title: 'Fagylalt Brownie Sundae', slug: 'fagylalt-brownie-sundae',
    description: 'Meleg brownie, hideg fagylalt, forró csokoládé szósz, tejszínhab és ropogós mogyoró. A tökéletes egyensúly desszertekben.',
    metaDescription: 'Fagylalt brownie sundae recept. Meleg brownie, hideg fagylalt és csokoládé szósz — a desszertek csúcsa.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['brownie sundae', 'brownie fagylalt recept', 'sundae desszert', 'csokis brownie fagyi', 'desszert tál recept'],
    ingredients: ['6 szelet meleg brownie', '12 gombóc vaníliás fagylalt', '150 ml forró csokoládé szósz', 'tejszínhab', '100 g pörkölt mogyoró'],
    steps: ['Süss friss brownie-t.', 'Tálald melegen.', 'Gombócolj rá fagylaltot.', 'Öntd rá a forró csokit.', 'Tejszínhab és mogyoró a végén.']
  },
  {
    id: 68, title: 'Fagylalt Tacos', slug: 'fagylalt-tacos',
    description: 'Kis édestészta tacos kosarak különböző fagylalt ízekkel, szósszal és roppanós szórással töltve. Egy különleges parti desszert.',
    metaDescription: 'Fagylalt tacos recept édestészta kosárban. Szórakoztató parti desszert különböző ízekkel töltve.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 8,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['fagylalt tacos', 'fagylalt kosár', 'parti desszert recept', 'kreatív fagyi', 'taco fagylalt'],
    ingredients: ['12 mini tacos kosár (édes)', '12 gombóc különböző fagylalt', 'karamell szósz', 'epres szósz', 'pörkölt kókusz', 'morzsolt oreo'],
    steps: ['Vásárolj vagy süss mini édes kosarakat.', 'Tegyél minden kosárba 1 gombóc fagylaltot.', 'Locsold meg szósszal.', 'Szórd meg a feltétekkel.', 'Azonnal tálald.']
  },
  {
    id: 69, title: 'Tömött Tölcsér', slug: 'tomott-tolcser',
    description: 'Csokoládéval bevont ropogós tölcsér, amelynek alja is tele van töltve mogyorókrémmel. A meglepetés az utolsó falatban.',
    metaDescription: 'Töltött csokis tölcsér fagylalt recept. Mogyorókrémmel töltött csokoládés tölcsér — a meglepetés az aljában rejlik.',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['tölcsér fagylalt', 'csokis tölcsér', 'mogyorókrémes fagyi', 'töltött tölcsér', 'fagylalt tölcsér recept'],
    ingredients: ['4 csokis gofritölcsér', '1 üveg mogyorókrém', '8 gombóc kedvenc fagylalt', '100 g olvasztott csokoládé'],
    steps: ['Mártsd be a tölcsérek szélét az olvasztott csokoládéba.', 'Töltsd a tölcsérek aljába mogyorókrémet.', 'Gombócolj bele fagylaltot.', 'Azonnal tálald.']
  },
  {
    id: 70, title: 'Fagylalt Float', slug: 'fagylalt-float',
    description: 'A retró amerikaikat idéző jégkrémes szóda: vaníliás fagylalt gombóc gyöngyöző limonadéban vagy gyömbérsörben. Csodás nyári ital.',
    metaDescription: 'Fagylalt float recept vaníliás fagylalttal. Gyöngyöző szódában úszó fagylalt — retró amerikai summer drink.',
    category: 'Különleges', difficulty: 'Könnyű', time: '5 perc', servings: 2,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['fagylalt float', 'jégkrémes szóda', 'vaníliás fagylalt ital', 'retró fagylalt', 'nyári ital recept'],
    ingredients: ['2 gombóc vaníliás fagylalt', '500 ml gyöngyöző limonadé', 'citrom szelet', 'szívószál'],
    steps: ['Tölts a pohárba jégkockákat és limonadét.', 'Tegyél bele 1 gombóc fagylaltot.', 'Díszítsd citromszelettel és szívószállal.', 'Azonnal tálald.']
  },
  {
    id: 71, title: 'Fagylalt Terrine', slug: 'fagylalt-terrine',
    description: 'Szép rétegekben préselt fagylalt tégla, amelyet szeletelve tálalnak. Elegáns, dekoratív és előre elkészíthető vendégváró.',
    metaDescription: 'Fagylalt terrine recept rétegesen. Elegáns, szeletelhető fagylalt tégla — tökéletes vendégváró desszert.',
    category: 'Különleges', difficulty: 'Közepes', time: '20 perc', servings: 10,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['fagylalt terrine', 'fagylalt tégla recept', 'réteges fagylalt', 'elegáns fagylalt desszert', 'vendégváró fagyi'],
    ingredients: ['500 ml vaníliás fagylalt', '500 ml csokis fagylalt', '500 ml pisztáciás fagylalt', 'wafer lapok'],
    steps: ['Bélelj ki terrine formát sütőpapírral.', 'Töltsd bele a vaníliást, simítsd el.', 'Tegyél rá wafer lapot.', 'Töltsd rá a csokist.', 'Layerezd a pisztáciást is.', 'Fagyaszd 6 óráig, szeleteld.']
  },
  {
    id: 72, title: 'Mini Fagylalt Donut', slug: 'mini-fagylalt-donut',
    description: 'Sütőben sült mini donutok, amelyeket fagyasztás előtt fagylaltba mártunk és porcukorral szórunk. Instagrammozó desszert.',
    metaDescription: 'Mini fagylalt donut recept. Kis fánkok csokoládéba mártva fagylalttal — látványos és könnyű desszert.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 12,
    image: '/images/recipe-3.png', hasVideo: true,
    keywords: ['fagylalt donut', 'fánk recept fagylalttal', 'mini donut fagyi', 'édes fánk recept', 'donut desszert'],
    ingredients: ['mini donut tészta', '200 g étcsokoládé', '4 gombóc fagylalt', 'porcukor', 'szórókészletek'],
    steps: ['Süss mini donutokat.', 'Hűtsd le.', 'Mártsd csokoládéba.', 'Helyezz rájuk kis gombóc fagylaltot.', 'Szórd meg porcukorral.']
  },
  // 73-84: Szezonális és ünnepi
  {
    id: 73, title: 'Karácsonyi Fahéjas Almás Fagylalt', slug: 'karacsonyi-fahejjas-almas-fagylalt',
    description: 'Forró alma pite ízét idéző fahéjas-almás fagylalt. December előtt megkívánható, karácsonyra is tökéletes ajándék.',
    metaDescription: 'Karácsonyi almás fahéjas fagylalt recept. Forró alma pite ízei fagylaltban — ünnepi fagyi recept.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['karácsonyi fagylalt', 'almás fahéjas fagyi', 'ünnepi fagylalt recept', 'almás recept', 'téli fagylalt'],
    ingredients: ['500 g alma', '1 tk fahéj', '1/4 tk szerecsendió', '500 ml tejszín', '4 tojássárgája', '130 g barna cukor', '2 ek rum'],
    steps: ['Süss meg szeletelt almákat barnacukorral, fahéjjal.', 'Turmixold pürévé.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze, add hozzá a rumot.', 'Fagylaltozd le.']
  },
  {
    id: 74, title: 'Húsvéti Tojás Fagylalt', slug: 'husveti-tojas-fagylalt',
    description: 'Húsvéti csokoládé tojás ihletésű praliné fagylalt — mandulás-tejcsokoládés alap, apróra tört praliné tojásokkal.',
    metaDescription: 'Húsvéti csokoládé tojás fagylalt recept. Praliné töltött csokitojás ihletésű fagyi — ünnepi édes meglepetés.',
    category: 'Különleges', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['húsvéti fagylalt', 'csokoládé tojás fagyi', 'praliné fagylalt recept', 'ünnepi fagyi', 'húsvét édesség'],
    ingredients: ['200 g húsvéti csokoládé tojás', '500 ml tejszín', '4 tojássárgája', '80 g cukor', '100 ml tej'],
    steps: ['Törj szét felét a tojásoknak és olvasd fel.', 'Készíts tejszínes crème anglaise-t.', 'Keverd bele az olvasztott csokoládét.', 'Fagylaltozd le.', 'Az utolsó percben add hozzá az apróra tört maradék tojásokat.']
  },
  {
    id: 75, title: 'Valentínos Rózsa Sorbet', slug: 'valentinos-rozsa-sorbet',
    description: 'Rózsa sziromból desztillált rózsavízzel és málnával készített romantikus sorbet. Valentín-napra, évfordulóra vagy csak mert megérdemled.',
    metaDescription: 'Rózsa sorbet recept valentínnapra. Rózsavízből és málnából — romantikus, elegáns fagylalt különleges alkalmakra.',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['rózsa sorbet', 'valentínnapi fagylalt', 'málnás rózsa fagyi', 'rózsavizes fagylalt', 'romantikus desszert'],
    ingredients: ['400 g málna', '150 g cukor', '100 ml víz', '2 ek rózsavíz', '1 ek citromlé', 'friss rózsa szirom díszítésre'],
    steps: ['Főzz cukorszirupot.', 'Turmixold össze a málnával és rózsavízzel.', 'Szűrd le a magokat.', 'Fagylaltozd le gépben.', 'Tálaláskor díszítsd rózsa szirmokkal.']
  },
  {
    id: 76, title: 'Nyár Végi Szüret Fagylalt', slug: 'nyar-vegi-szuret-fagylalt',
    description: 'Szezonális végső gyümölcsszüret: barack, szőlő és füge fagylalt rétegek egymás fölött. Az ősz legelső napjára.',
    metaDescription: 'Szüret fagylalt recept barackkal, szőlővel és fügével. Őszi gyümölcsök fagylaltban — szezonális gyümölcsfagyi.',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '45 perc', servings: 8,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['szüreti fagylalt', 'őszi fagylalt recept', 'füge fagylalt', 'szőlős fagyi', 'szezonális fagylalt'],
    ingredients: ['200 g barack', '200 g szőlő', '200 g friss füge', '500 ml tejszín', '4 tojássárgája', '130 g cukor'],
    steps: ['Pürésítsd külön mindhárom gyümölcsöt a cukorral.', 'Készíts tejszínes crème anglaise-t.', 'Oszd el háromba, keverj minden harmadhoz más gyümölcsöt.', 'Fagylaltozd le egymás után.', 'Tegyed rétegesen formába.']
  },
  {
    id: 77, title: 'Halloweeni Sütőtök Fagylalt', slug: 'halloweeni-sutotok-fagylalt',
    description: 'Halloween témaként, de egész ősszel tökéletes: sütőtök és fűszerkeverék vaníliáshéj-süteményes fagylalt.',
    metaDescription: 'Sütőtök fagylalt recept őszi fűszerekkel. Halloween és ősz témavers fagylalt — sütőtökös fűszeres fagyi.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['sütőtök fagylalt', 'halloween fagyi', 'őszi fagylalt recept', 'tökös fagyi', 'fűszeres őszi fagylalt'],
    ingredients: ['300 g sütőtök püré', '500 ml tejszín', '4 tojássárgája', '120 g cukor', '1 tk fahéj', '1/2 tk gyömbér', '1/4 tk szegfűbors', '1/4 tk szerecsendió'],
    steps: ['Sütőben süss meg sütőtök negyedeket.', 'Turmixold pürévé.', 'Készíts fűszeres crème anglaise-t.', 'Keverd össze a tök pürével.', 'Fagylaltozd le.']
  },
  {
    id: 78, title: 'Szilveszteri Pezsgős Sorbet', slug: 'szilveszteri-pezsgos-sorbet',
    description: 'Pezsgő és citrom kombinációja az újév köszöntésére. Aperitifként és desszertként egyaránt tálalható.',
    metaDescription: 'Pezsgős sorbet recept szilveszterre. Pezsgő és citrom fagyizva — elegáns újévi aperitif sorbet.',
    category: 'Különleges', difficulty: 'Közepes', time: '20 perc', servings: 8,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['pezsgős sorbet', 'szilveszteri fagylalt', 'pezsgős fagyi recept', 'újévi sorbet', 'alkoholos sorbet'],
    ingredients: ['400 ml brut pezsgő', '150 g cukor', '100 ml víz', '2 citrom leve és héja', '2 ek glükózszirup'],
    steps: ['Főzz citromos cukorszirupot.', 'Hűtsd le teljesen.', 'Add hozzá a pezsgőt.', 'Fagylaltozd le gépben.']
  },
  {
    id: 79, title: 'Anyák Napjára Rózsa-Eper Parfé', slug: 'anyak-napjara-rozsa-eper-parfe',
    description: 'Édesanyádnak kínált parfé: eperből és rózsaesszenciából készített lágy, elegáns és fenséges. A legjobb ajándék.',
    metaDescription: 'Rózsa eper parfé anyák napjára. Romantikus, elegáns eprés parfé rózsával — tökéletes ünnepi desszert.',
    category: 'Parfé', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['anyák napi desszert', 'eprés rózsa parfé', 'ünnepi parfé recept', 'rózsa parfé', 'elegáns fagylalt'],
    ingredients: ['400 g eper', '300 ml tejszín', '3 tojásfehérje', '120 g cukor', '2 ek rózsaesszencia', 'friss rózsa szirmok'],
    steps: ['Turmixold az epret.', 'Főzz cukorszirupot.', 'Verd fel a tojásfehérjéket.', 'Verd habbá a tejszínt.', 'Adj hozzá epermasszát és rózsaesszenciát.', 'Forgasd össze, fagyaszd.']
  },
  {
    id: 80, title: 'Gyermeknapi Szivárványfagylalt', slug: 'gyermeknapi-szivarvany-fagylalt',
    description: 'Természetes ételszínezékkel készített szivárvány rétegű fagylalt gyerekeknek. Gyönyörű, természetes és mókás.',
    metaDescription: 'Szivárvány fagylalt recept természetes színezékekkel. Gyermeknapi különleges színes fagyi recept gyerekeknek.',
    category: 'Gyümölcs', difficulty: 'Haladó', time: '90 perc', servings: 8,
    image: '/images/recipe-2.png', hasVideo: true,
    keywords: ['szivárványos fagylalt', 'gyerekek fagylalt recept', 'természetes ételszínező', 'gyermeknapi fagyi', 'színes fagylalt'],
    ingredients: ['500 ml vaníliás fagylalt alap', 'pirospaprika (piros)', 'kurkuma (sárga)', 'spenót por (zöld)', 'áfonya por (kék-lila)', 'répa (narancs)', 'cékla (lila)'],
    steps: ['Készíts vaníliás alapot.', 'Oszd 6 részre.', 'Adj természetes ételszínezéket mindegyikhez.', 'Tegyed rétegesen formába.', 'Fagyaszd 4+ óráig.']
  },
  {
    id: 81, title: 'Szülinapi Sprinkle Fagyi', slug: 'szulinapi-sprinkle-fagyi',
    description: 'Születésnapra tervezett funfetti-stílusú vaníliás fagylalt rengeteg színes sprinkle-lel. Vidám, szórakoztató és finom.',
    metaDescription: 'Születésnapi funfetti fagylalt recept sprinkle-lel. Vidám, színes vaníliás fagyi születésnapra.',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['születésnapi fagylalt', 'funfetti fagyi', 'sprinkles fagylalt', 'party fagylalt recept', 'szülinapi fagyi'],
    ingredients: ['500 ml vaníliás fagylalt alap', '100 g színes cukor sprinkle', 'torta gyertya', 'tejszínhab'],
    steps: ['Készíts vaníliás fagylalt alapot.', 'Az utolsó percben keverj bele sprinkle-t.', 'Tedd formába.', 'Szúrj bele gyertyákat.', 'Tálaláskor díszítsd tejszínhabbal és sprinkle-lel.']
  },
  {
    id: 82, title: 'Zöldborsó Menta Fagylalt', slug: 'zoldborsó-menta-fagylalt',
    description: 'A tavaszi kert hangulatát hozó meglepő fagylalt: fagyasztott zöldborsóból és mentából. Krémes, friss és váratlanul finom.',
    metaDescription: 'Zöldborsó menta fagylalt recept. Meglepő tavaszi fagyi fagyasztott borsóból — krémes és frissítő.',
    category: 'Különleges', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['zöldborsó fagylalt', 'menta fagyi recept', 'különleges fagylalt', 'zöldséges fagyi', 'tavaszi fagylalt'],
    ingredients: ['300 g fagyasztott zöldborsó', '200 ml kókusztej', '3 ek méz', '1 csokor menta', '1 lime leve', 'csipet só'],
    steps: ['Főzd meg a borsót.', 'Turmixold el az összes hozzávalóval.', 'Szűrd le.', 'Fagylaltozd le gépben.']
  },
  {
    id: 83, title: 'Paprika Eper Sorbet', slug: 'paprika-eper-sorbet',
    description: 'Friss piros paprika és eper szokatlan kombinációja — édes, frissítő és halkan fűszeres. Felkelti az érdeklődést minden asztalnál.',
    metaDescription: 'Paprika eper sorbet recept. Szokatlan édes-paprikás kombináció — különleges gasztronómiás fagylalt.',
    category: 'Különleges', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['paprikás fagylalt', 'eper paprika sorbet', 'különleges sorbet', 'gasztronómiás fagyi', 'zöldség gyümölcs fagylalt'],
    ingredients: ['2 piros paprika', '300 g eper', '150 g cukor', '100 ml víz', '2 ek citromlé'],
    steps: ['Süsd meg a paprikát és hámozd meg.', 'Turmixold össze az eperrel.', 'Add hozzá a szirupot.', 'Fagylaltozd le.']
  },
  {
    id: 84, title: 'Karácsonyi Fahéjas Forralt Bor Fagylalt', slug: 'karacsonyi-forralt-bor-fagylalt',
    description: 'Vörös bor, fahéj, szegfűszeg, csillagánizs és narancs – forralt bor minden íze fagylaltban befagyasztva.',
    metaDescription: 'Forralt bor fagylalt recept karácsonyra. Vörös boros fűszeres karácsonyi fagyi — ünnepi alkoholos sorbet.',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['forralt bor fagylalt', 'karácsonyi fagyi recept', 'boros sorbet', 'téli fagylalt recept', 'ünnepi alkoholos fagyi'],
    ingredients: ['500 ml vörös bor', '150 g cukor', '1 rúd fahéj', '3 db szegfűszeg', '2 csillagánizs', '1 narancs héja'],
    steps: ['Forrald össze a bort a fűszerekkel 10 percig.', 'Add hozzá a cukrot, szűrd le.', 'Hűtsd le.', 'Fagylaltozd le gépben.']
  },
  // 85-96: Egészség-tudatos és különleges
  {
    id: 85, title: 'Goji Bogyós Szuperélelmiszer Fagylalt', slug: 'goji-bogyos-szuperelelmiszer-fagylalt',
    description: 'Goji bogyó, chia mag és açaí por dúsítja ezt az antioxidáns-bomba fagyit. Egészséges és élénk piros-lila.',
    metaDescription: 'Goji bogyós szuperélelmiszer fagylalt recept. Antioxidáns-gazdag vegán fagyi goji bogyóval és açaí-val.',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['goji bogyós fagylalt', 'szuperélelmiszer fagyi', 'egészséges fagylalt recept', 'açaí fagyi', 'antioxidáns fagylalt'],
    ingredients: ['100 g goji bogyó (áztatva)', '1 ek açaí por', '400 ml mandulattej', '3 ek méz', '1 ek chia mag', '1 tk vanília'],
    steps: ['Áztatsd be a goji bogyót 30 percre.', 'Turmixold össze az összes hozzávalóval.', 'Fagylaltozd le gépben.']
  },
  {
    id: 86, title: 'Spirulina Menta Fagylalt', slug: 'spirulina-menta-fagylalt',
    description: 'Élénk türkizkék spirulina és friss menta vegán fagylalt. Tele fehérjével és klorofillal — a legegészségesebb fagyi.',
    metaDescription: 'Spirulina menta vegán fagylalt recept. Fehérjedús, kék-zöld egészséges fagyi spirulinával és friss mentával.',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['spirulina fagylalt', 'kék fagyi recept', 'egészséges vegán fagyi', 'zöld fagylalt', 'szuperélelmiszer recept'],
    ingredients: ['2 ek spirulina por', '400 ml kókusztej', '1 csokor menta', '3 ek agavé', '1 lime leve'],
    steps: ['Turmixold össze az összes hozzávalót.', 'Kóstold és állítsd be az édességet.', 'Fagylaltozd le gépben.']
  },
  {
    id: 87, title: 'Kollagén-Dúsított Eper Fagylalt', slug: 'kollagen-dusitott-eper-fagylalt',
    description: 'Kollagén porral dúsított epres joghurt fagylalt — szépítő fagyi, amit minden nap ehetsz. Alak és ízlés kedvéért.',
    metaDescription: 'Kollagén dúsított eprés fagylalt recept. Szépítő kollagén porral és görög joghurttal — beauty fagylalt.',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['kollagénes fagylalt', 'szépítő fagyi', 'egészséges fagylalt', 'görög joghurt fagyi', 'kollagén recept'],
    ingredients: ['400 g görög joghurt', '200 g eper', '2 adagos kollagén por', '3 ek méz', '1 tk vanília'],
    steps: ['Turmixold össze az epret.', 'Keverd össze a joghurttal, kollagénnal és mézzel.', 'Fagylaltozd le gépben.']
  },
  {
    id: 88, title: 'Protein Csoki Fagylalt', slug: 'protein-csoki-fagylalt',
    description: 'Edzők kedvence: fehérjeporos csokoládé fagylalt, amely édesszájúaknak és sportolóknak egyszerre tökéletes.',
    metaDescription: 'Fehérjeporos csokoládé fagylalt recept. Magas fehérjetartalmú fagyi sportolóknak — protein fagylalt.',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '10 perc', servings: 3,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['protein fagylalt', 'fehérje fagyi', 'sportos fagylalt recept', 'csokoládé protein fagyi', 'edzős recept'],
    ingredients: ['2 adag csokoládés fehérjepor', '400 ml mandulattej', '1 ek kakaópor', '2 ek mogyorókrém', '1 fagyasztott banán'],
    steps: ['Turmixold össze az összes hozzávalót.', 'Fagylaltozd le gépben vagy fagyaszd meg.']
  },
  {
    id: 89, title: 'Kurkumás Arany Fagylalt', slug: 'kurkumas-arany-fagylalt',
    description: 'Kurkumás "golden milk" ihlette fagylalt — anti-inflammatórikus fűszerek, kókusztej és méz. Kicsit gyógyfüves, teljesen finom.',
    metaDescription: 'Kurkumás golden milk fagylalt recept. Anti-inflammatórikus fűszeres vegán fagylalt — arany fagyi.',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['kurkumás fagylalt', 'golden milk fagyi', 'anti-inflammatórikus fagylalt', 'gyógyerejű fagyi', 'arany fagylalt recept'],
    ingredients: ['400 ml kókusztej', '1 tk kurkuma', '1/2 tk fahéj', '1/4 tk gyömbér', 'fekete bors', '3 ek méz', '1 ek kókuszolaj'],
    steps: ['Melegítsd fel a kókusztejet a fűszerekkel.', 'Add hozzá a mézet.', 'Hűtsd le.', 'Fagylaltozd le gépben.']
  },
  {
    id: 90, title: 'Sáfránys Rózsa Perzsa Fagylalt', slug: 'safranyos-rozsa-perzsa-fagylalt',
    description: 'Bastani sonnati — az iráni kézműves fagylalt, amelyet sáfrány, rózsa és pisztácia tesz teljessé. Egy utazás Teheránba minden falatban.',
    metaDescription: 'Perzsa sáfránys fagylalt recept. Iráni bastani sonnati sáfránnyal, rózsavízzel és pisztáciával.',
    category: 'Különleges', difficulty: 'Haladó', time: '50 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['sáfránys fagylalt', 'perzsa fagyi recept', 'rózsa fagylalt', 'iráni fagylalt', 'sáfrán fagyi'],
    ingredients: ['1/4 tk sáfrány', '2 ek meleg víz', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '130 g cukor', '2 ek rózsavíz', '100 g pisztácia'],
    steps: ['Áztatsd a sáfrányt meleg vízben.', 'Készíts tejszínes crème anglaise-t.', 'Add hozzá a sáfránt és a rózsavizet.', 'Hűtsd le.', 'Fagylaltozd le.', 'Az utolsó percben add hozzá a pisztáciát.']
  },
  {
    id: 91, title: 'Lavenderes Mézes Fagylalt', slug: 'lavenderes-mezes-fagylalt',
    description: 'Provence-i levendula és akácméz prémium párosítása. Virágos, édes és krémes — nagyon divatos és nagyon finom.',
    metaDescription: 'Levendulás mézes fagylalt recept. Provence-i levendula és prémium méz találkozása — virágos krémes fagyi.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['levendulás fagylalt', 'mézes fagyi', 'provence-i fagylalt recept', 'virágos fagyi', 'levendula fagylalt recept'],
    ingredients: ['2 ek ételminőségű levendula', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '100 g akácméz', '60 g cukor'],
    steps: ['Infundáld a levendulát a meleg tejbe 20 percig.', 'Szűrd le.', 'Készíts mézes crème anglaise-t.', 'Hűtsd le és fagylaltozd le.']
  },
  {
    id: 92, title: 'Earl Grey Tea Fagylalt', slug: 'earl-grey-tea-fagylalt',
    description: 'Az elegáns bergamot-aromájú Earl Grey tea fagylaltban — a délutáni teázás és a fagylaltozás találkozása.',
    metaDescription: 'Earl Grey tea fagylalt recept. Bergamotos tea infúzióból készített krémes fagylalt — tea lovers kedvence.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['earl grey fagylalt', 'teas fagyi recept', 'bergamotos fagylalt', 'teavélemény fagyi', 'különleges fagylalt'],
    ingredients: ['3 Earl Grey teás zacskó', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '120 g cukor', '1 tk vanília'],
    steps: ['Áztatsd a teát forró tejbe 15 percig.', 'Nyomd ki és szűrd le.', 'Készíts crème anglaise-t.', 'Hűtsd le és fagylaltozd le.']
  },
  {
    id: 93, title: 'Banános Caipirinha Sorbet', slug: 'bananos-caipirinha-sorbet',
    description: 'Érett banán, cachaça és friss lime — a brazil koktél fagylaltban befagyasztva. Felnőtt szabadidős desszert.',
    metaDescription: 'Banános caipirinha sorbet recept. Brazil stílusú alkoholos fagylalt cachaçával — felnőtt nyári desszert.',
    category: 'Különleges', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['caipirinha fagylalt', 'banános alkoholos fagyi', 'brazil sorbet', 'lime sorbet alkohollal', 'felnőtt fagylalt recept'],
    ingredients: ['4 érett banán', '2 lime leve és héja', '3 ek cachaça', '100 g cukor', '100 ml víz'],
    steps: ['Főzz lime-os cukorszirupot.', 'Turmixold össze a banánnal és a cachaçával.', 'Fagylaltozd le.']
  },
  {
    id: 94, title: 'Tahini-Datolyás Fagylalt', slug: 'tahini-datoly-fagylalt',
    description: 'Közel-keleti ízek találkozása: szezámpaszta (tahini) és datolya természetes édesítőben. Vegán, gluténmentes és zseniális.',
    metaDescription: 'Tahini datolyás vegán fagylalt recept. Közel-keleti szezámpaszta és datolya — egzotikus vegán fagyi.',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['tahini fagylalt', 'datolyás fagyi', 'vegán közel-keleti fagylalt', 'szezámpasztás fagyi', 'egzotikus vegán recept'],
    ingredients: ['80 g tahini', '100 g medjool datolya (kimagozva)', '400 ml kókusztej', '2 ek méz', '1 tk vanília', 'szezámmagok szóráshoz'],
    steps: ['Áztasd a datolyát 15 percre meleg vízbe.', 'Turmixold össze az összes hozzávalóval.', 'Fagylaltozd le.', 'Szórd meg szezámmaggal tálaláskor.']
  },
  {
    id: 95, title: 'Medvehagymás Kecskesajt Fagylalt', slug: 'medvehagymás-kecskesajt-fagylalt',
    description: 'Gasztronómiás csúcsteljesítmény: friss medvehagyma és kecskesajt sósan-krémesen. Sajtok és bor mellé feltálalva elképesztő.',
    metaDescription: 'Medvehagymás kecskesajt fagylalt recept. Gasztronómiás sós-krémes sajtos fagyi — sajttálhoz tökéletes.',
    category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['sós fagylalt', 'sajtos fagyi recept', 'medvehagyma fagylalt', 'gasztronómiás fagylalt', 'kecskesajt fagyi'],
    ingredients: ['150 g friss kecskesajt', '50 g medvehagyma', '300 ml tejszín', '100 ml tejföl', '1 tk só', '1 tk citromlé', '1 ek cukor'],
    steps: ['Turmixold össze a medvehagymát.', 'Keverd össze a kecskesajttal és tejszínnel.', 'Adj hozzá sót, citromot, cukrot.', 'Fagylaltozd le.']
  },
  {
    id: 96, title: 'Whisky-Dió Fagylalt', slug: 'whisky-dio-fagylalt',
    description: 'Skót single malt whisky és pirított dió találkozása krémes tejszínfagylaltban. Az ősz és a komoly desszert.',
    metaDescription: 'Whisky dió fagylalt recept. Single malt whisky és pirított dióval — elegáns alkoholos fagylalt desszert.',
    category: 'Különleges', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['whisky fagylalt', 'diós fagyi recept', 'alkoholos fagylalt', 'skót fagyi', 'whiskey fagylalt recept'],
    ingredients: ['3 ek single malt whisky', '150 g pirított dió', '500 ml tejszín', '4 tojássárgája', '130 g barna cukor'],
    steps: ['Főzz karamellizált diót barna cukorral.', 'Hagyd kihűlni.', 'Készíts tejszínes crème anglaise-t.', 'Add hozzá a whiskyt.', 'Hűtsd le, fagylaltozd le.', 'Az utolsó percben add hozzá a diókat.']
  },
  // 97-111: Fagyizó specializációk
  {
    id: 97, title: 'Sötét Rum-Mazsola Fagylalt', slug: 'sotet-rum-mazsola-fagylalt',
    description: 'Sötét jamaicai rumban áztatott nagy mazsolás tejszínes fagylalt. Egyszerre nostalgikus és szofisztikált.',
    metaDescription: 'Rum mazsola fagylalt recept. Jamaicai rumban áztatott mazsolával krémes fagylalt — klasszikus alkoholos fagyi.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['rum mazsola fagylalt', 'mazsolás fagyi', 'alkoholos fagylalt recept', 'rumes fagyi', 'rum fagylalt'],
    ingredients: ['200 g nagy mazsola', '100 ml sötét rum', '500 ml tejszín', '4 tojássárgája', '120 g cukor', '1 vaníliarúd'],
    steps: ['Áztatsd a mazsolát a rumban legalább 2 napig.', 'Készíts vaníliás crème anglaise-t.', 'Hűtsd le.', 'Fagylaltozd le, az utolsó percben add hozzá a rumban áztatott mazsolát.']
  },
  {
    id: 98, title: 'Pekándió Barna Cukros Fagylalt', slug: 'pekanedio-barna-cukros-fagylalt',
    description: 'Déli-amerikai stílusú "Butter Pecan" — vajjal pirított pekándió karamellizált barna cukorban. Gazdag és komfortos.',
    metaDescription: 'Pekándió barna cukros fagylalt recept. Vajjal pirított pekándió karamellben — déli-amerikai butter pecan.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['pekándió fagylalt', 'butter pecan fagyi', 'diós fagylalt recept', 'barna cukros fagyi', 'karamellás fagylalt'],
    ingredients: ['200 g pekándió', '50 g vaj', '150 g barna cukor', '500 ml tejszín', '4 tojássárgája', '80 g cukor'],
    steps: ['Pirítsd meg a pekándiót vajban és barna cukorban.', 'Hagyd kihűlni.', 'Készíts krém anglaise-t.', 'Fagylaltozd le.', 'Add hozzá a pekándiót az utolsó percben.']
  },
  {
    id: 99, title: 'Málnás Fehér Csokoládé Fagylalt', slug: 'malnas-feher-csokolade-fagylalt',
    description: 'Fehér csokoládé fagylalt alap és savas málna swirl — az édes és savas kontrasztja.',
    metaDescription: 'Málnás fehér csokoládé fagylalt recept. Krémes fehér csoki és savas málna swirl — gyönyörű és finom.',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '50 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['fehér csoki málna', 'málnás fagylalt', 'fehér csokoládé fagyi', 'swirl fagylalt', 'eper fagylalt recept'],
    ingredients: ['150 g fehér csokoládé', '500 ml tejszín', '250 ml tej', '4 tojássárgája', '80 g cukor', '200 g málna (szószhoz)', '3 ek cukor (szószhoz)'],
    steps: ['Olvasd fel a fehér csokoládét gőz felett.', 'Készíts tejszínes crème anglaise-t.', 'Keverd bele.', 'Főzd le a málna szószt.', 'Hűtsd le az alapot, fagylaltozd le.', 'Forgasd bele a málnaszószt.']
  },
  {
    id: 100, title: 'Jubileumi Százas Fagylalt', slug: 'jubileumi-szazas-fagylalt',
    description: 'Különleges 100. ünnepi fagylalt: arany csillag szórással, édescherries maraschino töltéssel és prémium vaníliával. 100 recept ünneplésére.',
    metaDescription: '100. jubileumi ünnepi fagylalt recept. Arany szórással és maraschino cseresznyével — különleges ünnepi fagyi.',
    category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['ünnepi fagylalt', 'jubileumi fagyi', 'arany fagylalt', 'cseresznyés fagyi', 'prémium fagylalt recept'],
    ingredients: ['500 ml prémium vaníliás alap', '12 maraschino cseresznye', 'arany cukros szórás', '50 ml Maraschino likőr', '50 g fehér csokoládé'],
    steps: ['Készíts prémium vaníliás fagylalt alapot.', 'Töltsd félgömb formákba.', 'Fagyaszd.', 'Borítsd fehér csokoládéba.', 'Szórd meg arany csillag szóróval.', 'Tálaláskor tegyél rá maraschino cseresznyét.']
  },
  {
    id: 101, title: 'Füstölt Só Karamell Fagylalt', slug: 'fustolt-so-karamell-fagylalt',
    description: 'Füstölt Maldon sóval és házi karamellel készített prémium fagylalt — a füstös-édes kombináció lenyűgöző.',
    metaDescription: 'Füstölt sós karamell fagylalt recept. Prémium füstölt só és házi karamell — szofisztikált sós-édes fagyi.',
    category: 'Különleges', difficulty: 'Haladó', time: '55 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['füstölt sós karamell', 'karamell fagylalt recept', 'sós fagyi', 'füstölt só fagyi', 'prémium fagylalt'],
    ingredients: ['200 g cukor', '100 ml tejszín', '50 g vaj', '1 tk füstölt Maldon só', '500 ml tejszín', '4 tojássárgája'],
    steps: ['Főzz száraz karamellt.', 'Öntsd bele a tejszínt, vajat.', 'Add hozzá a füstölt sót.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze és fagylaltozd le.']
  },
  {
    id: 102, title: 'Lakodalmas Cukrászsütemény Fagylalt', slug: 'lakodalmas-cukraszsutemeny-fagylalt',
    description: 'Vajas tortamorzsákkal, vajkrém ízzel és cukorkás sprinkle-ekkel dúsított fonott vaníliás fagylalt. Pontosan olyan, mint a kedvenc tortád.',
    metaDescription: 'Lakodalmas torta fagylalt recept. Tortamorzsákkal és vajkrémmel — esküvői torta ízek fagylaltban.',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['tortás fagylalt', 'esküvői fagyi', 'birthday cake fagylalt', 'lakodalmas fagyi', 'torta ízű fagylalt recept'],
    ingredients: ['500 ml vaníliás fagylalt alap', '100 g vajas keksz morzsás', '2 ek vajkrém', '50 g sprinkle', '1 ek Amaretto'],
    steps: ['Készíts vaníliás fagylalt alapot.', 'Hűtsd le.', 'Fagylaltozd le, add hozzá a kekszmorzsát és sprinkle-t az utolsó percekben.']
  },
  {
    id: 103, title: 'Csokoládés Chili Fagylalt', slug: 'csokolades-chili-fagylalt',
    description: 'Mexikói csokis forró csokoládé ihlette fagylalt: étcsokoládé, chipotle chili és fahéj. Meleg-hideg szenzáció.',
    metaDescription: 'Csokoládés chili fagylalt recept. Mexikói stílusú csípős-csokis fagyi chipotle chilivel és fahéjjal.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['csípős csokoládé fagylalt', 'chili csoki fagyi', 'mexikói fagylalt recept', 'fűszeres csoki fagyi', 'chipotle fagylalt'],
    ingredients: ['150 g étcsokoládé (70%)', '1 tk chipotle chili por', '1 tk fahéj', '500 ml tejszín', '4 tojássárgája', '100 g cukor'],
    steps: ['Olvasd fel a csokoládét a fűszerekkel.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze.', 'Hűtsd le.', 'Fagylaltozd le.']
  },
  {
    id: 104, title: 'Házi Szorbé Trio', slug: 'hazi-szorbe-trio',
    description: 'Három különböző ízű sorbet egymás mellé tálalva — citrom, málna és mango. Előkelő és egyszerű vendéglátói megoldás.',
    metaDescription: 'Házi sorbet trio recept három ízzel. Citrom, málna és mangó — elegáns vendéglátói fagylalt tál.',
    category: 'Sorbet', difficulty: 'Közepes', time: '60 perc', servings: 8,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['sorbet trio', 'hármas fagylalt tál', 'fagylalt vendégváró', 'három ízű sorbet', 'elegáns fagylalt'],
    ingredients: ['Citromos sorbet: citrom, cukor, víz', 'Málnás sorbet: málna, cukor, víz', 'Mangós sorbet: mangó, cukor, lime'],
    steps: ['Készítsd el a három sorbetet egymás után.', 'Tárold külön.', 'Tálaláskor mindegyikből 1 gombócot tegyél egymás mellé.', 'Díszítsd friss gyümölccsel.']
  },
  {
    id: 105, title: 'Ananász Kókusz Piña Colada Fagylalt', slug: 'ananasz-kokusz-pina-colada-fagylalt',
    description: 'A világ legjobb tropikális koktélja fagylalt formában. Piña Colada — rum, ananász és kókusz a mélyhűtőből.',
    metaDescription: 'Piña Colada fagylalt recept. Ananász, kókusz és rum kombinációja — trópusi koktél fagylaltban.',
    category: 'Különleges', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['piña colada fagylalt', 'kókuszon ananász fagyi', 'alkoholos trópusi fagylalt', 'koktél fagylalt', 'ananászos fagyi recept'],
    ingredients: ['300 g ananász', '400 ml kókusztej', '3 ek fehér rum', '100 g cukor', '2 lime leve'],
    steps: ['Turmixold össze az összes hozzávalót.', 'Fagylaltozd le gépben.']
  },
  {
    id: 106, title: 'Cseresznyés Clafoutis Fagylalt', slug: 'cseresznyés-clafoutis-fagylalt',
    description: 'A francia szürt cseresznye sütit — clafoutis-t — reinkarnálta ez a fagylalt. Cseresznyés, vaníliás és enyhe mandulás aromával.',
    metaDescription: 'Cseresznyés clafoutis fagylalt recept. A francia sütire emlékeztető cseresznyés-vaníliás fagyi.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['cseresznyés fagylalt', 'clafoutis fagyi', 'francia fagylalt recept', 'meggy fagylalt', 'cseresznye fagyi recept'],
    ingredients: ['400 g meggy (kimagozva)', '500 ml tejszín', '4 tojássárgája', '100 g cukor', '1 tk vanília', '1 tk mandulaaroma'],
    steps: ['Főzd le a meggyet cukorral.', 'Hűtsd le.', 'Készíts tejszínes crème anglaise-t.', 'Keverd össze a meggyel.', 'Fagylaltozd le.']
  },
  {
    id: 107, title: 'Fügés Gorgonzola Fagylalt', slug: 'fuges-gorgonzola-fagylalt',
    description: 'Saonak, bortörésnek, sajttálnak megfelelő fagylalt: friss füge és kéksajt különleges édes-sós párosítása.',
    metaDescription: 'Fügés gorgonzola fagylalt recept. Sós kéksajt és édes friss füge — gasztronómiás sajtos fagyi recept.',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['sajtos fagylalt', 'gorgonzola fagyi recept', 'fügés fagylalt', 'gasztronómiás fagyi', 'édes sós recept'],
    ingredients: ['200 g friss füge', '80 g gorgonzola', '300 ml tejszín', '3 tojássárgája', '60 g méz', '50 g cukor'],
    steps: ['Pürésítsd a fügét.', 'Olvaszd fel a gorgonzolát a tejszínben.', 'Készíts crème anglaise-t.', 'Keverd össze a fügével.', 'Fagylaltozd le.']
  },
  {
    id: 108, title: 'Csokoládé Pálinka Fagylalt', slug: 'csokolade-palinka-fagylalt',
    description: 'Magyar pálinka (szilva vagy barack) és étcsokoládé — a leghazafiasabb prémium fagylalt. Kizárólag felnőtteknek.',
    metaDescription: 'Csokoládés pálinka fagylalt recept. Magyar szilva pálinka és étcsokoládé — hazai alkoholos prémium fagyi.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['pálinkás fagylalt', 'magyar fagylalt recept', 'szilvás pálinka fagyi', 'alkoholos fagylalt', 'csokoládé pálinka'],
    ingredients: ['100 g étcsokoládé', '3 ek szilva pálinka', '500 ml tejszín', '4 tojássárgája', '100 g cukor'],
    steps: ['Olvasd fel a csokoládét.', 'Készíts tejszínes crème anglaise-t.', 'Keverd bele a csokoládét és a pálinkát.', 'Hűtsd le.', 'Fagylaltozd le.']
  },
  {
    id: 109, title: 'Házi Fagylalt Alap Recept', slug: 'hazi-fagylalt-alap-recept',
    description: 'Ez az alap recept, amelyből minden más ízesített fagylalt elkészíthető. Mester ezt az alapot és soha többé nem kell bolti fagylaltot venni.',
    metaDescription: 'Házi fagylalt alap recept. Minden fagylalt alapja — mester ezt az egyet és elkészítheted bármelyik ízben.',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['házi fagylalt alap recept', 'fagylalt alap', 'crème anglaise recept', 'fagyi alap recept', 'hogyan csináljak fagylaltot otthon'],
    ingredients: ['500 ml tejszín (30%)', '250 ml teljes tej', '5 tojássárgája', '150 g cukor', '1 vaníliarúd'],
    steps: ['Nyisd fel a vaníliarudat és kapard ki a magokat.', 'Melegítsd fel a tejszínt és a tejet a vaníliarúddal 75°C-ra.', 'Verd fel a tojássárgákat a cukorral fehéredésig.', 'Lassan öntsd a meleg tejszínt a tojáshoz, folyamatosan keverve.', 'Főzd 82°C-ra, amíg sűrűsödik.', 'Szűrd le, hűtsd le jégfürdőben.', 'Fagylaltozd le a gépben 25-30 percig.', 'Tedd mélyhűtőbe 2-4 óráig.']
  },
  {
    id: 110, title: 'Cukrászsütemény Fagylalt Tál', slug: 'cukraszsutemeny-fagylalt-tal',
    description: 'A teljes cukrászkínálat fagylaltba öntve: kézzel készített bonbonok, habtorta morzsák, oroszkrém — egy tálban.',
    metaDescription: 'Cukrászsütemény fagylalt tál recept. Különböző cukrász desszertek ízei egy fagylalt tálban összekeverve.',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['cukrász fagylalt', 'süteményes fagyi', 'mix fagylalt desszert', 'cukrászkínálat fagyi', 'különleges fagylalt tál'],
    ingredients: ['500 ml vaníliás alap', '100 g oroszkrém morzsák', '50 g bonbon darabok', '50 g habtorta morzsák', '50 ml karamell szósz'],
    steps: ['Készíts vaníliás fagylalt alapot.', 'Fagylaltozd le.', 'Az utolsó percben adj hozzá minden süteménymorzsa mix-et.', 'Tálaláskor locsold meg karamell szósszal.']
  },
  {
    id: 111, title: 'Nagymama Vaníliás Fagylaltja', slug: 'nagymama-vanilias-fagylaltja',
    description: 'A legjobb fagylalt a világon — pontosan olyan, amilyet nagymama csinált. Egyszerű, tojásos, vaníliás tökéletesség. Ez az emléke minden nyárnak.',
    metaDescription: 'Nagymama vaníliás fagylalt receptje. A leghagyományosabb, legjobb házi fagylalt recept — pontosan olyan, amilyen gyerekkorban volt.',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '35 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['hagyományos fagylalt recept', 'régi vaníliás fagyi', 'nagymama fagylaltja', 'klasszikus fagylalt recept', 'gyerekkorból fagylalt'],
    ingredients: ['600 ml friss teljes tej', '4 tojás', '150 g cukor', '1 vaníliarúd', 'csipet só'],
    steps: ['Melegítsd fel a tejet a vaníliarúddal.', 'Verd fel a tojásokat a cukorral habosra.', 'Lassan öntsd a meleg tejet a tojáshoz.', 'Tedd vissza a tűzre és főzd sűrűre, folyamatosan keverve.', 'Hűtsd le, fagylaltozd le.']
  },

  // ── TÖLCSÉRES ──────────────────────────────────────────
  {
    id: 112, title: 'Klasszikus Csokoládé Tölcséres Fagyi', slug: 'csokolade-tolcseres-fagyi',
    description: 'Ropogós gofritölcsérbe gombócolt gazdag belga csokoládé fagylalt, forró fudge-szósszal és pirított mogyoróval leöntve. A tölcséres fagyi mesterkurzusa.',
    metaDescription: 'Csokoládé tölcséres fagylalt recept házilag. Ropogós tölcsér + belga csokoládé fagyi + forró csokoládészósz — a tökéletes kombinációs recept.',
    category: 'Tölcséres', difficulty: 'Közepes', time: '50 perc', servings: 6,
    image: '/images/recipe-16.png', hasVideo: true,
    keywords: ['tölcséres fagylalt', 'gofritölcséres fagyi', 'csokoládé fagylalt tölcsérben', 'házi tölcséres fagyi'],
    ingredients: ['500 ml tejszín', '200 g étcsokoládé (70%)', '4 tojássárgája', '120 g cukor', '100 ml tej', '6 gofritölcsér', '100 g pirított mogyoró', 'forró fudge-szósz tálaláshoz'],
    steps: ['Olvasd fel a csokoládét vízgőz felett, hűtsd 40°C-ra.', 'Főzz crème anglaise-t a tejszínből, tejből és tojásból.', 'Keverd a meleg krémet a csokoládéhoz, homogenizáld.', 'Hűtsd le, fagylaltozd 25 percig.', 'Gombócolj a tölcsérekbe, öntsd le forró fudge-szósszal és szórd meg mogyoróval.']
  },
  {
    id: 113, title: 'Háromgombócos Epertölcsér', slug: 'haromgombocos-epertolcser',
    description: 'Három gombóc friss epres fagylalt egy nagy gofritölcsérben — eperszemekkel, tejszínhabbal és mentával. Az igazi nyári élmény.',
    metaDescription: 'Háromgombócos epertölcsér recept. Friss eper fagylalt gofritölcsérben tejszínhabbal — a nyár legszebb fagyi receptje.',
    category: 'Tölcséres', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['epertölcsér', 'gombócos fagylalt', 'tölcséres eper fagyi', 'háromgombócos fagylalt'],
    ingredients: ['600 g friss eper', '200 ml tejszín', '150 g cukor', '4 tojássárgája', '300 ml tej', '4 nagy gofritölcsér', 'tejszínhab', 'friss eper díszítéshez'],
    steps: ['Püréesítsd az eper felét, a másik felét hagyd egészben.', 'Főzz vaníliás alapkrémet, keverd az eperpüréhez.', 'Fagylaltozd le gépben.', 'Gombócolj hármat minden tölcsérbe, díszítsd tejszínhabbal és eperrel.']
  },
  {
    id: 114, title: 'Pisztáciás Gofritölcsér Siciliana', slug: 'pisztacias-gofritolcser-siciliana',
    description: 'Szicíliai Bronte-pisztáciával készített gelato kézzel készített ostyatölcsérben. Az olasz fagylaltosok titkos receptje.',
    metaDescription: 'Pisztáciás gelato tölcsér szicíliai módra. Bronte-pisztácia, kézzel hajtogatott tölcsér — olasz fagylaltimádat.',
    category: 'Tölcséres', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-35.png', hasVideo: true,
    keywords: ['pisztáciás tölcsér', 'gelato tölcsérben', 'szicíliai pisztácia fagylalt', 'olasz tölcséres fagyi'],
    ingredients: ['200 g pisztáciapaszta', '500 ml teljes tej', '100 ml tejszín', '4 tojássárgája', '120 g cukor', 'kézzel hajtott ostyatölcsérek', 'aprított pisztácia'],
    steps: ['Melegítsd a tejet, keverd hozzá a pisztáciapasztát.', 'Főzz sűrű krémet a tojásokkal.', 'Fagylaltozd gelato textúrára (kevesebb levegő, sűrűbb).', 'Töltsd tölcsérbe, szórd meg pisztáciával.']
  },
  {
    id: 115, title: 'Soft Serve Vaníliás Tölcsér', slug: 'soft-serve-vanilias-tolcser',
    description: 'A puha, krémes soft serve élménye otthon — spirálisan kinyomott vaníliás fagylalt ostyatölcsérrel. Gyerekek és felnőttek kedvence egyaránt.',
    metaDescription: 'Soft serve vaníliás tölcsér házilag. Spirálos puha fagylalt ostyatölcsérben — az amerikaias fagylalt élmény receptje.',
    category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 6,
    image: '/images/recipe-38.png', hasVideo: true,
    keywords: ['soft serve fagylalt', 'spirálos fagylalt', 'vaníliás soft serve', 'puha fagylalt tölcsér'],
    ingredients: ['600 ml tejszín (30%)', '200 ml teljes tej', '120 g cukor', '2 rúd vanília', '4 tojássárgája', 'ostyatölcsérek', 'csokoládéöntet (opcionális)'],
    steps: ['Főzz vaníliás crème anglaise-t, hűtsd le.', 'Fagylaltozd gépen, de vedd ki kicsit hamarabb — puhábbra.', 'Töltsd habzsákba csillagcsőrrel, spirálisan nyomd a tölcsérbe.', 'Ízlés szerint mártsd csokoládéba a tetejét.']
  },

  // ── SUNDAE ─────────────────────────────────────────────
  {
    id: 116, title: 'Sós Karamell Sundae', slug: 'sos-karamell-sundae',
    description: 'Vaníliás fagylalt, házi sós karamellszósz, tejszínhab, pretzel darabok és kakaóbabtöret — az ultimate sundae élmény.',
    metaDescription: 'Sós karamell sundae recept. Vaníliás fagylalt + házi sós karamell + pretzel — a legellenállhatatlanabb sundae receptje.',
    category: 'Sundae', difficulty: 'Közepes', time: '40 perc', servings: 4,
    image: '/images/recipe-34.png', hasVideo: true,
    keywords: ['sós karamell sundae', 'fagylalt sundae recept', 'karamell fagylalt pohár', 'házi sundae'],
    ingredients: ['4 gombóc vaníliás fagylalt', '200 g cukor', '100 ml tejszín', '50 g vaj', '1 tk tengeri só', 'tejszínhab', 'pretzel', 'kakaóbab töret'],
    steps: ['Főzz száraz karamellt a cukorból amíg borostyánszínű lesz.', 'Add hozzá a tejszínt és vajat — vigyázz, forr!', 'Fűszerezd tengeri sóval, hűtsd langyosra.', 'Poharakba tedd a fagyit, öntözd karamellel, tedd rá a tejszínhabot és a pretzel-t.']
  },
  {
    id: 117, title: 'Szivárványos Gyerek Sundae', slug: 'szivarvanyos-gyerek-sundae',
    description: 'Színes, vidám fagylalt sundae gyerekeknek — eperrel, vaníliával és csokis gombóccal, szivárványos cukorkákkal és tejszínhabbal tornyozva.',
    metaDescription: 'Szivárványos gyerek sundae recept. Három ízű fagylalt, cukorka és tejszínhab — a gyerekek kedvenc fagylalt élménye.',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 2,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['gyerek sundae', 'színes fagylalt pohár', 'szivárványos fagylalt', 'gyerekeknek fagylalt recept'],
    ingredients: ['2 gombóc epres fagylalt', '2 gombóc vaníliás fagylalt', '2 gombóc csokis fagylalt', 'tejszínhab', 'szivárványos cukorka', 'gumimaci', 'cseresznye díszítéshez'],
    steps: ['Helyezd a gombócokat egy magas pohárba vagy tálkába.', 'Nyomj rá bőségesen tejszínhabot.', 'Szórd meg cukorkákkal és gumimacikkal.', 'Tedd a tetejére a cseresznyét — és tálald azonnal!']
  },
  {
    id: 118, title: 'Hot Fudge Brownie Sundae', slug: 'hot-fudge-brownie-sundae',
    description: 'Meleg brownie + vaníliás fagylalt + forró csokoládészósz + tejszínhab + cseresznye. Az amerikaias desszert koronája, most házilag.',
    metaDescription: 'Hot fudge brownie sundae recept. Forró brownie + hideg fagylalt + csokoládészósz — a klasszikus amerikai sundae házilag.',
    category: 'Sundae', difficulty: 'Közepes', time: '50 perc', servings: 4,
    image: '/images/recipe-42.png', hasVideo: true,
    keywords: ['brownie sundae', 'hot fudge sundae', 'brownie fagylalt', 'meleg hideg desszert recept'],
    ingredients: ['4 szelet meleg brownie', '4 gombóc vaníliás fagylalt', '200 g étcsokoládé', '150 ml tejszín', 'tejszínhab', '4 cseresznye befőttből'],
    steps: ['Süss egy klasszikus browniet, vágd négyfelé melegen.', 'Olvasd fel a csokoládét tejszínnel forró fudge-nak.', 'Tegyél egy szelet brownie-t a pohárba, rá a fagylaltot.', 'Öntözd forró fudge-zal, nyomj tejszínhabot, díszítsd cseresznyével.']
  },

  // ── GYEREKEKNEK ────────────────────────────────────────
  {
    id: 119, title: 'Cukis Unikornisos Fagylalt', slug: 'unikornisos-fagylalt',
    description: 'Rózsa-levendula, eper és kék spirulina ízű, pasztell lila-rózsaszín-kék csíkos fagylalt — varázslatos, mint egy unikornis maga.',
    metaDescription: 'Unikornisos fagylalt recept gyerekeknek. Háromszínű pasztell fagylalt eper, vanília és spirulina ízzel — varázslatos élmény.',
    category: 'Gyerekeknek', difficulty: 'Közepes', time: '45 perc', servings: 6,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['unikornisos fagylalt', 'gyerek fagylalt recept', 'szivárványos fagylalt', 'cukis fagyi'],
    ingredients: ['500 ml tejszín', '150 g cukor', '3 tojássárgája', 'eper paszta (rózsaszín)', 'levendula esszencia (lila)', 'spirulina (kék)', 'élelmiszer-színezék (természetes)'],
    steps: ['Főzz vaníliás alapkrémet, oszd három részre.', 'Az első részhez adj eperpürét, a másodikhoz levendulát, a harmadikhoz spirulinát.', 'Fagylaltozd le mindegyiket külön-külön.', 'Rétegezd a pohárba váltakozva — csodás lesz!']
  },
  {
    id: 120, title: 'Banános Fagylaltpálcika', slug: 'bananos-fagylaltpalcika',
    description: 'Természetes banánból készült jégkrém pálcikán, csokoládéba mártva, majd aprított mandulában forgatva. Egészséges és imádják a gyerekek!',
    metaDescription: 'Banános fagylaltpálcika recept gyerekeknek. Natúr banán + csokoládébevonat + mandula — egészséges és finom házi jégkrém.',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc (+fagyasztás)', servings: 6,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['banános jégkrém pálcika', 'gyerek fagylalt', 'házi fagylaltpálcika', 'bananás fagyi recept'],
    ingredients: ['4 érett banán', '200 g étcsokoládé', '50 g aprított mandula', 'pálcikák', 'kókuszreszelék (opcionális)'],
    steps: ['Hámozd meg, félbevágd a banánokat, szúrj mindegyikbe pálcikát.', 'Fagyaszd 2 óráig.', 'Olvasd fel a csokoládét.', 'Mártsd a banánokat a csokoládéba, rögtön szórd meg mandulával.', 'Fagyaszd vissza 30 percig, majd tálald.']
  },
  {
    id: 121, title: 'Gyümölcsös Jégpálcika Trio', slug: 'gyumolcsos-jegpalcika-trio',
    description: 'Három színű-ízű házi jégkrém pálcikán: eper-kivi, mangó-narancs, áfonya-lime. Természetes gyümölcsből, hozzáadott cukor nélkül is finom.',
    metaDescription: 'Gyümölcsös jégpálcika trio recept. Eper, mangó és áfonya popsicle gyerekeknek — 100% gyümölcs, hozzáadott cukor nélkül.',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc (+fagyasztás)', servings: 9,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['gyümölcs jégpálcika', 'házi popsicle', 'gyerek nyalóka', 'egészséges jégkrém recept'],
    ingredients: ['300 g eper', '200 g mangó', '200 g kivi', '100 g áfonya', '2 lime leve', '1 narancs leve', '2 ek méz (opcionális)'],
    steps: ['Turmixold külön a három gyümölcsöt.', 'Töltsd rétegenként a formákba (fagyaszd le az egyes rétegeket egymás után).', 'Szúrj pálcikát, majd fagyaszd 4-6 óráig.', 'Melegvizes edénybe állítsd a formát a kiszedéshez.']
  },

  // ── DIÉTÁS ─────────────────────────────────────────────
  {
    id: 122, title: 'Görög Joghurt Eper Fagyi (Diétás)', slug: 'gorog-joghurt-eper-dietás',
    description: 'Magas fehérjetartalmú, kevés zsírú epres görög joghurt fagylalt — 100 kcal alatt adagonként, mégis krémes és laktató.',
    metaDescription: 'Diétás görög joghurt eper fagylalt recept. Magas fehérje, alacsony kalória — a tökéletes diétás fagylalt recept fogyókúrázóknak.',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['diétás fagylalt', 'görög joghurt fagylalt', 'alacsony kalóriás fagyi', 'fogyókúrás fagylalt', 'egészséges fagylalt recept'],
    ingredients: ['500 g zsírszegény görög joghurt (0%)', '300 g eper', '3 ek méz', '1 tk vaníliaesszencia', 'csipet só'],
    steps: ['Turmixold le az epret sima pürének.', 'Keverd össze a joghurttal, mézzel, vaníliával és sóval.', 'Fagylaltozd le gépben, vagy fagyaszd formában pálcikával.', 'Kálóriatartalom: ~90 kcal/adag']
  },
  {
    id: 123, title: 'Zöldtea-Matcha Joghurt Sorbet (Diétás)', slug: 'matcha-joghurt-sorbet-dietas',
    description: 'Matcha és görög joghurt kombinációja — antioxidáns-bomba, alacsony kalóriás, tele egészséges anyagokkal. Diéta mellett is megérdemled.',
    metaDescription: 'Diétás matcha joghurt sorbet recept. Alacsony kalória, magas antioxidáns — a fogyókúrás fagylalt új kedvence.',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 4,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['matcha sorbet', 'diétás fagylalt', 'fogyókúrás matcha fagyi', 'egészséges sorbet recept'],
    ingredients: ['400 g görög joghurt', '200 ml kókusztej (könnyű)', '2 ek ceremonial matcha por', '3 ek eritritol', '1 lime leve'],
    steps: ['Keverd össze a joghurtot, kókusztejet, matchát és eritritolt.', 'Add hozzá a lime levét, homogenizáld.', 'Fagylaltozd le gépen, vagy fagyaszd és 2 óránként keverd.', 'Egy adag: ~70 kcal, 6g fehérje.']
  },
  {
    id: 124, title: 'Banán Nice Cream – 1 hozzávalóból', slug: 'banan-nice-cream-egy-hozzavaloval',
    description: 'Csak fagyasztott banánból — turmixolva selymes, krémes fagylalt keletkezik! Teljesen természetes, vegán, nulla hozzáadott cukor.',
    metaDescription: 'Banán nice cream recept 1 hozzávalóból. Fagyasztott banán = tökéletes krémes fagylalt, cukor és tejszín nélkül. A legegészségesebb fagyi.',
    category: 'Diétás', difficulty: 'Könnyű', time: '5 perc', servings: 2,
    image: '/images/recipe-40.png', hasVideo: true,
    keywords: ['nice cream recept', 'banán fagylalt', 'egyhozzávalós fagyi', 'vegán nice cream', 'fogyókúrás fagylalt'],
    ingredients: ['4 érett, fagyasztott banán', 'ízlés szerint: kakaópor / eper / mogyoróvaj / vanília'],
    steps: ['Fagyaszd a meghámozott banánokat 6-8 óráig.', 'Tedd a turmixba (nagy teljesítményű szükséges) és turmixold amíg selymes.', 'Az első perc darabos lesz — kitartás, krémes lesz!', 'Edd azonnal, vagy fagyaszd vissza 1 órára szilárdabb állaghoz.']
  },

  // ── KETO ───────────────────────────────────────────────
  {
    id: 125, title: 'Keto Csokoládé Fagylalt (Eritritolos)', slug: 'keto-csokolade-fagylalt',
    description: 'Szénhidrátszegény keto csokis fagylalt eritritollal édesítve — szuper krémes, intenzív csokoládéíz, szénhidráttartalma csak 3g/adag.',
    metaDescription: 'Keto csokoládé fagylalt recept eritritollal. Alacsony szénhidrát, magas zsír — az ideális keto diétás fagylalt recept.',
    category: 'Keto', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['keto fagylalt', 'keto csokoládé fagyi', 'szénhidrátmentes fagylalt', 'eritritolos fagylalt', 'low carb fagylalt'],
    ingredients: ['400 ml nehéztejszín (36%)', '100 ml kókusztej', '80 g eritritol', '40 g kakaópor (cukrozatlan)', '3 tojássárgája', 'csipet só', '1 tk vanília'],
    steps: ['Melegítsd a kókusztejet a kakaóporral simára keverve.', 'Verd fel a tojásokat az eritritollal.', 'Főzd crème anglaise-t, hűtsd le teljesen.', 'Verd kemény habbá a nehéztejszínt, forgasd a krémes alapba.', 'Fagylaltozd 25 percig, fagyaszd 4 óráig. Szénhidráttartalom: 3g/adag.']
  },
  {
    id: 126, title: 'Keto Áfonyás Fagylalt Süti Nélkül', slug: 'keto-afonya-fagylalt',
    description: 'Friss áfonyával, nehéztejszínnel és eritritollal — keto kompatibilis, gyönyörű lila árnyalatú fagylalt. Szénhidrát: csak 4g adag.',
    metaDescription: 'Keto áfonyás fagylalt recept. Alacsony szénhidrát, gyönyörű szín, intenzív íz — a keto diéta legjobb desszertje.',
    category: 'Keto', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['keto áfonya fagylalt', 'low carb áfonya fagyi', 'keto desszert recept', 'szénhidrátmentes fagyi'],
    ingredients: ['400 ml nehéztejszín', '300 g friss áfonya', '70 g eritritol', '1 ek citromlé', 'csipet xantán (textúra)'],
    steps: ['Turmixold le az áfonyát, szűrd át.', 'Keverd a tejszínt az eritritollal, áfonyapürével és citromlével.', 'Adj hozzá minimális xantánt a jobb textúráért.', 'Fagylaltozd gépen.']
  },
  {
    id: 127, title: 'Keto Epres Sajttorta Fagylalt', slug: 'keto-epres-sajttorta-fagylalt',
    description: 'Keto sajttorta ízélmény fagylalt formában — cream cheese, tejszín, eper, eritritol. Szénhidrátszegény, de gazdag és kielégítő.',
    metaDescription: 'Keto epres sajttorta fagylalt. Cream cheese + eper + eritritol = keto álom desszert, gram szénhidrátban számolva is elfogadható.',
    category: 'Keto', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['keto sajttorta fagylalt', 'cream cheese fagylalt', 'keto desszert', 'sajttorta fagyi recept'],
    ingredients: ['200 g krémsajt (Philadelphia)', '300 ml nehéztejszín', '200 g eper', '80 g eritritol', '1 tk vanília', '1 ek citromlé'],
    steps: ['Lazítsd fel a krémsajtot habverővel.', 'Verd félkeményre a tejszínt, keverd a krémsajthoz.', 'Turmixold az epret sima pürének, keverd bele.', 'Édesítsd eritritollal, add hozzá a citromlevet és vaníliát.', 'Fagylaltozd gépen vagy fagyaszd formában.']
  },

  // ── CUKORBETEG ─────────────────────────────────────────
  {
    id: 128, title: 'Cukorbeteg Vaníliás Fagylalt (Steviával)', slug: 'cukorbeteg-vanilias-fagylalt-stevia',
    description: 'Valódi bourbon vanília, teljes tej és stevia — vércukrot nem emelő, alacsony glikémiás indexű fagylalt. Cukorbetegeknek ajánlott.',
    metaDescription: 'Cukorbeteg vaníliás fagylalt recept steviával. Alacsony glikémiás index, valódi vaníliaíz — a cukorbeteg-barát fagylalt receptje.',
    category: 'Cukorbeteg', difficulty: 'Közepes', time: '40 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['cukorbeteg fagylalt', 'steviás fagylalt', 'diabéteszes fagylalt', 'alacsony glikémiás fagyi', 'cukor nélküli fagylalt'],
    ingredients: ['500 ml teljes tej', '200 ml tejszín', '4 tojássárgája', '15-20 csepp folyékony stevia', '2 rúd vanília', 'csipet só'],
    steps: ['Vágd fel és kaparj ki a vanília magokat.', 'Melegítsd a tejet és tejszínt a vaníliarúddal 80°C-ra.', 'Keverd össze a tojásokat steviával.', 'Főzd crème anglaise-t 82°C-ra, szűrd le.', 'Hűtsd teljesen, fagylaltozd le. GI index: ~25']
  },
  {
    id: 129, title: 'Cukorbeteg Epres Joghurt Fagyi', slug: 'cukorbeteg-epres-joghurt-fagyi',
    description: 'Cukormentes epres görög joghurt fagylalt eritritollal — friss, frissítő, és nem emeli meg a vércukrot. Diétás és diabéteszes ajánlott.',
    metaDescription: 'Cukorbeteg epres fagylalt recept. Görög joghurt + eper + eritritol — alacsony GI, bőséges fehérje, tökéletes cukorbeteg desszert.',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['cukorbeteg eper fagylalt', 'diabéteszes fagylalt recept', 'cukor nélküli joghurtfagyi', 'eritritolos eper fagyi'],
    ingredients: ['400 g görög joghurt', '300 g friss eper', '60 g eritritol', '1 tk vanília', '1 ek citromlé'],
    steps: ['Turmixold a felét az epernek, a másik felét hagyd darabosnak.', 'Keverd össze a joghurttal, eritritollal, vaníliával.', 'Add hozzá a citromlevet.', 'Fagylaltozd le, vagy töltsd jégkrém formákba.']
  },
  {
    id: 130, title: 'Málnás-Cukormentes Sorbet (GI-barát)', slug: 'malnas-cukormentes-sorbet-gi-barat',
    description: 'Friss málnából és agávé szirupból készült alacsony GI-s sorbet — természetes, frissítő, cukorbetegeknek is ajánlott.',
    metaDescription: 'Cukormentes málna sorbet cukorbetegeknek. Friss málna + agávé szirup — alacsony glikémiás, mégis teli természetes édességgel.',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['cukormentes málna sorbet', 'diabéteszes sorbet', 'agávés fagylalt', 'alacsony GI sorbet recept'],
    ingredients: ['500 g friss málna', '3 ek agávé szirup', '2 ek citromlé', '100 ml víz', 'csipet só'],
    steps: ['Turmixold a málnát simára, szűrd át.', 'Adj hozzá agávé szirupot, citromlevet és egy kis vizet.', 'Fagylaltozd gépen, vagy fagyaszd és óránként forgasd.', 'Tálald friss málnával díszítve.']
  },

  // ── PROTEIN ────────────────────────────────────────────
  {
    id: 131, title: 'Csokoládé Protein Fagylalt', slug: 'csokolade-protein-fagylalt',
    description: '25g fehérje adagonként — csokoládé protein por, görög joghurt, kakaó és eritritol. Az edzés utáni tökéletes regeneráló desszert.',
    metaDescription: 'Csokoládé protein fagylalt recept edzés után. 25g fehérje/adag, magas fehérje alacsony kalória — a sportoló fagylaltja.',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['protein fagylalt', 'fehérje fagylalt', 'edzés utáni fagylalt', 'magas fehérje fagyi', 'sportoló fagylalt recept'],
    ingredients: ['400 g görög joghurt (0%)', '2 adag csokoládé protein por', '2 ek kakaópor', '2 ek eritritol', '100 ml mandulatej', 'csipet só'],
    steps: ['Keverd össze az összes összetevőt turmixban simára.', 'Fagylaltozd gépen, vagy töltsd formákba.', 'Makrók adagonként: ~200kcal, 25g fehérje, 5g szénhidrát.']
  },
  {
    id: 132, title: 'Vaníliás Kazeinprot Éjszakai Fagylalt', slug: 'vanilias-kazein-ejszakai-fagylalt',
    description: 'Lassú felszívódású kazein fehérjével készített vaníliás fagylalt — ideális lefekvés előtt, egész éjjel táplálja az izmokat.',
    metaDescription: 'Vaníliás kazein protein fagylalt recept. Lassú fehérje, tökéletes edzés után vagy lefekvés előtt — a sportoló álomfagyija.',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['kazein protein fagylalt', 'éjszakai protein fagyi', 'vaníliás protein fagylalt', 'sportoló desszert'],
    ingredients: ['2 adag vaníliás kazein protein por', '300 g görög joghurt', '100 ml mandulatej', '1 ek eritritol', '1 tk vanília kivonat'],
    steps: ['Turmixold össze az összes hozzávalót simára.', 'Ha túl sűrű, adj hozzá még egy kis mandulatejet.', 'Tedd mélyhűtőbe 1-2 óráig.', 'Vegyük ki 10 perccel tálalás előtt.']
  },
  {
    id: 133, title: 'Epres Fehérje Sorbet', slug: 'epres-feherje-sorbet',
    description: 'Görög joghurtból és eper protein porból készült könnyű sorbet — 20g fehérje adagonként, kevés szénhidrát, pazar eperszín.',
    metaDescription: 'Epres fehérje sorbet recept sportolóknak. Görög joghurt + eper + protein por = frissítő magas fehérje fagyi recept.',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 3,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['epres protein sorbet', 'fehérje sorbet', 'eper fagylalt sportolóknak', 'protein desszert recept'],
    ingredients: ['300 g görög joghurt', '200 g friss eper', '2 adag vanília/eper protein por', '2 ek eritritol', '1 ek citromlé'],
    steps: ['Turmixold az epret pürének.', 'Keverd össze a joghurttal, protein porral, eritritollal és citromlével.', 'Fagylaltozd le gépben 20 percig.', 'Tálald friss eperrel.']
  },

  // ── PRÉMIUM ────────────────────────────────────────────
  {
    id: 134, title: 'Arany Sáfrányos Prémium Gelato', slug: 'arany-safranyos-premium-gelato',
    description: 'Valódi spanyol sáfrány, rózsa víz, arany ételfesték — luxus iráni hagyományok alapján készült, ínyenc gelato arany pelyhekkel.',
    metaDescription: 'Prémium sáfrányos gelato recept. Valódi sáfrány, rózsa víz és arany pelyhek — a legelegánsabb házi fagylalt recept.',
    category: 'Prémium', difficulty: 'Haladó', time: '70 perc', servings: 6,
    image: '/images/recipe-22.png', hasVideo: true,
    keywords: ['sáfrányos fagylalt', 'prémium gelato', 'luxus fagylalt recept', 'arany fagyi', 'iráni fagylalt'],
    ingredients: ['500 ml teljes tej', '200 ml nehéztejszín', '1/4 tk minőségi sáfrány', '80 ml rózsavíz', '4 tojássárgája', '150 g cukor', 'ehető arany pelyhek díszítéshez'],
    steps: ['Áztatd a sáfrányt 30 percig meleg tejben.', 'Főzz sűrű crème anglaise-t, add hozzá a sáfrányos tejet.', 'Szűrd le, keverd hozzá a rózsavizet.', 'Hűtsd teljesen, fagylaltozd gelato stílusban (lassabb, kevesebb levegő).', 'Tálaláskor díszítsd arany pelyhekkel.']
  },
  {
    id: 135, title: 'Truffle & Earl Grey Fagylalt', slug: 'truffle-earl-grey-fagylalt',
    description: 'Earl Grey tea infúziójával és fekete szarvasgomba-aroma cseppekkel — a legmerészebb prémium fagylalt, ami valaha készült.',
    metaDescription: 'Earl Grey truffle prémium fagylalt recept. Szarvasgomba + Earl Grey tea = merész gourmet ízélmény fagylalt formában.',
    category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['earl grey fagylalt', 'szarvasgombás fagylalt', 'prémium fagylalt recept', 'gourmet fagyi', 'truffle fagylalt'],
    ingredients: ['500 ml tejszín', '4 ek Earl Grey tea levelek', '4 tojássárgája', '120 g cukor', '3-4 csepp szarvasgomba-olaj', 'só pehellyel'], 
    steps: ['Forrald a tejszínt, add hozzá a teásleveleket és áztasd 15 percig.', 'Szűrd le, főzz crème anglaise-t a tojásokkal.', 'Keverés közben add hozzá a szarvasgomba olajat (kísérletezz az adaggal!).', 'Hűtsd le, fagylaltozd, sós pehellyel tálald.']
  },
  {
    id: 136, title: 'Fehér Csokoládé Wasabi Fagylalt', slug: 'feher-csokolade-wasabi-fagylalt',
    description: 'Édes fehér csokoládé és csípős wasabi — merész, felnőtt ízpárosítás, ami meglepi és rabul ejti az ízlelőbimbókat.',
    metaDescription: 'Fehér csokoládé wasabi fagylalt recept. Édes és csípős kontrasztja — a legbátrabb prémium fagylalt kísérlet receptje.',
    category: 'Prémium', difficulty: 'Haladó', time: '50 perc', servings: 4,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['wasabi fagylalt', 'fehér csokoládé fagyi', 'prémium fagylalt', 'különleges fagylalt recept', 'wasabi desszert'],
    ingredients: ['150 g fehér csokoládé', '400 ml tejszín', '100 ml tej', '3 tojássárgája', '80 g cukor', '1-2 tk wasabi paszta (erősség szerint)'],
    steps: ['Olvasd fel a fehér csokoládét.', 'Főzz crème anglaise-t, keverd a csokoládéhoz.', 'Hagyd hűlni 40°C-ra, majd keverd hozzá a wasabi pasztát (óvatosan!).', 'Hűtsd teljesen, fagylaltozd le.', 'Tálald szezámmagokkal és nori-csíkokkal.']
  },

  // ── ALKOHOLOS ──────────────────────────────────────────
  {
    id: 137, title: 'Bourbon Whisky Karamell Fagylalt', slug: 'bourbon-whisky-karamell-fagylalt',
    description: 'Kentucky bourbon, házi sós karamell és pirított pekándió — felnőtt ízek, felnőtt desszert. Az ősz és tél kedvence.',
    metaDescription: 'Bourbon whisky karamell fagylalt recept. Alkoholos felnőtt fagylalt házi sós karamellel és pekándióval — prémium élmény.',
    category: 'Alkoholos', difficulty: 'Haladó', time: '60 perc', servings: 6,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['bourbon fagylalt', 'whisky fagylalt', 'alkoholos fagylalt recept', 'karamell whisky fagyi', 'felnőtt fagylalt'],
    ingredients: ['500 ml tejszín', '4 tojássárgája', '150 g cukor', '80 ml Kentucky bourbon', '100 g pekándió', '1 tk tengeri só'],
    steps: ['Pirítsd meg a pekándiót pici sóval, tedd félre.', 'Főzz karamellt a cukorból, majd add hozzá a tejszínt.', 'Főzz tojásos krémet, keverd a karamellhoz.', 'Amikor lehűlt 30°C alá, add hozzá a bourbont.', 'Fagylaltozd le, forgasd bele a pekándiót.']
  },
  {
    id: 138, title: 'Tiramisu Amaretto Fagylalt', slug: 'tiramisu-amaretto-fagylalt',
    description: 'Savoiardi keksszel, espressóval és Amaretto likőrrel rétegzett tiramisu fagylalt — pontosan olyan, mint az igazi tiramisu, csak fagyasztva.',
    metaDescription: 'Tiramisu amaretto fagylalt recept. Savoiardi, espresso, Amaretto és mascarpone — a klasszikus olasz desszert fagyasztva.',
    category: 'Alkoholos', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-30.png', hasVideo: true,
    keywords: ['tiramisu fagylalt', 'amaretto fagyi', 'olasz alkoholos fagylalt', 'mascarpone fagylalt', 'tiramisu recept'],
    ingredients: ['250 g mascarpone', '400 ml tejszín', '4 tojás', '150 g cukor', '100 ml erős espresso', '50 ml Amaretto', '8 szelet savoiardi', 'kakaópor'],
    steps: ['Főzz sabayont a tojásokból és cukorból.', 'Keverd a mascarpone-t a sabayonhoz.', 'Verd fel a tejszínt, forgasd bele.', 'Add hozzá az Amarettót.', 'Áztasd a savoiardi-t espressóban, rétegenként fagyaszd a krémmel.', 'Szórj kakaóport a tetejére.']
  },
  {
    id: 139, title: 'Vörösboros Meggyes Fagylalt', slug: 'vorosboros-meggyes-fagylalt',
    description: 'Főtt vörösborban áztatott meggy és fűszeres csokoládé alapon — elegáns felnőtt desszert vacsorához.',
    metaDescription: 'Vörösboros meggyes fagylalt recept. Vörösborban főtt meggy + étcsokoládé fagylalt = elegáns felnőtt desszert vacsora után.',
    category: 'Alkoholos', difficulty: 'Haladó', time: '75 perc', servings: 6,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['vörösboros fagylalt', 'meggyes fagyi', 'borban főtt meggy fagylalt', 'alkoholos desszert recept', 'elegáns fagylalt'],
    ingredients: ['400 g meggy (kimagozva)', '200 ml száraz vörösbor', '100 g cukor', '1 fahéjrúd', '200 g étcsokoládé', '400 ml tejszín', '4 tojássárgája'],
    steps: ['Főzd a meggyet a vörösborban cukorral és fahéjjal 15 percig, hűtsd le.', 'Főzz csokoládés crème anglaise-t.', 'Fagylaltozd le a csokoládés alapot.', 'Az utolsó 5 percben forgasd bele a borosmegy-t.']
  },
  {
    id: 140, title: 'Pezsgős Epersorbet (Prosecco)', slug: 'pezsgos-epersorbet-prosecco',
    description: 'Friss eper és olasz Prosecco — habzó, elegáns aperitif-fagylalt ünnepekre és különleges alkalmakra.',
    metaDescription: 'Prosecco epres sorbet recept. Pezsgős eper sorbet aperitifként vagy desszertként — az ünnepek alkoholos fagylaltja.',
    category: 'Alkoholos', difficulty: 'Közepes', time: '20 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['prosecco sorbet', 'pezsgős fagylalt', 'ünnepi sorbet recept', 'epersorbet prosecco', 'alkoholos sorbet'],
    ingredients: ['500 g friss eper', '200 ml Prosecco', '150 g cukor', '2 ek citromlé', 'friss bazsalikom'],
    steps: ['Turmixold az epret, szűrd át.', 'Főzz cukorszirupot, hűtsd le.', 'Keverd az eperpürét a sziruppal és a Proseccóval.', 'Add hozzá a citromlevet.', 'Fagylaltozd le gépen — az alkohol kicsit lágyabbra hagyja.']
  },

  // ── KÜLÖNLEGES TOVÁBBI ─────────────────────────────────
  {
    id: 141, title: 'Fekete Szezám Gelato', slug: 'fekete-szezam-gelato',
    description: 'Japán ihletésű fekete szezám paszta gelato — dimbes-domború szürke szín, diós, intenzíven nutty íz. Megrázza az ízlelőbimbókat.',
    metaDescription: 'Fekete szezám gelato recept japán módra. Fekete szezám paszta + olasz gelato technika = a legkülönlegesebb fagylalt.',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 6,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['fekete szezám gelato', 'japán fagylalt', 'szezám fagyi', 'különleges gelato recept', 'ázsiai fagylalt'],
    ingredients: ['100 g fekete szezám paszta', '500 ml teljes tej', '100 ml tejszín', '4 tojássárgája', '130 g cukor', 'fehér szezám díszítéshez'],
    steps: ['Pirítsd meg a fekete szezámot, majd darálj belőle pasztát.', 'Melegítsd a tejet, keverd hozzá a szezám pasztát.', 'Főzz crème anglaise-t, szűrd le.', 'Hűtsd le, fagylaltozd gelato stílusban.', 'Díszítsd fehér szezámmal.']
  },
  {
    id: 142, title: 'Mochi Fagylalt Golyók', slug: 'mochi-fagylalt-golyok',
    description: 'Japán ragacsos rizstésztával (mochi) bevont mini fagylalt golyók — matcha, eper és vanília töltelékkel. Látványos és különleges.',
    metaDescription: 'Házi mochi fagylalt recept. Japán rizstészta + fagylalt töltelék = a világ legjobb japán desszertje otthon elkészítve.',
    category: 'Különleges', difficulty: 'Haladó', time: '90 perc', servings: 12,
    image: '/images/recipe-44.png', hasVideo: true,
    keywords: ['mochi fagylalt', 'japán fagylalt recept', 'mochi golyó', 'rizstésztás fagylalt', 'házi mochi'],
    ingredients: ['200 g mochiko (ragacsos rizsliszt)', '200 ml víz', '80 g cukor', 'étkezési keményítő a nyújtáshoz', '300 g különböző fagylalt (matcha, eper, vanília)'],
    steps: ['Keverd a mochikot vízzel és cukorral simára.', 'Gőz felett főzd rugalmasra 15-20 percig.', 'Keményítőn nyújtsd, vágj kerek lapokat.', 'Tegyél egy kanál fagyasztott fagylaltot mindegyikre.', 'Zárd be és formálj golyókat, fagyaszd 1 óráig.']
  },
  {
    id: 143, title: 'Spaghetti Fagylalt (Spaghettieis)', slug: 'spaghetti-fagylalt-spaghettieis',
    description: 'A németek leghíresebb fagylalt kreációja: vaníliás fagylalt spaghetti-présen átnyomva, epersauces „paradicsom", tejszínhab és fehér csokoládé „parmezán".',
    metaDescription: 'Spaghetti fagylalt (Spaghettieis) recept. Vaníliás fagyi spaghettiként, epersauces és tejszínhab — a látványos német fagylalt recept.',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-41.png', hasVideo: true,
    keywords: ['spaghetti fagylalt', 'spaghettieis recept', 'látványos fagylalt', 'különleges fagyi', 'spaghetti fagyi recept'],
    ingredients: ['600 g vaníliás fagylalt', '300 g eper', '3 ek cukor', '1 ek citromlé', 'tejszínhab', '50 g fehér csokoládé (reszelve)', 'spaghetti-prés vagy tészta szita'],
    steps: ['Készíts epersauces-t: turmixold az epret cukorral és citromlével.', 'Tedd a fagylaltot tészta szitán vagy spaghetti présen át — vaníliás csíkok jönnek ki.', 'Tányérra helyezd a spagetti formájú fagylaltot.', 'Öntsd rá az epersauces-t a „paradicsomszósz" hatásért.', 'Nyomj tejszínhabot és reszelj rá fehér csokoládét.']
  },
  {
    id: 144, title: 'Fagylalt Torta Szülinapra', slug: 'fagylalt-torta-szulinapra',
    description: 'Oreo keksz alap, három réteg különböző fagylalt, csokoládé ganache tetővel — lenyűgöző születésnapi fagylalt torta otthon.',
    metaDescription: 'Fagylalt torta recept szülinapra. Oreo alap + háromréteg fagylalt + csokoládé ganache — az ünnepi fagylalt torta receptje.',
    category: 'Különleges', difficulty: 'Haladó', time: '120 perc (+fagyasztás)', servings: 12,
    image: '/images/recipe-45.png', hasVideo: true,
    keywords: ['fagylalt torta recept', 'szülinapi fagylalt', 'fagylalttorta', 'házi fagylalt torta', 'ünnepi fagylalt'],
    ingredients: ['300 g Oreo keksz', '80 g vaj', '500 g vaníliás fagylalt', '500 g csokis fagylalt', '500 g epres fagylalt', '200 g étcsokoládé', '200 ml tejszín', 'gyertyák díszítéshez'],
    steps: ['Törd össze az Oreot, keverd olvadt vajjal, nyomj a forma aljára.', 'Fagyaszd 30 percig az alapot.', 'Tedd rá rétegesen a fagylaltokat (minden réteg után fagyaszd 30 percig).', 'Öntözd le olvasztott ganache-zal, díszítsd.', 'Fagyaszd 4-6 óráig, majd tálald.']
  },
  {
    id: 145, title: 'Jégkrém Csokiban (Házi Magnum)', slug: 'jegkrem-csokiban-hazi-magnum',
    description: 'Saját készítésű vaníliás jégkrém pálcikán, majd kézzel mártva étcsokoládéba — a házi Magnum-élmény tökéletes receptje.',
    metaDescription: 'Házi Magnum jégkrém recept. Vaníliás jégkrém pálcikán, csokoládéba mártva — így csináld a legkreatívabb házi fagylaltot.',
    category: 'Különleges', difficulty: 'Közepes', time: '40 perc (+fagyasztás)', servings: 8,
    image: '/images/recipe-18.png', hasVideo: true,
    keywords: ['házi magnum recept', 'jégkrém pálcikán csokiban', 'csokoládéba mártott fagylalt', 'magnum fagylalt recept'],
    ingredients: ['400 ml tejszín', '200 ml tej', '4 tojássárgája', '100 g cukor', '2 rúd vanília', '300 g étcsokoládé (70%)', '50 g kókuszolaj', 'pálcikák'],
    steps: ['Főzz vaníliás crème anglaise-t, fagylaltozd le.', 'Töltsd magnum formákba (vagy jégkockatálcába), szúrj pálcikákat, fagyaszd 4 óráig.', 'Olvasd fel a csokoládét kókuszolajjal (folyékonyabb lesz).', 'Vedd ki a formából, azonnal mártsd a csokoládéba.', 'Tedd sütőpapírra, fagyaszd vissza 15 percig.']
  },
  {
    id: 146, title: 'Ice Cream Roll – Hengerelt Fagylalt', slug: 'ice-cream-roll-hengerelt',
    description: 'Bangkoki utcai stílusú hengerelt fagylalt: folyékony fagylalt alapot megfagyasztanak egy hideg lapon, majd vékony tekercsekre göngyölik.',
    metaDescription: 'Ice cream roll recept bangkoki módra. Hengerelt fagylalt hűtőlapon — a thai street food fagylalt otthon is elkészíthető!',
    category: 'Különleges', difficulty: 'Haladó', time: '30 perc', servings: 2,
    image: '/images/recipe-31.png', hasVideo: true,
    keywords: ['ice cream roll', 'hengerelt fagylalt', 'thai fagylalt', 'bangkoki fagyi', 'hengerelt fagylalt recept'],
    ingredients: ['400 ml tejszín', '100 ml tej', '60 g cukor', 'ízesítő (eper, mangó, matcha, csoki)', 'feltétek: friss gyümölcs, morzsa, tejszínhab'],
    steps: ['Keverd össze a tejszínt, tejet, cukrot és ízesítőt.', 'Öntsd egy fagyasztóban -10°C-ra hűtött tálcára (vagy jégkrém lapra).', 'Gyorsan terítsd el és kaparj-lapítsd amíg megdermed.', 'Spirálisan tekerd fel spatulával vékony hengerekre.', 'Rendezd pohárba, díszítsd tetszés szerint.']
  },
];

export const stores = [
  { id: 1, name: 'Gelato Mio Budapest', city: 'Budapest', address: '1051 Budapest, Sas utca 12.', rating: '4.9', hours: 'H-V: 10:00 - 21:00', description: 'Az igazi olasz életérzés a bazilika árnyékában. Kézműves fagyijaink friss tejből és prémium pisztáciából készülnek.', image: '/images/shop-1.png' },
  { id: 2, name: 'Hűsítő Cseppek', city: 'Debrecen', address: '4024 Debrecen, Piac utca 45.', rating: '4.8', hours: 'H-V: 11:00 - 20:00', description: 'Családi fagyizónk évtizedek óta várja a debrecenieket. Helyi gyümölcsökből készült sorbetjeink legendásak.', image: '/images/shop-2.png' },
  { id: 3, name: 'Fagyi Kert', city: 'Pécs', address: '7621 Pécs, Király utca 9.', rating: '4.7', hours: 'K-V: 10:30 - 21:30', description: 'Medgyes-diós és levendulás különlegességek egy gyönyörű, belső udvaros teraszon.', image: '/images/shop-1.png' },
  { id: 4, name: 'Édes Győr', city: 'Győr', address: '9022 Győr, Baross Gábor út 21.', rating: '4.9', hours: 'H-V: 10:00 - 22:00', description: 'Modern és klasszikus ízek találkozása. Cukormentes és vegán opciók széles választéka.', image: '/images/shop-2.png' },
  { id: 5, name: 'Borsodi Fagylaltműhely', city: 'Miskolc', address: '3525 Miskolc, Széchenyi István út 40.', rating: '4.6', hours: 'H-V: 11:00 - 19:30', description: 'Hagyományos receptek alapján készült, krémes csodák a város szívében.', image: '/images/shop-1.png' },
  { id: 6, name: 'Egri Kanál', city: 'Eger', address: '3300 Eger, Dobó István tér 4.', rating: '4.8', hours: 'H-V: 09:30 - 20:30', description: 'Fagylalt és kávé tökéletes harmóniája. Kóstolja meg az Egri Bikavér ihlette vörösboros málnát!', image: '/images/shop-2.png' },
  { id: 7, name: 'Sopronyi Fagylaltos', city: 'Sopron', address: '9400 Sopron, Fő tér 8.', rating: '4.7', hours: 'H-V: 10:00 - 20:00', description: 'Határon átnyúló ízek — osztrák és magyar hagyományok keverednek ebben a barokk városban.', image: '/images/shop-1.png' },
  { id: 8, name: 'Kecskemét Sorbet House', city: 'Kecskemét', address: '6000 Kecskemét, Kossuth tér 3.', rating: '4.8', hours: 'H-V: 09:00 - 21:00', description: 'Alföldi gyümölcsök — kajszibarack, őszibarack — tündöklő sorbet-formában.', image: '/images/shop-2.png' },
];
