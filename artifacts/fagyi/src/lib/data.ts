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
    description: 'Mézes nugát, pirított mandula és fehér csokoládé egy krémes parfében. Egy falat Mediterráneum. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Előre elkészíthető, így vacsorák alkalmával stresszmentes desszert.',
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
    description: 'Fehér csokoládé fagylalt alap és savas málna swirl — az édes és savas kontrasztja. Több lépésből áll, de a végeredmény cukrászdai minőségű. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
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
    steps: ['Főzz száraz karamellt a cukorból amíg borostyánszínű lesz.', 'Add hozzá a tejszínt és vajat — vigyázz, nagyon forró!', 'Fűszerezd tengeri sóval, hűtsd langyosra.', 'Poharakba tedd a fagyit, öntözd karamellel, tedd rá a tejszínhabot és a pretzel-t.']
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
    description: 'Főtt vörösborban áztatott meggy és fűszeres csokoládé alapon — elegáns felnőtt desszert vacsorához. A 75 perc előkészítési idő után a türelem biztosan megtérül. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
    metaDescription: 'Vörösboros meggyes fagylalt recept. Vörösborban főtt meggy + étcsokoládé fagylalt = elegáns felnőtt desszert vacsora után.',
    category: 'Alkoholos', difficulty: 'Haladó', time: '75 perc', servings: 6,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['vörösboros fagylalt', 'meggyes fagyi', 'borban főtt meggy fagylalt', 'alkoholos desszert recept', 'elegáns fagylalt'],
    ingredients: ['400 g meggy (kimagozva)', '200 ml száraz vörösbor', '100 g cukor', '1 fahéjrúd', '200 g étcsokoládé', '400 ml tejszín', '4 tojássárgája'],
    steps: ['Főzd a meggyet a vörösborban cukorral és fahéjjal 15 percig, hűtsd le.', 'Főzz csokoládés crème anglaise-t.', 'Fagylaltozd le a csokoládés alapot.', 'Az utolsó 5 percben forgasd bele a borosmegy-t.']
  },
  {
    id: 140, title: 'Pezsgős Epersorbet (Prosecco)', slug: 'pezsgos-epersorbet-prosecco',
    description: 'Friss eper és olasz Prosecco — habzó, elegáns aperitif-fagylalt ünnepekre és különleges alkalmakra. Egy kis előkészítést igényel, de az eredmény minden percet megér. Csak felnőtteknek — az alkohol finoman, de határozottan jelen van az ízben.',
    metaDescription: 'Prosecco epres sorbet recept. Pezsgős eper sorbet aperitifként vagy desszertként — az ünnepek alkoholos fagylaltja.',
    category: 'Alkoholos', difficulty: 'Közepes', time: '20 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['prosecco sorbet', 'pezsgős fagylalt', 'ünnepi sorbet recept', 'epersorbet prosecco', 'alkoholos sorbet'],
    ingredients: ['500 g friss eper', '200 ml Prosecco', '150 g cukor', '2 ek citromlé', 'friss bazsalikom'],
    steps: ['Turmixold az epret, szűrd át.', 'Főzz cukorszirupot, hűtsd le.', 'Keverd az eperpürét a sziruppal és a Proseccóval.', 'Add hozzá a citromlevet.', 'Fagylaltozd le gépen — az alkohol kicsit lágyabbra hagyja.']
  },

  // ── KÜLÖNLEGES TOVÁBBI ─────────────────────────────────
  {
    id: 141, title: 'Fekete Szezám Gelato', slug: 'fekete-szezam-gelato-2',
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
  {
      id: 147, title: 'Tejkaramell Fagylalt', slug: 'tejkaramell-fagylalt',
      description: 'Házi főzött tejkaramellel készített dús, barna ízű klasszikus fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
      metaDescription: 'Házi főzött tejkaramellel készített dús, barna ízű klasszikus fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['tejkaramell fagylalt', 'karamell fagyi', 'dulce de leche recept'],
      ingredients: [], steps: []
    },
  {
      id: 148, title: 'Mogyorókrémes Fagylalt', slug: 'mogyorokremes-fagylalt',
      description: 'Pirított mogyoróból és tejszínből készített gazdag, diós fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Pirított mogyoróból és tejszínből készített gazdag, diós fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['mogyorókrémes fagylalt', 'diós fagyi', 'mogyoró fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 149, title: 'Kávés Karamell Fagylalt', slug: 'kavas-karamell-fagylalt',
      description: 'Espresso és sós karamell — a reggeli kávé fagylalt formában. 40 perc a tényleges munka — a várakozás megéri. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Espresso és sós karamell — a reggeli kávé fagylalt formában. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['kávés fagylalt', 'espresso fagyi', 'karamell kávé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 150, title: 'Mák Méz Fagylalt', slug: 'mak-mez-fagylalt',
      description: 'Frissen őrölt mák és akácméz — a magyaros sütemény fagylalt formában. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Frissen őrölt mák és akácméz — a magyaros sütemény fagylalt formában. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['mák fagylalt', 'mákosguba fagyi', 'mákos fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 151, title: 'Zserbó Fagylalt', slug: 'zserbo-fagylalt',
      description: 'Dió, baracklekvár és étcsokoládé — a zserbószelet fagylalt formában. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Dió, baracklekvár és étcsokoládé — a zserbószelet fagylalt formában. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['zserbó fagylalt', 'dió baracklekvár fagyi', 'zserbó sütemény fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 152, title: 'Almás Pite Fagylalt', slug: 'almas-pite-fagylalt',
      description: 'Sült alma, fahéj és pitetészta ízű roppanós darabkák fagylaltban. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
      metaDescription: 'Sült alma, fahéj és pitetészta ízű roppanós darabkák fagylaltban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['almás pite fagylalt', 'apple pie fagyi', 'almás fahéjas fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 153, title: 'Túrós Fagylalt', slug: 'turos-fagylalt',
      description: 'Friss házi túróból készített könnyű, kissé savanykás fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
      metaDescription: 'Friss házi túróból készített könnyű, kissé savanykás fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['túrós fagylalt', 'cottage cheese fagyi', 'túró fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 154, title: 'Mézes Diós Fagylalt', slug: 'mezes-dios-fagylalt',
      description: 'Akácméz és pirított dió — egyszerű és tele őszi ízzel. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Akácméz és pirított dió — egyszerű és tele őszi ízzel. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['mézes fagylalt', 'diós fagyi', 'méz dió fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 155, title: 'Gesztenyés Fagylalt', slug: 'gesztenyés-fagylalt',
      description: 'Főtt és pirított gesztenye péppel készített őszi-téli fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Főtt és pirított gesztenye péppel készített őszi-téli fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['gesztenye fagylalt', 'marron recept', 'gesztenyés fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 156, title: 'Mézeskalács Fagylalt', slug: 'mezeskalacs-fagylalt',
      description: 'Mézeskalács fűszerkeverékkel ízesített fahéjas-gyömbéres fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Mézeskalács fűszerkeverékkel ízesített fahéjas-gyömbéres fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['mézeskalács fagylalt', 'karácsonyi fagyi', 'fűszeres fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 157, title: 'Barna Vaj Fagylalt', slug: 'barna-vaj-fagylalt',
      description: 'Mogyorós barna vaj és tengeri só — ízrobbanás pohárban. A 35 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Mogyorós barna vaj és tengeri só — ízrobbanás pohárban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['barna vaj fagylalt', 'beurre noisette fagyi', 'vajas fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 158, title: 'Csokoládédarabos Vanília', slug: 'csokolade-darabos-vanilia',
      description: 'Klasszikus tejszínes vanília apró étcsokoládé chipsszel tele. A 40 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Klasszikus tejszínes vanília apró étcsokoládé chipsszel tele. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['chocolate chip fagylalt', 'csoki darabos fagyi', 'vaníliás csokis fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 159, title: 'Rétesalma Fagylalt', slug: 'retesalma-fagylalt',
      description: 'Sült alma, fahéj és vajas tészta ízű fagylalt — rétes inspiráció. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Sült alma, fahéj és vajas tészta ízű fagylalt — rétes inspiráció. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['rétesalma fagylalt', 'almás fagyi', 'sült alma fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 160, title: 'Pekándió Pralinés Fagylalt', slug: 'pekanio-pralines-fagylalt',
      description: 'Karamellizált pekándió és tejszín — a dél-amerikai fogás klasszikusa. A 50 perc előkészítési idő után a türelem biztosan megtérül. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Karamellizált pekándió és tejszín — a dél-amerikai fogás klasszikusa. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['pekándió fagylalt', 'praline fagyi', 'diós fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 161, title: 'Snickers Stílusú Fagylalt', slug: 'snickers-stilusu-fagylalt',
      description: 'Mogyoróvaj, karamell, csokoládé, sós mogyoró — a kedvenc szelet fagylaltban. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Mogyoróvaj, karamell, csokoládé, sós mogyoró — a kedvenc szelet fagylaltban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['snickers fagylalt', 'mogyoróvaj karamell fagyi', 'csokoládés mogyorós fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 162, title: 'Bounty Stílusú Fagylalt', slug: 'bounty-stilusu-fagylalt',
      description: 'Kókuszos-csokoládés párosítás — Bounty szelet hűtve. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Kókuszos-csokoládés párosítás — Bounty szelet hűtve. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['bounty fagylalt', 'kókusz csokoládé fagyi', 'szelet ihletésű fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 163, title: 'Fehér Csokoládé Málna Fagylalt', slug: 'feher-csokolade-malnas-fagylalt',
      description: 'Fehér csokoládé krémen friss málnamorzsékkal tarkítva. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Fehér csokoládé krémen friss málnamorzsékkal tarkítva. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['fehér csokoládé fagylalt', 'málnás fehér csoki fagyi', 'krémes fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 164, title: 'Rózsa Fagylalt', slug: 'rozsa-fagylalt',
      description: 'Étkezési rózsa szirom desztillátuma és kandírozott szirmok — perzsa álom. 25 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Étkezési rózsa szirom desztillátuma és kandírozott szirmok — perzsa álom. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['rózsa fagylalt', 'rózsavíz fagyi', 'perzsa fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 165, title: 'Körte Kardamom Fagylalt', slug: 'korte-kardamom-fagylalt',
      description: 'Érett körte kardamommal főzve, majd fagylalttá változtatva. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Érett körte kardamommal főzve, majd fagylalttá változtatva. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['körte fagylalt', 'kardamom fagyi', 'körte kardamom recept'],
      ingredients: [], steps: []
    },
  {
      id: 166, title: 'Őszibarack Vanília Fagylalt', slug: 'oszibarack-vanilia-fagylalt',
      description: 'Érett őszibarack és Bourbon vanília — a nyár krémes csúcsa. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
      metaDescription: 'Érett őszibarack és Bourbon vanília — a nyár krémes csúcsa. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['őszibarack fagylalt', 'barack fagyi', 'klasszikus őszibarack fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 167, title: 'Cseresznyés Fagylalt', slug: 'cseresznyés-fagylalt',
      description: 'Friss fekete cseresznye és mandula esszencia — Fekete Erdő ihletésre. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Friss fekete cseresznye és mandula esszencia — Fekete Erdő ihletésre. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['cseresznyés fagylalt', 'fekete erdő fagyi', 'cseresznye recept'],
      ingredients: [], steps: []
    },
  {
      id: 168, title: 'Szeder Fagylalt', slug: 'szeder-fagylalt',
      description: 'Vadon termett szederből készített mélybíbor, intenzív fagylalt. A 45 perc munkafázis után a hűtő elvégzi a többit. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Vadon termett szederből készített mélybíbor, intenzív fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['szeder fagylalt', 'blackberry fagyi', 'vadon szeder fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 169, title: 'Ribizli Fagylalt', slug: 'ribizli-fagylalt',
      description: 'Piros és fekete ribizliből készített savanykás, frissítő fagylalt. Némi konyhai tapasztalattal bátran belevághat bárki. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
      metaDescription: 'Piros és fekete ribizliből készített savanykás, frissítő fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['ribizli fagylalt', 'currant fagyi', 'ribizliízű fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 170, title: 'Birsalma Fagylalt', slug: 'birsalma-fagylalt',
      description: 'Főtt birsalmából és fahéjból készített őszi különlegesség. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Főtt birsalmából és fahéjból készített őszi különlegesség. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['birsalma fagylalt', 'birs fagyi', 'birsalma recept'],
      ingredients: [], steps: []
    },
  {
      id: 171, title: 'Jázmin Tea Fagylalt', slug: 'jazmin-tea-fagylalt',
      description: 'Jasmin tea infúziójával készített illatos, könnyű fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Jasmin tea infúziójával készített illatos, könnyű fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['jázmin tea fagylalt', 'tea fagyi', 'virágos fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 172, title: 'Tonkabab Fagylalt', slug: 'tonkabab-fagylalt',
      description: 'Ritka tonkabab — vanília és mandula keresztezése — krémes tejszínnel. Némi konyhai tapasztalattal bátran belevághat bárki. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Ritka tonkabab — vanília és mandula keresztezése — krémes tejszínnel. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['tonkabab fagylalt', 'tonka bean fagyi', 'különleges fagylalt ízek'],
      ingredients: [], steps: []
    },
  {
      id: 173, title: 'Miso Karamell Fagylalt', slug: 'miso-karamell-fagylalt',
      description: 'Fehér miso paszta és barna karamell — umami desszertben. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Fehér miso paszta és barna karamell — umami desszertben. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['miso fagylalt', 'japán karamell fagyi', 'umami fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 174, title: 'Levendula Méz Fagylalt', slug: 'levendula-mez-fagylalt',
      description: 'Provence-i levendula és akácméz — romantikus, virágos nyár. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Provence-i levendula és akácméz — romantikus, virágos nyár. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['levendula méz fagylalt', 'provence fagyi', 'levendulás fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 175, title: 'Rozmaring Citrom Fagylalt', slug: 'rozmaring-citrom-fagylalt',
      description: 'Friss rozmaring és citrom — savas-fűszeres kontrasztpár. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Friss rozmaring és citrom — savas-fűszeres kontrasztpár. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['rozmaring fagylalt', 'rozmaring citrom fagyi', 'fűszernövény fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 176, title: 'Bergamot Earl Grey Fagylalt', slug: 'bergamot-earl-grey-fagylalt',
      description: 'Earl Grey tea bergamottjával ízesített finom, illatos fagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Earl Grey tea bergamottjával ízesített finom, illatos fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['bergamot fagylalt', 'Earl Grey fagyi', 'illatos tea fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 177, title: 'Hibiszkusz Fagylalt', slug: 'hibiszkusz-fagylalt',
      description: 'Hibiszkusz sziruppal ízesített bíborvörös, virágos fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Hibiszkusz sziruppal ízesített bíborvörös, virágos fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['hibiszkusz fagylalt', 'virágos fagyi', 'hibiszkusz tea fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 178, title: 'Kakukkfüves Citrom Fagylalt', slug: 'kakukkfüves-citrom-fagylalt',
      description: 'Friss kakukkfű és citrom — meglepő, de csodálatosan harmonikus. A 50 perc előkészítési idő után a türelem biztosan megtérül. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Friss kakukkfű és citrom — meglepő, de csodálatosan harmonikus. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['kakukkfű fagylalt', 'fűszeres citrom fagyi', 'gyógynövény fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 179, title: 'Bazsalikomos Eper Fagylalt', slug: 'bazsalikomos-eper-fagylalt',
      description: 'Friss bazsalikom és eper — Olaszország nyarának esszenciája. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Friss bazsalikom és eper — Olaszország nyarának esszenciája. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['bazsalikomos eper fagylalt', 'basil strawberry fagyi', 'fűszeres eper fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 180, title: 'Citromfű Fagylalt', slug: 'citromfu-fagylalt',
      description: 'Friss citromfű leveleivel infúziózott krémes tejszínes fagylalt. Mindössze 15 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Friss citromfű leveleivel infúziózott krémes tejszínes fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['citromfű fagylalt', 'melissa fagyi', 'gyógynövényes fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 181, title: 'Makadámia Kókusz Fagylalt', slug: 'makadamia-kokusz-fagylalt',
      description: 'Pirított makadámia és kókuszkrém — trópusi luxus pohárban. Némi konyhai tapasztalattal bátran belevághat bárki. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Pirított makadámia és kókuszkrém — trópusi luxus pohárban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['makadámia fagylalt', 'kókusz fagyi', 'trópusi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 182, title: 'Kétszersült Fagylalt', slug: 'ketszersult-fagylalt',
      description: 'Pirított kétszersült morzsával és mandulával kevert vaníliás alap. 25 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Pirított kétszersült morzsával és mandulával kevert vaníliás alap. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['kétszersült fagylalt', 'cantuccini fagyi', 'száraz tészta fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 183, title: 'Puncs Fagylalt', slug: 'puncs-fagylalt',
      description: 'Puncsosszelet ihletésű — rum, csokoládé és baracklekvár fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Puncsosszelet ihletésű — rum, csokoládé és baracklekvár fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['puncs fagylalt', 'puncsosszelet fagyi', 'rum csokoládé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 184, title: 'Lekváros Palacsinta Fagylalt', slug: 'lekvárós-palacsinta-fagylalt',
      description: 'Vékony palacsinta ízű alapon sárgabaracklekvárral marmorálva. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Vékony palacsinta ízű alapon sárgabaracklekvárral marmorálva. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['palacsinta fagylalt', 'lekvárós fagyi', 'palacsintaízű fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 185, title: 'Hókifli Fagylalt', slug: 'hokifli-fagylalt',
      description: 'Vaníliás porcukor és dió ízvilága fagylaltban — karácsony egész évben. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Vaníliás porcukor és dió ízvilága fagylaltban — karácsony egész évben. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['hókifli fagylalt', 'diós vaníliás fagyi', 'karácsonyi sütemény fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 186, title: 'Zabpelyhes Fahéjas Fagylalt', slug: 'zabpelyhes-fahéjas-fagylalt',
      description: 'Pirított zabpehely, fahéj és barna cukor — reggeli a desszertben. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Pirított zabpehely, fahéj és barna cukor — reggeli a desszertben. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['zabpelyhes fagylalt', 'granola fagyi', 'egészséges fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 187, title: 'Rizspuding Fagylalt', slug: 'rizspuding-fagylalt',
      description: 'Krémes rizspuding ízvilága megfagyasztva — rőzseőrző, vaníliás. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Krémes rizspuding ízvilága megfagyasztva — rőzseőrző, vaníliás. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['rizspuding fagylalt', 'rizs fagyi', 'vaníliás rizs fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 188, title: 'Bundáskenyér Fagylalt', slug: 'bundaskenyer-fagylalt',
      description: 'Francia pirított kenyér (pain perdu) ízű fagylalt vaníliával. Több lépésből áll, de a végeredmény cukrászdai minőségű. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Francia pirított kenyér (pain perdu) ízű fagylalt vaníliával. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['bundáskenyér fagylalt', 'pain perdu fagyi', 'kenyér fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 189, title: 'Égő Narancs Fagylalt', slug: 'ego-narancs-fagylalt',
      description: 'Karamellizált narancshéj és vérnarancs lé — tél tüzei fagylaltban. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Karamellizált narancshéj és vérnarancs lé — tél tüzei fagylaltban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['narancs fagylalt', 'vérnarancs fagyi', 'karamellizált narancs fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 190, title: 'Physalis Fagylalt', slug: 'physalis-fagylalt',
      description: 'Arany bogyó (physalis) savanykás, citrusos ízű fagylalt krémes alapon. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Arany bogyó (physalis) savanykás, citrusos ízű fagylalt krémes alapon. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['physalis fagylalt', 'aranybogyó fagyi', 'egzotikus gyümölcs fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 191, title: 'Kakaóbab Nibs Fagylalt', slug: 'kakaoban-nibs-fagylalt',
      description: 'Nyers kakaóbab töret és extra étcsokoládé — purista csokiimádat. Több lépésből áll, de a végeredmény cukrászdai minőségű. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Nyers kakaóbab töret és extra étcsokoládé — purista csokiimádat. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['kakaóbab fagylalt', 'cacao nibs fagyi', 'raw csokoládé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 192, title: 'Tejföl Fagylalt', slug: 'tejfol-fagylalt',
      description: 'Magyar klasszikus — krémes tejföl alapú fagylalt citromhéjjal. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Magyar klasszikus — krémes tejföl alapú fagylalt citromhéjjal. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['tejföl fagylalt', 'magyar fagylalt', 'tejfölös fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 193, title: 'Szilvás Fahéjas Fagylalt', slug: 'szilvas-fahéjas-fagylalt',
      description: 'Szilvalekvár és fahéj kombinációja — őszi kert a tálkában. A 35 perc munkafázis után a hűtő elvégzi a többit. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Szilvalekvár és fahéj kombinációja — őszi kert a tálkában. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['szilvás fagylalt', 'szilva fagyi', 'szilvalekvár fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 194, title: 'Kókuszcukor Fagylalt', slug: 'kokuszcukor-fagylalt',
      description: 'Kókuszcukorral édesített vaníliás fagylalt — természetes, karamelles. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Kókuszcukorral édesített vaníliás fagylalt — természetes, karamelles. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['kókuszcukor fagylalt', 'természetes édesítő fagyi', 'karamelles fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 195, title: 'Szántóföldi Áfonya Fagylalt', slug: 'szantoföldi-afonya-fagylalt',
      description: 'Vadon gyűjtött szántóföldi áfonyával főzött intenzív kék fagylalt. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Vadon gyűjtött szántóföldi áfonyával főzött intenzív kék fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['szántóföldi áfonya fagylalt', 'vad áfonya fagyi', 'erdei gyümölcs fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 196, title: 'Piskóta Fagylalt', slug: 'piskota-fagylalt',
      description: 'Könnyű piskótamorzsából és tejszínből készített fehér fagylalt. A 50 perc előkészítési idő után a türelem biztosan megtérül. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Könnyű piskótamorzsából és tejszínből készített fehér fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['piskóta fagylalt', 'biscuit fagyi', 'könnyű fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 197, title: 'Kínai Ötfűszer Fagylalt', slug: 'kinai-otfuszer-fagylalt',
      description: 'Csillagánizs, fahéj, szegfűszeg, koriander és bors fagylaltban. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Csillagánizs, fahéj, szegfűszeg, koriander és bors fagylaltban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['kínai fagylalt', 'ötfűszer fagyi', 'keleti ízű fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 198, title: 'Mentol Borsos Fagylalt', slug: 'mentol-borsos-fagylalt',
      description: 'Friss mentolos-borsos ízű, rendkívül hűsítő fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Friss mentolos-borsos ízű, rendkívül hűsítő fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['mentol fagylalt', 'bors fagyi', 'hűsítő fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 199, title: 'Fekete Ribizli Joghurt Fagylalt', slug: 'fekete-ribizli-joghurt-fagylalt',
      description: 'Görög joghurt és cassis (fekete ribizli) — savanykás és friss. Mindössze 20 perc alatt az asztalon van. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Görög joghurt és cassis (fekete ribizli) — savanykás és friss. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['fekete ribizli fagylalt', 'cassis fagyi', 'joghurt cassis fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 200, title: 'Görögdinnye Feta Fagylalt', slug: 'gorogdinnye-feta-fagylalt',
      description: 'Görögdinnye és feta sajt — nyári görög ihletésű különlegesség. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Görögdinnye és feta sajt — nyári görög ihletésű különlegesség. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['dinnye feta fagylalt', 'görög nyári fagyi', 'sós édes fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 201, title: 'Isler Fagylalt', slug: 'isler-fagylalt',
      description: 'Isler sütemény ihlette — ribizlilekváros-csokoládés párosítás. A 30 perc munkafázis után a hűtő elvégzi a többit. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Isler sütemény ihlette — ribizlilekváros-csokoládés párosítás. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['isler fagylalt', 'ribizlilikőr fagyi', 'sütemény fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 202, title: 'Feketeszeder Lekvár Fagylalt', slug: 'feketeszeder-lekvár-fagylalt',
      description: 'Házi feketeszeder lekvárral márványosított tejszínes vaníliás alap. A 35 perc munkafázis után a hűtő elvégzi a többit. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Házi feketeszeder lekvárral márványosított tejszínes vaníliás alap. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['feketeszeder fagylalt', 'szeder lekvár fagyi', 'márványos fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 203, title: 'Eperlekvár Marmorált Fagylalt', slug: 'eperlekvár-marmoralt-fagylalt',
      description: 'Sima vaníliás alapon csavart házi eperlekvár — látványos és finom. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Sima vaníliás alapon csavart házi eperlekvár — látványos és finom. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['eperlekvár fagylalt', 'márványos eper fagyi', 'lekváros fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 204, title: 'Miso Karamell Sós Fagylalt', slug: 'miso-karamell-sos-fagylalt',
      description: 'Fehér miso, tengeri só és karamell — umami sós-édes fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Fehér miso, tengeri só és karamell — umami sós-édes fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['miso sós fagylalt', 'umami desszert', 'sós karamell miso fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 205, title: 'Kókuszos Rum Raisin Fagylalt', slug: 'kokuszos-rum-raisin-fagylalt',
      description: 'Rumba áztatott mazsola és kókusztej — karibi klasszikus. Némi konyhai tapasztalattal bátran belevághat bárki. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Rumba áztatott mazsola és kókusztej — karibi klasszikus. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['rum mazsola fagylalt', 'rum raisin fagyi', 'karibi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 206, title: 'Grüntea Méz Fagylalt', slug: 'gruntea-mez-fagylalt',
      description: 'Gyenge zöldtea por és erdei méz — keleti harmónia. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Gyenge zöldtea por és erdei méz — keleti harmónia. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['zöldtea méz fagylalt', 'honey green tea fagyi', 'mézes zöldtea fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 207, title: 'Mályvacukor Csokoládé Fagylalt', slug: 'malyvacukor-csokolade-fagylalt',
      description: 'Pirított mályvacukor és tejcsokoládé — smores pohárban. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Pirított mályvacukor és tejcsokoládé — smores pohárban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['mályvacukor fagylalt', 'marshmallow csoki fagyi', 'smores fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 208, title: 'Kakaós Csiga Fagylalt', slug: 'kakaos-csiga-fagylalt',
      description: 'A vaníliás csiga ízei: kakaó, vaníliás tészta és citromhéj. Otthon is elkészíthető, ha követed a lépéseket. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'A vaníliás csiga ízei: kakaó, vaníliás tészta és citromhéj. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['kakaós csiga fagylalt', 'csiga sütemény fagyi', 'fahéjcsiga fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 209, title: 'Narancsos Zefír Fagylalt', slug: 'narancsos-zefír-fagylalt',
      description: 'Narancsvirág és zefír (török édesség) ízű krémes fagylalt. 25 perc a tényleges munka — a várakozás megéri. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Narancsvirág és zefír (török édesség) ízű krémes fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['narancsvirág fagylalt', 'zefír fagyi', 'illatos fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 210, title: 'Fahéjas Alma Sorbé Fagylalt', slug: 'fahéjas-alma-sorbe-fagylalt',
      description: 'Almaszósz és fahéj alapú könnyű, frissítő fahéjas alma fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Almaszósz és fahéj alapú könnyű, frissítő fahéjas alma fagylalt. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['fahéjas alma fagylalt', 'almaszósz fagyi', 'őszi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 211, title: 'Pisztáciás Málna Fagylalt', slug: 'pisztacias-malnas-fagylalt',
      description: 'Zöld pisztácia és piros málna — szín- és ízkontrasztok. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Zöld pisztácia és piros málna — szín- és ízkontrasztok. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['pisztáciás málna fagylalt', 'kontrasztos fagyi', 'zöld piros fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 212, title: 'Tejcsokoládé Mogyorós Fagylalt', slug: 'tejcsokolade-mogyoros-fagylalt',
      description: 'Tejcsokoládé és pirított mogyoró — a legszebb párosa. A 40 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Tejcsokoládé és pirított mogyoró — a legszebb párosa. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['tejcsokoládé mogyoró fagylalt', 'milk choc hazelnut fagyi', 'krémes csokoládé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 213, title: 'Vaníliás Sárgabarack Swirl Fagylalt', slug: 'vanilias-sargabarack-swirl',
      description: 'Friss sárgabarack lekvárral márványos vaníliás alap. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Friss sárgabarack lekvárral márványos vaníliás alap. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['sárgabarack swirl fagylalt', 'barackos vaníliás fagyi', 'márványos fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 214, title: 'Fahéjas Gesztenye Fagylalt', slug: 'fahéjas-gesztenye-fagylalt',
      description: 'Gesztenyepüré és fahéj kombinációja — téli tűz pohárban. Némi konyhai tapasztalattal bátran belevághat bárki. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
      metaDescription: 'Gesztenyepüré és fahéj kombinációja — téli tűz pohárban. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['fahéjas gesztenye fagylalt', 'marron glacé fagyi', 'őszi-téli fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 215, title: 'Kávés Baileys Fagylalt', slug: 'kavas-baileys-fagylalt',
      description: 'Ír kávélikőr és espresso — Baileys fagylalt felnőtteknek. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Klasszikus recept, ami sosem megy ki a divatból.',
      metaDescription: 'Ír kávélikőr és espresso — Baileys fagylalt felnőtteknek. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['baileys fagylalt', 'ír kávélikőr fagyi', 'alkoholos kávé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 216, title: 'Csokoládés Kókusz Rum Fagylalt', slug: 'csokolades-kokusz-rum-fagylalt',
      description: 'Étcsokoládé, kókusztej és egy löket rum — karibi ízrobbanás. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Az egész família kedvence lesz az első kóstolótól.',
      metaDescription: 'Étcsokoládé, kókusztej és egy löket rum — karibi ízrobbanás. — fagyi.com',
      category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['csokoládé kókusz rum fagylalt', 'rum csoki fagyi', 'karibi desszert'],
      ingredients: [], steps: []
    },
  {
      id: 217, title: 'Pistacchio di Bronte Gelato', slug: 'pistacchio-di-bronte-gelato',
      description: 'Eredeti szicíliai Bronte-pisztácia 100%-os pasztával — a legigazibb olasz pisztáciás. Mindössze 20 perc alatt az asztalon van. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Eredeti szicíliai Bronte-pisztácia 100%-os pasztával — a legigazibb olasz pisztáciás. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['pisztácia gelato', 'bronte pisztácia fagyi', 'olasz gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 218, title: 'Stracciatella Classica Gelato', slug: 'stracciatella-classica-gelato',
      description: 'Vaníliás base-ben olvadt étcsokoládé csíkok — az olasz fagylaltosok klasszikusa. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Vaníliás base-ben olvadt étcsokoládé csíkok — az olasz fagylaltosok klasszikusa. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['stracciatella gelato', 'csokoládés gelato', 'olasz stracciatella recept'],
      ingredients: [], steps: []
    },
  {
      id: 219, title: 'Nocciola Piemontese Gelato', slug: 'nocciola-piemontese-gelato',
      description: 'Piemonte-i pirított mogyoróból — a Nutella születési helye ihletésére. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Piemonte-i pirított mogyoróból — a Nutella születési helye ihletésére. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['nocciola gelato', 'mogyorós gelato', 'piemontei gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 220, title: 'Tiramisu Gelato', slug: 'tiramisu-gelato-olasz',
      description: 'Mascarpone, espresso, ladyfinger — az olasz tiramisu fagylalt formában. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Mascarpone, espresso, ladyfinger — az olasz tiramisu fagylalt formában. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['tiramisu gelato', 'mascarpone gelato', 'olasz desszert fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 221, title: 'Crema Catalana Gelato', slug: 'crema-catalana-gelato',
      description: 'Spanyol sült krém ízű gelato — karamellizált cukorral a tetején. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Spanyol sült krém ízű gelato — karamellizált cukorral a tetején. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['crema catalana gelato', 'sült krém fagylalt', 'spanyol gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 222, title: 'Fragola Fresca Gelato', slug: 'fragola-fresca-gelato',
      description: 'Friss szamóca olasz módra — kevesebb zsír, intenzív eper íz. A 45 perc munkafázis után a hűtő elvégzi a többit. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Friss szamóca olasz módra — kevesebb zsír, intenzív eper íz. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['fragola gelato', 'szamóca gelato', 'olasz eper fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 223, title: 'Limone di Sorrento Gelato', slug: 'limone-sorrento-gelato',
      description: 'Sorrento-i citrom sorbet-gelato — éles citrus, sima textúra. Némi konyhai tapasztalattal bátran belevághat bárki. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Sorrento-i citrom sorbet-gelato — éles citrus, sima textúra. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['citromos gelato', 'limone gelato', 'olasz citrom fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 224, title: 'Ricotta e Miele Gelato', slug: 'ricotta-miele-gelato',
      description: 'Friss ricotta és szicíliai narancsméz — egyszerűség és gazdagság. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Friss ricotta és szicíliai narancsméz — egyszerűség és gazdagság. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['ricotta gelato', 'mézes gelato', 'ricotta fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 225, title: 'Amarena Gelato', slug: 'amarena-gelato',
      description: 'Olasz amarena meggyel és mandulával — Bolognai különlegesség. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Olasz amarena meggyel és mandulával — Bolognai különlegesség. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['amarena gelato', 'meggyes gelato', 'olasz meggyfagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 226, title: 'Bacio Gelato', slug: 'bacio-gelato',
      description: 'Csokoládé és mogyoró — mint a Bacio bonbon, de krémes fagylaltban. Mindössze 20 perc alatt az asztalon van. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Csokoládé és mogyoró — mint a Bacio bonbon, de krémes fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['bacio gelato', 'csoki mogyoró gelato', 'olasz csokoládé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 227, title: 'Fior di Latte Gelato', slug: 'fior-di-latte-gelato',
      description: 'Csak tej, tejszín, cukor — a legtisztább olasz tejfagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Csak tej, tejszín, cukor — a legtisztább olasz tejfagylalt. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['fior di latte gelato', 'tej gelato', 'olasz tejfagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 228, title: 'Malaga Gelato', slug: 'malaga-gelato',
      description: 'Malaga bor és mazsolával — spanyol desszert bor fagylalt formában. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Malaga bor és mazsolával — spanyol desszert bor fagylalt formában. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['malaga gelato', 'boros gelato', 'mazsolás fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 229, title: 'Gianduja Gelato', slug: 'gianduja-gelato',
      description: 'Torinói mogyorós tejcsokoládé pasztából — Gianduja eredeti receptje. A 35 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Torinói mogyorós tejcsokoládé pasztából — Gianduja eredeti receptje. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['gianduja gelato', 'torinói fagylalt', 'mogyorós csokoládé gelato'],
      ingredients: [], steps: []
    },
  {
      id: 230, title: 'Cassata Siciliana Gelato', slug: 'cassata-siciliana-gelato',
      description: 'Szicíliai cassata — kandírozott gyümölcsök, marzipán és ricotta gelato. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Szicíliai cassata — kandírozott gyümölcsök, marzipán és ricotta gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['cassata gelato', 'szicíliai fagylalt', 'marzipán gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 231, title: 'Cioccolato Fondente Gelato', slug: 'cioccolato-fondente-gelato',
      description: '70%-os étcsokoládé — sötét, intenzív, ellenállhatatlan gelato. 45 perc a tényleges munka — a várakozás megéri. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: '70%-os étcsokoládé — sötét, intenzív, ellenállhatatlan gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['étcsokoládé gelato', 'dark chocolate gelato', 'fondente fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 232, title: 'Cocco Tropicale Gelato', slug: 'cocco-tropicale-gelato',
      description: 'Friss kókusztejből és kókuszreszelékből készített trópusi gelato. Egy kis előkészítést igényel, de az eredmény minden percet megér. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Friss kókusztejből és kókuszreszelékből készített trópusi gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['kókusz gelato', 'cocco gelato', 'trópusi olasz fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 233, title: 'Cannella Gelato', slug: 'cannella-gelato',
      description: 'Ceylon fahéj és vaníliás tej — melegítő olasz desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Ceylon fahéj és vaníliás tej — melegítő olasz desszert. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['fahéjas gelato', 'cannella fagylalt', 'fűszeres gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 234, title: 'Zuppa Inglese Gelato', slug: 'zuppa-inglese-gelato',
      description: 'Rum, Alchermes likőr és piskóta — az olasz trifle fagylaltban. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Rum, Alchermes likőr és piskóta — az olasz trifle fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['zuppa inglese gelato', 'alkoholos gelato', 'olasz trifle fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 235, title: 'Panna Cotta Gelato', slug: 'panna-cotta-gelato',
      description: 'Panna cotta ízvilága — gyümölcszselé és tejszín fagylaltban megvalósítva. Otthon is elkészíthető, ha követed a lépéseket. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Panna cotta ízvilága — gyümölcszselé és tejszín fagylaltban megvalósítva. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['panna cotta gelato', 'olasz tejszín gelato', 'panna cotta fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 236, title: 'Zabaione Gelato', slug: 'zabaione-gelato',
      description: 'Tojásos Marsala boros zabaglione — klasszikus olasz cukrászdai ízélmény. A 25 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Tojásos Marsala boros zabaglione — klasszikus olasz cukrászdai ízélmény. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['zabaione gelato', 'marsala gelato', 'tojásos olasz fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 237, title: 'Cioccolato Bianco Frutti Gelato', slug: 'cioccolato-bianco-frutti-gelato',
      description: 'Fehér csokoládé és piros bogyós gyümölcsök — kontrasztos olasz gelato. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Fehér csokoládé és piros bogyós gyümölcsök — kontrasztos olasz gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['fehér csoki gelato', 'frutti gelato', 'bogyós gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 238, title: 'Sesamo Nero Gelato', slug: 'sesamo-nero-gelato',
      description: 'Fekete szezámpaszta és szezámolaj infúzió — japán-olasz fúzió. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Fekete szezámpaszta és szezámolaj infúzió — japán-olasz fúzió. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['fekete szezám gelato', 'sesamo nero', 'szezámos gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 239, title: 'Pistacchio e Cioccolato Gelato', slug: 'pistacchio-cioccolato-gelato',
      description: 'Pisztácia és étcsokoládé rétegesen — piemontei párosítás. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Pisztácia és étcsokoládé rétegesen — piemontei párosítás. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['pisztáciás csokoládés gelato', 'réteg gelato', 'pisztácia csokoládé fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 240, title: 'Cachi Dolce Gelato', slug: 'cachi-dolce-gelato',
      description: 'Érett kakiból (datolyaszilva) — mézédes, krémes őszi gelato. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Érett kakiból (datolyaszilva) — mézédes, krémes őszi gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['kaki gelato', 'datolyaszilva fagylalt', 'őszi gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 241, title: 'Fico e Miele Gelato', slug: 'fico-miele-gelato',
      description: 'Friss füge és méz — mediterrán nyár fagylalt formájában. A 50 perc előkészítési idő után a türelem biztosan megtérül. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Friss füge és méz — mediterrán nyár fagylalt formájában. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['fügés gelato', 'fico gelato', 'mediterrán fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 242, title: 'Bergamotto Gelato', slug: 'bergamotto-gelato',
      description: 'Bergamott citrus intenzív ízével — Calabria legikonikusabb fagylaltja. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Bergamott citrus intenzív ízével — Calabria legikonikusabb fagylaltja. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['bergamott gelato', 'calabriai fagylalt', 'bergamotto recept'],
      ingredients: [], steps: []
    },
  {
      id: 243, title: 'Marron Glace Gelato', slug: 'marron-glace-gelato',
      description: 'Kandírozott gesztenye krémmel — Piemonte téli ragyogása. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Kandírozott gesztenye krémmel — Piemonte téli ragyogása. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['marron glace gelato', 'kandírozott gesztenye fagylalt', 'gesztenyés gelato'],
      ingredients: [], steps: []
    },
  {
      id: 244, title: 'Menta e Cioccolato Gelato', slug: 'menta-cioccolato-gelato',
      description: 'Friss menta és étcsokoládé chipek — After Eight életérzés. Otthon is elkészíthető, ha követed a lépéseket. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Friss menta és étcsokoládé chipek — After Eight életérzés. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['menta csokoládé gelato', 'after eight gelato', 'mentás csoki fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 245, title: 'Crema di Mascarpone Gelato', slug: 'crema-mascarpone-gelato',
      description: 'Mascarpone és vaníliakivonat — az olasz tejszín teljessége. A 25 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Mascarpone és vaníliakivonat — az olasz tejszín teljessége. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['mascarpone gelato', 'olasz krémsajt fagylalt', 'mascarpone recept'],
      ingredients: [], steps: []
    },
  {
      id: 246, title: 'Torrone Siciliano Gelato', slug: 'torrone-siciliano-gelato',
      description: 'Szicíliai mandulás torrone (nugát) darabok fagylaltban. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Szicíliai mandulás torrone (nugát) darabok fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['torrone gelato', 'nugát fagylalt', 'szicíliai gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 247, title: 'Cannolo Gelato', slug: 'cannolo-gelato',
      description: 'Cannolo tészta és ricotta krém ízű szicíliai gelato. 35 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Cannolo tészta és ricotta krém ízű szicíliai gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['cannolo gelato', 'szicíliai csőfánk fagylalt', 'cannoli gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 248, title: 'Pistacchio Salato Gelato', slug: 'pistacchio-salato-gelato',
      description: 'Sós pisztácia és karamell — édes-sós kontrasztpár gelatoban. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Sós pisztácia és karamell — édes-sós kontrasztpár gelatoban. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['sós pisztácia gelato', 'édes sós fagylalt', 'salato gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 249, title: 'Yogurt e Fragola Gelato', slug: 'yogurt-fragola-gelato',
      description: 'Görög joghurt és szamóca kombinációja olasz gelato stílusban. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Görög joghurt és szamóca kombinációja olasz gelato stílusban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['joghurtos eper gelato', 'yogurt fragola', 'joghurt gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 250, title: 'Pesca Bianca Gelato', slug: 'pesca-bianca-gelato',
      description: 'Fehér őszibarack és vanília — a legklasszikusabb olasz nyári kombináció. A 50 perc előkészítési idő után a türelem biztosan megtérül. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Fehér őszibarack és vanília — a legklasszikusabb olasz nyári kombináció. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['őszibarack gelato', 'pesca fagylalt', 'olasz barack gelato'],
      ingredients: [], steps: []
    },
  {
      id: 251, title: 'Arancia Rossa Gelato', slug: 'arancia-rossa-gelato',
      description: 'Vérnarancs szicíliai módra — intenzív piros, édes-savas. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Vérnarancs szicíliai módra — intenzív piros, édes-savas. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['vérnarancs gelato', 'arancia rossa fagylalt', 'szicíliai vérnarancs fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 252, title: 'Mandarino Gelato', slug: 'mandarino-gelato',
      description: 'Friss mandarin héjával és levével — mediterrán tél fagylaltban. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Friss mandarin héjával és levével — mediterrán tél fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['mandarin gelato', 'olasz mandarin fagylalt', 'mandarinos gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 253, title: 'Lampone Intenso Gelato', slug: 'lampone-intenso-gelato',
      description: 'Friss málna olasz gelato stílusban — tömör és intenzív. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Friss málna olasz gelato stílusban — tömör és intenzív. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['málna gelato', 'lampone fagylalt', 'olasz málna gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 254, title: 'More di Bosco Gelato', slug: 'more-bosco-gelato',
      description: 'Szeder és vadkörte kombináció — erdőjáró olasz módra. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Szeder és vadkörte kombináció — erdőjáró olasz módra. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['szedres gelato', 'more gelato', 'erdei gyümölcs gelato'],
      ingredients: [], steps: []
    },
  {
      id: 255, title: 'Albicocca Gelato', slug: 'albicocca-gelato',
      description: 'Érett kajszi és mandulaaroma — dél-olasz nyár ízvilága. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Érett kajszi és mandulaaroma — dél-olasz nyár ízvilága. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['kajszi gelato', 'albicocca fagylalt', 'szicíliai kajszi gelato'],
      ingredients: [], steps: []
    },
  {
      id: 256, title: 'Nocciolata Vegana Gelato', slug: 'nocciolata-vegana-gelato',
      description: 'Nocciolata (vegán alternatíva) alapú mogyorós-csokoládés gelato. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Nocciolata (vegán alternatíva) alapú mogyorós-csokoládés gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['nocciolata gelato', 'vegán csoki mogyoró gelato', 'mogyorós krémes fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 257, title: 'Pinoli e Vaniglia Gelato', slug: 'pinoli-vaniglia-gelato',
      description: 'Pirított fenyőmag és vanília — liguriai fenyőerők fagylaltban. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Pirított fenyőmag és vanília — liguriai fenyőerők fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['fenyőmag gelato', 'pinoli fagylalt', 'liguriai gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 258, title: 'Banana Matura Gelato', slug: 'banana-matura-gelato',
      description: 'Túlérett banán intenzív édes ízű gelato olasz stílusban. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Túlérett banán intenzív édes ízű gelato olasz stílusban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['banán gelato', 'érett banán fagylalt', 'banana gelato'],
      ingredients: [], steps: []
    },
  {
      id: 259, title: 'Lampone e Basilico Gelato', slug: 'lampone-basilico-gelato',
      description: 'Málna és friss bazsalikom — meglepő, de teljesen harmonikus pár. A 50 perc előkészítési idő után a türelem biztosan megtérül. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Málna és friss bazsalikom — meglepő, de teljesen harmonikus pár. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['málna bazsalikom gelato', 'fűszeres málna fagylalt', 'bazsalikomos gelato'],
      ingredients: [], steps: []
    },
  {
      id: 260, title: 'Peperoncino e Cioccolato Gelato', slug: 'peperoncino-cioccolato-gelato',
      description: 'Chili és étcsokoládé — mexikói-olasz keresztezés tüzes fagylaltban. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Chili és étcsokoládé — mexikói-olasz keresztezés tüzes fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['csili csokoládé gelato', 'peperoncino fagylalt', 'fűszeres csokoládé gelato'],
      ingredients: [], steps: []
    },
  {
      id: 261, title: 'Matcha Yuzu Gelato', slug: 'matcha-yuzu-gelato',
      description: 'Ceremonial matcha és japán yuzu citrus — keleti harmónia. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Ceremonial matcha és japán yuzu citrus — keleti harmónia. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['matcha yuzu gelato', 'japán fagylalt recept', 'yuzu gelato'],
      ingredients: [], steps: []
    },
  {
      id: 262, title: 'Hojicha Gelato', slug: 'hojicha-gelato',
      description: 'Pörkölt japán hojicha tea füstös-karamelles ízű gelato. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Pörkölt japán hojicha tea füstös-karamelles ízű gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['hojicha gelato', 'pörkölt tea fagylalt', 'japán hojicha fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 263, title: 'Cardamom e Rosa Gelato', slug: 'cardamom-rosa-gelato',
      description: 'Kardamom és rózsa — indiai kulfi ihlette olasz gelato. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Kardamom és rózsa — indiai kulfi ihlette olasz gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['kardamom rózsa gelato', 'indiai ihletésű gelato', 'kulfi stílusú fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 264, title: 'Zafferano e Miele Gelato', slug: 'zafferano-miele-gelato',
      description: 'Iráni sáfrány és akácméz — luxus közel-keleti fagylaltban. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Iráni sáfrány és akácméz — luxus közel-keleti fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['sáfrány méz gelato', 'közel-keleti fagylalt', 'sáfrányos gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 265, title: 'Tahini e Miele Gelato', slug: 'tahini-miele-gelato',
      description: 'Szezámpaszta (tahini) és méz — közel-keleti ízű krémes gelato. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Szezámpaszta (tahini) és méz — közel-keleti ízű krémes gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['tahini gelato', 'szezámpaszta fagylalt', 'közel-keleti gelato'],
      ingredients: [], steps: []
    },
  {
      id: 266, title: 'Baklava Gelato', slug: 'baklava-gelato',
      description: 'Méz, pisztácia, rétes tészta aroma — török édességek fagylaltban. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Méz, pisztácia, rétes tészta aroma — török édességek fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['baklava gelato', 'török fagylalt', 'pisztáciás mézes gelato'],
      ingredients: [], steps: []
    },
  {
      id: 267, title: 'Gorgonzola e Pera Gelato', slug: 'gorgonzola-pera-gelato',
      description: 'Gorgonzola kék sajt és körte — édes-sós elegáns párosítás. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Tálald kis porcióban, gelato stílusban — a minőség mindent felülír.',
      metaDescription: 'Gorgonzola kék sajt és körte — édes-sós elegáns párosítás. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['gorgonzola körte gelato', 'kéksajt fagylalt', 'sós sajtos gelato'],
      ingredients: [], steps: []
    },
  {
      id: 268, title: 'Wasabi e Zenzero Gelato', slug: 'wasabi-zenzero-gelato',
      description: 'Wasabi és gyömbér — japán ihletésű csípős-hűs gelato. Otthon is elkészíthető, ha követed a lépéseket. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Wasabi és gyömbér — japán ihletésű csípős-hűs gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['wasabi gyömbér gelato', 'japán gelato', 'csípős fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 269, title: 'Cipolla Caramellata Gelato', slug: 'cipolla-caramellata-gelato',
      description: 'Karamellizált hagyma és brie sajt — merész gasztronóm fagylalt. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Karamellizált hagyma és brie sajt — merész gasztronóm fagylalt. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['karamellizált hagyma gelato', 'sós gasztronóm fagyi', 'kísérletező gelato recept'],
      ingredients: [], steps: []
    },
  {
      id: 270, title: 'Fiore di Loto Gelato', slug: 'fiore-loto-gelato',
      description: 'Lótusz virág kivonat és fehér jázmin — egzotikus keleti gelato. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Lótusz virág kivonat és fehér jázmin — egzotikus keleti gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['lótusz gelato', 'jázmin gelato', 'egzotikus keleti fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 271, title: 'Origano e Limone Gelato', slug: 'origano-limone-gelato',
      description: 'Oregánó és citrom — mediterrán gyógynövény desszertben. Mindössze 20 perc alatt az asztalon van. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Oregánó és citrom — mediterrán gyógynövény desszertben. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['oregánó citrom gelato', 'gyógynövény gelato', 'mediterrán fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 272, title: 'Lavanda e Miele Gelato', slug: 'lavanda-miele-gelato',
      description: 'Provence-i levendula és akácméz — romantikus olasz gelato. A 25 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Provence-i levendula és akácméz — romantikus olasz gelato. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['levendula méz gelato', 'provence gelato', 'levendulás olasz fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 273, title: 'Rosmarino e Agrumi Gelato', slug: 'rosmarino-agrumi-gelato',
      description: 'Rozmaring és narancs — fűszernövény és citrus olasz harmóniája. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
      metaDescription: 'Rozmaring és narancs — fűszernövény és citrus olasz harmóniája. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['rozmaring citrus gelato', 'mediterrán fűszer gelato', 'rosmarino fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 274, title: 'Tartufo Nero Gelato', slug: 'tartufo-nero-gelato',
      description: 'Fekete szarvasgomba és vaníliás krém — prémium olasz gasztronómia. A 35 perc munkafázis után a hűtő elvégzi a többit. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Fekete szarvasgomba és vaníliás krém — prémium olasz gasztronómia. — fagyi.com',
      category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['szarvasgomba gelato', 'tartufo nero fagylalt', 'prémium olasz gelato'],
      ingredients: [], steps: []
    },
  {
      id: 275, title: 'Aceto Balsamico Gelato', slug: 'aceto-balsamico-gelato',
      description: 'Modenai balzsamecet és eper — szavazatos édes-savas kontrasztpár. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
      metaDescription: 'Modenai balzsamecet és eper — szavazatos édes-savas kontrasztpár. — fagyi.com',
      category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['balzsamecet gelato', 'aceto gelato', 'modena fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 276, title: 'Parmigiano Gelato', slug: 'parmigiano-gelato',
      description: 'Parmigiano Reggiano és méz — olasz sajt fagylaltban. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
      metaDescription: 'Parmigiano Reggiano és méz — olasz sajt fagylaltban. — fagyi.com',
      category: 'Gelato', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['parmezán gelato', 'sajtos gelato', 'olasz sajt fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 277, title: 'Vérnarancs Campari Sorbet', slug: 'vernarancs-campari-sorbet',
      description: 'Vérnarancs lé és Campari aperitif — aperitif-sorbetként is tálalható. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Vérnarancs lé és Campari aperitif — aperitif-sorbetként is tálalható. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['vérnarancs sorbet', 'campari fagyi', 'ünnepi sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 278, title: 'Yuzu Citrus Sorbet', slug: 'yuzu-citrus-sorbet',
      description: 'Japán yuzu citrus intenzív aromája — teljesen egyedi sorbet élmény. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Japán yuzu citrus intenzív aromája — teljesen egyedi sorbet élmény. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['yuzu sorbet', 'japán citrus fagyi', 'yuzu recept'],
      ingredients: [], steps: []
    },
  {
      id: 279, title: 'Passiógyümölcs Sorbet', slug: 'passiogyumolcs-sorbet',
      description: 'Sárga marakuja és citromlé — trópusi savi robbant a szájban. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Sárga marakuja és citromlé — trópusi savi robbant a szájban. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['marakuja sorbet', 'passiógyümölcs fagyi', 'trópusi sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 280, title: 'Rambután Sorbet', slug: 'rambutan-sorbet',
      description: 'Édes rambután lychee-szerű ízű frissítő egzotikus sorbet. Otthon is elkészíthető, ha követed a lépéseket. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Édes rambután lychee-szerű ízű frissítő egzotikus sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['rambután sorbet', 'egzotikus fagyi', 'ázsiai gyümölcs sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 281, title: 'Papaya Lime Sorbet', slug: 'papaya-lime-sorbet',
      description: 'Édes papaya és friss lime — Karib-tenger fagylaltban. 25 perc a tényleges munka — a várakozás megéri. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Édes papaya és friss lime — Karib-tenger fagylaltban. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['papaya sorbet', 'lime fagyi', 'trópusi gyümölcs sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 282, title: 'Guava Sorbet', slug: 'guava-sorbet',
      description: 'Trópusi guava koncentrált, édes-savas sorbet — intenzív rózsaszín. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Trópusi guava koncentrált, édes-savas sorbet — intenzív rózsaszín. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['guava sorbet', 'guavás fagyi', 'egzotikus sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 283, title: 'Kókuszlíchi Sorbet', slug: 'kokuszlichi-sorbet',
      description: 'Kókusztej és lychee — ázsia cukrászdájából a hűtőbe. A 35 perc munkafázis után a hűtő elvégzi a többit. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Kókusztej és lychee — ázsia cukrászdájából a hűtőbe. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['kókusz lychee sorbet', 'ázsiai sorbet', 'lichi fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 284, title: 'Fekete Áfonya Sorbet', slug: 'fekete-afonya-sorbet',
      description: 'Vadon szedett fekete áfonya antioxidáns-bomba sorbet. A 40 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Vadon szedett fekete áfonya antioxidáns-bomba sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['fekete áfonya sorbet', 'bogyós sorbet', 'erdei sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 285, title: 'Hibiszkusz Ribizli Sorbet', slug: 'hibiszkusz-ribizli-sorbet',
      description: 'Hibiszkusz virágból főtt szirup és ribizli — bíborpiros ragyogás. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Hibiszkusz virágból főtt szirup és ribizli — bíborpiros ragyogás. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['hibiszkusz sorbet', 'ribizlilé sorbet', 'virágos sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 286, title: 'Uborka Gin Sorbet', slug: 'uborka-gin-sorbet',
      description: 'Friss uborka és száraz gin — a leghűsítőbb alkoholos sorbet. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Friss uborka és száraz gin — a leghűsítőbb alkoholos sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['uborka sorbet', 'gin fagyi', 'uborka gin sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 287, title: 'Mentás Körte Sorbet', slug: 'mentas-korte-sorbet',
      description: 'Érett körte és friss menta — zöld-frissítő nyári sorbetpár. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Érett körte és friss menta — zöld-frissítő nyári sorbetpár. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['mentás körte sorbet', 'körte menta fagyi', 'friss sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 288, title: 'Mangóstan Sorbet', slug: 'mangostán-sorbet',
      description: 'A trópusok királynője — mangóstan gyümölcs intenzív sorbet. Mindössze 15 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'A trópusok királynője — mangóstan gyümölcs intenzív sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['mangóstan sorbet', 'egzotikus gyümölcs fagyi', 'ázsiai sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 289, title: 'Jabuticaba Sorbet', slug: 'jabuticaba-sorbet',
      description: 'Brazil csodabogyóból (jabuticaba) — lilás-fekete intenzív sorbet. Némi konyhai tapasztalattal bátran belevághat bárki. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Brazil csodabogyóból (jabuticaba) — lilás-fekete intenzív sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['jabuticaba sorbet', 'brazil fagyi', 'egzotikus bogyó sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 290, title: 'Durián Sorbet', slug: 'durian-sorbet',
      description: 'Az ismerős durian krémesen, sorbet formában — merész ízkaland. A 25 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Az ismerős durian krémesen, sorbet formában — merész ízkaland. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['durián sorbet', 'durian fagyi', 'egzotikus-merész sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 291, title: 'Avokádó Lime Sorbet', slug: 'avokado-lime-sorbet',
      description: 'Krémes avokádó és lime — vegán, egészséges és krémes sorbet. A 30 perc munkafázis után a hűtő elvégzi a többit. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Krémes avokádó és lime — vegán, egészséges és krémes sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['avokádó sorbet', 'lime fagyi', 'vegán sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 292, title: 'Görögdinnye Bazsalikom Sorbet', slug: 'gorogdinnye-bazsalikom-sorbet',
      description: 'Friss görögdinnye és friss bazsalikom — a nyár esszenciája. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Friss görögdinnye és friss bazsalikom — a nyár esszenciája. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['görögdinnye sorbet', 'bazsalikom fagyi', 'dinnye sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 293, title: 'Grapefruit Campari Sorbet', slug: 'grapefruit-campari-sorbet',
      description: 'Keserű grapefruit és Campari aperitif — felnőtt aperitif sorbet. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Keserű grapefruit és Campari aperitif — felnőtt aperitif sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['grapefruit sorbet', 'campari fagyi', 'aperitif sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 294, title: 'Tamarind Sorbet', slug: 'tamarind-sorbet',
      description: 'Indiai tamarind savanyú-édes íze pohárban — egzotikus kaland. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Indiai tamarind savanyú-édes íze pohárban — egzotikus kaland. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['tamarind sorbet', 'indiai fagyi', 'savanyú édes sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 295, title: 'Kaktuszfüge Sorbet', slug: 'kaktuszfuge-sorbet',
      description: 'Szicíliai kaktuszfüge (fichi d India) magenta-bíbor sorbet. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Szicíliai kaktuszfüge (fichi d India) magenta-bíbor sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['kaktuszfüge sorbet', 'szicíliai fagyi', 'kaktusz sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 296, title: 'Csillaggyümölcs Sorbet', slug: 'csillaggyumolcs-sorbet',
      description: 'Trópusi csillaggyümölcs (carambola) frissítő savanyú-édes sorbet. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Trópusi csillaggyümölcs (carambola) frissítő savanyú-édes sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['csillaggyümölcs sorbet', 'carambola fagyi', 'egzotikus sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 297, title: 'Feketecseresznye Sorbet', slug: 'feketecseresznye-sorbet',
      description: 'Morello meggy és feketecseresznye — mélybíbor intenzív sorbet. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Morello meggy és feketecseresznye — mélybíbor intenzív sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['feketecseresznye sorbet', 'morello fagyi', 'cseresznye sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 298, title: 'Narancs Kardamom Sorbet', slug: 'narancs-kardamom-sorbet',
      description: 'Friss narancs és kardamom — indiai ihletésű citrusos sorbet. Otthon is elkészíthető, ha követed a lépéseket. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Friss narancs és kardamom — indiai ihletésű citrusos sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['narancs kardamom sorbet', 'fűszeres citrus fagyi', 'kardamom sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 299, title: 'Grüntea Citrom Sorbet', slug: 'gruntea-citrom-sorbet',
      description: 'Zöldtea por és citrom — frissítő, alacsony kalóriás sorbet. A 25 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Zöldtea por és citrom — frissítő, alacsony kalóriás sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['zöldtea citrom sorbet', 'matcha citrus fagyi', 'tea sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 300, title: 'Rózsa Limonádé Sorbet', slug: 'rozsa-limonade-sorbet',
      description: 'Rózsa víz és citromlé — rózsaszín-arany limonádé sorbet. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Rózsa víz és citromlé — rózsaszín-arany limonádé sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['rózsa limonádé sorbet', 'virágos citrus fagyi', 'rózsa sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 301, title: 'Fehér Szőlő Muscat Sorbet', slug: 'feher-szolo-muscat-sorbet',
      description: 'Friss muscat szőlőből — boros, édes, aromás sorbet. Otthon is elkészíthető, ha követed a lépéseket. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Friss muscat szőlőből — boros, édes, aromás sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['muscat sorbet', 'szőlős fagyi', 'boros sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 302, title: 'Kék Szőlő Sorbet', slug: 'kek-szolo-sorbet',
      description: 'Sötétkék szőlőből és pár csepp balzsamecetből — olasz ihletés. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Sötétkék szőlőből és pár csepp balzsamecetből — olasz ihletés. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['kék szőlő sorbet', 'szőlős fagyi', 'borszerű sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 303, title: 'Kvitteni Sorbet', slug: 'kvitteni-sorbet',
      description: 'Birs gyümölcsből (birsalma) — savanykás-virágos mediterrán sorbet. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Birs gyümölcsből (birsalma) — savanykás-virágos mediterrán sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['birs sorbet', 'birsalma fagyi', 'mediterrán sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 304, title: 'Füge Méz Sorbet', slug: 'fuge-mez-sorbet',
      description: 'Érett füge és akácméz — a Földközi-tenger édessége pohárban. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Érett füge és akácméz — a Földközi-tenger édessége pohárban. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['fügés sorbet', 'méz fagyi', 'füge méz sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 305, title: 'Pir Citrus Sorbet', slug: 'pir-citrus-sorbet',
      description: 'Vér- és sima narancs + citrom + grapefruit — citrus szimfónia. A 60 perc előkészítési idő után a türelem biztosan megtérül. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Vér- és sima narancs + citrom + grapefruit — citrus szimfónia. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['citrus sorbet', 'vegyes citrus fagyi', 'négy citrus sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 306, title: 'Fekete Bodza Sorbet', slug: 'fekete-bodza-sorbet',
      description: 'Friss érett bodza bogyóból — erdő illatú, mélybíbor sorbet. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Friss érett bodza bogyóból — erdő illatú, mélybíbor sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['bodza sorbet', 'bodzabogyó fagyi', 'erdei sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 307, title: 'Szamóca Rhubarb Sorbet', slug: 'szamoca-rhubarb-sorbet',
      description: 'Szamóca és rebarbara — savanyú-édes klasszikus brit kombináció. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Friss gyümölcs, minimális cukor — nyár legtisztább íze pohárban.',
      metaDescription: 'Szamóca és rebarbara — savanyú-édes klasszikus brit kombináció. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['rebarbara sorbet', 'rhubarb fagyi', 'szamóca rebarbara sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 308, title: 'Mangó Habanero Sorbet', slug: 'mango-habanero-sorbet',
      description: 'Trópusi mangó és csípős habanero — tüzes-frissítő kontrasztpár. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Trópusi mangó és csípős habanero — tüzes-frissítő kontrasztpár. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['mangó csípős sorbet', 'habanero fagyi', 'csípős mangó sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 309, title: 'Citromfű Uborka Sorbet', slug: 'citromfu-uborka-sorbet',
      description: 'Citromfű és uborka — kertből a tálkába, alacsony kalóriásan. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Citromfű és uborka — kertből a tálkába, alacsony kalóriásan. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['citromfű sorbet', 'uborka fagyi', 'zöld frissítő sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 310, title: 'Datolya Rum Sorbet', slug: 'datolya-rum-sorbet',
      description: 'Medjool datolya és finom rum — karibi találkozás sorbet formában. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Medjool datolya és finom rum — karibi találkozás sorbet formában. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['datolya sorbet', 'rum fagyi', 'karibi sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 311, title: 'Kókuszvíz Ananász Sorbet', slug: 'kokuszviz-ananas-sorbet',
      description: 'Hidratáló kókuszvíz és friss ananász — trópusi sport-sorbet. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Hidratáló kókuszvíz és friss ananász — trópusi sport-sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['kókuszvíz sorbet', 'ananász fagyi', 'hidratáló sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 312, title: 'Lychee Rózsa Sorbet', slug: 'lychee-rozsa-sorbet',
      description: 'Lychee és rózsa víz — kínai cukrászdák lelke. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Lychee és rózsa víz — kínai cukrászdák lelke. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['lychee sorbet', 'rózsa fagyi', 'ázsiai sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 313, title: 'Fekete Szeder Eper Sorbet', slug: 'fekete-szeder-eper-sorbet',
      description: 'Szeder és eper — bogyós nyári duett intenzív sorbet formában. A 50 perc előkészítési idő után a türelem biztosan megtérül. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Szeder és eper — bogyós nyári duett intenzív sorbet formában. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['szeder eper sorbet', 'bogyós fagyi', 'nyári sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 314, title: 'Szilva Gyömbér Sorbet', slug: 'szilva-gyombér-sorbet',
      description: 'Érett szilva és friss gyömbér — őszi csípős-édes sorbet. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Érett szilva és friss gyömbér — őszi csípős-édes sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['szilva sorbet', 'gyömbér fagyi', 'szilva gyömbér recept'],
      ingredients: [], steps: []
    },
  {
      id: 315, title: 'Citromhéj Limoncello Sorbet', slug: 'citromhej-limoncello-sorbet',
      description: 'Limoncello és friss citromhéj — az amalfi part sorbetje. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Limoncello és friss citromhéj — az amalfi part sorbetje. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['limoncello sorbet', 'citromhéj fagyi', 'olasz alkoholos sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 316, title: 'Pomelo Sorbet', slug: 'pomelo-sorbet',
      description: 'Pomelo — a grapefruit elegáns nagybátyja — frissítő savas sorbet. Egy kis előkészítést igényel, de az eredmény minden percet megér. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Pomelo — a grapefruit elegáns nagybátyja — frissítő savas sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['pomelo sorbet', 'pompelmos fagyi', 'citrus sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 317, title: 'Áfonya Lime Sorbet', slug: 'afonya-lime-sorbet',
      description: 'Friss áfonya és lime — antioxidáns-bomba frissítő sorbet. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Tejtermék- és tojásmentes — könnyű, frissítő és természetesen vegán.',
      metaDescription: 'Friss áfonya és lime — antioxidáns-bomba frissítő sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['áfonya lime sorbet', 'bogyós lime fagyi', 'kék sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 318, title: 'Kókusz Ananász Pina Colada Sorbet', slug: 'kokusz-ananas-pina-colada-sorbet',
      description: 'Pina Colada sorbet formában — rum, kókusz és ananász. A 30 perc munkafázis után a hűtő elvégzi a többit. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Pina Colada sorbet formában — rum, kókusz és ananász. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['pina colada sorbet', 'karibi fagyi', 'kókuszos ananász sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 319, title: 'Epres Rhubarb Sorbet', slug: 'epres-rhubarb-sorbet',
      description: 'Friss eper és rebarbara — tavaszi brit klasszikus sorbet. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Friss gyümölcs, minimális cukor — nyár legtisztább íze pohárban.',
      metaDescription: 'Friss eper és rebarbara — tavaszi brit klasszikus sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['epres rebarbara sorbet', 'eper rhubarb fagyi', 'tavaszi sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 320, title: 'Szárított Gyümölcs Sorbet', slug: 'szarított-gyumolcs-sorbet',
      description: 'Aszalt sárgabarack és áfonya — koncentrált gyümölcs sorbet. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Aszalt sárgabarack és áfonya — koncentrált gyümölcs sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['aszalt gyümölcs sorbet', 'szárított barack fagyi', 'koncentrált sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 321, title: 'Mangóstan Passió Sorbet', slug: 'mangostan-passio-sorbet',
      description: 'Mangóstan és passiógyümölcs — egzotikus kettős sorbet. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Mangóstan és passiógyümölcs — egzotikus kettős sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['mangóstan passió sorbet', 'dupla egzotikus fagyi', 'trópusi kettős sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 322, title: 'Baracklé Vanília Sorbet', slug: 'baracklé-vanilia-sorbet',
      description: 'Friss barackból facsart lé és vanília — egyszerű, frissítő sorbet. Némi konyhai tapasztalattal bátran belevághat bárki. Aperitifként vagy desszertként egyaránt tálalható.',
      metaDescription: 'Friss barackból facsart lé és vanília — egyszerű, frissítő sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['barackos sorbet', 'vanília sorbet fagyi', 'barack sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 323, title: 'Mandarinzselé Sorbet', slug: 'mandarinzselésorbet',
      description: 'Friss mandarin zselé-szerű textúrájú könnyű sorbet. A 60 perc előkészítési idő után a türelem biztosan megtérül. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Friss mandarin zselé-szerű textúrájú könnyű sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['mandarin zselé sorbet', 'citrus fagyi', 'mandarin sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 324, title: 'Tavaszi Retek Sorbet', slug: 'tavaszi-retek-sorbet',
      description: 'Merész tavaszi kombináció: retek, áfonya és méz sorbet. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Merész tavaszi kombináció: retek, áfonya és méz sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['retek sorbet', 'tavaszi fagyi', 'zöldség sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 325, title: 'Rózsa Framboise Sorbet', slug: 'rozsa-framboise-sorbet',
      description: 'Framboise (málna likőr) és rózsa víz — virágos-gyümölcsös. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Framboise (málna likőr) és rózsa víz — virágos-gyümölcsös. — fagyi.com',
      category: 'Sorbet', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['framboise sorbet', 'málna likőr fagyi', 'virágos sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 326, title: 'Ananász Koriander Sorbet', slug: 'ananas-koriander-sorbet',
      description: 'Friss ananász és friss koriander — thai ihletésű sorbet. Több lépésből áll, de a végeredmény cukrászdai minőségű. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
      metaDescription: 'Friss ananász és friss koriander — thai ihletésű sorbet. — fagyi.com',
      category: 'Sorbet', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['ananász koriander sorbet', 'thai fagyi', 'fűszeres trópusi sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 327, title: 'Sárgabarack Levendula Fagylalt', slug: 'sargabarack-levendula-fagylalt',
      description: 'Friss sárgabarack és provence-i levendula — nyári kertben termett ízpár. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Friss sárgabarack és provence-i levendula — nyári kertben termett ízpár. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['sárgabarack levendula fagylalt', 'barack levendula fagyi', 'levendulás fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 328, title: 'Eper Balzsamecet Fagylalt', slug: 'eper-balzsamecet-fagylalt',
      description: 'Friss eper és érlelt balzsamecet — olasz gasztronóm párosítás. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Szezonális gyümölcsből a legjobb — érett alapanyag, csodás eredmény.',
      metaDescription: 'Friss eper és érlelt balzsamecet — olasz gasztronóm párosítás. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['eper balzsamecet fagylalt', 'balsamic eper fagyi', 'gourmet eper fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 329, title: 'Áfonya Kókusz Fagylalt', slug: 'afonya-kokusz-fagylalt',
      description: 'Áfonya és kókusztej — antioxidáns és trópusi egyenlő. A 40 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Áfonya és kókusztej — antioxidáns és trópusi egyenlő. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['áfonya kókusz fagylalt', 'bogyós trópusi fagyi', 'áfonya recept'],
      ingredients: [], steps: []
    },
  {
      id: 330, title: 'Mangó Passió Fagylalt', slug: 'mango-passio-fagylalt',
      description: 'Mangó és passiógyümölcs kettős — trópusi szuperpár. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Mangó és passiógyümölcs kettős — trópusi szuperpár. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['mangó passió fagylalt', 'trópusi duett fagyi', 'mangó fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 331, title: 'Kiwi Banán Fagylalt', slug: 'kiwi-banan-fagylalt',
      description: 'Édes kiwi és krémes banán — természetes édességgel. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
      metaDescription: 'Édes kiwi és krémes banán — természetes édességgel. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['kiwi banán fagylalt', 'zöld gyümölcs fagyi', 'kiwi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 332, title: 'Ananász Gyömbér Fagylalt', slug: 'ananas-gyombér-fagylalt',
      description: 'Friss ananász és reselt gyömbér — trópusi-fűszeres kombó. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Friss ananász és reselt gyömbér — trópusi-fűszeres kombó. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['ananász gyömbér fagylalt', 'fűszeres trópusi fagyi', 'gyömbéres fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 333, title: 'Szilva Vanília Fagylalt', slug: 'szilva-vanilia-fagylalt',
      description: 'Szilvalekvár és vanília — őszi kert a pohárban. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Szilvalekvár és vanília — őszi kert a pohárban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['szilva vanília fagylalt', 'szilvás fagyi', 'őszi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 334, title: 'Görögdinnye Menta Fagylalt', slug: 'gorogdinnye-menta-fagylalt',
      description: 'Friss görögdinnye és menta — a legfrissítőbb nyári kombináció. Mindössze 20 perc alatt az asztalon van. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Friss görögdinnye és menta — a legfrissítőbb nyári kombináció. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['görögdinnye menta fagylalt', 'dinnye fagyi', 'nyári frissítő fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 335, title: 'Körte Fahéjas Fagylalt', slug: 'korte-fahéjas-fagylalt',
      description: 'Érett körte és fahéj — őszi kert az asztalon. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Érett körte és fahéj — őszi kert az asztalon. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['körte fahéjas fagylalt', 'körte fagyi', 'őszi fahéjas fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 336, title: 'Narancs Vanília Fagylalt', slug: 'narancs-vanilia-fagylalt',
      description: 'Friss narancs leve és bourbon vanília — mediterrán elegancia. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Friss narancs leve és bourbon vanília — mediterrán elegancia. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['narancs vanília fagylalt', 'citrusos fagyi', 'narancs fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 337, title: 'Ribizli Eper Fagylalt', slug: 'ribizli-eper-fagylalt',
      description: 'Piros ribizli és szamóca — nyár legszebb bogyós kombinációja. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Szezonális gyümölcsből a legjobb — érett alapanyag, csodás eredmény.',
      metaDescription: 'Piros ribizli és szamóca — nyár legszebb bogyós kombinációja. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['ribizli eper fagylalt', 'bogyós fagyi', 'ribizli szamóca fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 338, title: 'Fügés Gesztenye Fagylalt', slug: 'fuges-gesztenye-fagylalt',
      description: 'Érett füge és gesztenyepüré — mediterrán-őszi találkozás. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Szezonális gyümölcsből a legjobb — érett alapanyag, csodás eredmény.',
      metaDescription: 'Érett füge és gesztenyepüré — mediterrán-őszi találkozás. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['fügés gesztenye fagylalt', 'füge fagyi', 'mediterrán őszi fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 339, title: 'Gesztenye Őszibarack Fagylalt', slug: 'gesztenye-oszibarack-fagylalt',
      description: 'Gesztenyekrém és friss őszibarack — édességek duettje. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Gesztenyekrém és friss őszibarack — édességek duettje. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['gesztenye őszibarack fagylalt', 'őszi gyümölcs fagyi', 'gesztenye barack fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 340, title: 'Szamóca Rhubarb Fagylalt', slug: 'szamoca-rhubarb-fagylalt',
      description: 'Szamóca és rebarbara kompót — savanykás-édes brit klasszikus. A 50 perc előkészítési idő után a türelem biztosan megtérül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Szamóca és rebarbara kompót — savanykás-édes brit klasszikus. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['rebarbara szamóca fagylalt', 'rhubarb fagyi', 'tavaszi fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 341, title: 'Csipkebogyó Fagylalt', slug: 'csipkebogyó-fagylalt',
      description: 'Csipkebogyó szirup — vadon termett téli C-vitamin-bomba. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
      metaDescription: 'Csipkebogyó szirup — vadon termett téli C-vitamin-bomba. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['csipkebogyó fagylalt', 'vad gyümölcs fagyi', 'csipkebogyó recept'],
      ingredients: [], steps: []
    },
  {
      id: 342, title: 'Szeder Alma Fagylalt', slug: 'szeder-alma-fagylalt',
      description: 'Feketeszeder és édes alma — őszi kerti szüret fagylaltban. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
      metaDescription: 'Feketeszeder és édes alma — őszi kerti szüret fagylaltban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['szeder alma fagylalt', 'kerti gyümölcs fagyi', 'szeder alma recept'],
      ingredients: [], steps: []
    },
  {
      id: 343, title: 'Málna Licsi Fagylalt', slug: 'malnas-licsi-fagylalt',
      description: 'Málna és lychee — francia-ázsiai gyümölcspárosítás. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Málna és lychee — francia-ázsiai gyümölcspárosítás. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['málna lychee fagylalt', 'piros-fehér fagyi', 'málna licsi recept'],
      ingredients: [], steps: []
    },
  {
      id: 344, title: 'Tropikus Mix Fagylalt', slug: 'tropikus-mix-fagylalt',
      description: 'Mangó, ananász, papaya és kókusz — trópusi kaland egy pohárban. Több lépésből áll, de a végeredmény cukrászdai minőségű. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
      metaDescription: 'Mangó, ananász, papaya és kókusz — trópusi kaland egy pohárban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['trópusi mix fagylalt', 'egzotikus gyümölcs fagyi', 'mix trópusi fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 345, title: 'Cseresznye Vanília Fagylalt', slug: 'cseresznye-vanilia-fagylalt',
      description: 'Friss cseresznye és bourbon vanília — nyári kert remeke. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Friss cseresznye és bourbon vanília — nyári kert remeke. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['cseresznye vanília fagylalt', 'cherry vanilla fagyi', 'cseresznye fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 346, title: 'Piros Áfonya Cranberry Fagylalt', slug: 'piros-afonya-cranberry-fagylalt',
      description: 'Cranberry és áfonya — savanykás téli bogyósok fagylaltban. Otthon is elkészíthető, ha követed a lépéseket. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Cranberry és áfonya — savanykás téli bogyósok fagylaltban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['cranberry fagylalt', 'vörös áfonya fagyi', 'savanykás bogyós fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 347, title: 'Kajszibarack Menta Fagylalt', slug: 'kajszibarack-menta-fagylalt',
      description: 'Friss kajszibarack és menta — nyár frissessége pohárban. 40 perc a tényleges munka — a várakozás megéri. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Friss kajszibarack és menta — nyár frissessége pohárban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['kajszibarack menta fagylalt', 'kajszi fagyi', 'barack menta fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 348, title: 'Alma Karamell Fahéjas Fagylalt', slug: 'alma-karamell-fahéjas-fagylalt',
      description: 'Sült alma, házi karamell és fahéj — őszi tűz fagylaltban. A 45 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Sült alma, házi karamell és fahéj — őszi tűz fagylaltban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['alma karamell fagylalt', 'tarte tatin fagyi', 'karamelles alma recept'],
      ingredients: [], steps: []
    },
  {
      id: 349, title: 'Szeder Citrom Fagylalt', slug: 'szeder-citrom-fagylalt',
      description: 'Vadon szeder és friss citromlé — kontrasztos ízű fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Vadon szeder és friss citromlé — kontrasztos ízű fagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['szeder citrom fagylalt', 'savanyú szeder fagyi', 'szeder recept'],
      ingredients: [], steps: []
    },
  {
      id: 350, title: 'Eper Rózsa Fagylalt', slug: 'eper-rozsa-fagylalt',
      description: 'Szamóca és rózsa víz — romantikus, virágos nyári fagylalt. A 60 perc előkészítési idő után a türelem biztosan megtérül. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Szamóca és rózsa víz — romantikus, virágos nyári fagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['eper rózsa fagylalt', 'virágos eper fagyi', 'rózsa eper recept'],
      ingredients: [], steps: []
    },
  {
      id: 351, title: 'Ananász Kókusz Fagylalt', slug: 'ananas-kokusz-fagylalt',
      description: 'Friss ananász és kókuszalap — a Pina Colada fagylalt változata. Mindössze 15 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Friss ananász és kókuszalap — a Pina Colada fagylalt változata. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['ananász kókusz fagylalt', 'pina colada fagyi', 'kókuszos ananász'],
      ingredients: [], steps: []
    },
  {
      id: 352, title: 'Vadmálna Fagylalt', slug: 'vadmalna-fagylalt',
      description: 'Vadon szedett hegyi málnából — intenzívebb, vadabb ízvilág. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Vadon szedett hegyi málnából — intenzívebb, vadabb ízvilág. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['vadmálna fagylalt', 'hegyi málna fagyi', 'vad gyümölcs fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 353, title: 'Fekete Füge Fagylalt', slug: 'fekete-fuge-fagylalt',
      description: 'Fekete érett füge és kecskesajt habos krém — édes-sós páros. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
      metaDescription: 'Fekete érett füge és kecskesajt habos krém — édes-sós páros. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['fekete füge fagylalt', 'kecskesajtos fagyi', 'édes sós fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 354, title: 'Mango Cardamon Fagylalt', slug: 'mango-kardamon-fagylalt',
      description: 'Mangó és kardamom — indiai kulfi ihlette gyümölcsfagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Mangó és kardamom — indiai kulfi ihlette gyümölcsfagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['mangó kardamom fagylalt', 'indiai fagyi', 'mango cardamom recept'],
      ingredients: [], steps: []
    },
  {
      id: 355, title: 'Eper Gyömbér Fagylalt', slug: 'eper-gyombér-fagylalt',
      description: 'Szamóca és friss gyömbér — frissítő és kicsit csípős. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
      metaDescription: 'Szamóca és friss gyömbér — frissítő és kicsit csípős. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['eper gyömbér fagylalt', 'csípős eper fagyi', 'gyömbéres eper recept'],
      ingredients: [], steps: []
    },
  {
      id: 356, title: 'Narancs Szörbet Parfé', slug: 'narancs-szorbet-parfe',
      description: 'Narancshéjjal ízesített halvafagylalt és parfé kombinációja. Több lépésből áll, de a végeredmény cukrászdai minőségű. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Narancshéjjal ízesített halvafagylalt és parfé kombinációja. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['narancs parfé sorbet', 'citrusos parfé fagyi', 'narancs fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 357, title: 'Birsalma Citrom Fagylalt', slug: 'birsalma-citrom-fagylalt',
      description: 'Főtt birsalma citrommal — savanykás-édesen. 45 perc a tényleges munka — a várakozás megéri. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Főtt birsalma citrommal — savanykás-édesen. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['birsalma citrom fagylalt', 'birs fagyi', 'birsalma citrom recept'],
      ingredients: [], steps: []
    },
  {
      id: 358, title: 'Szilvás Ánizsos Fagylalt', slug: 'szilvas-anizsos-fagylalt',
      description: 'Szilva és csillagánizs — édes-fűszeres keleti ihletésű. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Szilva és csillagánizs — édes-fűszeres keleti ihletésű. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['szilva ánizs fagylalt', 'csillagánizs fagyi', 'fűszeres szilva recept'],
      ingredients: [], steps: []
    },
  {
      id: 359, title: 'Málna Passió Fagylalt', slug: 'malnas-passio-fagylalt',
      description: 'Málna és marakuja kettős — savanyú-édes trópusi találkozás. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
      metaDescription: 'Málna és marakuja kettős — savanyú-édes trópusi találkozás. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['málna passió fagylalt', 'marakuja eper fagyi', 'trópusi málna recept'],
      ingredients: [], steps: []
    },
  {
      id: 360, title: 'Citrus Bergamot Fagylalt', slug: 'citrus-bergamot-fagylalt',
      description: 'Bergamott citrus és zöldcitrom — illatos prémium fagylalt. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Bergamott citrus és zöldcitrom — illatos prémium fagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['bergamott citrus fagylalt', 'bergamot fagyi', 'illatos citrus recept'],
      ingredients: [], steps: []
    },
  {
      id: 361, title: 'Naspolya Fagylalt', slug: 'naspolya-fagylalt',
      description: 'Naspolya gyümölcs — ritka, édesen savanykás mediterrán fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
      metaDescription: 'Naspolya gyümölcs — ritka, édesen savanykás mediterrán fagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['naspolya fagylalt', 'medlar fagyi', 'mediterrán ritka gyümölcs'],
      ingredients: [], steps: []
    },
  {
      id: 362, title: 'Mandarinos Csoki Fagylalt', slug: 'mandarinos-csoki-fagylalt',
      description: 'Mandarin és étcsokoládé — Jaffa szelet fagylaltban. 25 perc a tényleges munka — a várakozás megéri. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Mandarin és étcsokoládé — Jaffa szelet fagylaltban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['mandarin csokoládé fagylalt', 'jaffa fagyi', 'narancsos csoki recept'],
      ingredients: [], steps: []
    },
  {
      id: 363, title: 'Fekete Cseresznye Rum Fagylalt', slug: 'fekete-cseresznye-rum-fagylalt',
      description: 'Fekete cseresznye és rum — Schwarzwälder Kirschtorte fagylaltban. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Fekete cseresznye és rum — Schwarzwälder Kirschtorte fagylaltban. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['fekete cseresznye rum fagylalt', 'schwarzwälder fagyi', 'erdő cseresznye recept'],
      ingredients: [], steps: []
    },
  {
      id: 364, title: 'Datolya Kókusz Fagylalt', slug: 'datolya-kokusz-fagylalt',
      description: 'Medjool datolya és kókusztej — arab sivatagi dessert. Otthon is elkészíthető, ha követed a lépéseket. Szezonális gyümölcsből a legjobb — érett alapanyag, csodás eredmény.',
      metaDescription: 'Medjool datolya és kókusztej — arab sivatagi dessert. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['datolya kókusz fagylalt', 'arab fagyi', 'keleti datolya recept'],
      ingredients: [], steps: []
    },
  {
      id: 365, title: 'Sárgadinnye Fagylalt', slug: 'sargadinnye-fagylalt',
      description: 'Friss sárgadinnye hűtve — könnyű, alacsony kalóriás gyümölcs fagyi. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
      metaDescription: 'Friss sárgadinnye hűtve — könnyű, alacsony kalóriás gyümölcs fagyi. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['sárgadinnye fagylalt', 'cantaloupe fagyi', 'dinnye sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 366, title: 'Sóska Citromos Fagylalt', slug: 'soska-citromos-fagylalt',
      description: 'Friss sóska és citromlé — savanykás, zöld, merész fagylalt. 45 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Friss sóska és citromlé — savanykás, zöld, merész fagylalt. — fagyi.com',
      category: 'Gyümölcs', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['sóska fagylalt', 'savanykás zöld fagyi', 'különleges zöldség fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 367, title: 'Cashew Eper Vegán Fagylalt', slug: 'cashew-eper-vegan-fagylalt',
      description: 'Áztatott cashew és friss eper — krémes, tej nélkül is bársonyos. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Áztatott cashew és friss eper — krémes, tej nélkül is bársonyos. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['vegán eper fagylalt', 'cashew fagyi', 'tejmentes eper fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 368, title: 'Kókusztejes Matcha Fagylalt', slug: 'kokusztejes-matcha-fagylalt',
      description: 'Kókusztej és ceremonial matcha — japán vegán desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű. Bizonyíték arra, hogy a vegán desszert is lehet ellenállhatatlan.',
      metaDescription: 'Kókusztej és ceremonial matcha — japán vegán desszert. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['vegán matcha fagylalt', 'kókusztejes fagyi', 'matcha recept vegan'],
      ingredients: [], steps: []
    },
  {
      id: 369, title: 'Avokádó Csokoládé Vegán Fagylalt', slug: 'avokado-csokolade-vegan-fagylalt',
      description: 'Érett avokádó és étcsokoládé — creamy vegán csoki bomba. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Érett avokádó és étcsokoládé — creamy vegán csoki bomba. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['vegán avokádó fagylalt', 'avocado chocolate fagyi', 'krémes vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 370, title: 'Mandulatejes Vaníliás Fagylalt', slug: 'mandulatejes-vanilias-fagylalt',
      description: 'Mandulatej és bourbon vanília — tejhelyettesítős klasszikus. Otthon is elkészíthető, ha követed a lépéseket. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
      metaDescription: 'Mandulatej és bourbon vanília — tejhelyettesítős klasszikus. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['vegán vaníliás fagylalt', 'mandulatej fagyi', 'tej nélküli vanília recept'],
      ingredients: [], steps: []
    },
  {
      id: 371, title: 'Banán Kókusz Vegán Fagylalt', slug: 'banan-kokusz-vegan-fagylalt',
      description: 'Érett banán és kókusztej — csak két hozzávaló, teljesen természetes. A 25 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Érett banán és kókusztej — csak két hozzávaló, teljesen természetes. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['vegán banán fagylalt', 'kókusz banán fagyi', 'két hozzávalós vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 372, title: 'Zabtejszínes Fahéjas Fagylalt', slug: 'zabtejszínes-fahéjas-fagylalt',
      description: 'Zabtej alapú, fahéjas-vaníliás vegán fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Zabtej alapú, fahéjas-vaníliás vegán fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['vegán zabtej fagylalt', 'oat milk fagyi', 'zabtejes recept'],
      ingredients: [], steps: []
    },
  {
      id: 373, title: 'Kókuszjoghurt Áfonya Fagylalt', slug: 'kokuszjoghurt-afonya-fagylalt',
      description: 'Kókuszjoghurt és friss áfonya — vegán-probiotikou. Otthon is elkészíthető, ha követed a lépéseket. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
      metaDescription: 'Kókuszjoghurt és friss áfonya — vegán-probiotikou. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['vegán áfonya fagylalt', 'kókuszjoghurt fagyi', 'probiotikus vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 374, title: 'Szójatejes Csokoládé Fagylalt', slug: 'szojatejes-csokolade-fagylalt',
      description: 'Szójatej és fair trade étcsokoládé — klasszikus vegán csoki. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Szójatej és fair trade étcsokoládé — klasszikus vegán csoki. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['vegán szójatej fagylalt', 'szója csokoládé fagyi', 'szójatejes recept'],
      ingredients: [], steps: []
    },
  {
      id: 375, title: 'Rizstejszínes Mangó Fagylalt', slug: 'rizstejszínes-mango-fagylalt',
      description: 'Rizstejszín és friss mangó — gluténmentes és vegán. A 45 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Rizstejszín és friss mangó — gluténmentes és vegán. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['vegán mangó fagylalt', 'rizstej fagyi', 'gluténmentes vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 376, title: 'Chia Mag Kókusz Fagylalt', slug: 'chia-mag-kokusz-fagylalt',
      description: 'Kókusztej és chia mag — fehérjedús vegán tápláló desszert. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Kókusztej és chia mag — fehérjedús vegán tápláló desszert. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['vegán chia mag fagylalt', 'chia seed fagyi', 'omega-3 vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 377, title: 'Szezámpaszta Méz Vegán Fagylalt', slug: 'szezampaszta-mez-vegan-fagylalt',
      description: 'Tahini és méz — közel-keleti ihletésű vegán szezámos fagylalt. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Bizonyíték arra, hogy a vegán desszert is lehet ellenállhatatlan.',
      metaDescription: 'Tahini és méz — közel-keleti ihletésű vegán szezámos fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['vegán tahini fagylalt', 'szezámpaszta fagyi', 'közel-keleti vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 378, title: 'Kesudiós Málna Vegán Fagylalt', slug: 'kesudiós-malnas-vegan-fagylalt',
      description: 'Áztatott kesudió és friss málna — vegán málna álom. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Áztatott kesudió és friss málna — vegán málna álom. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['vegán málna fagylalt', 'kesudió fagyi', 'tejmentes málna recept'],
      ingredients: [], steps: []
    },
  {
      id: 379, title: 'Mogyorókrémes Vegán Fagylalt', slug: 'mogyorokrémés-vegan-fagylalt',
      description: 'Természetes mogyoróvaj és kókusztejen — vegán Nutella fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Természetes mogyoróvaj és kókusztejen — vegán Nutella fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['vegán mogyoróvaj fagylalt', 'peanut butter fagyi', 'vegán mogyorókrémes recept'],
      ingredients: [], steps: []
    },
  {
      id: 380, title: 'Passiógyümölcs Kókusz Vegán Fagylalt', slug: 'passio-kokusz-vegan-fagylalt',
      description: 'Marakuja és kókusz — trópusi vegán fagylalt élmény. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Marakuja és kókusz — trópusi vegán fagylalt élmény. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['vegán passió fagylalt', 'marakuja kókusz fagyi', 'trópusi vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 381, title: 'Dió Dátum Vegán Fagylalt', slug: 'dio-datum-vegan-fagylalt',
      description: 'Dió és medjool dátum — természetes édesítés, teljes értékű. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
      metaDescription: 'Dió és medjool dátum — természetes édesítés, teljes értékű. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['vegán dátum fagylalt', 'dió dátum fagyi', 'természetes édes vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 382, title: 'Lila Édesburgonya Vegán Fagylalt', slug: 'lila-edesburgonya-vegan-fagylalt',
      description: 'Lila édesburgonya és kókusztej — gyönyörű lila vegán fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Lila édesburgonya és kókusztej — gyönyörű lila vegán fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['vegán édesburgonya fagylalt', 'purple sweet potato fagyi', 'lila vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 383, title: 'Spenótos Vegán Zöld Fagylalt', slug: 'spenótos-vegan-zold-fagylalt',
      description: 'Fiatal spenót, banán és mandulatej — édes zöld vegán élmény. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Fiatal spenót, banán és mandulatej — édes zöld vegán élmény. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['vegán spenót fagylalt', 'zöld smoothie fagyi', 'spenótos vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 384, title: 'Céklás Vegán Fagylalt', slug: 'ceklas-vegan-fagylalt',
      description: 'Sült cékla és kókusztej — vörös-lila csodás vegán fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Sült cékla és kókusztej — vörös-lila csodás vegán fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['vegán cékla fagylalt', 'répa fagyi', 'cékla vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 385, title: 'Gyömbéres Kurkumás Vegán Fagylalt', slug: 'gyombéres-kurkumas-vegan-fagylalt',
      description: 'Kurkuma és gyömbér — arany latte ihlette vegán fagylalt. Némi konyhai tapasztalattal bátran belevághat bárki. Bizonyíték arra, hogy a vegán desszert is lehet ellenállhatatlan.',
      metaDescription: 'Kurkuma és gyömbér — arany latte ihlette vegán fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['vegán kurkuma fagylalt', 'golden latte fagyi', 'kurkumás vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 386, title: 'Fekete Szezám Vegán Fagylalt', slug: 'fekete-szezam-vegan-fagylalt',
      description: 'Fekete szezámpaszta és kókusztej — japán-vegán különlegesség. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Fekete szezámpaszta és kókusztej — japán-vegán különlegesség. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['vegán fekete szezám fagylalt', 'sesame vegan fagyi', 'japán vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 387, title: 'Pitahaya Vegán Sorbet', slug: 'pitahaya-vegan-sorbet',
      description: 'Sárkánygyümölcs (pitahaya) — élénk bíbor vegán sorbet. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
      metaDescription: 'Sárkánygyümölcs (pitahaya) — élénk bíbor vegán sorbet. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['vegán pitahaya fagylalt', 'sárkánygyümölcs fagyi', 'rózsaszín vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 388, title: 'Maca Kakaó Vegán Fagylalt', slug: 'maca-kakao-vegan-fagylalt',
      description: 'Maca gyökér és cacao nibs — szuperfoodok vegán desszertben. Mindössze 20 perc alatt az asztalon van. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Maca gyökér és cacao nibs — szuperfoodok vegán desszertben. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['vegán maca fagylalt', 'superfood fagyi', 'maca kakaó vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 389, title: 'Spirulina Kókusz Vegán Fagylalt', slug: 'spirulina-kokusz-vegan-fagylalt',
      description: 'Spirulina por és kókusztej — tengermélyi kék-zöld vegán fagylalt. 25 perc a tényleges munka — a várakozás megéri. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Spirulina por és kókusztej — tengermélyi kék-zöld vegán fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['vegán spirulina fagylalt', 'spirulina kékeszöld fagyi', 'algás vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 390, title: 'Kivi Ananász Vegán Fagylalt', slug: 'kivi-ananas-vegan-fagylalt',
      description: 'Zöld kivi és friss ananász — savas-édes vegán trópusi kombó. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Zöld kivi és friss ananász — savas-édes vegán trópusi kombó. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['vegán kivi fagylalt', 'kivi ananász fagyi', 'trópusi vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 391, title: 'Alma Fahéj Vegán Fagylalt', slug: 'alma-fahéj-vegan-fagylalt',
      description: 'Almaszósz és fahéj — vegán almás pite fagylalt formában. 35 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Almaszósz és fahéj — vegán almás pite fagylalt formában. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['vegán alma fahéj fagylalt', 'apple cinnamon fagyi', 'vegán almás recept'],
      ingredients: [], steps: []
    },
  {
      id: 392, title: 'Fekete Ribizli Vegán Sorbet', slug: 'fekete-ribizli-vegan-sorbet',
      description: 'Fekete ribizli — cassis intenzív ízű vegán sorbet. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Fekete ribizli — cassis intenzív ízű vegán sorbet. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['vegán fekete ribizli fagylalt', 'cassis vegan fagyi', 'ribizli vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 393, title: 'Papaya Turmeric Vegán Fagylalt', slug: 'papaya-turmeric-vegan-fagylalt',
      description: 'Papaya és kurkuma — trópusi-gyulladásgátló vegán kombináció. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Bizonyíték arra, hogy a vegán desszert is lehet ellenállhatatlan.',
      metaDescription: 'Papaya és kurkuma — trópusi-gyulladásgátló vegán kombináció. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['vegán papaya fagylalt', 'turmeric papaya fagyi', 'trópusi kurkuma vegán'],
      ingredients: [], steps: []
    },
  {
      id: 394, title: 'Fekete Bab Csokoládé Vegán Fagylalt', slug: 'fekete-bab-csokolade-vegan-fagylalt',
      description: 'Főtt fekete bab és étcsokoládé — fehérjedús vegán csoki. A 50 perc előkészítési idő után a türelem biztosan megtérül. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Főtt fekete bab és étcsokoládé — fehérjedús vegán csoki. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['vegán fekete bab fagylalt', 'bean chocolate fagyi', 'fehérjedús vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 395, title: 'Sütőtök Kókusz Vegán Fagylalt', slug: 'sutotok-kokusz-vegan-fagylalt',
      description: 'Sütőtök püré és kókusztej — őszi vegán komfort desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Sütőtök püré és kókusztej — őszi vegán komfort desszert. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['vegán sütőtök fagylalt', 'pumpkin coconut fagyi', 'őszi vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 396, title: 'Kézzel Szedett Erdei Bogyó Vegán Fagylalt', slug: 'kézzel-szedett-erdei-bogyó-vegan',
      description: 'Vegyes erdei bogyók és kókusztej — vadon termett vegán sorbet. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Bizonyíték arra, hogy a vegán desszert is lehet ellenállhatatlan.',
      metaDescription: 'Vegyes erdei bogyók és kókusztej — vadon termett vegán sorbet. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['vegán erdei bogyó fagylalt', 'forest berry fagyi', 'vadon termett vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 397, title: 'Kecskesajt Füge Vegán Fagylalt', slug: 'kecskesajt-fuge-vegan-fagylalt',
      description: 'Növényi kecskesajt és füge — vegán édes-sós párosítás. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
      metaDescription: 'Növényi kecskesajt és füge — vegán édes-sós párosítás. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['vegán kecskesajt fagylalt', 'füge sajt fagyi', 'vegán sós-édes recept'],
      ingredients: [], steps: []
    },
  {
      id: 398, title: 'Agávé Levendula Vegán Fagylalt', slug: 'agave-levendula-vegan-fagylalt',
      description: 'Agávé szirup és levendula — vegán provence-i desszert. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Teljesen állati termék mentes — a vegánok és a tejérzékenyek is élvezhetik.',
      metaDescription: 'Agávé szirup és levendula — vegán provence-i desszert. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['vegán agávé fagylalt', 'levendula fagyi', 'provence vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 399, title: 'Kókuszcukor Vanília Vegán Fagylalt', slug: 'kokuszcukor-vanilia-vegan-fagylalt',
      description: 'Kókuszcukor és vanília — vegán természetes édesítős fagylalt. 30 perc a tényleges munka — a várakozás megéri. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Kókuszcukor és vanília — vegán természetes édesítős fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['vegán kókuszcukor fagylalt', 'natural sweet fagyi', 'vegán természetes cukor recept'],
      ingredients: [], steps: []
    },
  {
      id: 400, title: 'Acai Bowl Fagylalt', slug: 'acai-bowl-fagylalt',
      description: 'Acai por, banán, áfonya — braziliai szuperfood vegán bowl. Egy kis előkészítést igényel, de az eredmény minden percet megér. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
      metaDescription: 'Acai por, banán, áfonya — braziliai szuperfood vegán bowl. — fagyi.com',
      category: 'Vegán', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['vegán acai fagylalt', 'acai bowl fagyi', 'szuperfood vegán recept'],
      ingredients: [], steps: []
    },
  {
      id: 401, title: 'Szilva Mandula Vegán Fagylalt', slug: 'szilva-mandula-vegan-fagylalt',
      description: 'Szilvalekvár és mandulakrém — vegán őszi kertész fagylalt. 40 perc a tényleges munka — a várakozás megéri. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Szilvalekvár és mandulakrém — vegán őszi kertész fagylalt. — fagyi.com',
      category: 'Vegán', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['vegán szilva mandula fagylalt', 'plum almond fagyi', 'vegán őszi recept'],
      ingredients: [], steps: []
    },
  {
      id: 402, title: 'Xylitoles Vaníliás Fagylalt', slug: 'xylitoles-vanilias-fagylalt-2',
      description: 'Xylitol (nyírfacukor) édesítésű klasszikus vaníliás — fogbarát fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
      metaDescription: 'Xylitol (nyírfacukor) édesítésű klasszikus vaníliás — fogbarát fagylalt. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['xylitol fagylalt', 'nyírfacukor fagyi', 'fogbarát fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 403, title: 'Eritritolos Málna Fagylalt', slug: 'eritritolos-malnas-fagylalt',
      description: 'Eritritol és friss málna — nulla glikémiás indexű frissítő. Otthon is elkészíthető, ha követed a lépéseket. Diabéteszeseknek és cukrot kerülőknek is biztonságos édesség.',
      metaDescription: 'Eritritol és friss málna — nulla glikémiás indexű frissítő. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['eritritol fagylalt', 'nulla GI fagyi', 'cukormentes málna recept'],
      ingredients: [], steps: []
    },
  {
      id: 404, title: 'Steviás Kókusz Fagylalt', slug: 'stevias-kokusz-fagylalt',
      description: 'Stevia és kókusztej — természetes, édes, cukor nélküli. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Stevia és kókusztej — természetes, édes, cukor nélküli. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['stevia fagylalt', 'kókusz cukor nélkül', 'stevia recept'],
      ingredients: [], steps: []
    },
  {
      id: 405, title: 'Alulitédes Csokoládé Fagylalt', slug: 'alulitedes-csokolade-fagylalt',
      description: 'Allulose édesítővel készített csokoládé fagylalt — kalóriaszegény. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Allulose édesítővel készített csokoládé fagylalt — kalóriaszegény. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['allulose fagylalt', 'alacsony kalória csoki', 'allulose recept'],
      ingredients: [], steps: []
    },
  {
      id: 406, title: 'Mannitoles Gyümölcs Fagylalt', slug: 'mannitolos-gyumolcs-fagylalt',
      description: 'Mannitol édesítőjű vegyes gyümölcs fagylalt — diabéteszbarát. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Diabéteszeseknek és cukrot kerülőknek is biztonságos édesség.',
      metaDescription: 'Mannitol édesítőjű vegyes gyümölcs fagylalt — diabéteszbarát. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['mannitol fagylalt', 'cukoralkohol fagyi', 'diabétesz gyümölcs recept'],
      ingredients: [], steps: []
    },
  {
      id: 407, title: 'Cukormentes Epres Parfé', slug: 'cukormentes-epres-parfe',
      description: 'Eritritol és friss eper alapú könnyű cukormentes parfé. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
      metaDescription: 'Eritritol és friss eper alapú könnyű cukormentes parfé. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['cukormentes parfé', 'cukor nélkül parfé', 'eritritolos eper recept'],
      ingredients: [], steps: []
    },
  {
      id: 408, title: 'Cukormentes Fahéjas Alma Fagylalt', slug: 'cukormentes-fahéjas-alma',
      description: 'Alma és fahéj steviával édesítve — őszi diétás különlegesség. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Alma és fahéj steviával édesítve — őszi diétás különlegesség. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['cukormentes alma fagylalt', 'stevia alma fagyi', 'fahéjas cukor nélkül recept'],
      ingredients: [], steps: []
    },
  {
      id: 409, title: 'Nyírfacukor Citromos Sorbet', slug: 'nyirfacukor-citromos-sorbet',
      description: 'Citromlé és nyírfacukor (xylitol) — frissítő, fogazatbarát sorbet. Egy kis előkészítést igényel, de az eredmény minden percet megér. Cukor nélkül is tökéletesen krémes és kielégítő.',
      metaDescription: 'Citromlé és nyírfacukor (xylitol) — frissítő, fogazatbarát sorbet. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['nyírfacukor sorbet', 'xylitol citrom fagyi', 'fogbarát sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 410, title: 'Cukormentes Vaníliás Joghurt Fagylalt', slug: 'cukormentes-vanilias-joghurt',
      description: 'Görög joghurt, stevia és vanília — természetes, édes, cukormentes. A 40 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Görög joghurt, stevia és vanília — természetes, édes, cukormentes. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['cukormentes joghurt fagylalt', 'stevia joghurt fagyi', 'joghurt cukor nélkül'],
      ingredients: [], steps: []
    },
  {
      id: 411, title: 'Cukormentes Csokis Jégkrém', slug: 'cukormentes-csokis-jegkrem',
      description: 'Étcsokoládé (85%) és eritritol — intenzív csokoládé, cukor nélkül. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Cukor nélkül is tökéletesen krémes és kielégítő.',
      metaDescription: 'Étcsokoládé (85%) és eritritol — intenzív csokoládé, cukor nélkül. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['cukormentes csokoládé fagylalt', 'dark chocolate cukor nélkül', '85% csoki fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 412, title: 'Eritritolos Kávé Fagylalt', slug: 'eritritolos-kave-fagylalt',
      description: 'Espresso és eritritol — koffein és édesség cukor nélkül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
      metaDescription: 'Espresso és eritritol — koffein és édesség cukor nélkül. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['eritritol kávé fagylalt', 'cukor nélkül kávé fagyi', 'kávés cukormentes recept'],
      ingredients: [], steps: []
    },
  {
      id: 413, title: 'Steviás Mangó Sorbet', slug: 'stevias-mango-sorbet',
      description: 'Friss mangó és stevia — trópusi cukor nélküli sorbet. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Friss mangó és stevia — trópusi cukor nélküli sorbet. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['stevia mangó sorbet', 'mango cukor nélkül', 'cukormentes trópusi fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 414, title: 'Xylitoles Mogyorókrémes Fagylalt', slug: 'xylitoles-mogyorokrémés-fagylalt',
      description: 'Mogyoróvaj és xylitol — fogbarát, krémes fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Cukor nélkül is tökéletesen krémes és kielégítő.',
      metaDescription: 'Mogyoróvaj és xylitol — fogbarát, krémes fagylalt. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['xylitol mogyoró fagylalt', 'peanut butter cukor nélkül', 'fogbarát mogyoró recept'],
      ingredients: [], steps: []
    },
  {
      id: 415, title: 'Cukormentes Banán Nice Cream', slug: 'cukormentes-banan-nice-cream',
      description: 'Fagyasztott banán — nulla cukor, nulla tejtermék, csak banán. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Fagyasztott banán — nulla cukor, nulla tejtermék, csak banán. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['cukormentes banán fagylalt', 'nice cream cukor nélkül', 'egy hozzávalós recept'],
      ingredients: [], steps: []
    },
  {
      id: 416, title: 'Steviás Fekete Áfonya Fagylalt', slug: 'stevias-fekete-afonya',
      description: 'Fekete áfonya és stevia — erdei gyümölcs édesítő nélkül szinte. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Fekete áfonya és stevia — erdei gyümölcs édesítő nélkül szinte. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['stevia áfonya fagylalt', 'fekete áfonya cukor nélkül', 'erdei gyümölcs cukormentes'],
      ingredients: [], steps: []
    },
  {
      id: 417, title: 'Eritritolos Kókusz Krémes Fagylalt', slug: 'eritritolos-kokusz-kremes',
      description: 'Kókusztejes eritritolos — teljes értékű, édes, cukor nélkül. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Kókusztejes eritritolos — teljes értékű, édes, cukor nélkül. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['eritritol kókusz fagylalt', 'kókusz cukor nélkül', 'vegán cukormentes recept'],
      ingredients: [], steps: []
    },
  {
      id: 418, title: 'Cukormentes Cseresznye Parfé', slug: 'cukormentes-cseresznye-parfe',
      description: 'Friss cseresznye és xylitol parfé — ünnepi cukor nélkül. A 35 perc munkafázis után a hűtő elvégzi a többit. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Friss cseresznye és xylitol parfé — ünnepi cukor nélkül. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['cukormentes cseresznye', 'xylitol parfé', 'cseresznye cukor nélkül recept'],
      ingredients: [], steps: []
    },
  {
      id: 419, title: 'Steviás Levendulás Fagylalt', slug: 'stevias-levendulasfagylalt',
      description: 'Levendula és stevia — virágos, könnyű cukormentes fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Cukor nélkül is tökéletesen krémes és kielégítő.',
      metaDescription: 'Levendula és stevia — virágos, könnyű cukormentes fagylalt. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['stevia levendula fagylalt', 'cukor nélkül virágos', 'levendula cukormentes'],
      ingredients: [], steps: []
    },
  {
      id: 420, title: 'Cukormentes Körte Fagylalt', slug: 'cukormentes-korte-fagylalt',
      description: 'Érett körte és eritritol — frissítő, édes cukor nélkül. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
      metaDescription: 'Érett körte és eritritol — frissítő, édes cukor nélkül. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['cukormentes körte fagylalt', 'körte eritritol fagyi', 'körtés cukor nélkül recept'],
      ingredients: [], steps: []
    },
  {
      id: 421, title: 'Eritritolos Görög Joghurt Fagylalt', slug: 'eritritolos-gorog-joghurt',
      description: 'Görög joghurt és erdei bogyók eritritollal — cukor nélkül fehérjedús. A 50 perc előkészítési idő után a türelem biztosan megtérül. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Görög joghurt és erdei bogyók eritritollal — cukor nélkül fehérjedús. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['eritritol joghurt fagylalt', 'görög joghurt cukormentes', 'fehérjedús cukor nélkül fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 422, title: 'Steviás Passiógyümölcs Sorbet', slug: 'stevias-passiogyumolcs-sorbet',
      description: 'Marakuja és stevia — trópusi, édes, cukor nélküli sorbet. A 60 perc előkészítési idő után a türelem biztosan megtérül. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Marakuja és stevia — trópusi, édes, cukor nélküli sorbet. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['stevia passió sorbet', 'marakuja cukor nélkül', 'cukormentes trópusi sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 423, title: 'Cukormentes Matcha Fagylalt', slug: 'cukormentes-matcha-fagylalt',
      description: 'Matcha por és eritritol — japán, antioxidáns, cukormentes. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Matcha por és eritritol — japán, antioxidáns, cukormentes. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['cukormentes matcha fagylalt', 'matcha eritritol fagyi', 'japán cukor nélkül recept'],
      ingredients: [], steps: []
    },
  {
      id: 424, title: 'Nyírfacukor Dió Fagylalt', slug: 'nyirfacukor-dio-fagylalt',
      description: 'Pirított dió és xylitol — fogbarát, ropogós cukormentes fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Cukor nélkül is tökéletesen krémes és kielégítő.',
      metaDescription: 'Pirított dió és xylitol — fogbarát, ropogós cukormentes fagylalt. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['nyírfacukor dió fagylalt', 'dió xylitol fagyi', 'cukormentes diós recept'],
      ingredients: [], steps: []
    },
  {
      id: 425, title: 'Eritritolos Szamóca Sorbet', slug: 'eritritolos-szamoca-sorbet',
      description: 'Szamóca és eritritol — piros, friss, cukormentes sorbet. 25 perc a tényleges munka — a várakozás megéri. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Szamóca és eritritol — piros, friss, cukormentes sorbet. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['eritritol szamóca sorbet', 'cukor nélkül eper fagyi', 'cukormentes eper sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 426, title: 'Steviás Gesztenye Fagylalt', slug: 'stevias-gesztenye-fagylalt',
      description: 'Gesztenyepüré és stevia — őszi cukor nélküli különlegesség. A 30 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Gesztenyepüré és stevia — őszi cukor nélküli különlegesség. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['stevia gesztenye fagylalt', 'cukor nélkül gesztenye', 'cukormentes őszi recept'],
      ingredients: [], steps: []
    },
  {
      id: 427, title: 'Cukormentes Avokádó Lime Fagylalt', slug: 'cukormentes-avokado-lime',
      description: 'Avokádó és lime eritritollal — krémes, cukor nélküli párosítás. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Avokádó és lime eritritollal — krémes, cukor nélküli párosítás. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['cukormentes avokádó fagylalt', 'avocado lime cukor nélkül', 'krémes cukormentes recept'],
      ingredients: [], steps: []
    },
  {
      id: 428, title: 'Eritritolos Meggy Fagylalt', slug: 'eritritolos-meggy-fagylalt',
      description: 'Friss meggy és eritritol — savanykás, élénkpiros cukormentes fagyi. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Diabéteszeseknek és cukrot kerülőknek is biztonságos édesség.',
      metaDescription: 'Friss meggy és eritritol — savanykás, élénkpiros cukormentes fagyi. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['eritritol meggy fagylalt', 'cukor nélkül meggy fagyi', 'cukormentes meggy recept'],
      ingredients: [], steps: []
    },
  {
      id: 429, title: 'Steviás Citromos Granita', slug: 'stevias-citromos-granita',
      description: 'Citrom és stevia — jéggé fagy, cukor nélkül tökéletesen. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Cukor helyett természetes édesítő — az ízből nem kell engedni.',
      metaDescription: 'Citrom és stevia — jéggé fagy, cukor nélkül tökéletesen. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['stevia citrom granita', 'citromos cukor nélkül', 'cukormentes granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 430, title: 'Cukormentes Pisztáciás Fagylalt', slug: 'cukormentes-pisztacias-fagylalt',
      description: 'Pisztáciapaszta és eritritol — cukor nélküli prémium fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
      metaDescription: 'Pisztáciapaszta és eritritol — cukor nélküli prémium fagylalt. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['cukormentes pisztácia fagylalt', 'pisztácia cukor nélkül', 'eritritol pisztácia recept'],
      ingredients: [], steps: []
    },
  {
      id: 431, title: 'Eritritolos Eper Tejszín Fagylalt', slug: 'eritritolos-eper-tejszin',
      description: 'Tejszín, friss eper és eritritol — cukor nélküli fehér és piros. Több lépésből áll, de a végeredmény cukrászdai minőségű. Cukor helyett természetes édesítő — az ízből nem kell engedni.',
      metaDescription: 'Tejszín, friss eper és eritritol — cukor nélküli fehér és piros. — fagyi.com',
      category: 'Cukormentes', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['eritritol eper tejszín', 'cukor nélkül tejszínes eper', 'cukormentes tejszín eper'],
      ingredients: [], steps: []
    },
  {
      id: 432, title: 'Joghurt Méz Diétás Fagylalt', slug: 'joghurt-mez-dietas-fagylalt',
      description: 'Zsírszegény joghurt és akácméz — egyszerű, könnyű diétás fagyi. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Zsírszegény joghurt és akácméz — egyszerű, könnyű diétás fagyi. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['diétás joghurt fagylalt', 'alacsony kalória fagyi', 'joghurt méz recept'],
      ingredients: [], steps: []
    },
  {
      id: 433, title: 'Görög Joghurt Áfonya Diétás', slug: 'gorog-joghurt-afonya-dietas',
      description: 'Görög joghurt és friss áfonya — magas fehérje, alacsony cukor. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Görög joghurt és friss áfonya — magas fehérje, alacsony cukor. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['diétás áfonya fagylalt', 'görög joghurt fagyi', 'alacsony zsír recept'],
      ingredients: [], steps: []
    },
  {
      id: 434, title: 'Túró Citromos Diétás Fagylalt', slug: 'turo-citromos-dietas-fagylalt',
      description: 'Zsírszegény túró és citromlé — frissítő, magas fehérje fagylalt. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Kevesebb kalória, ugyanolyan élmény — a diéta nem jelent lemondást.',
      metaDescription: 'Zsírszegény túró és citromlé — frissítő, magas fehérje fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['diétás túró fagylalt', 'túró citrom fagyi', 'alacsony zsír túró recept'],
      ingredients: [], steps: []
    },
  {
      id: 435, title: 'Ricotta Eper Diétás Fagylalt', slug: 'ricotta-eper-dietas-fagylalt',
      description: 'Részben skimmed ricotta és eper — olasz diétás fagylalt. A 30 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Részben skimmed ricotta és eper — olasz diétás fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['diétás ricotta fagylalt', 'eper ricotta fagyi', 'olasz diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 436, title: 'Joghurt Málna Diétás Fagylalt', slug: 'joghurt-malnas-dietas-fagylalt',
      description: 'Zsírszegény joghurt és friss málna — gyors, egészséges fagylalt. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Zsírszegény joghurt és friss málna — gyors, egészséges fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['diétás málna fagylalt', 'joghurt málna fagyi', 'gyors diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 437, title: 'Nice Cream Eper Diétás', slug: 'nice-cream-eper-dietas',
      description: 'Fagyasztott banán és eper — nulla hozzáadott cukor, természetes. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Fagyasztott banán és eper — nulla hozzáadott cukor, természetes. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['diétás nice cream', 'banán eper fagyi', 'természetes cukor fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 438, title: 'Kéfíres Vanília Diétás Fagylalt', slug: 'kefires-vanilia-dietas',
      description: 'Kéfir és vanília — probiotikus, könnyű diétás fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Kevesebb kalória, ugyanolyan élmény — a diéta nem jelent lemondást.',
      metaDescription: 'Kéfir és vanília — probiotikus, könnyű diétás fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['diétás kéfir fagylalt', 'probiotikus fagyi', 'kéfires recept'],
      ingredients: [], steps: []
    },
  {
      id: 439, title: 'Túró Rúd Ihletésű Diétás Fagylalt', slug: 'turo-rud-dietas-fagylalt',
      description: 'Csökkentett kalóriájú túrós-csokoládés fagylalt — kedvenc diétásan. A 50 perc előkészítési idő után a türelem biztosan megtérül. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Csökkentett kalóriájú túrós-csokoládés fagylalt — kedvenc diétásan. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['diétás túrórudi fagylalt', 'csökkentett kalória csoki', 'diétás csokoládés túró'],
      ingredients: [], steps: []
    },
  {
      id: 440, title: 'Joghurt Passió Diétás', slug: 'joghurt-passio-dietas',
      description: 'Görög joghurt és passiógyümölcs — egzotikus, friss, diétás. A 60 perc előkészítési idő után a türelem biztosan megtérül. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Görög joghurt és passiógyümölcs — egzotikus, friss, diétás. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['diétás passió fagylalt', 'passió joghurt fagyi', 'trópusi diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 441, title: 'Alma Fahéj Diétás Fagylalt', slug: 'alma-fahej-dietas-fagylalt',
      description: 'Almaszósz, fahéj és joghurt — őszi diétás komfort fagylalt. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Almaszósz, fahéj és joghurt — őszi diétás komfort fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['diétás alma fagylalt', 'alma fahéj fagyi', 'őszi diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 442, title: 'Diétás Citromos Sorbet', slug: 'dietas-citromos-sorbet',
      description: 'Citromlé és stevia — frissítő, nulla kalóriás szinte sorbet. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Citromlé és stevia — frissítő, nulla kalóriás szinte sorbet. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['diétás citrom sorbet', 'alacsony kalória citrus', 'steviás citrom sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 443, title: 'Görög Joghurt Mangó Diétás', slug: 'gorog-joghurt-mango-dietas',
      description: 'Görög joghurt és mangó — trópusi, frissítő, fehérjedús. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Az egészségtudatos választás, amelyre senki sem mondana nemet.',
      metaDescription: 'Görög joghurt és mangó — trópusi, frissítő, fehérjedús. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['diétás mangó fagylalt', 'mangó joghurt fagyi', 'trópusi diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 444, title: 'Diétás Kókusztejes Fagylalt', slug: 'dietas-kokusztejes-fagylalt',
      description: 'Könnyű kókusztej és stevia — diétás trópusi opció. 30 perc a tényleges munka — a várakozás megéri. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Könnyű kókusztej és stevia — diétás trópusi opció. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['diétás kókusz fagylalt', 'light kókusz fagyi', 'kókusztejes diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 445, title: 'Túró Kivi Diétás', slug: 'turo-kivi-dietas',
      description: 'Zsírszegény túró és friss kivi — frissítő, savas, diétás. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Az egészségtudatos választás, amelyre senki sem mondana nemet.',
      metaDescription: 'Zsírszegény túró és friss kivi — frissítő, savas, diétás. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['diétás kivi fagylalt', 'kivi túró fagyi', 'savanykás diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 446, title: 'Joghurt Gesztenye Diétás Fagylalt', slug: 'joghurt-gesztenye-dietas',
      description: 'Görög joghurt és gesztenyepüré — őszi diétás elegancia. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Görög joghurt és gesztenyepüré — őszi diétás elegancia. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['diétás gesztenye fagylalt', 'joghurt gesztenye fagyi', 'őszi diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 447, title: 'Diétás Görögdinnye Sorbet', slug: 'dietas-gorogdinnye-sorbet',
      description: 'Görögdinnye, menta és egy csipet só — diétás nyári frissülés. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Görögdinnye, menta és egy csipet só — diétás nyári frissülés. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['diétás görögdinnye sorbet', 'dinnye fagyi', 'nyári diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 448, title: 'Diétás Eper Joghurt Parfé', slug: 'dietas-eper-joghurt-parfe',
      description: 'Zsírszegény joghurt és eper rétegzett diétás parfé. Otthon is elkészíthető, ha követed a lépéseket. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Zsírszegény joghurt és eper rétegzett diétás parfé. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['diétás parfé', 'eper joghurt parfé', 'könnyű diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 449, title: 'Diétás Pisztáciás Joghurt Fagylalt', slug: 'dietas-pisztacias-joghurt',
      description: 'Pisztáciapaszta és görög joghurt — prémium diétás kombináció. A 60 perc előkészítési idő után a türelem biztosan megtérül. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Pisztáciapaszta és görög joghurt — prémium diétás kombináció. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['diétás pisztácia fagylalt', 'pisztácia joghurt fagyi', 'prémium diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 450, title: 'Kurkumás Arany Diétás Fagylalt', slug: 'kurkumas-arany-dietas-fagylalt',
      description: 'Kurkuma, gyömbér és kókusztej — arany latte ihlette gyulladásgátló. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Kurkuma, gyömbér és kókusztej — arany latte ihlette gyulladásgátló. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['diétás kurkuma fagylalt', 'golden milk fagyi', 'gyulladásgátló fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 451, title: 'Diétás Fekete Áfonya Joghurt Fagylalt', slug: 'dietas-fekete-afonya-joghurt',
      description: 'Fekete áfonya, görög joghurt és csipet méz — erdei diétás. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Fekete áfonya, görög joghurt és csipet méz — erdei diétás. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['diétás fekete áfonya', 'áfonya joghurt fagyi', 'erdei diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 452, title: 'Ricotta Citrom Diétás Fagylalt', slug: 'ricotta-citrom-dietas',
      description: 'Ricotta sajt, citromhéj és stevia — olasz diétás elegancia. A 25 perc munkafázis után a hűtő elvégzi a többit. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Ricotta sajt, citromhéj és stevia — olasz diétás elegancia. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['diétás ricotta citrom', 'citromos ricotta fagyi', 'olasz diétás fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 453, title: 'Diétás Piros Ribizli Sorbet', slug: 'dietas-piros-ribizli-sorbet',
      description: 'Piros ribizli és eritritol — savanykás, C-vitaminos diétás. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Piros ribizli és eritritol — savanykás, C-vitaminos diétás. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['diétás ribizli sorbet', 'ribizli cukor nélkül', 'cukormentes ribizli'],
      ingredients: [], steps: []
    },
  {
      id: 454, title: 'Zabkásás Diétás Fagylalt', slug: 'zabkasas-dietas-fagylalt',
      description: 'Zabkása és joghurt és méz — reggeli ihletésű diétás fagylalt. Némi konyhai tapasztalattal bátran belevághat bárki. Könnyített recept, amely a fogyókúrázók számára is engedélyezett.',
      metaDescription: 'Zabkása és joghurt és méz — reggeli ihletésű diétás fagylalt. — fagyi.com',
      category: 'Diétás', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['diétás zabkása fagylalt', 'oatmeal fagyi', 'reggeli ihletésű recept'],
      ingredients: [], steps: []
    },
  {
      id: 455, title: 'Diétás Málnás Citromos Sorbet', slug: 'dietas-malnas-citromos-sorbet',
      description: 'Málna, citromlé és méz — könnyű, frissítő diétás sorbet. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
      metaDescription: 'Málna, citromlé és méz — könnyű, frissítő diétás sorbet. — fagyi.com',
      category: 'Diétás', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['diétás málna citrom sorbet', 'könnyű sorbet fagyi', 'frissítő diétás recept'],
      ingredients: [], steps: []
    },
  {
      id: 456, title: 'Diétás Epres Kókusz Fagylalt', slug: 'dietas-epres-kokusz-fagylalt',
      description: 'Könnyű kókusztej és friss eper — diétás trópusi eper. A 45 perc munkafázis után a hűtő elvégzi a többit. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Könnyű kókusztej és friss eper — diétás trópusi eper. — fagyi.com',
      category: 'Diétás', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['diétás eper kókusz fagylalt', 'kókuszos eper fagyi', 'diétás trópusi eper'],
      ingredients: [], steps: []
    },
  {
      id: 457, title: 'Keto Pisztáciás Fagylalt', slug: 'keto-pisztacias-fagylalt',
      description: 'Pisztáciapaszta és nehéztejszín eritritollal — keto prémium. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
      metaDescription: 'Pisztáciapaszta és nehéztejszín eritritollal — keto prémium. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['keto pisztácia fagylalt', 'low carb pisztácia', 'keto green fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 458, title: 'Keto Vaníliás Tejszín Fagylalt', slug: 'keto-vanilias-tejszin-fagylalt',
      description: 'Nehéztejszín és vanília — egyszerű, keto-barát klasszikus. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Nehéztejszín és vanília — egyszerű, keto-barát klasszikus. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['keto vanília fagylalt', 'heavy cream fagyi', 'keto vanília recept'],
      ingredients: [], steps: []
    },
  {
      id: 459, title: 'Keto Mogyorókrémes Fagylalt', slug: 'keto-mogyorokrémés-fagylalt',
      description: 'Természetes mogyoróvaj és eritritol — keto snack desszert. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Természetes mogyoróvaj és eritritol — keto snack desszert. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['keto mogyoróvaj fagylalt', 'peanut butter keto fagyi', 'keto mogyorós recept'],
      ingredients: [], steps: []
    },
  {
      id: 460, title: 'Keto Fahéjas Dió Fagylalt', slug: 'keto-fahéjas-dio-fagylalt',
      description: 'Pirított dió, fahéj és nehéztejszín — keto őszi komfort. Egy kis előkészítést igényel, de az eredmény minden percet megér. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
      metaDescription: 'Pirított dió, fahéj és nehéztejszín — keto őszi komfort. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['keto dió fahéj fagylalt', 'cinnamon walnut keto', 'keto őszi recept'],
      ingredients: [], steps: []
    },
  {
      id: 461, title: 'Keto Matcha Fagylalt', slug: 'keto-matcha-fagylalt',
      description: 'Ceremonial matcha, nehéztejszín és eritritol — keto japán. Több lépésből áll, de a végeredmény cukrászdai minőségű. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
      metaDescription: 'Ceremonial matcha, nehéztejszín és eritritol — keto japán. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['keto matcha fagylalt', 'low carb matcha fagyi', 'keto zöldtea recept'],
      ingredients: [], steps: []
    },
  {
      id: 462, title: 'Keto Kókusz Mango Fagylalt', slug: 'keto-kokusz-mango-fagylalt',
      description: 'Kókusztejes mangó kis adagban — keto trópusi lazítás. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Keto, LCHF és cukormentes diétán egyaránt fogyasztható.',
      metaDescription: 'Kókusztejes mangó kis adagban — keto trópusi lazítás. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['keto mangó kókusz fagylalt', 'trópusi keto fagyi', 'keto kókusz recept'],
      ingredients: [], steps: []
    },
  {
      id: 463, title: 'Keto Espresso Fagylalt', slug: 'keto-espresso-fagylalt',
      description: 'Erős espresso és nehéztejszín — keto kávé jégkrém. A 35 perc munkafázis után a hűtő elvégzi a többit. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Erős espresso és nehéztejszín — keto kávé jégkrém. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['keto kávé fagylalt', 'espresso keto fagyi', 'keto kávés recept'],
      ingredients: [], steps: []
    },
  {
      id: 464, title: 'Keto Csokoládé Mogyorós Fagylalt', slug: 'keto-csokolade-mogyoros-fagylalt',
      description: 'Étcsokoládé (90%) és mogyoróvaj — keto Reeses álom. 40 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Étcsokoládé (90%) és mogyoróvaj — keto Reeses álom. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['keto csoki mogyoró fagylalt', 'dark chocolate peanut keto', 'keto csokoládés recept'],
      ingredients: [], steps: []
    },
  {
      id: 465, title: 'Keto Fehér Csokoládé Málna Fagylalt', slug: 'keto-feher-csokolade-malnas',
      description: 'Cukor nélküli fehér csoki és málna — keto elegancia. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Cukor nélküli fehér csoki és málna — keto elegancia. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['keto fehér csokoládé fagylalt', 'white chocolate keto', 'keto málna recept'],
      ingredients: [], steps: []
    },
  {
      id: 466, title: 'Keto Lazacos Citrom Fagylalt', slug: 'keto-lazacos-citrom-fagylalt',
      description: 'Merész! Füstölt lazac és citrom — keto gasztronóm szint. A 50 perc előkészítési idő után a türelem biztosan megtérül. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Merész! Füstölt lazac és citrom — keto gasztronóm szint. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['keto lazac fagylalt', 'smoked salmon fagyi', 'keto sós fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 467, title: 'Keto Mandulakrémes Fagylalt', slug: 'keto-mandulakrémés-fagylalt',
      description: 'Mandulakrém és eritritol — keto almond butter álom. A 60 perc előkészítési idő után a türelem biztosan megtérül. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Mandulakrém és eritritol — keto almond butter álom. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['keto mandulakrém fagylalt', 'almond butter keto fagyi', 'keto mandulás recept'],
      ingredients: [], steps: []
    },
  {
      id: 468, title: 'Keto Gesztenye Fagylalt', slug: 'keto-gesztenye-fagylalt',
      description: 'Gesztenyepüré kis mennyiségben eritritollal — keto őszi. Mindössze 15 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Gesztenyepüré kis mennyiségben eritritollal — keto őszi. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['keto gesztenye fagylalt', 'low carb gesztenye', 'keto őszi recept'],
      ingredients: [], steps: []
    },
  {
      id: 469, title: 'Keto Fekete Szezám Fagylalt', slug: 'keto-fekete-szezam-fagylalt',
      description: 'Fekete szezámpaszta és nehéztejszín — keto japán különlegesség. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Keto, LCHF és cukormentes diétán egyaránt fogyasztható.',
      metaDescription: 'Fekete szezámpaszta és nehéztejszín — keto japán különlegesség. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['keto szezám fagylalt', 'black sesame keto', 'keto japán recept'],
      ingredients: [], steps: []
    },
  {
      id: 470, title: 'Keto Levendulás Fagylalt', slug: 'keto-levendulasfagylalt',
      description: 'Levendula kivonat és nehéztejszín eritritollal — keto provence. 25 perc a tényleges munka — a várakozás megéri. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Levendula kivonat és nehéztejszín eritritollal — keto provence. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['keto levendula fagylalt', 'lavender keto fagyi', 'keto provence recept'],
      ingredients: [], steps: []
    },
  {
      id: 471, title: 'Keto Citromos Fagylalt', slug: 'keto-citromos-fagylalt',
      description: 'Friss citromlé, héj és nehéztejszín — keto citrus frissítő. 30 perc a tényleges munka — a várakozás megéri. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Friss citromlé, héj és nehéztejszín — keto citrus frissítő. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['keto citromos fagylalt', 'lemon keto fagyi', 'keto citrus recept'],
      ingredients: [], steps: []
    },
  {
      id: 472, title: 'Keto Tökmagos Fagylalt', slug: 'keto-tokmagos-fagylalt',
      description: 'Pirított tökmag krém és kókusztejes alap — keto mag-bomba. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Eritritol vagy stevia alapú édesítéssel — vércukrot nem emeli.',
      metaDescription: 'Pirított tökmag krém és kókusztejes alap — keto mag-bomba. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['keto tökmagosfagylalt', 'pumpkin seed keto', 'keto mag recept'],
      ingredients: [], steps: []
    },
  {
      id: 473, title: 'Keto Bourbon Fagylalt', slug: 'keto-bourbon-fagylalt',
      description: 'Bourbon whisky és nehéztejszín — keto felnőtt desszert. A 40 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Bourbon whisky és nehéztejszín — keto felnőtt desszert. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['keto bourbon fagylalt', 'whisky keto fagyi', 'keto alkoholos recept'],
      ingredients: [], steps: []
    },
  {
      id: 474, title: 'Keto Szeder Fagylalt', slug: 'keto-szeder-fagylalt',
      description: 'Friss szeder és nehéztejszín eritritollal — keto bogyós. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Friss szeder és nehéztejszín eritritollal — keto bogyós. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['keto szeder fagylalt', 'blackberry keto fagyi', 'keto bogyós recept'],
      ingredients: [], steps: []
    },
  {
      id: 475, title: 'Keto Kókusz Lime Fagylalt', slug: 'keto-kokusz-lime-fagylalt',
      description: 'Kókusztejes és lime — keto trópusi hűsítő. A 50 perc előkészítési idő után a türelem biztosan megtérül. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Kókusztejes és lime — keto trópusi hűsítő. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['keto kókusz lime fagylalt', 'coconut lime keto', 'keto trópusi recept'],
      ingredients: [], steps: []
    },
  {
      id: 476, title: 'Keto Sáfrányos Fagylalt', slug: 'keto-safranyos-fagylalt',
      description: 'Valódi sáfrány, nehéztejszín és eritritol — keto perzsa luxus. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Valódi sáfrány, nehéztejszín és eritritol — keto perzsa luxus. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['keto sáfrány fagylalt', 'saffron keto fagyi', 'keto perzsa recept'],
      ingredients: [], steps: []
    },
  {
      id: 477, title: 'Keto Avokádó Kakaó Fagylalt', slug: 'keto-avokado-kakao-fagylalt',
      description: 'Avokádó és kakaópor — keto zsírbomba csokoládé álom. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Avokádó és kakaópor — keto zsírbomba csokoládé álom. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['keto avokádó kakaó fagylalt', 'avocado cocoa keto', 'keto zsíros recept'],
      ingredients: [], steps: []
    },
  {
      id: 478, title: 'Keto Pekándió Karamell Fagylalt', slug: 'keto-pekanio-karamell-fagylalt',
      description: 'Eritritolos sós karamell és pekándió — keto prémium csemege. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Eritritolos sós karamell és pekándió — keto prémium csemege. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['keto pekándió karamell', 'pecan keto fagyi', 'keto sós karamell recept'],
      ingredients: [], steps: []
    },
  {
      id: 479, title: 'Keto Eper Krémsajt Fagylalt', slug: 'keto-eper-kremsajt-fagylalt',
      description: 'Krémsajt, eper és eritritol — keto cheesecake fagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Keto, LCHF és cukormentes diétán egyaránt fogyasztható.',
      metaDescription: 'Krémsajt, eper és eritritol — keto cheesecake fagylalt. — fagyi.com',
      category: 'Keto', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['keto krémsajt fagylalt', 'cream cheese keto', 'keto cheesecake recept'],
      ingredients: [], steps: []
    },
  {
      id: 480, title: 'Keto Fahéjas Kávés Fagylalt', slug: 'keto-fahéjas-kavas-fagylalt',
      description: 'Kávé és fahéj nehéztejszínnel — keto chai latte fagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Kávé és fahéj nehéztejszínnel — keto chai latte fagylalt. — fagyi.com',
      category: 'Keto', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['keto fahéjas kávé fagylalt', 'chai keto fagyi', 'keto latte recept'],
      ingredients: [], steps: []
    },
  {
      id: 481, title: 'Keto Csipkebogyó Fagylalt', slug: 'keto-csipkebogyó-fagylalt',
      description: 'Csipkebogyó szirup és nehéztejszín — keto C-vitamin bomba. Egy kis előkészítést igényel, de az eredmény minden percet megér. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
      metaDescription: 'Csipkebogyó szirup és nehéztejszín — keto C-vitamin bomba. — fagyi.com',
      category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['keto csipkebogyó fagylalt', 'rosehip keto fagyi', 'keto C-vitamin recept'],
      ingredients: [], steps: []
    },
  {
      id: 482, title: 'Cukorbeteg Görögdinnye Sorbet', slug: 'cukorbeteg-gorogdinnye-sorbet',
      description: 'Görögdinnye és stevia — alacsony GI, frissítő, cukorbetegeknek. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Természetes édesítőkkel készül — a vércukrot nem dobja meg.',
      metaDescription: 'Görögdinnye és stevia — alacsony GI, frissítő, cukorbetegeknek. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['cukorbeteg görögdinnye sorbet', 'diabétesz dinnye fagyi', 'alacsony GI sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 483, title: 'Cukorbeteg Cseresznye Fagylalt', slug: 'cukorbeteg-cseresznye-fagylalt',
      description: 'Friss cseresznye és eritritol — GI-barát, cukorbetegeknek ajánlott. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Friss cseresznye és eritritol — GI-barát, cukorbetegeknek ajánlott. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['cukorbeteg cseresznye fagylalt', 'diabétesz cseresznye', 'alacsony GI cseresznye'],
      ingredients: [], steps: []
    },
  {
      id: 484, title: 'Cukorbeteg Pisztáciás Joghurt', slug: 'cukorbeteg-pisztacias-joghurt',
      description: 'Pisztácia és görög joghurt steviával — prémium diabétesz-desszert. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
      metaDescription: 'Pisztácia és görög joghurt steviával — prémium diabétesz-desszert. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['cukorbeteg pisztácia fagylalt', 'diabétesz pisztácia fagyi', 'alacsony GI pisztácia'],
      ingredients: [], steps: []
    },
  {
      id: 485, title: 'Cukorbeteg Fahéjas Alma Fagylalt', slug: 'cukorbeteg-fahéjas-alma-fagylalt',
      description: 'Alma fahéjjal eritritollal — alacsony GI őszi desszert. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Alma fahéjjal eritritollal — alacsony GI őszi desszert. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['cukorbeteg alma fahéj fagylalt', 'diabétesz alma fagyi', 'alacsony GI őszi'],
      ingredients: [], steps: []
    },
  {
      id: 486, title: 'Cukorbeteg Citromos Fagylalt', slug: 'cukorbeteg-citromos-fagylalt',
      description: 'Friss citromlé és stevia — frissítő, alacsony GI citrus. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Friss citromlé és stevia — frissítő, alacsony GI citrus. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['cukorbeteg citrom fagylalt', 'diabétesz citrom fagyi', 'alacsony GI citrus'],
      ingredients: [], steps: []
    },
  {
      id: 487, title: 'Cukorbeteg Mangós Sorbet', slug: 'cukorbeteg-mangos-sorbet',
      description: 'Mangó és stevia — trópusi alacsony glikémiás sorbet. Némi konyhai tapasztalattal bátran belevághat bárki. Gondosan kalkulált recept — inzulinrezisztenseknek is megfelelő választás.',
      metaDescription: 'Mangó és stevia — trópusi alacsony glikémiás sorbet. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['cukorbeteg mangó sorbet', 'diabétesz mangó fagyi', 'alacsony GI mangó'],
      ingredients: [], steps: []
    },
  {
      id: 488, title: 'Cukorbeteg Áfonyás Fagylalt', slug: 'cukorbeteg-afonyás-fagylalt',
      description: 'Görög joghurt és friss áfonya steviával — fehérjedús GI-barát. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Gondosan kalkulált recept — inzulinrezisztenseknek is megfelelő választás.',
      metaDescription: 'Görög joghurt és friss áfonya steviával — fehérjedús GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['cukorbeteg áfonya fagylalt', 'diabétesz áfonya fagyi', 'alacsony GI áfonya'],
      ingredients: [], steps: []
    },
  {
      id: 489, title: 'Cukorbeteg Vaníliás Kókusz Fagylalt', slug: 'cukorbeteg-vanilias-kokusz',
      description: 'Kókusztej és vanília steviával — GI-barát trópusi. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
      metaDescription: 'Kókusztej és vanília steviával — GI-barát trópusi. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['cukorbeteg kókusz fagylalt', 'diabétesz kókusz fagyi', 'alacsony GI trópusi'],
      ingredients: [], steps: []
    },
  {
      id: 490, title: 'Cukorbeteg Epres Parfé', slug: 'cukorbeteg-epres-parfe',
      description: 'Eper és joghurt eritritollal — alacsony GI ünnepi parfé. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Eper és joghurt eritritollal — alacsony GI ünnepi parfé. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['cukorbeteg parfé', 'diabétesz parfé', 'alacsony GI parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 491, title: 'Cukorbeteg Körte Fagylalt', slug: 'cukorbeteg-korte-fagylalt',
      description: 'Érett körte és eritritol — közepes GI őszi fagylalt. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Érett körte és eritritol — közepes GI őszi fagylalt. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['cukorbeteg körte fagylalt', 'diabétesz körte fagyi', 'alacsony GI körtés'],
      ingredients: [], steps: []
    },
  {
      id: 492, title: 'Cukorbeteg Görög Joghurt Vanília', slug: 'cukorbeteg-gorog-joghurt-vanilia',
      description: 'Görög joghurt és vanília steviával — tiszta, egyszerű GI-barát. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Görög joghurt és vanília steviával — tiszta, egyszerű GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['cukorbeteg joghurt fagylalt', 'diabétesz vanília fagyi', 'GI-barát joghurt'],
      ingredients: [], steps: []
    },
  {
      id: 493, title: 'Cukorbeteg Málna Sorbet', slug: 'cukorbeteg-malnas-sorbet',
      description: 'Málna és eritritol — savanykás, alacsony GI bogyós sorbet. A 50 perc előkészítési idő után a türelem biztosan megtérül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Málna és eritritol — savanykás, alacsony GI bogyós sorbet. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['cukorbeteg málna sorbet', 'diabétesz málna fagyi', 'alacsony GI málna'],
      ingredients: [], steps: []
    },
  {
      id: 494, title: 'Cukorbeteg Citromos Joghurt Fagylalt', slug: 'cukorbeteg-citromos-joghurt',
      description: 'Görög joghurt, citrom és stevia — friss, GI-barát klasszikus. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Görög joghurt, citrom és stevia — friss, GI-barát klasszikus. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['cukorbeteg citrom joghurt', 'diabétesz citromos fagyi', 'alacsony GI joghurt citrom'],
      ingredients: [], steps: []
    },
  {
      id: 495, title: 'Cukorbeteg Meggy Fagylalt', slug: 'cukorbeteg-meggy-fagylalt',
      description: 'Friss meggy és eritritol — meggyszaft GI-barát változata. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Gondosan kalkulált recept — inzulinrezisztenseknek is megfelelő választás.',
      metaDescription: 'Friss meggy és eritritol — meggyszaft GI-barát változata. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['cukorbeteg meggy fagylalt', 'diabétesz meggy fagyi', 'alacsony GI meggy'],
      ingredients: [], steps: []
    },
  {
      id: 496, title: 'Cukorbeteg Gesztenye Joghurt Fagylalt', slug: 'cukorbeteg-gesztenye-joghurt',
      description: 'Gesztenyepüré kis adagban és joghurt — őszi GI-barát. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Diabéteszbarát recept — ellenőrzött szénhidráttartalommal.',
      metaDescription: 'Gesztenyepüré kis adagban és joghurt — őszi GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['cukorbeteg gesztenye fagylalt', 'diabétesz gesztenye fagyi', 'GI-barát őszi'],
      ingredients: [], steps: []
    },
  {
      id: 497, title: 'Cukorbeteg Szeder Sorbet', slug: 'cukorbeteg-szeder-sorbet',
      description: 'Vadon szeder és stevia — erdei, alacsony GI sorbet. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
      metaDescription: 'Vadon szeder és stevia — erdei, alacsony GI sorbet. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['cukorbeteg szeder sorbet', 'diabétesz szeder fagyi', 'alacsony GI bogyó'],
      ingredients: [], steps: []
    },
  {
      id: 498, title: 'Cukorbeteg Narancs Fagylalt', slug: 'cukorbeteg-narancs-fagylalt',
      description: 'Narancs és eritritol — citrusos, GI-barát ünnepi fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Diabéteszbarát recept — ellenőrzött szénhidráttartalommal.',
      metaDescription: 'Narancs és eritritol — citrusos, GI-barát ünnepi fagylalt. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['cukorbeteg narancs fagylalt', 'diabétesz narancs fagyi', 'GI-barát citrus recept'],
      ingredients: [], steps: []
    },
  {
      id: 499, title: 'Cukorbeteg Vegyes Bogyó Fagylalt', slug: 'cukorbeteg-vegyes-bogyó-fagylalt',
      description: 'Erdei bogyók és stevia — antioxidáns-gazdag GI-barát. Otthon is elkészíthető, ha követed a lépéseket. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
      metaDescription: 'Erdei bogyók és stevia — antioxidáns-gazdag GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['cukorbeteg bogyó fagylalt', 'diabétesz bogyós fagyi', 'alacsony GI erdei bogyó'],
      ingredients: [], steps: []
    },
  {
      id: 500, title: 'Cukorbeteg Kivi Sorbet', slug: 'cukorbeteg-kivi-sorbet',
      description: 'Kivi és stevia — C-vitaminos, frissítő, GI-barát sorbet. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Diabéteszbarát recept — ellenőrzött szénhidráttartalommal.',
      metaDescription: 'Kivi és stevia — C-vitaminos, frissítő, GI-barát sorbet. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['cukorbeteg kivi sorbet', 'diabétesz kivi fagyi', 'alacsony GI kivi'],
      ingredients: [], steps: []
    },
  {
      id: 501, title: 'Cukorbeteg Levendulás Joghurt Fagylalt', slug: 'cukorbeteg-levendulasfagylalt',
      description: 'Levendula és görög joghurt — virágos, elegáns GI-barát. 45 perc a tényleges munka — a várakozás megéri. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Levendula és görög joghurt — virágos, elegáns GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['cukorbeteg levendula fagylalt', 'diabétesz levendula fagyi', 'GI-barát virágos'],
      ingredients: [], steps: []
    },
  {
      id: 502, title: 'Cukorbeteg Szilva Fagylalt', slug: 'cukorbeteg-szilva-fagylalt',
      description: 'Szilva és eritritol — őszi GI-barát gyümölcsfagylalt. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Szilva és eritritol — őszi GI-barát gyümölcsfagylalt. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['cukorbeteg szilva fagylalt', 'diabétesz szilva fagyi', 'alacsony GI őszi szilva'],
      ingredients: [], steps: []
    },
  {
      id: 503, title: 'Cukorbeteg Ananász Fagylalt', slug: 'cukorbeteg-ananas-fagylalt',
      description: 'Ananász és stevia — trópusi GI-mérsékelten fogyasztható. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Diabéteszbarát recept — ellenőrzött szénhidráttartalommal.',
      metaDescription: 'Ananász és stevia — trópusi GI-mérsékelten fogyasztható. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['cukorbeteg ananász fagylalt', 'diabétesz ananász fagyi', 'trópusi GI-barát'],
      ingredients: [], steps: []
    },
  {
      id: 504, title: 'Cukorbeteg Avokádó Lime Fagylalt', slug: 'cukorbeteg-avokado-lime-fagylalt',
      description: 'Avokádó és lime eritritollal — krémes, GI-barát. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Avokádó és lime eritritollal — krémes, GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['cukorbeteg avokádó fagylalt', 'avocado keto lime diabétesz', 'GI-barát avokádó'],
      ingredients: [], steps: []
    },
  {
      id: 505, title: 'Cukorbeteg Ribizli Sorbet', slug: 'cukorbeteg-ribizli-sorbet',
      description: 'Ribizli és eritritol — savanykás, GI-barát bogyós sorbet. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Természetes édesítőkkel készül — a vércukrot nem dobja meg.',
      metaDescription: 'Ribizli és eritritol — savanykás, GI-barát bogyós sorbet. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['cukorbeteg ribizli sorbet', 'diabétesz ribizli fagyi', 'alacsony GI ribizli'],
      ingredients: [], steps: []
    },
  {
      id: 506, title: 'Cukorbeteg Matcha Joghurt Fagylalt', slug: 'cukorbeteg-matcha-joghurt',
      description: 'Matcha por és görög joghurt steviával — japán GI-barát. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Természetes édesítőkkel készül — a vércukrot nem dobja meg.',
      metaDescription: 'Matcha por és görög joghurt steviával — japán GI-barát. — fagyi.com',
      category: 'Cukorbeteg', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['cukorbeteg matcha fagylalt', 'diabétesz matcha fagyi', 'alacsony GI matcha'],
      ingredients: [], steps: []
    },
  {
      id: 507, title: 'Csokoládé Mogyoróvaj Protein Fagylalt', slug: 'csokolade-mogyorovaj-protein',
      description: 'Csokoládé protein por, mogyoróvaj — 30g fehérje adagonként. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Makrókban gondolkodóknak: édes élmény, amely a fehérjebevitelt is növeli.',
      metaDescription: 'Csokoládé protein por, mogyoróvaj — 30g fehérje adagonként. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['protein fagylalt', 'mogyoróvaj protein fagyi', 'magas fehérje csoki recept'],
      ingredients: [], steps: []
    },
  {
      id: 508, title: 'Fehér Csokoládé Protein Fagylalt', slug: 'feher-csokolade-protein-fagylalt',
      description: 'Fehér csokoládé protein por és görög joghurt — édes, fehérjedús. Egy kis előkészítést igényel, de az eredmény minden percet megér. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
      metaDescription: 'Fehér csokoládé protein por és görög joghurt — édes, fehérjedús. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['fehér csoki protein fagylalt', 'white protein fagyi', 'magas fehérje fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 509, title: 'Eper Sajttorta Protein Fagylalt', slug: 'eper-sajttorta-protein-fagylalt',
      description: 'Krémsajt, eper és protein por — krémes cheesecake protein. 40 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Krémsajt, eper és protein por — krémes cheesecake protein. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['protein eper sajttorta', 'cheesecake protein fagyi', 'krémsajt protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 510, title: 'Kávés Protein Fagylalt', slug: 'kavas-protein-fagylalt',
      description: 'Espresso és kávé protein — edzés utáni koffein-fehérje bomba. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
      metaDescription: 'Espresso és kávé protein — edzés utáni koffein-fehérje bomba. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['protein kávé fagylalt', 'espresso protein fagyi', 'kávés fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 511, title: 'Vaníliás Kazein Parfé', slug: 'vanilias-kazein-parfe',
      description: 'Lassú kazein és görög joghurt — éjszakai fehérje parfé. A 50 perc előkészítési idő után a türelem biztosan megtérül. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Lassú kazein és görög joghurt — éjszakai fehérje parfé. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['kazein parfé', 'éjszakai protein fagyi', 'lassú fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 512, title: 'Banán Protein Fagylalt', slug: 'banan-protein-fagylalt',
      description: 'Banán és vaníliás protein por — természetes édes fehérje. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Banán és vaníliás protein por — természetes édes fehérje. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['banán protein fagylalt', 'banana protein fagyi', 'természetes protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 513, title: 'Manga Protein Sorbet', slug: 'manga-protein-sorbet',
      description: 'Mangó és fehérje por — trópusi fehérjedús sorbet. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Protein por hozzáadásával izomépítők is beilleszthetik az étrendjükbe.',
      metaDescription: 'Mangó és fehérje por — trópusi fehérjedús sorbet. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['mangó protein sorbet', 'trópusi fehérje fagyi', 'protein sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 514, title: 'Áfonya Protein Joghurt Fagylalt', slug: 'afonya-protein-joghurt-fagylalt',
      description: 'Áfonya, görög joghurt és protein por — antioxidáns-fehérje. Némi konyhai tapasztalattal bátran belevághat bárki. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
      metaDescription: 'Áfonya, görög joghurt és protein por — antioxidáns-fehérje. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['áfonya protein fagylalt', 'blueberry protein fagyi', 'antioxidáns fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 515, title: 'Málna Fehérje Fagylalt', slug: 'malnas-feherje-fagylalt',
      description: 'Málna és protein por — piros, savas, fehérjedús fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
      metaDescription: 'Málna és protein por — piros, savas, fehérjedús fagylalt. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['málna fehérje fagylalt', 'raspberry protein fagyi', 'fehérjedús málna recept'],
      ingredients: [], steps: []
    },
  {
      id: 516, title: 'Mogyorókrémes Whey Fagylalt', slug: 'mogyorokrémés-whey-fagylalt',
      description: 'Mogyoróvaj és whey protein — gyors felszívódású izomtáp. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Mogyoróvaj és whey protein — gyors felszívódású izomtáp. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['whey protein fagylalt', 'mogyoróvaj whey fagyi', 'gyors fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 517, title: 'Kókusz Protein Fagylalt', slug: 'kokusz-protein-fagylalt',
      description: 'Kókusztej és vegán protein por — trópusi vegán fehérje. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Kókusztej és vegán protein por — trópusi vegán fehérje. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['vegán protein fagylalt', 'kókusz protein fagyi', 'vegán fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 518, title: 'Fahéjas Alma Protein Fagylalt', slug: 'fahéjas-alma-protein-fagylalt',
      description: 'Alma, fahéj és protein por — őszi, magas fehérje. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Alma, fahéj és protein por — őszi, magas fehérje. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['alma protein fagylalt', 'apple cinnamon protein', 'őszi fehérjedús recept'],
      ingredients: [], steps: []
    },
  {
      id: 519, title: 'Fekete Áfonya Protein Sorbet', slug: 'fekete-afonya-protein-sorbet',
      description: 'Fekete áfonya és protein por — sötétbíbor, erős fehérje sorbet. 45 perc a tényleges munka — a várakozás megéri. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Fekete áfonya és protein por — sötétbíbor, erős fehérje sorbet. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['fekete áfonya protein', 'blueberry protein sorbet', 'antioxidáns protein fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 520, title: 'Citromos Zöldtea Protein Fagylalt', slug: 'citromos-zoldtea-protein-fagylalt',
      description: 'Matcha, citrom és fehérje por — zöld fehérje bomba. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Matcha, citrom és fehérje por — zöld fehérje bomba. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['citrom zöldtea protein', 'matcha citrus protein fagyi', 'zöld protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 521, title: 'Gesztenye Protein Fagylalt', slug: 'gesztenye-protein-fagylalt',
      description: 'Gesztenyepüré és protein por — őszi magas fehérje desszert. Több lépésből áll, de a végeredmény cukrászdai minőségű. Makrókban gondolkodóknak: édes élmény, amely a fehérjebevitelt is növeli.',
      metaDescription: 'Gesztenyepüré és protein por — őszi magas fehérje desszert. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['gesztenye protein fagylalt', 'chestnut protein fagyi', 'őszi fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 522, title: 'Pisztácia Protein Fagylalt', slug: 'pisztacia-protein-fagylalt',
      description: 'Pisztáciapaszta és protein por — prémium protein élmény. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Makrókban gondolkodóknak: édes élmény, amely a fehérjebevitelt is növeli.',
      metaDescription: 'Pisztáciapaszta és protein por — prémium protein élmény. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['pisztácia protein fagylalt', 'pistachio protein fagyi', 'prémium protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 523, title: 'Dió Protein Fagylalt', slug: 'dio-protein-fagylalt',
      description: 'Pirított dió és protein por — omega-3 fehérje bomba. Egy kis előkészítést igényel, de az eredmény minden percet megér. Protein por hozzáadásával izomépítők is beilleszthetik az étrendjükbe.',
      metaDescription: 'Pirított dió és protein por — omega-3 fehérje bomba. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['dió protein fagylalt', 'walnut protein fagyi', 'omega-3 protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 524, title: 'Szeder Fehérje Fagylalt', slug: 'szeder-feherje-fagylalt',
      description: 'Vadon szeder és protein por — erdei fehérje gyümölcsfagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Édes, kielégítő és fehérjedús — az edzőterem után is engedélyezett.',
      metaDescription: 'Vadon szeder és protein por — erdei fehérje gyümölcsfagylalt. — fagyi.com',
      category: 'Protein', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['szeder protein fagylalt', 'blackberry protein fagyi', 'erdei fehérje recept'],
      ingredients: [], steps: []
    },
  {
      id: 525, title: 'Sütőtök Protein Fagylalt', slug: 'sutotok-protein-fagylalt',
      description: 'Sütőtök püré és protein por — őszi fehérje-bomba. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
      metaDescription: 'Sütőtök püré és protein por — őszi fehérje-bomba. — fagyi.com',
      category: 'Protein', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['sütőtök protein fagylalt', 'pumpkin protein fagyi', 'őszi fehérje fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 526, title: 'Ricotta Fehérje Fagylalt', slug: 'ricotta-feherje-fagylalt',
      description: 'Friss ricotta és protein por — olasz stílusú fehérjedús. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Édes, kielégítő és fehérjedús — az edzőterem után is engedélyezett.',
      metaDescription: 'Friss ricotta és protein por — olasz stílusú fehérjedús. — fagyi.com',
      category: 'Protein', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['ricotta protein fagylalt', 'olasz fehérje fagyi', 'ricotta protein recept'],
      ingredients: [], steps: []
    },
  {
      id: 527, title: 'Szivárványos Unicorn Fagylalt', slug: 'szivarvanyos-unicorn-fagylalt',
      description: 'Öt szín, öt íz — pasztell unicorn fagylalt gyerekek legnagyobb örömére. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Öt szín, öt íz — pasztell unicorn fagylalt gyerekek legnagyobb örömére. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['gyerek unicorn fagylalt', 'szivárványos fagyi', 'unicorn recept gyerekeknek'],
      ingredients: [], steps: []
    },
  {
      id: 528, title: 'Dinoszaurusz Zöld Fagylalt', slug: 'dinoszaurusz-zold-fagylalt',
      description: 'Spirulina és kiwi — élénkzöld dinoszaurusz fagylalt gyerekeknek. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tökéletes hétvégi program: csináljátok meg együtt a gyerekekkel!',
      metaDescription: 'Spirulina és kiwi — élénkzöld dinoszaurusz fagylalt gyerekeknek. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['gyerek zöld fagylalt', 'dinoszaurusz fagyi', 'zöld gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 529, title: 'Csokis Fánk Fagylalt', slug: 'csokis-fank-fagylalt',
      description: 'Csokoládé fagylalt apró fánk morzsával — gyerekek kedvence. A 50 perc előkészítési idő után a türelem biztosan megtérül. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Csokoládé fagylalt apró fánk morzsával — gyerekek kedvence. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['gyerek csoki fánk fagylalt', 'donuts fagyi', 'csokoládés gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 530, title: 'Gumimaci Fagylalt', slug: 'gumimaci-fagylalt',
      description: 'Vaníliás fagylalt gumimaci darabokkal — édes gyerek álom. Több lépésből áll, de a végeredmény cukrászdai minőségű. Tökéletes hétvégi program: csináljátok meg együtt a gyerekekkel!',
      metaDescription: 'Vaníliás fagylalt gumimaci darabokkal — édes gyerek álom. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['gyerek gumimaci fagylalt', 'gummy bear fagyi', 'gumimacis gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 531, title: 'Marshmallow Csoki Fagylalt', slug: 'marshmallow-csoki-fagylalt',
      description: 'Tejcsokoládé és pirított mályvacukor — smores fagylalt. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Tejcsokoládé és pirított mályvacukor — smores fagylalt. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['gyerek marshmallow fagylalt', 'smores fagyi', 'mályvacukros gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 532, title: 'Cukorkás Lollipop Fagylalt', slug: 'cukorkás-lollipop-fagylalt',
      description: 'Cukorka színű, cukorka ízű pálcikás fagylalt gyerekeknek. Mindössze 20 perc alatt az asztalon van. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Cukorka színű, cukorka ízű pálcikás fagylalt gyerekeknek. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['gyerek lollipop fagylalt', 'cukorka fagyi', 'pálcikás gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 533, title: 'Buborék Gumi Fagylalt', slug: 'buborek-gumi-fagylalt',
      description: 'Buborékgumi íze megidézve fagylalt formában — gyerekek szuperkedvence. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
      metaDescription: 'Buborékgumi íze megidézve fagylalt formában — gyerekek szuperkedvence. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['gyerek buborékgumi fagylalt', 'bubblegum fagyi', 'gumi ízű gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 534, title: 'Szivárvány Jégkrém Pálcika', slug: 'szivarvany-jegkrem-palcika',
      description: 'Hat színű jégkrém pálcikán — minden réteg más íz és szín. 30 perc a tényleges munka — a várakozás megéri. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Hat színű jégkrém pálcikán — minden réteg más íz és szín. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['gyerek szivárvány pálcika', 'rainbow popsicle fagyi', 'hat szín jégkrém recept'],
      ingredients: [], steps: []
    },
  {
      id: 535, title: 'Kakaós Nyuszi Fagylalt', slug: 'kakaos-nyuszi-fagylalt',
      description: 'Kakaós-vaníliás kettős fagylalt nyuszi formájú tálkában. A 35 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Kakaós-vaníliás kettős fagylalt nyuszi formájú tálkában. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['gyerek nyuszi fagylalt', 'kakaós nyuszi fagyi', 'állatos gyerek fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 536, title: 'Oreo Csoki Fagylalt', slug: 'oreo-csoki-fagylalt',
      description: 'Csokoládés fagylalt Oreo darabokkal — gyerekek szívességfagylaltja. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
      metaDescription: 'Csokoládés fagylalt Oreo darabokkal — gyerekek szívességfagylaltja. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['gyerek oreo fagylalt', 'cookies and cream fagyi', 'oreos gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 537, title: 'Csillag Fagylalt Szülinapra', slug: 'csillag-fagylalt-szulinapra',
      description: 'Sárga és kék csillagos fagylalt szülinapokra — varázslatos. A 45 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Sárga és kék csillagos fagylalt szülinapokra — varázslatos. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['gyerek szülinapi fagylalt', 'csillag fagyi', 'szülinapos gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 538, title: 'Dzsungel Mix Gyümölcs Fagylalt', slug: 'dzsungel-mix-gyumolcs-fagylalt',
      description: 'Mangó, ananász, kivi — dzsungel kaland a tálkában. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Mangó, ananász, kivi — dzsungel kaland a tálkában. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['gyerek dzsungel fagylalt', 'mix gyümölcs fagyi', 'dzsungeles gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 539, title: 'Mini Fagylalt Kúpok', slug: 'mini-fagylalt-kupok',
      description: 'Miniatűr gofritölcséres fagylaltok — party tálalásra tökéletes. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
      metaDescription: 'Miniatűr gofritölcséres fagylaltok — party tálalásra tökéletes. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['gyerek mini fagylalt', 'kis gofri tölcsér fagyi', 'party fagylalt gyerekeknek'],
      ingredients: [], steps: []
    },
  {
      id: 540, title: 'Csokis Banánpálcika', slug: 'csokis-bananpalcika',
      description: 'Friss banán csokoládéba mártva sprinkles szórással. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Friss banán csokoládéba mártva sprinkles szórással. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['gyerek banán csokoládé', 'banán pálcika fagyi', 'csokis gyerek banán recept'],
      ingredients: [], steps: []
    },
  {
      id: 541, title: 'Nyomtató Fagylalt (Edible Ink)', slug: 'nyomtato-fagylalt-edible-ink',
      description: 'Ehető tintával nyomtatott kedvenc képes fagylalt gyerekeknek. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Ehető tintával nyomtatott kedvenc képes fagylalt gyerekeknek. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['gyerek nyomtatott fagylalt', 'edible print fagyi', 'personalizált gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 542, title: 'Habos Epres Túró Fagylalt', slug: 'habos-epres-turo-fagylalt',
      description: 'Tejszínhab, epres túró és cukorka — gyermek álomdesszert. 25 perc a tényleges munka — a várakozás megéri. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Tejszínhab, epres túró és cukorka — gyermek álomdesszert. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['gyerek habos fagylalt', 'epres túró fagyi', 'könnyű gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 543, title: 'Zöld Alma Gyerek Sorbet', slug: 'zold-alma-gyerek-sorbet',
      description: 'Édes zöld alma sorbet gyerekeknek — frissítő, egyszerű. A 30 perc munkafázis után a hűtő elvégzi a többit. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Édes zöld alma sorbet gyerekeknek — frissítő, egyszerű. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['gyerek alma sorbet', 'zöld alma fagyi', 'gyerek sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 544, title: 'Málnás Szőke Fagylalt', slug: 'malnas-szoke-fagylalt',
      description: 'Vanilla base, málna swirl és cukorka dekoráció — szőke hercegkisasszony fagyi. A 35 perc munkafázis után a hűtő elvégzi a többit. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Vanilla base, málna swirl és cukorka dekoráció — szőke hercegkisasszony fagyi. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['gyerek málnás fagylalt', 'swirl gyerek fagyi', 'hercegnős fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 545, title: 'Sütőtök Halloween Fagylalt', slug: 'sutotok-halloween-fagylalt',
      description: 'Narancs sütőtök és fűszerek — Halloween tematikájú fagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Tökéletes hétvégi program: csináljátok meg együtt a gyerekekkel!',
      metaDescription: 'Narancs sütőtök és fűszerek — Halloween tematikájú fagylalt. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['gyerek halloween fagylalt', 'sütőtök fagyi', 'halloween recept gyerekeknek'],
      ingredients: [], steps: []
    },
  {
      id: 546, title: 'Karácsony Mézeskalács Fagylalt', slug: 'karacsony-mezeskalacs-fagylalt',
      description: 'Mézeskalács fűszerek és porcukor — karácsonyi gyerek fagylalt. A 45 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Mézeskalács fűszerek és porcukor — karácsonyi gyerek fagylalt. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['gyerek karácsonyi fagylalt', 'mézeskalács fagyi', 'karácsonyi recept gyerekeknek'],
      ingredients: [], steps: []
    },
  {
      id: 547, title: 'Kék Áfonya Herceg Fagylalt', slug: 'kek-afonya-herceg-fagylalt',
      description: 'Kék áfonya fagylalt kisfiúknak — varázslatos kék szín. A 50 perc előkészítési idő után a türelem biztosan megtérül. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Kék áfonya fagylalt kisfiúknak — varázslatos kék szín. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['gyerek kék fagylalt', 'kék áfonya fagyi', 'kék gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 548, title: 'Eper Pillangó Fagylalt', slug: 'eper-pillango-fagylalt',
      description: 'Eper fagylalt pillangó formájú tálkában — gyerekleányok kedvence. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Egészséges hozzávalók, élénk színek — a kicsik garantáltan boldog arccal kanalazzák.',
      metaDescription: 'Eper fagylalt pillangó formájú tálkában — gyerekleányok kedvence. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['gyerek pillangó fagylalt', 'eper pillangó fagyi', 'pillangós gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 549, title: 'Mix Fagyipálcika Csomag', slug: 'mix-fagylaltpalcika-csomag',
      description: '4 ízű jégkrém pálcika szett — eper, mangó, kiwi, áfonya. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: '4 ízű jégkrém pálcika szett — eper, mangó, kiwi, áfonya. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['gyerek mix pálcika fagylalt', 'vegyes fagyi', '4 ízű gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 550, title: 'Habcsók Vaníliás Fagylalt', slug: 'habcsokvanilas-fagylalt',
      description: 'Ropogós habcsók morzsával gazdagított vaníliás fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
      metaDescription: 'Ropogós habcsók morzsával gazdagított vaníliás fagylalt. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['gyerek habcsók fagylalt', 'meringue fagyi', 'habcsókos gyerek recept'],
      ingredients: [], steps: []
    },
  {
      id: 551, title: 'Eper Krémsajt Gyerek Fagylalt', slug: 'eper-kremsajt-gyerek-fagylalt',
      description: 'Krémes sajt és eper — gyerekek cheesecake fagylalt kedvence. A 25 perc munkafázis után a hűtő elvégzi a többit. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Krémes sajt és eper — gyerekek cheesecake fagylalt kedvence. — fagyi.com',
      category: 'Gyerekeknek', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['gyerek krémsajt fagylalt', 'cream cheese eper', 'gyerek cheesecake recept'],
      ingredients: [], steps: []
    },
  {
      id: 552, title: 'Dupla Csokoládé Tölcsér', slug: 'dupla-csokolade-tolcser',
      description: 'Két gombóc belga csokoládé, csokibevonatú tölcsér és csoki fudge. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Nyáron, napon, tölcsérben — ennél egyszerűbb boldogság nem létezik.',
      metaDescription: 'Két gombóc belga csokoládé, csokibevonatú tölcsér és csoki fudge. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['dupla csoki tölcsér', 'double chocolate cone', 'csokoládés tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 553, title: 'Gofri Tölcsér Vanília Karamell', slug: 'gofri-tolcser-vanilia-karamell',
      description: 'Kézzel sütött gofritölcsér, vaníliás fagylalt és sós karamell. A 35 perc munkafázis után a hűtő elvégzi a többit. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Kézzel sütött gofritölcsér, vaníliás fagylalt és sós karamell. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['gofritölcsér vaníliás', 'waffle cone karamell', 'kézzel sütött tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 554, title: 'Hármas Mix Tölcsér', slug: 'harmas-mix-tolcser',
      description: 'Eper, vaníliás és csokis — három gombóc egy extra large tölcsérben. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
      metaDescription: 'Eper, vaníliás és csokis — három gombóc egy extra large tölcsérben. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['háromgombócos tölcsér', 'triple scoop cone', 'mixed flavour tölcsér'],
      ingredients: [], steps: []
    },
  {
      id: 555, title: 'Olasz Gelato Kúp', slug: 'olasz-gelato-kup',
      description: 'Autentikus olasz gelato kis staccato kúpban — tömör és krémes. A 45 perc munkafázis után a hűtő elvégzi a többit. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Autentikus olasz gelato kis staccato kúpban — tömör és krémes. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['olasz gelato kúp', 'olasz staccato tölcsér', 'gelato cone recept'],
      ingredients: [], steps: []
    },
  {
      id: 556, title: 'Matcha Kókusz Tölcsér', slug: 'matcha-kokusz-tolcser',
      description: 'Matcha gelato és kókuszreszelék pirított tölcsérben. Otthon is elkészíthető, ha követed a lépéseket. Nyáron, napon, tölcsérben — ennél egyszerűbb boldogság nem létezik.',
      metaDescription: 'Matcha gelato és kókuszreszelék pirított tölcsérben. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['matcha tölcsér', 'zöldtea cone', 'matcha kókusz tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 557, title: 'Pisztáciás Szicilaiai Tölcsér', slug: 'pisztacias-sziciliai-tolcser',
      description: 'Bronte pisztácia gofritölcsérben — az igazi szicíliai élmény. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Bronte pisztácia gofritölcsérben — az igazi szicíliai élmény. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['pisztácia szicíliai tölcsér', 'sicilian cone', 'pisztáciás tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 558, title: 'Csoki Mártott Tölcsér', slug: 'csoki-martott-tolcser',
      description: 'Fagylalt tölcséren, majd az egész csokiba mártva — mágikus. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Fagylalt tölcséren, majd az egész csokiba mártva — mágikus. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['csokis tölcsér', 'chocolate dipped cone', 'csoki bevonatú tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 559, title: 'Epertölcsér Tejszínhabbal', slug: 'epertolcser-tejszinhabbal',
      description: 'Epres gombócok, tejszínhab és friss eper szelet — elegáns. Mindössze 20 perc alatt az asztalon van. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Epres gombócok, tejszínhab és friss eper szelet — elegáns. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['epertölcsér tejszínhab', 'strawberry cone cream', 'epres tölcsér tejszín recept'],
      ingredients: [], steps: []
    },
  {
      id: 560, title: 'Mangó Passió Tölcsér', slug: 'mango-passio-tolcser',
      description: 'Trópusi mangó sorbet és passiógyümölcs kúpban. A 25 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Trópusi mangó sorbet és passiógyümölcs kúpban. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['mangó tölcsér', 'mango cone tropical', 'passió mangó tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 561, title: 'Sós Karamell Pekándió Tölcsér', slug: 'sos-karamell-pekanio-tolcser',
      description: 'Sós karamell fagylalt pekándiós tölcsérben — texasi különlegesség. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Sós karamell fagylalt pekándiós tölcsérben — texasi különlegesség. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['sós karamell tölcsér', 'pecan cone', 'karamell pekándió tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 562, title: 'Szivárványos Unicorn Tölcsér', slug: 'szivarvanyos-unicorn-tolcser',
      description: 'Öt szín hat ízzel csúcsra rakva — instagram-worthy unicorn kúp. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Öt szín hat ízzel csúcsra rakva — instagram-worthy unicorn kúp. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['szivárványos tölcsér', 'unicorn cone', 'colorful rainbow tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 563, title: 'Fekete Szezám Tölcsér', slug: 'fekete-szezam-tolcser',
      description: 'Fekete szezám gelato sötét ostyatölcsérben — japán éjszaka. A 40 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Fekete szezám gelato sötét ostyatölcsérben — japán éjszaka. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['fekete tölcsér', 'black sesame cone', 'japán fekete tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 564, title: 'Áfonyás Citromos Tölcsér', slug: 'afonyas-citromos-tolcser',
      description: 'Áfonya és citrom gombócok, citrom héjjal díszített kúpban. A 45 perc munkafázis után a hűtő elvégzi a többit. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Áfonya és citrom gombócok, citrom héjjal díszített kúpban. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['áfonya citromos tölcsér', 'blueberry lemon cone', 'áfonyás citrom tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 565, title: 'Tiramisu Tölcsér', slug: 'tiramisu-tolcser',
      description: 'Mascarpone-espresso gelato savoiardi morzsás tölcsérben. A 50 perc előkészítési idő után a türelem biztosan megtérül. Némi konyhai tapasztalattal bátran belevághat bárki.',
      metaDescription: 'Mascarpone-espresso gelato savoiardi morzsás tölcsérben. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['tiramisu tölcsér', 'tiramisu cone', 'mascarpone gelato tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 566, title: 'Fehér Csokoládé Málna Tölcsér', slug: 'feher-csokolade-malnas-tolcser',
      description: 'Fehér csokoládé fagylalt málna coulis-val tölcsérben. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Nyáron, napon, tölcsérben — ennél egyszerűbb boldogság nem létezik.',
      metaDescription: 'Fehér csokoládé fagylalt málna coulis-val tölcsérben. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['fehér csoki málna tölcsér', 'white chocolate cone', 'málnás fehér csoki tölcsér'],
      ingredients: [], steps: []
    },
  {
      id: 567, title: 'Havanna Fahéjas Tölcsér', slug: 'havanna-fahéjas-tolcser',
      description: 'Fahéjas-karamelles kubai ihletés tölcséres formában. Mindössze 15 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Fahéjas-karamelles kubai ihletés tölcséres formában. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['fahéjas tölcsér', 'havanna cone', 'kubai fahéjas tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 568, title: 'Nutella Mogyorós Tölcsér', slug: 'nutella-mogyoros-tolcser',
      description: 'Nutella bevont tölcsér, mogyorós gelato — kétszeres mogyoró. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
      metaDescription: 'Nutella bevont tölcsér, mogyorós gelato — kétszeres mogyoró. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['nutella tölcsér', 'mogyorós cone', 'nutella gelato tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 569, title: 'Prémium Arany Tölcsér', slug: 'premium-arany-tolcser',
      description: 'Arany szpray, sáfrányos fagylalt, ehető arany — luxury tölcsér. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Készítsd házi tölcsérrel vagy vásárolj minőségi ostyát — az élmény ugyanaz.',
      metaDescription: 'Arany szpray, sáfrányos fagylalt, ehető arany — luxury tölcsér. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['prémium arany tölcsér', 'gold cone', 'luxury fagylalt tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 570, title: 'Earl Grey Bergamot Tölcsér', slug: 'earl-grey-bergamot-tolcser',
      description: 'Earl Grey infúziójú gelato bergamottos ostyatölcsérben. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Kézben tartva, sétálva fogyasztva — a nyár szimbóluma.',
      metaDescription: 'Earl Grey infúziójú gelato bergamottos ostyatölcsérben. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['earl grey tölcsér', 'tea cone', 'bergamot fagylalt tölcsér'],
      ingredients: [], steps: []
    },
  {
      id: 571, title: 'Vérnarancs Campari Tölcsér', slug: 'vernarancs-campari-tolcser',
      description: 'Vérnarancs sorbet és Campari kúpban — aperitif sorbet forma. A 35 perc munkafázis után a hűtő elvégzi a többit. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Vérnarancs sorbet és Campari kúpban — aperitif sorbet forma. — fagyi.com',
      category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['vérnarancs tölcsér', 'campari cone', 'aperitif sorbet tölcsér recept'],
      ingredients: [], steps: []
    },
  {
      id: 572, title: 'Klasszikus Vaníliás Hot Fudge Sundae', slug: 'klasszikus-vanilias-hot-fudge-sundae',
      description: 'Vaníliás gombóc, forró fudge, tejszínhab, cseresznye — az eredeti. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Vaníliás gombóc, forró fudge, tejszínhab, cseresznye — az eredeti. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['klasszikus sundae', 'hot fudge sundae fagylalt', 'vaníliás sundae recept'],
      ingredients: [], steps: []
    },
  {
      id: 573, title: 'Epres Tejszínes Sundae', slug: 'epres-tejszines-sundae',
      description: 'Epertölcsér, friss eper coulis, tejszínhab és friss szamóca. 45 perc a tényleges munka — a várakozás megéri. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Epertölcsér, friss eper coulis, tejszínhab és friss szamóca. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['epres sundae', 'strawberry sundae', 'eper fagylalt pohár recept'],
      ingredients: [], steps: []
    },
  {
      id: 574, title: 'Csokis Brownie Sundae', slug: 'csokis-brownie-sundae',
      description: 'Forró brownie, csokoládé fagylalt, forró fudge, pekándió. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
      metaDescription: 'Forró brownie, csokoládé fagylalt, forró fudge, pekándió. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['brownie sundae', 'csokoládé sundae', 'brownie fagylalt pohár'],
      ingredients: [], steps: []
    },
  {
      id: 575, title: 'Banánrúd Sundae (Banana Split)', slug: 'bananrud-sundae-banana-split',
      description: 'Félbevágott banán, három ízű fagylalt, eper, csokoládé és ananász szósz. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. A sundae az önkifejezés helye: rakj rá mindent, ami jónak tűnik.',
      metaDescription: 'Félbevágott banán, három ízű fagylalt, eper, csokoládé és ananász szósz. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['banana split', 'banán split sundae', 'hármas fagylalt pohár'],
      ingredients: [], steps: []
    },
  {
      id: 576, title: 'Karamell Pecan Sundae', slug: 'karamell-pecan-sundae',
      description: 'Karamell fagylalt, sós karamellszósz, pirított pekándió. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Karamell fagylalt, sós karamellszósz, pirított pekándió. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['karamell pecan sundae', 'sós karamell fagylalt pohár', 'pekándiós sundae recept'],
      ingredients: [], steps: []
    },
  {
      id: 577, title: 'Pisztáciás Mézes Sundae', slug: 'pisztacias-mezes-sundae',
      description: 'Pisztáciás gelato, akácméz, pirított pisztácia és tejszínhab. Otthon is elkészíthető, ha követed a lépéseket. A sundae az önkifejezés helye: rakj rá mindent, ami jónak tűnik.',
      metaDescription: 'Pisztáciás gelato, akácméz, pirított pisztácia és tejszínhab. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['pisztácia sundae', 'mézes fagylalt pohár', 'pisztáciás fagyi pohár'],
      ingredients: [], steps: []
    },
  {
      id: 578, title: 'Kávés Tiramisu Sundae', slug: 'kavas-tiramisu-sundae',
      description: 'Kávés gelato, mascarpone krém, savoiardi, kakaópor. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Öntet, ropogós, hab — a sundae-nak nincs szabálya, csak jó ízlése.',
      metaDescription: 'Kávés gelato, mascarpone krém, savoiardi, kakaópor. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['tiramisu sundae', 'kávés fagylalt pohár', 'tiramisu fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 579, title: 'Dzsungel Gyümölcs Sundae', slug: 'dzsungel-gyumolcs-sundae',
      description: 'Mango, ananász, kivi és kókuszos fagylalt — trópusi kaland. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Mango, ananász, kivi és kókuszos fagylalt — trópusi kaland. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['gyümölcs sundae', 'trópusi fagylalt pohár', 'dzsungel fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 580, title: 'Cookies and Cream Sundae', slug: 'cookies-and-cream-sundae',
      description: 'Vanília fagylalt, Oreo morzsa, tejszínhab és csokoládé szósz. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
      metaDescription: 'Vanília fagylalt, Oreo morzsa, tejszínhab és csokoládé szósz. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['oreo sundae', 'cookies cream fagylalt pohár', 'oreos fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 581, title: 'Epres Sajttorta Sundae', slug: 'epres-sajttorta-sundae',
      description: 'Sajttorta darab, eper sorbet, eper coulis, tejszínhab. 40 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Sajttorta darab, eper sorbet, eper coulis, tejszínhab. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['cheesecake sundae', 'epres sajttorta pohár', 'sajttorta fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 582, title: 'Levendula Méz Sundae', slug: 'levendula-mez-sundae',
      description: 'Levendulás fagylalt, akácméz, pirított mandula, tejszínhab. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Rétegezd tetszés szerint és add meg a végső sundae érintést.',
      metaDescription: 'Levendulás fagylalt, akácméz, pirított mandula, tejszínhab. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['levendula sundae', 'mézes fagylalt pohár', 'levendulás fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 583, title: 'Mangó Passió Sundae', slug: 'mango-passio-sundae',
      description: 'Mangó sorbet, passió coulis, kókuszreszelék, kókuszos tejszínhab. A 50 perc előkészítési idő után a türelem biztosan megtérül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Mangó sorbet, passió coulis, kókuszreszelék, kókuszos tejszínhab. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['mangó sundae', 'trópusi fagylalt pohár', 'mangó fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 584, title: 'Almás Pite Sundae', slug: 'almas-pite-sundae',
      description: 'Vaníliás fagylalt, sült alma, fahéjas karamell, granola. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Vaníliás fagylalt, sült alma, fahéjas karamell, granola. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['almás pite sundae', 'apple pie fagylalt pohár', 'almás fahéjas fagyi'],
      ingredients: [], steps: []
    },
  {
      id: 585, title: 'Mogyorókrémes Csoki Sundae', slug: 'mogyorokrémés-csoki-sundae',
      description: 'Mogyoróvaj fagylalt, hot fudge, sós mogyoró, tejszínhab. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Mogyoróvaj fagylalt, hot fudge, sós mogyoró, tejszínhab. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['mogyoróvaj sundae', 'peanut butter csoki pohár', 'mogyorókrémes fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 586, title: 'Vörösboros Meggyes Sundae', slug: 'vorosboros-meggyes-sundae',
      description: 'Csokis fagylalt, borban főtt meggy, tejszínhab, vaníliapor. Mindössze 20 perc alatt az asztalon van. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Csokis fagylalt, borban főtt meggy, tejszínhab, vaníliapor. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['meggyes sundae', 'vörös bor fagylalt pohár', 'meggy csoki fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 587, title: 'Szivárvány Gyümölcs Sundae', slug: 'szivarvany-gyumolcs-sundae',
      description: 'Hat szín, hat gyümölcsíz, tejszínhab — szivárvány egy pohárban. Epres piros, mangós narancssárga, citromos sárga, kivizöld, áfonyás kék és szőlős lila rétegek teszik lenyűgözővé ezt a különleges sundae-t.',
      metaDescription: 'Szivárvány Gyümölcs Sundae recept — hat gyümölcsíz és tejszínhab rétegezve. Látványos, friss és felejthetetlen fagylalt pohár receptje.',
      category: 'Sundae', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['szivárvány sundae', 'rainbow fagylalt pohár', 'hat szín fagyi recept'],
      ingredients: [
        '150 g friss eper (piros réteg)',
        '1 érett mangó, hámozva (narancssárga réteg)',
        '2 citrom leve + héja (sárga réteg)',
        '2 kivi, hámozva és szeletelve (zöld réteg)',
        '100 g friss áfonya (kék-lila réteg)',
        '150 g fekete szőlő, magozva (lila réteg)',
        '6 ek porcukor (összesen, ízlés szerint)',
        '300 ml hideg tejszín (30%), felverve',
        '2 ek vaníliás porcukor a habhoz',
        '8 friss mentalevél a díszítéshez',
        '8 hosszú szalmaszál vagy fakanál',
      ],
      steps: [
        'Készítsd elő a hat gyümölcspürét külön-külön: turmixold össze az epret 1 ek cukorral, a mangót 1 ek cukorral, a citromlevet 1 ek cukorral és a lereszelt citromhéjjal, a kiwit 1 ek cukorral, az áfonyát 1 ek cukorral, a szőlőt 1 ek cukorral.',
        'Szűrd át az összes pürét fine mesh szitán, hogy sima, magmentes legyen. Hűtsd le legalább 10 percig.',
        'Verd kemény habbá a hideg tejszínt a vaníliás porcukorral. Tedd habzsákba vagy egy erős műanyag zacskóba.',
        'Vedd elő a 8 magas, átlátszó poharat — a rétegek látványa az egész lényege!',
        'Kanalazd az első réteget (eper) egyforma adagokban a poharakba. Fagyaszd 3-4 percig, hogy kissé megszilárduljon.',
        'Folytasd a rétegezést: mangó → citrom → kivi → áfonya → szőlő. Minden réteg után tegyél 3-4 percre fagyasztóba.',
        'Amikor az utolsó (szőlős) réteg is kész, nyomd rá a tejszínhabot a tetejére.',
        'Díszítsd friss mentával, esetleg egy-egy gyümölcsszelekkel a pohár szélére akasztva.',
        'Azonnal tálald, mert a rétegek néhány perc alatt összefolynak — ez a sundae nem tűr halasztást!',
      ]
    },
  {
      id: 588, title: 'Bourbonos Pecan Sundae', slug: 'bourbonos-pecan-sundae',
      description: 'Vaníliás fagylalt, bourbon karamell, pirított pekándió. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
      metaDescription: 'Vaníliás fagylalt, bourbon karamell, pirított pekándió. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['bourbon sundae', 'whisky sundae pohár', 'bourbon fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 589, title: 'Görög Mézes Tahini Sundae', slug: 'gorog-mezes-tahini-sundae',
      description: 'Görög joghurt fagylalt, tahini, akácméz, pirított szezám. Egy kis előkészítést igényel, de az eredmény minden percet megér. Rétegezd tetszés szerint és add meg a végső sundae érintést.',
      metaDescription: 'Görög joghurt fagylalt, tahini, akácméz, pirított szezám. — fagyi.com',
      category: 'Sundae', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['görög sundae', 'tahini fagylalt pohár', 'görög fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 590, title: 'Csokoládé Fondant Sundae', slug: 'csokolade-fondant-sundae',
      description: 'Melegen lávás csokoládé fondant fagylalt golyvával — hot cold. 40 perc a tényleges munka — a várakozás megéri. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Melegen lávás csokoládé fondant fagylalt golyvával — hot cold. — fagyi.com',
      category: 'Sundae', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['fondant sundae', 'lávás csoki fagylalt pohár', 'hot cold desszert'],
      ingredients: [], steps: []
    },
  {
      id: 591, title: 'Eper Rhubarb Sundae', slug: 'eper-rhubarb-sundae',
      description: 'Eper fagylalt, rebarbara kompót, tejszínhab, citromhéj. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
      metaDescription: 'Eper fagylalt, rebarbara kompót, tejszínhab, citromhéj. — fagyi.com',
      category: 'Sundae', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['eper rebarbara sundae', 'rhubarb fagylalt pohár', 'rebarbara fagyi recept'],
      ingredients: [], steps: []
    },
  {
      id: 592, title: 'Csokis Raspberry Parfé', slug: 'csokis-raspberry-parfe',
      description: 'Étcsokoládé parfé málna coulis rétegekkel — elegáns, gép nélkül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Étcsokoládé parfé málna coulis rétegekkel — elegáns, gép nélkül. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['csokis málna parfé', 'raspberry chocolate parfait', 'csokoládé parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 593, title: 'Vaníliás Karamell Parfé', slug: 'vanilias-karamell-parfe',
      description: 'Vaníliás parfé sós karamell rétegekkel — a franciák kedvence. A 60 perc előkészítési idő után a türelem biztosan megtérül. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Vaníliás parfé sós karamell rétegekkel — a franciák kedvence. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['vaníliás karamell parfé', 'salted caramel parfait', 'vaníliás parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 594, title: 'Tiramisu Parfé', slug: 'tiramisu-parfe',
      description: 'Mascarpone parfé espressóban áztatott biszkvitrétegekkel. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Mascarpone parfé espressóban áztatott biszkvitrétegekkel. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['tiramisu parfé', 'mascarpone parfait', 'tiramisu fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 595, title: 'Epres Limoncello Parfé', slug: 'epres-limoncello-parfe',
      description: 'Eper parfé limoncello-szósszal — olasz citrusos elegancia. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Eper parfé limoncello-szósszal — olasz citrusos elegancia. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['eper limoncello parfé', 'strawberry parfait', 'eper citromos parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 596, title: 'Gesztenye Parfé', slug: 'gesztenye-parfe',
      description: 'Gesztenyepüré parfé kandírozott gesztenye darabokkal. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Fagylaltgép nélkül is elkészíthető — igazi háziasszonyi trükk.',
      metaDescription: 'Gesztenyepüré parfé kandírozott gesztenye darabokkal. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['gesztenye parfé', 'chestnut parfait', 'gesztenyés parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 597, title: 'Pisztáciás Parfé', slug: 'pisztacias-parfe',
      description: 'Pisztáciás parfé aprított pisztáciával rétegezve. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Pisztáciás parfé aprított pisztáciával rétegezve. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['pisztácia parfé', 'pistachio parfait', 'pisztáciás parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 598, title: 'Kávés Kardamom Parfé', slug: 'kavas-kardamon-parfe',
      description: 'Arab kávé parfé kardamommal — közel-keleti éjszaka pohárban. 35 perc a tényleges munka — a várakozás megéri. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Arab kávé parfé kardamommal — közel-keleti éjszaka pohárban. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['kávé kardamom parfé', 'arab kávé parfait', 'kardamomos parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 599, title: 'Fehér Csokoládé Áfonya Parfé', slug: 'feher-csokolade-afonya-parfe',
      description: 'Fehér csokoládé parfé áfonya rétegekkel — egyensúly. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Fehér csokoládé parfé áfonya rétegekkel — egyensúly. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['fehér csoki áfonya parfé', 'blueberry parfait', 'fehér csokis parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 600, title: 'Praliné Mogyorós Parfé', slug: 'praline-mogyoros-parfe',
      description: 'Karamellizált mogyoró pralinés parfé — ropogós és krémes. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
      metaDescription: 'Karamellizált mogyoró pralinés parfé — ropogós és krémes. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['pralinés mogyoró parfé', 'hazelnut praline parfait', 'mogyorós parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 601, title: 'Mango Kókusz Parfé', slug: 'mango-kokusz-parfe',
      description: 'Mangó és kókusz rétegekkel — trópusi parfé elegancia. A 50 perc előkészítési idő után a türelem biztosan megtérül. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Mangó és kókusz rétegekkel — trópusi parfé elegancia. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['mangó kókusz parfé', 'coconut mango parfait', 'trópusi parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 602, title: 'Levendula Méz Parfé', slug: 'levendula-mez-parfe',
      description: 'Levendulás parfé akácméz és pirított mandula rétegeivel. A 60 perc előkészítési idő után a türelem biztosan megtérül. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Levendulás parfé akácméz és pirított mandula rétegeivel. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['levendula parfé', 'honey lavender parfait', 'levendulás parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 603, title: 'Bergamot Citrus Parfé', slug: 'bergamot-citrus-parfe',
      description: 'Bergamott és citromhéj aromájú könnyű habos parfé. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Bergamott és citromhéj aromájú könnyű habos parfé. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['bergamot parfé', 'citrus parfait', 'bergamotos parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 604, title: 'Rum Mazsola Parfé', slug: 'rum-mazsola-parfe',
      description: 'Rumba áztatott mazsola és krémes vaníliás parfé rétegek. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Rumba áztatott mazsola és krémes vaníliás parfé rétegek. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['rum mazsola parfé', 'rum raisin parfait', 'alkoholos parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 605, title: 'Szeder Citrom Parfé', slug: 'szeder-citrom-parfe',
      description: 'Szeder coulis és citromos krémes parfé — bogyós savanykás. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Fagylaltgép nélkül is elkészíthető — igazi háziasszonyi trükk.',
      metaDescription: 'Szeder coulis és citromos krémes parfé — bogyós savanykás. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['szeder citrom parfé', 'blackberry lemon parfait', 'szedres parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 606, title: 'Sötét Csokoládé Chili Parfé', slug: 'sotet-csokolade-chili-parfe',
      description: '90% étcsokoládé parfé csili esszenciával — merész felnőtt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: '90% étcsokoládé parfé csili esszenciával — merész felnőtt. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['sötét csoki chili parfé', 'dark chili parfait', 'csilis csokoládé parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 607, title: 'Sáfrányos Rózsa Parfé', slug: 'safrányos-rozsa-parfe',
      description: 'Sáfrány és rózsa víz — közel-keleti luxus parfé. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Sáfrány és rózsa víz — közel-keleti luxus parfé. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['sáfrány rózsa parfé', 'saffron rose parfait', 'perzsa parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 608, title: 'Eper Menta Parfé', slug: 'eper-menta-parfe',
      description: 'Szamóca és mentás krém — frissítő, elegáns nyári parfé. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
      metaDescription: 'Szamóca és mentás krém — frissítő, elegáns nyári parfé. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['eper menta parfé', 'strawberry mint parfait', 'mentas eper parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 609, title: 'Zöldtea Gyömbér Parfé', slug: 'zoldtea-gyombér-parfe',
      description: 'Matcha és friss gyömbér — japán ihlette szokatlan parfé. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
      metaDescription: 'Matcha és friss gyömbér — japán ihlette szokatlan parfé. — fagyi.com',
      category: 'Parfé', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['matcha gyömbér parfé', 'green tea parfait', 'japán parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 610, title: 'Karamell Fahéjas Parfé', slug: 'karamell-fahéjas-parfe',
      description: 'Fahéjas barna cukor karamell parfé — őszi melegség pohárban. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Fahéjas barna cukor karamell parfé — őszi melegség pohárban. — fagyi.com',
      category: 'Parfé', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['fahéjas karamell parfé', 'cinnamon caramel parfait', 'fahéjas parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 611, title: 'Passiógyümölcs Kókusz Parfé', slug: 'passiogyumolcs-kokusz-parfe',
      description: 'Marakuja coulis és kókuszos parfé — trópusi ikrek. A 60 perc előkészítési idő után a türelem biztosan megtérül. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Marakuja coulis és kókuszos parfé — trópusi ikrek. — fagyi.com',
      category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['passió kókusz parfé', 'passionfruit coconut parfait', 'marakujás parfé recept'],
      ingredients: [], steps: []
    },
  {
      id: 612, title: 'Görögdinnye Kaktusz Granita', slug: 'gorogdinnye-kaktusz-granita',
      description: 'Görögdinnye és kaktuszfüge leve — szicíliai kettős granita. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Görögdinnye és kaktuszfüge leve — szicíliai kettős granita. — fagyi.com',
      category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['görögdinnye granita', 'kaktusz granita', 'szicíliai granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 613, title: 'Kávés Granita Siciliana', slug: 'kavas-granita-siciliana',
      description: 'Espresso és cukor — szicíliai reggeli granita brioscival. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Espresso és cukor — szicíliai reggeli granita brioscival. — fagyi.com',
      category: 'Granita', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['kávé granita', 'espresso granita', 'szicíliai kávé granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 614, title: 'Mandarin Menta Granita', slug: 'mandarin-menta-granita',
      description: 'Friss mandarin leve és menta jegessé fagyasztva. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. A granita kristályos textúrája egyedülálló — sem fagylalt, sem jégkrém, hanem valami jobb.',
      metaDescription: 'Friss mandarin leve és menta jegessé fagyasztva. — fagyi.com',
      category: 'Granita', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['mandarin granita', 'citrus granita', 'mandarin menta granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 615, title: 'Grapefruit Campari Granita', slug: 'grapefruit-campari-granita',
      description: 'Grapefruit és Campari aperitif — aperitif granita felnőtteknek. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Grapefruit és Campari aperitif — aperitif granita felnőtteknek. — fagyi.com',
      category: 'Granita', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['grapefruit granita', 'campari granita', 'aperitif granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 616, title: 'Eper Balzsamecet Granita', slug: 'eper-balzsamecet-granita',
      description: 'Szamóca és balzsamecet — olasz gourmet granita. Otthon is elkészíthető, ha követed a lépéseket. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
      metaDescription: 'Szamóca és balzsamecet — olasz gourmet granita. — fagyi.com',
      category: 'Granita', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['eper granita', 'balzsamecetes granita', 'olasz gasztronóm granita'],
      ingredients: [], steps: []
    },
  {
      id: 617, title: 'Lychee Rózsa Granita', slug: 'lychee-rozsa-granita',
      description: 'Lychee és rózsa víz — ázsiai virágos granita. A 40 perc munkafázis után a hűtő elvégzi a többit. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Lychee és rózsa víz — ázsiai virágos granita. — fagyi.com',
      category: 'Granita', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['lychee granita', 'rózsa granita', 'ázsiai granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 618, title: 'Zöldtea Citrom Granita', slug: 'zoldtea-citrom-granita',
      description: 'Matcha és citrom — frissítő zöld granita. 45 perc a tényleges munka — a várakozás megéri. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
      metaDescription: 'Matcha és citrom — frissítő zöld granita. — fagyi.com',
      category: 'Granita', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['matcha granita', 'zöldtea granita', 'citrusos granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 619, title: 'Görögdinnye Feta Granita', slug: 'gorogdinnye-feta-granita',
      description: 'Görögdinnye granita feta morzsával — sós-édes görög. Némi konyhai tapasztalattal bátran belevághat bárki. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
      metaDescription: 'Görögdinnye granita feta morzsával — sós-édes görög. — fagyi.com',
      category: 'Granita', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['görögdinnye feta granita', 'sós granita', 'görög granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 620, title: 'Passiógyümölcs Granita', slug: 'passiogyumolcs-granita',
      description: 'Passiógyümölcs leve fagyasztva — trópusi intenzív granita. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Passiógyümölcs leve fagyasztva — trópusi intenzív granita. — fagyi.com',
      category: 'Granita', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['passió granita', 'marakuja granita', 'trópusi granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 621, title: 'Uborka Gin Granita', slug: 'uborka-gin-granita',
      description: 'Uborka leve és gin — the most refreshing granita ever. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
      metaDescription: 'Uborka leve és gin — the most refreshing granita ever. — fagyi.com',
      category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['uborka granita', 'gin granita', 'hűsítő granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 622, title: 'Hibiszkusz Citrom Granita', slug: 'hibiszkusz-citrom-granita',
      description: 'Hibiszkusz virág tea és citromlé — bíbor jégtöret. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Három hozzávalóból, fagylaltgép nélkül — egyszerűbb nem is lehetne.',
      metaDescription: 'Hibiszkusz virág tea és citromlé — bíbor jégtöret. — fagyi.com',
      category: 'Granita', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-26.png', hasVideo: false,
      keywords: ['hibiszkusz granita', 'virágos granita', 'hibiszkusz citrom granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 623, title: 'Kókusz Lime Granita', slug: 'kokusz-lime-granita',
      description: 'Kókuszvíz és lime — hidratáló trópusi granita. 25 perc a tényleges munka — a várakozás megéri. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Kókuszvíz és lime — hidratáló trópusi granita. — fagyi.com',
      category: 'Granita', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-27.png', hasVideo: false,
      keywords: ['kókusz granita', 'lime granita', 'kókuszvíz granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 624, title: 'Ananász Gyömbér Granita', slug: 'ananas-gyombér-granita',
      description: 'Ananász és friss gyömbér — fűszeres trópusi granita. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Ananász és friss gyömbér — fűszeres trópusi granita. — fagyi.com',
      category: 'Granita', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-28.png', hasVideo: false,
      keywords: ['ananász granita', 'gyömbér granita', 'trópusi fűszeres granita'],
      ingredients: [], steps: []
    },
  {
      id: 625, title: 'Vérnarancs Granita', slug: 'vernarancs-granita',
      description: 'Szicíliai vérnarancs — a legikonikusabb szicíliai granita. 35 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'Szicíliai vérnarancs — a legikonikusabb szicíliai granita. — fagyi.com',
      category: 'Granita', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-29.png', hasVideo: false,
      keywords: ['vérnarancs granita', 'szicíliai granita', 'vérnarancs granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 626, title: 'Fekete Áfonya Granita', slug: 'fekete-afonya-granita',
      description: 'Vadon szedett fekete áfonya granita — erdei jeges csemege. 40 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Vadon szedett fekete áfonya granita — erdei jeges csemege. — fagyi.com',
      category: 'Granita', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-30.png', hasVideo: false,
      keywords: ['fekete áfonya granita', 'erdei granita', 'áfonya granita recept'],
      ingredients: [], steps: []
    },
  {
      id: 627, title: 'Belga Valrhona Csokoládé Fagylalt', slug: 'belga-valrhona-csokolade-fagylalt',
      description: 'Valrhona Guanaja 70% étcsokoládé — a világ legprémiumabb csokifagylaltja. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Befektetés az élménybe: prémium hozzávalók, felejthetetlen íz.',
      metaDescription: 'Valrhona Guanaja 70% étcsokoládé — a világ legprémiumabb csokifagylaltja. — fagyi.com',
      category: 'Prémium', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-31.png', hasVideo: false,
      keywords: ['prémium csokoládé fagylalt', 'valrhona fagyi', 'luxus fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 628, title: 'Sáfrány Arany Fagylalt', slug: 'safrany-arany-fagylalt',
      description: 'Valódi iráni sáfrány és ehető arany dekoráció — 24 karátos desszert. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Befektetés az élménybe: prémium hozzávalók, felejthetetlen íz.',
      metaDescription: 'Valódi iráni sáfrány és ehető arany dekoráció — 24 karátos desszert. — fagyi.com',
      category: 'Prémium', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-32.png', hasVideo: false,
      keywords: ['prémium sáfrány fagylalt', 'arany fagyi', 'luxus fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 629, title: 'Fekete Szarvasgomba Fagylalt', slug: 'fekete-szarvasgomba-fagylalt',
      description: 'Friss fekete szarvasgomba (truffe noire) vaníliás fagylaltba reszelve. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
      metaDescription: 'Friss fekete szarvasgomba (truffe noire) vaníliás fagylaltba reszelve. — fagyi.com',
      category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-33.png', hasVideo: false,
      keywords: ['szarvasgomba fagylalt', 'tartufo nero fagyi', 'prémium luxus fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 630, title: 'Kaviáros Fagylalt', slug: 'kaviaros-fagylalt',
      description: 'Ossetra kaviár és natúr joghurt — sós-tejszínes párosítás. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Ossetra kaviár és natúr joghurt — sós-tejszínes párosítás. — fagyi.com',
      category: 'Prémium', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-34.png', hasVideo: false,
      keywords: ['kaviár fagylalt', 'caviar fagyi', 'luxury fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 631, title: 'Cristal Pezsgős Fagylalt', slug: 'cristal-pezsgős-fagylalt',
      description: 'Louis Roederer Cristal pezsgő alapú fagylalt — buborékos luxus. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Louis Roederer Cristal pezsgő alapú fagylalt — buborékos luxus. — fagyi.com',
      category: 'Prémium', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-35.png', hasVideo: false,
      keywords: ['pezsgős fagylalt', 'champagne fagyi', 'prémium pezsgő fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 632, title: 'Tahini Black Garlic Fagylalt', slug: 'tahini-black-garlic-fagylalt',
      description: 'Fekete fokhagyma és tahini — merész fine dining desszert. 25 perc a tényleges munka — a várakozás megéri. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
      metaDescription: 'Fekete fokhagyma és tahini — merész fine dining desszert. — fagyi.com',
      category: 'Prémium', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-36.png', hasVideo: false,
      keywords: ['fekete fokhagyma fagylalt', 'black garlic fagyi', 'avantgarde fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 633, title: 'Kobe Wagyu Karamell Fagylalt', slug: 'kobe-wagyu-karamell-fagylalt',
      description: 'Wagyu marhafaggyúból készített karamell alap — japán luxus. 30 perc a tényleges munka — a várakozás megéri. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
      metaDescription: 'Wagyu marhafaggyúból készített karamell alap — japán luxus. — fagyi.com',
      category: 'Prémium', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-37.png', hasVideo: false,
      keywords: ['wagyu fagylalt', 'beef fat fagyi', 'japán luxus fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 634, title: 'Kékszarvasgomba Méz Fagylalt', slug: 'kekszarvasgomba-mez-fagylalt',
      description: 'Kék szarvasgomba és Manuka méz — természetes prémium pár. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Kék szarvasgomba és Manuka méz — természetes prémium pár. — fagyi.com',
      category: 'Prémium', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-38.png', hasVideo: false,
      keywords: ['szarvasgomba méz fagylalt', 'manuka méz fagyi', 'prémium erdei fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 635, title: 'Bourbon Vanília Tahiti Fagylalt', slug: 'bourbon-vanilia-tahiti-fagylalt',
      description: 'Tahiti-i bourbon vanília — a világ legkomplexebb vanília fagylaltja. Több lépésből áll, de a végeredmény cukrászdai minőségű. Vendégeid ámulatba fog ejteni — és te tudod, hogy saját kezeddel készítetted.',
      metaDescription: 'Tahiti-i bourbon vanília — a világ legkomplexebb vanília fagylaltja. — fagyi.com',
      category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-39.png', hasVideo: false,
      keywords: ['tahiti vanília fagylalt', 'bourbon vanília fagyi', 'prémium vanília fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 636, title: 'Japán Wagyu Zsíros Fagylalt', slug: 'japan-wagyu-zsieros-fagylalt',
      description: 'A wagyu zsír tejszínes karamellel — umami-gazdagság fagylaltban. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Prémium alapanyagokból, cukrászdai technikával — az otthoni luxus csúcsa.',
      metaDescription: 'A wagyu zsír tejszínes karamellel — umami-gazdagság fagylaltban. — fagyi.com',
      category: 'Prémium', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-40.png', hasVideo: false,
      keywords: ['japan wagyu fagylalt', 'marhafaggyú fagyi', 'prémium umami fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 637, title: 'Manuka Méz Makadámiás Fagylalt', slug: 'manuka-mez-makadamias-fagylalt',
      description: 'Manuka méz és makadámia dió — új-zélandi prémium pár. Egy kis előkészítést igényel, de az eredmény minden percet megér. Vendégeid ámulatba fog ejteni — és te tudod, hogy saját kezeddel készítetted.',
      metaDescription: 'Manuka méz és makadámia dió — új-zélandi prémium pár. — fagyi.com',
      category: 'Prémium', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-41.png', hasVideo: false,
      keywords: ['manuka méz fagylalt', 'makadámia fagyi', 'új-zélandi prémium fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 638, title: 'Bronte Pisztácia Prémium Fagylalt', slug: 'bronte-pisztacia-premium-fagylalt',
      description: 'Szicíliai Bronte DOP minősítésű pisztácia — Olaszország büszkesége. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
      metaDescription: 'Szicíliai Bronte DOP minősítésű pisztácia — Olaszország büszkesége. — fagyi.com',
      category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-42.png', hasVideo: false,
      keywords: ['bronte pisztácia fagylalt', 'DOP pisztácia fagyi', 'szicíliai prémium fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 639, title: 'Grand Marnier Narancs Fagylalt', slug: 'grand-marnier-narancs-fagylalt',
      description: 'Grand Marnier narancslikőr és friss vérnarancs — luxus felnőtt sorbet. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Grand Marnier narancslikőr és friss vérnarancs — luxus felnőtt sorbet. — fagyi.com',
      category: 'Prémium', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-43.png', hasVideo: false,
      keywords: ['grand marnier fagylalt', 'narancs likőr fagyi', 'alkoholos prémium fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 640, title: 'Belga Pralinés Trüffel Fagylalt', slug: 'belga-pralines-truffel-fagylalt',
      description: 'Belga pralinékrém és belga trüffel csokoládé rétegek. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Belga pralinékrém és belga trüffel csokoládé rétegek. — fagyi.com',
      category: 'Prémium', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-44.png', hasVideo: false,
      keywords: ['belga pralinés fagylalt', 'trüffel fagyi', 'belga csoki fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 641, title: 'Hibiszkusz Champagne Fagylalt', slug: 'hibiszkusz-champagne-fagylalt',
      description: 'Hibiszkusz virágból és pezsgőből infúziózott prémium sorbet. 25 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Hibiszkusz virágból és pezsgőből infúziózott prémium sorbet. — fagyi.com',
      category: 'Prémium', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-45.png', hasVideo: false,
      keywords: ['hibiszkusz pezsgő fagylalt', 'champagne sorbet', 'prémium hibiszkusz fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 642, title: 'Amaretto Mandula Fagylalt', slug: 'amaretto-mandula-fagylalt',
      description: 'Disaronno amaretto és pirított mandula — olasz aperitif fagylalt. 30 perc a tényleges munka — a várakozás megéri. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Disaronno amaretto és pirított mandula — olasz aperitif fagylalt. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-1.png', hasVideo: false,
      keywords: ['amaretto fagylalt', 'mandula alkohol fagyi', 'amaretto recept'],
      ingredients: [], steps: []
    },
  {
      id: 643, title: 'Baileys Irish Cream Fagylalt', slug: 'baileys-irish-cream-fagylalt',
      description: 'Baileys ír kávélikőr és tejszín — krémes, alkoholos ír desszert. A 35 perc munkafázis után a hűtő elvégzi a többit. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Baileys ír kávélikőr és tejszín — krémes, alkoholos ír desszert. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-2.png', hasVideo: false,
      keywords: ['baileys fagylalt', 'ír likőr fagyi', 'baileys recept'],
      ingredients: [], steps: []
    },
  {
      id: 644, title: 'Rum Kókusz Fagylalt', slug: 'rum-kokusz-fagylalt',
      description: 'Jamaicai rum és kókusz — karibi strandon álszokatlan. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Kizárólag 18 éven felülieknek ajánlott — de annál inkább!',
      metaDescription: 'Jamaicai rum és kókusz — karibi strandon álszokatlan. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-3.png', hasVideo: false,
      keywords: ['rum kókusz fagylalt', 'rum coconut fagyi', 'karibi alkoholos recept'],
      ingredients: [], steps: []
    },
  {
      id: 645, title: 'Whisky Karamell Fagylalt', slug: 'whisky-karamell-fagylalt',
      description: 'Single malt whisky és barna cukor karamell — skót desszert. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
      metaDescription: 'Single malt whisky és barna cukor karamell — skót desszert. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-4.png', hasVideo: false,
      keywords: ['whisky karamell fagylalt', 'scotch karamell fagyi', 'whisky recept'],
      ingredients: [], steps: []
    },
  {
      id: 646, title: 'Cognac Meggy Fagylalt', slug: 'cognac-meggy-fagylalt',
      description: 'Cognac és Morello meggy — klasszikus francia párpáros. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Cognac és Morello meggy — klasszikus francia párpáros. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-5.png', hasVideo: false,
      keywords: ['cognac meggy fagylalt', 'brandy cherry fagyi', 'cognac recept'],
      ingredients: [], steps: []
    },
  {
      id: 647, title: 'Prosecco Eper Fagylalt', slug: 'prosecco-eper-fagylalt',
      description: 'Prosecco olasz pezsgő és friss eper — buborékos nyári élmény. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Kizárólag 18 éven felülieknek ajánlott — de annál inkább!',
      metaDescription: 'Prosecco olasz pezsgő és friss eper — buborékos nyári élmény. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-6.png', hasVideo: false,
      keywords: ['prosecco eper fagylalt', 'sparkling wine strawberry', 'buborékos eper fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 648, title: 'Vodka Lime Sorbet', slug: 'vodka-lime-sorbet',
      description: 'Vodka és lime — Moscow Mule desszert formájában. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az alkohol nem csak ízesít, hanem a textúrát is lágyabbá teszi.',
      metaDescription: 'Vodka és lime — Moscow Mule desszert formájában. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-7.png', hasVideo: false,
      keywords: ['vodka lime sorbet', 'moscow mule fagyi', 'vodkás sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 649, title: 'Kahlua Espresso Fagylalt', slug: 'kahlua-espresso-fagylalt',
      description: 'Kahlúa kávélikőr és erős espresso — koffein-alkohol duett. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
      metaDescription: 'Kahlúa kávélikőr és erős espresso — koffein-alkohol duett. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Közepes', time: '20 perc', servings: 4,
      image: '/images/recipe-8.png', hasVideo: false,
      keywords: ['kahlua kávé fagylalt', 'kávélikőr fagyi', 'espresso kahlúa recept'],
      ingredients: [], steps: []
    },
  {
      id: 650, title: 'Raspberry Chambord Sorbet', slug: 'raspberry-chambord-sorbet',
      description: 'Chambord málna likőr és friss málna — franciás lila sorbet. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
      metaDescription: 'Chambord málna likőr és friss málna — franciás lila sorbet. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Haladó', time: '25 perc', servings: 4,
      image: '/images/recipe-9.png', hasVideo: false,
      keywords: ['chambord sorbet', 'málna likőr fagyi', 'franciás alkoholos sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 651, title: 'Tequila Lime Margarita Sorbet', slug: 'tequila-lime-margarita-sorbet',
      description: 'Tequila, lime és triple sec — a margarita koktél sorbetként. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
      metaDescription: 'Tequila, lime és triple sec — a margarita koktél sorbetként. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Könnyű', time: '30 perc', servings: 6,
      image: '/images/recipe-10.png', hasVideo: false,
      keywords: ['tequila sorbet', 'margarita fagylalt', 'mexikói alkoholos sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 652, title: 'Limoncello Citrom Sorbet', slug: 'limoncello-citrom-sorbet',
      description: 'Limoncello és amalfi citrom — a parti sorbet sorbetje. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
      metaDescription: 'Limoncello és amalfi citrom — a parti sorbet sorbetje. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Közepes', time: '35 perc', servings: 6,
      image: '/images/recipe-11.png', hasVideo: false,
      keywords: ['limoncello sorbet', 'citrom likőr fagyi', 'olasz alkoholos sorbet'],
      ingredients: [], steps: []
    },
  {
      id: 653, title: 'Pálinkás Cseresznye Fagylalt', slug: 'pálinkás-cseresznye-fagylalt',
      description: 'Magyar cseresznyepálinka és friss cseresznye — hazai prémium. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
      metaDescription: 'Magyar cseresznyepálinka és friss cseresznye — hazai prémium. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Haladó', time: '40 perc', servings: 8,
      image: '/images/recipe-12.png', hasVideo: false,
      keywords: ['pálinkás fagylalt', 'cseresznye pálinka fagyi', 'magyar alkoholos recept'],
      ingredients: [], steps: []
    },
  {
      id: 654, title: 'Tokaji Aszú Fagylalt', slug: 'tokaji-aszu-fagylalt',
      description: 'Tokaji Aszú bor és sárgabarack — a világ legjobb borának fagylaltja. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
      metaDescription: 'Tokaji Aszú bor és sárgabarack — a világ legjobb borának fagylaltja. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Könnyű', time: '45 perc', servings: 2,
      image: '/images/recipe-13.png', hasVideo: false,
      keywords: ['tokaji aszú fagylalt', 'magyar bor fagyi', 'tokaji recept'],
      ingredients: [], steps: []
    },
  {
      id: 655, title: 'Elderflower Gin Sorbet', slug: 'elderflower-gin-sorbet',
      description: 'St. Germain bodza likőr és gin — virágos, britek kedvenc sorbetje. A 50 perc előkészítési idő után a türelem biztosan megtérül. Otthon is elkészíthető, ha követed a lépéseket.',
      metaDescription: 'St. Germain bodza likőr és gin — virágos, britek kedvenc sorbetje. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Közepes', time: '50 perc', servings: 4,
      image: '/images/recipe-14.png', hasVideo: false,
      keywords: ['bodza gin sorbet', 'elderflower fagylalt', 'gin sorbet recept'],
      ingredients: [], steps: []
    },
  {
      id: 656, title: 'Vin Santo Gesztenye Fagylalt', slug: 'vin-santo-gesztenye-fagylalt',
      description: 'Toszkán vin santo édes bor és gesztenye — olasz őszi luxus. A 60 perc előkészítési idő után a türelem biztosan megtérül. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Toszkán vin santo édes bor és gesztenye — olasz őszi luxus. — fagyi.com',
      category: 'Alkoholos', difficulty: 'Haladó', time: '60 perc', servings: 4,
      image: '/images/recipe-15.png', hasVideo: false,
      keywords: ['vin santo fagylalt', 'édes bor gesztenye fagyi', 'toszkán alkoholos recept'],
      ingredients: [], steps: []
    },
  {
      id: 657, title: 'Szén Fekete Fagylalt', slug: 'szen-fekete-fagylalt',
      description: 'Aktív szén (charcoal) és kókusz — trendipohár fekete fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Merész ízpárosítás, ami először meglephet, majd rabul ejt.',
      metaDescription: 'Aktív szén (charcoal) és kókusz — trendipohár fekete fagylalt. — fagyi.com',
      category: 'Különleges', difficulty: 'Könnyű', time: '15 perc', servings: 6,
      image: '/images/recipe-16.png', hasVideo: false,
      keywords: ['fekete fagylalt', 'charcoal fagyi', 'aktív szén fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 658, title: 'Kéknyelű Boros Fagylalt', slug: 'keknyelű-boros-fagylalt',
      description: 'Magyar Kéknyelű bor és kék szőlő — borász ihletésű fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. A megszokottól eltérő, de annál izgalmasabb — érdemes kipróbálni.',
      metaDescription: 'Magyar Kéknyelű bor és kék szőlő — borász ihletésű fagylalt. — fagyi.com',
      category: 'Különleges', difficulty: 'Közepes', time: '20 perc', servings: 6,
      image: '/images/recipe-17.png', hasVideo: false,
      keywords: ['boros fagylalt', 'kéknyelű fagyi', 'magyar boros fagylalt'],
      ingredients: [], steps: []
    },
  {
      id: 659, title: 'Kulfi Indiai Fagylalt', slug: 'kulfi-indiai-fagylalt',
      description: 'Sűrített tej, pisztácia és kardamom — az indiai pálcikás fagylalt. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. A megszokottól eltérő, de annál izgalmasabb — érdemes kipróbálni.',
      metaDescription: 'Sűrített tej, pisztácia és kardamom — az indiai pálcikás fagylalt. — fagyi.com',
      category: 'Különleges', difficulty: 'Haladó', time: '25 perc', servings: 8,
      image: '/images/recipe-18.png', hasVideo: false,
      keywords: ['kulfi fagylalt', 'indiai fagyi', 'kulfi recept'],
      ingredients: [], steps: []
    },
  {
      id: 660, title: 'Mochi Fagylalt', slug: 'mochi-fagylalt-2',
      description: 'Rizs mochi burokba zárt matcha fagylalt — japán street food. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
      metaDescription: 'Rizs mochi burokba zárt matcha fagylalt — japán street food. — fagyi.com',
      category: 'Különleges', difficulty: 'Könnyű', time: '30 perc', servings: 2,
      image: '/images/recipe-19.png', hasVideo: false,
      keywords: ['mochi fagylalt', 'japán fagyi', 'mochi recept'],
      ingredients: [], steps: []
    },
  {
      id: 661, title: 'Soft Serve Twist', slug: 'soft-serve-twist',
      description: 'Krémes soft serve gép szimulált — csokoládé és vaníliás csavart. A 35 perc munkafázis után a hűtő elvégzi a többit. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Krémes soft serve gép szimulált — csokoládé és vaníliás csavart. — fagyi.com',
      category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 4,
      image: '/images/recipe-20.png', hasVideo: false,
      keywords: ['soft serve fagylalt', 'twist fagyi', 'krémes puha fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 662, title: 'Halo-Halo Fagylalt', slug: 'halo-halo-fagylalt',
      description: 'Filippin halo-halo inspiráció: ube, jelly, leche flan mix. 40 perc a tényleges munka — a várakozás megéri. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
      metaDescription: 'Filippin halo-halo inspiráció: ube, jelly, leche flan mix. — fagyi.com',
      category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 4,
      image: '/images/recipe-21.png', hasVideo: false,
      keywords: ['halo-halo fagylalt', 'filippin fagyi', 'ube fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 663, title: 'Ube Yam Fagylalt', slug: 'ube-yam-fagylalt',
      description: 'Lila jam és kókusz — filippin lila ube fagylalt. A 45 perc munkafázis után a hűtő elvégzi a többit. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
      metaDescription: 'Lila jam és kókusz — filippin lila ube fagylalt. — fagyi.com',
      category: 'Különleges', difficulty: 'Könnyű', time: '45 perc', servings: 6,
      image: '/images/recipe-22.png', hasVideo: false,
      keywords: ['ube fagylalt', 'lila fagyi', 'filippin ube recept'],
      ingredients: [], steps: []
    },
  {
      id: 664, title: 'Dondurma Nyújtható Fagylalt', slug: 'dondurma-nyujthato-fagylalt',
      description: 'Török dondurma — masztika és salep — nyújtható, ragacsos fagylalt. Időigényesebb recept, de a 50 perc munkafázis eredménye prémium minőségű desszert. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
      metaDescription: 'Török dondurma — masztika és salep — nyújtható, ragacsos fagylalt. — fagyi.com',
      category: 'Különleges', difficulty: 'Közepes', time: '50 perc', servings: 6,
      image: '/images/recipe-23.png', hasVideo: false,
      keywords: ['dondurma fagylalt', 'török fagyi', 'nyújtható fagylalt recept'],
      ingredients: [], steps: []
    },
  {
      id: 665, title: 'Paletas Mexikói Pálcika', slug: 'paletas-mexikoi-palcika',
      description: 'Mexikói paleta — mangó-chili, tamarind és kókusz pálcikán. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
      metaDescription: 'Mexikói paleta — mangó-chili, tamarind és kókusz pálcikán. — fagyi.com',
      category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
      image: '/images/recipe-24.png', hasVideo: false,
      keywords: ['paletas fagylalt', 'mexikói fagyi', 'paleta recept'],
      ingredients: [], steps: []
    },
  {
      id: 666, title: 'Bingsu Koreai Jégdesszert', slug: 'bingsu-koreai-jegdesszert',
      description: 'Koreai borotvált jégdesszert piros babpasztával és gyümölcsökkel. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
      metaDescription: 'Koreai borotvált jégdesszert piros babpasztával és gyümölcsökkel. — fagyi.com',
      category: 'Különleges', difficulty: 'Könnyű', time: '15 perc', servings: 2,
      image: '/images/recipe-25.png', hasVideo: false,
      keywords: ['bingsu fagylalt', 'koreai fagyi', 'bingsu recept'],
      ingredients: [], steps: []
    },
  {
    id: 667, title: 'Háromszoros Vaníliás Fagylalt', slug: 'haromszoros-vanilias-fagylalt',
    description: 'Bourbon, tahitian és madagaszkári vanília hármasával készült intenzív vaníliás fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
    metaDescription: 'Bourbon, tahitian és madagaszkári vanília hármasával készült intenzív vaníliás fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['haromszoros vanilias fagylalt recept', 'házi klasszikus fagylalt recept', 'háromszoros vaníliás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 668, title: 'Friss Tejszínes Tejfagylalt', slug: 'friss-tejszines-tejfagylalt',
    description: 'Házi tejből és friss tejszínből készült egyszerű, de fenséges tejfagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Házi tejből és friss tejszínből készült egyszerű, de fenséges tejfagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['friss tejszines tejfagylalt recept', 'házi klasszikus fagylalt recept', 'friss tejszínes tejfagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 669, title: 'Barnított Vajas Fagylalt', slug: 'barnitott-vajas-fagylalt',
    description: 'Barnított vaj gazdag, diós aromája teszi egyedülállóvá ezt a klasszikus fagyit. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az egész família kedvence lesz az első kóstolótól.',
    metaDescription: 'Barnított vaj gazdag, diós aromája teszi egyedülállóvá ezt a klasszikus fagyit. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['barnitott vajas fagylalt recept', 'házi klasszikus fagylalt recept', 'barnított vajas fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 670, title: 'Köményes Tej Fagylalt', slug: 'komenyes-tej-fagylalt',
    description: 'Indiai ihletésű, köménnyel aromásított tejfagylalt — egzotikusan érdekes. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
    metaDescription: 'Indiai ihletésű, köménnyel aromásított tejfagylalt — egzotikusan érdekes. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['komenyes tej fagylalt recept', 'házi klasszikus fagylalt recept', 'köményes tej fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 671, title: 'Friss Tejszínes Meggy Fagylalt', slug: 'friss-tejszines-meggy-fagylalt',
    description: 'Savanykás meggy és gazdag tejszín tökéletes ellentéte egy kanálban. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Savanykás meggy és gazdag tejszín tökéletes ellentéte egy kanálban. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['friss tejszines meggy fagylalt recept', 'házi klasszikus fagylalt recept', 'friss tejszínes meggy fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 672, title: 'Vaníliás Mézgombóc', slug: 'vanilias-mezgomboc',
    description: 'Akácmézzel édesített vaníliás fagylalt — természetesebb és mélyebb ízvilág. 35 perc a tényleges munka — a várakozás megéri. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Akácmézzel édesített vaníliás fagylalt — természetesebb és mélyebb ízvilág. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-42.png', hasVideo: true,
    keywords: ['vanilias mezgomboc recept', 'házi klasszikus fagylalt recept', 'vaníliás mézgombóc fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 673, title: 'Tejszínes Mályvacukor Fagylalt', slug: 'tejszines-malyvacukor-fagylalt',
    description: 'Olvadékony mályvacukrokkal márványozott krémes vaníliás alap. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az egész família kedvence lesz az első kóstolótól.',
    metaDescription: 'Olvadékony mályvacukrokkal márványozott krémes vaníliás alap. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['tejszines malyvacukor fagylalt recept', 'házi klasszikus fagylalt recept', 'tejszínes mályvacukor fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 674, title: 'Klasszikus Mentol Fagylalt', slug: 'klasszikus-mentol-fagylalt',
    description: 'Friss borsmenta levelekkel ízesített, felüdítő zöld fagylalt. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Az egész família kedvence lesz az első kóstolótól.',
    metaDescription: 'Friss borsmenta levelekkel ízesített, felüdítő zöld fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['klasszikus mentol fagylalt recept', 'házi klasszikus fagylalt recept', 'klasszikus mentol fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 675, title: 'Tejszínes Cikória Fagylalt', slug: 'tejszines-cikoria-fagylalt',
    description: 'Kávészerű, enyhén kesernyés cikória ízzel dúsított tejszínes fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Kávészerű, enyhén kesernyés cikória ízzel dúsított tejszínes fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['tejszines cikoria fagylalt recept', 'házi klasszikus fagylalt recept', 'tejszínes cikória fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 676, title: 'Régi Receptes Tejfagyi', slug: 'regi-receptes-tejfagyi',
    description: 'Nagymamától örökölt recept alapján, friss tehéntejből és tojásból. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Nagymamától örökölt recept alapján, friss tehéntejből és tojásból. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['regi receptes tejfagyi recept', 'házi klasszikus fagylalt recept', 'régi receptes tejfagyi fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 677, title: 'Tejszínes Bodza Fagylalt', slug: 'tejszines-bodza-fagylalt',
    description: 'Bodzavirág esszenciával illatosított, tavaszi hangulatú klasszikus fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Bármilyen alkalomra — születésnaptól a hétköznapi édességig — passzol.',
    metaDescription: 'Bodzavirág esszenciával illatosított, tavaszi hangulatú klasszikus fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['tejszines bodza fagylalt recept', 'házi klasszikus fagylalt recept', 'tejszínes bodza fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 678, title: 'Vaníliás Habcsók Fagylalt', slug: 'vanilias-habcsok-fagylalt',
    description: 'Ropogós habcsókdarabokkal teli krémes vaníliás fagylalt — textúra és íz. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Tökéletes minden évszakban, de különösen nyáron ellenállhatatlan.',
    metaDescription: 'Ropogós habcsókdarabokkal teli krémes vaníliás fagylalt — textúra és íz. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['vanilias habcsok fagylalt recept', 'házi klasszikus fagylalt recept', 'vaníliás habcsók fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 679, title: 'Sós Tejszínes Fagylalt', slug: 'sos-tejszines-fagylalt',
    description: 'Kicsit sós, kicsit édes — a Maldon tengeri só emeli ki a tejszín ízét. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Az egész família kedvence lesz az első kóstolótól.',
    metaDescription: 'Kicsit sós, kicsit édes — a Maldon tengeri só emeli ki a tejszín ízét. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-4.png', hasVideo: true,
    keywords: ['sos tejszines fagylalt recept', 'házi klasszikus fagylalt recept', 'sós tejszínes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 680, title: 'Vaníliás Narancs Fagylalt', slug: 'vanilias-narancs-fagylalt',
    description: 'Friss narancshéj reszeléke emeli magasabb szintre a klasszikus vaníliás alapot. 30 perc a tényleges munka — a várakozás megéri. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Friss narancshéj reszeléke emeli magasabb szintre a klasszikus vaníliás alapot. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['vanilias narancs fagylalt recept', 'házi klasszikus fagylalt recept', 'vaníliás narancs fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 681, title: 'Levendulás Tejfagylalt', slug: 'levendulas-tejfagylalt',
    description: 'Provence-i levendula virágokkal aromásított, lilás árnyalatú elegáns fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Provence-i levendula virágokkal aromásított, lilás árnyalatú elegáns fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['levendulas tejfagylalt recept', 'házi klasszikus fagylalt recept', 'levendulás tejfagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 682, title: 'Tejszínes Fahéjas Fagylalt', slug: 'tejszines-fahejas-fagylalt',
    description: 'Ceylon fahéjjal ízesített, melegen fűszeres téli hangulatú tejfagylalt. A 40 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
    metaDescription: 'Ceylon fahéjjal ízesített, melegen fűszeres téli hangulatú tejfagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['tejszines fahejas fagylalt recept', 'házi klasszikus fagylalt recept', 'tejszínes fahéjas fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 683, title: 'Klasszikus Mogyorós Fagylalt', slug: 'klasszikus-mogyoros-fagylalt',
    description: 'Frissen pörkölt törökmogyoróval készült, gazdag és krémes osztikus fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Frissen pörkölt törökmogyoróval készült, gazdag és krémes osztikus fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['klasszikus mogyoros fagylalt recept', 'házi klasszikus fagylalt recept', 'klasszikus mogyorós fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 684, title: 'Tejszínes Kakaós Márványos Fagylalt', slug: 'tejszines-kakaos-marvanyos-fagylalt',
    description: 'Kakaós és vaníliás csíkokkal márványozott kétszínű krémes fagylalt. A 35 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Kakaós és vaníliás csíkokkal márványozott kétszínű krémes fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['tejszines kakaos marvanyos fagylalt recept', 'házi klasszikus fagylalt recept', 'tejszínes kakaós márványos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 685, title: 'Vajkaramelles Tofee Fagylalt', slug: 'vajkaramelles-tofee-fagylalt',
    description: 'Vajkaramellas ripacs darabokkal teli krémes barna cukor fagylalt. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Vajkaramellas ripacs darabokkal teli krémes barna cukor fagylalt. — fagyi.com',
    category: 'Klasszikus Fagylalt', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['vajkaramelles tofee fagylalt recept', 'házi klasszikus fagylalt recept', 'vajkaramelles tofee fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 686, title: 'Szicíliai Mandulás Gelato', slug: 'sziciliai-mandulas-gelato',
    description: 'Szicíliai fehér mandulából készült hagyományos olasz mandulás gelato. 25 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Szicíliai fehér mandulából készült hagyományos olasz mandulás gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-11.png', hasVideo: true,
    keywords: ['sziciliai mandulas gelato recept', 'házi gelato recept', 'szicíliai mandulás gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 687, title: 'Torinói Csokoládé Gelato', slug: 'torinoi-csokolade-gelato',
    description: 'Piemonti gianduja csokoládéval készült gazdag, sima torinói különlegesség. 30 perc a tényleges munka — a várakozás megéri. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Piemonti gianduja csokoládéval készült gazdag, sima torinói különlegesség. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['torinoi csokolade gelato recept', 'házi gelato recept', 'torinói csokoládé gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 688, title: 'Friss Borsós Menta Gelato', slug: 'friss-borsos-menta-gelato',
    description: 'Friss kerti mentából készült élénkzöld, hűsítő olasz fagylalt. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Friss kerti mentából készült élénkzöld, hűsítő olasz fagylalt. — fagyi.com',
    category: 'Gelato', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['friss borsos menta gelato recept', 'házi gelato recept', 'friss borsós menta gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 689, title: 'Sáfránykrémes Gelato', slug: 'safranykremes-gelato',
    description: 'Iráni sáfránnyal aranyra festett, keleti hangulatú prémium gelato. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
    metaDescription: 'Iráni sáfránnyal aranyra festett, keleti hangulatú prémium gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['safranykremes gelato recept', 'házi gelato recept', 'sáfránykrémes gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 690, title: 'Pompás Pisztáciai Gelato', slug: 'pompas-pisztaciai-gelato',
    description: 'Szicíliai Bronte pisztáciából készült, mélyzöld és krémes gelato. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Szicíliai Bronte pisztáciából készült, mélyzöld és krémes gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['pompas pisztaciai gelato recept', 'házi gelato recept', 'pompás pisztáciai gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 691, title: 'Toszkán Ricciarelli Gelato', slug: 'toszkan-ricciarelli-gelato',
    description: 'Toszkánai mandulás sütivel ízesített, édes mandulatejszínes gelato. Egy kis előkészítést igényel, de az eredmény minden percet megér. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
    metaDescription: 'Toszkánai mandulás sütivel ízesített, édes mandulatejszínes gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['toszkan ricciarelli gelato recept', 'házi gelato recept', 'toszkán ricciarelli gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 692, title: 'Gesztenyes Marron Glacé Gelato', slug: 'gesztenyes-marron-glace-gelato',
    description: 'Kandírozott gesztenyével ízesített őszi hangulatú sűrű gelato. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Kandírozott gesztenyével ízesített őszi hangulatú sűrű gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['gesztenyes marron glace gelato recept', 'házi gelato recept', 'gesztenyes marron glacé gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 693, title: 'Citromos Limoncelló Gelato', slug: 'citromos-limoncello-gelato',
    description: 'Szicíliai citromhéjjal és limoncello likőrrel készült frissítő gelato. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
    metaDescription: 'Szicíliai citromhéjjal és limoncello likőrrel készült frissítő gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-18.png', hasVideo: true,
    keywords: ['citromos limoncello gelato recept', 'házi gelato recept', 'citromos limoncelló gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 694, title: 'Fügés Ricottás Gelato', slug: 'fuges-ricottas-gelato',
    description: 'Friss fügével és szicíliai ricottával készült dús, mediterrán gelato. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Friss fügével és szicíliai ricottával készült dús, mediterrán gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['fuges ricottas gelato recept', 'házi gelato recept', 'fügés ricottás gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 695, title: 'Kávés Affogato Gelato', slug: 'kaves-affogato-gelato',
    description: 'Tripla espresso intenzitásával készült, erős és krémes kávés gelato. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
    metaDescription: 'Tripla espresso intenzitásával készült, erős és krémes kávés gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['kaves affogato gelato recept', 'házi gelato recept', 'kávés affogato gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 696, title: 'Bergamottos Gelato', slug: 'bergamottos-gelato',
    description: 'Earl Grey tea alapú bergamottal ízesített, elegáns citrusós gelato. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Olasz technikával, otthoni hozzávalókkal — vacsoravendégek kedvence lesz.',
    metaDescription: 'Earl Grey tea alapú bergamottal ízesített, elegáns citrusós gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['bergamottos gelato recept', 'házi gelato recept', 'bergamottos gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 697, title: 'Bazsalikomos Eper Gelato', slug: 'bazsalikomos-eper-gelato',
    description: 'Friss bazsalikom és érett eper szokatlan, de csodás kombinációja. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Sűrűbb és krémesebb mint a hagyományos fagylalt — ez az igazi olasz élmény.',
    metaDescription: 'Friss bazsalikom és érett eper szokatlan, de csodás kombinációja. — fagyi.com',
    category: 'Gelato', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['bazsalikomos eper gelato recept', 'házi gelato recept', 'bazsalikomos eper gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 698, title: 'Fehér Szarvasgombás Gelato', slug: 'feher-szarvasgombas-gelato',
    description: 'Luxusidegrendszernek: fehér szarvasgomba aromával készített prémium gelato. A 25 perc munkafázis után a hűtő elvégzi a többit. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Luxusidegrendszernek: fehér szarvasgomba aromával készített prémium gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['feher szarvasgombas gelato recept', 'házi gelato recept', 'fehér szarvasgombás gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 699, title: 'Rézfazékon Főtt Tejes Gelato', slug: 'rezfazekon-fott-tejes-gelato',
    description: 'Hagyományos olasz módszerrel, réz edényen főzött intenzív tejes gelato. Egy kis előkészítést igényel, de az eredmény minden percet megér. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
    metaDescription: 'Hagyományos olasz módszerrel, réz edényen főzött intenzív tejes gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['rezfazekon fott tejes gelato recept', 'házi gelato recept', 'rézfazékon főtt tejes gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 700, title: 'Amaretti Kekszes Gelato', slug: 'amaretti-kekszes-gelato',
    description: 'Olasz mandula-amaretti keksz darabokkal teli mandulás krémes gelato. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
    metaDescription: 'Olasz mandula-amaretti keksz darabokkal teli mandulás krémes gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-25.png', hasVideo: true,
    keywords: ['amaretti kekszes gelato recept', 'házi gelato recept', 'amaretti kekszes gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 701, title: 'Capri Citrusos Gelato', slug: 'capri-citrusos-gelato',
    description: 'Capri szigetéről ihletett, vegyes citrusos, élénk és friss ízű gelato. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
    metaDescription: 'Capri szigetéről ihletett, vegyes citrusos, élénk és friss ízű gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['capri citrusos gelato recept', 'házi gelato recept', 'capri citrusos gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 702, title: 'Padovai Zabpelyhes Gelato', slug: 'padovai-zabpelyhes-gelato',
    description: 'Pirított zabpehellyel textúrázott, krémesen sima, otthonos ízű gelato. Otthon is elkészíthető, ha követed a lépéseket. Az olasz gelato titka a kevesebb levegő és a több íz — ez a recept is ezt adja.',
    metaDescription: 'Pirított zabpehellyel textúrázott, krémesen sima, otthonos ízű gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['padovai zabpelyhes gelato recept', 'házi gelato recept', 'padovai zabpelyhes gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 703, title: 'Napoli Nocciola Gelato', slug: 'napoli-nocciola-gelato',
    description: 'Nápolyi törésmentes mogyoróból készült az igazi nocciola gelato. 35 perc a tényleges munka — a várakozás megéri. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Nápolyi törésmentes mogyoróból készült az igazi nocciola gelato. — fagyi.com',
    category: 'Gelato', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['napoli nocciola gelato recept', 'házi gelato recept', 'napoli nocciola gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 704, title: 'Vérnarancs Sorbet', slug: 'vernarancs-sorbet',
    description: 'Szicíliai vérnarancsból préselt, rubinvörös szépségű intenzív citrusos sorbet. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Szicíliai vérnarancsból préselt, rubinvörös szépségű intenzív citrusos sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['vernarancs sorbet recept', 'házi sorbet recept', 'vérnarancs sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 705, title: 'Passiógyümölcs Sorbet', slug: 'passiogyumolcs-sorbet-2',
    description: 'Trópusi passiógyümölcs egzotikus, intenzív íze egy pirosan villogó sorbet-ban. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Friss gyümölcs, minimális cukor — nyár legtisztább íze pohárban.',
    metaDescription: 'Trópusi passiógyümölcs egzotikus, intenzív íze egy pirosan villogó sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['passiogyumolcs sorbet recept', 'házi sorbet recept', 'passiógyümölcs sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 706, title: 'Guáva Sorbet', slug: 'guava-sorbet-2',
    description: 'Érett guáva trópusi édessége egy selymes, természetes rózsaszín sorbet-ban. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
    metaDescription: 'Érett guáva trópusi édessége egy selymes, természetes rózsaszín sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['guava sorbet recept', 'házi sorbet recept', 'guáva sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 707, title: 'Kiwi Limetta Sorbet', slug: 'kiwi-limetta-sorbet',
    description: 'Friss kiwi és savanyú lime frissítő kombinációja — zöld és élénk. Egy kis előkészítést igényel, de az eredmény minden percet megér. Friss gyümölcs, minimális cukor — nyár legtisztább íze pohárban.',
    metaDescription: 'Friss kiwi és savanyú lime frissítő kombinációja — zöld és élénk. — fagyi.com',
    category: 'Sorbet', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-32.png', hasVideo: true,
    keywords: ['kiwi limetta sorbet recept', 'házi sorbet recept', 'kiwi limetta sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 708, title: 'Sárgadinnye Sorbet', slug: 'sargadinnye-sorbet',
    description: 'Érett cantaloupe dinnye legédesebb pillanatai egy krémes narancssárga sorbet-ban. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Érett cantaloupe dinnye legédesebb pillanatai egy krémes narancssárga sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['sargadinnye sorbet recept', 'házi sorbet recept', 'sárgadinnye sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 709, title: 'Grapefruit Rozmaring Sorbet', slug: 'grapefruit-rozmaring-sorbet',
    description: 'Kesernyés grapefruit és friss rozmaring váratlan, de zseniális párosítása. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Kesernyés grapefruit és friss rozmaring váratlan, de zseniális párosítása. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['grapefruit rozmaring sorbet recept', 'házi sorbet recept', 'grapefruit rozmaring sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 710, title: 'Szeder Lime Sorbet', slug: 'szeder-lime-sorbet',
    description: 'Vadszeder mély, erdős íze lime élénkítő savával kiegészítve sorbet-ban. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Vadszeder mély, erdős íze lime élénkítő savával kiegészítve sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['szeder lime sorbet recept', 'házi sorbet recept', 'szeder lime sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 711, title: 'Mangó Chili Sorbet', slug: 'mango-chili-sorbet',
    description: 'Édes Alphonso mangó és csipős chili — thai inspirációjú trópusi sorbet. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Édes Alphonso mangó és csipős chili — thai inspirációjú trópusi sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['mango chili sorbet recept', 'házi sorbet recept', 'mangó chili sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 712, title: 'Görögdinnye Bazsalikom Sorbet', slug: 'gorogdinnye-bazsalikom-sorbet-2',
    description: 'Nyári görögdinnye frissessége friss bazsalikommal kiegészítve. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Nyári görögdinnye frissessége friss bazsalikommal kiegészítve. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['gorogdinnye bazsalikom sorbet recept', 'házi sorbet recept', 'görögdinnye bazsalikom sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 713, title: 'Kék Áfonya Levenduás Sorbet', slug: 'kek-afonya-levenduas-sorbet',
    description: 'Friss kék áfonya és provence-i levendula kék-lila tónusú elegáns sorbet. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Friss kék áfonya és provence-i levendula kék-lila tónusú elegáns sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['kek afonya levenduas sorbet recept', 'házi sorbet recept', 'kék áfonya levenduás sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 714, title: 'Fekete Ribizli Sorbet', slug: 'fekete-ribizli-sorbet',
    description: 'Intenzív, savanykás fekete ribizli — mélylila, vitamindús nyári sorbet. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Intenzív, savanykás fekete ribizli — mélylila, vitamindús nyári sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-39.png', hasVideo: true,
    keywords: ['fekete ribizli sorbet recept', 'házi sorbet recept', 'fekete ribizli sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 715, title: 'Fehér Barack Sorbet', slug: 'feher-barack-sorbet',
    description: 'Illatos fehér Barack baracklekvár természetes aromái egy elegáns sorbet-ban. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Illatos fehér Barack baracklekvár természetes aromái egy elegáns sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['feher barack sorbet recept', 'házi sorbet recept', 'fehér barack sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 716, title: 'Hibiszkusz Sorbet', slug: 'hibiszkusz-sorbet',
    description: 'Szárított hibiszkusz virágból főzött szirupból készült rubinvörös sorbet. Mindössze 10 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Szárított hibiszkusz virágból főzött szirupból készült rubinvörös sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['hibiszkusz sorbet recept', 'házi sorbet recept', 'hibiszkusz sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 717, title: 'Pomelo Sorbet', slug: 'pomelo-sorbet-2',
    description: 'Ázsiai pomelo édes-kesernyés citrusossága egy elegáns halvány sárga sorbet-ban. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Ázsiai pomelo édes-kesernyés citrusossága egy elegáns halvány sárga sorbet-ban. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['pomelo sorbet recept', 'házi sorbet recept', 'pomelo sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 718, title: 'Ananász Kókusz Sorbet', slug: 'ananasz-kokusz-sorbet',
    description: 'Piña colada ihletésű trópusi sorbet ananász és kókusz természetes ízével. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Piña colada ihletésű trópusi sorbet ananász és kókusz természetes ízével. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['ananasz kokusz sorbet recept', 'házi sorbet recept', 'ananász kókusz sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 719, title: 'Meggy Rózsa Sorbet', slug: 'meggy-rozsa-sorbet',
    description: 'Savanykás meggylé és rózsa sziruplé romantikus, mélypiros kombinációja. Némi konyhai tapasztalattal bátran belevághat bárki. Friss gyümölcs, minimális cukor — nyár legtisztább íze pohárban.',
    metaDescription: 'Savanykás meggylé és rózsa sziruplé romantikus, mélypiros kombinációja. — fagyi.com',
    category: 'Sorbet', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['meggy rozsa sorbet recept', 'házi sorbet recept', 'meggy rózsa sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 720, title: 'Uborka Menta Sorbet', slug: 'uborka-menta-sorbet',
    description: 'Hűsítő uborka és friss menta — ideális nyári aperitifhez tálalva. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Könnyű és frissítő alternatíva, amelyet étkezés között is bátran fogyaszthatsz.',
    metaDescription: 'Hűsítő uborka és friss menta — ideális nyári aperitifhez tálalva. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['uborka menta sorbet recept', 'házi sorbet recept', 'uborka menta sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 721, title: 'Lime Koriander Sorbet', slug: 'lime-koriander-sorbet',
    description: 'Mexikói ihletésű lime és friss koriander zöldes, üde sorbet. Mindössze 20 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Mexikói ihletésű lime és friss koriander zöldes, üde sorbet. — fagyi.com',
    category: 'Sorbet', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: true,
    keywords: ['lime koriander sorbet recept', 'házi sorbet recept', 'lime koriander sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 722, title: 'Mogyorós Pralinéz Parfé', slug: 'mogyoros-pralinez-parfe',
    description: 'Házi pralinés mogyoróval réteges, gazdag gép nélküli fagyasz desszert. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
    metaDescription: 'Házi pralinés mogyoróval réteges, gazdag gép nélküli fagyasz desszert. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 2,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['mogyoros pralinez parfe recept', 'házi parfé recept', 'mogyorós pralinéz parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 723, title: 'Kávés Tiramiusu Parfé', slug: 'kaves-tiramiusu-parfe',
    description: 'Tiramisü ihletésű kávés-mascarpone parfé Savoiardi rétegekkel. Egy kis előkészítést igényel, de az eredmény minden percet megér. Előre elkészíthető, így vacsorák alkalmával stresszmentes desszert.',
    metaDescription: 'Tiramisü ihletésű kávés-mascarpone parfé Savoiardi rétegekkel. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['kaves tiramiusu parfe recept', 'házi parfé recept', 'kávés tiramiusu parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 724, title: 'Mézmagos Parfé', slug: 'mezmagos-parfe',
    description: 'Akácméz és pirított tökmag krémes, arany árnyalatú parfé-ban. Otthon is elkészíthető, ha követed a lépéseket. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
    metaDescription: 'Akácméz és pirított tökmag krémes, arany árnyalatú parfé-ban. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['mezmagos parfe recept', 'házi parfé recept', 'mézmagos parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 725, title: 'Csokoládés Trüffel Parfé', slug: 'csokolades-truffel-parfe',
    description: 'Sötét trüffelkrémmel rétegzett, sűrű csokoládés parfé tojáshab alapon. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Krémes rétegei lenyűgözők — mind látványban, mind ízben.',
    metaDescription: 'Sötét trüffelkrémmel rétegzett, sűrű csokoládés parfé tojáshab alapon. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['csokolades truffel parfe recept', 'házi parfé recept', 'csokoládés trüffel parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 726, title: 'Őszibarackos Vaníliás Parfé', slug: 'oszibarackos-vanilias-parfe',
    description: 'Friss őszibarack és vanília krémes rétegei egy elegáns pohárban. A 45 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
    metaDescription: 'Friss őszibarack és vanília krémes rétegei egy elegáns pohárban. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['oszibarackos vanilias parfe recept', 'házi parfé recept', 'őszibarackos vaníliás parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 727, title: 'Málnás Rózsa Parfé', slug: 'malnas-rozsa-parfe',
    description: 'Rózsa sziruppel illatosított málna purée és tejszínhab réteges parfé. Otthon is elkészíthető, ha követed a lépéseket. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
    metaDescription: 'Rózsa sziruppel illatosított málna purée és tejszínhab réteges parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['malnas rozsa parfe recept', 'házi parfé recept', 'málnás rózsa parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 728, title: 'Gesztenyés Rum Parfé', slug: 'gesztenyes-rum-parfe',
    description: 'Sötét rummal ízesített gesztenye krém réteges, őszi hangulatú parfé. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Sötét rummal ízesített gesztenye krém réteges, őszi hangulatú parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-8.png', hasVideo: true,
    keywords: ['gesztenyes rum parfe recept', 'házi parfé recept', 'gesztenyés rum parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 729, title: 'Citromos Ricottás Parfé', slug: 'citromos-ricottas-parfe',
    description: 'Szicíliai ricotta és friss citromlé könnyű, elegáns réteges parfé. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Előre elkészíthető, így vacsorák alkalmával stresszmentes desszert.',
    metaDescription: 'Szicíliai ricotta és friss citromlé könnyű, elegáns réteges parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['citromos ricottas parfe recept', 'házi parfé recept', 'citromos ricottás parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 730, title: 'Pisztácás Meggy Parfé', slug: 'pisztacas-meggy-parfe',
    description: 'Szicíliai pisztácia és keserű Amarena meggy egzotikus parfé rétegeiben. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
    metaDescription: 'Szicíliai pisztácia és keserű Amarena meggy egzotikus parfé rétegeiben. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['pisztacas meggy parfe recept', 'házi parfé recept', 'pisztácás meggy parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 731, title: 'Fekete Csokoládés Menta Parfé', slug: 'fekete-csokolades-menta-parfe',
    description: 'Intenzív étcsokoládé és friss borsmenta minimalista parfé. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Intenzív étcsokoládé és friss borsmenta minimalista parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['fekete csokolades menta parfe recept', 'házi parfé recept', 'fekete csokoládés menta parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 732, title: 'Eperlekvár Szeletelt Parfé', slug: 'eperlekvar-szeletelt-parfe',
    description: 'Házi eperlekvárral rétegzett, szeletelhető szögletes parfé torta. Otthon is elkészíthető, ha követed a lépéseket. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
    metaDescription: 'Házi eperlekvárral rétegzett, szeletelhető szögletes parfé torta. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['eperlekvar szeletelt parfe recept', 'házi parfé recept', 'eperlekvár szeletelt parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 733, title: 'Karamelles Só Parfé', slug: 'karamelles-so-parfe',
    description: 'Barnított karamell és Maldon fleur de sel krémes, sós-édes parfé. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
    metaDescription: 'Barnított karamell és Maldon fleur de sel krémes, sós-édes parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['karamelles so parfe recept', 'házi parfé recept', 'karamelles só parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 734, title: 'Narancsos Grand Marnier Parfé', slug: 'narancsos-grand-marnier-parfe',
    description: 'Grand Marnier narancslikőrrel ízesített krémes, elegáns franzés parfé. A 40 perc munkafázis után a hűtő elvégzi a többit. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
    metaDescription: 'Grand Marnier narancslikőrrel ízesített krémes, elegáns franzés parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 2,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['narancsos grand marnier parfe recept', 'házi parfé recept', 'narancsos grand marnier parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 735, title: 'Vaníliás Habcsókos Parfé', slug: 'vanilias-habcsokos-parfe',
    description: 'Ropogós habcsók rétegek között krémes vaníliás parfé — Eton mess ihletés. Egy kis előkészítést igényel, de az eredmény minden percet megér. A fagyasztó elvégzi a munka nagy részét — te csak az arányokat szabd meg.',
    metaDescription: 'Ropogós habcsók rétegek között krémes vaníliás parfé — Eton mess ihletés. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-15.png', hasVideo: true,
    keywords: ['vanilias habcsokos parfe recept', 'házi parfé recept', 'vaníliás habcsókos parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 736, title: 'Matcha Fehér Csokoládés Parfé', slug: 'matcha-feher-csokolades-parfe',
    description: 'Japán matcha és fehér csokoládé zöld-fehér réteges japán parfé. Egy kis előkészítést igényel, de az eredmény minden percet megér. Fagylaltgép nélkül is elkészíthető — igazi háziasszonyi trükk.',
    metaDescription: 'Japán matcha és fehér csokoládé zöld-fehér réteges japán parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['matcha feher csokolades parfe recept', 'házi parfé recept', 'matcha fehér csokoládés parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 737, title: 'Dióhabos Karamell Parfé', slug: 'diohabos-karamell-parfe',
    description: 'Karamellizált dió és barnított karamelltejszín réteges, krémes parfé. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Fagylaltgép nélkül is elkészíthető — igazi háziasszonyi trükk.',
    metaDescription: 'Karamellizált dió és barnított karamelltejszín réteges, krémes parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['diohabos karamell parfe recept', 'házi parfé recept', 'dióhabos karamell parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 738, title: 'Passiógyümölcs Mangó Parfé', slug: 'passiogyumolcs-mango-parfe',
    description: 'Trópusi passió és mangó rétegek krémes párféban — nyaralós hangulat. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Trópusi passió és mangó rétegek krémes párféban — nyaralós hangulat. — fagyi.com',
    category: 'Parfé', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['passiogyumolcs mango parfe recept', 'házi parfé recept', 'passiógyümölcs mangó parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 739, title: 'Amaretto Meggy Parfé', slug: 'amaretto-meggy-parfe',
    description: 'Amaretto mandula likőr és koktélmeggy elegáns, olasz stílusú parfé. 35 perc a tényleges munka — a várakozás megéri. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Amaretto mandula likőr és koktélmeggy elegáns, olasz stílusú parfé. — fagyi.com',
    category: 'Parfé', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['amaretto meggy parfe recept', 'házi parfé recept', 'amaretto meggy parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 740, title: 'Kávé Granita Tejszínhabbal', slug: 'kave-granita-tejszinhabbal',
    description: 'Szicíliai reggeli klasszikusa: erős espresso jégkristályok tejszínhab sapkával. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Szicíliai reggeli klasszikusa: erős espresso jégkristályok tejszínhab sapkával. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['kave granita tejszinhabbal recept', 'házi granita recept', 'kávé granita tejszínhabbal fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 741, title: 'Citromos Bazsalikomos Granita', slug: 'citromos-bazsalikomos-granita',
    description: 'Friss citrom és bazsalikom frissítő, élénkzöld kristályos granita. Mindössze 15 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Friss citrom és bazsalikom frissítő, élénkzöld kristályos granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['citromos bazsalikomos granita recept', 'házi granita recept', 'citromos bazsalikomos granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 742, title: 'Görögdinnyés Granita', slug: 'gorogdinnyes-granita',
    description: 'Nyár legjobb pillanatai kristályos görögdinnye granita formájában. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
    metaDescription: 'Nyár legjobb pillanatai kristályos görögdinnye granita formájában. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-22.png', hasVideo: true,
    keywords: ['gorogdinnyes granita recept', 'házi granita recept', 'görögdinnyés granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 743, title: 'Hibiszkuszos Granita', slug: 'hibiszkuszos-granita',
    description: 'Szárított hibiszkusz virágból főtt, rubinvörös szépségű granita. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Szárított hibiszkusz virágból főtt, rubinvörös szépségű granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['hibiszkuszos granita recept', 'házi granita recept', 'hibiszkuszos granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 744, title: 'Mangós Chilis Granita', slug: 'mangos-chilis-granita',
    description: 'Édes mangó és csipős chili hőjének érdekes játéka kristályos formában. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Három hozzávalóból, fagylaltgép nélkül — egyszerűbb nem is lehetne.',
    metaDescription: 'Édes mangó és csipős chili hőjének érdekes játéka kristályos formában. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['mangos chilis granita recept', 'házi granita recept', 'mangós chilis granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 745, title: 'Ananászos Rum Granita', slug: 'ananaszos-rum-granita',
    description: 'Karib ihletésű ananász és fehér rum frissítő, trópusi kristályos granita. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
    metaDescription: 'Karib ihletésű ananász és fehér rum frissítő, trópusi kristályos granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['ananaszos rum granita recept', 'házi granita recept', 'ananászos rum granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 746, title: 'Fekete Szeder Granita', slug: 'fekete-szeder-granita',
    description: 'Érett szeder mély, erdős kristályos granita friss mentával tálalva. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Szicíliai módra: kaparj, és máris kész a nyár legfrissítőbb fogása.',
    metaDescription: 'Érett szeder mély, erdős kristályos granita friss mentával tálalva. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['fekete szeder granita recept', 'házi granita recept', 'fekete szeder granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 747, title: 'Görög Jógurtos Granita', slug: 'gorog-jogurtos-granita',
    description: 'Görög joghurt, méz és citrom kombinációjú krémes-kristályos granita. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Görög joghurt, méz és citrom kombinációjú krémes-kristályos granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['gorog jogurtos granita recept', 'házi granita recept', 'görög jógurtos granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 748, title: 'Gránátalmás Granita', slug: 'granatalmas-granita',
    description: 'Perzsa granátalmából préselt, rubinvörös, antioxidáns dús granita. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Szicíliai módra: kaparj, és máris kész a nyár legfrissítőbb fogása.',
    metaDescription: 'Perzsa granátalmából préselt, rubinvörös, antioxidáns dús granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['granatalmas granita recept', 'házi granita recept', 'gránátalmás granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 749, title: 'Frissítő Uborka Granita', slug: 'frissito-uborka-granita',
    description: 'Hűsítő uborka, lime és friss menta nyár legnépszerűbb sós-édes granitája. Mindössze 10 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Hűsítő uborka, lime és friss menta nyár legnépszerűbb sós-édes granitája. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-29.png', hasVideo: true,
    keywords: ['frissito uborka granita recept', 'házi granita recept', 'frissítő uborka granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 750, title: 'Barackos Levenduás Granita', slug: 'barackos-levenduas-granita',
    description: 'Érett sárgabarack és provence-i levendula mediterrán kristályos granita. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Érett sárgabarack és provence-i levendula mediterrán kristályos granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['barackos levenduas granita recept', 'házi granita recept', 'barackos levenduás granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 751, title: 'Málna Aperol Granita', slug: 'malna-aperol-granita',
    description: 'Olasz aperitif hangulat: Aperol narancslikőr és friss málna granitában. Mindössze 20 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Olasz aperitif hangulat: Aperol narancslikőr és friss málna granitában. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['malna aperol granita recept', 'házi granita recept', 'málna aperol granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 752, title: 'Kékmálnás Granita', slug: 'kekmalnas-granita',
    description: 'Intenzív kék áfonya és málna vegyes bogyós granita sok C-vitaminnal. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Szicíliai módra: kaparj, és máris kész a nyár legfrissítőbb fogása.',
    metaDescription: 'Intenzív kék áfonya és málna vegyes bogyós granita sok C-vitaminnal. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['kekmalnas granita recept', 'házi granita recept', 'kékmálnás granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 753, title: 'Citruskoktél Granita', slug: 'citruskoktel-granita',
    description: 'Narancs, grapefruit, citrom és mandarin grandiózus citrusos granitája. Mindössze 15 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Narancs, grapefruit, citrom és mandarin grandiózus citrusos granitája. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['citruskoktel granita recept', 'házi granita recept', 'citruskoktél granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 754, title: 'Vörösboros Körte Granita', slug: 'vorosboros-korte-granita',
    description: 'Érett körte és vörösbor elegáns, bordó kristályos felnőtt granita. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Tálald pohárban, friss gyümölccsel vagy mentával díszítve.',
    metaDescription: 'Érett körte és vörösbor elegáns, bordó kristályos felnőtt granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['vorosboros korte granita recept', 'házi granita recept', 'vörösboros körte granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 755, title: 'Zöld Alma Gyömbéres Granita', slug: 'zold-alma-gyomberes-granita',
    description: 'Savanyú zöldalma és csípős gyömbér üde, zöldes kristályos granita. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Három hozzávalóból, fagylaltgép nélkül — egyszerűbb nem is lehetne.',
    metaDescription: 'Savanyú zöldalma és csípős gyömbér üde, zöldes kristályos granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['zold alma gyomberes granita recept', 'házi granita recept', 'zöld alma gyömbéres granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 756, title: 'Cseresznyés Granita', slug: 'cseresznyes-granita',
    description: 'Édes Bigarreau cseresznye rövid szezonjában elkészített élénkpiros granita. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Három hozzávalóból, fagylaltgép nélkül — egyszerűbb nem is lehetne.',
    metaDescription: 'Édes Bigarreau cseresznye rövid szezonjában elkészített élénkpiros granita. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-36.png', hasVideo: true,
    keywords: ['cseresznyes granita recept', 'házi granita recept', 'cseresznyés granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 757, title: 'Görög Mézzel Granita', slug: 'gorog-mezzel-granita',
    description: 'Thümlinga görög Hymettus méz és citrom kristályos mediterrán granitája. Mindössze 20 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Thümlinga görög Hymettus méz és citrom kristályos mediterrán granitája. — fagyi.com',
    category: 'Granita', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['gorog mezzel granita recept', 'házi granita recept', 'görög mézzel granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 758, title: 'Trópusi Papayás Fagylalt', slug: 'tropusi-papayas-fagylalt',
    description: 'Édes papaya selymes textúrájú, karib hangulatú gyümölcsfagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Vitaminokban gazdag és frissítő — a lelkiismeret sem szól bele.',
    metaDescription: 'Édes papaya selymes textúrájú, karib hangulatú gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['tropusi papayas fagylalt recept', 'házi gyümölcs recept', 'trópusi papayás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 759, title: 'Friss Barackos Fagylalt', slug: 'friss-barackos-fagylalt',
    description: 'Nyár közepén szedett, érett sárgabarack intenzív ízű fagylaltja. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Nyár közepén szedett, érett sárgabarack intenzív ízű fagylaltja. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['friss barackos fagylalt recept', 'házi gyümölcs recept', 'friss barackos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 760, title: 'Rétegezett Vegyes Bogyós Fagylalt', slug: 'retegezett-vegyes-bogyos-fagylalt',
    description: 'Eper, áfonya, málna és fekete ribizli réteges, színes gyümölcsfagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
    metaDescription: 'Eper, áfonya, málna és fekete ribizli réteges, színes gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['retegezett vegyes bogyos fagylalt recept', 'házi gyümölcs recept', 'rétegezett vegyes bogyós fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 761, title: 'Szilvás Fahéjas Fagylalt', slug: 'szilvas-fahejas-fagylalt',
    description: 'Karamellizált szilva és ceyloni fahéj őszi hangulatú gyümölcsfagylalt. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Karamellizált szilva és ceyloni fahéj őszi hangulatú gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['szilvas fahejas fagylalt recept', 'házi gyümölcs recept', 'szilvás fahéjas fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 762, title: 'Friss Fügés Mézes Fagylalt', slug: 'friss-fuges-mezes-fagylalt',
    description: 'Szezonális friss füge és akácméz krémes, mediterrán gyümölcsfagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
    metaDescription: 'Szezonális friss füge és akácméz krémes, mediterrán gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['friss fuges mezes fagylalt recept', 'házi gyümölcs recept', 'friss fügés mézes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 763, title: 'Kék Áfonya Lemon Curd Fagylalt', slug: 'kek-afonya-lemon-curd-fagylalt',
    description: 'Friss kék áfonya és házi lemon curd kiegyensúlyozott gyümölcsfagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
    metaDescription: 'Friss kék áfonya és házi lemon curd kiegyensúlyozott gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-43.png', hasVideo: true,
    keywords: ['kek afonya lemon curd fagylalt recept', 'házi gyümölcs recept', 'kék áfonya lemon curd fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 764, title: 'Ananászos Kókuszos Fagylalt', slug: 'ananaszos-kokuszos-fagylalt',
    description: 'Friss ananász és kókusztej trópusi, nyaralós gyümölcsfagylalt. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Friss ananász és kókusztej trópusi, nyaralós gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['ananaszos kokuszos fagylalt recept', 'házi gyümölcs recept', 'ananászos kókuszos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 765, title: 'Szamorodni Szilva Fagylalt', slug: 'szamorodni-szilva-fagylalt',
    description: 'Tokaji szamorodni borban áztatott szilva elegáns felnőtt fagylaltja. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
    metaDescription: 'Tokaji szamorodni borban áztatott szilva elegáns felnőtt fagylaltja. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['szamorodni szilva fagylalt recept', 'házi gyümölcs recept', 'szamorodni szilva fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 766, title: 'Görögdinnye Feta Fagylalt', slug: 'gorogdinnye-feta-fagylalt-2',
    description: 'Görög nyarak inspirációja: görögdinnye, feta morzsa és menta fagylatban. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Görög nyarak inspirációja: görögdinnye, feta morzsa és menta fagylatban. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['gorogdinnye feta fagylalt recept', 'házi gyümölcs recept', 'görögdinnye feta fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 767, title: 'Érett Körte Fagylalt', slug: 'erett-korte-fagylalt',
    description: 'William körte intenzív, vajas gyümölcsíze krémes tejszínes fagylaltban. Mindössze 10 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'William körte intenzív, vajas gyümölcsíze krémes tejszínes fagylaltban. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['erett korte fagylalt recept', 'házi gyümölcs recept', 'érett körte fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 768, title: 'Cseresznyés Vanília Fagylalt', slug: 'cseresznyes-vanilia-fagylalt',
    description: 'Édes cseresznye és bourbon vanília klasszikus Black Forest ihletésű fagylalt. 30 perc a tényleges munka — a várakozás megéri. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Édes cseresznye és bourbon vanília klasszikus Black Forest ihletésű fagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['cseresznyes vanilia fagylalt recept', 'házi gyümölcs recept', 'cseresznyés vanília fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 769, title: 'Fehér Őszibarackos Pezsgős Fagylalt', slug: 'feher-oszibarackos-pezsgos-fagylalt',
    description: 'Bellini koktél inspirálta fehér őszibarack és pezsgő fagylalt. Mindössze 20 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Bellini koktél inspirálta fehér őszibarack és pezsgő fagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['feher oszibarackos pezsgos fagylalt recept', 'házi gyümölcs recept', 'fehér őszibarackos pezsgős fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 770, title: 'Licsis Rózsa Fagylalt', slug: 'licsis-rozsa-fagylalt',
    description: 'Ázsiai licsimag és rózsa sziruplé délkelet-ázsiai ihletésű gyümölcsfagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
    metaDescription: 'Ázsiai licsimag és rózsa sziruplé délkelet-ázsiai ihletésű gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-5.png', hasVideo: true,
    keywords: ['licsis rozsa fagylalt recept', 'házi gyümölcs recept', 'licsis rózsa fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 771, title: 'Datolyás Karamell Fagylalt', slug: 'datolyas-karamell-fagylalt',
    description: 'Közel-keleti Medjool datolya karamelles, természetesen édes gyümölcsfagylalt. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Közel-keleti Medjool datolya karamelles, természetesen édes gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['datolyas karamell fagylalt recept', 'házi gyümölcs recept', 'datolyás karamell fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 772, title: 'Pomegranátos Mézes Fagylalt', slug: 'pomegranatos-mezes-fagylalt',
    description: 'Perzsa gránátalma és virágméz egzotikus, antioxidáns dús fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Friss gyümölcs, természetes ízek — cukrot is bátran csökkenthetsz ízlés szerint.',
    metaDescription: 'Perzsa gránátalma és virágméz egzotikus, antioxidáns dús fagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['pomegranatos mezes fagylalt recept', 'házi gyümölcs recept', 'pomegranátos mézes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 773, title: 'Cantaloupe Mentás Fagylalt', slug: 'cantaloupe-mentas-fagylalt',
    description: 'Édes cantaloupe dinnye és friss borsmenta frissítő nyári fagylalt. Mindössze 10 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Édes cantaloupe dinnye és friss borsmenta frissítő nyári fagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['cantaloupe mentas fagylalt recept', 'házi gyümölcs recept', 'cantaloupe mentás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 774, title: 'Nektarinos Amarettós Fagylalt', slug: 'nektarinos-amarettos-fagylalt',
    description: 'Érett nektarin és mandula-amaretto olasz ihletésű gyümölcsfagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Nyáron friss, télen fagyasztott gyümölccsel is ugyanolyan jó.',
    metaDescription: 'Érett nektarin és mandula-amaretto olasz ihletésű gyümölcsfagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['nektarinos amarettos fagylalt recept', 'házi gyümölcs recept', 'nektarinos amarettós fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 775, title: 'Erdei Gyümölcsös Fagylalt', slug: 'erdei-gyumolcsos-fagylalt',
    description: 'Erdőből szedett áfonya, szeder és málna vegyes bogyós fagylalt. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Erdőből szedett áfonya, szeder és málna vegyes bogyós fagylalt. — fagyi.com',
    category: 'Gyümölcs', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['erdei gyumolcsos fagylalt recept', 'házi gyümölcs recept', 'erdei gyümölcsös fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 776, title: 'Kókusztejes Mangó Vegán Fagylalt', slug: 'kokusztejes-mango-vegan-fagylalt',
    description: 'Krémes kókusztej és édes Alphonso mangó tojás-tej mentes trópusi fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
    metaDescription: 'Krémes kókusztej és édes Alphonso mangó tojás-tej mentes trópusi fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['kokusztejes mango vegan fagylalt recept', 'házi vegán recept', 'kókusztejes mangó vegán fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 777, title: 'Kesudió Tejszínes Vanília Fagylalt', slug: 'kesudio-tejszines-vanilia-fagylalt',
    description: 'Beáztatott kesudiókból készült saját tejszín vaníliás vegán fagyialap. Mindössze 15 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Beáztatott kesudiókból készült saját tejszín vaníliás vegán fagyialap. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-12.png', hasVideo: true,
    keywords: ['kesudio tejszines vanilia fagylalt recept', 'házi vegán recept', 'kesudió tejszínes vanília fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 778, title: 'Banánból Nicecream Epres', slug: 'bananbol-nicecream-epres',
    description: 'Érett fagyasztott banán és eper két hozzávalóból, gép nélkül. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Érett fagyasztott banán és eper két hozzávalóból, gép nélkül. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['bananbol nicecream epres recept', 'házi vegán recept', 'banánból nicecream epres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 779, title: 'Avokádós Kókuszos Vegán Fagylalt', slug: 'avokados-kokuszos-vegan-fagylalt',
    description: 'Krémes avokádó és kókusztej egyedi, bársonyos vegán fagylalt. A 25 perc munkafázis után a hűtő elvégzi a többit. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Krémes avokádó és kókusztej egyedi, bársonyos vegán fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['avokados kokuszos vegan fagylalt recept', 'házi vegán recept', 'avokádós kókuszos vegán fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 780, title: 'Kakaós Kókusztejes Vegán', slug: 'kakaos-kokusztejes-vegan',
    description: 'Nyers kakaópor és kókusztej étcsokoládés vegán fagylalt természetesen. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Nyers kakaópor és kókusztej étcsokoládés vegán fagylalt természetesen. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['kakaos kokusztejes vegan recept', 'házi vegán recept', 'kakaós kókusztejes vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 781, title: 'Zabtejes Mogyorós Vegán Fagylalt', slug: 'zabtejes-mogyoros-vegan-fagylalt',
    description: 'Zabtejes alap pirított mogyoróval — krémes és táplálkozásban gazdag. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
    metaDescription: 'Zabtejes alap pirított mogyoróval — krémes és táplálkozásban gazdag. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['zabtejes mogyoros vegan fagylalt recept', 'házi vegán recept', 'zabtejes mogyorós vegán fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 782, title: 'Édes Burgonyás Vegán Fagylalt', slug: 'edes-burgonyas-vegan-fagylalt',
    description: 'Édesburgonya és kókusztej afrikai ihletésű narancssárga vegán fagylalt. Mindössze 10 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Édesburgonya és kókusztej afrikai ihletésű narancssárga vegán fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['edes burgonyas vegan fagylalt recept', 'házi vegán recept', 'édes burgonyás vegán fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 783, title: 'Áfonyás Kendermagos Vegán', slug: 'afonyas-kendermagos-vegan',
    description: 'Kék áfonya és kendermagtej antioxidáns gazdag lila-kék vegán fagylalt. 30 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Kék áfonya és kendermagtej antioxidáns gazdag lila-kék vegán fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['afonyas kendermagos vegan recept', 'házi vegán recept', 'áfonyás kendermagos vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 784, title: 'Chia Magos Vegán Mangó Parfé', slug: 'chia-magos-vegan-mango-parfe',
    description: 'Mangó purée és chia mag réteges vegán parfé a-vitaminnal teli. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Mangó purée és chia mag réteges vegán parfé a-vitaminnal teli. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-19.png', hasVideo: true,
    keywords: ['chia magos vegan mango parfe recept', 'házi vegán recept', 'chia magos vegán mangó parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 785, title: 'Rizsitej Matcha Vegán Fagylalt', slug: 'rizsitej-matcha-vegan-fagylalt',
    description: 'Japán matcha és rizsitej könnyed, zöld, ázsiai vegán fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
    metaDescription: 'Japán matcha és rizsitej könnyed, zöld, ázsiai vegán fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['rizsitej matcha vegan fagylalt recept', 'házi vegán recept', 'rizsitej matcha vegán fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 786, title: 'Makadámdió Tejszínes Vegán', slug: 'makadamdio-tejszines-vegan',
    description: 'Hawaii makadámdió saját fehér tejszíne vaníliás vegán fagyialaphoz. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Hawaii makadámdió saját fehér tejszíne vaníliás vegán fagyialaphoz. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['makadamdio tejszines vegan recept', 'házi vegán recept', 'makadámdió tejszínes vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 787, title: 'Vegán Citromszörpös Sorbet', slug: 'vegan-citromszorpos-sorbet',
    description: 'Természetes citromszörpből készült, nulla tejtermékes, vegán citromos sorbet. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Mindenki megeheti — tejérzékenyeknek, vegánoknak és hagyományos ízlésűeknek egyaránt.',
    metaDescription: 'Természetes citromszörpből készült, nulla tejtermékes, vegán citromos sorbet. — fagyi.com',
    category: 'Vegán', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['vegan citromszorpos sorbet recept', 'házi vegán recept', 'vegán citromszörpös sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 788, title: 'Kókuszos Fekete Szezámos Vegán', slug: 'kokuszos-fekete-szezamos-vegan',
    description: 'Fekete szezám és kókusztej japán-ázsiai vegán fekete fagylalt. Mindössze 10 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Fekete szezám és kókusztej japán-ázsiai vegán fekete fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['kokuszos fekete szezamos vegan recept', 'házi vegán recept', 'kókuszos fekete szezámos vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 789, title: 'Mandulatejes Fahéjas Vegán', slug: 'mandulatejes-fahejas-vegan',
    description: 'Mandulattej és ceyloni fahéj fűszeres, szinte ír kávés karakterű vegán fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Mandulattej és ceyloni fahéj fűszeres, szinte ír kávés karakterű vegán fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['mandulatejes fahejas vegan recept', 'házi vegán recept', 'mandulatejes fahéjas vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 790, title: 'Kézműves Vegán Karamell', slug: 'kezmuves-vegan-karamell',
    description: 'Barna cukorból és kókuszzsírból főzött vegán karamelltejszín alapú fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Barna cukorból és kókuszzsírból főzött vegán karamelltejszín alapú fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['kezmuves vegan karamell recept', 'házi vegán recept', 'kézműves vegán karamell fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 791, title: 'Vegán Csokoládé Mogyorós', slug: 'vegan-csokolade-mogyoros',
    description: 'Nyers kakaó és mogyoróvaj vegán csokis-mogyorós gombóc. 25 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Nyers kakaó és mogyoróvaj vegán csokis-mogyorós gombóc. — fagyi.com',
    category: 'Vegán', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-26.png', hasVideo: true,
    keywords: ['vegan csokolade mogyoros recept', 'házi vegán recept', 'vegán csokoládé mogyorós fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 792, title: 'Tamarind Kókuszos Vegán', slug: 'tamarind-kokuszos-vegan',
    description: 'Dél-ázsiai tamarind savanyú és édes kontrasztja kókusztejes vegán fagyiban. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Kókusztej vagy növényi tej alapján — krémes és gazdag, ahogy a fagylaltnak lennie kell.',
    metaDescription: 'Dél-ázsiai tamarind savanyú és édes kontrasztja kókusztejes vegán fagyiban. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['tamarind kokuszos vegan recept', 'házi vegán recept', 'tamarind kókuszos vegán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 793, title: 'Vegán Epres Koko Fagylalt', slug: 'vegan-epres-koko-fagylalt',
    description: 'Fagyasztott eper és kókusztej kéthozzávaló vegán reggeli fagylalt. Mindössze 20 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Fagyasztott eper és kókusztej kéthozzávaló vegán reggeli fagylalt. — fagyi.com',
    category: 'Vegán', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['vegan epres koko fagylalt recept', 'házi vegán recept', 'vegán epres koko fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 794, title: 'Eritritos Vaníliás Fagylalt', slug: 'eritritos-vanilias-fagylalt',
    description: 'Eritriollal édesített teljes értékű vaníliás fagylalt — 0 glikémiás index. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Eritriollal édesített teljes értékű vaníliás fagylalt — 0 glikémiás index. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['eritritos vanilias fagylalt recept', 'házi cukormentes recept', 'eritritos vaníliás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 795, title: 'Steviás Epres Fagylalt', slug: 'stevias-epres-fagylalt',
    description: 'Stevia cseppekkel édesített friss epres fagylalt, cukorbetegeknek is. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Cukor nélkül is tökéletesen krémes és kielégítő.',
    metaDescription: 'Stevia cseppekkel édesített friss epres fagylalt, cukorbetegeknek is. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['stevias epres fagylalt recept', 'házi cukormentes recept', 'steviás epres fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 796, title: 'Xilitoles Csokis Fagylalt', slug: 'xilitoles-csokis-fagylalt',
    description: 'Xilitollal édesített, fogbarát étcsokoládés fogylalt naponta fogyasztható. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
    metaDescription: 'Xilitollal édesített, fogbarát étcsokoládés fogylalt naponta fogyasztható. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['xilitoles csokis fagylalt recept', 'házi cukormentes recept', 'xilitoles csokis fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 797, title: 'Maltitoles Csokoládé Fagylalt', slug: 'maltitoles-csokolade-fagylalt',
    description: 'Maltitol cukoralkohollal édesített, szinte bolti textúrájú csokis fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Cukor helyett természetes édesítő — az ízből nem kell engedni.',
    metaDescription: 'Maltitol cukoralkohollal édesített, szinte bolti textúrájú csokis fagylalt. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['maltitoles csokolade fagylalt recept', 'házi cukormentes recept', 'maltitoles csokoládé fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 798, title: 'Cukormentes Kókusztejes Mangó', slug: 'cukormentes-kokusztejes-mango',
    description: 'Eritritollal édesített kókusztejes mangó fagylalt fruktózmentes. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
    metaDescription: 'Eritritollal édesített kókusztejes mangó fagylalt fruktózmentes. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-33.png', hasVideo: true,
    keywords: ['cukormentes kokusztejes mango recept', 'házi cukormentes recept', 'cukormentes kókusztejes mangó fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 799, title: 'Cukormentes Fahéjas Alma Sorbet', slug: 'cukormentes-fahejas-alma-sorbet',
    description: 'Természetes almából és ceyloni fahéjból, hozzáadott cukor nélkül. Egy kis előkészítést igényel, de az eredmény minden percet megér. Cukor nélkül is tökéletesen krémes és kielégítő.',
    metaDescription: 'Természetes almából és ceyloni fahéjból, hozzáadott cukor nélkül. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['cukormentes fahejas alma sorbet recept', 'házi cukormentes recept', 'cukormentes fahéjas alma sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 800, title: 'Agávés Citromos Sorbet', slug: 'agaves-citromos-sorbet',
    description: 'Alacsony glikémiás agávésziruppal édesített frissítő citromos sorbet. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Alacsony glikémiás agávésziruppal édesített frissítő citromos sorbet. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['agaves citromos sorbet recept', 'házi cukormentes recept', 'agávés citromos sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 801, title: 'Steviás Pisztácia Gelato', slug: 'stevias-pisztacia-gelato',
    description: 'Steviával édesített prémium pisztáciagelato — cukormentes olasz élmény. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Diabéteszeseknek és cukrot kerülőknek is biztonságos édesség.',
    metaDescription: 'Steviával édesített prémium pisztáciagelato — cukormentes olasz élmény. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['stevias pisztacia gelato recept', 'házi cukormentes recept', 'steviás pisztácia gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 802, title: 'Monk Fruit Vaníliás Fagylalt', slug: 'monk-fruit-vanilias-fagylalt',
    description: 'Szerzetesi gyümölcs édesítővel készített vaníliás, nulla cukor fagylalt. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Szerzetesi gyümölcs édesítővel készített vaníliás, nulla cukor fagylalt. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['monk fruit vanilias fagylalt recept', 'házi cukormentes recept', 'monk fruit vaníliás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 803, title: 'Eritritos Málna Sorbet', slug: 'eritritos-malna-sorbet',
    description: 'Eritritollal édesített, élénkpiros málna sorbet — kalóriaszegény és élvezetes. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Eritritollal édesített, élénkpiros málna sorbet — kalóriaszegény és élvezetes. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['eritritos malna sorbet recept', 'házi cukormentes recept', 'eritritos málna sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 804, title: 'Cukormentes Kávés Gelato', slug: 'cukormentes-kaves-gelato',
    description: 'Xilitollal édesített, intenzív kávés gelato édességszeretőknek is. Mindössze 15 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Xilitollal édesített, intenzív kávés gelato édességszeretőknek is. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['cukormentes kaves gelato recept', 'házi cukormentes recept', 'cukormentes kávés gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 805, title: 'Steviás Csokis Parfé', slug: 'stevias-csokis-parfe',
    description: 'Steviával édesített tojáshab alapú csokoládés parfé gép nélkül. A 35 perc munkafázis után a hűtő elvégzi a többit. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Steviával édesített tojáshab alapú csokoládés parfé gép nélkül. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-40.png', hasVideo: true,
    keywords: ['stevias csokis parfe recept', 'házi cukormentes recept', 'steviás csokis parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 806, title: 'Cukormentes Görög Joghurtos', slug: 'cukormentes-gorog-joghurtos',
    description: 'Naturál görög joghurt és stevia frissítő, krémes, savanyúédes fagylalt. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Naturál görög joghurt és stevia frissítő, krémes, savanyúédes fagylalt. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['cukormentes gorog joghurtos recept', 'házi cukormentes recept', 'cukormentes görög joghurtos fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 807, title: 'Eritritos Gesztenye Fagylalt', slug: 'eritritos-gesztenye-fagylalt',
    description: 'Eritritollal édesített, szezonális gesztenyés fagylalt természetes ízzel. Otthon is elkészíthető, ha követed a lépéseket. Édes élmény bűntudat nélkül — az egész família megkóstolhatja.',
    metaDescription: 'Eritritollal édesített, szezonális gesztenyés fagylalt természetes ízzel. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['eritritos gesztenye fagylalt recept', 'házi cukormentes recept', 'eritritos gesztenye fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 808, title: 'Cukormentes Citromos Parfé', slug: 'cukormentes-citromos-parfe',
    description: 'Xilitollal édesített krémes citromos parfé — gép nélkül is krémes. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Xilitollal édesített krémes citromos parfé — gép nélkül is krémes. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['cukormentes citromos parfe recept', 'házi cukormentes recept', 'cukormentes citromos parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 809, title: 'Alacsony Glikémiás Tejszínes Eper', slug: 'alacsony-glikemias-tejszines-eper',
    description: 'Agávésziruppal édesített, krémes epres fagylalt 35 alatti GI értékkel. Némi konyhai tapasztalattal bátran belevághat bárki. Diabéteszeseknek és cukrot kerülőknek is biztonságos édesség.',
    metaDescription: 'Agávésziruppal édesített, krémes epres fagylalt 35 alatti GI értékkel. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['alacsony glikemias tejszines eper recept', 'házi cukormentes recept', 'alacsony glikémiás tejszínes eper fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 810, title: 'Cukormentes Mogyorókrémes Fagylalt', slug: 'cukormentes-mogyorokremes-fagylalt',
    description: 'Eritritollal édesített természetes mogyoróvajjal gazdagított krémes fagylalt. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Eritritollal édesített természetes mogyoróvajjal gazdagított krémes fagylalt. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['cukormentes mogyorokremes fagylalt recept', 'házi cukormentes recept', 'cukormentes mogyorókrémes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 811, title: 'Cukormentes Fekete Erdő Fagylalt', slug: 'cukormentes-fekete-erdo-fagylalt',
    description: 'Étcsokoládé és meggy cukormentes, elegáns fekete-erdő fagylalt. 35 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Étcsokoládé és meggy cukormentes, elegáns fekete-erdő fagylalt. — fagyi.com',
    category: 'Cukormentes', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['cukormentes fekete erdo fagylalt recept', 'házi cukormentes recept', 'cukormentes fekete erdő fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 812, title: 'Fehérjés Vaníliás Diétás Fagylalt', slug: 'feherjes-vanilias-dietas-fagylalt',
    description: 'Alacsony kalóriás, fehérjével dúsított vaníliás fagylalt fogyókúrázóknak. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Könnyített recept, amely a fogyókúrázók számára is engedélyezett.',
    metaDescription: 'Alacsony kalóriás, fehérjével dúsított vaníliás fagylalt fogyókúrázóknak. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-2.png', hasVideo: true,
    keywords: ['feherjes vanilias dietas fagylalt recept', 'házi diétás recept', 'fehérjés vaníliás diétás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 813, title: 'Görög Joghurtos Eper Diétás', slug: 'gorog-joghurtos-eper-dietas',
    description: '0%-os görög joghurtból és friss eperből könnyű, diétás fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: '0%-os görög joghurtból és friss eperből könnyű, diétás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['gorog joghurtos eper dietas recept', 'házi diétás recept', 'görög joghurtos eper diétás fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 814, title: 'Kalóriaszegény Citromos Sorbet', slug: 'kaloriaszegeny-citromos-sorbet',
    description: 'Mindössze 80 kcal/adag frissítő citromos sorbet diétázóknak. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Mindössze 80 kcal/adag frissítő citromos sorbet diétázóknak. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['kaloriaszegeny citromos sorbet recept', 'házi diétás recept', 'kalóriaszegény citromos sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 815, title: 'Sovány Tejszínes Vanília', slug: 'sovany-tejszines-vanilia',
    description: 'Csökkentett zsírtartalmú tejszínből készült könnyű vaníliás fagylalt. Mindössze 10 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Csökkentett zsírtartalmú tejszínből készült könnyű vaníliás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['sovany tejszines vanilia recept', 'házi diétás recept', 'sovány tejszínes vanília fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 816, title: 'Diétás Csokis Fagylalt', slug: 'dietas-csokis-fagylalt',
    description: 'Kakaóporos, tejcsökkentett, alacsony kalóriás csokis fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Könnyített recept, amely a fogyókúrázók számára is engedélyezett.',
    metaDescription: 'Kakaóporos, tejcsökkentett, alacsony kalóriás csokis fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['dietas csokis fagylalt recept', 'házi diétás recept', 'diétás csokis fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 817, title: 'Quark Alapú Fagylalt', slug: 'quark-alapu-fagylalt',
    description: 'Sovány quark túró magas fehérjetartalmú, alacsony zsírú fagylalt alap. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Sovány quark túró magas fehérjetartalmú, alacsony zsírú fagylalt alap. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['quark alapu fagylalt recept', 'házi diétás recept', 'quark alapú fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 818, title: 'Diétás Bogyós Parfé', slug: 'dietas-bogyos-parfe',
    description: 'Kevés kalóriával, friss bogyós gyümölcsből és sovány túróból réteges parfé. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Kalóriabevitel csökkentésével sem kell feláldozni az ízeket.',
    metaDescription: 'Kevés kalóriával, friss bogyós gyümölcsből és sovány túróból réteges parfé. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['dietas bogyos parfe recept', 'házi diétás recept', 'diétás bogyós parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 819, title: 'Alacsony Kalóriás Mangó Sorbet', slug: 'alacsony-kalorias-mango-sorbet',
    description: 'Friss mangóból és kevés agávéból 90 kcal/adagos trópusi sorbet. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Kevesebb kalória, ugyanolyan élmény — a diéta nem jelent lemondást.',
    metaDescription: 'Friss mangóból és kevés agávéból 90 kcal/adagos trópusi sorbet. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: true,
    keywords: ['alacsony kalorias mango sorbet recept', 'házi diétás recept', 'alacsony kalóriás mangó sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 820, title: 'Diétás Fahéjas Alma Fagylalt', slug: 'dietas-fahejas-alma-fagylalt',
    description: 'Almapürét és fahéjat és kevés agávét tartalmazó 110 kcal diétás fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Könnyített recept, amely a fogyókúrázók számára is engedélyezett.',
    metaDescription: 'Almapürét és fahéjat és kevés agávét tartalmazó 110 kcal diétás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['dietas fahejas alma fagylalt recept', 'házi diétás recept', 'diétás fahéjas alma fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 821, title: 'Sovány Görög Joghurtos Mézes Fagylalt', slug: 'sovany-gorog-joghurtos-mezes-fagylalt',
    description: 'Görög 0%-os joghurt és kevés akácméz egyszerű, diétás fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Könnyített recept, amely a fogyókúrázók számára is engedélyezett.',
    metaDescription: 'Görög 0%-os joghurt és kevés akácméz egyszerű, diétás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['sovany gorog joghurtos mezes fagylalt recept', 'házi diétás recept', 'sovány görög joghurtos mézes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 822, title: 'Diétás Pisztácia Fagylalt', slug: 'dietas-pisztacia-fagylalt',
    description: 'Csökkentett tejszínnel és darált pisztáciával könnyű, mégis ízletes. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Csökkentett tejszínnel és darált pisztáciával könnyű, mégis ízletes. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['dietas pisztacia fagylalt recept', 'házi diétás recept', 'diétás pisztácia fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 823, title: 'Fehérjés Csokis Diétás Fagylalt', slug: 'feherjes-csokis-dietas-fagylalt',
    description: 'Fehérjeporral és kakaóval készített edzés utáni csokis fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Az egészségtudatos választás, amelyre senki sem mondana nemet.',
    metaDescription: 'Fehérjeporral és kakaóval készített edzés utáni csokis fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['feherjes csokis dietas fagylalt recept', 'házi diétás recept', 'fehérjés csokis diétás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 824, title: 'Diétás Passiógyümölcs Sorbet', slug: 'dietas-passiogyumolcs-sorbet',
    description: 'Trópusi passió friss leve 85 kcal/adagban gyümölcsös sorbet formában. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Trópusi passió friss leve 85 kcal/adagban gyümölcsös sorbet formában. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['dietas passiogyumolcs sorbet recept', 'házi diétás recept', 'diétás passiógyümölcs sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 825, title: 'Alacsony Zsírú Kávés Fagylalt', slug: 'alacsony-zsiru-kaves-fagylalt',
    description: 'Sovány tej, espresso és minimális cukor kávés diétás fagylalt. Mindössze 15 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Sovány tej, espresso és minimális cukor kávés diétás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['alacsony zsiru kaves fagylalt recept', 'házi diétás recept', 'alacsony zsírú kávés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 826, title: 'Diétás Narancs Sorbet', slug: 'dietas-narancs-sorbet',
    description: 'Frissen facsart narancslé, minimális agávé — 75 kcal/adag élénk sorbet. Mindössze 20 perc alatt az asztalon van. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Frissen facsart narancslé, minimális agávé — 75 kcal/adag élénk sorbet. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-16.png', hasVideo: true,
    keywords: ['dietas narancs sorbet recept', 'házi diétás recept', 'diétás narancs sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 827, title: 'Skyr Alapú Fagylalt', slug: 'skyr-alapu-fagylalt',
    description: 'Izlandi skyr magas fehérje és alacsony kalória ideális fagylalt alapanyag. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Kevesebb kalória, ugyanolyan élmény — a diéta nem jelent lemondást.',
    metaDescription: 'Izlandi skyr magas fehérje és alacsony kalória ideális fagylalt alapanyag. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['skyr alapu fagylalt recept', 'házi diétás recept', 'skyr alapú fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 828, title: 'Diétás Zöldalmas Sorbet', slug: 'dietas-zoldalmas-sorbet',
    description: 'Savanykás zöldalma és csipőegyensúlyos gyömbér könnyű diétás sorbet. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Savanykás zöldalma és csipőegyensúlyos gyömbér könnyű diétás sorbet. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['dietas zoldalmas sorbet recept', 'házi diétás recept', 'diétás zöldalmas sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 829, title: 'Diétás Máltás Meggy Fagylalt', slug: 'dietas-maltas-meggy-fagylalt',
    description: 'Sovány tejjel és meggylével alacsony kalóriás rózsaszín diétás fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az egészségtudatos választás, amelyre senki sem mondana nemet.',
    metaDescription: 'Sovány tejjel és meggylével alacsony kalóriás rózsaszín diétás fagylalt. — fagyi.com',
    category: 'Diétás', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['dietas maltas meggy fagylalt recept', 'házi diétás recept', 'diétás máltás meggy fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 830, title: 'Keto Krémsajtos Vanília', slug: 'keto-kremsajtos-vanilia',
    description: 'Teljes zsírú krémsajt és vanília — magas zsír, nulla szénhidrát keto fagylalt. 25 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Teljes zsírú krémsajt és vanília — magas zsír, nulla szénhidrát keto fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['keto kremsajtos vanilia recept', 'házi keto recept', 'keto krémsajtos vanília fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 831, title: 'Keto Étcsokoládés Fagylalt', slug: 'keto-etcsokolades-fagylalt',
    description: '85%-os étcsokoládé és nehéztejszín keto ketogén csokis fagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: '85%-os étcsokoládé és nehéztejszín keto ketogén csokis fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['keto etcsokolades fagylalt recept', 'házi keto recept', 'keto étcsokoládés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 832, title: 'Keto Pekándió Karamellos', slug: 'keto-pekandio-karamellos',
    description: 'Karamellizált pekándió és barnított vaj keto fagylalt eritritollal. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Karamellizált pekándió és barnított vaj keto fagylalt eritritollal. — fagyi.com',
    category: 'Keto', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['keto pekandio karamellos recept', 'házi keto recept', 'keto pekándió karamellos fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 833, title: 'Keto Kávés Jégkávé Fagylalt', slug: 'keto-kaves-jegkave-fagylalt',
    description: 'Erős espresso és heavy cream keto kávés fagylalt XL zsírtartalommal. A 40 perc munkafázis után a hűtő elvégzi a többit. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra.',
    metaDescription: 'Erős espresso és heavy cream keto kávés fagylalt XL zsírtartalommal. — fagyi.com',
    category: 'Keto', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-23.png', hasVideo: true,
    keywords: ['keto kaves jegkave fagylalt recept', 'házi keto recept', 'keto kávés jégkávé fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 834, title: 'Keto Mogyorós Csokis', slug: 'keto-mogyoros-csokis',
    description: 'Természetes mogyoróvaj és étcsokoládé magas kalóriájú keto gombóc. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Keto, LCHF és cukormentes diétán egyaránt fogyasztható.',
    metaDescription: 'Természetes mogyoróvaj és étcsokoládé magas kalóriájú keto gombóc. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['keto mogyoros csokis recept', 'házi keto recept', 'keto mogyorós csokis fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 835, title: 'Keto Kókusztejes Vanília', slug: 'keto-kokusztejes-vanilia',
    description: 'Teljes zsírtartalmú kókusztej és madagaszkári vanília elegáns keto fagylalt. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Teljes zsírtartalmú kókusztej és madagaszkári vanília elegáns keto fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['keto kokusztejes vanilia recept', 'házi keto recept', 'keto kókusztejes vanília fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 836, title: 'Keto Sós Karamellos Fagylalt', slug: 'keto-sos-karamellos-fagylalt',
    description: 'Barnított vaj karamellból és nehéztejszínből keto sós karamell. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Eritritol vagy stevia alapú édesítéssel — vércukrot nem emeli.',
    metaDescription: 'Barnított vaj karamellból és nehéztejszínből keto sós karamell. — fagyi.com',
    category: 'Keto', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['keto sos karamellos fagylalt recept', 'házi keto recept', 'keto sós karamellos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 837, title: 'Keto Mascarpone Fahéjas', slug: 'keto-mascarpone-fahejas',
    description: 'Olasz mascarpone és ceyloni fahéj keto magas zsírú fűszeres fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Keto, LCHF és cukormentes diétán egyaránt fogyasztható.',
    metaDescription: 'Olasz mascarpone és ceyloni fahéj keto magas zsírú fűszeres fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['keto mascarpone fahejas recept', 'házi keto recept', 'keto mascarpone fahéjas fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 838, title: 'Keto Mandulás Fagylalt', slug: 'keto-mandulas-fagylalt',
    description: 'Manduluttej és mandulavajas alap keto mandulás fagylalt eritritollal. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
    metaDescription: 'Manduluttej és mandulavajas alap keto mandulás fagylalt eritritollal. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['keto mandulas fagylalt recept', 'házi keto recept', 'keto mandulás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 839, title: 'Keto Citromos Krémsajt Fagylalt', slug: 'keto-citromos-kremsajt-fagylalt',
    description: 'Citromos krémsajt alapú keto fagylalt friss citromhéj reszelékel. Egy kis előkészítést igényel, de az eredmény minden percet megér. Szénhidrátszegény recept — keto diétán sem kell lemondani a fagylaltról.',
    metaDescription: 'Citromos krémsajt alapú keto fagylalt friss citromhéj reszelékel. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['keto citromos kremsajt fagylalt recept', 'házi keto recept', 'keto citromos krémsajt fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 840, title: 'Keto Avokádós Csokis', slug: 'keto-avokados-csokis',
    description: 'Avokádó krémes textúrája csokoládéval keto egzotikus fagylaltban. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Avokádó krémes textúrája csokoládéval keto egzotikus fagylaltban. — fagyi.com',
    category: 'Keto', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-30.png', hasVideo: true,
    keywords: ['keto avokados csokis recept', 'házi keto recept', 'keto avokádós csokis fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 841, title: 'Keto Bacon Juharszirupos', slug: 'keto-bacon-juharszirupos',
    description: 'Sült bacon és juharszirup ízű eritritol keto merész kombinációja. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén. Alacsony szénhidráttartalmú, magas zsírtartalmú — igazi keto desszert.',
    metaDescription: 'Sült bacon és juharszirup ízű eritritol keto merész kombinációja. — fagyi.com',
    category: 'Keto', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['keto bacon juharszirupos recept', 'házi keto recept', 'keto bacon juharszirupos fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 842, title: 'Keto Gorgonzolás Diós', slug: 'keto-gorgonzolas-dios',
    description: 'Kéksajt és dió különleges keto fagylalt borhoz és sajtokhoz tálalva. Egy kis előkészítést igényel, de az eredmény minden percet megér. Eritritol vagy stevia alapú édesítéssel — vércukrot nem emeli.',
    metaDescription: 'Kéksajt és dió különleges keto fagylalt borhoz és sajtokhoz tálalva. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['keto gorgonzolas dios recept', 'házi keto recept', 'keto gorgonzolás diós fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 843, title: 'Keto Epres Mascarpone', slug: 'keto-epres-mascarpone',
    description: 'Friss eper és mascarpone keto fagylalt eritritollal és vaníliaextrakt. 30 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Friss eper és mascarpone keto fagylalt eritritollal és vaníliaextrakt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['keto epres mascarpone recept', 'házi keto recept', 'keto epres mascarpone fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 844, title: 'Keto Matcha Krémsajt', slug: 'keto-matcha-kremsajt',
    description: 'Japán matcha és philadelphia krémsajt keto zöld tejes fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Eritritol vagy stevia alapú édesítéssel — vércukrot nem emeli.',
    metaDescription: 'Japán matcha és philadelphia krémsajt keto zöld tejes fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['keto matcha kremsajt recept', 'házi keto recept', 'keto matcha krémsajt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 845, title: 'Keto Pisztácás Krémsajt', slug: 'keto-pisztacas-kremsajt',
    description: 'Pisztáciavaj és krémsajt keto zöld fagylalt eritritollal édesítve. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Alacsony szénhidráttartalmú, magas zsírtartalmú — igazi keto desszert.',
    metaDescription: 'Pisztáciavaj és krémsajt keto zöld fagylalt eritritollal édesítve. — fagyi.com',
    category: 'Keto', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['keto pisztacas kremsajt recept', 'házi keto recept', 'keto pisztácás krémsajt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 846, title: 'Keto Málnás Tejszín Fagylalt', slug: 'keto-malnas-tejszin-fagylalt',
    description: 'Friss málna és heavy cream 5g szénhidrát alatti keto bogyós fagylalt. 30 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Friss málna és heavy cream 5g szénhidrát alatti keto bogyós fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['keto malnas tejszin fagylalt recept', 'házi keto recept', 'keto málnás tejszín fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 847, title: 'Keto Kókuszos Lime Fagylalt', slug: 'keto-kokuszos-lime-fagylalt',
    description: 'Kókusztej és friss lime héj keto trópusi-citrusos ketonogén fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Alacsony szénhidráttartalmú, magas zsírtartalmú — igazi keto desszert.',
    metaDescription: 'Kókusztej és friss lime héj keto trópusi-citrusos ketonogén fagylalt. — fagyi.com',
    category: 'Keto', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-37.png', hasVideo: true,
    keywords: ['keto kokuszos lime fagylalt recept', 'házi keto recept', 'keto kókuszos lime fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 848, title: 'Diabetikus Almás Fahéjas Fagylalt', slug: 'diabetikus-almas-fahejas-fagylalt',
    description: 'Friss almából és eritritolból cukorbetegeknek tervezett biztonságos fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Természetes édesítőkkel készül — a vércukrot nem dobja meg.',
    metaDescription: 'Friss almából és eritritolból cukorbetegeknek tervezett biztonságos fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['diabetikus almas fahejas fagylalt recept', 'házi cukorbeteg recept', 'diabetikus almás fahéjas fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 849, title: 'Diabetikus Vaníliás Tejfagylalt', slug: 'diabetikus-vanilias-tejfagylalt',
    description: 'Steviával édesített teljes tejjel készített biztonságos vaníliás fagylalt. Mindössze 15 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Steviával édesített teljes tejjel készített biztonságos vaníliás fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['diabetikus vanilias tejfagylalt recept', 'házi cukorbeteg recept', 'diabetikus vaníliás tejfagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 850, title: 'Diabetikus Citromos Sorbet', slug: 'diabetikus-citromos-sorbet',
    description: 'Friss citromlé és eritritol alacsony GI értékű citromos sorbet. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Friss citromlé és eritritol alacsony GI értékű citromos sorbet. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['diabetikus citromos sorbet recept', 'házi cukorbeteg recept', 'diabetikus citromos sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 851, title: 'Diabetikus Epres Fagylalt', slug: 'diabetikus-epres-fagylalt',
    description: 'Friss eper és xilitol biztonságos, alacsony glikémiás epres fagylalt. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Friss eper és xilitol biztonságos, alacsony glikémiás epres fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['diabetikus epres fagylalt recept', 'házi cukorbeteg recept', 'diabetikus epres fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 852, title: 'Diabetikus Csokoládés Fagylalt', slug: 'diabetikus-csokolades-fagylalt',
    description: '85%-os étcsokoládéval és eritritollal cukorbeteg-biztonságos csokis fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: '85%-os étcsokoládéval és eritritollal cukorbeteg-biztonságos csokis fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['diabetikus csokolades fagylalt recept', 'házi cukorbeteg recept', 'diabetikus csokoládés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 853, title: 'Diabetikus Kávés Gelato', slug: 'diabetikus-kaves-gelato',
    description: 'Steviás kávés gelato cukorbetegeknek — alacsony GI, magas élvezeti érték. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
    metaDescription: 'Steviás kávés gelato cukorbetegeknek — alacsony GI, magas élvezeti érték. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['diabetikus kaves gelato recept', 'házi cukorbeteg recept', 'diabetikus kávés gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 854, title: 'Diabetikus Görög Joghurtos Eper', slug: 'diabetikus-gorog-joghurtos-eper',
    description: '0% görög joghurt és eritritol alapú, diétás eper-joghurtos fagylalt. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: '0% görög joghurt és eritritol alapú, diétás eper-joghurtos fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-44.png', hasVideo: true,
    keywords: ['diabetikus gorog joghurtos eper recept', 'házi cukorbeteg recept', 'diabetikus görög joghurtos eper fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 855, title: 'Diabetikus Málnás Sorbet', slug: 'diabetikus-malnas-sorbet',
    description: 'Friss málna és stevia alacsony glikémiás málnás sorbet cukorbetegeknek. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
    metaDescription: 'Friss málna és stevia alacsony glikémiás málnás sorbet cukorbetegeknek. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['diabetikus malnas sorbet recept', 'házi cukorbeteg recept', 'diabetikus málnás sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 856, title: 'Diabetikus Mandulás Fagylalt', slug: 'diabetikus-mandulas-fagylalt',
    description: 'Manduluttej és eritritol alacsony szénhidrát tartalmú mandulás fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Manduluttej és eritritol alacsony szénhidrát tartalmú mandulás fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['diabetikus mandulas fagylalt recept', 'házi cukorbeteg recept', 'diabetikus mandulás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 857, title: 'Diabetikus Pisztáciás Fagylalt', slug: 'diabetikus-pisztacias-fagylalt',
    description: 'Valódi pisztácia és xilitol cukorbeteg-biztonságos zöld fagylalt. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Valódi pisztácia és xilitol cukorbeteg-biztonságos zöld fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['diabetikus pisztacias fagylalt recept', 'házi cukorbeteg recept', 'diabetikus pisztáciás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 858, title: 'Diabetikus Gesztenyés Fagylalt', slug: 'diabetikus-gesztenyes-fagylalt',
    description: 'Gesztenye purée és eritritol őszi, cukorbeteg-biztonságos fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Gondosan kalkulált recept — inzulinrezisztenseknek is megfelelő választás.',
    metaDescription: 'Gesztenye purée és eritritol őszi, cukorbeteg-biztonságos fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['diabetikus gesztenyes fagylalt recept', 'házi cukorbeteg recept', 'diabetikus gesztenyés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 859, title: 'Diabetikus Körtés Fahéjas', slug: 'diabetikus-kortes-fahejas',
    description: 'Érett körte és ceyloni fahéj steviával édesített biztonságos őszi fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Diabéteszbarát recept — ellenőrzött szénhidráttartalommal.',
    metaDescription: 'Érett körte és ceyloni fahéj steviával édesített biztonságos őszi fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['diabetikus kortes fahejas recept', 'házi cukorbeteg recept', 'diabetikus körtés fahéjas fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 860, title: 'Diabetikus Dió Karamellos', slug: 'diabetikus-dio-karamellos',
    description: 'Pirított dió és eritritos karamell vaj alapú cukorbeteg fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Gondosan kalkulált recept — inzulinrezisztenseknek is megfelelő választás.',
    metaDescription: 'Pirított dió és eritritos karamell vaj alapú cukorbeteg fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['diabetikus dio karamellos recept', 'házi cukorbeteg recept', 'diabetikus dió karamellos fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 861, title: 'Diabetikus Bodza Sorbet', slug: 'diabetikus-bodza-sorbet',
    description: 'Friss bodzavirág szörp és eritritol alacsony GI értékű tavaszi sorbet. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Természetes édesítőkkel készül — a vércukrot nem dobja meg.',
    metaDescription: 'Friss bodzavirág szörp és eritritol alacsony GI értékű tavaszi sorbet. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: true,
    keywords: ['diabetikus bodza sorbet recept', 'házi cukorbeteg recept', 'diabetikus bodza sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 862, title: 'Diabetikus Áfonya Fagylalt', slug: 'diabetikus-afonya-fagylalt',
    description: 'Antioxidáns gazdag áfonya és stevia cukorbeteg-biztonságos lila fagylalt. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Antioxidáns gazdag áfonya és stevia cukorbeteg-biztonságos lila fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['diabetikus afonya fagylalt recept', 'házi cukorbeteg recept', 'diabetikus áfonya fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 863, title: 'Diabetikus Fehér Barackos Sorbet', slug: 'diabetikus-feher-barackos-sorbet',
    description: 'Érett fehér barack és xilitol biztonságos, frissítő nyári sorbet. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Diabéteszesek is biztonságosan fogyaszthatják megfelelő adagban.',
    metaDescription: 'Érett fehér barack és xilitol biztonságos, frissítő nyári sorbet. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['diabetikus feher barackos sorbet recept', 'házi cukorbeteg recept', 'diabetikus fehér barackos sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 864, title: 'Diabetikus Mentás Csokoládés', slug: 'diabetikus-mentas-csokolades',
    description: 'Étcsokoládé és borsmenta eritritollal cukorbeteg-biztonságos frissítő fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Étcsokoládé és borsmenta eritritollal cukorbeteg-biztonságos frissítő fagylalt. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['diabetikus mentas csokolades recept', 'házi cukorbeteg recept', 'diabetikus mentás csokoládés fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 865, title: 'Diabetikus Zöldalma Sorbet', slug: 'diabetikus-zoldalma-sorbet',
    description: 'Savanyú zöldalma és stevia cukorbeteg-biztonságos alacsony GI sorbet. Mindössze 20 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Savanyú zöldalma és stevia cukorbeteg-biztonságos alacsony GI sorbet. — fagyi.com',
    category: 'Cukorbeteg', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['diabetikus zoldalma sorbet recept', 'házi cukorbeteg recept', 'diabetikus zöldalma sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 866, title: 'Fehérjés Vaníliás Protein Fagylalt', slug: 'feherjes-vanilias-protein-fagylalt',
    description: '30g fehérje adagonként vaníliás whey alapú, edző után is tökéletes. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Protein por hozzáadásával izomépítők is beilleszthetik az étrendjükbe.',
    metaDescription: '30g fehérje adagonként vaníliás whey alapú, edző után is tökéletes. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['feherjes vanilias protein fagylalt recept', 'házi protein recept', 'fehérjés vaníliás protein fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 867, title: 'Csokis Protein Fagylalt', slug: 'csokis-protein-fagylalt',
    description: 'Csokis fehérjepor és sovány tej magas fehérjéjű erős csokis fagylalt. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Csokis fehérjepor és sovány tej magas fehérjéjű erős csokis fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['csokis protein fagylalt recept', 'házi protein recept', 'csokis protein fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 868, title: 'Epres Protein Fagylalt', slug: 'epres-protein-fagylalt',
    description: 'Eper ízű fehérjeporral és friss eperrel 25g fehérje adagonként. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Eper ízű fehérjeporral és friss eperrel 25g fehérje adagonként. — fagyi.com',
    category: 'Protein', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-13.png', hasVideo: true,
    keywords: ['epres protein fagylalt recept', 'házi protein recept', 'epres protein fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 869, title: 'Földimogyoróvajas Protein', slug: 'foldimogyorovajas-protein',
    description: 'Természetes mogyoróvaj és kazein fehérje magas fehérjéjű krémes fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Makrókban gondolkodóknak: édes élmény, amely a fehérjebevitelt is növeli.',
    metaDescription: 'Természetes mogyoróvaj és kazein fehérje magas fehérjéjű krémes fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['foldimogyorovajas protein recept', 'házi protein recept', 'földimogyoróvajas protein fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 870, title: 'Kávés Protein Gelato', slug: 'kaves-protein-gelato',
    description: 'Espresso és whey protein edzés utáni kávés fehérjés gelato. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
    metaDescription: 'Espresso és whey protein edzés utáni kávés fehérjés gelato. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['kaves protein gelato recept', 'házi protein recept', 'kávés protein gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 871, title: 'Görög Joghurtos Áfonyás Protein', slug: 'gorog-joghurtos-afonyas-protein',
    description: 'Görög joghurt természetes fehérjéje és áfonya gyümölcsy edzés fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Görög joghurt természetes fehérjéje és áfonya gyümölcsy edzés fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['gorog joghurtos afonyas protein recept', 'házi protein recept', 'görög joghurtos áfonyás protein fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 872, title: 'Banánú Kesudió Protein Fagylalt', slug: 'bananu-kesudio-protein-fagylalt',
    description: 'Fagyasztott banán és kesudió vajból egyszerű, fehérjedús reggeli fagylalt. A 25 perc munkafázis után a hűtő elvégzi a többit. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Fagyasztott banán és kesudió vajból egyszerű, fehérjedús reggeli fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['bananu kesudio protein fagylalt recept', 'házi protein recept', 'banánú kesudió protein fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 873, title: 'Mandulavajas Csokoládé Protein', slug: 'mandulavajas-csokolade-protein',
    description: 'Manduluttej és csokoládé fehérjeporból krémes edzés utáni csemege. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Manduluttej és csokoládé fehérjeporból krémes edzés utáni csemege. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['mandulavajas csokolade protein recept', 'házi protein recept', 'mandulavajas csokoládé protein fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 874, title: 'Skyr Alapú Eper Protein Fagylalt', slug: 'skyr-alapu-eper-protein-fagylalt',
    description: 'Izlandi skyr 17g/100g fehérjével friss eperrel edzők kedvenc fagylaltja. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Protein por hozzáadásával izomépítők is beilleszthetik az étrendjükbe.',
    metaDescription: 'Izlandi skyr 17g/100g fehérjével friss eperrel edzők kedvenc fagylaltja. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['skyr alapu eper protein fagylalt recept', 'házi protein recept', 'skyr alapú eper protein fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 875, title: 'Protein Fahéjas Gesztenyés', slug: 'protein-fahejas-gesztenyes',
    description: 'Gesztenye purée és fahéj ízű fehérjeporból őszi hangulatú protein fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Magas fehérjetartalmú változat — edzés után tökéletes regeneráló desszert.',
    metaDescription: 'Gesztenye purée és fahéj ízű fehérjeporból őszi hangulatú protein fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-20.png', hasVideo: true,
    keywords: ['protein fahejas gesztenyes recept', 'házi protein recept', 'protein fahéjas gesztenyés fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 876, title: 'Tojásfehérjés Citromos Parfé', slug: 'tojasfeherjes-citromos-parfe',
    description: 'Pastőrözött tojásfehérje és citrom krémes, magas fehérjéjű citromos parfé. 30 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Pastőrözött tojásfehérje és citrom krémes, magas fehérjéjű citromos parfé. — fagyi.com',
    category: 'Protein', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['tojasfeherjes citromos parfe recept', 'házi protein recept', 'tojásfehérjés citromos parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 877, title: 'Kókuszos Fehérjés Trópusi', slug: 'kokuszos-feherjes-tropusi',
    description: 'Kókusz ízű fehérjeporból és kókusztejből trópusi, edzős fehérjefagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Makrókban gondolkodóknak: édes élmény, amely a fehérjebevitelt is növeli.',
    metaDescription: 'Kókusz ízű fehérjeporból és kókusztejből trópusi, edzős fehérjefagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['kokuszos feherjes tropusi recept', 'házi protein recept', 'kókuszos fehérjés trópusi fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 878, title: 'Matcha Fehérjés Fagylalt', slug: 'matcha-feherjes-fagylalt',
    description: 'Matcha zöld tea és whey protein antioxidáns és fehérjés zöld fagylalt. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Matcha zöld tea és whey protein antioxidáns és fehérjés zöld fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['matcha feherjes fagylalt recept', 'házi protein recept', 'matcha fehérjés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 879, title: 'Fekete Bab Csokoládé Protein', slug: 'fekete-bab-csokolade-protein',
    description: 'Fekete bab és kakaó rejtett fehérjeforrás egészséges csokis fagylaltban. Mindössze 15 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Fekete bab és kakaó rejtett fehérjeforrás egészséges csokis fagylaltban. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['fekete bab csokolade protein recept', 'házi protein recept', 'fekete bab csokoládé protein fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 880, title: 'Protein Pisztácia Gelato', slug: 'protein-pisztacia-gelato',
    description: 'Pisztácia ízű fehérjeporral és valódi pisztáciával kétfajta fehérje. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Pisztácia ízű fehérjeporral és valódi pisztáciával kétfajta fehérje. — fagyi.com',
    category: 'Protein', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['protein pisztacia gelato recept', 'házi protein recept', 'protein pisztácia gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 881, title: 'Kazein Alapú Éjszakai Fagylalt', slug: 'kazein-alapu-ejszakai-fagylalt',
    description: 'Lassú felszívódású kazein fehérje ideális esti edzős fagylaltnak. Mindössze 10 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Lassú felszívódású kazein fehérje ideális esti edzős fagylaltnak. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['kazein alapu ejszakai fagylalt recept', 'házi protein recept', 'kazein alapú éjszakai fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 882, title: 'Vegán Szója Protein Csokis', slug: 'vegan-szoja-protein-csokis',
    description: 'Szójafehérje izolát és kakaó vegán, magas fehérjéjű csokoládés fagylalt. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Édes, kielégítő és fehérjedús — az edzőterem után is engedélyezett.',
    metaDescription: 'Szójafehérje izolát és kakaó vegán, magas fehérjéjű csokoládés fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-27.png', hasVideo: true,
    keywords: ['vegan szoja protein csokis recept', 'házi protein recept', 'vegán szója protein csokis fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 883, title: 'Protein Sós Karamell Fagylalt', slug: 'protein-sos-karamell-fagylalt',
    description: 'Karamell ízű fehérjeporból és Maldon tengeri sóból fehérjés karamell fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Protein por hozzáadásával izomépítők is beilleszthetik az étrendjükbe.',
    metaDescription: 'Karamell ízű fehérjeporból és Maldon tengeri sóból fehérjés karamell fagylalt. — fagyi.com',
    category: 'Protein', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['protein sos karamell fagylalt recept', 'házi protein recept', 'protein sós karamell fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 884, title: 'Méhész Mézgombóc Gyerek Fagylalt', slug: 'mehesz-mezgomboc-gyerek-fagylalt',
    description: 'Akácméz és friss tejszín édes méhész fagylalt kisgyerekeknek. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
    metaDescription: 'Akácméz és friss tejszín édes méhész fagylalt kisgyerekeknek. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['mehesz mezgomboc gyerek fagylalt recept', 'házi gyerekeknek recept', 'méhész mézgombóc gyerek fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 885, title: 'Szivárványos Gyümölcsfagylalt', slug: 'szivarvanyos-gyumolcsfagylalt',
    description: 'Sokszínű, természetes gyümölcsből rétegzett szivárványos gyermekes fagylalt. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Sokszínű, természetes gyümölcsből rétegzett szivárványos gyermekes fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['szivarvanyos gyumolcsfagylalt recept', 'házi gyerekeknek recept', 'szivárványos gyümölcsfagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 886, title: 'Csiga Fagylalt Pálcikán', slug: 'csiga-fagylalt-palcikan',
    description: 'Csiga formájú, csokoládés és vaníliás spirális fagyis pálcika gyerekeknek. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Csiga formájú, csokoládés és vaníliás spirális fagyis pálcika gyerekeknek. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['csiga fagylalt palcikan recept', 'házi gyerekeknek recept', 'csiga fagylalt pálcikán fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 887, title: 'Dinós Zöld Áfonya Fagylalt', slug: 'dinos-zold-afonya-fagylalt',
    description: 'Élénkzöld, tőle természetesen zöld matcha és áfonya dino-teemájú fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Gyerekek imádják — és szülők is jó szívvel adhatják.',
    metaDescription: 'Élénkzöld, tőle természetesen zöld matcha és áfonya dino-teemájú fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['dinos zold afonya fagylalt recept', 'házi gyerekeknek recept', 'dinós zöld áfonya fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 888, title: 'Maci Mályvacukros Fagylalt', slug: 'maci-malyvacukros-fagylalt',
    description: 'Vaníliás fagylalt mini maci formájú mályvacukrokkal gyerekeknek szóló. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Vaníliás fagylalt mini maci formájú mályvacukrokkal gyerekeknek szóló. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['maci malyvacukros fagylalt recept', 'házi gyerekeknek recept', 'maci mályvacukros fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 889, title: 'Kék Áfonya Pálcikás Fagylalt', slug: 'kek-afonya-palcikas-fagylalt',
    description: 'Kék áfonyából pálcikán fagyasztott, természetesen kék gyermek fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Természetes alapanyagokból — a szülők is nyugodtan engedik a másodikat.',
    metaDescription: 'Kék áfonyából pálcikán fagyasztott, természetesen kék gyermek fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-34.png', hasVideo: true,
    keywords: ['kek afonya palcikas fagylalt recept', 'házi gyerekeknek recept', 'kék áfonya pálcikás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 890, title: 'Banánú Csokoládé Pálcika', slug: 'bananu-csokolade-palcika',
    description: 'Fagyasztott banán csokoládéba mártva — természetes, gyerekbarát fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Gyerekek imádják — és szülők is jó szívvel adhatják.',
    metaDescription: 'Fagyasztott banán csokoládéba mártva — természetes, gyerekbarát fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['bananu csokolade palcika recept', 'házi gyerekeknek recept', 'banánú csokoládé pálcika fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 891, title: 'Eper Joghurtos Gyerek Fagylalt', slug: 'eper-joghurtos-gyerek-fagylalt',
    description: 'Eper és görög joghurt krémes, kalciumdús gyerek fagylalt tönkölyen. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Eper és görög joghurt krémes, kalciumdús gyerek fagylalt tönkölyen. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['eper joghurtos gyerek fagylalt recept', 'házi gyerekeknek recept', 'eper joghurtos gyerek fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 892, title: 'Nyuszi Formájú Vaníliás Fagylalt', slug: 'nyuszi-formaju-vanilias-fagylalt',
    description: 'Nyuszi szilikon formában fagyasztott, vaníliás gyermek fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Nyuszi szilikon formában fagyasztott, vaníliás gyermek fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['nyuszi formaju vanilias fagylalt recept', 'házi gyerekeknek recept', 'nyuszi formájú vaníliás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 893, title: 'Szuperős Rakéta Pálcika', slug: 'szuperos-raketa-palcika',
    description: 'Rakéta formájú háromszínű citrusos pálcika — frissítő gyereknek. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Rakéta formájú háromszínű citrusos pálcika — frissítő gyereknek. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['szuperos raketa palcika recept', 'házi gyerekeknek recept', 'szuperős rakéta pálcika fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 894, title: 'Buborék Gumi Fagylalt', slug: 'buborek-gumi-fagylalt-2',
    description: 'Buborékgumi ízű, rózsaszín gyermek fagylalt — gyerekek kedvence. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Buborékgumi ízű, rózsaszín gyermek fagylalt — gyerekek kedvence. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['buborek gumi fagylalt recept', 'házi gyerekeknek recept', 'buborék gumi fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 895, title: 'Kakaós Banánjégkrém', slug: 'kakaos-bananjegkrem',
    description: 'Fagyasztott banán kakaóba mártva egészséges, szülők is szeretik. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Fagyasztott banán kakaóba mártva egészséges, szülők is szeretik. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['kakaos bananjegkrem recept', 'házi gyerekeknek recept', 'kakaós banánjégkrém fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 896, title: 'Hajókirándulás Citromos Fagylalt', slug: 'hajokirandulas-citromos-fagylalt',
    description: 'Friss citrom és méz gyermekbarát, sárga pálcikás nyári fagylalt. 10 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Friss citrom és méz gyermekbarát, sárga pálcikás nyári fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-41.png', hasVideo: true,
    keywords: ['hajokirandulas citromos fagylalt recept', 'házi gyerekeknek recept', 'hajókirándulás citromos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 897, title: 'Epres Szívecske Fagylalt', slug: 'epres-szivecske-fagylalt',
    description: 'Szív formájú szilikon formában fagyasztott, epres gyerek fagylalt. Mindössze 15 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Szív formájú szilikon formában fagyasztott, epres gyerek fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['epres szivecske fagylalt recept', 'házi gyerekeknek recept', 'epres szívecske fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 898, title: 'Zsiráf Pöttyős Csokis Vanília', slug: 'zsiraf-pottyos-csokis-vanilia',
    description: 'Csokipöttyös vaníliás fagylalt kis zsiráf mintával gyerekeknek. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Gyerekek imádják — és szülők is jó szívvel adhatják.',
    metaDescription: 'Csokipöttyös vaníliás fagylalt kis zsiráf mintával gyerekeknek. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['zsiraf pottyos csokis vanilia recept', 'házi gyerekeknek recept', 'zsiráf pöttyős csokis vanília fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 899, title: 'Görögdinnyés Pálcika', slug: 'gorogdinnyes-palcika',
    description: 'Friss görögdinnyéből pálcikán fagyasztott, szezonális gyerek fagylalt. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Egészséges hozzávalók, élénk színek — a kicsik garantáltan boldog arccal kanalazzák.',
    metaDescription: 'Friss görögdinnyéből pálcikán fagyasztott, szezonális gyerek fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['gorogdinnyes palcika recept', 'házi gyerekeknek recept', 'görögdinnyés pálcika fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 900, title: 'Csillogós Csillag Fagylalt', slug: 'csillogos-csillag-fagylalt',
    description: 'Csillag formájú, kék áfonyás és vaníliás csillogó gyerek fagylalt. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Gyerekek imádják — és szülők is jó szívvel adhatják.',
    metaDescription: 'Csillag formájú, kék áfonyás és vaníliás csillogó gyerek fagylalt. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['csillogos csillag fagylalt recept', 'házi gyerekeknek recept', 'csillogós csillag fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 901, title: 'Kókusz Nyalóka Fagylalt', slug: 'kokusz-nyaloka-fagylalt',
    description: 'Kókusztejes pálcikás nyalóka formájú fagylalt gyerekeknek való. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Tökéletes hétvégi program: csináljátok meg együtt a gyerekekkel!',
    metaDescription: 'Kókusztejes pálcikás nyalóka formájú fagylalt gyerekeknek való. — fagyi.com',
    category: 'Gyerekeknek', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['kokusz nyaloka fagylalt recept', 'házi gyerekeknek recept', 'kókusz nyalóka fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 902, title: 'Arany Tölcsérben Szivárvány Fagylalt', slug: 'arany-tolcserben-szivarvany-fagylalt',
    description: 'Aranyszínű csillogó tölcsérben szivárványos rétegű gombócok. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Aranyszínű csillogó tölcsérben szivárványos rétegű gombócok. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['arany tolcserben szivarvany fagylalt recept', 'házi tölcséres recept', 'arany tölcsérben szivárvány fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 903, title: 'Belga Gofri Tölcsérben Eper', slug: 'belga-gofri-tolcserben-eper',
    description: 'Belga gofri állagú ropogós tölcsérben epres-tejszínes gombócok. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Belga gofri állagú ropogós tölcsérben epres-tejszínes gombócok. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: true,
    keywords: ['belga gofri tolcserben eper recept', 'házi tölcséres recept', 'belga gofri tölcsérben eper fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 904, title: 'Fekete Aktív Szenes Tölcsér', slug: 'fekete-aktiv-szenes-tolcser',
    description: 'Aktívszén festette fekete tölcsérben fehér vaníliás gombóc — kontrasztos. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Aktívszén festette fekete tölcsérben fehér vaníliás gombóc — kontrasztos. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['fekete aktiv szenes tolcser recept', 'házi tölcséres recept', 'fekete aktív szenes tölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 905, title: 'Kolozsvári Kürtőskalács Fagylalt', slug: 'kolozsvari-kurtoskalacs-fagylalt',
    description: 'Kürtőskalács mintájú ropogós tölcsérben, tejszínes-fahéjas fagylalt. Otthon is elkészíthető, ha követed a lépéseket. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
    metaDescription: 'Kürtőskalács mintájú ropogós tölcsérben, tejszínes-fahéjas fagylalt. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['kolozsvari kurtoskalacs fagylalt recept', 'házi tölcséres recept', 'kolozsvári kürtőskalács fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 906, title: 'Csokoládéba Mártott Tölcsér', slug: 'csokoladeba-martott-tolcser',
    description: 'Ropogós tölcsér piros csokimártással és arany csillámporral bevonva. 15 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Ropogós tölcsér piros csokimártással és arany csillámporral bevonva. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['csokoladeba martott tolcser recept', 'házi tölcséres recept', 'csokoládéba mártott tölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 907, title: 'Pisztácia Krémes Makaróntölcsér', slug: 'pisztacia-kremes-makarontolcser',
    description: 'Francia macaron tölcsérben pisztáciás krémes gombóc különleges prezentáció. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
    metaDescription: 'Francia macaron tölcsérben pisztáciás krémes gombóc különleges prezentáció. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['pisztacia kremes makarontolcser recept', 'házi tölcséres recept', 'pisztácia krémes makaróntölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 908, title: 'Mandulás Tölcsér Olasz Gelato', slug: 'mandulas-tolcser-olasz-gelato',
    description: 'Mandulás ropogós ostya tölcsérben klasszikus olasz mandulás gelato. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
    metaDescription: 'Mandulás ropogós ostya tölcsérben klasszikus olasz mandulás gelato. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['mandulas tolcser olasz gelato recept', 'házi tölcséres recept', 'mandulás tölcsér olasz gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 909, title: 'Croissant Tölcsérben Vaníliás', slug: 'croissant-tolcserben-vanilias',
    description: 'Croissant tészta tölcsér alakban sütve, vaníliás krémes fagylalttal. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Croissant tészta tölcsér alakban sütve, vaníliás krémes fagylalttal. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['croissant tolcserben vanilias recept', 'házi tölcséres recept', 'croissant tölcsérben vaníliás fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 910, title: 'Szivárvány Ostya Tölcséres', slug: 'szivarvany-ostya-tolcseres',
    description: 'Ételszínnel festett szivárványos tölcsérben vegyes gombócok. Mindössze 20 perc alatt az asztalon van. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Ételszínnel festett szivárványos tölcsérben vegyes gombócok. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-10.png', hasVideo: true,
    keywords: ['szivarvany ostya tolcseres recept', 'házi tölcséres recept', 'szivárvány ostya tölcséres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 911, title: 'Csoki Drizzle Tölcséres Fagylalt', slug: 'csoki-drizzle-tolcseres-fagylalt',
    description: 'Ropogós tölcsérben gombócok forró csokiszósszal megöntözve. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Nyáron, napon, tölcsérben — ennél egyszerűbb boldogság nem létezik.',
    metaDescription: 'Ropogós tölcsérben gombócok forró csokiszósszal megöntözve. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['csoki drizzle tolcseres fagylalt recept', 'házi tölcséres recept', 'csoki drizzle tölcséres fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 912, title: 'Hawaii Pineapple Kúp Fagylalt', slug: 'hawaii-pineapple-kup-fagylalt',
    description: 'Kókuszos kúp tölcsérben hawaii ananász-kókusz fagylalt. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Kókuszos kúp tölcsérben hawaii ananász-kókusz fagylalt. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['hawaii pineapple kup fagylalt recept', 'házi tölcséres recept', 'hawaii pineapple kúp fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 913, title: 'Karamelles Waffle Tölcséres', slug: 'karamelles-waffle-tolcseres',
    description: 'Friss karamelles waffle tölcsérben sós karamellos fagylalt gombóc. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
    metaDescription: 'Friss karamelles waffle tölcsérben sós karamellos fagylalt gombóc. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['karamelles waffle tolcseres recept', 'házi tölcséres recept', 'karamelles waffle tölcséres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 914, title: 'Flamingó Rózsaszín Tölcsér', slug: 'flamingo-rozsaszin-tolcser',
    description: 'Flamingó-rózsaszín festett tölcsérben epermacarone fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Kézben tartva, sétálva fogyasztva — a nyár szimbóluma.',
    metaDescription: 'Flamingó-rózsaszín festett tölcsérben epermacarone fagylalt. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-14.png', hasVideo: false,
    keywords: ['flamingo rozsaszin tolcser recept', 'házi tölcséres recept', 'flamingó rózsaszín tölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 915, title: 'Karneválos Konfetti Tölcséres', slug: 'karnevalos-konfetti-tolcseres',
    description: 'Konfettivel teli tölcsérben születésnapos torta ízű fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. Nyáron, napon, tölcsérben — ennél egyszerűbb boldogság nem létezik.',
    metaDescription: 'Konfettivel teli tölcsérben születésnapos torta ízű fagylalt. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['karnevalos konfetti tolcseres recept', 'házi tölcséres recept', 'karneválos konfetti tölcséres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 916, title: 'Koriander Csoki Tölcsér', slug: 'koriander-csoki-tolcser',
    description: 'Korianderlisztes tölcsérben étcsokoládés-sós karamellos gombóc. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. Készítsd házi tölcsérrel vagy vásárolj minőségi ostyát — az élmény ugyanaz.',
    metaDescription: 'Korianderlisztes tölcsérben étcsokoládés-sós karamellos gombóc. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['koriander csoki tolcser recept', 'házi tölcséres recept', 'koriander csoki tölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 917, title: 'Japán Mochi Tölcséres', slug: 'japan-mochi-tolcseres',
    description: 'Rizslisztes mochi tölcsér alapban japán matcha és szezámos fagylalt. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek. Házi tölcsérben tálalva az igazi nyári fagylalt élmény.',
    metaDescription: 'Rizslisztes mochi tölcsér alapban japán matcha és szezámos fagylalt. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-17.png', hasVideo: true,
    keywords: ['japan mochi tolcseres recept', 'házi tölcséres recept', 'japán mochi tölcséres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 918, title: 'Arany Csillogó Prémium Tölcséres', slug: 'arany-csillogo-premium-tolcseres',
    description: 'Ételalap arany festékkel csillogó tölcsérben prémium pisztácás gombóc. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Ételalap arany festékkel csillogó tölcsérben prémium pisztácás gombóc. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['arany csillogo premium tolcseres recept', 'házi tölcséres recept', 'arany csillogó prémium tölcséres fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 919, title: 'Narancs Csokis Velencei Tölcsér', slug: 'narancs-csokis-velencei-tolcser',
    description: 'Narancsszörpbe mártott ropogós velencei tölcsérben csokis gombóc. Kb. 35 perc munkát igényel, a fagyasztás ideje nem számít bele. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Narancsszörpbe mártott ropogós velencei tölcsérben csokis gombóc. — fagyi.com',
    category: 'Tölcséres', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['narancs csokis velencei tolcser recept', 'házi tölcséres recept', 'narancs csokis velencei tölcsér fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 920, title: 'Melegcsoki Sundae Tejszínnel', slug: 'melegcsoki-sundae-tejszinnel',
    description: 'Klasszikus forró csokoládészósszal, tejszínhabbal és cseresznyével. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
    metaDescription: 'Klasszikus forró csokoládészósszal, tejszínhabbal és cseresznyével. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['melegcsoki sundae tejszinnel recept', 'házi sundae recept', 'melegcsoki sundae tejszínnel fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 921, title: 'Banana Split Deluxe Sundae', slug: 'banana-split-deluxe-sundae',
    description: 'Klasszikus banana split három gombóccal, három szósszal, tejszínnel. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Rétegezd tetszés szerint és add meg a végső sundae érintést.',
    metaDescription: 'Klasszikus banana split három gombóccal, három szósszal, tejszínnel. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-21.png', hasVideo: false,
    keywords: ['banana split deluxe sundae recept', 'házi sundae recept', 'banana split deluxe sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 922, title: 'Eper Sundae Csillogó Tejszínnel', slug: 'eper-sundae-csillogo-tejszinnel',
    description: 'Friss epres szósszal öntözött sundae gazdag tejszínhabbal. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Friss epres szósszal öntözött sundae gazdag tejszínhabbal. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['eper sundae csillogo tejszinnel recept', 'házi sundae recept', 'eper sundae csillogó tejszínnel fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 923, title: 'Karamell Pecan Sundae', slug: 'karamell-pecan-sundae-2',
    description: 'Arany karamellszósz és pirított pekándió krémes sundae koronájával. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. A sundae az önkifejezés helye: rakj rá mindent, ami jónak tűnik.',
    metaDescription: 'Arany karamellszósz és pirított pekándió krémes sundae koronájával. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['karamell pecan sundae recept', 'házi sundae recept', 'karamell pecan sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 924, title: 'Nutella Sundae Dió Morzsával', slug: 'nutella-sundae-dio-morzsaval',
    description: 'Meleg Nutella szósz, dió morzsa és tejszínes vaníliás sundae. Mindössze 15 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Meleg Nutella szósz, dió morzsa és tejszínes vaníliás sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-24.png', hasVideo: true,
    keywords: ['nutella sundae dio morzsaval recept', 'házi sundae recept', 'nutella sundae dió morzsával fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 925, title: 'Kávés Affogato Sundae', slug: 'kaves-affogato-sundae',
    description: 'Dupla espresso affogato stílusban vaníliás gombóc fölé öntve. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Pohárban rétegezve látványos és mutatós desszert vendégeknek.',
    metaDescription: 'Dupla espresso affogato stílusban vaníliás gombóc fölé öntve. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['kaves affogato sundae recept', 'házi sundae recept', 'kávés affogato sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 926, title: 'Trópusi Sundae Gyümölcsök', slug: 'tropusi-sundae-gyumolcsok',
    description: 'Mangó, passiógyümölcs és ananász szósszal trópusi sundae. Mindössze 10 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Mangó, passiógyümölcs és ananász szósszal trópusi sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['tropusi sundae gyumolcsok recept', 'házi sundae recept', 'trópusi sundae gyümölcsök fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 927, title: 'Sós Karamellos Pretzel Sundae', slug: 'sos-karamellos-pretzel-sundae',
    description: 'Sós karamellal és ropogós preztel darabokkal merész sós-édes sundae. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Öntet, ropogós, hab — a sundae-nak nincs szabálya, csak jó ízlése.',
    metaDescription: 'Sós karamellal és ropogós preztel darabokkal merész sós-édes sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['sos karamellos pretzel sundae recept', 'házi sundae recept', 'sós karamellos pretzel sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 928, title: 'Hot Fudge Brownie Sundae', slug: 'hot-fudge-brownie-sundae-2',
    description: 'Forró csokoládéfondü és brownie kocka tülekedő sundae. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Egyszerű alaprecept, amivel bárki sikerrel készítheti el.',
    metaDescription: 'Forró csokoládéfondü és brownie kocka tülekedő sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-28.png', hasVideo: false,
    keywords: ['hot fudge brownie sundae recept', 'házi sundae recept', 'hot fudge brownie sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 929, title: 'Oreo Kekszes Sundae', slug: 'oreo-kekszes-sundae',
    description: 'Oreo keksz morzsa és csokiszósz össztársítása vaníliás sundae fölé. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. A sundae az önkifejezés helye: rakj rá mindent, ami jónak tűnik.',
    metaDescription: 'Oreo keksz morzsa és csokiszósz össztársítása vaníliás sundae fölé. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['oreo kekszes sundae recept', 'házi sundae recept', 'oreo kekszes sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 930, title: 'Fekete Erdő Sundae', slug: 'fekete-erdo-sundae',
    description: 'Meggyszósz, tejszín és étcsokoládé reszelék fekete erdei sundae. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető. A sundae az önkifejezés helye: rakj rá mindent, ami jónak tűnik.',
    metaDescription: 'Meggyszósz, tejszín és étcsokoládé reszelék fekete erdei sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['fekete erdo sundae recept', 'házi sundae recept', 'fekete erdő sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 931, title: 'Peanut Butter Csokis Sundae', slug: 'peanut-butter-csokis-sundae',
    description: 'Meleg mogyoróvaj és csokoládészósz keverékben úszó krémes sundae. Mindössze 20 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Meleg mogyoróvaj és csokoládészósz keverékben úszó krémes sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-31.png', hasVideo: true,
    keywords: ['peanut butter csokis sundae recept', 'házi sundae recept', 'peanut butter csokis sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 932, title: 'Maple Syrup Bacon Sundae', slug: 'maple-syrup-bacon-sundae',
    description: 'Juharszirup és sült bacon merész, édes-sós felnőtt sundae. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Öntet, ropogós, hab — a sundae-nak nincs szabálya, csak jó ízlése.',
    metaDescription: 'Juharszirup és sült bacon merész, édes-sós felnőtt sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['maple syrup bacon sundae recept', 'házi sundae recept', 'maple syrup bacon sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 933, title: 'Rum Mazsola Sundae', slug: 'rum-mazsola-sundae',
    description: 'Rum áztatású mazsola szószban úszó vaníliás gombóc sundae. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Rum áztatású mazsola szószban úszó vaníliás gombóc sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 4,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['rum mazsola sundae recept', 'házi sundae recept', 'rum mazsola sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 934, title: 'Mézeskalácsos Sundae', slug: 'mezeskalacsos-sundae',
    description: 'Mézeskalács fűszer szósz és tejszínhab karácsonyi hangulatú sundae. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá. Rétegezd tetszés szerint és add meg a végső sundae érintést.',
    metaDescription: 'Mézeskalács fűszer szósz és tejszínhab karácsonyi hangulatú sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['mezeskalacsos sundae recept', 'házi sundae recept', 'mézeskalácsos sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 935, title: 'Nyári Bogyós Sundae', slug: 'nyari-bogyos-sundae',
    description: 'Friss eper, málna és fekete ribizli szóssza frissítő nyári sundae fölé. Mindössze 10 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Friss eper, málna és fekete ribizli szóssza frissítő nyári sundae fölé. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '10 perc', servings: 6,
    image: '/images/recipe-35.png', hasVideo: false,
    keywords: ['nyari bogyos sundae recept', 'házi sundae recept', 'nyári bogyós sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 936, title: 'Tahini Datolyás Sundae', slug: 'tahini-datolyas-sundae',
    description: 'Tahini szezámkrém és datolyaszirup közel-keleti exotikus sundae. Alig 15 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Tahini szezámkrém és datolyaszirup közel-keleti exotikus sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['tahini datolyas sundae recept', 'házi sundae recept', 'tahini datolyás sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 937, title: 'Fehér Csokis Málnás Sundae', slug: 'feher-csokis-malnas-sundae',
    description: 'Fehér csokoládé szósz és friss málna elegáns, rózsaszínes sundae. Alig 20 perc alatt kész — az egyik leggyorsabb fagylalt recept. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Fehér csokoládé szósz és friss málna elegáns, rózsaszínes sundae. — fagyi.com',
    category: 'Sundae', difficulty: 'Könnyű', time: '20 perc', servings: 8,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['feher csokis malnas sundae recept', 'házi sundae recept', 'fehér csokis málnás sundae fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 938, title: 'Fekete Szarvasgombás Fagylalt', slug: 'fekete-szarvasgombas-fagylalt',
    description: 'Périgord fekete szarvasgombával aromásított, vadkrémes prémium fagylalt. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Périgord fekete szarvasgombával aromásított, vadkrémes prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 2,
    image: '/images/recipe-38.png', hasVideo: true,
    keywords: ['fekete szarvasgombas fagylalt recept', 'házi prémium recept', 'fekete szarvasgombás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 939, title: 'Saffron Rózsa Prémium Gelato', slug: 'saffron-rozsa-premium-gelato',
    description: 'Iráni sáfránnyal és rózsa sziruppel készített aranyló prémium gelato. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Iráni sáfránnyal és rózsa sziruppel készített aranyló prémium gelato. — fagyi.com',
    category: 'Prémium', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['saffron rozsa premium gelato recept', 'házi prémium recept', 'saffron rózsa prémium gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 940, title: 'Valrhona Csokoládé Fagylalt', slug: 'valrhona-csokolade-fagylalt',
    description: 'Francia Valrhona 72%-os Grand Cru kakaóból kézműves prémium fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. Befektetés az élménybe: prémium hozzávalók, felejthetetlen íz.',
    metaDescription: 'Francia Valrhona 72%-os Grand Cru kakaóból kézműves prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['valrhona csokolade fagylalt recept', 'házi prémium recept', 'valrhona csokoládé fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 941, title: 'Tonka Babos Tejszínes Fagylalt', slug: 'tonka-babos-tejszines-fagylalt',
    description: 'Egzotikus tonkabab illata és vanília varázsa egy prémium tejszínes alapban. 40 perc a tényleges munka — a várakozás megéri. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
    metaDescription: 'Egzotikus tonkabab illata és vanília varázsa egy prémium tejszínes alapban. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['tonka babos tejszines fagylalt recept', 'házi prémium recept', 'tonka babos tejszínes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 942, title: 'Japán Wagashi Matcha Fagylalt', slug: 'japan-wagashi-matcha-fagylalt',
    description: 'Uji matcha ceremoniális minőségben wagashi édességgel prémium fagylalt. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
    metaDescription: 'Uji matcha ceremoniális minőségben wagashi édességgel prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-42.png', hasVideo: false,
    keywords: ['japan wagashi matcha fagylalt recept', 'házi prémium recept', 'japán wagashi matcha fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 943, title: 'Kopi Luwak Kávés Fagylalt', slug: 'kopi-luwak-kaves-fagylalt',
    description: 'A világ legdrágább kávéjából egyedi, egzotikus, prémium kávéfagylalt. Otthon is elkészíthető, ha követed a lépéseket. Különleges alkalmakra — az az érzés, mintha egy csúcskategóriás cukrászdában lennél.',
    metaDescription: 'A világ legdrágább kávéjából egyedi, egzotikus, prémium kávéfagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['kopi luwak kaves fagylalt recept', 'házi prémium recept', 'kopi luwak kávés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 944, title: 'Kék Jávor Fagylalt', slug: 'kek-javor-fagylalt',
    description: 'Ritka kék jávor lepke virágból nyert természetes kék szín prémium fagylalt. A 40 perc munkafázis után a hűtő elvégzi a többit. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Ritka kék jávor lepke virágból nyert természetes kék szín prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 2,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['kek javor fagylalt recept', 'házi prémium recept', 'kék jávor fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 945, title: 'Perui Öreg Rum Fagylalt', slug: 'perui-oreg-rum-fagylalt',
    description: 'Perui 21 éves rum töményített ízével érlelt prémium felnőtt fagylalt. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Perui 21 éves rum töményített ízével érlelt prémium felnőtt fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-45.png', hasVideo: true,
    keywords: ['perui oreg rum fagylalt recept', 'házi prémium recept', 'perui öreg rum fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 946, title: 'Bergamot Mézga Prémium', slug: 'bergamot-mezga-premium',
    description: 'Kézzel sajtolt calabriai bergamot és virágméz luxus prémium fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. Befektetés az élménybe: prémium hozzávalók, felejthetetlen íz.',
    metaDescription: 'Kézzel sajtolt calabriai bergamot és virágméz luxus prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['bergamot mezga premium recept', 'házi prémium recept', 'bergamot mézga prémium fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 947, title: 'Prémium Fehér Pisztácia Gelato', slug: 'premium-feher-pisztacia-gelato',
    description: 'Szicíliai Bronte 00 minőségű fehér pisztáciából luxus prémium gelato. Némi konyhai tapasztalattal bátran belevághat bárki. Prémium alapanyagokból, cukrászdai technikával — az otthoni luxus csúcsa.',
    metaDescription: 'Szicíliai Bronte 00 minőségű fehér pisztáciából luxus prémium gelato. — fagyi.com',
    category: 'Prémium', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['premium feher pisztacia gelato recept', 'házi prémium recept', 'prémium fehér pisztácia gelato fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 948, title: 'Kyoto Sakura Fagylalt', slug: 'kyoto-sakura-fagylalt',
    description: 'Japán sóban tartósított cseresznyevirág és matcha prémium sakura fagylalt. Kb. 45 perc munkát igényel, a fagyasztás ideje nem számít bele. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Japán sóban tartósított cseresznyevirág és matcha prémium sakura fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['kyoto sakura fagylalt recept', 'házi prémium recept', 'kyoto sakura fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 949, title: 'Oud Rózsa Prémium Fagylalt', slug: 'oud-rozsa-premium-fagylalt',
    description: 'Arab oud parfüm és damaszkuszi rózsa egzotikus luxus prémium fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. Befektetés az élménybe: prémium hozzávalók, felejthetetlen íz.',
    metaDescription: 'Arab oud parfüm és damaszkuszi rózsa egzotikus luxus prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-4.png', hasVideo: false,
    keywords: ['oud rozsa premium fagylalt recept', 'házi prémium recept', 'oud rózsa prémium fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 950, title: 'Madagaszkári Vanília Prémium', slug: 'madagaszkari-vanilia-premium',
    description: 'Madagaszkári 3 éves szárított bourbon vanília rúddal kézműves prémium fagylalt. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez. Prémium alapanyagokból, cukrászdai technikával — az otthoni luxus csúcsa.',
    metaDescription: 'Madagaszkári 3 éves szárított bourbon vanília rúddal kézműves prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 2,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['madagaszkari vanilia premium recept', 'házi prémium recept', 'madagaszkári vanília prémium fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 951, title: 'Prémium Kék Spirulina Fagylalt', slug: 'premium-kek-spirulina-fagylalt',
    description: 'Kék spirulina superfood természetes kék festékkel vibráns prémium fagylalt. 30 perc a tényleges munka — a várakozás megéri. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Kék spirulina superfood természetes kék festékkel vibráns prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['premium kek spirulina fagylalt recept', 'házi prémium recept', 'prémium kék spirulina fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 952, title: 'Vintage Armagnac Szilvas Fagylalt', slug: 'vintage-armagnac-szilvas-fagylalt',
    description: 'Gascogne-i vintage Armagnac és szilva elegáns felnőtt prémium fagylalt. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
    metaDescription: 'Gascogne-i vintage Armagnac és szilva elegáns felnőtt prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '60 perc', servings: 4,
    image: '/images/recipe-7.png', hasVideo: true,
    keywords: ['vintage armagnac szilvas fagylalt recept', 'házi prémium recept', 'vintage armagnac szilvas fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 953, title: 'Prémium Makadám Kókuszos', slug: 'premium-makadam-kokuszos',
    description: 'Hawaii makadámdió és Tahiti kókusz premium trópusi luxus fagylalt. A 40 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
    metaDescription: 'Hawaii makadámdió és Tahiti kókusz premium trópusi luxus fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['premium makadam kokuszos recept', 'házi prémium recept', 'prémium makadám kókuszos fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 954, title: 'Manuka Mézés Prémium Fagylalt', slug: 'manuka-mezes-premium-fagylalt',
    description: 'Új-zélandi UMF 16+ manuka méz egyedi antibakteriális prémium fagylalt. A 45 perc munkafázis után a hűtő elvégzi a többit. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
    metaDescription: 'Új-zélandi UMF 16+ manuka méz egyedi antibakteriális prémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Haladó', time: '45 perc', servings: 6,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['manuka mezes premium fagylalt recept', 'házi prémium recept', 'manuka mézés prémium fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 955, title: 'Prémium Truffle Eper Balzsamecet', slug: 'premium-truffle-eper-balzsamecet',
    description: 'Modénai balzsamecet, friss eper és fehér szarvasgomba luxusprémium fagylalt. Némi konyhai tapasztalattal bátran belevághat bárki. Különleges alkalmakra — az az érzés, mintha egy csúcskategóriás cukrászdában lennél.',
    metaDescription: 'Modénai balzsamecet, friss eper és fehér szarvasgomba luxusprémium fagylalt. — fagyi.com',
    category: 'Prémium', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-10.png', hasVideo: false,
    keywords: ['premium truffle eper balzsamecet recept', 'házi prémium recept', 'prémium truffle eper balzsamecet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 956, title: 'Whisky Karamellos Fagylalt', slug: 'whisky-karamellos-fagylalt',
    description: 'Skót single malt whisky és karamellizált cukor elegáns felnőtt fagylalt. Alig 10 perc alatt kész — az egyik leggyorsabb fagylalt recept. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Skót single malt whisky és karamellizált cukor elegáns felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-11.png', hasVideo: false,
    keywords: ['whisky karamellos fagylalt recept', 'házi alkoholos recept', 'whisky karamellos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 957, title: 'Limoncello Sorbet', slug: 'limoncello-sorbet',
    description: 'Szicíliai citromból és Limoncello likőrből frissítő olasz aperitif sorbet. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Szicíliai citromból és Limoncello likőrből frissítő olasz aperitif sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-12.png', hasVideo: false,
    keywords: ['limoncello sorbet recept', 'házi alkoholos recept', 'limoncello sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 958, title: 'Baileys Ír Krém Fagylalt', slug: 'baileys-ir-krem-fagylalt',
    description: 'Baileys Irish Cream likőr és tejszín krémes ír karakterű felnőtt fagylalt. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
    metaDescription: 'Baileys Irish Cream likőr és tejszín krémes ír karakterű felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-13.png', hasVideo: false,
    keywords: ['baileys ir krem fagylalt recept', 'házi alkoholos recept', 'baileys ír krém fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 959, title: 'Negroni Koktél Sorbet', slug: 'negroni-koktel-sorbet',
    description: 'Negroni koktél összetevőiből: Campari, gin és vermut elegáns sorbet. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Az alkohol nem csak ízesít, hanem a textúrát is lágyabbá teszi.',
    metaDescription: 'Negroni koktél összetevőiből: Campari, gin és vermut elegáns sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-14.png', hasVideo: true,
    keywords: ['negroni koktel sorbet recept', 'házi alkoholos recept', 'negroni koktél sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 960, title: 'Tokaji Aszú Parfé', slug: 'tokaji-aszu-parfe',
    description: 'Világhírű Tokaji aszú botrytis borral aromásított elegáns parfé. Egyszerű alaprecept, amivel bárki sikerrel készítheti el. Az alkohol nem csak ízesít, hanem a textúrát is lágyabbá teszi.',
    metaDescription: 'Világhírű Tokaji aszú botrytis borral aromásított elegáns parfé. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-15.png', hasVideo: false,
    keywords: ['tokaji aszu parfe recept', 'házi alkoholos recept', 'tokaji aszú parfé fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 961, title: 'Rum Punch Trópusi Fagylalt', slug: 'rum-punch-tropusi-fagylalt',
    description: 'Karib rum punch — rum, citrus és gyömbér trópusi felnőtt fagylalt. 35 perc a tényleges munka — a várakozás megéri. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Karib rum punch — rum, citrus és gyömbér trópusi felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-16.png', hasVideo: false,
    keywords: ['rum punch tropusi fagylalt recept', 'házi alkoholos recept', 'rum punch trópusi fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 962, title: 'Amaretto Meggy Fagylalt', slug: 'amaretto-meggy-fagylalt',
    description: 'Olasz mandula-amaretto likőr és koktél meggy elegáns felnőtt fagylalt. Mindössze 10 perc alatt az asztalon van. Gyorsan és könnyen elkészíthető, külön eszköz sem kell hozzá.',
    metaDescription: 'Olasz mandula-amaretto likőr és koktél meggy elegáns felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-17.png', hasVideo: false,
    keywords: ['amaretto meggy fagylalt recept', 'házi alkoholos recept', 'amaretto meggy fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 963, title: 'Champagne Eper Sorbet', slug: 'champagne-eper-sorbet',
    description: 'Pezsgő és friss eper elegáns, ünnepi felnőtt sorbet. A 30 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Pezsgő és friss eper elegáns, ünnepi felnőtt sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-18.png', hasVideo: false,
    keywords: ['champagne eper sorbet recept', 'házi alkoholos recept', 'champagne eper sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 964, title: 'Aszúboros Körte Fagylalt', slug: 'aszuboros-korte-fagylalt',
    description: 'Érett körte és Tokaji Furmint desszertbor elegáns felnőtt fagylalt. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott. Felnőtt desszert vacsorák utánra: elegáns, komplex, meglepő.',
    metaDescription: 'Érett körte és Tokaji Furmint desszertbor elegáns felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-19.png', hasVideo: false,
    keywords: ['aszuboros korte fagylalt recept', 'házi alkoholos recept', 'aszúboros körte fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 965, title: 'Malibu Kókusz Ananász Fagylalt', slug: 'malibu-kokusz-ananasz-fagylalt',
    description: 'Malibu kókuszrum és ananász trópusi sorbet nyaralós hangulatban. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Malibu kókuszrum és ananász trópusi sorbet nyaralós hangulatban. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-20.png', hasVideo: false,
    keywords: ['malibu kokusz ananasz fagylalt recept', 'házi alkoholos recept', 'malibu kókusz ananász fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 966, title: 'Aperol Spritz Granita', slug: 'aperol-spritz-granita',
    description: 'Aperol, Prosecco és narancs az olasz aperitif hangulatú granita-ban. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod. Csak felnőtteknek — az alkohol finoman, de határozottan jelen van az ízben.',
    metaDescription: 'Aperol, Prosecco és narancs az olasz aperitif hangulatú granita-ban. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-21.png', hasVideo: true,
    keywords: ['aperol spritz granita recept', 'házi alkoholos recept', 'aperol spritz granita fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 967, title: 'Kalúa Kávés Fagylalt', slug: 'kalua-kaves-fagylalt',
    description: 'Mexikói kávé-rum Kahlúa likőr és espresso intenzív felnőtt fagylalt. Egy kis előkészítést igényel, de az eredmény minden percet megér. Kizárólag 18 éven felülieknek ajánlott — de annál inkább!',
    metaDescription: 'Mexikói kávé-rum Kahlúa likőr és espresso intenzív felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-22.png', hasVideo: false,
    keywords: ['kalua kaves fagylalt recept', 'házi alkoholos recept', 'kalúa kávés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 968, title: 'Bourbon Peach Cobbler Fagylalt', slug: 'bourbon-peach-cobbler-fagylalt',
    description: 'Kentucky bourbon és érett őszibarack délies, gazdag felnőtt fagylalt. Mindössze 10 perc alatt az asztalon van. Fagylaltgép sem szükséges — néhány perc munka után a hűtőre bízhatod.',
    metaDescription: 'Kentucky bourbon és érett őszibarack délies, gazdag felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '10 perc', servings: 2,
    image: '/images/recipe-23.png', hasVideo: false,
    keywords: ['bourbon peach cobbler fagylalt recept', 'házi alkoholos recept', 'bourbon peach cobbler fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 969, title: 'Proseccós Elderflower Sorbet', slug: 'proseccos-elderflower-sorbet',
    description: 'Olasz Prosecco és bodzavirág szörp elegáns tavaszi felnőtt sorbet. 30 perc a tényleges munka — a várakozás megéri. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Olasz Prosecco és bodzavirág szörp elegáns tavaszi felnőtt sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '30 perc', servings: 4,
    image: '/images/recipe-24.png', hasVideo: false,
    keywords: ['proseccos elderflower sorbet recept', 'házi alkoholos recept', 'proseccós elderflower sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 970, title: 'Grappa Körtés Fagylalt', slug: 'grappa-kortes-fagylalt',
    description: 'Olasz grappa törkölypálinka és érett William körte intenzív felnőtt fagylalt. 20 perc alatt tálalható — a legtürelmesebb vendég sem kell, hogy várjon. Minimális munka, maximális élmény — a konyhában járatlanabbaknak is ajánlott.',
    metaDescription: 'Olasz grappa törkölypálinka és érett William körte intenzív felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '20 perc', servings: 4,
    image: '/images/recipe-25.png', hasVideo: false,
    keywords: ['grappa kortes fagylalt recept', 'házi alkoholos recept', 'grappa körtés fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 971, title: 'Pisco Sour Sorbet', slug: 'pisco-sour-sorbet',
    description: 'Perui-chilei Pisco és lime national cocktail ihletésű dél-amerikai sorbet. 25 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Perui-chilei Pisco és lime national cocktail ihletésű dél-amerikai sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '25 perc', servings: 6,
    image: '/images/recipe-26.png', hasVideo: false,
    keywords: ['pisco sour sorbet recept', 'házi alkoholos recept', 'pisco sour sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 972, title: 'Rye Whiskey Mézeses Fagylalt', slug: 'rye-whiskey-mezeses-fagylalt',
    description: 'Rozsból desztillált rye whiskey és vidéki méz felnőtt fagylalt. Mindössze 15 perc alatt az asztalon van. Kezdőknek is tökéletes, alig néhány hozzávalóval elkészíthető.',
    metaDescription: 'Rozsból desztillált rye whiskey és vidéki méz felnőtt fagylalt. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Könnyű', time: '15 perc', servings: 6,
    image: '/images/recipe-27.png', hasVideo: false,
    keywords: ['rye whiskey mezeses fagylalt recept', 'házi alkoholos recept', 'rye whiskey mézeses fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 973, title: 'Absinthe Mentás Sorbet', slug: 'absinthe-mentas-sorbet',
    description: 'Absinthe és friss menta abszint hangulatú, intenzív felnőtt zöld sorbet. 35 perc a tényleges munka — a várakozás megéri. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Absinthe és friss menta abszint hangulatú, intenzív felnőtt zöld sorbet. — fagyi.com',
    category: 'Alkoholos', difficulty: 'Közepes', time: '35 perc', servings: 8,
    image: '/images/recipe-28.png', hasVideo: true,
    keywords: ['absinthe mentas sorbet recept', 'házi alkoholos recept', 'absinthe mentás sorbet fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 974, title: 'Cékla Kecskesajtos Fagylalt', slug: 'cekla-kecskesajtos-fagylalt',
    description: 'Pirított cékla és friss kecskesajt különleges, sós-édes pink fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Nem mindennapi fogás — garantáltan emlékezetes desszert.',
    metaDescription: 'Pirított cékla és friss kecskesajt különleges, sós-édes pink fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-29.png', hasVideo: false,
    keywords: ['cekla kecskesajtos fagylalt recept', 'házi különleges recept', 'cékla kecskesajtos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 975, title: 'Kurkumás Aranyfagylalt', slug: 'kurkumas-aranyfagylalt',
    description: 'Golden milk ihletésű kurkuma, gyömbér és fekete bors krémes fagylalt. A 45 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
    metaDescription: 'Golden milk ihletésű kurkuma, gyömbér és fekete bors krémes fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-30.png', hasVideo: false,
    keywords: ['kurkumas aranyfagylalt recept', 'házi különleges recept', 'kurkumás aranyfagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 976, title: 'Miso Karamelles Fagylalt', slug: 'miso-karamelles-fagylalt',
    description: 'Japán fehér miso és karamell umami-édes különleges japán fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. Merész ízpárosítás, ami először meglephet, majd rabul ejt.',
    metaDescription: 'Japán fehér miso és karamell umami-édes különleges japán fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-31.png', hasVideo: false,
    keywords: ['miso karamelles fagylalt recept', 'házi különleges recept', 'miso karamelles fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 977, title: 'Japán Nori Fagylalt', slug: 'japan-nori-fagylalt',
    description: 'Pirított nori tengeri moszat és szezám tengeri hangulatú különleges fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Nem mindennapi fogás — garantáltan emlékezetes desszert.',
    metaDescription: 'Pirított nori tengeri moszat és szezám tengeri hangulatú különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-32.png', hasVideo: false,
    keywords: ['japan nori fagylalt recept', 'házi különleges recept', 'japán nori fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 978, title: 'Fokhagymás Mézes Fagylalt', slug: 'fokhagymas-mezes-fagylalt',
    description: 'Karamellizált fokhagyma és méz merész különleges sós-édes fagylalt. 30 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Karamellizált fokhagyma és méz merész különleges sós-édes fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-33.png', hasVideo: false,
    keywords: ['fokhagymas mezes fagylalt recept', 'házi különleges recept', 'fokhagymás mézes fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 979, title: 'Csilipaprikás Csokoládé Fagylalt', slug: 'csilipaprikas-csokolade-fagylalt',
    description: 'Mexikói mole ihletésű chili és csokoládé csípős-keserű különleges fagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Különleges alkalmakra, bátor ízkísérletezőknek.',
    metaDescription: 'Mexikói mole ihletésű chili és csokoládé csípős-keserű különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-34.png', hasVideo: false,
    keywords: ['csilipaprikas csokolade fagylalt recept', 'házi különleges recept', 'csilipaprikás csokoládé fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 980, title: 'Zöld Borsós Borsos Fagylalt', slug: 'zold-borsos-borsos-fagylalt',
    description: 'Friss zöldborsó édessége és citrusos bors íze sós különleges fagylalt. 25 perc a tényleges munka — a várakozás megéri. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Friss zöldborsó édessége és citrusos bors íze sós különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-35.png', hasVideo: true,
    keywords: ['zold borsos borsos fagylalt recept', 'házi különleges recept', 'zöld borsós borsos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 981, title: 'Wasabi Gyömbéres Fagylalt', slug: 'wasabi-gyomberes-fagylalt',
    description: 'Japán wasabi csípőssége és gyömbér frissessége különleges ázsiai fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. A megszokottól eltérő, de annál izgalmasabb — érdemes kipróbálni.',
    metaDescription: 'Japán wasabi csípőssége és gyömbér frissessége különleges ázsiai fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-36.png', hasVideo: false,
    keywords: ['wasabi gyomberes fagylalt recept', 'házi különleges recept', 'wasabi gyömbéres fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 982, title: 'Szardellás Karamellos Fagylalt', slug: 'szardellas-karamellos-fagylalt',
    description: 'Szardella szója és karamel umami-édes különleges, meglepő fagylalt. Otthon is elkészíthető, ha követed a lépéseket. Nem mindennapi fogás — garantáltan emlékezetes desszert.',
    metaDescription: 'Szardella szója és karamel umami-édes különleges, meglepő fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-37.png', hasVideo: false,
    keywords: ['szardellas karamellos fagylalt recept', 'házi különleges recept', 'szardellás karamellos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 983, title: 'Sör Mustáros Fagylalt', slug: 'sor-mustaros-fagylalt',
    description: 'Kraftsör komlós keserűsége és mézes mustár sós különleges fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. Különleges alkalmakra, bátor ízkísérletezőknek.',
    metaDescription: 'Kraftsör komlós keserűsége és mézes mustár sós különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-38.png', hasVideo: false,
    keywords: ['sor mustaros fagylalt recept', 'házi különleges recept', 'sör mustáros fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 984, title: 'Kapros Uborkás Fagylalt', slug: 'kapros-uborkas-fagylalt',
    description: 'Friss kapor és uborka vizes-savanykás sós különleges nyári fagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni.',
    metaDescription: 'Friss kapor és uborka vizes-savanykás sós különleges nyári fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-39.png', hasVideo: false,
    keywords: ['kapros uborkas fagylalt recept', 'házi különleges recept', 'kapros uborkás fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 985, title: 'Füstölt Sós Karamelles Fagylalt', slug: 'fustolt-sos-karamelles-fagylalt',
    description: 'Mesquite füstös aroma és sós karamell különleges BBQ stílusú fagylalt. Haladó recept, amellyel professzionális szintű desszertet varázsolhatsz az asztalra. Merész ízpárosítás, ami először meglephet, majd rabul ejt.',
    metaDescription: 'Mesquite füstös aroma és sós karamell különleges BBQ stílusú fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-40.png', hasVideo: false,
    keywords: ['fustolt sos karamelles fagylalt recept', 'házi különleges recept', 'füstölt sós karamelles fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 986, title: 'Olívaolaj Citrusos Fagylalt', slug: 'olivaolaj-citrusos-fagylalt',
    description: 'Extra szűz olívaolaj és friss citrom mediterrán különleges fagylalt. Kb. 25 perc munkát igényel, a fagyasztás ideje nem számít bele. Otthon is elkészíthető, ha követed a lépéseket.',
    metaDescription: 'Extra szűz olívaolaj és friss citrom mediterrán különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-41.png', hasVideo: false,
    keywords: ['olivaolaj citrusos fagylalt recept', 'házi különleges recept', 'olívaolaj citrusos fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 987, title: 'Szezám Halva Fagylalt', slug: 'szezam-halva-fagylalt',
    description: 'Közel-keleti halva szezámkrém mélyíz különleges közel-keleti fagylalt. Több lépésből áll, de a végeredmény cukrászdai minőségű. A megszokottól eltérő, de annál izgalmasabb — érdemes kipróbálni.',
    metaDescription: 'Közel-keleti halva szezámkrém mélyíz különleges közel-keleti fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-42.png', hasVideo: true,
    keywords: ['szezam halva fagylalt recept', 'házi különleges recept', 'szezám halva fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 988, title: 'Riceberry Fekete Rizses Fagylalt', slug: 'riceberry-fekete-rizses-fagylalt',
    description: 'Thai riceberry lila rizs antioxidáns és kókusztej egzotikus különleges fagylalt. Némi konyhai tapasztalattal bátran belevághat bárki. Nem mindennapi fogás — garantáltan emlékezetes desszert.',
    metaDescription: 'Thai riceberry lila rizs antioxidáns és kókusztej egzotikus különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-43.png', hasVideo: false,
    keywords: ['riceberry fekete rizses fagylalt recept', 'házi különleges recept', 'riceberry fekete rizses fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 989, title: 'Fekete Szezám Matcha Fagylalt', slug: 'fekete-szezam-matcha-fagylalt',
    description: 'Japán fekete szezám és uji matcha drámai fekete-zöld különleges fagylalt. Kb. 40 perc munkát igényel, a fagyasztás ideje nem számít bele. Igazi kihívás, de a vendégeid ámulatba ejtő fogás vár a végén.',
    metaDescription: 'Japán fekete szezám és uji matcha drámai fekete-zöld különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-44.png', hasVideo: false,
    keywords: ['fekete szezam matcha fagylalt recept', 'házi különleges recept', 'fekete szezám matcha fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 990, title: 'Pitaya Sárkánygyümölcses Fagylalt', slug: 'pitaya-sarkanygyumolcses-fagylalt',
    description: 'Pitaya/sárkánygyümölcs élénkrózsaszín különleges trópusi fagylalt. A 30 perc munkafázis után a hűtő elvégzi a többit. Némi konyhai tapasztalattal bátran belevághat bárki.',
    metaDescription: 'Pitaya/sárkánygyümölcs élénkrózsaszín különleges trópusi fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-45.png', hasVideo: false,
    keywords: ['pitaya sarkanygyumolcses fagylalt recept', 'házi különleges recept', 'pitaya sárkánygyümölcses fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 991, title: 'Taro Gyökér Lila Fagylalt', slug: 'taro-gyoker-lila-fagylalt',
    description: 'Ázsiai taro gyökér lilás, krémes, különleges édes-enyhén sós fagylalt. Időigényesebb recept, de a 60 perc munkafázis eredménye prémium minőségű desszert. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Ázsiai taro gyökér lilás, krémes, különleges édes-enyhén sós fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-1.png', hasVideo: false,
    keywords: ['taro gyoker lila fagylalt recept', 'házi különleges recept', 'taro gyökér lila fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 992, title: 'Perzsa Rózsa Kardamom Fagylalt', slug: 'perzsa-rozsa-kardamom-fagylalt',
    description: 'Damaszkuszi rózsa és kardamom iráni különleges keleti fagylalt. A 25 perc munkafázis után a hűtő elvégzi a többit. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Damaszkuszi rózsa és kardamom iráni különleges keleti fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-2.png', hasVideo: false,
    keywords: ['perzsa rozsa kardamom fagylalt recept', 'házi különleges recept', 'perzsa rózsa kardamom fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 993, title: 'Koreai Wormwood Fagylalt', slug: 'koreai-wormwood-fagylalt',
    description: 'Koreai mugwort üröm különleges zöld, enyhén keserű ázsiai fagylalt. 45 perc a tényleges munka — a várakozás megéri. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval.',
    metaDescription: 'Koreai mugwort üröm különleges zöld, enyhén keserű ázsiai fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-3.png', hasVideo: false,
    keywords: ['koreai wormwood fagylalt recept', 'házi különleges recept', 'koreai wormwood fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 994, title: 'Lavendel Honey Ricotta Fagylalt', slug: 'lavendel-honey-ricotta-fagylalt',
    description: 'Provence-i levendula, virágméz és ricotta különleges mediterrán fagylalt. Közepes szintű recept, amelyet egy délután alatt gond nélkül el lehet készíteni. A megszokottól eltérő, de annál izgalmasabb — érdemes kipróbálni.',
    metaDescription: 'Provence-i levendula, virágméz és ricotta különleges mediterrán fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '35 perc', servings: 4,
    image: '/images/recipe-4.png', hasVideo: true,
    keywords: ['lavendel honey ricotta fagylalt recept', 'házi különleges recept', 'lavendel honey ricotta fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 995, title: 'Égett Vajkaramell Fagylalt', slug: 'egett-vajkaramell-fagylalt',
    description: 'Barnított vajból és barna cukorból mélyen karamellizált különleges fagylalt. A 40 perc munkafázis után a hűtő elvégzi a többit. Több lépésből áll, de a végeredmény cukrászdai minőségű.',
    metaDescription: 'Barnított vajból és barna cukorból mélyen karamellizált különleges fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '40 perc', servings: 6,
    image: '/images/recipe-5.png', hasVideo: false,
    keywords: ['egett vajkaramell fagylalt recept', 'házi különleges recept', 'égett vajkaramell fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 996, title: 'Marokkói Ras el Hanout Fagylalt', slug: 'marokkoi-ras-el-hanout-fagylalt',
    description: 'Ras el hanout marokkói fűszerkeverékkel különleges észak-afrikai fagylalt. Kb. 30 perc munkát igényel, a fagyasztás ideje nem számít bele. Nem bonyolult, csak türelem kell — és az ízek magukért beszélnek.',
    metaDescription: 'Ras el hanout marokkói fűszerkeverékkel különleges észak-afrikai fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '30 perc', servings: 6,
    image: '/images/recipe-6.png', hasVideo: false,
    keywords: ['marokkoi ras el hanout fagylalt recept', 'házi különleges recept', 'marokkói ras el hanout fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 997, title: 'Sáfrányos Rózs Iráni Fagylalt', slug: 'safranyos-rozs-irani-fagylalt',
    description: 'Iráni sáfrány és rózsa sziruplé Bastani-ihletésű különleges közel-keleti fagylalt. A 60 perc előkészítési idő után a türelem biztosan megtérül. Haladóknak ajánlott recept, amely igazán különleges desszertet eredményez.',
    metaDescription: 'Iráni sáfrány és rózsa sziruplé Bastani-ihletésű különleges közel-keleti fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '60 perc', servings: 8,
    image: '/images/recipe-7.png', hasVideo: false,
    keywords: ['safranyos rozs irani fagylalt recept', 'házi különleges recept', 'sáfrányos rózs iráni fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 998, title: 'Cukorgyapot Fagylalt', slug: 'cukorgyapot-fagylalt',
    description: 'Cukorgyapot (cotton candy) ízű kék és rózsaszín különleges gyermeki fagylalt. 25 perc a tényleges munka — a várakozás megéri. Egy kis előkészítést igényel, de az eredmény minden percet megér.',
    metaDescription: 'Cukorgyapot (cotton candy) ízű kék és rózsaszín különleges gyermeki fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Közepes', time: '25 perc', servings: 2,
    image: '/images/recipe-8.png', hasVideo: false,
    keywords: ['cukorgyapot fagylalt recept', 'házi különleges recept', 'cukorgyapot fagylalt fagylalt recept'],
    ingredients: [], steps: []
  },
  {
    id: 999, title: 'Thai Iced Tea Fagylalt', slug: 'thai-iced-tea-fagylalt',
    description: 'Thai jeges tea narancs-fűszeres különleges délkelet-ázsiai krémes fagylalt. Precíz technikát igényel — a befektetett energia megtérül az első kóstolóval. Különleges alkalmakra, bátor ízkísérletezőknek.',
    metaDescription: 'Thai jeges tea narancs-fűszeres különleges délkelet-ázsiai krémes fagylalt. — fagyi.com',
    category: 'Különleges', difficulty: 'Haladó', time: '45 perc', servings: 4,
    image: '/images/recipe-9.png', hasVideo: false,
    keywords: ['thai iced tea fagylalt recept', 'házi különleges recept', 'thai iced tea fagylalt fagylalt recept'],
    ingredients: [], steps: []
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
