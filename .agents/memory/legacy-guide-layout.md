---
name: Régi Loopia-oldalak bemutatóinak elrendezése
description: Az önállóan beszúrt tájékoztatók viselkedése az éles, régebbi HTML-ben.
---

Az önálló JavaScript-bemutatót a tényleges éles DOM-ban is ellenőrizni kell mindegyik céloldalon, különösen a szüneteltetett regisztrációs oldalon; a React-előnézet elrendezése nem bizonyítja az éles változatét.

**Why:** A régebbi éles regisztrációs oldal vízszintes flex-konténere a beszúrt bemutatót és a szüneteltetési tájékoztatót két keskeny oszlopba helyezte. A helyi, natív React-bemutató helyesnek látszott, de csak az éles képernyőkép mutatta meg a hibát.

**How to apply:** Célzott, új JS-fájl vagy HTML-hivatkozás élesítése után nézd meg a valódi regisztrációs és keresőoldalt is. A tájékoztatóhoz szükséges elrendezést kizárólag az érintett oldalon alkalmazd; ne cseréld le emiatt a teljes, régebbi frontend bundle-t.

Kategóriaoldali kiegészítő elemet csak akkor szúrj be, ha az oldal saját címe már megjelent; a régi éles kliens a kiegészítő szkript első futásakor még üres alkalmazásgyökeret adhat. A részletes kategória hibaállapota ráadásul más szerkezetű, mint a kategóriaindex.

**Why:** Az idő előtt beszúrt tájékoztató a lábléc mögött ragadt, még akkor is, ha később a React kirajzolta a címet. A helyes időzítés után a szakmaoldal hibaállapotában is láthatóvá vált a kártya.

**How to apply:** Az éles oldal fejlécéhez és közvetlen oldalgyökeréhez viszonyítsd az elhelyezést, ne egy globális `main` vagy a React-előnézet szerkezete alapján; külön ellenőrizd az indexet és egy konkrét szakmát.