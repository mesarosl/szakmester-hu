# Privát országos videóelőnézetek

Az új motor **OOP PHP**, a meglévő igazolt mesterfiókhoz és privát regisztrációs piszkozathoz csatlakozik. Nem hoz létre nyilvános profilt, nem aktivál csomagot és nem indítja el a szünetelő országos regisztrációkat. A korábbi háromjelenetes videómodul megmarad.

## Modulok

`artifacts/szakmester/public/php/video/`: `database.sql`, `languages.php`, `register_addon.php`, `Services/VideoGeneratorService.php`, `preview.php`; külön modellek, szolgáltatások, kontroller és nézetek. A MySQL/PDO séma csak opcionális projekció: a meglévő JSON-fióktárat nem cseréli le.

`HTTP_HOST` szigorú domainengedélylistából választ márkát és nyelvet. Fachmeister és MojMajstor közös domainjein a mentett országos adatlap az országot is meghatározza. A magyar fiókban előkészített külföldi videó célmárkája az adott ország tényleges domainje; az eredeti fiók és eredeti domain marad a privát tulajdonosi határ.

## Folyamat

- A két hozzájárulás alapból kikapcsolt. A zenei stílus hét lehetőségből választható.
- A mentett, hozzájáruló, kitöltött adatlap és legalább négy saját fénykép háttérfeladatot indít. Külön előnézeti oldalon másik profilkép, 3–5 referencia, ország és zenei stílus is kiválasztható.
- A PHP-motor 45 másodperces, álló H.264/AAC MP4-et készít: 4 s márkalogó, 7 s profil, 24 s referenciák, 10 s elérhetőség. Az utolsó 3 s audió fokozatosan halkul.
- A kész fájl privát tárhelyre kerül. Bejelentkezett tulajdonosi hozzáférés, CSRF, eredetellenőrzés, HTTP Range-lejátszás, verzióhoz kötött jóváhagyás. Forrásmódosítás vagy engedélyvisszavonás után a korábbi videó nem játszható le.
- Automatikus közösségi közzététel nincs: a jóváhagyás sem küld el semmit.

## Feldolgozó és tárhely

Loopia-ellenőrzés: `proc_open` elérhető, FFmpeg nem, `fastcgi_finish_request` nem. A meglévő Replit API-szolgáltatás ezért egyetlen, soros PHP/FFmpeg-feldolgozót indít. A kis Node-segéd kizárólag a TLS-es FTP-átvitelt és a feladatok ütemezését kezeli. A videó és audió összeállítását PHP végzi.

A munkaterület futása alatt a feldolgozó működhet. Folyamatos, a munkaterülettől független működéshez a Replit API **Reserved VM publikálása** szükséges; az Autoscale nem biztosít állandó háttérfeldolgozást. Publikálást ez a módosítás nem végez.

Privát tárhely: `/<eredeti-domain>/private-data/worker-account-data/video-jobs/`. A publikus URL sosem a fájlútvonal, hanem a tulajdonost ellenőrző PHP-kontroller. A célország/márka külön szerepel a feladatrekordban.

## Kötelező zenei beállítás

Nincs kitalált licenc, nincs hallgatag néma helyettesítő. A `music-catalogue.example.json` csak szerkezetminta; egyetlen zenéhez sem ad engedélyt.

Az igazolt jogú `.mp3`/`.wav` fájlokat és a katalógust az eredeti domain `private-data/video-music/` könyvtárába kell tenni. Minden bejegyzésnél `commercialUse: true`, `previewAllowed: true` és ellenőrzött `licenseEvidence` kell. Tradicionális zenék külön kulcsot kapnak minden országra, például `traditional_HU`, `traditional_AT`, `traditional_RS`. Hiányzó zene esetén a feladat `blocked_music`, nem kész videó.

## Ellenőrzések

`php scripts/master-video-php/test.php` valódi FFmpeg-renderrel, kizárólag ideiglenes saját tesztképekkel és szintetikus teszthanggal. A tesztanyag nem kerül az éles oldalra.