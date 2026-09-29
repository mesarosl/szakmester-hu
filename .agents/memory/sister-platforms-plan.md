---
name: Testvérplatformok — fachmeister.eu, mojmajstor.eu, werkbijons.eu
description: Terv a szakmester.hu testvérplatformjaihoz; domainstruktúra, nyelvek, tartalomkezelés, valamint a holland oldal későbbi indításának sorrendje.
---

## Domainstruktúra — VÉGLEGES (v2)

| Domain | Ország | Platform neve |
|---|---|---|
| www.szakmester.hu | 🇭🇺 Magyarország | szakmester |
| www.fachmeister.eu | 🇩🇪🇦🇹 Németország + Ausztria | fachmeister |
| www.werkbijons.eu | 🇳🇱 Hollandia | werkbijons |
| www.mojmajstor.eu | 🇭🇷🇷🇸🇸🇮🇧🇦🇲🇪🇲🇰 Délszláv országok | mojmajstor |

## Domainstruktúra — VÉGLEGES

| URL | Tartalom |
|---|---|
| www.szakmester.hu | Magyar — alap platform |
| www.fachmeister.eu | Német + Osztrák közös oldal |
| www.mojmajstor.eu | Főoldal — gazdag tartalom + országválasztó |
| mojmajstor.eu/slovenija | Szlovén |
| mojmajstor.eu/hrvatska | Horvát |
| mojmajstor.eu/srbija | Szerb |
| mojmajstor.eu/bosna | Bosnyák |
| mojmajstor.eu/makedonija | Macedón |
| mojmajstor.eu/crna-gora | Montenegrói |

Alútvonalak egy dominen belül — NEM külön domainek a délszláv oldalaknak.

## Központi kezdőoldalak és országos platformok — tulajdonosi pontosítás

A fachmeister.eu központi kezdőoldala **nem** azonos az ausztriai `/at` és németországi `/de` országos oldalakkal. A mojmajstor.eu központi kezdőoldala **nem** azonos a horvát `/hrvatska`, szerb `/srbija` és többi országos oldallal. Az országos platformoldalaknak a szakmester.hu megfelelő oldalaihoz kell igazodniuk teljes tartalmi, dizájn- és funkcionális felépítésben; a nyelv, országadatok, kulcsszavak és SEO-meta az adott országra szabandók. Ne másold a központi kezdőoldal különleges elrendezését az országos változatokra, és ne értelmezd a német vagy délszláv központi kezdőoldalt a szakmester.hu közvetlen másolataként.

**Why:** A tulajdonos külön pontosította, hogy az országválasztó/központi kezdőoldalak önállóak, míg az országos változatoknak a szakmester.hu oldalaival kell egyezniük; a korábbi „testvéroldal” szó ezt a két szintet összemosta.

**How to apply:** Minden közös dizájn-/tartalom-/SEO-változásnál előbb határozd meg, hogy országos platformoldalról vagy központi kezdőoldalról van szó. Az országos változatok egyezőségét oldalanként és saját nyelvükön ellenőrizd; a lentebbi admin/moderátori jóváhagyási szabály továbbra is érvényes, az egyezőség nem jelent automatikus publikálást.

## Nyelvek és írás — VÉGLEGES

| Oldal | Nyilvános írás | Admin írás |
|---|---|---|
| szakmester.hu | Latin | Latin |
| fachmeister.eu | Latin | Latin |
| /slovenija | Latin | Latin |
| /hrvatska | Latin | Latin |
| /srbija | Latin + Cirill (felhasználó választ) | Latin |
| /bosna | Latin | Latin |
| /makedonija | Cirill | Latin |
| /crna-gora | Latin | Latin |

## Földrajzi adatok — MINDEN ORSZÁGNÁL

Hierarchia: Ország → Megye/Tartomány → Város → Falu
Kötelező minden oldalon — a mester/munkás helye nélküle nem adható meg.
Feltöltés a fejlesztő feladata.

**Ausztria — 9 tartomány:**
Wien, Niederösterreich, Oberösterreich, Steiermark, Tirol, Salzburg, Kärnten, Vorarlberg, Burgenland

**Németország — 16 tartomány:**
Bayern, Baden-Württemberg, Nordrhein-Westfalen, Hessen, Niedersachsen, Rheinland-Pfalz, Sachsen, Berlin, Thüringen, Brandenburg, Sachsen-Anhalt, Mecklenburg-Vorpommern, Hamburg, Schleswig-Holstein, Saarland, Bremen

Délszláv országok: mind a 6-nál teljes megye+város+falu lista kell.

