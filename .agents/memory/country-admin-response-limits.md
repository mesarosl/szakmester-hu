---
name: Országos adminválaszok méretkorlátja
description: Az összes testvéradmin azonos hibája lehet csonkolt JSON-válasz, nem jogosultsági vagy tárolási hiba.
---

A teljes hirdetésszöveget és lépésnaplót tartalmazó országos válasz nagyobb lehet az eredeti, rövid fióklistához tervezett átviteli keretnél. Maradjon végpontfüggő, korlátozott válaszméret; ne szüntesd meg az aláírás-, TLS- vagy országellenőrzést.

**Why:** A helyi magyar nézet működött, miközben minden külföldi adminforrás azonos általános hibát adott. A válaszok csonkolása okozta, nem hiányzó országadat vagy hibás hitelesítés.

**How to apply:** Azonos országközi hibánál mérd meg a teljes válasz és az átviteli keret méretét, mielőtt kulcsot, jogosultságot vagy adattárat változtatnál. A bővített keret csak az indokolt szolgáltatásra vonatkozzon, és túlméretes válaszra legyen kifejezett hiba.
