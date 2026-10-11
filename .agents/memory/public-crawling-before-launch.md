---
name: Nyilvános robotbejárás és novemberi indulás
description: Tulajdonosi utasítás a szakmester.hu és országos testvéroldalai indexelhetőségéről és a jelentkezések fogadásáról.
---

**Újabb regisztrációs utasítás:** A tulajdonos időközben kifejezetten az e-mailes regisztráció elindítását és ellenőrzését kérte a működő országos oldalakon, négy szerepre. A lent leírt teljes kódos zárolás korábbi állapot, nem állandó tiltás. A részletes új határt a [regisztrációs szabályok](registration-role-methods.md) tartalmazzák.

**Why:** A tulajdonos az elindítást választotta a reklamációs összefoglaló helyett.

**How to apply:** Az e-mailes nyitást ne akadályozd a korábbi szünettel, de a levélkézbesítést és az azonosítást igazold, a nyilvános jóváhagyási védelmet pedig tartsd meg.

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
