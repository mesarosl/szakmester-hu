---
name: React DOM és utólagos elrendezési réteg
description: A régi éles React-bundle által kezelt elemek áthelyezése teljes lapösszeomlást okozhat.
---

Utólagos publikus JavaScript ne helyezzen át React által kezelt DOM-elemet másik szülőbe. Saját, nem React által létrehozott elemek mozgathatók; interaktív React-elemekhez inkább a komponens forrását vagy szülőn belüli CSS-sorrendet használd.

Az új React-előnézet önmagában nem igazolja az éles, régi bundle fölé helyezett publikus megjelenítési réteget. Külön ellenőrizd az éles DOM-on a hideg betöltést és a belső navigációt. Az azonnali MutationObserver saját beszúrásaira is reagál; a saját widget felismerése és tényleges beszúrási helye legyen következetes, hogy ne indítson újramontírozási hurkot. Változatlan adat és szűrés mellett a saját kártyák csomópontjai is maradjanak változatlanok, ne csak a React-szülő.

**Why:** Az új komponens az előnézetben megkerülte a publikus kompatibilitási renderert. Az éles cím elé helyezett badge miatt a renderer saját elhelyezési ellenőrzése hibás volt, és minden saját DOM-változása új beszúrást indított. Máskor a kártyák és képek helyesen látszottak, de a kattintás alatt újra létrejövő csomópontok miatt az adatlap nem nyílt meg.

**How to apply:** Legacy és modern megjelenítés együttes támogatásakor mindkét tényleges útvonalon ellenőrizz; a statikus szintaxis- és típusellenőrzés nem bizonyítja a megfigyelők idempotenciáját.

A szerveroldali tartalék `<main>` nem bizonyítja, hogy a végleges, régi React-oldalon is marad ilyen elem. A szöveg és a SEO egyeztetése a késői React-frissítéseket is vegye figyelembe, ne csak az első beszúrást.

**Why:** A helyes nyers HTML után a régi React eltávolította a tartalék konténert; máskor a már helyes címet és főcímet egy későbbi React-frissítés írta vissza. A szkript betöltése, a kezdeti HTTP-metaadat és az egyszeri sikeres navigáció ezért nem bizonyította az újratöltés utáni állapotot.

**How to apply:** A hidratált éles DOM legyen a befogadó konténer referenciája, a React saját elemeinek áthelyezése nélkül. Ellenőrizd az újratöltést is. A megfigyelő csak tényleges eltéréskor javítson, a saját helyes változásai ne indítsanak új ciklust.

**Why:** A munkakeresői oldal hirdetési/lábléc-csomópontjainak áthelyezése után egy későbbi, aszinkron React-frissítés idegen szülőben kereste a beszúrási referenciaelemét. Az insertBefore hiba az egész előnézeti oldalt eltüntette, miközben a JS szintaktikailag helyes volt.

**How to apply:** Az éles legacy-bundle-re épülő elrendezési javításoknál őrizd meg az eredeti DOM-tulajdonost és a későbbi frissítések lehetőségét. Link/szöveg alapú tartalom alsó megjelenése csak szinkronizált tükrözéssel és helyreállítással elfogadható; gombokat, űrlapokat, lejátszókat vagy állapotot ne másolj funkcionális pótlékként.

Az elrendezési tükrözés vegye figyelembe más megjelenítési rétegek helyettesített eredetijeit, és a teljes oldalsorrendet ellenőrizd a késleltetett segédanyag-betöltés után.

**Why:** A már helyettesített országlista tükrözése két látható listát hozott létre; csak a lábléc sorrendjének beállítása pedig a szavazást a hosszú segédanyagtár elé hagyta. Az első képernyő és a lábléc önálló vizsgálata ezt nem mutatta ki.

**How to apply:** A forrás elemek helyettesítési jelöléseit őrizd meg, ne tedd ismét láthatóvá őket egy általános tükörstílussal. A köztes oldalszakaszok tényleges helyét is mérd meg, ne csak a fejléc és a copyright pozícióját.

Az infócsík a főmenü alatt maradjon, ne kerüljön a lábléc reklámzónájába.

**Why:** A tulajdonos külön kifogásolta a láblécben lévő infócsíkot, és jóváhagyta az eredeti helyének visszaállítását.

**How to apply:** Az általános tájékoztatót ne kezeld hirdetésként pusztán a színe vagy a tartalomhoz közeli elhelyezése alapján. Tartalmát és admin-kezelését őrizd meg.

A belépő segédscript cache-verziójának frissítése önmagában nem frissíti az éles
React-bundle által később hozzáadott komponens-stíluslapot.

**Why:** A célzott kategóriaslider-javításnál az éles bundle újrafordítás nélkül
megmarad, ezért később a korábbi CSS-verziót is beszúrhatja. A helyi komponens
új verziója nem bizonyítja, hogy az éles bundle ugyanazt a hivatkozást használja.

**How to apply:** Kompatibilitási javításnál a saját, egyértelműen jelölt
komponens-stíluslapok késői betöltését is igazítsd a jóváhagyott verzióhoz;
ne módosíts általánosan minden stíluslapot és ne helyezd át a React DOM-elemeit.

## Szűrőtörlés és a régi URL-paraméterek

