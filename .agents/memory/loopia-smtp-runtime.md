---
name: Loopia SMTP a tényleges PHP-futtatókörnyezetben
description: A Node-kapcsolat sikere nem igazolja a webtárhely PHP-kapcsolatát; STARTTLS és kézbesítési bizonyíték kell.
---

A Loopia-éles PHP regisztrációs levélküldéséhez a hitelesített 587-es STARTTLS-kapcsolatot használd. A TLS-tanúsítvány ellenőrzése maradjon bekapcsolva.

**Why:** Ugyanazzal a hozzáféréssel a fejlesztői Node-folyamat 465-ös titkosított kapcsolata sikeresen hitelesített, de a Loopia PHP-futtatókörnyezet kapcsolódáskor 65-ös hálózati hibát adott. Az éles PHP 587-es STARTTLS-kapcsolata és küldése sikeres volt.

**How to apply:** SMTP-hibánál különítsd el a hozzáférési hibát és az adott futtatókörnyezet hálózati elérését. Az éles PHP-n ellenőrizz, ne csak Node-ból. A szerver átvételi válaszát ne tekintsd tényleges kézbesítési bizonyítéknak. Diagnosztikában kizárólag állapotok és protokollhibakódok szerepelhetnek, hozzáférés és levéltartalom nem.

## Tulajdonosi regisztrációs értesítés

A magyar regisztrációhoz a tulajdonos külön értesítést kért, és megadta a fogadó címet; azt kizárólag a védett éles konfigurációban tartsd, ne másold a memóriába. Az értesítés a megerősített fióklétrehozást jelentse, ne nyilvános jóváhagyást.

**Why:** A regisztrálónak küldött hitelesítő levél mellett a tulajdonos nem kapott üzenetet az új mesterfiókról; kifejezetten kérte ennek bekötését.

**How to apply:** A három magyar szerepkörre érvényes. Jelszót, születési dátumot és belépési tokent ne küldj az értesítésben. Megszakított, bizonytalan SMTP-küldést ne ismételj meg vakon, mert a szerver már átvehette a levelet.
