> Aktuális keresőrobot-szabály: a nyilvános PHP sebességkorlátozás kikapcsolva; robotbejárás engedélyezve. A régebbi aktiválási adatok alább történeti állapotot írnak le. Részletek: CRAWLER_ACCESS.md.

# fachmeister.eu — tartalommásolás elleni modul

Állapot: **aktiválásra jóváhagyott**, PHP- és frontend-bekötéssel. A Loopia-ellenőrzés eredményét az aktiválási jegyzőkönyv rögzíti.

Közös forrás és bekötési/ellenőrzési útmutató: `../../scripts/content-protection/README.md`.
10 GET-oldallekérés megengedett gördülő 1 másodpercben; a 11. kérés 60 másodperces gyanús jelölést indít. A válasz 429-es, generált kamu HTML, no-store/noindex fejlécekkel. Admin, belépés, API és statikus fájlok kivételek. A privát tárhely legfeljebb 5000 IP-számlálót tart; új IP-nél az egy órája inaktív rekordokból legfeljebb 64-et töröl, közös zárolás alatt. Ez nem teljes másolásvédelem vagy jogosultság-ellenőrzés. A számlálótár hibája explicit 503, nem hallgatag megkerülés.

Loopia-éles ellenőrzés (2026-10-05): böngészős védelem **aktív**; PHP-korlátozás **aktív, valós párhuzamos HTTP-próbával igazolva**. Az indulási szünetek, meglévő tartalom és belépési útvonalak megmaradtak.
