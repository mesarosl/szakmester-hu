import { useState, useEffect } from "react";
import { useSeo } from "@/hooks/useSeo";
import { Search, Clock, ChevronRight, BookOpen, TrendingUp, X, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AdBanner } from "@/components/home/AdBanner";
import { FloatingAd } from "@/components/home/FloatingAd";
import { Link } from "wouter";
import { ShareButtons } from "@/components/shared/ShareButtons";

const CATEGORIES = [
  { label: "Villanyszerelés", emoji: "⚡" },
  { label: "Vízszerelés", emoji: "🚿" },
  { label: "Festés-mázolás", emoji: "🖌️" },
  { label: "Kőműves munkák", emoji: "🧱" },
  { label: "Ács-tetőfedés", emoji: "🏠" },
  { label: "Gázszerelés", emoji: "🔥" },
  { label: "Klíma & Hűtés", emoji: "❄️" },
  { label: "Napelem", emoji: "☀️" },
  { label: "Burkolás-csempézés", emoji: "🪟" },
  { label: "Asztalos", emoji: "🪑" },
  { label: "Lakatos", emoji: "🔒" },
  { label: "Gipszkarton", emoji: "🏗️" },
  { label: "Vakolás-glettelés", emoji: "🧱" },
  { label: "Medence", emoji: "🏊" },
  { label: "Kárpitos", emoji: "🛋️" },
  { label: "Autójavítás", emoji: "🚗" },
  { label: "Kertészet", emoji: "🌿" },
  { label: "Takarítás", emoji: "🧹" },
  { label: "Videó & Marketing", emoji: "🎬" },
];

type ArticleSection = {
  type: "paragraph" | "heading" | "image" | "list" | "tip";
  content?: string;
  items?: string[];
  src?: string;
  caption?: string;
};

type Article = {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  emoji: string;
  featured: boolean;
  img: string;
  color: string;
  body: ArticleSection[];
};

