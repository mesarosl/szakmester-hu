# B2 – Kategóriák: előzetes felmérés és egyeztetési alap

Állapot: **történeti felmérés**. A tulajdonos a három főcsoportot és a [152 elemű ABC-listát](szakmester-b2-kategoriak-abc-javaslat.md) jóváhagyta; a kategóriákat 2026. szeptember 25-én a weboldalon és a Loopia szerveren alkalmaztuk. Az alábbi számok a változtatás *előtti* állapotot írják le. Az egyedi SEO-leírások, URL-átirányítások és admin-élőszinkron külön rendezendő.

## Jelenlegi helyzet (2026. szeptember 25.)

- A regisztrációs és keresési felületek közös, kódbeli listájában **97 kategória** van: Ház & Lakás 42, Autó & Jármű 17, Egyéb szolgáltatások 38.
- A helyi exportban és az ellenőrzött Loopia-éles `data/categories.json` fájlban **119 aktív kategória** van: rendre 42, 20 és 57. A két lista csak **72 slugban egyezik**; 25 kategória kizárólag a kódbeli listában, 47 kizárólag az exportban található. Ezért nem biztonságos egyik listát változtatás nélkül a másikra ráírni.
- A külön SEO-kategóriaoldalakból 51 van, és ezek közül 7 slug nem található az exportált kategórialistában. A kategória és a kategóriaoldal jelenleg nem egyetlen közösen szerkesztett adat.
- Az admin kódban van kategória létrehozása/szerkesztése, emoji ikon, csoport, sorrend, aktivitás és slug mező; a külön „Kategória leírások” lapon kulcsszavak, meta cím és meta leírás is van. A szerkesztés a `data/` exportfájlokba ír, amelyeket egy új export/deploy felülírhat, miközben a regisztrációs felületek kódbeli listából dolgoznak. Az admin–főadmin összekapcsolást ezért a végleges adatforrás eldöntése után kell kialakítani.
- Több slugban gépelési hiba vagy nem ASCII karakter van (például `keményseprő`, `vontatо` [az utolsó betű nem latin o], `eskuvoszervező`, `zenész-dj`). A javítás előtt fel kell mérni a rájuk mutató linkeket és az átirányítás igényét; most nem nevezünk át semmit.

## Összevetés más oldalakkal és keresési kifejezésekkel

- [JóSzaki szakmalista](https://joszaki.hu/szakma): 13 elkülönített témacsoportot használ, például Ház, kert; Autó, motor; Egészség; Állatok; Informatika; Szállítás; Szépségápolás; Üzlet, iroda; Vendéglátás. Ez megmutatja, hogy a jelenlegi nagy „Egyéb” csoport több külön területet takar, **de a konkurens lista nem veendő át automatikusan**.
- [Qjob](https://qjob.hu/) és [szakember.pro](https://szakember.pro/): a feladat/szolgáltatás és a hely szerinti keresés különösen hangsúlyos. A szakmester.hu-n a szakma, az elvégzett munka és a település külön fogalom legyen; például „villanyszerelő” lehet kategória, „konnektorcsere” kapcsolódó keresési kifejezés, „Budapest” helyadat.
- A nyilvános keresési találatok alapján a szakma + település és a konkrét munka + település típusú kereséseket is vizsgálni érdemes. **Keresési volumenre vagy Google-rangsorra ebből még nem lehet számot vagy sorrendet állítani**; ahhoz ellenőrizhető keresési adatok szükségesek.
- A [Google Search Central tájékoztatása](https://developers.google.com/search/blog/2009/09/google-does-not-use-keywords-meta-tag) szerint a `meta keywords` címke nem rangsorolási tényező a Google-ben. Az adminban kért kulcsszómezőt érdemes megtartani szerkesztési/keresési kifejezésként, de a keresőoptimalizálásnál a valódi kategórianév, leírás, meta cím és a helyes oldalstruktúra fontosabb. A mező szerepét a megvalósítás előtt rögzítsük.

## Első rendezési irány – vitaindító, nem végleges lista

1. **Döntés megszületett:** marad a három főcsoport: 🏠 Ház & Lakás, 🚗 Autó & Jármű, ⭐ Egyéb szolgáltatások. Mindhárom csoport alkategóriáit ABC-rendben kell rendezni. A külső oldalak és a meglévő két eltérő lista alapján elkészülő [tételes ABC-javaslat](szakmester-b2-kategoriak-abc-javaslat.md) megvitatandó, nem élesítendő automatikusan.
2. Minden meglévő kategóriánál külön dönteni: **megtartandó / másik csoportba kerül / átnevezendő / összevonandó / megszüntetendő / hiányzik és felveendő**. A 97-es és 119-es lista különbségét tételes egyeztetés nélkül nem szabad automatikusan feloldani.
3. Egy kategóriához egy jóváhagyott név, ikon, stabil belső azonosító, magyar URL-alak és – a testvéroldalaknál – nyelvenként külön fordított név és URL-alak tartozzon. A konkrét szakmai részfeladatok, elírások és keresési szinonimák ne feltétlenül önálló kategóriák legyenek.
4. A hiányzó kategóriák felvétele, jóváhagyása és közzététele később az admin és a **pontosan azonosítandó főadmin** összekapcsolt folyamatán keresztül történjen, úgy, hogy a következő export ne törölje el a szerkesztést. A nyilvános megjelenés és a regisztrációs választék ugyanabból a jóváhagyott listából épüljön.
5. Csak a jóváhagyott kategóriarend után véglegesítsük a szakember- és munkakeresői linkek kategóriarészét, a többkategóriás profilok viselkedését és az átirányításokat.

## A következő közös döntések

- A három megtartott főcsoporton belül mely konkrét alkategóriákat hagyjuk jóvá?
- Melyik **konkrét** kategória hiányzik, melyik jelenlegi elnevezés nem megfelelő, és mi legyen csak keresési szinonima?
- A „főadmin” a külön központi adminpanelt jelenti, vagy a szakmester.hu-n belüli főadmin jogosultságot? Ki hagyhat jóvá és tehet közzé új kategóriát?

Az ABC-kategórialista elkészült és éles. Az egyedi ikonok, régi URL-ek átirányításai és további SEO/admin változtatások külön lépések.