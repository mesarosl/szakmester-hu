# Premium Shop: képfeldolgozás és termék-SEO

## Állapot — 2026-10-11

- A magyar modul nyilvános kódja a Loopia-éles környezetben frissült.
- A közös PHP-szolgáltatások mind a hét országos tárhelyen frissültek.
- A külföldi főoldalak, országindítások, útvonalak és regisztrációs kódok
  nem változtak; külföldi Premium Shop belépő nem jött létre.
- **Az éles 210 soros SQL-kategóriatár továbbra sem aktivált.**
  Nem találtunk igazolt, használható éles központi SQL-kapcsolatot.
  A PDO MySQL-driver és a GD/WebP elérhető, de ez nem SQL-kapcsolat.
- A kategóriaágak hiányzó kapcsolatnál 503-as, egyértelmű állapotot mutatnak.
  Nincs hardcoded/JSON kategóriás helyettesítés.
- A korábbi szöveges hirdetéskezelés elérhető marad; a kategória- és
  képfeltöltési folyamat az igazolt központi SQL bekötésére vár.

## Adatforrás

A `PremiumShopCatalog` kizárólag az ellenőrzött, központi PDO-kapcsolatból olvas
`shop_product_groups` sorokat. A privát bootstrap helye a magyar tárhelyen:
`private-data/shop-central-pdo.php`, a `public_html` könyvtáron kívül.
A bootstrapnak az **eredeti központi PDO-t** kell visszaadnia; ugyanazt a
kapcsolatot használja a `run-seed.php --connection-file` import.
Új adatbázis vagy fiókmigráció nem szükséges és nem engedélyezett.

Csak a `SHOP210_001`–`SHOP210_210` csomag látszik az új könyvtárakban:
100 RENTAL és 110 SALE, teljes nagybetűs nevek, tíz kontextuális vektorikon.
Más jóváhagyott kategóriák nem törlődnek és nem íródnak felül.

## Feltöltés

Kategóriás hirdetéshez 1–3 JPG/JPEG/PNG kép szükséges, legfeljebb 8 MiB/kép.
A szerver valódi fájlbájtokat és HTTP-feltöltést ellenőriz; a kiterjesztés
önmagában nem elég. A GD a képeket WebP 80-as minőségre alakítja, legfeljebb
1600 pixeles hosszabb oldallal; az átlátszóság megmarad, eredeti EXIF nem marad.

Fájlnevek: `berles_{kategoria}_{termek}_{hash}.webp`,
illetve `webshop_elado_{kategoria}_{termek}_{hash}.webp`.
A képek privát tárhelyre, 0600-as jogosultsággal kerülnek; nyilvános URL-jük
csak jóváhagyott, aktív hirdetésnél szolgál ki fájlt. A saját privát előnézet
a meglévő mesteri munkamenethez kötött. Sikertelen képsor/mentés visszatakarít.

## Termékoldalak és ellenőrzés

A `premium-shop/product.php` a tényleges nyilvános hirdetést rendereli,
nagybetűs terméknévvel, 150 Unicode-karakteres leírásrészlettel, hosthoz
ellenőrzött márkával, canonical és OG-metaadatokkal. Privát/nem létező
termék és kép 404-et ad; a képválaszok no-store beállításúak.
Az index sablonja megtartja a korábbi élő slider-, márkanév- és szlogenrétegeket.

Átment a PHP/JS ellenőrzés, a Vite build, a valódi multipart 1/2/3-képes
konverziós próba, a hibás/négyképes feltöltés elutasítása, a Unicode/OG-tesztek,
valamint az izolált jogosultság-, piszkozat-, publikáció- és keretellenőrzés.
Éles HTTP-n ellenőriztük a működő indexet, régi funkciókat, a SQL-hiányt,
és a nem nyilvános képek/termékek elutasítását.

Teljes, SQL-bekötött termékfeltöltés éles végponttól végpontig **nem igazolt**:
ennek előfeltétele a valódi központi adatkapcsolat és az import ellenőrzése.
Az előkészítés és a tesztadat nem éles kategóriapublikáció.
