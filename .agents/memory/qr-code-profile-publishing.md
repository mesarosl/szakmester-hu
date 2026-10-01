---
name: QR-kódos profilpublikáció
description: Jóváhagyott mesterprofilokhoz kapcsolódó, nyomtatható QR-kód működési szabálya
---

## Rule
A mester QR-kódja csak az adminisztrátori jóváhagyás után jelenhet meg a profilján/fiókjában. A QR-kód kizárólag aktív, nyilvános országos profilra vezethet.

**Why:** A QR-kódot ablakra vagy autóra ragasztják, ezért nem vezethet piszkozatba, nem publikálhat jóváhagyás előtti személyes adatot, és visszavont profil esetén sem mutathat aktív adatlapot.

**How to apply:** A látható végső URL helyi kategória-slugot és mester-slugot használjon (például `/asztalos/varga-bela`); a QR mögött stabil profilazonosító vagy átirányítás biztosítsa, hogy kategória-, nyelv- vagy domainváltozáskor ne kelljen új matricát készíteni. Több jóváhagyott országos megjelenéshez országonkénti QR-változat is készíthető.

A nyilvános profilazonosítót törlés után sem szabad másik személynek újra kiosztani; az országot és a profil típusát is meg kell őrizni a cél azonosításában.

**Why:** Egy régi, fizikailag kiragasztott QR-kód nem vezethet az időközben törölt profil helyett egy új, másik személy adatlapjára.

**How to apply:** A kiosztás korábbi felső határát a törölt rekordoktól függetlenül őrizd meg. A visszavont cél maradjon inaktív, ne kapjon új tulajdonost.

Ugyanez az azonosítómegőrzés a függő hirdetések moderálási linkjeire is vonatkozik, nem csak a nyilvános profilokra.

**Why:** Egy régi adminlevél jóváhagyó linkje törlés után sem célozhat egy új bejelentést. A jelenlegi rekordok maximuma nem őrzi a törölt célok azonosítóit.

**How to apply:** A függő és nyilvános névtér maradjon külön azonosított, és mindkettő őrizze a kiosztás felső határát. Sikertelen mentés miatt kihagyott azonosítók elfogadhatók; az újrakiosztás nem.