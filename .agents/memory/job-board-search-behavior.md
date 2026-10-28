---
name: Munkabörze keresőjének működése
description: Jóváhagyott szűrősorrend, azonnali találatok és húszas lapozás.
---

A Munkabörze keresőjének mezősorrendje: megye, kategória, alkategória,
település. Választás nélkül is azonnal jelenjenek meg alatta a hozzáférhető
hirdetések; a megadott szűrők tovább szűkítik a listát.
Egyszerre 20 találat jelenjen meg, „Tovább” gombbal a következő oldalhoz.

**Why:** A tulajdonos ezt a sorrendet és működést kérte, miután a keresőben
nem lehetett kategóriát választani.

**How to apply:** A térkép alatti kereső valódi találatokat
szűrjön. Új feltételnél induljon újra az első oldal. Ne legyen kötelező
megye vagy kategória a találatok megjelenítéséhez, és ne tölts fel kitalált
hirdetéseket az üres lista elfedésére.

## Egyetlen kereső

A tulajdonos a különálló, látható 4.7-es keresőrészt töröltette: a térkép
alatti kereső elegendő. A többi munkabörze-tartalom maradjon meg.

**Why:** A felhasználó kifejezetten a második kereső megszüntetését kérte,
nem a térképes keresés vagy a munkalista eltávolítását.

**How to apply:** Későbbi frissítés és régi felületi tartalékmegoldás se
hozza vissza a külön keresőpanelt; a keresésre ugró link a térkép alatti
megmaradó űrlaphoz vezessen.

## Két URL-paraméterréteg

A hash-es útvonal és a külső query ugyanazokat a régi szűrőket is tárolhatja;
a megye `county` és `region` néven is jelen lehet. Törléskor mindkét réteget
és az aliasokat együtt kell tisztítani, a nyelvi paramétereket megőrizve.

**Why:** A térképes felület a megmaradt külső paraméterekből visszaállíthatta
a már törölt megyét vagy kategóriát.

**How to apply:** Szűrőváltozáskor az aktuális választás legyen az URL-ben
már a későbbi térképes és aszinkron frissítések előtt; a régebbi válasz ne
írhassa vissza az előző feltételeket.
