---
name: fachmeister admin panel – megbeszélendő feladat
description: A felhasználó nem volt elégedett az eddigi munkával. Ez a fájl rögzíti a problémát és a feladatot, hogy a következő megbeszélésnél pontosan tudjuk hol tartunk.
---

# Fachmeister Admin Panel – Nyitott feladat

## Mit kért a felhasználó (eredeti igény)
A **fachmeister admin panelt** teljesen ugyanolyan kinézettel és funkcionalitással kell megvalósítani, mint amilyen a **szakmester admin panel v4** (`artifacts/admin-panel`).

## Mi a szakmester admin panel v4?
- **Elérés**: `artifacts/admin-panel/` — ez egy **önálló, külön Vite/React alkalmazás**, nem része a szakmester SPA-nak.
- **Design**: korall-pink primary szín (`--primary: 344 80% 50%`), fehér kártyák, szürke háttér.
- **Login oldal**: Főadmin / Moderátor választó, jelszó mező, ZIP letöltés gomb.
- **Tabok (szakmester.hu csoport)**: Áttekintés, Kategóriák (editor), Kategória leírások, Moderálás, Mesterek, Hirdetések, Javaslatok, Felhasználók, Munkát keresők, Bannerek, Cikkek, Előfizetések, Moderátorok.

## Mi az aktuális probléma
Eddig a fachmeister admin a **fachmeister SPA-ba volt beágyazva** (`/#/admin` hash route). A felhasználó ezt nem fogadta el — a kinézet nem egyezik a szakmester admin v4-gyel.

## Mit kellett volna csinálni (értelmezés)
A felhasználó valószínűleg azt kérte, hogy:
- VAGY: hozzunk létre egy **teljesen különálló admin panel alkalmazást** fachmeister számára (ugyanúgy mint ahogy `artifacts/admin-panel` a szakmester önálló admin panele) — ugyanaz a kód, ugyanaz a design, csak fachmeister branding-gel és fachmeister API-val.
- VAGY: a jelenleg beágyazott fachmeister admin **pixel-pontosan** nézzen ki mint az `artifacts/admin-panel` — ugyanaz a login oldal, ugyanazok a tabok, ugyanaz minden apró részlet.

## Pontosan mire van szükség — megbeszélendő kérdések
1. **Önálló artifact vagy beágyazott?** Legyen a fachmeister admin külön artifact (`artifacts/fachmeister-admin`), vagy maradjon beágyazva a fachmeister SPA-ban (`/#/admin`)?
2. **Branding**: Csak a logót cseréljük (FACHMEISTER helyett SZAKMESTER), vagy a szövegek is fordítódjanak németre?
3. **API endpoints**: A tabok egyelőre a szakmester.hu API-ra mutathatnak (mint másolat), vagy már most fachmeister endpointokra kell kötni?
4. **Loopia deploy**: Az admin panel is statikusan legyen Loopia FTP-re deployolva, vagy csak fejlesztői verzió kell?

## Amit eddig csináltam (és ami rossz volt)
- Létrehoztam `FachAdmin.tsx`-et a fachmeister SPA-ban — ez a felhasználó szerint nem jó.
- Átmásoltam a szakmester tab fájlokat — de az import path-ok és az API hívások összezavarodtak.
- A kinézet mégsem egyezett a szakmester admin v4-gyel — ez volt a fő panasz.

## Következő lépés (megbeszélés után)
A felhasználóval tisztázni kell a fenti 4 kérdést, majd **törlöm az összes eddigi fachmeister admin kódot** és elölről kezdem — a megbeszélt terv alapján.