## Régiókiválasztó UI

Minden országnál: kattintható térkép + lista is (párhuzamosan, mindkettő működik).

## mojmajstor.eu főoldal — tartalom

Nagyon hasonlít a szakmester.hu főoldalához:
- SEO + meta
- Működési oszlopok + sliderek
- Hirdetések keverve magyarázatokkal
- Legutóbbi munkások + mesterek (frissen felkerültek)
- Legtöbbet nézett mesterek
- Premium hirdetések kiemelve
- Tippek/trükkök szekció
- Országválasztó blokk (átvisz az aloldalra)
- Árazás szekció — a legvégén kerül be, most üres helyfoglaló

## Tartalomkezelési logika — VÉGLEGES

- Minden oldalt más-más ember kezeli (különböző adminok/moderátorok)
- Induláskor: minden oldal ugyanolyan (azonos képek, tartalom)
- Idővel: mindenki maga dönt a saját tartalmáról
- Ha a tulajdonos tartalmat készít → megjelenik minden oldalon a saját nyelvén
- NINCS automatikus szinkron sehol — minden tartalom jóváhagyást igényel admintól/moderátortól

Az országonkénti adminisztráció határa a szerver által rögzített ország legyen, ne egy böngészőből átírható országválasztó süti. A DE és AT, illetve a hat délszláv piac külön admin-munkamenetet és saját jóváhagyási adatokat használ.

**Why:** Egy közös adminbelépőnél az ország-süti önmagában átállítható volt, így egy piac belépési állapotát másik piac adatai mellett is el lehetett fogadni.

**How to apply:** Új admin- és moderációs funkciónál az adott URL-hez kötött országot és annak jogosultságát ellenőrizd minden írásnál; az országváltás új országpanelre vezet, nem jogosultságot vált a meglévő munkameneten belül.

## PREMIUM — Kereszthatáros hirdetés

Mester/munkás hirdetés feladásakor pipálható régiók (térkép + lista):
- Magyarország — alapértelmezett magyar mesternél
- Ausztria — tartomány → város szinten
- Németország — tartomány → város szinten
- Délszláv aloldalak — ország → megye → város szinten

Munkát keresőknek ugyanez (pl. ápoló AT/DE-ben, turisztikai munkás hegyekben/tengeren).

## Megjelenítési logika — "Honnan jön a mester?"

Minden mester/munkás rekordhoz "eredeti ország" mező kell, ami az adott oldal nyelvén jelenik meg:
- fachmeister.eu: "Ungarischer Meister / Ungarischer Arbeiter"
- /srbija: "Mađarski majstor / Mađarski radnik"
- stb. minden oldalon saját nyelvén

## Moderálás — Visszautasítás okozók (MINDEN DOMAINEN: szakmester + fachmeister + mojmajstor)

Elutasítás előtt pipálható okok jelennek meg:
- Képek nem megfelelők
- Szöveg nem megfelelő / hiányos
- Telefonszám hibás vagy hiányzik
- Egyéb (szabad szöveges megjegyzés)

Az okokat el kell menteni a rekordhoz és el kell küldeni a hirdetőnek.

## fachmeister.eu felépítése

Ugyanolyan mint a mojmajstor.eu — azonos struktúra, ugyanolyan gazdag főoldal, ugyanolyan moderálási logika.

## werkbijons.eu indítási sorrend

 A holland domain már a Loopia tárhelyére mutat. A tulajdonos 2026-09-27-én külön kérte, hogy a Loopia alapértelmezett építés alatti oldala helyére kerüljön egy holland nyelvű, szakmester.hu-hangulatú, egyszerű „dolgozunk rajta” oldal. A **teljes holland platform** továbbra is a szakmester.hu elkészülte után indulhat, annak tartalmát akkor adaptáljuk hollandul a Fachmeister/MojMajstor működési mintájával.

 **Why:** A felhasználó a korábbi sorrendet kizárólag az építés alatti bemutatkozó oldal erejéig módosította; a domain nyilvános jelenléte nem jelent működő holland piacteret.

**How to apply:** Az építés alatti domaint ne szerepeltessük nl-NL hreflang célként, amíg nincs működő, kölcsönösen hivatkozó holland megfelelője. A holland kategóriák és jogi tartalmak előzetes jóváhagyást igényelnek; ne publikáljunk automatikus fordítást.

## Csomagok árazása

Minden oldalon más — a legvégén állítjuk be.

## Hosting

Mindkét domain Loopia-ra kerül. Az alap a szakmester.hu kódbázisa (React statikus build + PHP admin + JSON + FTP deploy).
