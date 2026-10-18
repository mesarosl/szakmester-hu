---
name: Vite HTML asset paths
description: Vite HTML assethivatkozások kétszeres előtagolása több artifactot kiszolgáló Replit előnézetben.
---

A Vite HTML belépőjében a `%BASE_URL%` behelyettesítését a több artifactot kezelő előnézeti útvonal újra előtagolhatja. Ez faviconon, webmanifesten és klasszikus `defer` szkripten is előfordult, nem csak slide-artifacton. Ez csak a HTML-es assethivatkozásra vonatkozik; a React-komponensek `public/` képei továbbra is a megfelelő runtime base URL-t igénylik.

A kézzel beírt `/szakmester/js/...` előtag is megkettőződhet, nem csak a `%BASE_URL%`. A HTML-ben megadott `/js/...` útvonalat a Vite maga alakítja artifacthoz kötött URL-lé.

**Why:** A látszólag helyes HTML-változóval és később egy kézzel előtagolt szkripttel is kétszer szerepelt az artifact neve az asset útvonalában, ami 404-et okozott. A sablon forrásából nem látszik a kiszolgálás közbeni második előtagolás.

**How to apply:** HTML assethivatkozásnál a kiszolgált HTML tényleges `href` értékét és a HTTP-választ ellenőrizd, ne csak a sablonváltozót. Az előnézet és a standalone kiadás külön ellenőrzendő. Klasszikus, a Vite public mappájából betöltött szkriptnél először a relatív `./js/...` hivatkozást próbáld: a Vite maga adja hozzá az artifact előtagját, a külön behelyettesített előtag megkettőződhet. A React-komponensek assetjeinél kövesd külön a runtime base URL szabályát.