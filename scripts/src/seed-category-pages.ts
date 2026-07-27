/**
 * Seed script: Kezdeti kategória leírások a szakmester.hu Mesterségek leírása oldalhoz
 */
import { db } from "@workspace/db";
import { szakmesterCategoryPagesTable } from "@workspace/db";

const PAGES = [
  {
    slug: "villanyszerelo",
    name: "Villanyszerelő",
    groupLabel: "Ház & Lakás",
    shortDescription: "Elektromos munkák, konnektorok, kapcsolók, biztosítéktáblák és új bekötések szakszerű elvégzése.",
    description: `A villanyszerelő (más nevén elektromos szakember) a lakások, házak és üzleti épületek elektromos rendszereit tervezi, szereli és karbantartja. Munkája nélkülözhetetlen minden épületben, hiszen az elektromos hálózat biztonságos működése alapvető feltétele az otthon biztonságos használatának.

Mikor érdemes villanyszerelőt hívni?
Ha konnektort, kapcsolót vagy lámpatartót szeretne cserélni vagy bővíteni, akkor érdemes szakembert felkeresni. Hasonlóképpen szükség van rá, ha a biztosítéktábla elavult vagy hibás, ha felújítás során új hálózatot kell húzni, vagy ha elektromos hiba (rövidzárlat, szakadás) merül fel.

Mire számítson?
A jó villanyszerelő mindig felmérést végez, mielőtt munkához fog. Ellenőrzi a meglévő hálózat állapotát, majd pontosan meghatározza, mi szükséges. A munkát minden esetben a vonatkozó elektromos szabványok szerint (MSZ EN 60364) végzi, és a befejezés után mérőszalaggal ellenőrzi a biztonságos működést.

Díjak, amire számítson:
Az óradíj általában 5 000–12 000 Ft/óra között mozog, de a pontos ár a feladat bonyolultságától és a helyszíntől is függ. Kisebb munkák (1-2 konnektor csere) 1-2 óra alatt elvégezhetők, míg teljes hálózatcsere több napot is igényel.`,
    servicesOffered: `Konnektor és kapcsoló csere, bővítés
Biztosítéktábla (elosztótábla) csere és bővítés
Új elektromos hálózat kiépítése (felújítás, bővítés)
Villanyóra csere, mérőhely kialakítás
LED lámpatest felszerelése és csere
Égősor, LED szalag, dekorációs világítás bekötése
Ventilátor bekötése
Elektromos padlófűtés bekötése
Biztosíték csere
Kültéri világítás szerelése
Riasztó és kamerarendszer elektromos bekötése
Elektromos hiba felderítése, javítása`,
    avgPrice: "5 000 – 12 000 Ft/óra",
    metaTitle: "Villanyszerelő szakemberek | szakmester.hu",
    metaDescription: "Megbízható villanyszerelők Magyarország-szerte. Konnektor csere, biztosítéktábla, új hálózat kiépítése. Kérjen ajánlatot most!",
    keywords: "villanyszerelő, elektromos szerelő, konnektor csere, biztosítéktábla csere, elektromos hálózat, villanyszerelő ára",
  },
  {
    slug: "vizvezetekszerelo",
    name: "Vízvezetékszerelő",
    groupLabel: "Ház & Lakás",
    shortDescription: "Csövek, csapok, vízórák szerelése, szivárgások és dugulások elhárítása, fürdőszoba korszerűsítés.",
    description: `A vízvezetékszerelő az épületek víz- és szennyvízhálózatával foglalkozik. Feladata a hideg- és melegvíz-hálózat kiépítése, karbantartása és javítása, valamint a szennyvízelvezetés biztosítása.

Mikor érdemes vízvezetékszerelőt hívni?
Ha csap szivárog, ha a lefolyó eldugult, ha a WC-tartály nem tölt vagy folyton csorog, esetleg ha a nyomás lecsökkent a csapokban — mindezekben az esetekben szükség van a szakemberre. Fürdőszoba- és konyhafelújításnál, új mosdó vagy tusolókabinett beépítésekor szintén nélkülözhetetlen.

Mire számítson?
A szakember először felmérést végez: megnézi a csövek állapotát, megkeresi a szivárgás helyét, megállapítja, mi szükséges. Régebbi épületekben előfordulhat, hogy a gáz- vagy acélcsöveket korszerű műanyag (PPR, PEX) csövekre kell cserélni.

Díjak:
Óradíj általában 4 500–10 000 Ft/óra, a kisebb javítások 1-2 óra alatt elvégezhetők.`,
    servicesOffered: `Csapszivárgás javítása, csap csere
WC-tartály javítása, csere
Mosdó, zuhanytálca, fürdőkád bekötése
Szivárgó cső javítása, csőcsere
Dugulás elhárítása (gépi spirálozás is)
Vízóra csere, leszereléssel
Bojler (villanybojler, gázbojler) bekötése
Melegvízbekötés kialakítása
Mosógép, mosogatógép bekötése
Konyhai csap csere
Fürdőszoba teljes átszerelése
Kerti csap bekötése, locsolórendszer`,
    avgPrice: "4 500 – 10 000 Ft/óra",
    metaTitle: "Vízvezetékszerelő szakemberek | szakmester.hu",
    metaDescription: "Megbízható vízvezetékszerelők a közelben. Csap csere, duguláselhárítás, fürdőszoba felújítás. Azonnali segítség!",
    keywords: "vízvezetékszerelő, csap csere, duguláselhárítás, fürdőszoba szerelő, csőcsere, vízóra csere",
  },
  {
    slug: "gazszerelo",
    name: "Gázszerelő-fűtésszerelő",
    groupLabel: "Ház & Lakás",
    shortDescription: "Gázkazán csere, fűtési rendszer szerelése, radiátorok, padlófűtés és gázkészülékek szakszerű bekötése.",
    description: `A gázszerelő-fűtésszerelő az épületek fűtési rendszereivel és gázberendezéseivel foglalkozik. Munkájához hatósági engedéllyel (gázszerelői jogosítvány) kell rendelkeznie, mivel a gázvezetékek hibás szerelése életveszélyes lehet.

Mikor érdemes gázszerelőt hívni?
Gázszag esetén azonnal! Hívja a 104-es gázszolgáltatói ügyeleti számot, majd a gázszerelőt. Egyébként: ha a kazán nem fűt vagy hibakóddal leáll, ha radiátorok nem melegednek fel, ha fűtési rendszert kell korszerűsíteni, gázvezetéket kell bővíteni vagy új gáztűzhelyt kell bekötni.

Gázszerelőt kizárólag hatósági engedéllyel rendelkező szakember végezhet! Mindig ellenőrizze a bizonyítványt.

Díjak:
Óradíj: 7 000–15 000 Ft/óra, gázkazán csere: 30 000–80 000 Ft (anyagköltség nélkül).`,
    servicesOffered: `Gázkazán csere és beüzemelés
Kondenzációs kazán telepítése
Fűtési rendszer teljes kiépítése
Radiátor csere, bővítés
Padlófűtés kiépítése és beüzemelése
Légtelenítés, rendszernyomás beállítása
Gáztűzhely, gázsütő bekötése
Bojler, átfolyós vízmelegítő bekötése
Gázmérő csere (koordinálással)
Hőmérséklet-szabályozó (termosztát) telepítése
Éves kazán karbantartás, szerviz`,
    avgPrice: "7 000 – 15 000 Ft/óra",
    metaTitle: "Gázszerelő-fűtésszerelő szakemberek | szakmester.hu",
    metaDescription: "Engedéllyel rendelkező gázszerelők és fűtésszerelők az egész országban. Kazáncsere, fűtési rendszer, radiatorcrsere. Kérjen ajánlatot!",
    keywords: "gázszerelő, fűtésszerelő, gázkazán csere, fűtési rendszer, radiátor csere, padlófűtés, kondenzációs kazán",
  },
  {
    slug: "komuves",
    name: "Kőműves",
    groupLabel: "Ház & Lakás",
    shortDescription: "Falazás, bontás, betonozás, alapozás, vakolás és minden kőmíves jellegű építési munka.",
    description: `A kőműves az egyik legalapvetőbb építőipari szakma. A kőműves téglafalakat, blokk- és pórusbetonból készült falakat rak, betonoz, alapot készít, bont, varaszt és az épületek szerkezeti munkáit végzi.

Mikor érdemes kőmuvest hívni?
Ha falat kell bontani, nyílást kell vágni (ajtó, ablak), ha új falrészt kell felrakni, ha vizes helyiséget kell kialakítani. Nyílászáró csere előtt az ablak- vagy ajtónyílás módosítása is kőmíves munka. Pincefalak, teraszok, kerítések, lépcsők és garázsok is a kőmíves feladatai közé tartoznak.

Mire számítson?
A kőmíves munka általában sokat porozó, ütős munka, amivel járó kellemetlenségekre érdemes felkészülni. Pontos felmérés után a szakember megmondja, mennyi anyagra és munkaidőre van szükség.

Díjak:
5 000–12 000 Ft/óra, de sok esetben m² alapon árazzák (pl. falazás 3 000–8 000 Ft/m²).`,
    servicesOffered: `Falazás (tégla, Ytong, blokk)
Ajtó és ablaknyílás vágása, kialakítása
Válaszfal építése, bontása
Betonozás (aljzat, alap, pillér)
Vakolás (belső, kültéri)
Teraszburkolat, lépcsők kialakítása
Kerítés alapozása, pillérsor
Gépészeti átjárók, kürtők kialakítása
Garázsajtó-nyílás bővítése
Vizes helyiség (fürdőszoba, WC) kialakítása
Pince falainak javítása, megerősítése`,
    avgPrice: "5 000 – 12 000 Ft/óra",
    metaTitle: "Kőműves szakemberek | szakmester.hu",
    metaDescription: "Megbízható kőmívesek az egész országban. Falazás, bontás, betonozás, ajtó- és ablaknyílás vágás. Gyors ajánlatkérés!",
    keywords: "kőmíves, kőmíves munka, falazás, bontás, betonozás, nyílás vágás, kőmíves ár",
  },
  {
    slug: "festo",
    name: "Festő-mázolő",
    groupLabel: "Ház & Lakás",
    shortDescription: "Beltéri és kültéri festési munkák, hengerezés, tapétázás, mázolás és homlokzatfestés.",
    description: `A festő-mázolő az épületek belső és külső felületeinek szépítésével, dekoratív burkolásával foglalkozik. A szakmunkás nemcsak festéket visz fel — előkészíti a felületet, kijavítja a repedéseket, gondoskodik a szép és tartós végeredményről.

Mikor érdemes festőt hívni?
Bármikor, ha a falak, mennyezetek megkoptak, elszíneződtek, ha felújítást tervez, ha beköltözés előtt frissíteni szeretne egy lakást, vagy ha a kültéri homlokzat tönkrement. Tapétázásnál is nélkülözhetetlen a szakemberek segítsége, különösen kényes felületeknél.

Mit foglal magában a munka?
A felület előkészítése (glettelés, csiszolás, alapozás) sokszor több időt vesz igénybe, mint maga a festés — de ez biztosítja a hosszantartó szép eredményt. Kültéri munkáknál állványzat és speciális, időjárásálló anyagok szükségesek.

Díjak:
2 500–6 000 Ft/m² (anyaggal együtt), óradíj: 4 000–9 000 Ft.`,
    servicesOffered: `Beltéri falak, mennyezetek festése
Kültéri homlokzat festése
Glettezés, simítás, glettreparálás
Tapétázás (papír, vlies, üvegszövet tapéta)
Tapétabontás
Lakkozás (padló, bútor, ajtó, ablak)
Mázolás (olaj, alkid)
Díszítőfestés, strukturált felületek
Radiátor festése
Alumínium szerkezetek (ablakok, kapu) felújítása
Pincék, garázsok meszelése`,
    avgPrice: "2 500 – 6 000 Ft/m²",
    metaTitle: "Festő-mázolő szakemberek | szakmester.hu",
    metaDescription: "Profi festők és mázolók az egész országban. Beltéri és kültéri festés, tapétázás, homlokzatfelújítás. Ingyenes árajánlat!",
    keywords: "festő, mázolő, festő szakember, beltéri festés, kültéri festés, homlokzatfestés, tapétázó",
  },
  {
    slug: "burkolo",
    name: "Burkoló-csempéző",
    groupLabel: "Ház & Lakás",
    shortDescription: "Csempe, járólap, kőburkolat és padlóburkolat szakszerű lerakása lakásban és üzletekben.",
    description: `A burkoló-csempéző kerámia, porcelán, kő vagy egyéb burkolólapokat rak le falakra és padlóra. A munka pontosságot és esztétikai érzéket igényel — egy szép, egyenletes burkolat évtizedekre szóló élményt jelent.

Mikor érdemes burkolót hívni?
Fürdőszoba, konyha vagy előszoba felújításakor, ha csempék eltörtek vagy leváltak, ha az aljzatot teraszra, garázsba szeretné burkolni, vagy akár lépcsőkre.

Mire számítson?
A burkoló először megszervezi az aljzatot: esetleg aljzatleveling szükséges, hogy vízszintes legyen a felület. Utána meghatározza a fugahálót, és precízen lerakja a lapokat. A fugazás és a szilikonozás is a munka része. Jó burkoló mesterrel számítson 2–4 hetes átfutásra egy fürdőszoba esetén.

Díjak:
4 000–9 000 Ft/m² (munkadíj, anyag nélkül).`,
    servicesOffered: `Fürdőszoba csempézése (fal és padló)
Konyhai csempe és burkolat
Előszoba, folyosó járólapozása
Terasz burkolása (fagyálló lapok)
Garázs aljzatburkolat
Lépcsők burkolása
Mozaik burkolatok
Kőburkolat (márvány, gránit, travertin)
Meglévő csempe javítása, csere
Hőálló burkolat (kandalló körül)
Fugázás, szilikonozás`,
    avgPrice: "4 000 – 9 000 Ft/m²",
    metaTitle: "Burkoló-csempéző szakemberek | szakmester.hu",
    metaDescription: "Profi burkolók és csempézők az egész országban. Fürdőszoba, konyha, terasz burkolás. Gyors ajánlat!",
    keywords: "burkoló, csempéző, csempézés, járólapozás, fürdőszoba burkolás, burkoló ár, kőburkolat",
  },
  {
    slug: "asztalos",
    name: "Asztalos",
    groupLabel: "Ház & Lakás",
    shortDescription: "Beépített bútorok, szekrények, konyhapult, ajtók, ablakok és egyedi faipari munkák készítése.",
    description: `Az asztalos fából és faipari anyagokból (MDF, forgácslap, tömörfa) készít bútorákat, beépített szekrényeket, konyhabútorokat, ajtókat és ablakkereteket. A szakmán belül megkülönböztetünk bútorasztalost, épületasztalost és finomasztaloson (parkettás, belsőépítészettel foglalkozó) asztalost.

Mikor érdemes asztalost hívni?
Egyedi beépített szekrények, gardróbok, konyhák tervezésekor és kivitelezésekor. Nyílászárók — ajtók, ablakok — cseréjekor, felújításakor. Padló parkettajavítás esetén, vagy ha egyedi bútort szeretne, amit nem kapni készen a boltban.

Mire számítson?
Az asztalos általában helyszíni felmérést végez, majd ajánlatot ad. Nagyobb munkáknál (pl. teljes konyhabútor) a tervrajz és a megrendelés után 2–6 hétre van szükség a gyártásra, majd 1–3 napra a beszerelésre.

Díjak:
8 000–18 000 Ft/óra (helyszíni munka), egyedi bútor: anyag és méret szerint.`,
    servicesOffered: `Beépített szekrény, gardrób készítése
Konyhabútor gyártása és beszerelése
Nappali szekrénysor
Laminált padló, parketta lerakása
Ajtó csere, beépítése
Ablakkeret javítás, csere
Lépcső burkolása fával
Faburkolat (lambéria, padlóburkolat)
Egyedi asztal, szék, polc gyártása
Konyhai sziget kialakítása
Padlástér beépítése faszerkezettel`,
    avgPrice: "8 000 – 18 000 Ft/óra",
    metaTitle: "Asztalos szakemberek | szakmester.hu",
    metaDescription: "Egyedi bútorok, beépített szekrények, konyhabútorok és nyílászárók asztalosi szakértelemmel. Ajánlatkérés most!",
    keywords: "asztalos, egyedi bútor, beépített szekrény, konyhabútor, ajtó csere, parketta lerakás, asztalos ár",
  },
  {
    slug: "lakatos",
    name: "Lakatos",
    groupLabel: "Ház & Lakás",
    shortDescription: "Zárcsere, biztonsági zárak, acélszerkezetek, kerítések, kapuk és fémszerkezetek gyártása és szerelése.",
    description: `A lakatos fémipari munkákat végez: zárakat cserél, biztonsági ajtókat, rácsokat, kerítéseket és kapukat szerel, acélszerkezeteket gyárt. A lakatosszakma területei közé tartozik a zárnok (zárcsere, vésznyitás), az épületlakatos (kerítések, kapuk) és a szerkezeti lakatos (tartószerkezetek, korlátok).

Mikor érdemes lakatos szakembert hívni?
Ha elveszett a kulcs és be van zárva, ha a zár meghibásodott, ha be akar törni valaki és biztonsági zárat kér, ha kerítést, kaput kell felszerelni vagy javítani, ha fémkorlátot, lépcsőrácsot kell készíteni.

Mire számítson?
A zárcserés munkák általában 1–2 óra alatt elvégezhetők. Korlátok, kerítések gyártása esetén előbb méret szerint ajánlatot kell kérni, majd gyártási idő (1–3 hét) és beszerelés szükséges.

Díjak:
Zárcsere: 15 000–40 000 Ft (anyaggal), óradíj: 6 000–12 000 Ft.`,
    servicesOffered: `Zárcsere (hengerzár, biztonsági zár, pánikzár)
Vésznyitás (kizárva a lakásból)
Biztonsági ajtó beszerelése
Ablakrács, ajtórács gyártása és felszerelése
Kerítés, kapu készítése, javítása
Automatikus garázskapu beszerelése
Acélkorlát, lépcsőrács gyártása
Postaláda, szekrény zárolása
Fémszerkezetek hegesztése, javítása
Rozsdás elemek felújítása
Lemezfedések (pl. erkély perem, párkány)`,
    avgPrice: "6 000 – 12 000 Ft/óra",
    metaTitle: "Lakatos szakemberek | szakmester.hu",
    metaDescription: "Megbízható lakatosok zárcsere, kerítés, kapu és fémszerkezetek ügyében. Azonnali vésznyitás is elérhető!",
    keywords: "lakatos, zárcsere, vésznyitás, kerítés gyártás, biztonsági zár, kapu beszerelés, lakatos ár",
  },
  {
    slug: "klima",
    name: "Klíma-hőszivattyú",
    groupLabel: "Ház & Lakás",
    shortDescription: "Légkondicionáló és hőszivattyú beszerelés, karbantartás, szerviz és javítás.",
    description: `A klímaszerelő légkondicionáló és hőszivattyú berendezéseket szerel be, tart karban és javít. Mivel ezek a berendezések hűtőközeggel (freonnal) dolgoznak, a szakembernek hatósági engedéllyel (F-gáz tanúsítvány) kell rendelkeznie.

Mikor érdemes klímaszerelőt hívni?
Nyár előtt, ha klímaberendezést kíván beszereltetni. Éves karbantartáshoz (szűrőtisztítás, fertőtlenítés, nyomásellenőrzés). Ha a klíma nem hűt/fűt megfelelően, hangos működést észlel, hibakódot jelez.

Mire számítson?
A berendezés telepítése általában fél napot vesz igénybe. Az elhelyezés megtervezése fontos: a kültéri egység árnyékolt, jól szellőző helyre kerüljön, a beltéri egység huzatmentesen fújjon.

Díjak:
Beszerelés (egy split klíma): 30 000–70 000 Ft (anyag nélkül). Karbantartás: 10 000–20 000 Ft.`,
    servicesOffered: `Split klímaberendezés beszerelése
Multi-split rendszer telepítése
Kazettás, csatornás klíma beszerelése
Hőszivattyú telepítése és beüzemelése
Éves karbantartás (szűrőtisztítás, fertőtlenítés)
Freonpótlás (F-gáz engedéllyel)
Hibadiagnosztika, javítás
Vezérlő, távirányító csere
Csővezeték-rendszer kialakítása
Régi klíma leszereléése`,
    avgPrice: "30 000 – 70 000 Ft (beszerelés)",
    metaTitle: "Klímaszerelő szakemberek | szakmester.hu",
    metaDescription: "F-gáz engedéllyel rendelkező klímaszerelők. Beszerelés, karbantartás, szerviz. Hőszivattyú telepítés is!",
    keywords: "klímaszerelő, klíma beszerelés, klíma karbantartás, hőszivattyú, split klíma, klíma szerviz",
  },
  {
    slug: "napelem",
    name: "Napelem telepítő",
    groupLabel: "Ház & Lakás",
    shortDescription: "Napelemes rendszerek tervezése, beszerelése, beüzemelése és karbantartása lakóépületeken.",
    description: `A napelem-telepítő napelemes rendszereket (PV rendszerek) tervez, telepít és tart karban. A napenergia felhasználása az egyik leggyorsuló szektor az energetikában — a jól megtervezett rendszer évtizedekig üzemel és jelentősen csökkenti a villanyszámlát.

Mikor érdemes napelem-telepítőt hívni?
Ha saját ingatlanán ki akarja váltani a villamos energiát részben vagy teljesen, ha meglévő rendszere nem teljesít megfelelően, vagy ha bővíteni szeretné kapacitását.

Mit foglal magában?
A tervezés a tetőfelület, lejtszög és égtáj meghatározásával kezdődik. Ezután a rendszer (panelek száma, inverter típusa, akkumulátor szükségessége) megtervezése, majd a fizikai telepítés, bekötés és beüzemelés következik. Az áramszolgáltatónak be kell jelenteni a rendszert.

Díjak:
3–15 kW-os rendszer: 1,5–5 millió Ft (anyaggal együtt), 20+ éves megtérülési idő.`,
    servicesOffered: `Napelemes rendszer tervezése (kW szükséglet meghatározása)
Napelem panelek telepítése (tető, homlokzat, talaj)
Inverter beszerelése, bekötése
Akkumulátor tárolórendszer telepítése
Okos mérő, monitoring rendszer beszerelése
Rendszer beüzemelése és próbaterhelés
HÉSZ nyilatkozat, áramszolgáltató bejelentés
Meglévő rendszer bővítése
Éves karbantartás, szerviz
Paneltisztítás`,
    avgPrice: "1 500 000 – 5 000 000 Ft (teljes rendszer)",
    metaTitle: "Napelem telepítő szakemberek | szakmester.hu",
    metaDescription: "Engedéllyel rendelkező napelem-telepítők az egész országban. Tervezés, beszerelés, beüzemelés. Villanyköltség csökkentés!",
    keywords: "napelem telepítő, napelemrendszer, PV rendszer, napenergia, napelem ára, inverter, akkumulátor",
  },
  {
    slug: "kertesz",
    name: "Kertész-tájrendező",
    groupLabel: "Ház & Lakás",
    shortDescription: "Kert tervezés, telepítés, gyepszőnyeg, öntözőrendszer, fák metszése és karbantartás.",
    description: `A kertész-tájrendező a kertek kialakításával, fenntartásával és szépítésével foglalkozik. A kertészeti munkák köre rendkívül széles: a füvesítéstől az öntözőrendszerek telepítéséig, a növények gondozásától a kerti kő- és faépítményekig minden beletartozik.

Mikor érdemes kertészt hívni?
Ha új kertet kell kialakítani (beköltözés, telekvásárlás után), ha a kert elvadult és rendbe kell hozni, ha öntözőrendszert szeretne telepíteni, ha régi fákat kell metszeni vagy kivágni, esetleg ha díszkert tervezésébe és kivitelezésébe szeretne fogni.

Díjak:
Karbantartó kertészet: 3 000–6 000 Ft/óra. Tájrendezés: m² alapon, projekt szerint.`,
    servicesOffered: `Gyepszőnyeg telepítése, bevetése
Virágágy, borderkert kialakítása
Öntözőrendszer tervezése és telepítése
Fa- és cserje metszés
Favágás, csonkolás
Gyomirtás, gépi kaszálás
Kőkert, kavicságy kialakítása
Kerti tó kialakítása
Sövény ültetése és nyírása
Cserebokrok, díszfák ültetése
Talajjavítás, trágyázás
Kerti lépcsők, járdák kialakítása
Kert teleltetése, mulcsozás`,
    avgPrice: "3 000 – 6 000 Ft/óra",
    metaTitle: "Kertész-tájrendező szakemberek | szakmester.hu",
    metaDescription: "Megbízható kertészek és tájrendezők az egész országban. Kertépítés, öntözőrendszer, gyepszőnyeg, favágás.",
    keywords: "kertész, tájrendező, kertépítés, öntözőrendszer, gyepszőnyeg, favágás, kertész ár",
  },
  {
    slug: "autoszerelo",
    name: "Autószerelő",
    groupLabel: "Autó & Jármű",
    shortDescription: "Motor, fékalkatrészek, vezérlés, olajcsere és általános autójavítás minden autótípusnál.",
    description: `Az autószerelő az egyik legkeresettebb mesterség — szinte minden háztartásban van személygépkocsi, és azok rendszeres karbantartásra, időnként javításra szorulnak. A profi autószerelő nemcsak olajt cserél — komplex motorhibákat, elektromos problémákat és karosszériahibákat is diagnosztizál és javít.

Mikor érdemes autószerelőt hívni?
Ha a motor jelzőlámpa felgyullad, ha furcsán viselkedik az autó, ha fékhiba lép fel, ha csikorog, koppog vagy vibráció érződik. Rendszeres karbantartáshoz (olajcsere, szűrők) és műszaki vizsga előtt is érdemes felkeresni.

Mire számítson?
A legtöbb autószerelő előbb hibadiagnosztikát végez (OBD-szkennerrel), majd megmondja, mi szükséges. Kérjen előzetes árajánlatot!

Díjak:
Óradíj: 5 000–12 000 Ft, diagnosztika: 5 000–15 000 Ft.`,
    servicesOffered: `Olajcsere, szűrők cseréje (olaj, levegő, pollen, üzemanyag)
Féktárcsák, fékbetétek cseréje
Gumiabroncs csere, centírozás
Akkumulátor csere
Vezérszíj, vezérlánc csere
Hűtővíz rendszer (termosztát, szivattyú)
Felfüggesztés (lengéscsillapítók, rugók)
Tengelykiegyenlítés
Kipufogó rendszer javítása
Üvegmosó, ablakmosó rendszer
OBD hibadiagnosztika
Klíma gáztöltés`,
    avgPrice: "5 000 – 12 000 Ft/óra",
    metaTitle: "Autószerelő szakemberek | szakmester.hu",
    metaDescription: "Megbízható autószerelők a közelben. Olajcsere, fékek, diagnosztika és általános javítás minden autótípusnál.",
    keywords: "autószerelő, autójavítás, olajcsere, fékcsere, hibadiagnosztika, autószerelő ár",
  },
  {
    slug: "gumiszereolo",
    name: "Gumiszerelő",
    groupLabel: "Autó & Jármű",
    shortDescription: "Szezonális gumicsere, centírozás, kiegyensúlyozás és gumijavítás gyorsan és megbízhatóan.",
    description: `A gumiszerelő elsősorban az autók gumiabroncsainak cseréjével, javításával és centírozásával foglalkozik. A szezonális gumicsere (tavasz és ősz) a legforgalmasabb időszak — ilyenkor érdemes előre időpontot foglalni.

Mikor érdemes gumiszerelőt hívni?
Szezonális gumiváltáshoz (nyári/téli), defekt esetén, ha a gumiabroncs kopott vagy sérült, ha az autó húzó vagy rezeg 90 km/h felett (kiegyenlítés kell), ha felni sérül és kerékpárállítás szükséges.

Mire számítson?
Egy gumiváltás általában 30–60 perc. Előzetes foglalással elkerülhető a várakozás. Ha gumitárolást is vállal a szerelő, az kényelmes megoldás a szezonon kívüli gumiknak.

Díjak:
Gumiváltás (4 kerék): 5 000–12 000 Ft. Kiegyensúlyozás: 2 000–5 000 Ft.`,
    servicesOffered: `Szezonális gumiváltás (4 kerekű)
Gumidefekt javítása (belső folt)
Kiegyensúlyozás (2D és 3D)
Nyomásszabályozó (TPMS) szenzor csere
Kerékkiegyenlítés (geometria beállítás)
Felni csere
Kopott gumi csere (egyenként is)
Gumitárolás
Teherautó gumiszerelés
Motorkerékpár gumicsere`,
    avgPrice: "5 000 – 12 000 Ft (4 kerék csere)",
    metaTitle: "Gumiszerelő szakemberek | szakmester.hu",
    metaDescription: "Gyors és megbízható gumiszerelők a közelben. Szezonális gumicsere, defektjavítás, kiegyensúlyozás.",
    keywords: "gumiszerelő, gumicsere, gumiváltás, centírozás, defektjavítás, téli gumi, nyári gumi",
  },
  {
    slug: "takaritas",
    name: "Takarítás-háztartás",
    groupLabel: "Ház & Lakás",
    shortDescription: "Lakás, iroda és épület takarítás: rendszeres, egyszeri nagytakarítás és beköltözés előtti/utáni takarítás.",
    description: `A takarítószolgáltatás egyre keresettebb — nemcsak irodákban és üzleti épületekben, hanem lakásokban is. A profi takarítócég vagy magán takarítószemély alapos és megbízható munkát végez, ami sok időt és energiát spórol meg a megbízónak.

Mikor érdemes takarítót hívni?
Rendszeres heti, kéthetente vagy havi takarításhoz, nagytakarításhoz (karácsony, nyár, tavaszi nagytakarítás), beköltözés előtti vagy kiköltözés utáni takarításhoz, parti vagy rendezvény utáni takarításhoz.

Mire számítson?
A profi takarítók saját eszközöket és vegyszereket hoznak. Érdemes pontosan megbeszélni előre, mit takarítanak ki és mit nem (pl. ablakmosás, hűtő, sütő belülről).

Díjak:
2 000–4 500 Ft/óra, nagytakarítás: 30 000–80 000 Ft (lakásmérettől függően).`,
    servicesOffered: `Rendszeres heti/kéthetente lakástakarítás
Nagytakarítás (tavaszi, őszi)
Beköltözés előtti / kiköltözés utáni takarítás
Irodatakarítás
Ablaktisztítás
Lépcsőházak takarítása
Szőnyegtisztítás (kiszállással)
Konyha alapos takarítása (berendezések belülről)
Fürdőszoba fertőtlenítő takarítás
Garázs, pince takarítás
Ipari takarítás (csarnokok, gyárak)
Rendezvény utáni takarítás`,
    avgPrice: "2 000 – 4 500 Ft/óra",
    metaTitle: "Takarítás szakemberek | szakmester.hu",
    metaDescription: "Megbízható takarítócégek és magán takarítók a közelben. Nagytakarítás, rendszeres takarítás, beköltözés előtti tisztítás.",
    keywords: "takarítás, takarítócég, nagytakarítás, lakástakarítás, irodatakarítás, beköltözés előtti takarítás",
  },
  {
    slug: "ablakcsere",
    name: "Ablakcsere-nyílászáró",
    groupLabel: "Ház & Lakás",
    shortDescription: "Műanyag, fa és alumínium ablakok és ajtók cseréje, beépítése és javítása.",
    description: `A nyílászáró (ablak és ajtó) csere és beszerelés specialistája az épületek hő- és hangszigetelését javítja, miközben a biztonsági funkciókat is fejleszti. Modern műanyag ablakok drasztikusan csökkenthetik a fűtési kiadásokat.

Mikor érdemes nyílászáró-cserét fontolóra venni?
Ha az ablakok párásodnak belül (a szigetelés meghibásodott), ha tömítés megsérült és huzat érzik, ha faablak rothadt vagy kilóg, ha a ház energetikai besorolásán javítani szeretne. Nyílászárócsere ÁFA-kedvezmény is igényelhető felújítási programok keretében.

Mire számítson?
A szakember kimér, megrendeli az ablakokat (gyártási idő 2–4 hét), majd visszaér besperlni. A beépítés után kőmíves munkára is szükség lehet (díszítőléc, vakolás).

Díjak:
Ablakcsere (1 ablak, anyaggal): 50 000–150 000 Ft mérettől és minőségtől függően.`,
    servicesOffered: `Műanyag ablakok méretre gyártása és beszerelése
Faablakok felújítása, tömítés csere
Alumíniumablakok beszerelése
Erkélyajtó csere
Bejárati ajtó csere (biztonsági is)
Garázskapu beépítése
Ablakfelújítás (festés, tömítés csere)
Párakiválás javítása (üveg csere)
Szúnyogháló beszerelése
Redőny, árnyékoló beszerelése`,
    avgPrice: "50 000 – 150 000 Ft/ablak (anyaggal)",
    metaTitle: "Ablakcsere és nyílászáró szakemberek | szakmester.hu",
    metaDescription: "Ablakcsere, ajtócsere és nyílászáró-beszerelés szakemberek. Hőszigetelés javítása, párakiválás megszüntetése.",
    keywords: "ablakcsere, nyílászáró csere, műanyag ablak, ablak beszerelés, bejárati ajtó csere, ablak ár",
  },
  {
    slug: "gipszkartonos",
    name: "Gipszkartonozó",
    groupLabel: "Ház & Lakás",
    shortDescription: "Gipszkarton válaszfalak, álmennyezetek, álpadlók és kazettás mennyezetek kialakítása.",
    description: `A gipszkarton-szerelő (gipszkartonos) gipszkarton lapokból és profilokból falakat, álmennyezeteket és más épületszerkezeti elemeket alakít ki. A gipszkarton rendkívül sokoldalú anyag: könnyen formálható, jó tűz- és hangszigetelő, és gyorsan felépíthető.

Mikor érdemes gipszkartonost hívni?
Szoba átalakításakor, ha válaszfalat kell kialakítani vagy lebontani, ha álmennyezetet, kazettás mennyezetet tervez, ha beépített szekrényt, TV-falat kíván kialakítani, ha burkolás előtt egyenetlen falat kell szabályossá tenni.

Mire számítson?
A gipszkarton fal gyorsan épül, de az elengedhetetlen simítás és festés idejét is be kell kalkulálni.

Díjak:
Falak, mennyezetek: 4 000–9 000 Ft/m² (anyaggal).`,
    servicesOffered: `Gipszkarton válaszfal építése
Álmennyezet kialakítása
Kazettás, lépcsős mennyezet
TV-fal, kandallóburkolat
Beépített szekrény/niche kialakítása
Hangszigetelő falak
Tűzálló gipszkarton (lépcsőházakban)
Vizes helyiség (fürdőszoba, konyha) gipszkarton
Csúszásgátló padló (álpadló)
Süllyesztett lámpatartó keret kialakítása`,
    avgPrice: "4 000 – 9 000 Ft/m²",
    metaTitle: "Gipszkartonozó szakemberek | szakmester.hu",
    metaDescription: "Gipszkarton falak, álmennyezetek és TV-falak kialakítása profi szakemberekkel. Gyors, tiszta munka!",
    keywords: "gipszkartonos, gipszkarton fal, álmennyezet, kazettás mennyezet, TV-fal, válaszfal",
  },
];

async function main() {
  console.log(`Seeding ${PAGES.length} category pages...`);
  for (const page of PAGES) {
    await db
      .insert(szakmesterCategoryPagesTable)
      .values(page)
      .onConflictDoNothing();
    process.stdout.write(".");
  }
  console.log(`\nDone! Seeded ${PAGES.length} category pages.`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
