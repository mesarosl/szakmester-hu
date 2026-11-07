---
name: Reszponzív képkivágás ellenőrzése
description: Miért nem bizonyítja a vízszintes görgetés hiánya, hogy a mobilos csempék és feliratok nem vágódnak le.
---

A reszponzív megfelelőséget ne kizárólag a dokumentum `scrollWidth` és a viewport szélességének összevetésével igazold. A szélső képek, menüpontok és feliratok látható határait is ellenőrizd.

**Why:** A szakmester.hu mobilos szakmaképrácsán a szélső csempék és feliratok levágódtak, miközben a teljes oldal nem jelzett vízszintes túlcsordulást. A görgetési teszt emiatt hamis hibátlanságot mutatott.

**How to apply:** Képrács, slider vagy mobilmenü ellenőrzésekor nézd meg a két szélt és a hosszú feliratokat képernyőképen, szükség esetén az elemek befoglaló téglalapját is mérve. A szándékosan részlegesen látható görgetősávot különböztesd meg a nem elérhető, levágott tartalomtól.

Slider-szövegek befoglaló méretét a belépő animáció lezárulta után mérd, minden aktív képnél.

**Why:** A belépés közbeni függőleges transzformáció átmenetileg a képpanel alá viheti a mért szövegdobozt, és téves végleges levágási hibát jelezhet.

**How to apply:** Az aktív kép váltása után várd meg az animáció végét; az átmeneti és a nyugalmi állapotot külön értékeld.

A képernyőn kívüli szövegmérésnél a mérőszülő és a klón tényleges szélességét is igazold, ne csak a beállított CSS-szélességet.

**Why:** A közös oldalszabályok a rejtett sliderklónt több ezer pixel szélesre nyújthatták a kért mobilos szélesség helyett; ettől a mért szövegmagasság hamisan alacsony lett.

**How to apply:** Az elkülönített mérőelem szélességét és min/max korlátait is rögzítsd; a mért keret egyezzen a valódi szövegpanelével.
