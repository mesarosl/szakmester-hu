# Tartalommásolás elleni védelem

**Aktuális tulajdonosi szabály:** a nyilvános keresőrobot-bejárás engedélyezett. A `public-crawler-access.json` felülírja a PHP sebességalapú korlátozás aktiválását; a böngészős másolásvédelem külön funkció. Új kifejezett kérés nélkül ne állíts vissza robotkorlátozást, novemberben sem automatikusan. A hirdetések, munkabörzés feladatok és munkakeresői jelentkezések fogadása novembertől tervezett, de a beküldési szünetet ez a crawlerkiadás nem oldja fel.

A hét országos domain közös modulja; az indulási szünetek és a meglévő tartalom megmaradnak. A forrás a `module/`, az országos példányokat és jegyzeteket a `sync.cjs` állítja elő. A két kapcsoló szándékosan különálló.

## Igazolt Loopia-állapot — 2026-10-05

| Domain | Böngészős védelem | PHP-korlátozás |
|---|---|---|
| szakmester.hu | Aktív | Aktív |
| fachmeister.eu | Aktív | Aktív |
| mojmajstor.eu | Aktív | Aktív |
| werkbijons.eu | Aktív | Aktív |
| masterbun.ro | Aktív | Kikapcsolva |
| dobrymistrz.pl | Aktív | Kikapcsolva |
| mastrolavoro.it | Inaktív | Inaktív |

A román és lengyel statikus főoldalon a visszaolvasott rewrite-szabályok mellett sem érvényesült a PHP-bekötés. Ezeken csak az eredeti HTML-be illesztett böngészős védelem aktív; nincs új PHP-főoldal vagy átirányítás. A pontos szolgáltatói ok nem igazolt. Az olasz tárhely modulja frissítve, de DNS/nyilvános főoldal hiányában nincs indulás.

Az `activation.json` a jóváhagyott aktiválást, a `frontend-only.json` a csak böngészős országokat, a `live-status.json` az igazolt éles állapotot rögzíti. Ne engedélyezd a PHP-részt pusztán sikeres fájlfeltöltés vagy PHP-próba alapján.

## Böngészős viselkedés

- Szövegkijelölés, Ctrl/Cmd+C, X, U és F12 korlátozása; képeken a jobb kattintás tiltása.
- Szövegmezők és szerkeszthető tartalom kijelölése/másolása/kivágása működik.
- Admin, belépés, regisztráció, fiók, preview és a helyi nyelvű megfelelőik kivételek; a hash- és SPA-navigációt is figyeli.
- `[data-allow-copy]` és `[data-content-protection-exempt]` feloldást adhat.
- A puszta fájlimport inaktív. Explicit aktiválás: `data-enabled="true"` vagy `SiteContentProtection.activate({ enabled: true })`. Az adott böngészőoldalon feloldás: `SiteContentProtection.deactivate()`.
- A JavaScript kikapcsolása, böngészőmenüből megnyitott fejlesztői eszközök, képernyőkép és közvetlen lassú HTTP-letöltés továbbra is lehetséges. Ez nem megkerülhetetlen másolásvédelem.

## PHP-viselkedés

- Csak a bekötött nyilvános HTML-oldalak **GET** kéréseit számolja: 10 kérés gördülő 1 másodpercben; a 11. 60 másodperces jelölést indít. A jelölés újabb próbálkozástól nem hosszabbodik.
- A meglévő PHP-belépőkben `guard.php` fut a kimenet előtt. A statikus HTML-kiszolgálásnál `document.php` olvassa ugyanazt a nyilvános HTML-t. A dinamikus PHP-index prioritása, meglévő SEO, redirect, script és tartalom megmarad.
- Nem globális PHP-prepend; nem veszi át az API vagy admin kiszolgálását. Nem GET, API, admin, belépés, regisztráció, fiók, preview és statikus erőforrások kivételek.
- Csak az igazolt `REMOTE_ADDR` számít. Nem bízik ügyfél által küldött `X-Forwarded-For`, User-Agent vagy Accept fejlécben. Egy közös céges IP több legitim látogatót is jelenthet.
- Jelölt kliens: **429**, `Retry-After`, `private,no-store`, `noindex,nofollow,nosnippet`, szigorú CSP, kilenc frissen generált értelmetlen kártya. Nincs valódi név, telefonszám, profil, link, kép vagy külső kérés.
- Tárolási hiba: explicit **503**, nem hallgatag megkerülés. A segéd config/bootstrap/fake/guard/document közvetlen hívása nem szolgál ki védett tartalmat.
- A normál bekötött HTML is `private,no-store`, hogy egy megosztott cache ne kerülje meg a számlálást.
- A statikus kiszolgáló csak a webgyökérben maradó HTML-fájlt olvassa; védett könyvtár és privát symlink-cél nem szolgálható ki. A könyvtár átirányítása a queryt megőrzi.

### Privát számlálótár

A domain `public_html` könyvtárán kívül, 0700-as könyvtárban és 0600-as fájlokban tárol. Az IP bináris alakjának SHA-256 lenyomata a fájlnév; ez **nem garantált anonimizálás**. Csak lekérési időpont és jelölési határidő kerül a rekordba, nyers IP/URL/User-Agent nem.

Legfeljebb 5000 számláló; új IP-nél legfeljebb 64, egy órája inaktív rekordot töröl. A tisztítás és minden számlálóhasználat közös, korlátozott várakozású registry-zár alatt fut, így nincs árva inode miatti párhuzamossági megkerülés. Betelt kvótánál explicit 503. Nem DDoS-védelem.

## Ellenőrzés

```sh
php scripts/content-protection/test.php
node scripts/content-protection/test-frontend.cjs
node scripts/content-protection/test-integration.cjs
node scripts/content-protection/sync.cjs
```

A PHP-próbák ideiglenes privát tárhelyen valódi HTTP-kiszolgálót és párhuzamos PHP-folyamatokat is használnak. A frontend teszt eseményharness; önmagában nem valódi böngészőteszt.

## Célzott éles kiadás

- `capture-live.cjs`: privát ideiglenes baseline, domainenkénti IP-/tárhelyellenőrzés rövid életű, eltávolított próbával. Nem írja ki a nyers IP-t vagy FTP-hitelesítést.
- `activate-live.cjs <baseline> [országok,vesszővel]`: csak a PHP-val védhető országok. Eredeti byte-ok összehasonlítása, ellenőrzött staging, atomikus átnevezés, config utoljára, HTTP-útvonalak és valódi terhelési próba. Hibánál csak saját, még azonos byte-jait vonja vissza.
- `activate-frontend.cjs <baseline>`: a két frontend-only ország eredeti HTML-jét egészíti ki. Az indulás előtti cím, meglévő scriptek és útvonalak megmaradnak.
- `publish-inactive.cjs`: korábbi előkészítő; jóváhagyott aktiválás után megtagadja a kiadást, hogy ne kapcsoljon ki működő védelmet.

Az eredeti fájlok/nyugták a kiadás privát `/tmp` baseline-jában vannak. Későbbi kiadáshoz új baseline kell; ne használd az eredeti korábbi nyugtát idegen változtatás felülírására. A nyilvános API, JS/CSS és képfájlok továbbra is elérhetők; a hitelesítés és a privát adatok jogosultság-ellenőrzése külön felelősség.
