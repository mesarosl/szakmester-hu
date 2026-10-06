# Jóváhagyott kategóriabővítés

## Országos átvezetés — 2026-10-06
A kereshető holland alapkatalógus 139-ről 195 szakmára bővült; a korábbi 121 alkategória megmaradt, a hiányzó jóváhagyott alkategóriák hozzáadva. Nem csak külön alsó kiegészítő lista készült: a keresés és a rendes szakmakártyák is az új adatállományt használják. A meglévő natív URL-ek megmaradtak; új névütközésnél csak az új slug kapott ID-utótagot. Az éles főoldal és külön kategóriabelépő kizárólag az ellenőrzött JS/CSS-hivatkozások cseréjével frissült, a meglévő HTML-törzs és kompatibilitási kiegészítések megmaradtak. Build, típusellenőrzés, FTPS-visszaolvasás, HTTPS és az éles 195-ös találatszám képi ellenőrzése sikeres.

A tételes tulajdonosi lista 80 szakmát és 41 alkategóriát jelent. A működő funkciók, URL-ek, ID-k, csoportok és aktivitások megmaradnak.

A nyelvi SEO-csomag és a meglévő névre illesztett, szülőazonosítós hierarchia hozzáadó módon készül. Az élő Loopia-katalógus az éles forrás. Nincs újraseedelés vagy adatbáziscsere.

A privát üzenetszerkesztő pontosan tíz, magyar nyelvű, szabadon szerkeszthető sablont használ; a csatorna mindig a mező aktuális szövegével nyílik meg. Nincs automatikus küldés. Admin nélkül nem kerül új beléptetőrendszer a prelaunch oldalakra.

A botcsapda kizárólag a saját nem-tartalmi végpontján ad ideiglenes 429/no-store/noindex választ; nem tiltja a közös IP többi látogatóját és nem tiltja a nyilvános keresőbejárást.

Az indulás előtti állapot és az automatikus cikkgenerátor leállítása megmarad. Az éles kiadás külön, baseline- és visszaolvasás-ellenőrzéssel történik; e jegyzet önmagában nem igazolja a sikeres élesítést.

Éles ellenőrzés: a hozzáadó csomag, szótárak, botcsapda és sitemap fájljai FTPS-visszaolvasással igazolva. Az aktív HU/DE/balkáni adminba illesztett szerkesztő nyers sablon-JSON-jának közvetlen URL-je tiltott; új admin nincs a prelaunch oldalakra. DE/balkáni oldalon külön hozzáadó katalógus-lookup jeleníti meg az új neveket és teljes leírásokat, a régi országos kliens adatai és menüi változatlanok. A szerb latin/cirill változat külön ellenőrzendő. Az olasz domain DNS-feloldása jelenleg sikertelen: nyilvános olasz HTTP-ellenőrzés nem történt.
