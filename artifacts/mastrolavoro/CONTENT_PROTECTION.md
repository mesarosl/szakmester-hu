# mastrolavoro.it — tartalommásolás elleni modul

Állapot: előkészített, **inaktív**. A PHP és a frontend kapcsolója egyaránt kikapcsolt; nincs beillesztve az oldalba, nincs útvonal- vagy .htaccess-módosítás.

Közös forrás és bekötési/ellenőrzési útmutató: `../../scripts/content-protection/README.md`.
10 GET-oldallekérés megengedett gördülő 1 másodpercben; a 11. kérés 60 másodperces gyanús jelölést indít. A válasz 429-es, generált kamu HTML, no-store/noindex fejlécekkel. Admin, belépés, API és statikus fájlok kivételek. Ez nem teljes másolásvédelem vagy jogosultság-ellenőrzés; az éles bekapcsolás külön jóváhagyást igényel.
