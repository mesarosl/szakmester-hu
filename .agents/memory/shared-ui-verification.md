---
name: Országos közös UI ellenőrzése
description: A közös felület fordítási ellenőrzése, a lapozó CSS-sorrendje és a regisztrációs szünet közvetlen útvonalai.
---

## Teljes országos egyezés bizonyítása

Az „országos tükör” elnevezés, sikeres feltöltési bizonylat vagy azonos slider nem bizonyítja, hogy az országos alkalmazás minden oldala és funkciója az eredeti magyar felépítést használja.

**Why:** A lengyel oldal korábbi tükörpublikáció mellett is külön, egyszerűsített információs alkalmazás maradt. A tulajdonos ismételten teljes, országra igazított egyezést kért, nem egyetlen vizuális blokk javítását.

**How to apply:** A ténylegesen éles alkalmazást, útvonalakat, keresőket, fiókfolyamatokat és admint külön ellenőrizd. A betöltött modulok listája csak forráshivatkozási bizonyíték; a részleges felületi javítást soha ne nevezd teljes országos helyreállításnak.


A közös országos felület változását ne tekintsd ellenőrzöttnek pusztán a levélprojekt típusellenőrzése vagy a Vite build sikere alapján. Előbb a közös könyvtár deklarációit kell újraépíteni, utána a fogyasztókat ellenőrizni és legalább a változott állapotot megjeleníteni.

**Why:** Régi deklarációkkal a kötelező főoldali mező hiánya átment a korábbi ellenőrzésen, de a német országoldal futás közben összeomlott.

**How to apply:** Több országot használó közös komponensnél legyen külön közös-könyvtár és fogyasztói ellenőrzés. Az azonos specifikusságú régi lapozó CSS-t egy másodszori stílusimport felülírhatja; az illusztrált változatot külön, összetett osztályszelektorral és szűk képernyőn is ellenőrizd.

Régi flex-alapos osztály megtartásával gridre váltott főoldali blokk örökölheti a korábbi keresztirányú igazítást; a sikeres képbetöltés mellett a képpanel és a választók magassága nulla lehet.

**Why:** A román portál új képes blokkján a build és a hálózati ellenőrzés sikeres volt, de a régi középre igazítás miatt asztalon csak a cím maradt látható. A mobilos javítás önmagában nem oldotta meg az asztali összeomlást.

**How to apply:** Elrendezési modell váltásakor az igazítást is határozd meg kifejezetten; abszolút pozicionált képtartalomnál a konténer tényleges szélességét és magasságát ellenőrizd mindkét nézetben. A helyi javítás képe nem helyettesíti a feltöltés utáni éles ellenőrzést.

A régi és az újabb React-felület ugyanazon éles útvonalon eltérő adatforrást használhat. A külön overlay betöltése nem bizonyítja, hogy a látható szűrőt az vezérli.

**Why:** A munkakeresői űrlap már az önálló szakmalistát mutatta, miközben a kereső meglévő React-panelje miatt az overlay nem aktiválódott, és a kereső még a mesterkatalógust használta.

**How to apply:** A látható választót és a tényleges hálózati adatforrását ellenőrizd. Közös listák szétválasztásakor a komponensen kívüli származtatott listákat is válaszd szét; a mesterek állandói maradjanak változatlanok.

A főoldali mesterkereső külön kategóriapillanatképe eltérhet a nyilvános/admin által kezelt szakmalistától: a kategóriaoldal működése önmagában nem igazolja a főoldali választó teljességét.

**Why:** A magyar és holland főoldali választó 139 kategóriát kínált, miközben a hozzájuk tartozó, már meglévő országos jegyzék 195 elemet tartalmazott. A magyar exportot a holland országos nevek helyére másolni hibás javítás lett volna.

**How to apply:** Minden ország főoldali választóját külön hasonlítsd össze annak hiteles, helyi nyelvű katalógusával; őrizd meg a meglévő azonosítókat és nevet, és a még nem jóváhagyott országos listát ne bővítsd más ország adataival.

A mobilos grid-felülírás specifikussága érje el az asztali szabályét; a betöltött képek száma nem bizonyítja a szövegek olvashatóságát.

**Why:** A láblécben mind a 13 zászló betöltődött és nem volt vízszintes túlcsordulás, de egy erősebb asztali szabály megtartotta a képek kétsoros elhelyezését. A zászlók ráfedtek az országnévre; ezt csak a tényleges mobilképen lehetett észrevenni.

