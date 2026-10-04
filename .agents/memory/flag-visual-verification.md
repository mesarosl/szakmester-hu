---
name: Zászlók képi ellenőrzése
description: A teljes oldalkép és a késleltetett képbetöltés együtt üres zászlóhelyeket mutathat.
---

A kis országzászlók azonnal töltődjenek be. Egy teljes oldalképen látható üres keret önmagában nem bizonyítja, hogy az SVG hibás vagy hiányzik.

**Why:** A teljes holland oldalképen a késleltetve betöltött régi zászlók üresek voltak, miközben a fájlok érvényes SVG-k voltak és az éles címük HTTP 200-at adott. Az azonnali betöltéssel ugyanazon zászlók megjelentek.

**How to apply:** A hálózati lista teljessége mellett a képek tényleges megjelenését is ellenőrizd. Késleltetett képnél a látható képernyőrészre görgetett állapot vagy a betöltött kép mérete a bizonyíték, nem a puszta fájl- és státuszellenőrzés.