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
