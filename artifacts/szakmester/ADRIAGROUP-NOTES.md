# ADRIAGROUP országos megjegyzések

A központi, kizárólag tulajdonosi kezelőfelület:
https://www.szakmester.hu/admin/adriagroup-nexus.php

A tulajdonos jóváhagyásával az ADRIAGROUP védett, titkosított fájlos
tárolást használ. Ez nem módosítja a szakmák központi SQL-forrását.
A meglévő magyar adminjelszó és moderátoradatok megmaradnak.
A központi visszavonási ellenőrzést az admin belépési függvénye is használja.
A főmenü, nyilvános tartalom és regisztrációs korlátok nem változnak.

Statikus/PHP-kiadáskor őrizd meg az ADR_NEXUS_GUARD_V1 kaput és az
éles privát adattárakat. Az országos kapcsolatok célzott kiadása:
`node scripts/adriagroup/deploy-file.mjs`. Ez nem módosít SQL-adatbázist.

## Barátok meghívása

A központi főadmin új kézi meghívókészítője:
https://www.szakmester.hu/admin/adriagroup-nexus.php?view=friends

16 ország, két helyi nyelvű szövegváltozat, saját aláírás és megosztási hivatkozások.
A célcímek nem írják át a tényleges országos domainnyilvántartást.
Nincs automatikus küldés, csomagaktiválás vagy localStorage-módosítás.
Használat és pontos határok: `scripts/adriagroup/FRIEND-INVITATIONS.md`.
