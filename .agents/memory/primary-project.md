---
name: PRIMARY PROJECT szakmester.hu
description: Ez a repl elsődleges projektje a szakmester.hu; minden session elején a canvas szakmester.hu frame-jére kell fókuszálni.
---

# Elsődleges projekt: szakmester.hu

**Szabály:** Ez a repl elsősorban a szakmester.hu fejlesztésére szolgál. Minden session elején:
1. A canvas `artifact:v3:artifacts/szakmester` frame-jére kell fókuszálni (`focusCanvasShapes`)
2. Ha a felhasználó nem mond mást, alapértelmezetten a szakmester.hu-n dolgozunk
3. A canvas szakmester.hu frame van a jobb oldalon (x≈8170), de ez az elsődleges nézet

**Why:** A felhasználónak több projektje van ugyanebben a replben (fagyi.com, palacsinta.com, szakmester.hu). A canvas alapból a fagyi.com-on nyílik (az origón van), de a felhasználó mindig a szakmester.hu-t akarja látni elsőnek. Explicit kérés: "ezt a projektet nevezd el szakmester.hu projektnek és mentsd el, mert ezt hosszú ideig fogjuk használni".

**How to apply:** Minden session kezdetén, ha a felhasználó nem kér mást, hívd meg:
`focusCanvasShapes({ shapeIds: ["artifact:v3:artifacts/szakmester"] })`
