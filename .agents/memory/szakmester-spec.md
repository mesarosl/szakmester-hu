---
name: Szakmester.hu fejlesztési specifikáció
description: Részletes UI/UX és funkcionális elvárások a szakmester.hu oldalhoz (felhasználó által megadott spec)
---

# Szakmester.hu – Fejlesztési Spec (felhasználótól)

## 1. FŐOLDAL

### Térkép Modul
- A jelenlegi térkép cseréje: méretarányos vektoros SVG (vagy Google Maps API)
- Teljesen reszponzív (mobile + desktop)
- Pontos megyehatárok
- **Automatikus 60 km-es sugarú körzet-számítás** a megadott bázisponttól

### Vizuális Szekció-Elválasztó & Kabalafigurák
- Mesterkereső és Munkabörze szekciót **szigorúan külön sávba** kell bontani
- Illusztrált karakterfejek (európai stílus):
  - Építész / Gipszkartonozó → felfelé mutat (Mesterkereső irányába)
  - Bággeros / Autószerelő → lefelé mutat (Munkabörze felé)
  - Központi karakter → információs táblát tart, magyarázó szöveggel

### Marketing Zóna – fix szövegek
- „Van egy elvégzendő feladat a házon? Keressen egy jó szakembert!"
- „Nekiütközött a szomszéd kerítésének? Keressen azonnal kettőt!"

### 3-Szereplős Magyarázó Animáció (képregény-blokk, görgethető)
1. Megrendelő szomorúan nézi a kidőlt kerítést → „Gond van a ház körül?"
2. Telefonon **anonim módon** (Viber/WhatsApp) beküldi a munkát → „Adja meg a feladatot teljesen anonim módon, és válassza ki, hol várja az ajánlatokat!"
3. Helyi mester 60 km-es körzetben kap értesítést és indul → „A helyi szakemberek azonnal értesülnek a munkáról. Gyors és biztonságos kapcsolat."

## 2. MESTERKERESŐ MENÜPONT

- Keresősáv mellett: Mester és Eladó nő illusztrációk
- Vizuális szűrési rendszer

## Megvalósítási prioritás (javasolt sorrend)
1. 60 km-es körzet-számítás a térképen
2. Marketing zóna fix szövegekkel
3. 3-lépéses magyarázó animáció (képregény-blokk)
4. Szekció-elválasztó kabalafigurák
5. Mesterkereső vizuális szűrő
