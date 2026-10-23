# Változatlan magyar megtekintési változat a Fachmeisteren

A tulajdonos kifejezetten az **először változatlan magyar másolatot** választotta.
A cél `/at/`, nem `/de/`, és ez nem a németesített osztrák termék kiadása.
A legutóbbi tulajdonosi utasítás szerint most kizárólag a teljes magyar nyilvános
tartalom és kinézet az átvétel tárgya; a regisztrációk és fiókok nem részei.

## Hiteles forrás

- A futó szakmester.hu PHP által kiszolgált dokumentuma és teljes nyilvános
  JavaScript/CSS-betöltési lánca; nem a helyi React-/országsablon.
- Az ellenőrzött kód- és stílusfájlok rögzítése a Fachmeister privát könyvtárában
  történik. A szükséges további nyilvános képek és betűk a magyar nyilvános
  forrásból olvashatók, privát könyvtárak elérése nélkül.
- A magyar nyilvános GET-adatok eredeti szolgáltatása marad a forrás.
  A másolat nem kap magyar adatbázis-, fiók- vagy adminexportot.
- A nyilvános natív PHP-oldalak (például Online piac és SOS), a Kapcsolat és
  a nyilvános adatlapok is az AT másolatban jelennek meg. A fiókos/regisztrációs
  oldalak az eredeti magyar domainen folytatódnak, működésük most nem módosul.
- A HTML megőrzi az eredeti aloldal erőforrás-bázisát. A másolt kódok és stílusok
  a kiadás azonosítóját kapják, hogy a böngésző ne használja a korábbi javítókat.

## Elkülönítés

A kis kiegészítő csak az AT útvonalat és a böngészőben látott forráscímet illeszti.
Az eredeti magyar szöveget, komponenseket, sorrendet és kezelőelemeket nem tervezi
újra. A helyi/session tárolás, a cookie-k, az IndexedDB és az üzenetcsatornák
külön előtagot használnak; meglévő osztrák/német böngészős fiókállapot nem válhat
a magyar nézet állapotává. A nyilvános adatrelay nem küld tovább fiókcookie-t.

A root biztonsági szabályai és az AT blokkon kívüli átírások változatlanok.
A német belépőket, a root alkalmazást és a magyar eredeti belépőket a kiadó
ellenőrzőösszegekkel védi. A korábbi AT HTML-belépők külön privát mentés és
friss hash-ellenőrzés után vonhatók ki. A teljes nézet noindex.

## Kiadás

1. `capture-at-copy.cjs` — csak olvasó hiteles forrás-/célbelépő-rögzítés.
2. `publish-at-unchanged-copy.cjs prepare` — ellenőrzött staging és privát mentés.
3. A staging front `?__hu_check=prepare` kérése rögzíti a nyilvános forrást és
   elkészíti az eredeti AT HTML-ek ellenőrzött privát másolatát.
4. `validate` ellenőrzi az összes illesztett JS szintaxisát és a modulok hashét.
   A `compile-at-copy.cjs` hatókörhelyes AST-illesztést készít a rögzített
   kódokból és a dokumentumvédelem/kategóriamegjelenítés nyilvános függőségeiből;
   a `compiled` kiadólépés ellenőrzött privát archívumba helyezi. Az aktivált
   archívumot a front ellenőrzőösszegek után privát forrásfájlokra bontja.
5. `promote` kizárólag a jóváhagyott AT átírási blokkot aktiválja.
6. `/at/?__hu_check=activate`, majd `finalize` ellenőrzi a kivonást és eltávolítja
   az ehhez a kiadáshoz tartozó ideiglenes elérési próbát.

A hiteles naplók a Gitből és kiadásból kizárt
`generated-artifacts/fachmeister-live-copy/` könyvtárban vannak.
Új forrásrögzítés előtt a meglévő kiadási és visszaállítási bizonyítékot meg kell
őrizni. A régi `deploy:fachmeister` helyi sablonbuild nem ennek a magyar nézetnek
a forrása; nem használható a megtekintési változat ellenőrzés nélküli felülírására.
