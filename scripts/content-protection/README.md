# Tartalommásolás elleni védelem — előkészített, inaktív

Közös modul a hét országos domainhez; a 13 ország meglévő működése és indulási szünetei változatlanok. A `module/` a forrás, a `node scripts/content-protection/sync.cjs` az országos példányokat és jegyzeteket állítja elő.

**Nem kapcsolódik egyetlen jelenlegi oldalhoz, routerhez, API-hoz vagy ütemezett feladathoz sem.** Az `enabled` és `frontendEnabled` kapcsoló is `false`. Az éles bekapcsolásról még nincs jóváhagyás.

## Frontend

- `content-protection.css`: kijelölés tiltása, kizárólag az aktivált HTML-osztály alatt.
- `content-protection.js`: Ctrl+C, Ctrl+X, Ctrl+U, F12, valamint Mac Cmd+C/X/U eseményeinek tiltása; képeken a jobb kattintás tiltása.
- Szövegmezők, szerkeszthető tartalom, admin/belépés/regisztráció/fiók útvonalak és `[data-allow-copy]` / `[data-content-protection-exempt]` kivételek. Az űrlapban a normál kijelölés, másolás és kivágás működik.
- Alapból a fájl betöltése sem aktivál semmit. Bekapcsoláshoz `data-enabled="true"` a script címkéjén vagy `SiteContentProtection.activate({ enabled: true })`; kikapcsolás: `SiteContentProtection.deactivate()`.
- Nem akadályozza meg a JavaScript kikapcsolását, a böngésző menüjéből megnyitott fejlesztői eszközöket, a képernyőképet vagy a közvetlen HTTP-letöltést. Csökkenti a nyilvános szöveg másolhatóságát és a kijelöléses olvasás kényelmét.

## PHP

- `HoneypotMiddleware.php`: csak **kifejezetten bekötött, nyilvános HTML-belépőknél** használandó. Nem globális PHP-prepend és nem új router.
- `RateLimiter.php`: 10 GET-oldallekérés gördülő 1 másodpercben; a 11. jelöl gyanúsnak. A 60 másodperces korlátozás nem hosszabbodik minden új próbálkozástól.
- A jelölés a privát számlálóban tárolt `until` időbélyeg. Párhuzamos folyamatok közös `flock`-zárolást használnak. A PHP-zárolás várakozása korlátos.
- Csak `REMOTE_ADDR`; az `X-Forwarded-For` szándékosan figyelmen kívül marad. Proxy/CDN mögött **előbb igazolni kell a valódi kliens-IP szerveroldali beállítását**, különben több látogató közös IP-korlátot kap.
- Az admin/API/PHP-segédútvonalak, belépés, fiók, regisztráció, preview, nem GET kérések és statikus fájlok nem kapnak kamu HTML-t. Nem a hamisítható User-Agent vagy Accept alapján dönti el, ki bot.
- `fake_response.php`: csak a middleware helyi engedélyezésével fut; közvetlen HTTP-hívás 404. Kilenc generált, értelmetlen kártya; nincs valódi adat, telefonszám, név, link, kép, külső kérés vagy személyprofil.
- Gyanús lekérés: **429**, `Retry-After`, `Cache-Control: private, no-store`, `X-Robots-Tag: noindex,nofollow,nosnippet`, korlátozó CSP. Tárolási hiba: explicit 503, nem hamis „siker” vagy hallgatag védelemkikapcsolás.
- A számlálók a publikus webgyökéren kívül vannak, 0700-as könyvtárban és 0600-as fájlokban. A fájlnév az IP bináris alakjának SHA-256 lenyomata; ez **nem garantált anonimizálás**. Csak lekérési időpontok és korlátozási határidő tárolódik, nincs nyers IP/URL/User-Agent a rekordban.
- A könyvtár számlálófájljainak száma látogató-IP-nként nő; a modul nem DDoS-védelem. Aktiválás előtt meg kell tervezni a tárhelykvótát és a régi rekordok törlését. Törlés csak leállított védelem mellett, hogy ne sérüljön a folyamatok közötti zárolás.

## Bekötés — csak későbbi jóváhagyás után

A statikus `.html` oldalt egy külön PHP-modul nem tudja megvédeni. A bekötött PHP-belépőnek az **összes jóváhagyott nyilvános HTML-útvonalat** át kell vennie, a jelenlegi átirányítások, SEO-oldalak és belépési útvonalak megőrzésével. A Loopia `.htaccess` korlátozásai miatt nincs automatikusan hozzáadott rewrite-szabály.

Egy már PHP-ból kiszolgált nyilvános HTML-belépőben, bármilyen kimenet és adatbetöltés előtt:

```php
$protection = require __DIR__ . '/php/content-protection/bootstrap.php';
if ($protection->handle($_SERVER)) exit; // A valódi oldal nem futhat tovább!
```

Majd a HTML fejében, megfelelő prefixszel:

```php
echo $protection->frontendTags('/php/content-protection/'); // Loopia gyökér
// Replit-prefixes példa: /szakmester/php/content-protection/
```

A két kapcsoló külön szabályozza a PHP-t és a frontendet. A kiadó script kizárólag **mindkét kapcsoló kikapcsolt állapotát** engedi feltölteni.

A lassú scraper továbbra is le tudja tölteni a nyilvános tartalmat. A JS/CSS, képek és a nyilvános JSON-API nem válik védetté. Nem ad megkerülhetetlen másolásvédelmet, és nem változtatja meg a meglévő hitelesítést.

## Ellenőrzés és célzott Loopia-előkészítés

```sh
node scripts/content-protection/sync.cjs
php scripts/content-protection/test.php
node scripts/content-protection/test-frontend.cjs
node scripts/content-protection/publish-inactive.cjs
```

A PHP-teszt valódi lokális HTTP-kiszolgálót és párhuzamos PHP-folyamatokat is használ, csak ideiglenes teszttárhellyel. A fenti tesztek után a kiadó a forrásmásolatok azonosságát, az inaktivitást és a PHP-szintaxist ellenőrzi, majd hitelesített FTPS-en csak az új modul fájljait tölti fel, visszaolvasásos ellenőrzéssel. Nem módosít belépőoldalt, `.htaccess`-t vagy élő adatot. Eltérő, korábban létező modulfájlt nem ír felül.
