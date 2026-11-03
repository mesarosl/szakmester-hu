---
name: Loopia .htaccess korlátok
description: Melyik .htaccess direktívák okoznak 500-t Loopia shared hosting-on, és mi a biztonságos minimum.
---

# Loopia .htaccess korlátok

## Örökölt privát tiltás és ellenőrzés

A magyar, német és román tárhely meglévő, Deny alapú admin-adatvédelme a privát fájlok közvetlen lekérésére HTTP 500-at ad, nem 403-at. Ezt az új almappa tiltásának cseréje sem oldja meg: a meglévő privát cikkállomány ugyanúgy 500-at adott. A szerveroldali fájlkezelés és a román admin hitelesítése ettől még működik.

**Why:** A privát lekérés elutasításának túl szűk státuszkód-ellenőrzése többször megállította az egyébként működő, aláírt API-t.

**How to apply:** Ezeken a konkrét tárhelyeken külön bizonyítsd a privát fájl elérhetetlenségét és az aláírt API működését. Ne tekints általában minden 500-at helyes jogosultsági védelemnek; ne lazítsd a meglévő tiltást csak a státuszkód kedvéért.

## Szabály

### A PHP-verziófejléc beállítási határa

A PHP hivatalos direktívalistája szerint az `expose_php` csak a tényleges `php.ini`-ben módosítható; egy `.user.ini`-be írt `expose_php=Off` nem igazolt megoldás. A Loopia dokumentációja szerint a tárhelyfiókból a globális `php.ini` közvetlenül nem szerkeszthető.

**Why:** A tulajdonos kifejezetten a `X-Powered-By` fejléc kikapcsolását kérte. Nem szabad egy feltöltött, de hatástalan konfigurációt kész javításként jelenteni.

**How to apply:** A szolgáltatói beállítást és a fejléc alkalmazásszintű eltávolítását különböztesd meg. Az eredményt a tényleges éles HTTP-válaszokban ellenőrizd; ne következtess rá a konfigurációs fájl tartalmából. Dokumentáció: https://support.loopia.com/wiki/editing-php-ini és https://www.php.net/ini.list .

Az élő magyar tárhelyen az elkülönített `Header unset` / `Header always unset` és a `php_value auto_prepend_file` próba HTTP 200 mellett is hatástalan volt. A PHP-ból végzett `header_remove('X-Powered-By')` viszont eltávolította a fejlécet. A szolgáltatónak saját automatikus PHP-levélküldési betöltője is van; ezt nem szabad vakon lecserélni.

**Why:** A sikeres HTTP-státusz önmagában nem bizonyítja a tárhelydirektíva végrehajtását. A működő megoldásnak a tényleges válaszfejlécben kell látszania.

**How to apply:** Ezen a tárhelyen a működő, kimenet előtti PHP-fejléceltávolítást őrizd meg az újragenerált belépőkben is. A `strict_types` és a névtér elsőutasítás-szabályát tartsd meg; egy már eleve szintaktikailag hibás, levelet küldő végpontot ne aktiválj egy fejlécjavítás mellékhatásaként.

Loopia shared hosting-on az alapvető `RewriteEngine`, `RewriteCond` és `RewriteRule` működése igazolt. Egyes Options-, tömörítési, cache- és fejlécdirektívák 500-at okoztak; ezt ne általánosítsd minden összetettebb átirányításra.

**Why:** Loopia Apache konfigurációja korlátozott `AllowOverride` beállítással fut. Ezért:
- `Options -MultiViews` → 500 (Options direktíva tiltott)
- `<IfModule mod_deflate.c> AddOutputFilterByType DEFLATE ...` → 500 (mod_deflate nem engedélyezett .htaccess-ből)
- `<IfModule mod_expires.c> ExpiresActive On / ExpiresByType ...` → 500 (mod_expires nem engedélyezett .htaccess-ből)
- `<IfModule mod_headers.c> Header always set ...` → 500 (mod_headers nem engedélyezett .htaccess-ből)
- `RewriteRule ^ /index.php [L]` (abszolút path) → problematikus, relatív path kell
- `RewriteRule ^ index.php [L]` (relatív path) → ✅ MŰKÖDIK

## Biztonságos .htaccess Loopián
```apache
DirectoryIndex index.php index.html
RewriteEngine On
RewriteRule ^admin(/.*)?$ - [L]
RewriteRule ^php(/.*)?$ - [L]
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^ - [L]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.php [L]
```

