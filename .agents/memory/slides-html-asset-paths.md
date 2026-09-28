---
name: Slides HTML asset paths
description: A slide-artifact Vite HTML asset path és a több artifactot kiszolgáló Replit előnézeti proxy kölcsönhatása.
---

A slide-artifact HTML belépőjében a `%BASE_URL%` behelyettesítését a több artifactot kezelő előnézeti útvonal újra előtagolhatja. Statikus faviconhoz a relatív útvonal biztonságosabb. Ez csak a HTML-es assethivatkozásra vonatkozik; a slide-komponensben használt `public/` képek továbbra is a Vite runtime base URL-jét igénylik.

**Why:** A látszólag helyes HTML-változóval a favicon útvonalában kétszer szerepelt az artifact neve, ami 404-et okozott; a relatív hivatkozás a jó előnézeti útvonalra fordult.

**How to apply:** Új slide-artifact HTML assethivatkozásainál a kiszolgált HTML-ben nézd meg a tényleges `href` értéket, és ellenőrizd, hogy az asset 200-as választ ad. A React diák `public/` assetjeinél kövesd külön a slides skill runtime base URL szabályát.