# Munkakeresői gyakorlótesztek – saját eredmények

- A fiókhoz mentett kör külön, önkéntes választás; a névtelen gyakorlás megmarad.
- Az eredményt a szerver számítja, megerősített munkakeresői fiókhoz kötve. Egy teljes kör 35 kérdés, kérdésenként 18 másodperc; megszakított körnek nincs közzétehető eredménye.
- A saját eredmények alapból privátak. Eredményenként választható megjelenítés és elrejtés, több befejezett körből.
- A megjelenés kiválasztása önmagában nem hoz létre vagy aktivál hirdetést. Csak a megfelelő tulajdonoshoz kötött, admin által jóváhagyott, nyilvánossághoz hozzájárult munkakeresői profil kaphat eredménykártyákat. Az indulási szünet megmarad.
- A kártyán téma, százalék, 35 kérdés és dátum látszik. Az eredmény online gyakorlás, nem hitelesített vizsga vagy alkalmassági bizonyítvány.
- A magyar fiókfolyamatra vonatkozó engedély alapján ez a fejlesztés nem módosítja a többi ország azonosítását.
- Az éles frissítés a meglévő nyilvános kód ellenőrzött módosítása, nem új teljes build visszatöltése. A privát és adminadatok nem részei a feltöltésnek.

## Ellenőrzés

Szerveroldali pontozási, határidő- és adatvédelmi ellenőrzések; böngészőben teljes fiókhoz mentett 35/35 kör, privát alapállapot, közzététel, elrejtés, újratöltés, másik fiók jogosultságának elutasítása és mobilos elrendezés. Az éles PHP-végpontok és az új JavaScript/CSS fájlok HTTPS-ellenőrzése külön megtörtént.

A levelek tényleges kézbesítését valódi tesztpostafiókkal külön kell ellenőrizni; a böngészős próbák izolált, már megerősített tesztfiókokkal történtek.
