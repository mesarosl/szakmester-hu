---
name: Szakmester hirdetések vizuális auditja
description: A régi hirdetések eltávolításához az adatforrásokat és a látható bemutató tartalmat is ellenőrizni kell.
---

Az üres hirdetés-JSON és üres adatbázistábla önmagában nem bizonyítja, hogy a látogatók nem látnak régi hirdetéseket. A névvel, településsel, munkaleírással vagy értékeléssel megjelenített statikus bemutató kártya ugyanúgy valódi hirdetésnek tűnik; a stockfotós montázs is félrevezető, ha regisztrált szakemberként van címkézve.

**Why:** Egy korábbi, kizárólag adatforrásokra szűkített ellenőrzés tévesen tisztának nevezte az oldalt, miközben a felhasználó joggal látott továbbra is ilyen kártyákat.

**How to apply:** Hirdetéstakarításnál nézd végig a három nyilvános listázó oldalt és a főoldal látható személy-/munkakártyáit is. Válaszd el a tényleges adatból betöltött bejegyzéseket, az oktató példákat és a valósnak látszó statikus hirdetéseket; az utóbbiakat a forrásban szüntesd meg, ne csak a JSON-t ürítsd ki.