**How to apply:** A meglévő, működő szabályokat őrizd meg; célzott átirányítást a bizonyított alapdirektívákkal, külön HTTP-ellenőrzéssel módosíts. Ne helyettesíts egyedi szabályokat vakon ezzel a minimális példával, és ne adj hozzá igazolatlan tömörítési, cache- vagy fejlécdirektívákat.

## Külső átirányítás HTTPS-célja

A külső `[R]` átirányításnál a bizonyított kanonikus HTTPS-címet teljes URL-ként add meg; ezt ne keverd össze a belső PHP-átírás relatív fájlcéljával.

**Why:** A magyar éles tárhely HTTPS-kérésére egyes perjellel kezdődő külső átirányítások HTTP-s Location választ állítottak elő, amelyet a tárhely újabb körben visszairányított HTTPS-re.

**How to apply:** Külső átirányítás után ellenőrizd a tényleges Location-láncot, a végső oldalt, valamint az ország-, szerep- és egyéb megőrzendő paramétereket. A helyes HTTPS-URL sem helyettesíti a céloldal működésének ellenőrzését.

## Éles HTML gyorsítótár
Az éles statikus HTML `Cache-Control: public, max-age=3600` fejléccel érkezhet, ezért az új FTP-feltöltés után egy korábban megnyitott URL-en a böngésző akár egy óráig a régi belépő HTML-t és annak régi JS-csomagját használhatja. A `#` utáni útvonal nem kerül a szerverhez, így annak módosítása nem kerüli meg a HTML gyorsítótárát.

**Why:** Egy régi hash-útvonalon a felhasználó továbbra is régi tartalmat látott, miközben tiszta böngészőben az aktuális éles csomag már mást jelenített meg.

**How to apply:** Éles ellenőrzéshez használj új lekérdezési paramétert a `#` elé és valódi böngészőt, ne csak az adat-JSON-okat ellenőrizd. Régi gyorsítótár esetén adj cache-busting URL-t vagy kérj teljes frissítést; ne próbáld a tiltott `Header` direktívát `.htaccess`-be tenni.

A statikus `robots.txt` és `llms.txt` sima címe is átmenetileg a régi fájlt szolgálhatja ki, miközben az FTP-visszaolvasás és a frissítő paraméteres HTTP-kérés már az új tartalmat adja. A kérés `no-cache` fejléce sem feltétlenül szünteti meg ezt azonnal.

**Why:** Célzott feltöltés után a paraméter nélküli válasz rövid ideig a régi tartalommal és módosítási idővel érkezett, majd újabb feltöltés nélkül átváltott az igazolt új fájlra.

**How to apply:** Ilyenkor ne töltsd fel újra vakon ugyanazt a fájlt és ne módosíts átirányítást. A frissítő paraméter csak elkülönítő próba: a robotoknak szánt, paraméter nélküli címet is ellenőrizd, mielőtt késznek jelented a változtatást.

## Régi statikus verziók eltávolítása
Az új FTP-feltöltés önmagában nem távolítja el a korábbi ujjlenyomatos JS-csomagokat vagy a külön közvetlenül megnyitható statikus belépőt. Üres adatfájlok mellett is maradhat elérhető régi felület, és egy már gyorsítótárazott böngésző tovább használhatja azt.

**Why:** A tulajdonos által megmutatott régi munkásprofilok forrása egy korábbi statikus adatexport volt; az új főoldal feltöltése után a Loopia tárhelyen még több régi webes csomag és egy régi belépő maradt.

**How to apply:** Régi nyilvános tartalom felszámolásakor ellenőrizd az összes belépő HTML-t, mentsd a korábbi csomagokat privát helyre, majd csak a jelenlegi HTML által már nem hivatkozott régi asseteket távolítsd el. Az éles URL-eket valódi böngészőben is ellenőrizd. Régi böngészőcache távolról nem törölhető biztosan; szükség lehet teljes újratöltésre.

## PHP-val kiegészített belépő HTML
A főoldalt kiszolgáló PHP a feltöltött HTML-hez további SEO- és konfigurációs elemeket adhat. Ezért az FTP-n visszaolvasott fájl és a HTTP-n kapott oldal SHA-256 értéke nem feltétlenül azonos, akkor sem, ha a feltöltés sikerült.

**Why:** Egy célzott, kéttagos főoldali frissítés FTP-visszaellenőrzése sikerült, de a teljes HTTP-válasz byte-azonosságának ellenőrzése téves hibát adott a PHP által hozzáadott tartalom miatt.

