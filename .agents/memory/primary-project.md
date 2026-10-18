---
name: PRIMARY PROJECT szakmester.hu
description: Kizárólag a szakmester.hu javítása aktív; a többi oldal várakozik, és csak külön, megnevezett utasításra módosítható.
---

# Elsődleges projekt: szakmester.hu

**Aktuális hatókör:** Csak a szakmester.hu oldal van javítás alatt. A többi oldal várakozó üzemmódban van. Másik oldalt csak akkor szabad alakítani, ha a tulajdonos külön megadja, melyik oldalon mit kér. Nem szabad magunktól új munkát vagy automatikus testvéroldali átvezetést indítani.

**Why:** A tulajdonos ismételten pontosította: „csak a szakmester lapot készítsük”, „a szakmester.hu oldal van javítás alatt a többi nem”. Ez felülírja a korábbi, minden országra automatikusan kiterjedő javítási munkarendet.

**How to apply:** Minden változtatás előtt a kifejezetten megnevezett oldalt és feladatot kövesd. A korábbi országos tervek nem engedélyezik a várakozó oldalak módosítását.

**Szabály:** Ez a repl elsősorban a szakmester.hu fejlesztésére szolgál. Minden session elején:
1. A canvas `artifact:v3:artifacts/szakmester` frame-jére kell fókuszálni (`focusCanvasShapes`)
2. Ha a felhasználó nem mond mást, alapértelmezetten a szakmester.hu-n dolgozunk
3. A canvas szakmester.hu frame van a jobb oldalon (x≈8170), de ez az elsődleges nézet

**Why:** A felhasználónak több projektje van ugyanebben a replben (fagyi.com, palacsinta.com, szakmester.hu). A canvas alapból a fagyi.com-on nyílik (az origón van), de a felhasználó mindig a szakmester.hu-t akarja látni elsőnek. Explicit kérés: "ezt a projektet nevezd el szakmester.hu projektnek és mentsd el, mert ezt hosszú ideig fogjuk használni".

**How to apply:** Minden session kezdetén, ha a felhasználó nem kér mást, hívd meg:
`focusCanvasShapes({ shapeIds: ["artifact:v3:artifacts/szakmester"] })`
