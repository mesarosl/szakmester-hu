---
name: Fachmeister teljes eredeti másolat
description: A tulajdonos az egész Fachmeistert kifogásolta, nem csak a főoldali keresőt.
---

A Fachmeister javításának célja a szakmester.hu teljes, újratervezés nélküli megfelelője. A tulajdonos szerint „a többi tartalom is rossz”, „semmi nincs a helyén”; néhány elem átrendezése vagy a meglévő országos sablon finomítása nem teljesíti a kérést.

Az első megtekintési átvételnél a tulajdonos az „Először a változatlan magyar másolatot” lehetőséget választotta az osztrák `/at/` oldalra, nem a már németesített, osztrák adatokra átállított változatot.

**Why:** A tulajdonos ezt a két lehetőség közül kifejezetten megerősítette, hogy először az eredeti másolat eredményét nézhessük meg.

**How to apply:** Ebben az első megtekintési változatban a magyar feliratok és magyar térkép nem lokalizációs hibák. Németesítés és osztrák adatokra átállítás csak a következő, külön megnevezett lépésben történjen; a `/de/` rész ne változzon ezzel együtt.

A tulajdonos legutóbbi, kifejezett határa ehhez az átvételhez: „minden szoveg legyen ugyanaz es most csak aza oldal tartalmat es kinezette csinald meg ne torodj a regisztraciokkal”, teljesen magyarul.

**Why:** Az előző átadás után ismét pontosította, hogy most a teljes magyar nyilvános tartalmat és kinézetet akarja látni, a regisztrációk nélkül. Ez a mostani munkánál felülírja a korábbi, teljes fiókműködésre vonatkozó követelményt.

**How to apply:** Minden nyilvános oldal szövege, képei, sorrendje, menüje és megjelenése az éles magyar megfelelőjét kövesse. A nyilvános Kapcsolat, SOS és Online piac PHP-oldalak is ide tartoznak; nem hagyhatók ki pusztán a technológiájuk miatt. Regisztrációt, meglévő fiókokat és a német részt most ne módosíts.

**Why:** A részleges slider–reklám–kereső javítás után is elutasította az egész weboldalt. Az oldalanként sikeres működési próba nem bizonyította az eredeti tartalom és funkciók átvételét.

**How to apply:** A tényleges magyar éles szerkezet, tartalom, menük, aloldalak és működés legyen a referencia. Először az osztrák változat teljes ellenőrzése szükséges, utána következhet a német. Ne publikálj újabb hiányos „source-first” alapot teljes másolatként; a működő országos fiókokat és jóváhagyott adatokat ne írd felül magyar adatokkal.

A „source” nevű új komponens sem bizonyít eredeti forrásátvételt. Az eredeti szöveg és kezelőelemek helyett írt rövid bemutatkozó vagy státusznézet nem egyenértékű másolat.

**Why:** Az újabb átvételi kísérlet is rövidített tájékoztatókat és a teljes kapcsolat-/hirdetési funkció helyett részleges nézeteket eredményezett; a sikeres típusellenőrzés ezt nem jelezte.

**How to apply:** Követeld meg az átvett részek tényleges forrásának és funkciójának azonosítását. Az eredetihez mérd a tartalmat, mezőket és műveleteket; ne fogadd el a „source-structured” elnevezést bizonyítékként.

A tulajdonos ismételt pontosítása: a másoláshoz használt Szakmester-változat nem az, ami az éles weboldalon látszik. Ne kezeld a helyi projektet vagy régi országos sablont az éles magyar oldal hiteles másolataként.

**Why:** A tulajdonos a kis hasonlóságú országos másolatok okaként kifejezetten a rossz forrásválasztást jelölte meg, nem további újratervezést kért.

**How to apply:** Újabb átvétel előtt azonosítsd az éles HTTP-kéréseket ténylegesen kiszolgáló fájlokat és a látható felületet összeállító modulokat. A böngészőben megjelenő teljes eredményt hasonlítsd össze; puszta helyi fájlnév vagy egy belépő HTML letöltése nem hiteles forrásazonosítás. Az átvétel elfogadásához a párhuzamos, lecserélt megvalósítások megszüntetését is igazolni kell, nem elég az új változatot föléjük tenni.

**Why:** A tulajdonos külön hangsúlyozta, hogy a már másként működő vagy kinéző, régi részek ne maradjanak „gócpontok”, és ne vigyék rossz irányba az oldalt. Egy régi helyi sablon vagy még betöltődő éles kiegészítés nem maradhat másolási forrás vagy második felülettulajdonos.

Forráshű országos átvételnél a teljes böngészőcím-objektumot átadó hívásokat is kezelni kell, és a helyi, azonos nevű változókat nem szabad globálisnak tekinteni. A címillesztés legyen JavaScript-hatókörhelyes, ne egyszerű szöveges helyettesítés.

**Why:** A főoldal képe helyes volt, miközben a Szakmesterek útvonal üres lett, és a számozás más referenciaágra esett. Egy helyi változó miatt kimaradtak különálló modulok valódi globális címehivatkozásai; más modulok pedig nem tulajdonságot, hanem a teljes objektumot adták tovább.

**How to apply:** Az első navigációt és a számozási referencia tényleges kiválasztását külön ellenőrizd. A PHP-könyvtárak alatt kiszolgált nyilvános JS/CSS-függőségek is a forrás betöltési láncához tartozhatnak; a fájlkiterjesztés és a konkrét nyilvános alútvonal alapján engedélyezd őket, ne a teljes PHP-könyvtárat.