**How to apply:** Az FTP-fájlt továbbra is byte-pontosan ellenőrizd. A HTTP-válaszban a szükséges új és megőrzött assethivatkozásokat, majd a renderelt felületet ellenőrizd. Sikertelen ellenőrzés után előbb nézd meg a tényleges éles állapotot, ne kezdd újra vakon a feltöltést.

## Hiányzó PHP és védett adatmappák
Hiányzó PHP-végpontokra a testvéroldalak SPA-átírása HTTP 200-as HTML-t adhat JSON helyett. A Loopia-védett admin-adatmappák `Deny from all` szabálya HTTP 500-at adott a közvetlen JSON-kérésre (nem 403-at), de nem szolgálta ki az adatot.

**Why:** A csak HTTP státuszt figyelő űrlap mentés nélkül is sikert jelezhetett volna; a védett adatmappák 500-as válasza pedig könnyen alkalmazáshibának tűnhet.

**How to apply:** Beküldésnél ellenőrizd a JSON-választ és a kifejezett függő jóváhagyási státuszt, ne csak a 2xx kódot. Éles ellenőrzésnél vizsgáld az adatmappák válaszának tartalomtípusát is, sose feltételezd, hogy a 500-as státusz önmagában megfelelő jogosultságkezelés.

## Privát mappák és a tényleges ellenőrzési host
A Fachmeister és MojMajstor privát mappáiban az egyszerű `RewriteEngine On` + `RewriteRule ^ - [F,L]` tiltás tényleges HTTP 403-at ad. Védett publikációs forrás használata előtt a mappát ártalmatlan, üres próbafájllal is ellenőrizni kell; a szabályfájl megléte önmagában nem bizonyíték.

**Why:** A korábbi tiltás 500-at adott, míg az alap átírási tiltás működött. Az apex domainek a vizsgált tiszta útvonalakat a `www` kezdőoldalra irányították, az útvonal elvesztésével; így a rossz hoston végzett próba félrevezető HTML-választ adott.

**How to apply:** A két oldal éles API-, privátfájl- és SEO-próbáinál a tényleges `https://www.fachmeister.eu` / `https://www.mojmajstor.eu` hostot használd, kövesd vagy vizsgáld meg az átirányítás célját, és ne írj felül egyedi meglévő védelmi szabályokat.

## Apex átirányítás a PHP előtt
A két testvérdomain www nélküli országos kéréseit a szolgáltatói nginx 301 átirányítása a www kezdőlapra viszi, az útvonal és a lekérdezés megőrzése nélkül. Az alkalmazás vagy az FTP-n elérhető `.htaccess` módosítása ezt nem javítja.

**Why:** A www URL ugyanazzal az országos útvonallal helyes tartalmat és canonicalt adott, miközben az apex válasz már a PHP elérése előtt elveszítette az országot és a szerb írásmódot.

**How to apply:** A működő www országoldalt és az apex átirányítását külön ellenőrizd. A teljes javításhoz szolgáltatói, útvonalat és queryt megtartó átirányítás kell; ne állítsd késznek az apex javítását egy sikeres FTP-feltöltés után.

## Az apex viselkedése hostonként eltér

A fenti két testvérdomain mérése nem általános Loopia-korlát. A magyar oldalon az alkalmazás gyökerében kezelt, nyilvános GET/HEAD átirányítás a www-célra az eredeti útvonalat és queryt is megőrizte.

**Why:** A magyar éles HTTP- és böngészős ellenőrzés működő útvonalmegőrzést igazolt; a korábbi testvéroldali tapasztalat alapján téves lett volna ezt eleve szolgáltatói javítást igénylőnek nyilvánítani.

**How to apply:** Előbb az érintett konkrét host teljes átirányítási láncát mérd. A dokumentumok kanonizálását különítsd el az API-, admin- és POST-kérésektől, mert a hostváltás a munkameneti sütiket vagy a beküldést is érintheti. Más ország szabályát és feltételezett korlátját ne másold át automatikusan.

## Relatív átirányítás HTTPS-kérésnél

Loopián a relatív célú Apache-átirányítás HTTPS-kérésre is HTTP `Location` fejlécet adhat. Az országos belépőknél használj ellenőrzött, abszolút HTTPS-célt.

**Why:** A MojMajstor országkezdőlapjának éles ellenőrzése HTTPS-kérés után HTTP-célt mutatott; az abszolút HTTPS-cél megtartotta a titkosított kapcsolatot és az országos hash-útvonalat.

**How to apply:** Az átirányítás válaszkódja mellett a teljes `Location` értéket is ellenőrizd: protokoll, host, ország, query és fragment. Ne hagyatkozz a böngésző esetleges automatikus HTTPS-frissítésére.
