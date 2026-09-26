# Szakmester.hu – alkategória-rendszer

**Állapot:** a tulajdonos megerősítette, hogy a három fő csoport és minden meglévő kategória marad. Az alkategóriák kézi felvitelének működési leírása; konkrét alkategória-listát nem hoztunk létre.

## Jelenlegi állapot

- Három felső csoport: Ház & Lakás, Autó & Jármű, Egyéb szolgáltatások.
- A 2026. szeptember 26-i éles katalógusban 149 aktív szakmakategória szerepel: 58 + 20 + 71. A korábban említett „142” szám ettől eltér. A tulajdonos megerősítette, hogy minden jelenlegi kategória marad; emiatt semmit nem törlünk.
- A kategóriák és a SEO-leírások jelenleg külön adatforrásban vannak. A Loopia-éles adminban módosított adatok az irányadók; statikus feltöltés nem írhatja felül őket.

## Javasolt szerkezet

`felső csoport → meglévő szakmakategória → új alkategória`

- Pontosan egy új mélységi szint; egy meglévő kategória alatt **nulla vagy több** alkategória lehet.
- Nincs automatikusan létrehozott alkategória és nincs kötelező darabszám. A tulajdonos az adminban egyesével hozza létre és publikálja őket.
- Példa a működésre, **nem előre felvitt tartalom**: Nyílászáró-beépítés → Alumínium nyílászárók szigetelése; Fa nyílászárók festése; Fa nyílászárók szigetelése.
- A három csoport és a meglévő szakmakategóriák neve, slugja, sorrendje, URL-je változatlan marad, amíg külön változtatást nem hagynak jóvá.

## Javasolt adminmezők alkategóriánként

- Kötelező szülőkategória, név és URL-azonosító (slug).
- Szerkeszthető meta title és meta description; opcionális rövid leírás, hosszabb szöveg és kulcsszavak.
- Sorrend és aktív/publikált állapot; új alkategória alapértelmezésben nem jelenik meg nyilvánosan.
- Azonos szülőn belül a slug nem ismétlődhet; más szülő alatt megengedhető, mert a teljes URL eltér. A slug legyen kisbetűs, ékezet nélküli és URL-biztos.
- Mentéskor a szülő létezését, a slug egyediségét és a kötelező mezőket ellenőrizni kell. Hibás mentés ne írja felül az éles adatot.

## Javasolt megjelenítés és URL-ek

- A szülőkategória oldalán az aktív alkategóriák listája látszik, saját hivatkozással.
- Javasolt teljes útvonal: `/mesterségek/<szülő-slug>/<alkategória-slug>` (a jelenlegi statikus oldal hash-routingjához igazítva az éles URL `/#/mesterségek/...`).
- Az alkategória saját címmel, leírással, SEO title/description mezőkkel és a szülőre visszavezető navigációval jelenik meg. A nem publikált alkategória nem látható nyilvánosan.
- A szülőkategória korábbi URL-je és SEO-oldala működjön tovább; publikált slug változtatásához külön átirányítási terv szükséges.
- A hirdetések és profilok jelenlegi szüneteltetése ettől nem oldódik fel.

## Éles adatok védelme

- A kézzel szerkesztett alkategóriák tartós, védett Loopia-adatban legyenek; új statikus kiadás nem törölheti vagy állíthatja vissza őket.
- Szülő deaktiválásakor az alkategóriák nyilvánosan ne látszódjanak, de adataik megmaradjanak.
- A már mentett alkategória slugja és szülője nem módosítható; a törlés megszünteti az URL-t, ezért az admin megerősítést kér. Ha később hirdetésekhez vagy profilokhoz kapcsolódik, törlés előtt a hivatkozásokat is vizsgálni kell.

## Jelenlegi hatókör és későbbi döntés

Az alkategória most az adminban kezelhető és nyilvános navigációs/SEO-oldallal rendelkezik. A későbbi szakemberprofil- és hirdetés-kategóriaválasztóhoz való hozzárendelés külön döntés és fejlesztés; a jelenleg szüneteltetett hirdetéseket ez nem kapcsolja vissza. A konkrét alkategóriák neveit és SEO-szövegeit a tulajdonos egyenként viheti fel.