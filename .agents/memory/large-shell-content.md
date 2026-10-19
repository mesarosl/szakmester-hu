---
name: Nagy shell-kimenetek tartalomintegritása
description: A CodeExecution shellExec eredménye nem biztonságos teljes fájltartalom-visszaállítási forrás.
---

Nagy fájlt ne állíts vissza a CodeExecution shellExec szöveges kimenetéből ellenőrzés nélkül: előfordult csonkolt eredmény akkor is, amikor a `truncated` mező hamis volt.

**Why:** Nagy, beágyazott tartalmú HTML-nél a jelzett kimeneti keretnél jóval rövidebb részlet érkezett vissza. Ez teljes fájlként mentve érvénytelen dokumentumot eredményezhet.

**How to apply:** Munkaterületi tartalomhoz fájlolvasást használj; nagy Git-objektumot közvetlenül, megfelelő pufferű folyamatból olvass, ne megjelenítésre szánt shell-kimenetből. Teljes fájl írása előtt méretet és dokumentumhatárokat is ellenőrizz.
