---
name: Loopia adminjelszó forgatása
description: Biztonsági korlát régi admin PHP-változatok feltöltésekor vagy visszaállításakor.
---

A korábbi szakmester.hu admin PHP-változatokat ne állítsd vissza változtatás nélkül az élő Loopia tárhelyre. A jelenlegi belépés külön, védett hitelesítési fájlra és forgatott munkamenetkulcsra épül; egy régi PHP belépő újra elfogadhatja a korábban forrásban szereplő jelszót.

**Why:** A korábbi adminbelépés jelszava a forráskódban volt. A tulajdonos jóváhagyta a biztonságos cserét és az éles feltöltést; a régi jelszó nem tekinthető titkosnak.

**How to apply:** Célzott FTP-feltöltés vagy visszaállítás előtt ellenőrizd a távoli adminfájl alapverzióját, és ne tölts fel régi hitelesítési logikát. Ne írj felül védett éles adatokat; ha hitelesítési forgatás kell, a védett fájlt és a belépőt együtt ellenőrizd.

Jelszócsere esetén az újabb éles admin megőrzendő: helyi eltérésnél a hitelesítési logika áttekintése után az éles pillanatkép legyen a változatellenőrzés alapja, ne régi admin feltöltése.

**Why:** Az éles országos munkatársi jogosultságkezelés előrébb járhat a helyi példánynál; a teljes fájlegyezés hiánya önmagában nem hitelesítési hiba.

**How to apply:** Ellenőrizd külön a védett tárolót, a főadmin jelszóellenőrzését és a kanonikus hostot. A hozzáférésvédelmet a tényleges HTTP 403 is igazolja; ne csak egy régi Apache-direktíva szövegét keresd. A végső belépési próba a látható űrlap felhasználónévmezőjével együtt történjen.

Belépési hiba kivizsgálásakor a felhasználónevet és a jelszót ne változtasd
meg külön, kifejezett tulajdonosi jóváhagyás nélkül.

**Why:** A tulajdonos külön kifogásolta a nem kért felhasználónév- vagy
jelszóváltoztatást: „nem kertem ilyet”.

**How to apply:** Először módosítás nélküli vizsgálattal különítsd el a hibás
belépőoldalt, a szerepkört, a jelszó elutasítását és a munkamenet hibáját.
A korábbi forgatási engedély nem újabb jelszócsere engedélye.

## Kötelező főadmin felhasználónév-ellenőrzés

A főadmin belépés a tulajdonos kérésére felhasználónevet és jelszót is megkövetel (a védett hitelesítési fájlban tárolt SHA-256 felhasználónév-hash és bcrypt jelszó-hash alapján; a kulcsok a Replit Titkokban tároltak).

**Why:** A tulajdonos saját felhasználónevet és saját jelszót kért az éles főadmin belépéshez, és elutasította a felhasználónév nélküli belépést.

**How to apply:** Főadmin hitelesítés frissítésekor vagy ellenőrzésekor a felhasználónév- és jelszó-ellenőrzést együtt őrizd meg, és ne írj felül olyan hitelesítési fájlt vagy belépőt, amely kihagyja a főadmin felhasználónév vizsgálatát.