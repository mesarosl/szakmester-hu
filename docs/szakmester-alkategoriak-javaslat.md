# Szakmester.hu – alkategória-rendszer (egyeztetési javaslat)

**Állapot:** jóváhagyásra váró terv; nem élesített kategórialista.

## Jelenlegi állapot

- Három felső csoport: Ház & Lakás, Autó & Jármű, Egyéb szolgáltatások.
- A 2026. szeptember 26-i éles katalógusban 149 aktív szakmakategória szerepel: 58 + 20 + 71. A kért „142” szám ettől eltér; ezt egyeztetni kell, nem szabad kategóriákat automatikusan törölni.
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
- Az alkategória saját címmel, leírással, SEO title/description mezőkkel és a szülőre visszavezető navigációval jelenik meg. Az üres vagy nem publikált alkategória ne kerüljön az oldalra vagy a webhelytérképre.
- A szülőkategória korábbi URL-je és SEO-oldala működjön tovább; publikált slug változtatásához külön átirányítási terv szükséges.
- A hirdetések és profilok jelenlegi szüneteltetése ettől nem oldódik fel.

## Éles adatok védelme

- A kézzel szerkesztett alkategóriák tartós, védett Loopia-adatban legyenek; új statikus kiadás nem törölheti vagy állíthatja vissza őket.
- Szülő deaktiválásakor az alkategóriák nyilvánosan ne látszódjanak, de adataik megmaradjanak.
- Törlés vagy slugcsere előtt ellenőrizni kell az oldalakra, hirdetésekre és profilokra mutató hivatkozásokat; nem lehet csendben megtörni régi URL-eket.

## Jóváhagyás előtt nyitott kérdések

1. A jelenlegi 149 aktív szakmakategória mind maradjon szülőként, vagy a 142 egy külön jóváhagyott célkatalógust jelent?
2. Az alkategória egyelőre csak navigációs/SEO-oldal legyen, vagy később a szakemberprofilok és hirdetések kategóriaválasztójában is szerepeljen?

**Végrehajtás:** csak a fenti két döntés és a működési javaslat kifejezett jóváhagyása után.