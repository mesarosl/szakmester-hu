---
name: Több közös oldalkiegészítés kiadása
description: Egymástól független kiegészítések jelölt blokkjai együtt élnek az országos bootstrapban.
---

A PHP-héj ugyanazt a modult inline is beágyazhatja a verziózott külső fájl mellett. A `script.src`-lista önmagában nem mutatja meg az összes inicializálási tulajdonost.

A tényleges HTTP-válaszban is ellenőrizd a kiadott gyorsítótár-verziót, ne csak az FTP-n visszaolvasott belépőfájlban.

**Why:** Egy később futó közös PHP-burkoló visszaírta a régi verzióparamétert, így a feltöltött belépőfájlok frissítése önmagában nem juttatta el az új megjelenítést a korábbi látogatóknak.

**How to apply:** A teljes HTML-feldolgozási lánc utolsó normalizálóját is vizsgáld. Csak az érintett modul verzióját módosítsd, és a szokásos, lekérdezés nélküli nyilvános URL kimenetét is ellenőrizd.

**Why:** A korábban lefutó inline kereső beállította a globális inicializálási őrt, ezért a bizonyítottan új külső fájl nem tudta átvenni a működést.

**How to apply:** Ütközésnél az inline scriptblokkokat és az első inicializálás tényleges forrását is vizsgáld. Csak a saját, egyértelműen azonosított régi modult váltsd ki; más kiegészítések és országok maradjanak érintetlenek.

A közös bootstrap célzott frissítése csak a saját jelölt blokkját cserélje, annak fájlbeli helyétől függetlenül. Más kiegészítő vagy ország saját kódját ne írja felül; a blokk ne többszöröződjön.

**Why:** Ha egy másik kiegészítés a korábbi blokk után kerül, a csak fájlvégi blokkra kereső csere nem távolítja el a régi verziót. Az új kód ugyan feltölthető, de a régi példány inicializálási őre miatt rejtetten inaktív maradhat.

**How to apply:** Több blokk mindkét sorrendjét és az ismételt frissítést szöveges fixture-ökön ellenőrizd. A saját komponens nem feltétlenül a fájl vége: az előtte ÉS utána álló modulokat őrizd meg és ellenőrizd. Ne az egyik ország teljes bootstrapját másold a többire. A kiadás utáni fájlegyezés mellett a valóban aktív böngészős viselkedést is igazold.

Az örökölt betöltők ugyanazt a hirdetésmegjelenítőt több gyorsítótár-verziós
URL-ről is futtathatják. A „modul telepítve” állapot nem bizonyítja, hogy
továbbra is az új megjelenítő kezeli a kattintást.

**Why:** Az éles oldal egy korábban betöltött megjelenítőt újra hozzárendelt
az új nézet után; a sikeres feltöltés és a jelen lévő új modul ellenére a
látogató még a régi ablakot kapta.

**How to apply:** Az ismételt és régi–új sorrendű betöltést is ellenőrizd.
Éles kiadás után friss dokumentumban vizsgáld a valódi kattintást; azonos
oldalon egy hash-navigáció nem tölti újra a korábban megnyitott kódot.

Az éles PHP-kimeneti bootstrap a már frissített index asset-verzióját is
visszaírhatja egy régi állandó értékre.

**Why:** A feltöltött belépő tartalmazta az új kereső verzióját, de a
végleges HTTP-válaszban a szerveroldali kimeneti szabály még a régi
verziószámot kényszerítette ki. Gyorsítótár nélkül a próba működött,
a korábban látogató böngészője viszont elavult kódot használhatott.

**How to apply:** A végleges, normál éles HTTP-válaszban szereplő script
verzióját is egyeztesd a tényleges asset tartalomhashével. A szerveroldali
HTML-felülírás csak a saját jelölt blokkjában változzon; ne másold át
helyette az eltérő helyi bootstrap teljes tartalmát.

Országonként elkülönített asset-kiadásnál a régi hash-átirányítás a böngészőt visszaviheti a közös gyökérre, ahol másik bundle indul. A nyers országos HTTP-válasz helyes assetje önmagában nem bizonyít aktív kiadást.

**Why:** Az osztrák válasz az új fájlokra mutatott, de a böngésző a régi gyökérre irányítás után ismét a régi felületet futtatta. További DOM-javítók feltöltése ezt nem oldotta meg, mert azok sem töltődtek be.

**How to apply:** A teljes betöltés utáni böngészőcímet, tényleges modulszkriptet és aktív megjelenítőt ellenőrizd. Az izolált ország útvonalát az örökölt hash-átirányítás során is meg kell őrizni; ne a közös régi assetet írd felül.
