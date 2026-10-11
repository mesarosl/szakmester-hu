# Barátok meghívása — központi főadmin

A modul az éles főadminban használható:
https://www.szakmester.hu/admin/adriagroup-nexus.php?view=friends

## Használat

1. Tulajdonosi belépés után válaszd a **Barátok meghívása** menüpontot.
2. Válassz célországot és „Szakembernek” vagy „Partnernek / érdeklődőnek” szövegváltozatot.
3. Add meg **a saját nevedet**, valamint opcionálisan a cégedet az aláíráshoz.
4. Ellenőrizd a célcímet és az előnézetet.
5. Másold a meghívót, vagy nyisd meg a WhatsApp-, Viber-, e-mail- vagy mobilos megosztót.
6. A címzettet a saját alkalmazásodban válaszd ki, és ott hagyd jóvá a küldést.

## Országok és tartalom

HU, RS, HR, TR, ES, RO, PL, IT, NL, DE, AT, MK, BG, AL, PT, GR.
Mindegyikhez két teljes helyi nyelvű szöveg tartozik; DE/AT országmegnevezése és szlogenje eltér.
A nagybetűsítés helyi nyelvi szabályokat használ, a HTTPS URL útvonalának kis-/nagybetűjét nem írja át.
A kért lengyel szlogen szó szerint „PRACUJMĘ RAZEM!”, nem változtattuk meg önkényesen.

A megadott célcímek a csatolt meghívóspecifikációból származnak:
szakmester.hu, mojmajstor.rs, mojmajstor.hr, beraber.eu, manitaspro.eu,
echipapro.ro, dobrymistrz.pl, mastrolavoro.it, werkbijons.eu, fachmeister.eu.
**Ezek nem írják át a meglévő országos oldalak vagy a központi jegyzék domainjeit.**
A modul nem igazolja e célcímek működését, tulajdonjogát vagy a regisztráció elindítását.
MK/BG/AL/PT/GR számára nincs kitalált domain: megosztás előtt érvényes HTTPS-címet kell megadni.

## Biztonsági és működési határok

- Az eredeti főadminbelépés és négy menüpont megmarad.
- A PHP-modul önálló, közvetlen lekérése tiltott; a főadmin munkafelületén van beillesztve.
- Nincs automatikus küldés, tömeges címzettlista, szerveroldali levélküldés vagy új szolgáltatói integráció.
- A megosztó megnyitása nem kézbesítési igazolás.
- Az egyéves ajánlat a tulajdonos által kért meghívószöveg; nem aktivál kódot, csomagot vagy számlázási kedvezményt.
- Nincs API-adatmentés, localStorage/sessionStorage módosítás vagy adatbázis-migráció.
- A mezők csak az aktuális oldal memóriájában élnek; kijelentkezéskor ürülnek, újratöltéskor elvesznek.
- A natív mobilos megosztó eszközfüggő. A Viberhez telepített alkalmazás szükséges.
- Az Apple/mobilos teljes képernyős meta-jelzők nem jelentenek új, offline telepíthető PWA-t.

## Ellenőrzés

`node scripts/adriagroup/friend-tests.cjs` ellenőrzi a 32 szövegváltozatot,
a cím-/Unicode-kódolást, a jövőbeli célcímek hiányállapotát és a meglévő menük megőrzését.
A célzott kiadás csak hét kódfájlt ír a központi főadmin modulmappájában.
