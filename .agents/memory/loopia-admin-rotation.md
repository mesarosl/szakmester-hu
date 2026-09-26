---
name: Loopia adminjelszó forgatása
description: Biztonsági korlát régi admin PHP-változatok feltöltésekor vagy visszaállításakor.
---

A korábbi szakmester.hu admin PHP-változatokat ne állítsd vissza változtatás nélkül az élő Loopia tárhelyre. A jelenlegi belépés külön, védett hitelesítési fájlra és forgatott munkamenetkulcsra épül; egy régi PHP belépő újra elfogadhatja a korábban forrásban szereplő jelszót.

**Why:** A korábbi adminbelépés jelszava a forráskódban volt. A tulajdonos jóváhagyta a biztonságos cserét és az éles feltöltést; a régi jelszó nem tekinthető titkosnak.

**How to apply:** Célzott FTP-feltöltés vagy visszaállítás előtt ellenőrizd a távoli adminfájl alapverzióját, és ne tölts fel régi hitelesítési logikát. Ne írj felül védett éles adatokat; ha hitelesítési forgatás kell, a védett fájlt és a belépőt együtt ellenőrizd.