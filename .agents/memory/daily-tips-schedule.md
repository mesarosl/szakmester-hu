---
name: Napi új tippek készítése
description: A tulajdonos kifejezett, megismételt napi tartalomkészítési utasítása a működő oldalakra.
---

## Tulajdonosi utasítás

Az első három napon minden nap 3 új tippet kell létrehozni, három nap után pedig automatikusan minden nap 1 új tippet kell készíteni minden működő oldalra.

A kezdőnap 2026-10-06. Az elkészült tippek automatikusan jelenjenek meg, de az adminrészben legyen lehetőség a javításukra. Minden képre szigorúan oda kell figyelni: minden kép azonnal weboldali képformátumra legyen átalakítva, ne nagy felbontású legyen, de kiválóan nézzen ki.

**Why:** A felhasználó megismételte a korábbi feladatot, és kifejezetten kérte, hogy ezt utasításként rögzítsük az automatikus készítéshez.

**How to apply:** A napi új tippek készítésének beállításakor ezt az ütemezést és a minden működő oldalra vonatkozó hatókört kövesd. A szabály feljegyzése nem helyettesíti a működő időzítést; csak igazolt futás mellett állítsd, hogy a napi készítés elindult.

## Háttérfuttatás és hatókör

A tulajdonos a Replit időzített háttérfeladatát választotta. A napi kvóta minden országos felületre külön vonatkozik, nem közös domainkvóta. A napi tippek automatikus publikálása nem jelent engedélyt az indulás előtti országok teljes piacterének vagy regisztrációjának aktiválására.

**Why:** A napi új tartalom ténylegesen, látogatástól függetlenül fusson; több ország közös domain alatt működik, az indulás előtti korlátok viszont megmaradnak.

**How to apply:** A működő országos felületeket külön számold, őrizd meg a régi cikkeket és adminjavításokat. A Loopia-kód feltöltése és az első kézi futás nem aktiválja a Replit időzítőt; a Publish lépés szükséges.

## Ismételt hiányjelzés és láthatóság

A tulajdonos ismét kérte: minden működő országos oldalon legyen olvasható, narancssárga „Tippek és trükkök” felirat és tényleges tartalmi rész. Kért témák: mikró tisztítása, kerti és szobai virágok öntözése, kanapétisztítás.

**Why:** A tulajdonos 2026-10-13-án ismét hiányzó vagy olvashatatlan tipprészt és elmaradt napi tartalomkészítést jelzett.

**How to apply:** Az országos nyelveken, a ténylegesen látható oldalszakaszban ellenőrizd. A külön kért cikkek a normál napi kvóta mellett jelenjenek meg; ne írják felül a régi cikkeket vagy az adminjavításokat.

A tulajdonos az új hírek/cikkek hiányát ismét kifogásolta: „amit 5x lebeszeltünk”. A napi tartalom csak akkor tekinthető teljesítettnek, ha az aznapi országonkénti kvóta az éles tárban megvan, és a cikkek a Tippek és trükkök olvasható tartalmi részében megjelennek.

**Why:** A korábbi napok publikált cikkei nem pótolják az aznapi hiányt; egy működő adatvégpont sem elég, ha a cikkek a régi elrendezés keskeny oszlopába kerülnek.

**How to apply:** Ellenőrizd a dátumokat és a renderelt elhelyezést is. A régi üresállapot main sorirányú flex lehet, a valódi tippek címe pedig H2: ne feltételezz normál, blokkos tartalmi main elemet. Ne állíts folyamatos automatikus működést pusztán az időzítés beállításából: a közzétett háttérfeladat és az igazolt futás szükséges.

## Országos megjelenés ellenőrzési határa

A sikeres országos cikkfeed nem bizonyítja a látható tipprészt. A címfordítás nyelvkulcsa különbözhet az országazonosítótól, a dokumentumban rejtett másik országos tartalom is maradhat, és a főoldali útvonal normalizálása külön ellenőrzést igényel.

**Why:** Éles cikkek mellett is hiányzott a megjelenítés egyes országokban; az adatellenőrzés és a csak cikkoldalakra korlátozott tesztek ezt nem mutatták ki.

**How to apply:** Minden ország valódi főoldalán és natív tipplinkjén ellenőrizd a látható, helyi nyelvű címet és az új cikkeket; szerbül mindkét írásmódot. Ne csak egy DOM-elem meglétét vagy a betöltött JavaScriptet vizsgáld.
