---
name: Űrlapfrissítési határok
description: Fókuszváltás és háttérfrissítés ne törölje a felhasználó megkezdett bevitelét; jogosultságváltáskor viszont ürüljön a régi állapot.
---

Ne rajzold újra a teljes űrlapot egy mező focusout eseménye miatt. A megkezdett bevitel és keresési választás maradjon meg háttérfrissítéskor.

**Why:** Fókuszváltás közben a document.activeElement átmenetileg a body lehet. Egy erre alapozott késleltetett újrarajzolás minden mezőváltáskor elveszítette a bevitelt és a meghívó kiválasztását, miközben a háttér szolgáltatása hibátlanul működött.

**How to apply:** A háttéradat és a szerkesztési állapot külön frissüljön. Csak sikeres mentés vagy szándékos megszakítás ürítse a bevitt értékeket. Fiók-, jóváhagyás- vagy csomagjogosultság-váltáskor viszont feltétlenül töröld a korábbi felhasználóhoz kötött felületet, akkor is, ha egy űrlap éppen szerkesztés alatt áll.
