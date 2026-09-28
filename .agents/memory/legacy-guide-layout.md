---
name: Régi Loopia-oldalak bemutatóinak elrendezése
description: Az önállóan beszúrt tájékoztatók viselkedése az éles, régebbi HTML-ben.
---

Az önálló JavaScript-bemutatót a tényleges éles DOM-ban is ellenőrizni kell mindegyik céloldalon, különösen a szüneteltetett regisztrációs oldalon; a React-előnézet elrendezése nem bizonyítja az éles változatét.

**Why:** A régebbi éles regisztrációs oldal vízszintes flex-konténere a beszúrt bemutatót és a szüneteltetési tájékoztatót két keskeny oszlopba helyezte. A helyi, natív React-bemutató helyesnek látszott, de csak az éles képernyőkép mutatta meg a hibát.

**How to apply:** Célzott, új JS-fájl vagy HTML-hivatkozás élesítése után nézd meg a valódi regisztrációs és keresőoldalt is. A tájékoztatóhoz szükséges elrendezést kizárólag az érintett oldalon alkalmazd; ne cseréld le emiatt a teljes, régebbi frontend bundle-t.