const ARTICLES: Article[] = [
  {
    id: 1,
    title: "Hogyan válasszunk megbízható villanyszerelőt?",
    excerpt: "A villanyszerelő kiválasztásánál az engedélyeken kívül figyeljen a referenciákra és a biztosításra is. Mutatjuk a legfontosabb szempontokat!",
    category: "Villanyszerelés",
    readTime: "5 perc",
    date: "2024. május 12.",
    emoji: "⚡",
    featured: true,
    img: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-500 to-amber-400",
    body: [
      { type: "paragraph", content: "Egy megbízhatatlan villanyszerelő nemcsak pénzébe, de akár az otthona biztonságába is kerülhet. A tűzesetek közel 30%-a elektromos hibára vezethető vissza — ezért különösen fontos, hogy a megfelelő szakembert válassza." },
      { type: "heading", content: "1. Ellenőrizze az engedélyeket" },
      { type: "paragraph", content: "Minden villanyszerelőnek rendelkeznie kell érvényes elektromos kivitelezői engedéllyel (MV-OVIT minősítés vagy azzal egyenértékű). Kérje el a bizonyítványt és ellenőrizze az érvényességét — ezt egy percen belül megteheti a Magyar Villamos Művek honlapján." },
      { type: "image", src: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80", caption: "A szakember mindig mutassa meg az érvényes engedélyeit" },
      { type: "heading", content: "2. Kérjen részletes árajánlatot" },
      { type: "paragraph", content: "A megbízható szakember soha nem adja meg az árat fejből, anélkül hogy felmérte volna a feladatot. Egy alapos helyszíni szemle után kapja az ajánlatot, ami tartalmazza az anyagköltséget és a munkadíjat külön-külön." },
      { type: "list", items: [
        "Az ajánlat tartalmazza az összes anyag tételes listáját",
        "Legyen benne a garancia időtartama (min. 1 év)",
        "Szerepeljen a munka várható időtartama",
        "Mindig kérjen számlát az elvégzett munkáról",
      ]},
      { type: "tip", content: "💡 Profi tipp: Kérjen legalább 3 árajánlatot! Az átlagos ártól jelentősen eltérő (túl olcsó vagy túl drága) ajánlatoknál érdemes alaposabban utánajárni." },
      { type: "heading", content: "3. Nézze meg a referenciákat" },
      { type: "paragraph", content: "A Szakmester.hu profilján minden mesternek megtekinthetők az ügyfél-értékelések és a referenciafotók. Ne hagyja ki ezt a lépést — az elvégzett munkák képei sokat elárulnak a szakmai minőségről." },
      { type: "image", src: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80", caption: "A referenciafotók segítenek megítélni a szakmai minőséget" },
      { type: "heading", content: "4. Biztosítás és felelősség" },
      { type: "paragraph", content: "Minden komolyabb villanyszerelőnek rendelkeznie kell szakmai felelősségbiztosítással. Ha a munka során kár keletkezik (pl. hibás bekötés miatt rövidzárlat), a biztosítás fedezi a helyreállítás költségét. Ennek hiányában Ön viseli a kockázatot." },
    ],
  },
  {
    id: 2,
    title: "5 jel, hogy a csap cseréjén túl nagyobb problémája van",
    excerpt: "Ha a csap cseréje után sem szűnik meg a nyomásesés, érdemes az egész vízrendszert átvizsgálni.",
    category: "Vízszerelés",
    readTime: "4 perc",
    date: "2024. május 8.",
    emoji: "🚿",
    featured: false,
    img: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-500 to-cyan-400",
    body: [
      { type: "paragraph", content: "A csepegő csap kínzó hang, és naponta több liter vizet pazarol el. Sokan azt gondolják, hogy egyszerűen ki kell cserélni a tömítésgumit — de ez csak az esetek felében jelent megoldást." },
      { type: "heading", content: "Mikor nem elég a csapcsere?" },
      { type: "image", src: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80", caption: "A nyomásesés a csövekben rejtőző problémára utal" },
      { type: "list", items: [
        "Csere után is folytatódik a csepegés: a csővezeték sérült vagy korrodeált",
        "Nyomásesés minden csapnál: a fővezeték vagy a nyomáscsökkentő meghibásodott",
        "Barnás vagy rozsdás víz: a csövek belső korróziója",
        "Vízszag (kénes illat): a bojler anode rudja kimerült",
        "Nyikorgó csövek: légbuborék a vízrendszerben, ritkán súlyos, de zavaró",
      ]},
      { type: "tip", content: "💡 Gyors teszt: Zárja el az összes csapot, és figyelje a vízórát 30 percig. Ha a mutató mozdul, valahol szivárgás van a rendszerben." },
      { type: "heading", content: "Mit tegyen, ha szivárgást észlel?" },
      { type: "paragraph", content: "Azonnal zárja el a főcsapot, és hívjon vízszerelőt. Ne várjon, mert egy kis szivárgás heteken belül komoly penészedési és statikai problémát okozhat a falakban." },
    ],
  },
  {
    id: 3,
    title: "Festés előtt: minden amit tudni kell az alapozásról",
    excerpt: "A jó festés titka az alapozás. Nézze meg, mikor és mivel érdemes alapozni különböző felületeken.",
    category: "Festés-mázolás",
    readTime: "6 perc",
    date: "2024. május 3.",
    emoji: "🖌️",
    featured: true,
    img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=80",
    color: "from-purple-500 to-violet-400",
    body: [
      { type: "paragraph", content: "Az alapozás az a lépés, amelyet a legtöbb házilagos festő kihagy — és amelynek hiánya miatt a festék 2-3 éven belül leválik, felhólyagzik vagy foltos marad. Egy jól előkészített falra felvitt festék könnyen 10-15 évig tart." },
      { type: "heading", content: "Mikor kell alapozni?" },
      { type: "list", items: [
        "Új vakolat: mindig alapozni kell, a vakolat szívja el a festék kötőanyagát",
        "Gipszkarton: kötelező az alapozás, különben a papír felszívja az első réteget",
        "Erősen szívó régi fal: ha az ecset nyomán a fal azonnal matt lesz, alapozzon",
        "Sötétből világosra: a pigmentalap megkönnyíti a fedést",
        "Penészes fal után: gombaölős alapozó kötelező a visszatérés megakadályozásához",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=900&q=80", caption: "Az alapozó réteg egyenletes felületet biztosít a végső festéknek" },
      { type: "heading", content: "Melyik alapozót válassza?" },
      { type: "paragraph", content: "Beltéri, száraz falakhoz vizes (diszperziós) alapozó elegendő. Nedves helyiségekhez (fürdőszoba, konyha) szilikonos vagy epoxigyanta alapú terméket válasszon. Gipszkartonhoz speciális gipszkarton-alapozó létezik." },
      { type: "tip", content: "💡 Profi tipp: Az alapozót mindig hígítsa 10-15%-kal vízzel! Az így hígított anyag mélyebbre hatol a falba, és jobban köt." },
      { type: "image", src: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80", caption: "Megfelelő előkészítéssel a festés eredménye profi minőségű lesz" },
    ],
  },
  {
    id: 4,
    title: "Repedések a falon: mikor kell aggódni?",
    excerpt: "Nem minden repedés jelent statikai problémát. Mutatjuk, melyik az, amin érdemes dolgozni és mikor kell szakembert hívni.",
    category: "Kőműves munkák",
    readTime: "7 perc",
    date: "2024. április 28.",
    emoji: "🧱",
    featured: false,
    img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-600 to-slate-500",
    body: [
      { type: "paragraph", content: "A falon megjelenő repedések sokakat megijesztenek — de a valóságban a repedések többsége ártalmatlan zsugorodási, hőtágulási vagy vakolat-öregedési jelenség. A kulcs az, hogy meg tudjuk különböztetni a veszélyeset az ártatlantól." },
      { type: "heading", content: "Ártalmatlan repedések (nem kell azonnal cselekedni)" },
      { type: "list", items: [
        "Hajszálrepedések a festéken: a festékréteg száradásakor keletkező mikrorepedések",
        "Függőleges repedés az ajtókeret mentén: a vakolat és a tok különböző mértékben tágul",
        "Vízszintes repedés közvetlenül a padló felett: alapozási zsugorodás",
        "Szimmetrikus, egyenletes, 1-2 mm-nél kisebb repedések: normál mozgás",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80", caption: "Az átlós, egyenlőtlen repedések statikai vizsgálatot igényelhetnek" },
      { type: "heading", content: "Veszélyes repedések (azonnal hívjon szakembert!)" },
      { type: "list", items: [
        "Átlós, 45 fokos repedések az ablak- és ajtósarkoknál: alapozási süllyedés",
        "Folyamatosan növekvő repedések: aktív mozgás a szerkezetben",
        "3 mm-nél szélesebb, mély repedések: szerkezeti sérülés valószínű",
        "Repedések a teherhordó falakon: azonnali statikai vizsgálat szükséges",
        "Nedves folttal kísért repedés: vízbehatolás a szerkezeti elemekbe",
      ]},
      { type: "tip", content: "🚨 Fontos: Ha nem biztos benne, ragasszon egy darab papírcsíkot a repedés keresztben. Ha 2-4 héten belül elszakad, a repedés aktívan növekszik — azonnal hívjon statikust." },
    ],
  },
  {
    id: 5,
    title: "Tetőfelújítás előtt: ellenőrző lista szakértőktől",
    excerpt: "Mielőtt az ácsmesternek szólna, ezeket nézze át saját maga is! Időt és pénzt spórolhat meg.",
    category: "Ács-tetőfedés",
    readTime: "8 perc",
    date: "2024. április 20.",
    emoji: "🏠",
    featured: false,
    img: "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?auto=format&fit=crop&w=1200&q=80",
    color: "from-red-500 to-rose-400",
    body: [
      { type: "paragraph", content: "A tető az otthon legfontosabb védelmi vonala. Egy kis szivárgás heteken belül komoly károkat okozhat a szerkezetben, a szigetelésben és a belső terekben. Mielőtt drága szakembert hívna, ezt a listát érdemes átvenni." },
      { type: "heading", content: "Amit saját maga is ellenőrizhet" },
      { type: "image", src: "https://images.unsplash.com/photo-1544984243-ec57ea16fe25?auto=format&fit=crop&w=900&q=80", caption: "A tetőt érdemes évente legalább egyszer szemrevételezni" },
      { type: "list", items: [
        "Cserepek: törött, hiányzó vagy elmozdult darabok (binokulárissal a kertből is látható)",
        "Gerincek és élek: az ott lévő habarcs megrepedhet, kieshet",
        "Ereszcsatornák: dugulás, leválás, szögből kikezdett rögzítők",
        "Padlástér belülről: fénysávok (nappal!), nedvesség a tetődeszkákon, penészszag",
        "Kémény körüli ólomlemez-illesztések: ezek a leggyakoribb szivárgási pontok",
      ]},
      { type: "heading", content: "Mikor kell azonnal cselekedni?" },
      { type: "paragraph", content: "Ha a padlástérben nedves foltot vagy penészt talál, ne halassza a szakember hívását. Az átázott tetőszerkezet fa elemei néhány hónap alatt rothadásnak indulhatnak, és az egész tető cseréje tízszer többe kerül, mint egy korai beavatkozás." },
      { type: "tip", content: "💡 Évente egyszer, tavasszal végezze el ezt az ellenőrzést — a téli igénybevétel utáni állapot a legszemléletesebb." },
    ],
  },
  {
    id: 6,
    title: "Autójavítás: mit csinálhat saját maga és mit bízzon szakemberre?",
    excerpt: "Kerékcsere, olajcsere – ezeket még megpróbálhatja. De az ABS és a fékrendszer már nem az Ön asztala.",
    category: "Autójavítás",
    readTime: "5 perc",
    date: "2024. április 15.",
    emoji: "🚗",
    featured: true,
    img: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-600 to-cyan-500",
    body: [
      { type: "paragraph", content: "A modern autók egyre összetettebbek, és bár a YouTube tele van \"csináld magad\" videókkal, fontos tudni, hol van a határ az amatőr barkácsolás és a veszélyes kockázatvállalás között." },
      { type: "heading", content: "Amit biztonságosan csinálhat otthon" },
      { type: "list", items: [
        "Szezonális kerékcsere (ha megvannak az eszközei és ismeri a nyomatékot)",
        "Ablaktörlő lapát cseréje",
        "Légszűrő csere (általában csavar nélkül is)",
        "Izzócsere (halogén, nem LED-matrix)",
        "Ablakmosó folyadék feltöltése",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80", caption: "Olajcsere garázsban — csak ha pontosan ismeri az eljárást" },
      { type: "heading", content: "Amit mindig bízzon szakemberre" },
      { type: "list", items: [
        "Fékrendszer (fékbetét, fékkorong, főfékhengerr) — életveszélyes, ha hibás",
        "ABS és ESP elektronika",
        "Futómű és lengéscsillapítók",
        "Váltó és kuplung munkák",
        "Motor-vezérlőegység programozás",
      ]},
      { type: "tip", content: "⚠️ Figyelem: A fékrendszert érintő munkákat soha ne próbálja házilag elvégezni! Egy hibás bekötés néhány másodperc alatt végzetes balesetet okozhat." },
    ],
  },
  {
    id: 7,
    title: "Tavaszi kert előkészítése: a profi kertészek titkai",
    excerpt: "Mit kell elvégezni márciusban, hogy nyáron tökéletes legyen a kert? Lépésről lépésre, képekkel.",
    category: "Kertészet",
    readTime: "6 perc",
    date: "2024. március 10.",
    emoji: "🌿",
    featured: false,
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80",
    color: "from-green-500 to-emerald-400",
    body: [
      { type: "paragraph", content: "Március az a hónap, amikor a kert még alvónak tűnik, de belül már pezsdül az élet. A profi kertészek ilyenkor a legtöbbet dolgoznak — és ez a befektetett munka hozza a nyári bőséget." },
      { type: "heading", content: "Március tennivalói lépésről lépésre" },
      { type: "image", src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80", caption: "Márciusi metszés: a gyümölcsfák, cserjék alapja" },
      { type: "list", items: [
        "Gyümölcsfák és díszcserjék metszése (amíg nincsenek rügyek)",
        "Rozsdás, törött ágak eltávolítása",
        "Mulcsréteg feltöltése az ágyásokban (penészedés elleni védekezés)",
        "Talaj lazítása kapával (de ne ásóval — tönkreteszi a férgek járatait)",
        "Komposzttakaró felterítése a virágágyásokra",
        "Öntözőrendszer vizsgálata és szezonális előkészítése",
      ]},
      { type: "heading", content: "Mikor ültessen?" },
      { type: "paragraph", content: "A hüvelyeseket (borsó, bab) március végén már a szabadba vethetjük, ha az éjszakai hőmérséklet tartósan +5°C felett van. A melegigényes növények (paradicsom, paprika) csak május után kerülhetnek ki." },
      { type: "tip", content: "🌿 Tipp: Tegyen ki egy hőmérőt a kertbe, és figyelje a talajhőmérsékletet is (nem csak a levegőt) — a magvetéshez a talaj legalább +8°C kell." },
    ],
  },
  {
    id: 8,
    title: "10 tipp a takarékos fűtési szezonra",
    excerpt: "A gázárak emelkedésével egyre fontosabb, hogyan fűtjük az otthonunkat okosan. Szakértői tanácsok.",
    category: "Villanyszerelés",
    readTime: "7 perc",
    date: "2024. február 20.",
    emoji: "⚡",
    featured: false,
    img: "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-500 to-amber-400",
    body: [
      { type: "paragraph", content: "A megfelelő fűtési stratégia akár 20-30%-kal csökkentheti a téli energiaszámlát — és ez komoly összeget jelent a mai árak mellett. Íme a 10 leghatékonyabb tipp." },
      { type: "image", src: "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=900&q=80", caption: "Okos termosztáttal automatikusan szabályozható a hőmérséklet" },
      { type: "list", items: [
        "Termosztát beállítása: nappal 20°C, éjjel 17-18°C (minden fok ~6% megtakarítás)",
        "Radiátor mögé reflektor fólia: visszaveri a hőt a szoba felé",
        "Ablaktömítések ellenőrzése és cseréje (könnyen elvégezhető házilag)",
        "Rolók és függönyök leengedése napnyucta után",
        "Radiátor légtelenítése ősszel — a légbuborék akár 15%-kal rontja a hatékonyságot",
        "Bútorokat ne állítson a radiátor elé",
        "Kondenzációs kazán karbantartása évenként kötelező",
        "Padlófűtésnél ne rakjon vastag szőnyeget",
        "Okos termosztát beszerelése: akár 1 év alatt megtérül",
        "Ajtó alá tömítőszalag (sok hideg jön be alatta)",
      ]},
      { type: "tip", content: "💡 Ha a radiátorok alján hideg van, feltört, légtelenítés szükséges. Ezt Ön is el tudja végezni egy légtelenítő kulccsal, ami 500 Ft-ért kapható minden barkácsboltban." },
    ],
  },
  {
    id: 9,
    title: "Hogyan tisztítsuk a járólapokat profi módon?",
    excerpt: "A megfelelő tisztítószer és technika megválasztásával megduplázódhat az élettartama. Profi tippek.",
    category: "Takarítás",
    readTime: "4 perc",
    date: "2024. január 30.",
    emoji: "🧹",
    featured: false,
    img: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=1200&q=80",
    color: "from-teal-500 to-cyan-400",
    body: [
      { type: "paragraph", content: "A rosszul tisztított járólap hamarabb elkopik, elveszíti a fényét, és a fugák megfeketednek. A profi takarítók trükkje egyszerű: a megfelelő szer + a megfelelő technika." },
      { type: "heading", content: "Milyen laphoz milyen szert válasszon?" },
      { type: "list", items: [
        "Greslapok (matt, kőszerű): semleges pH-jú folyékony tisztítószer",
        "Fényes kerámia: saválló tisztítószer, ne használjon súrolót",
        "Természetes kő (márvány, travertin): CSAK kőre tervezett semleges szer",
        "Fuga: speciális fugakefe + ecetsav oldat (1 rész ecet : 3 rész víz)",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=900&q=80", caption: "A fuga tisztítása rendszeres karbantartással elkerülhető" },
      { type: "tip", content: "🚫 Soha ne használja ezeket járólapra: súrolópor (karcolja), erős lúgos szer (márvány, travertin azonnal elszíneződik), nagy mennyiségű víz (a fugán beázhat az aljzatba)." },
      { type: "heading", content: "A profi technika 3 lépésben" },
      { type: "list", items: [
        "Száraz söprés vagy porszívó először — ez távolítja el a durva szennyeződést",
        "Hígított tisztítószer felmosása — jól kicsavart felmosó (ne ázzon a lap!)",
        "Tiszta vizes átmosás és szárítás — a maradék szer bevonatot hagy",
      ]},
    ],
  },
  {
    id: 10,
    title: "Hogyan forgasson profi bemutatkozó videót egyedül, okostelefonnal?",
    excerpt: "A megbízók 73%-a megnéz legalább egy videót, mielőtt szakembert hív. Ha nincs videód a profilodon, versenytársaid előnyt élveznek. Mutatjuk, hogyan csináld egyedül!",
    category: "Videó & Marketing",
    readTime: "8 perc",
    date: "2025. március 4.",
    emoji: "🎬",
    featured: true,
    img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-600 to-sky-400",
    body: [
      { type: "paragraph", content: "A megbízók 73%-a megnéz legalább egy videót, mielőtt szakembert hív — derül ki a Szakmester.hu saját felméréséből. Ha nincs videód a profilodon, versenytársaid előnyt élveznek. A jó hír: nem kell kamera, stáb vagy drága szoftver." },
      { type: "image", src: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80", caption: "Egy telefon és a megfelelő technika elég a profi videóhoz" },
      { type: "heading", content: "1. A helyszín és a fény" },
      { type: "paragraph", content: "A fény a legfontosabb tényező. A legjobb megoldás: forduljon szembe egy ablakkal természetes fényben. Kerülje a háttérvilágítást (ahol az ablak mögötte van) — ekkor a arca sötét lesz. Belső felvételekhez egy 2-3000 Ft-os körfény drasztikusan javítja a minőséget." },
      { type: "heading", content: "2. Az első 10 másodperc — a legfontosabb" },
      { type: "list", items: [
        "Mondja el rögtön: Ki ön és mit csinál? ('Kovács Péter vagyok, villanyszerelő Budapesten')",
        "Adjon okot a maradásra: 'Ebben a videóban megmutatom, miért érdemes szakembert hívni a konnektorhoz'",
        "Legyen közel a kamerához: arcközelség bizalmat épít",
      ]},
      { type: "heading", content: "3. Bónusz szkript sablon" },
      { type: "paragraph", content: "'Szia, [NÉV] vagyok, [SZAKMA] [VÁROSBAN]. Már [X ÉV] éve dolgozom ezen a területen, és a legtöbb ügyfelemnél azt látom, hogy [LEGGYAKORIBB PROBLÉMA]. Ha te is ezzel küzdesz, vagy csak szeretnél egy megbízható szakembert — keress meg bátran. Profilomon megtekintheted a referenciáimat!'" },
      { type: "tip", content: "📱 Eszköztipp: Telefontartó állvány (1500 Ft), gyűrűs lámpa (2500 Ft), lapel mikrofon (3000 Ft) — összesen 7000 Ft befektetéssel profi minőséget érhet el." },
    ],
  },
  {
    id: 11,
    title: "Rövid videó vs. hosszú bemutató: melyik hoz több ügyfelet szakembereknek?",
    excerpt: "A 15–45 másodperces videók 3,4-szer több profilmegtekintést generálnak, mint a 3 percnél hosszabb bemutatkozók. De melyiket mikor érdemes készíteni?",
    category: "Videó & Marketing",
    readTime: "10 perc",
    date: "2025. február 18.",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
    color: "from-blue-700 to-indigo-500",
    body: [
      { type: "paragraph", content: "A TikTok és az Instagram Reels forradalmasította az online marketing szabályait — még a szakmunkák piacán is. Az elemzések alapján a 15–45 másodperces videók 3,4-szer több profilmegtekintést generálnak, mint a 3 percnél hosszabb bemutatkozók." },
      { type: "image", src: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=80", caption: "A rövid videóformátumok dominálják a közösségi médiát" },
      { type: "heading", content: "Mikor válassza a rövid formátumot?" },
      { type: "list", items: [
        "Before-after: a munka előtt és utána — 30 másodperc tökéletes",
        "Egy trükk bemutatása: pl. 'Így feszítsd a festőszalagot, hogy ne folyjon alá' — 20 mp",
        "Egy megdöbbentő statisztika + következtetés: 15 mp",
        "Ügyfél rövid reakciója az elkészült munkára",
      ]},
      { type: "heading", content: "Mikor érdemes hosszabb videót készíteni?" },
      { type: "list", items: [
        "Komplex folyamat bemutatása (pl. teljes fürdőszoba felújítás): 3-5 perc YouTube-ra",
        "Bemutatkozó videó a profilhoz: 60-90 másodperc",
        "Oktatóanyag: 'Hogyan kell felismerni a veszélyes elektromos hibát?' — 2-3 perc",
      ]},
      { type: "tip", content: "📊 Stratégia: Készítsen hetente 2-3 rövid videót a közösségi médiára, és havonta 1 hosszabb videót YouTube-ra. A rövid videók hozzák a figyelmet, a hosszú videók a bizalmat építik." },
    ],
  },
  {
    id: 13,
    title: "Gázkazán csere: mikor éri meg, és melyiket válassza?",
    excerpt: "A kondenzációs kazánra váltással akár 30%-ot is megtakaríthat a fűtési számlán. De mire figyeljen vásárláskor?",
    category: "Gázszerelés",
    readTime: "7 perc",
    date: "2024. október 5.",
    emoji: "🔥",
    featured: true,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80",
    color: "from-orange-600 to-red-500",
    body: [
      { type: "paragraph", content: "Ha a kazánja 10 évnél idősebb, valószínűleg már nem éri meg javíttatni. A modern kondenzációs kazánok 90-98%-os hatásfokkal működnek, szemben a régi, 70-80%-os típusokkal — ez havonta ezreket jelent a gázszámlán." },
      { type: "heading", content: "Kondenzációs vs. hagyományos kazán" },
      { type: "image", src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80", caption: "A kondenzációs kazán a füstgázból is visszanyeri a hőt" },
      { type: "list", items: [
        "Kondenzációs kazán: 90-98% hatásfok, érdemes ha régi a kazán",
        "Hagyományos kazán: 75-82% hatásfok, csak alacsony hőmérsékletű rendszerben éri meg",
        "Kombi kazán: fűtés + melegvíz egy egységben, kisebb lakásokhoz ideális",
        "Átmeneti idején: gáz + napkollektor kombináció maximalizálja a megtakarítást",
      ]},
      { type: "heading", content: "Mit kérdezzen a gázszerelőtől?" },
      { type: "list", items: [
        "A kiválasztott kazán teljesítménye megfelel-e az épület hőveszteségének?",
        "Szükséges-e a kémény módosítása? (Kondenzációs kazánnál sokszor szükséges)",
        "Mi a garancia és az éves karbantartás díja?",
        "Melyik márka alkatrész-ellátottsága a legjobb Magyarországon?",
      ]},
      { type: "tip", content: "💡 Fontos: Gázkazánt CSAK engedéllyel rendelkező gázszerelő szerelhet be! A szabálytalan beszerelés életveszélyes és érvényteleníti a biztosítást. A Szakmester.hu-n mindig ellenőrizze a mester gázipari engedélyét." },
    ],
  },
  {
    id: 14,
    title: "Klíma beszerelés: 5 hiba, amit a legtöbben elkövetnek",
    excerpt: "A rossz helyre szerelt vagy méretezett klímaberendezés dupla annyit fogyaszt és félannyi ideig tart. Mutatjuk a buktatókat.",
    category: "Klíma & Hűtés",
    readTime: "6 perc",
    date: "2024. június 12.",
    emoji: "❄️",
    featured: false,
    img: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?auto=format&fit=crop&w=1200&q=80",
    color: "from-sky-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Egy rosszul méretezett vagy rosszul elhelyezett klíma nemcsak hatékonytalanul hűt, hanem évekkel rövidíti az eszköz élettartamát, és a számla is megduplázódhat. A leggyakoribb hibák elkerülhetők, ha ismeri őket." },
      { type: "heading", content: "1. Rosszul meghatározott teljesítmény" },
      { type: "paragraph", content: "Az ökölszabály: 10 m² szobához kb. 1 kW hűtési teljesítmény kell — de ez csak az alap. Tető alatti helyiségek, nagy ablakok, dél-nyugati tájolás esetén 30-40%-kal nagyobb kapacitás szükséges." },
      { type: "image", src: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?auto=format&fit=crop&w=900&q=80", caption: "A beltéri egység elhelyezése meghatározza a hatékonyságot" },
      { type: "heading", content: "A többi 4 hiba röviden" },
      { type: "list", items: [
        "2. Beltéri egység az ágy vagy asztal fölé kerül — közvetlen légáram betegíthet",
        "3. Kültéri egység délre néz, tűző napra — 20-30%-kal több áramot fogyaszt",
        "4. Rézvezetékek túl hosszú lefutása (max. 5 m ajánlott, felett teljesítményveszteség)",
        "5. Nincs évenkénti karbantartás — a szűrők eldugulnak, a hatásfok 40%-ot csökken",
      ]},
      { type: "tip", content: "🔧 Éves karbantartás: A klímatiszítás és hűtőközeg-ellenőrzés évente kötelező. Egy elhanyagolt klíma nemcsak rosszabbul hűt — penészgombákat is terjeszt a lakásban." },
    ],
  },
  {
    id: 15,
    title: "Napelem rendszer: mire figyeljen vásárlás előtt?",
    excerpt: "A napelem 8-12 év alatt megtérül — de csak ha jól választja meg a rendszert. A legfontosabb szempontok összegyűjtve.",
    category: "Napelem",
    readTime: "9 perc",
    date: "2024. szeptember 2.",
    emoji: "☀️",
    featured: true,
    img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    color: "from-yellow-500 to-amber-400",
    body: [
      { type: "paragraph", content: "A napelem a mai energiaárak mellett az egyik legjobb befektetés — de csak akkor, ha a megfelelő méretű és felszereltségű rendszert választja. Egy rosszul méretezett rendszer akár 15-20 évet is vehet igénybe a megtérülésig." },
      { type: "heading", content: "1. A tető iránya és dőlésszöge" },
      { type: "paragraph", content: "Ideális: dél felé néző, 30-40 fokos dőlésszögű tető. A keleti és nyugati tájolás 10-20%-kal kisebb hozamot ad, de azért megéri. Az észak felé néző tető általában nem alkalmas napelemre." },
      { type: "image", src: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80", caption: "A tető tájolása és árnyékoltsága meghatározza a rendszer hatékonyságát" },
      { type: "heading", content: "2. Teljesítmény méretezése" },
      { type: "list", items: [
        "Átlagos 4 fős háztartás: 4-6 kWp rendszer elegendő",
        "Elektromos autóval: legalább 7-10 kWp szükséges",
        "Elektromos fűtéssel: 12-15 kWp vagy több",
        "Akkumulátor: 10-15 kWh kapacitás ajánlott a 100% saját felhasználáshoz",
      ]},
      { type: "heading", content: "3. Mit kérdezzen az installáló cégtől?" },
      { type: "list", items: [
        "Milyen panelmárka? (Tier 1: LONGi, Jinko, Canadian Solar)",
        "Melyik inverter? (SMA, Fronius, Huawei — mind megbízható)",
        "Tartalmaz-e monitoring alkalmazást?",
        "Mi a garancia a panelekre (25 év teljesítmény-garancia az elvárás)?",
        "Milyen az áram visszatáplálás lehetősége a hálózatba?",
      ]},
      { type: "tip", content: "☀️ Tipp: Kérjen legalább 3 ajánlatot! A napelem-piacon nagy árkülönbségek vannak, és az olcsóbb ajánlat sokszor gyengébb minőségű paneleket vagy kevesebb jótállást rejt." },
    ],
  },
  {
    id: 16,
    title: "Burkolás: hogyan kerüljük el a leggyakoribb hibákat?",
    excerpt: "A kiesett csempe vagy a görbe fugasor nem mindig a csempész hibája. Sokszor az aljzatelőkészítés volt hiányos.",
    category: "Burkolás-csempézés",
    readTime: "6 perc",
    date: "2024. augusztus 14.",
    emoji: "🪟",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=1200&q=80",
    color: "from-stone-500 to-slate-400",
    body: [
      { type: "paragraph", content: "A burkolás az egyik leggyakrabban hibás kivitelezéssel elvégzett munka. A látványos eredmény ellenére a felső réteg alatt rejlő problémák évekkel később jönnek elő — kiesett csempék, felváló járólapok, elszíneződő fugák formájában." },
      { type: "heading", content: "Az aljzat az alap — ez a legfontosabb" },
      { type: "list", items: [
        "A padlónak teljesen szilárdnak kell lennie — minden mozgó elem kiesett csempét eredményez",
        "Alacsony szívású felületre szilánmentes ragasztó kell (pl. fürdőszoba)",
        "Nedves helyiségben KÖTELEZŐ a vizes-szobai alapozó és a tömítőszalag a saroknál",
        "Nagy méretű lapokhoz (60×60 cm felett) kammeres ragasztó és deformációs hézag szükséges",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=900&q=80", caption: "A szakszerű aljzatelőkészítés határozza meg a burkolat élettartamát" },
      { type: "heading", content: "Fuga: a leggyakrabban elhanyagolt részlet" },
      { type: "paragraph", content: "A fugázás nem pusztán esztétikai kérdés — védi a mögöttes szerkezetet a nedvességtől. Nedves helyiségben szilikon-tartalmú fugát vagy epoxi fugát alkalmazzanak, amely nem ereszti át a vizet." },
      { type: "tip", content: "💡 Ellenőrzési lista átvételkor: Kopogjon meg minden csempét! Ha kongó hangot hall, az üregre utal — ez azt jelenti, hogy a csempe nem tapad megfelelően és rövidesen kieshet. Átvételkor ezt ne hagyja ki." },
    ],
  },
  {
    id: 17,
    title: "Asztalos munkák: bútorfelújítástól a beépített szekrényig",
    excerpt: "A beépített szekrény 50%-kal olcsóbb lehet a bútorboltosnál — ha asztalossal csináltatja. Tudja, mire számítson?",
    category: "Asztalos",
    readTime: "5 perc",
    date: "2024. július 8.",
    emoji: "🪑",
    featured: false,
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
    color: "from-amber-700 to-yellow-600",
    body: [
      { type: "paragraph", content: "Az asztalos munkák rendkívül széles skálán mozognak: egyszerű javításoktól az egyedi bútorokig, beépített szekrényektől a tetőtéri belső faszerkezetekig. Ezért fontos pontosan tudni, mit szeretne — és azt jól kommunikálni." },
      { type: "heading", content: "Beépített szekrény vs. bútorbolt" },
      { type: "image", src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80", caption: "A beépített szekrény maximálisan kihasználja a teret" },
      { type: "paragraph", content: "Egy jó minőségű egyedi beépített szekrény általában 15-30%-kal kerül többe, mint a hasonló minőségű bútorbolt-változat — DE tökéletesen illeszkedik a falak egyenetlenségeihez, és sok esetben 50%-kal több helyet hasznosít ki." },
      { type: "heading", content: "Mire készüljön fel?" },
      { type: "list", items: [
        "Terveket, méreteket vigyen magával (fotó is elég, de jobb a méretezett rajz)",
        "Határozza meg a lapanyagot: MDF, forgácslap, tömörfa — mind más ár és minőség",
        "Kérdezze meg az ajtóvasalat márkáját (Blum és Häfele a megbízható)",
        "Egyedi munkánál 4-8 hét átfutási idő reális",
        "Az ár minimum 50%-a előleg — ez normális, ne lepődjön meg",
      ]},
      { type: "tip", content: "🪑 Tipp: Bútorfelújítás esetén kérdezzen rá, hogy festéssel vagy furnérral oldja-e meg az asztalos. A jó minőségű furnér szinte megkülönböztethetetlen az új bútor felületétől, és töredék árból is megoldható." },
    ],
  },
  {
    id: 18,
    title: "Lakatos munkák: biztonsági zárcsere és riasztó nélküli védelem",
    excerpt: "A legtöbb betörés az ajtón történik. Nem kell riasztó ahhoz, hogy biztonságban érezze magát — a megfelelő zárrendszer sokat számít.",
    category: "Lakatos",
    readTime: "6 perc",
    date: "2024. április 2.",
    emoji: "🔒",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-700 to-slate-600",
    body: [
      { type: "paragraph", content: "Magyarországon évente több tízezer betörés történik, és az esetek 80%-ában az ajtón vagy ablakon keresztül. A megfelelő zárrendszer 3-5 percre lelassítja a betörőt — ennyi általában elég ahhoz, hogy feladja." },
      { type: "heading", content: "Milyen a jó biztonsági zár?" },
      { type: "list", items: [
        "BZ-1 vagy BZ-2 minősítésű zártest — ez az alap elvárás",
        "Páncélzár + végzár kombináció a legbiztonságosabb",
        "Mágneszáras ajtóba extra biztosítózár kötelező",
        "Hengeres zárbetét: ABLOY Protec2, Mul-T-Lock vagy Kaba a legmegbízhatóbbak",
        "Az ajtókeretet is meg kell erősíteni — a legtöbb betörés a keret rúgásával történik",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80", caption: "A biztonsági zárcsere viszonylag olcsó, de hatékonyan véd" },
      { type: "heading", content: "Mikor hívjon lakatost?" },
      { type: "list", items: [
        "Beköltözéskor — ne tudja az előző bérlő kinyitni az ajtót",
        "Ha elveszett egy kulcs — a henger cseréje olcsóbb, mint gondolná",
        "Ha betörési kísérlet volt — a megrongálódott zár már nem megfelelő",
        "Ha 10 évnél idősebb a zárrendszer — a kopás gyengíti a biztonságot",
      ]},
      { type: "tip", content: "🔑 Profi tipp: A biztonsági zárcserénél mindig kérje, hogy az összes zárat (ajtó, garázs, esetleg postaláda) azonos rendszerre hozzák — így egyetlen kulccsal nyithat mindent." },
    ],
  },
  {
    id: 19,
    title: "Gipszkarton falak és mennyezetek: amit tudni érdemes",
    excerpt: "A gipszkarton gyors, de nem mindenhová való. Mutatjuk, mire figyeljen nedves helyiségekben és teherhordó falaknál.",
    category: "Gipszkarton",
    readTime: "5 perc",
    date: "2024. március 20.",
    emoji: "🏗️",
    featured: false,
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
    color: "from-zinc-500 to-slate-400",
    body: [
      { type: "paragraph", content: "A gipszkarton az egyik legelterjedtebb belső falazási megoldás — gyors, olcsó és rugalmas. De ha nem megfelelő típust vagy rögzítési módot alkalmaz, néhány évvel később repedések és nedvesedés fogadja." },
      { type: "heading", content: "Melyik típus hova való?" },
      { type: "list", items: [
        "Sima (fehér) GK: száraz helyiségekbe (nappali, hálószoba, folyosó)",
        "Zöld GK (impregnált): fürdőszoba, konyha, egyéb nedves helyiségek",
        "Rózsaszín/Piros GK (tűzálló): garázs és kazánház köré, ahol tűzvédelmi előírás van",
        "Kék GK (hangcsillapító): apartman közfalak, ahol zajvédelem is szükséges",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80", caption: "A megfelelő GK típus kiválasztása meghatározza a tartósságot" },
      { type: "heading", content: "Rögzítés és csavarozás" },
      { type: "paragraph", content: "A GK lapot mindig az acél profilokba csavarozza — a gipszbe fúrt csavar nem tart meg semmi nehezebbet egy képkeretnél. Ha polcot, szekrényt vagy mosdót szeretne a GK falra rögzíteni, azt a beépítés során kell tervezni (beépített fa tartók)." },
      { type: "tip", content: "💡 Fontos: Fürdőszobai GK lapot elhelyezés ELŐTT alapozzák. Az alapozatlan zöld lap felszívja a csempéző ragasztó vizét, és a csempe rövidesen leválik." },
    ],
  },
  {
    id: 20,
    title: "Vakolás és glettelés: mitől lesz tökéletesen sima a fal?",
    excerpt: "A profi glettelés előtt van egy lépés, amit a legtöbb kivitelező kihagy. Ettől jönnek a repedések és a leváló festék.",
    category: "Vakolás-glettelés",
    readTime: "6 perc",
    date: "2024. február 10.",
    emoji: "🧱",
    featured: false,
    img: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1200&q=80",
    color: "from-stone-400 to-amber-300",
    body: [
      { type: "paragraph", content: "A sima, tökéletesen glettelé fal három dolog eredménye: jó alapozás, megfelelő anyag és türelem. A legtöbb hiba onnan ered, hogy valamelyik lépés kimarad a sietség miatt." },
      { type: "heading", content: "A glettelt fal 5 lépése" },
      { type: "list", items: [
        "1. Alapozás (kihagyják!): szívó felületen kötelező, különben a glett kiszárad és reped",
        "2. Első glettréteg: 2-3 mm, egyenletesen, száradási idő: 24-48 óra",
        "3. Csiszolás (P80-as csiszolóvászon)",
        "4. Második glettréteg: vékonyabb, simább — ebből lesz az esztétikus felület",
        "5. Végső csiszolás (P120-150) és alapozás a festés előtt",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=900&q=80", caption: "A kétszer glettelés és csiszolás adja a profi eredményt" },
      { type: "heading", content: "Mikor hívjon vakolót és mikor elég a glettelő?" },
      { type: "paragraph", content: "Ha a fal 2 cm-nél nagyobb egyenetlenséget mutat, vagy ha régóta nedves és penészes volt, vakolásra van szükség — nem elég a glettelés. A glett csak egyenetlen, de alapvetően síkban lévő felületet tud korrigálni." },
      { type: "tip", content: "🖌️ Profi tipp: Glettelt falra mindig alapozzon festés előtt! Az alapozó nélküli festés legalább 30%-kal több festéket igényel, és az egyenetlen szívás foltos eredményt ad." },
    ],
  },
  {
    id: 21,
    title: "Medence építés és karbantartás: mire számítson valójában?",
    excerpt: "Egy kültéri medence nem csak nyáron kerül pénzbe. A rejtett karbantartási költségek meglepik a legtöbb tulajdonost.",
    category: "Medence",
    readTime: "8 perc",
    date: "2024. május 25.",
    emoji: "🏊",
    featured: false,
    img: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=1200&q=80",
    color: "from-cyan-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Egy kültéri medence az egyik legnagyobb beruházás a ház körül — és az egyik legtöbb fenntartási figyelmet igénylő. Ha nem tervezi meg előre a karbantartást, a medence hamar rosszul működő, zöldvizes problémává válik." },
      { type: "heading", content: "Beépített vs. fóliás vs. kompozit medence" },
      { type: "list", items: [
        "Vasbeton (beépített): legtartósabb (50+ év), legdrágább, egyedi méret/forma",
        "Kompozit (egyben szállítható): 5-10 nap alatt kész, 20-30 éves élettartam, fix méretek",
        "Fóliás: legolcsóbb, de 8-15 évente fóliát kell cserélni — ez is drága",
        "Acél oldalfalú: gyors és olcsó, de kevésbé mutatós és rövidebb élettartamú",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&w=900&q=80", caption: "A megfelelő szűrőrendszer kulcs a kristálytiszta vízhez" },
      { type: "heading", content: "Éves karbantartási költségek" },
      { type: "list", items: [
        "Vegyszerek (klór, algásodás elleni szer, pH-beállítók): 80-150 000 Ft/nyár",
        "Szűrőhomok csere 3-5 évente: 30-50 000 Ft",
        "Fedőponyva (ha nincs): 50-150 000 Ft",
        "Elektromos szivattyú fogyasztása: kb. 20-30 000 Ft/nyár",
        "Szakember vizsgálat évente: 20-40 000 Ft",
      ]},
      { type: "tip", content: "💧 Tipp: A sós vizes (saltwater) rendszer drágábban indul, de az éves vegyszerkiadás töredékére csökken. 3-4 nyár alatt megtérül, és a vízminőség jobb." },
    ],
  },
  {
    id: 22,
    title: "Kárpitozás és bútorfelújítás: mikor érdemes, mikor nem?",
    excerpt: "Egy jó minőségű kanapé újrakárpitozása feleannyiba kerülhet, mint egy új megvásárlása. De nem minden bútorra éri meg.",
    category: "Kárpitos",
    readTime: "5 perc",
    date: "2024. március 5.",
    emoji: "🛋️",
    featured: false,
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
    color: "from-rose-500 to-pink-400",
    body: [
      { type: "paragraph", content: "A bútorkárpitozás egyre népszerűbb alternatívája az új bútor vásárlásának — különösen, ha a váz még jó állapotban van. Egy minőségi kanapé vagy fotel felújítása 40-60%-kal olcsóbb lehet egy hasonló minőségű újnál." },
      { type: "heading", content: "Megéri-e felújítani?" },
      { type: "list", items: [
        "IGEN: ha a váz tömörfa vagy masszív acél — ezek tartanak 50-100 évet",
        "IGEN: ha formatervezett vagy régi, minőségi bútor (pl. 70-es évek skandináv design)",
        "NEM: ha a váz MDF vagy forgácslap és rogyadozik — nem éri meg",
        "NEM: ha az újabb bútor funkciójában jobb (pl. kihúzható ágy, polcos rész)",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80", caption: "Egy jó kanapéváz újrakárpitozással évtizedekig tovább él" },
      { type: "heading", content: "Mit kérdezzen a kárpitostól?" },
      { type: "list", items: [
        "Szükséges-e a rugózat cseréje? (Ez a legdrágább rész, de ha rosszul nyomja, nélkülözhetetlen)",
        "Milyen szövetet ajánl? (Mikroszálas vagy bőr a legtartósabb, vászon a legolcsóbb)",
        "Benne van-e a vázjavítás az árban?",
        "Mennyi ideig tart? (Általában 2-3 hét a sorrend miatt)",
      ]},
      { type: "tip", content: "🛋️ Tipp: Vigyen mintát a szövettárból otthon, és nézze meg természetes fényben! A boltban mutatós anyag otthon egészen máshogy nézhet ki." },
    ],
  },
  {
    id: 23,
    title: "Gumiszerelés és kerékcsere: mikor és hogyan cserélj?",
    excerpt: "A tél elején tömött gumiszerelőknél heteket várhat. Mutatjuk, hogyan tervezzen előre, és mire figyeljen gumicsere előtt.",
    category: "Autójavítás",
    readTime: "4 perc",
    date: "2024. október 20.",
    emoji: "🚗",
    featured: false,
    img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=1200&q=80",
    color: "from-gray-600 to-slate-500",
    body: [
      { type: "paragraph", content: "Október-novemberben a gumiszerelők órákon keresztül tele vannak — sokan csak akkor kapnak észbe, amikor az első hó esik. Az előretervező autós kerüli a sorban állást és olcsóbban is jár." },
      { type: "heading", content: "Mikor cserélje a gumit?" },
      { type: "list", items: [
        "Téli gumi: november 1. előtt tessék felszerelni (jogszabályi ajánlás)",
        "Nyári gumi vissza: amint az éjszakák tartósan +7°C felett vannak (általában április)",
        "Az időjárástól függetlenül: ha a futófelület mélysége 4 mm alá csökkent",
        "Ha a gumi több mint 6 éves: repedezik, akkor is, ha profilja jónak tűnik",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?auto=format&fit=crop&w=900&q=80", caption: "A futófelület mélységét érmével is ellenőrizheti" },
      { type: "heading", content: "Mire figyeljen gumivásárlásnál?" },
      { type: "list", items: [
        "EU gumijelölés: nedves tapadás (A legjobb, G legrosszabb) és zajszint",
        "Gyártási év (DOT szám): 4 számjegy — pl. '2423' = 2023 24. hete",
        "Méretegyezés: az autó dokumentációjában szereplő mérettől ne térjen el",
        "Márka: Michelin, Continental, Bridgestone, Nokian — ezek tartják az értéket",
      ]},
      { type: "tip", content: "⚙️ Kerékkiegyensúlyozás és tengelybeállítás: gumicsere után MINDIG csináltassa meg — ezek hiányában a gumi egyenletlenül kopik és az autó nem megy egyenesen." },
    ],
  },
  {
    id: 24,
    title: "Takarítás professzionálisan: ezeket a felületeket mindenki rosszul tisztítja",
    excerpt: "A légkondicionáló filtere, a kávéfőző vízköve, a mosógép dobjának penésze — ezek a legnehezebben észrevehető, de legfontosabb tisztítandó helyek.",
    category: "Takarítás",
    readTime: "5 perc",
    date: "2024. január 12.",
    emoji: "🧹",
    featured: false,
    img: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=1200&q=80",
    color: "from-teal-500 to-emerald-400",
    body: [
      { type: "paragraph", content: "A legtöbben rendszeresen takarítanak — de bizonyos felületeket szinte senki nem tisztít megfelelően. Ezek a helyek halmozzák fel a legtöbb baktériumot, penészt és allergéneket." },
      { type: "heading", content: "A 7 leggyakrabban elhanyagolt terület" },
      { type: "list", items: [
        "1. Klíma szűrője: havonta tisztítandó (penész és baktérium forrás!)",
        "2. Mosógép gumitömítése: hetente törölje szárazra, havonta tisztítsa fertőtlenítővel",
        "3. Hűtő hátsó rácsok: évente egyszer porszívózzák le (energiatakarékosság!)",
        "4. Fürdőszobai szellőzőrács: évente le kell szedni és meleg vízben megmosni",
        "5. Sütő zsírszűrő (páraelszívó): havonta meleg szappanos vízbe áztatni",
        "6. Matrac: évente egyszer professzionális tisztítás (atkák és porszemek)",
        "7. Kárpitozott bútor: hatóanyagos kárpittisztítás évente",
      ]},
      { type: "image", src: "https://images.unsplash.com/photo-1527515545081-5db817172677?auto=format&fit=crop&w=900&q=80", caption: "A klíma és a mosógép a legtöbb háztartásban elhanyagolt forrásai az allergéneknek" },
      { type: "tip", content: "🧹 Profi tipp: A mosógép dobjának tisztítására a legjobb megoldás: 90°C-os üres mosás ecettel (2 dl fehér borecet) havonta egyszer. Nincs szaga, és megöli a penészt." },
    ],
  },
  {
    id: 25,
    title: "Hogyan kapjon több ügyfelet szakmesterként — 7 bevált módszer",
    excerpt: "A legtöbb mester szájról szájra terjed. De azok, akik online is jelen vannak, 3-4-szer annyi megkeresést kapnak. Mutatjuk, hogyan lépjen be a digitális térbe.",
    category: "Videó & Marketing",
    readTime: "9 perc",
    date: "2025. április 1.",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=1200&q=80",
    color: "from-violet-600 to-purple-500",
    body: [
      { type: "paragraph", content: "A szájhagyomány még mindig működik — de a Szakmester.hu adatai szerint a mesterek, akik online is aktívan jelen vannak, 3-4-szer több megkeresést kapnak, mint azok, akik csak ismerősökre számítanak." },
      { type: "heading", content: "1. Töltsön fel referenciafotókat" },
      { type: "paragraph", content: "Ez a legegyszerűbb és leghasznosabb lépés. Telefonnal is lehet profi minőségű before-after fotót készíteni. Természetes fényt keressen, rendezze el a helyszínt, és fényképezzen el-perspektívából is." },
      { type: "image", src: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?auto=format&fit=crop&w=900&q=80", caption: "Az online jelenlét ma már alapkövetelmény minden szakembernél" },
      { type: "heading", content: "A 7 módszer összefoglalva" },
      { type: "list", items: [
        "1. Referenciafotók: before-after, legalább 10 db a profilon",
        "2. Google Profil (Google My Business): ingyenes, de ma már kötelező",
        "3. TikTok vagy Instagram: heti 2-3 rövid videó (30 mp) — 3 hónap után érezhető a hatás",
        "4. Értékelések gyűjtése: kérje meg ügyfeleit — 5 értékelés után megugrik a profilja",
        "5. Gyors válasz: aki 1 órán belül válaszol, 70%-kal több megbízást kap",
        "6. Szaktudás megosztása: 1-2 mondatos tipp az adott szakmáról (bizalomépítés)",
        "7. Átvett ajánlások: ha nem tud elvállalni munkát, adja tovább — visszaköszön",
      ]},
      { type: "tip", content: "📱 Leggyorsabb indulás: Töltse fel a 3 legjobb referenciafotóját még ma. Ez az egyetlen lépés is azonnal növeli a profilja láthatóságát a Szakmester.hu-n." },
    ],
  },
  {
    id: 12,
    title: "5 videóötlet, ami minden szakembernek működik — napi 1 óra alatt elkészíthető",
    excerpt: "Visszatérő tartalomtípusok, amiket újra és újra el lehet készíteni — mégis mindig frissnek hatnak. Pontos forgatókönyvekkel.",
    category: "Videó & Marketing",
    readTime: "7 perc",
    date: "2025. január 29.",
    emoji: "🎬",
    featured: false,
    img: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    color: "from-sky-500 to-blue-400",
    body: [
      { type: "paragraph", content: "Nem kell minden nap új ötletet kitalálni a közösségi médiához. A legjobb szakember-profillal rendelkezők visszatérő tartalomtípusokat használnak — olyan formátumokat, amelyeket újra és újra el lehet készíteni." },
      { type: "heading", content: "Az 5 legjobban teljesítő formátum" },
      { type: "image", src: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80", caption: "A tartalomkönyvtár rendszeres feltöltése organikus növekedést hoz" },
      { type: "list", items: [
        "1. Before-after: a munka előtt és utána 15 másodpercben — egyszerű montázs",
        "2. 'Ezt ne csinálja' figyelmeztető klip — megmutaja a leggyakoribb hibát",
        "3. Szerszám-bemutató: miért érdemes profira bízni (pl. speciális gép bemutatása)",
        "4. Ügyfél reakciója az elkészült munkára — autentikus, meggyőző",
        "5. Egy nap a szakember életéből — time-lapse, reggeltől estig",
      ]},
      { type: "heading", content: "Minta forgatókönyv: Before-after" },
      { type: "paragraph", content: "0-3 mp: Közelkép a problémáról ('Ilyen volt a fürdőszobájuk'). 3-10 mp: Gyorsított folyamat, munka közben. 10-15 mp: Az elkészült eredmény, széles látószögből. Felirat: 'Felújítás 3 nap alatt — Budapest XIV. kerület. Kérdezzen ajánlatért!'" },
      { type: "tip", content: "⏱️ Időbecslés: Egy before-after videó elkészítése valóban csak 45-60 percet vesz igénybe, ha a fotók már megvannak. Szerkesztőprogram: CapCut (ingyenes, mobilon is fut)." },
    ],
  },
];

function ArticleDetail({ article, onClose }: { article: Article; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center overflow-y-auto py-8 px-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl relative">
        {/* Hero image */}
        <div className="relative h-64 rounded-t-3xl overflow-hidden">
          <img src={article.img} alt={article.title} className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-t ${article.color} opacity-50`} />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 hover:bg-black/60 text-white rounded-full px-3 py-1.5 text-sm font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Vissza
          </button>
        </div>

        {/* Article header */}
        <div className="px-7 pt-6 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">{article.emoji}</span>
            <span className="bg-[#f97316]/10 text-[#f97316] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
              {article.category}
            </span>
            <span className="flex items-center gap-1 text-gray-400 text-xs ml-auto">
              <Clock className="w-3.5 h-3.5" /> {article.readTime}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#0f1f4a] leading-tight mb-2">{article.title}</h1>
          <p className="text-gray-400 text-xs">{article.date}</p>
        </div>

        <div className="px-7 pb-8 space-y-5">
          {article.body.map((section, i) => {
            if (section.type === "paragraph") {
              return (
                <p key={i} className="text-gray-700 leading-relaxed text-base">
                  {section.content}
                </p>
              );
            }
            if (section.type === "heading") {
              return (
                <h2 key={i} className="text-lg font-black text-[#0f1f4a] mt-6 mb-1">
                  {section.content}
                </h2>
              );
            }
            if (section.type === "image") {
              return (
                <figure key={i} className="my-4">
                  <img
                    src={section.src}
                    alt={section.caption}
                    className="w-full rounded-2xl object-cover max-h-64"
                  />
                  {section.caption && (
                    <figcaption className="text-center text-xs text-gray-400 mt-2">{section.caption}</figcaption>
                  )}
                </figure>
              );
            }
            if (section.type === "list") {
              return (
                <ul key={i} className="space-y-2">
                  {section.items?.map((item, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-gray-700 text-sm">
                      <span className="mt-1 w-2 h-2 bg-[#f97316] rounded-full shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              );
            }
            if (section.type === "tip") {
              return (
                <div key={i} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-amber-900 text-sm leading-relaxed">
                  {section.content}
                </div>
              );
            }
            return null;
          })}

          {/* CTA */}
          <div
            className="mt-8 rounded-2xl p-5 text-white text-center"
            style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
          >
            <p className="font-black text-base mb-1">Szakembert keres?</p>
            <p className="text-blue-200 text-sm mb-3">Keresse meg Magyarország legjobb szakembereit!</p>
            <a
              href="/szakmester/szakmester-kereso"
              className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black px-6 py-2.5 rounded-xl text-sm transition-all"
            >
              Szakembert keresek →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TippekTrukkok() {
  useSeo({
    title: "Tippek & Trükkök – Szakmai tanácsok házigazdáknak és szakembereknek",
    description: "Hasznos tippek és trükkök villanyszereléshez, festéshez, vízszereléshez és még 9 szakmához. Ingyenes cikkek szakértőktől. Hogyan válasszunk megbízható mestert?",
    keywords: "villanyszerelési tippek, festési tanácsok, vízszerelő trükkök, kőműves tippek, szakember tipp, felújítási tanácsadó, hogyan válasszunk szakembert",
    canonical: "/tippek-trukkok",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Tippek & Trükkök – Szakmester.hu tudástár",
      "description": "Szakmai cikkek házigazdáknak és szakembereknek",
      "url": "https://www.szakmester.hu/tippek-trukkok",
      "publisher": {
        "@type": "Organization",
        "name": "Szakmester.hu"
      }
    }
  });
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  // Dinamikus SEO cikkenként
  useEffect(() => {
    const baseTitle = "Tippek & Trükkök – Szakmester.hu";
    const baseDesc = "Hasznos tippek és trükkök villanyszereléshez, festéshez, vízszereléshez és még 9 szakmához. Ingyenes cikkek szakértőktől.";
    if (selectedArticle) {
      document.title = `${selectedArticle.title} – Szakmester.hu`;
      document.querySelector('meta[name="description"]')?.setAttribute("content", selectedArticle.excerpt);
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${selectedArticle.title} – Szakmester.hu`);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", selectedArticle.excerpt);
      document.querySelector('meta[property="og:image"]')?.setAttribute("content", selectedArticle.img);
    } else {
      document.title = baseTitle;
      document.querySelector('meta[name="description"]')?.setAttribute("content", baseDesc);
      document.querySelector('meta[property="og:title"]')?.setAttribute("content", baseTitle);
      document.querySelector('meta[property="og:description"]')?.setAttribute("content", baseDesc);
    }
  }, [selectedArticle]);

  const filtered = ARTICLES.filter((a) => {
    const matchSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchCat = !activeCategory || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedArticle && (
        <ArticleDetail article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden py-16 px-4"
        style={{ background: "linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div className="container mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-4">
            <BookOpen className="w-4 h-4 text-[#fbbf24]" />
            <span className="text-[#fbbf24] text-xs font-black uppercase tracking-widest">Szakmai Tudástár</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Tippek &amp; Trükkök</h1>
          <p className="text-blue-200 text-base mb-8 max-w-2xl mx-auto">
            Hasznos tanácsok házigazdáknak és szakembereknek egyaránt. Kattintson bármelyik cikkre a teljes tartalomért!
          </p>
          <div className="max-w-lg mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Keressen cikkek között..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 text-base rounded-2xl bg-white text-gray-900 border-none shadow-xl"
            />
          </div>
          <div className="flex justify-center gap-8 mt-8 text-center">
            {[
              { val: `${ARTICLES.length}+`, label: "cikk" },
              { val: "9", label: "kategória" },
              { val: "Ingyenes", label: "olvasás" },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-black text-white">{s.val}</div>
                <div className="text-blue-300 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category pills ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all ${
              !activeCategory ? "bg-[#0f1f4a] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            🔍 Összes
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                activeCategory === cat.label
                  ? "bg-[#f97316] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Leaderboard ad ── */}
      <div className="container mx-auto px-4 pt-6">
        <AdBanner variant="leaderboard" />
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* ── Featured articles ── */}
        {featured.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#f97316]" /> Kiemelt cikkek
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featured.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="group cursor-pointer rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 bg-white"
                >
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={article.img}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${article.color} opacity-60`} />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#f97316] text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                        ⭐ Kiemelt
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 flex items-center gap-2">
                      <span className="text-2xl">{article.emoji}</span>
                      <span className="text-white font-bold text-xs bg-black/30 px-2 py-0.5 rounded-full">{article.category}</span>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="bg-white/90 text-[#0f1f4a] font-black text-sm px-4 py-2 rounded-full shadow">
                        Elolvasom →
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-black text-gray-900 text-base leading-snug mb-2 group-hover:text-[#1e3a8a] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">{article.excerpt}</p>
                    <div className="border-t border-gray-100 pt-3 mb-3">
                      <ShareButtons
                        title={article.title}
                        text={article.excerpt}
                        url={typeof window !== "undefined" ? `${window.location.origin}/szakmester/tippek-trukkok` : "https://szakmester.hu/tippek-trukkok"}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                      <span className="flex items-center gap-1 text-[#1e3a8a] font-bold group-hover:gap-2 transition-all">
                        Elolvasom <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Billboard between featured and rest ── */}
        {featured.length > 0 && rest.length > 0 && (
          <div className="mb-8">
            <AdBanner variant="billboard" />
          </div>
        )}

        {/* ── All articles grid ── */}
        {rest.length > 0 && (
          <div>
            <h2 className="text-xl font-black text-[#0f1f4a] mb-4">
              {featured.length > 0 ? "További cikkek" : "Cikkek"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((article, idx) => (
                <div key={article.id} className="contents">
                  <div
                    key={`a-${article.id}`}
                    onClick={() => setSelectedArticle(article)}
                    className="group cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={article.img}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                        <span className="text-xl">{article.emoji}</span>
                        <span className="text-white text-[10px] font-bold">{article.category}</span>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-white/90 text-[#0f1f4a] font-black text-xs px-3 py-1.5 rounded-full shadow">
                          Elolvasom →
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-black text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-[#1e3a8a] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-gray-500 text-xs line-clamp-2 mb-3">{article.excerpt}</p>
                      <div className="border-t border-gray-100 pt-2.5 mb-2.5">
                        <ShareButtons
                          title={article.title}
                          text={article.excerpt}
                          url={typeof window !== "undefined" ? `${window.location.origin}/szakmester/tippek-trukkok` : "https://szakmester.hu/tippek-trukkok"}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                        <span className="flex items-center gap-1 text-[#1e3a8a] font-semibold">
                          Olvasás <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                  {/* Native ad after every 3rd article */}
                  {(idx + 1) % 3 === 0 && idx !== rest.length - 1 && (
                    <Link key={`native-ad-${idx}`} href="/hirdetes-feladasa">
                      <div className="cursor-pointer bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between p-5 h-full min-h-[220px]">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-3 block">Hirdetés</span>
                          <div className="text-3xl mb-3">🏗️</div>
                          <h3 className="font-black text-white text-sm leading-snug mb-2">
                            Szakmester.hu prémium pozíció — Az Ön vállalkozása ide kerülhetne!
                          </h3>
                          <p className="text-blue-200 text-xs leading-relaxed">
                            Napi 50 000+ látogató, célzott elérés, megbízható ügyfélkör.
                          </p>
                        </div>
                        <div className="mt-4">
                          <span className="inline-block bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-xs px-4 py-2 rounded-lg transition-colors">
                            Ajánlatkérés →
                          </span>
                          <div className="mt-2 text-[10px] text-white/30">szakmester.hu/reklamanyagok</div>
                        </div>
                      </div>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-xl font-bold">Nincs találat</p>
            <p className="text-sm mt-2">Próbáljon más keresőszót!</p>
          </div>
        )}

        {/* ── Newsletter CTA ── */}
        <div
          className="mt-12 rounded-3xl p-8 text-white text-center"
          style={{ background: "linear-gradient(135deg,#0f1f4a,#1e3a8a)" }}
        >
          <div className="text-4xl mb-3">📬</div>
          <h3 className="text-2xl font-black mb-2">Értesüljön az új cikkekről!</h3>
          <p className="text-blue-200 text-sm mb-5 max-w-md mx-auto">
            Hetente egyszer küldünk hasznos tippeket — spammentesen, csak a lényeg.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
            <Input placeholder="email@pelda.hu" className="flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/50 rounded-xl" />
            <button className="px-6 py-2.5 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black rounded-xl transition-all shrink-0">
              Feliratkozom
            </button>
          </div>
        </div>
      </div>
      <FloatingAd />
    </div>
  );
}