A jelenlévő keresővezérlő üres értéke is tényleges felhasználói választás. Ne írd felül korábbi URL-paraméterrel pusztán azért, mert üres.

**Why:** Az éles szűrőtörlés visszaállította a szakma- és megyeválasztót, de a kompatibilitási réteg tovább használta a korábbi szakma-paramétert, ezért a találatok nem álltak vissza.

**How to apply:** A vezérlő hiányát különítsd el az üres választástól; útvonalparaméter csak hiányzó vezérlő pótlása legyen. Az ellenőrzésben a visszaállított mezők mellett a tényleges találatokat is vizsgáld.

Egy régi modul teljes inicializálását ne állítsd le csupán egy helyettesített megjelenítés miatt.

**Why:** Ugyanaz a régi modul más oldalakon hirdetéseket és közös mobilnavigációt is telepíthet; a főoldali duplikáció eltüntetése ezek elvesztését nem indokolja.

**How to apply:** A helyettesített oldalszakasz megjelenítését korlátozd, a többi inicializálást és belső navigációs működést őrizd meg.

Új adatlapgombnál ellenőrizd a régi, kapturáló regisztrációs kattintáskezelőket is; a gomb saját eseménykezelője önmagában nem garantálja a helyes megnyitást.

**Why:** Az adatlapgomb látható volt és saját megnyitóval rendelkezett, mégis a régi kezelő regisztrációra navigált. A dokumentumszintű régi kezelés előtt, csak a saját gombokra korlátozott kezelés oldotta meg.

**How to apply:** A tényleges éles gombra kattintva ellenőrizz, ne csak programból nyisd meg az ablakot. A saját elemek kivételét szűken tartsd; az eredeti navigáció és regisztráció többi eseményét ne tiltsd le.

A szakmester.hu hirdetéseinél és tippeinél minden felugró ablak mindig a képernyő közepén jelenjen meg, modern megjelenéssel.

**Why:** A tulajdonos kifogásolta a bal szélen megnyíló ablakokat, és kifejezetten a mindig középen elhelyezést kérte.

**How to apply:** Asztali és mobilnézetben is a viewporthoz igazítsd a modalt; hosszú tartalomnál belül görgessen. Az oldalsó navigációs menü nem ilyen tartalmi felugró.

A nagyított hirdetésnél az ablak határa mellett a kép, a szöveg és a bemutatójelvény egymáshoz viszonyított határát is ellenőrizd.

**Why:** A teljes ablak a képernyőn belül volt és nem volt vízszintes görgetése, mégis a portré a szövegre lógott, a bemutatójelvény pedig az elérhetőségeket fedte. A külső ablak méretpróbája önmagában ezt nem mutatta ki.

**How to apply:** A nagyított kártya saját öröklési környezetét és belső képbefoglalóját is kezeld; a nyilvános adatok láthatóságát tényleges megnyitás után ellenőrizd.

A megfigyelt DOM változatlan attribútumait se írd vissza szükségtelenül.

**Why:** A tippek keresőjének interaktív DOM-próbája ismételt hidden/disabled beállítások mellett nem fejeződött be; csak tényleges értékváltozáskor történő írás után a keresés és törlés is stabilan lefutott.

**How to apply:** A több kompatibilitási megfigyelővel rendelkező felületen a szöveg, csomópont és attribútum frissítése egyaránt legyen idempotens.

A globális számláló meglévő elemét DOM-megfigyelő ne rendezze át újra a
fejléc közvetlen szomszédjába. A már létrehozott elemet hagyja helyben.

**Why:** A fejléc körüli folyamatos helyreigazítás megakasztotta az éles
megjelenítési réteget; a már meglévő számláló változatlanul hagyásával a
térképes összesítés és a megyeválasztás is stabilan működött.

**How to apply:** Csak hiányzó saját elemet hozz létre. Ne indíts újra
adatkérést vagy mozgatást minden olyan mutációra, amelyet maga a widget okoz.

Lapozópróbánál a valódi kártyamegjelenítőt is futtasd, ne csak egy
hozzáfűzést feltételező helyettesítőt.

**Why:** A hozzáfűzést utánzó próba sikeres volt, miközben az éles
kártyamegjelenítő alapból törölte a korábbi kártyákat; a következő húsz
hirdetés ezért nem a meglévők után jelent meg.

**How to apply:** Több egymás utáni betöltést és az azonosítók egyediségét
ellenőrizd az eredeti megjelenítővel. A szűrésváltás külön visszaállítási eset.

Az előírt szövegnek vagy elhelyezésnek egyetlen gazdája legyen; a globális elnevezés-honosító és a reklámelhelyező is tartsa tiszteletben a jóváhagyott helyi tartalmi határt.

**Why:** A közös piactér-elnevező felülírta a jóváhagyott sliderfeliratot, a reklámkezelő pedig a közvetlenül a slider alá kért bemutatkozó elé szúrta a reklámot. A külön-külön helyes igazító megfigyelők egymást is visszaállíthatják.

**How to apply:** Ne csak újabb visszaigazító megfigyelőt adj hozzá: a korábbi író célterületét vagy elhelyezési horgonyát is egyeztesd. Az üresjárati ellenőrzés a saját szövegek váltogatását vizsgálja, ne várjon nulla DOM-mutációt az időzített sliderektől és meglévő belső annotátoroktól.
