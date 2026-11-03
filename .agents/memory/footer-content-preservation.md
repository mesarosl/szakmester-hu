---
name: Footer tartalmának ellenőrzése
description: A sikeres navigáció önmagában nem bizonyítja a korábban látható oldaltartalom megőrzését.
---

A lábléc ellenőrzésekor a céloldal tartalmi részeit is vizsgáld, ne csak az útvonalváltást és a címet.

**Why:** Az éles lábléc hivatkozásai és címei működtek, miközben a szüneteltetés több bemutató részt és teljes űrlapblokkot elrejtett. A puszta kattintási vizsgálat ezért nem fedte fel a felhasználó által jelzett hiányt.

**How to apply:** Összevetéskor külön kezeld a tájékoztatót és az adatküldést. A látható tartalom megőrzését és a szüneteltetett beküldés tiltását külön igazold; ne állíts helyre kitalált mintadíjakat vagy üzemeltetői adatokat.

A magyar lábléc kategóriamenüjének nevében a „Kategóriák” szó is maradjon
látható; a meglévő szakmaleírásokat nyissa meg.

**Why:** A tulajdonos hiányzó kategóriamenüt jelzett, amikor ugyanaz a link
csak „Mesterségek leírása” néven szerepelt. A kategóriák menüje továbbra is
a láblécbe tartozik, nem kell visszatenni a felső főmenübe.

**How to apply:** A látható elnevezést és a valódi kattintás utáni
szakmaleírásokat együtt ellenőrizd. Ne feltételezz kötelező `main` szülőt:
a működő régi leírásoldal h1 címe és kategórialinkjei nélküle is megjelenhetnek.

A lábléc kapcsolati adatai minden oldalon a központi admin jóváhagyott nyilvános adatait kövessék; statikus beállításmásolat vagy HTML-sablon ne adjon eltérő címet.

**Why:** A tulajdonos ismételten eltérő címeket jelzett. A főoldali régi beállításmásolat és a külön kiszolgált oldalak lábléc-sablonja mintaadatot is tartalmazott, miközben a központi adat más volt.

**How to apply:** A főoldalt, a menüből megnyitott aloldalt és a külön PHP-oldalt is ellenőrizd. Csak a hibás mezőt javítsd; a többi adminbeállítás és a lábléc összes hivatkozása maradjon meg. Postacímet ne minősíts automatikusan jogi székhelynek.
