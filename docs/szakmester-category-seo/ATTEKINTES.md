# Szakmester.hu – kategória- és SEO-szövegek

**Állapot:** a tulajdonos 2026. szeptember 28-án kifejezetten kérte a hiányzó SEO- és kategórialeírások feltöltését. Az alábbi, korábban áttekintésre előkészített szövegek az éles Loopia-környezetben a még üres mezőkbe bekerültek. Ez a dokumentum az élesítés tartalmát rögzíti; a helyi fájlok nem írhatják felül a védett éles adatokat.

## Kiinduló állapot

Az éles szakmester.hu 148 aktív kategóriájának és védett kategórialeírásainak felmérése alapján készült. Három aktív kategóriának már volt részben vagy egészben kitöltött leírása; egy további, inaktív kategóriához tartozó régi leírás nem része a tervezetnek. Az éles kategórialista az irányadó, nem a Replitben lévő régebbi kategóriaexport.

**Hangnem:** a tulajdonos választása szerint tárgyilagos, szakmai; kategóriánként önálló, az adott tevékenységhez illő szöveggel.

| Csak üres mezőkhöz készült új szöveg | Darab |
| --- | ---: |
| Meta title | 145 |
| Rövid leírás | 145 |
| Hosszú leírás | 146 |
| Meta description | 146 |
| Kulcsszavak | 147 |

Minden sor az éles kategóriaazonosítót, URL-azonosítót, nevet és csoportot is tartalmazza az egyeztetéshez. A már kitöltött mező hiányzik a javaslati sorból: ez **nem törlési kérés**, hanem azt jelzi, hogy azt a mezőt változatlanul kell hagyni. Nem készültek kitalált árak; az `avgPrice` és `servicesOffered` mezőkhöz sem javasol változtatást a tervezet. A szövegek nem állítják, hogy jelenleg aktív mesterprofilok vagy feladható munkák lennének az oldalon.

## A teljes, kategóriánkénti javaslatok

Az alábbi fájlok mindegyikében az adott kategória valamennyi **hiányzó** javasolt szövege elolvasható:

1. [Ház és lakás, 1–29. kategória](seo-haz-a.json) – 29 kategória
2. [Ház és lakás, 30–57. kategória](seo-haz-b.json) – 28 kategória
3. [Autó és jármű](seo-auto.json) – 20 kategória
4. [Egyéb szolgáltatások, 1–36. kategória](seo-egyeb-a.json) – 36 kategória
5. [Egyéb szolgáltatások, 37–71. kategória](seo-egyeb-b.json) – 35 kategória

Az egyes JSON-sorokban a `shortDescription` a kategóriakártya rövid leírása; a `description` a részletes oldal szövege; a `metaTitle` és `metaDescription` a keresőtalálat címének, illetve összefoglalójának javaslata; a `keywords` a kulcsszavak vesszővel tagolt sora.

## Élesítés és ellenőrzés (2026. szeptember 28.)

- Közvetlenül a feltöltés előtt az éles 148 aktív kategória és a négy védett kategóriaoldal változatlan volt az áttekintett állapothoz képest. A védett adatokról helyi munkamásolat készült. Az összevonás megőrizte a régi bejegyzéseket és minden már kitöltött mezőt; csak a fenti 729 hiányzó szövegmezőt egészítette ki. Az új kategóriaoldalak saját adminazonosítót kaptak, a meglévő azonosítók változatlanok maradtak.
- Az egyetlen élesben cserélt fájl a védett kategórialeírás-adat volt; a feltöltött állományt bájtpontosan visszaolvastuk. A nyilvános kategória-API mind a 148 aktív oldalt a feltöltött szövegekkel szolgálja ki. A három fő csoportból vett élő oldalakon a cím, meta leírás, részletes szöveg és az `index, follow` jelzés rendben megjelent.
- A kategóriák nevét, URL-jét, csoportját, sorrendjét és ikonját nem változtattuk. Az `avgPrice` és `servicesOffered` mezőket nem töltöttük ki találgatással: az elsőhöz ellenőrzött árak, a másodikhoz jóváhagyott szolgáltatásfelsorolás kell. A keresőbeli helyezés nem garantálható.