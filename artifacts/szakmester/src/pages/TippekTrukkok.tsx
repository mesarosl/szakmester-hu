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
