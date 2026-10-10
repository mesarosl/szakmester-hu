# mastrolavoro.it — tartalommásolás elleni modul

Állapot: **nyilvános keresőrobot-hozzáférés engedélyezve**, a PHP sebességalapú robotkorlátozás kikapcsolva. A privát jogosultságkezelés változatlan; a böngészős másolásvédelem külön funkció.

Közös forrás és bekötési/ellenőrzési útmutató: `../../scripts/content-protection/README.md`.
10 GET-oldallekérés megengedett gördülő 1 másodpercben; a 11. kérés 60 másodperces gyanús jelölést indít. A válasz 429-es, generált kamu HTML, no-store/noindex fejlécekkel. Admin, belépés, API és statikus fájlok kivételek. A privát tárhely legfeljebb 5000 IP-számlálót tart; új IP-nél az egy órája inaktív rekordokból legfeljebb 64-et töröl, közös zárolás alatt. Ez nem teljes másolásvédelem vagy jogosultság-ellenőrzés. A számlálótár hibája explicit 503, nem hallgatag megkerülés.

Kapcsolati kivétel: a `selectable-contact` mezők és leszármazottaik kijelölhetők/másolhatók, a telefon-, e-mail-, WhatsApp- és Viber-linkek működnek. A már nyilvános részletnézetek kapcsolati linkjei mobilbarát narancs/kék gombot kapnak. Csak meglévő, látható adatok; privát vagy feloldásra váró adatokhoz nincs új hozzáférés.

Loopia-éles ellenőrzés (2026-10-05): böngészős védelem **inaktív**; PHP-korlátozás **kikapcsolva**. Az indulási szünetek, meglévő tartalom és belépési útvonalak megmaradtak.
