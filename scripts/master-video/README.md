# Mesterek videós lehetősége – előkészített, nem aktivált

A közös szoftver mind a hét országos alkalmazásban elő van készítve. A már létező mesterregisztrációban külön, önkéntes kártya jelenik meg. A többi szerepkör és a belépés nem kap videóengedélyt. A román, lengyel és olasz bemutatók nem kapnak új nyilvános regisztrációt.

## Ami működik

- A videókérés, a profiladatok/képek felhasználásához adott hozzájárulás és a négy közösségi csatorna engedélyezése külön választás. Alapból minden kikapcsolt.
- A választások országonként elkülönülnek. A mesterregisztráció JSON-kérése megkapja a `videoPreferences` objektumot, a meglévő adatok és CSRF-ellenőrzés megőrzésével.
- A magyar forráskód jelenlegi fiókregisztrációja privát fiókmetaadatként tárolja a szerveren ellenőrzött beállításokat. A régi, jelenleg szünetelő profilregisztráció privát függő rekordjához is rendelkezésre áll a normalizáló. Ez nem telepít vagy aktivál új fiókrendszert egy olyan éles oldalon, ahol az még nincs jelen.
- A háromrészes videómotor tényleges H.264 MP4-et állít elő, képes a mester helyi képeinek és engedélyezett nyilvános adatainak megjelenítésére. A bemenet csak a kijelölt privát assetkönyvtáron belüli fájl lehet; nincs tetszőleges URL-letöltés.
- A konfigurált zene kereskedelmi, letöltési és a kiválasztott csatornákra vonatkozó engedélyét ellenőrzi.
- A letöltő kiszolgáló kész: ellenőrzi a valódi szerveroldali mesterhitelesítést, a videó tulajdonosát és az aktuális képfelhasználási engedélyt; idegen fiók videóját vagy útvonalat nem szolgál ki. A webes gomb és a futó háttérfeldolgozó bekötése szándékosan még nincs aktiválva.

## Ami szándékosan nincs bekapcsolva

- A tényleges három jelenet tartalma, sorrendje, időelosztása és megjelenése nincs eldöntve. A konfigurációban három `null` szerepel; együtt később 25 másodpercet kell kiadniuk.
- A zenekatalógus üres. A zeneválasztó ezt jelzi, nem kínál kitalált zenét.
- A nyilvános generálás, videóletöltő felület és automatikus közösségi feltöltés nincs aktiválva.
- A közösségi fiókok és szolgáltatói feltöltőkapcsolatok nincsenek csatlakoztatva. A publikáló kapu csak külön platformengedély, jóváhagyott mesterprofil, a kész videó mester általi jóváhagyása és beállított szolgáltatói adapter esetén engedhet később feltöltést.
- A renderer külön Node/FFmpeg futtatási környezetet igényel. A Loopia PHP-előkészítés nem állítja, hogy ott FFmpeg vagy háttérfeldolgozó működik.

## Későbbi beállítás

1. Tulajdonossal egyeztetni a három rész tartalmát és megjelenését.
2. Beállítani a megfelelő jogú zenéket és az egyes csatornák engedélyeit.
3. Összekötni a jóváhagyott mesterprofilok képtárát a háttérfeldolgozóval, a hitelesített letöltéssel és a szolgáltatói fiókokkal; csak külön engedéllyel aktiválni.

A konfiguráció kiindulópontja `defaults.json`; a PHP-oldal opcionálisan a meglévő privát `admin-data/master-video-config.json` állományt olvassa, de azt a kiadás nem hozza létre és nem írja felül.

Az engedélyezett háttérfeldolgozó az adott ország saját privát videókönyvtárán belül, a hitelesített mester fiókazonosítójának almappájába rendereljen; `profile.accountId` alapján a renderer privát tulajdonosi manifestet is készít. A `download.cjs` letöltőhöz ugyanazt az országos gyökérkönyvtárat és a meglévő, valódi hitelesítést kell átadni, nem kliensoldali azonosítót.

Parancs: `node scripts/master-video/render.cjs config.json approved-profile.json preferences.json private-assets private-output`.

Ellenőrzések: `php scripts/master-video/preferences.test.php` és `node --test scripts/master-video/*.test.cjs`. Az ideiglenes renderelési teszt nem látványterv, és nem kerül közzétételre.