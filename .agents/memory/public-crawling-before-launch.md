---
name: Nyilvános robotbejárás és novemberi indulás
description: Tulajdonosi utasítás a szakmester.hu és országos testvéroldalai indexelhetőségéről és a jelentkezések fogadásáról.
---

**Legutóbbi indítási utasítás (2026-10-19):** „a szakmester.hu oldalon nem kell regisztracios kod lehessen kuldeni mindent es regisztralni is lehessen menet kozben javitunk mindent”. A magyar oldalon nincs előindítási hozzáférési kód, és a regisztráció meg a beküldés nem maradhat szüneteltetve a folyamatban lévő javítások miatt. Ez felülírja az alábbi korábbi magyar kódos zárolást.

**Why:** A tulajdonos újabb, kifejezett indítási utasítást adott.

**How to apply:** A nyitást ne akadályozd a korábbi szünettel. Az e-mailes azonosítás, a fiókhoz kötött adatkezelés és a külön nyilvános jóváhagyás megmarad; ne tekintsd a privát mentést közzétételnek vagy minden funkció bizonyított működésének. Az ellenőrzött és a még nem igazolt részeket külön naplózd.

A böngészős kattintás- és küldéskezelő, a közvetlen régi regisztrációs URL, valamint a szerveroldali regisztrációs és beküldési végpont együttesen tartozik a nyitásba.

**Why:** A tulajdonos a korábbi nyitás után is kódos korlátozást tapasztalt; egyetlen új regisztrációs belépő átvezetése nem szünteti meg a régi, közös zárolókat.

**How to apply:** Későbbi közös modulfrissítés ne állítsa vissza a magyar kódos tiltást. Más ország nyitásához továbbra is külön utasítás kell.

A tulajdonos kérése: „a kereső felületén egyelőre ne tiltsd le a robotokat”, a robotok minden nyilvános részt, oldalt, sitelinket és metaadatot beolvashassanak. Ez a szakmester.hu-ra és az országos testvéroldalakra vonatkozik.

**Why:** A tulajdonos azt akarja, hogy a keresők már az indulás előtt megismerjék a tartalmat; a látogatók az oldalon értesülnek az indulásról.

**How to apply:** Ne állíts vissza sebességalapú nyilvános robottiltást új kifejezett kérés nélkül, és ne kapcsolj vissza automatikusan novemberben. A robots/indexelési beállítások mellett a tényleges HTML- és PHP-válaszokat is ellenőrizd. Az admin, privát adat, hibás/nem publikált profil és a hitelesítés védelme megmarad; a robots.txt nem jogosultságkezelés.

A novemberi indulásról és az addigi regisztrációs szünetről kizárólag az infócsíkban legyen tájékoztató: „Novemberben kezdünk. Addig a regisztráció szünetel; egy kis türelmet kérünk.” A többi nyilvános oldalszöveg odaillő marketinges bemutató legyen, ne ismételje a szüneteltetést.

**Why:** A tulajdonos pontosította, hogy az egész nyilvános oldal legyen böngészhető és keresők által beolvasható, és csak az infócsík közölje a novemberi indulást. Konkrét novemberi napot nem adott meg.

**How to apply:** Minden regisztrációs belépési pont kódot kérjen; nincs érvényes kód, ezért a regisztráció nem folytatható. Ezt szerveroldalon is tartsd zárva, fiók- vagy e-mail-létrehozás előtt. Ne nyiss automatikusan novemberben. A keresőbejárás nem garantál indexelést vagy sitelinkeket; meglévő fiókok és privát adatok védelme megmarad.

Regisztrációs zároláskor a régi közvetlen PHP-jelentkezéseket és admin-jóváhagyási beküldési sorokat is vizsgáld, ne csak a jelenlegi fiók API-t és menülinkeket.

**Why:** A korábbi munkakeresői hivatkozás egy külön, régi jelentkezési űrlapra irányított; az admin-jóváhagyás nem helyettesíti a kódellenőrzést.

**How to apply:** A közvetlen URL, az átirányítás és az adatbeküldő végpont külön is legyen zárt. A már meglévő fiókok bejelentkezését és hitelesített privát piszkozatkezelését őrizd meg.

Keresőrobotok támogatására ne tegyél külön látható kategória- vagy linksávot a fejléc fölé. A meglévő főmenü és kategóriarendszer elegendő; a SEO-metaadat nem jogosít fel új menü hozzáadására.

**Why:** A tulajdonos a legfelső plusz kategóriasávot feleslegesnek és nem kért változtatásnak nevezte, és kérte az eltávolítását.

**How to apply:** A meglévő navigációt őrizd meg; a robotbejárási segéd csak metaadatot, sitemapet és a meglevő linkek helyes útvonalát kezelje. Új build vagy SEO-frissítés ne hozza vissza a külön sávot.