**How to apply:** A változott töréspontot nézd meg képen is. Ellenőrizd a kép és felirat egymáshoz viszonyított helyét, ne csak a kártyaszámot, képméretet és betöltési állapotot.

A fejléc szüneteltetési felirata önmagában nem szünetelteti a közvetlen régi regisztrációs űrlapokat.

**Why:** Országos szerepkör-tájékoztatók mellett régi közvetlen útvonalon még aktív küldési kezelő maradhatott.

**How to apply:** Szüneteltetésnél a szerepkörös és a régi közvetlen útvonalakat is vizsgáld. Az űrlap és tájékoztatása megmaradjon, de ne csak a gomb legyen szürke: legyen natív tiltás és kérés előtti kezelői védelem is. A szerveroldali tiltást külön kell igazolni; a kliensoldali tiltás ezt nem bizonyítja.

Az országos megjelenési egyezőséghez a valódi helyi közigazgatási térkép és a főoldalon böngészhető teljes meglévő kategóriakatalógus is hozzátartozik; három csoportpromóció és sematikus poligonok nem helyettesítik ezeket.

**Why:** A tulajdonos az előző egységesítés után külön jelezte, hogy a MojMajstor országoldalakon nem jó a térkép, hiányoznak a kategóriák, és a megjelenés még nem egyezik a szakmester.hu-val; minden megye-/régiótérkép és ikon javítását kérte.

**How to apply:** Tényleges határadatot használj dokumentált forrással. A teljes terület és a jelenlegi közigazgatási egységek jelenjenek meg akkor is, ha a kereső régebbi, összevont régióazonosítókat használ. A meglévő országos taxonómiát ne cseréld magyarra; a jóváhagyott ikonok megfeleltetését forrásazonosítóval ellenőrizd.

A testvéroldalak kategórialeírásai és kategóriaikonjai is kövessék a tényleges szakmester.hu-t; a teljes névlista és a feltöltött SVG-k megléte önmagában nem teljesíti a kérést.

**Why:** A tulajdonos a térkép- és katalógusjavítás után ismét jelezte: „a többi országon is hiányoznak a kategóriák leírásai”, az eltérő vagy hibás ikonok pedig nem követik a szakmester.hu-t.

**How to apply:** Rövid leírás a böngészőkártyákon, teljes helyi leírás a fő- és alkategóriaoldalakon; az éles magyar ikon-hozzárendelést minden tényleges kategóriafelületen ellenőrizd, ne csak egy új főoldali komponensben. A magyar kliens forrásában megmaradt régi emoji nem írhatja felül az éles adatból betöltött SVG-referenciát.

A belső ország-/írásmód-kód nem feltétlenül érvényes BCP47 nyelvi címke.

**Why:** A cirill szerb főoldal típushelyes és sikeresen buildelt keresője a belső írásmód-kód `toLocaleLowerCase`-nak átadásakor futásidőben összeomlott.

**How to apply:** Intl és locale-paraméteres műveletek előtt explicit nyelvi megfeleltetést használj, vagy locale-független Unicode kisbetűsítést, amikor ez megfelel a keresésnek. A latin és cirill útvonalat külön jelenítsd meg.

A főoldal keskeny térképoszlopába ágyazott komponens töréspontja a rendelkezésére álló szélességet kövesse, ne a teljes asztali viewportot.

**Why:** Egy kétoszlopos régi térkép/kategóriaválasztó széles képernyőn is két részre osztotta a keskeny befoglaló oszlopot; a lenyitható listára váltás önmagában nem javította a feliratok és a kiválasztott régió gombjának átfedését.

**How to apply:** Beágyazott nézetben konténerméret vagy célzott egyszlopos elrendezés alapján dönts. A kiválasztott régiót és a teljesen kinyitott kategóriaválasztót együtt ellenőrizd, ne csak az összecsukott kezdőállapotot.

Az országos SEO-válasz és a böngészőben látható szakmakatalógus külön ellenőrzés: a megfelelő HTTP-státusz és helyi nyelvű meta-title még nem igazolja az új szakma látható részletezőjét.

**Why:** A hozzáadott nyelvi szótár már helyes metaszöveget adott, miközben a korábbi országos kliens a saját, rögzített katalógusából továbbra is az általános kategórialapot rajzolta.

**How to apply:** Új szakmánál ellenőrizd a tényleges névvel és teljes leírással megjelenő tartalmat is; a korábbi kliens felületeit ne töröld egy szótárbővítés kedvéért.