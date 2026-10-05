# Lábléc – előkészített olasz változat

## 2026-10-05

- A munkaterületi olasz tájékoztató megkapta a közös, olasz nyelvű 13 országos zászlósávot; a meglévő lábléc tartalma megmaradt.
- Az új verziózott szkript a saját Loopia-tárhelyre feltöltve és FTP-visszaolvasással ellenőrizve.
- A domain nyilvános elérhetőségi akadálya miatt csak előkészítő kiadás történt: nem aktiváltunk HTML-belépőt, átirányítást vagy teljes piacteret. Éles böngészős megjelenés nem állítható.
- A domain elérhetőségének helyreállítása után a normál, célzott kiadás és a nyilvános ellenőrzés szükséges.
- Forrás: `scripts/network-platforms/footer-layout.{js,css}`; építés: `node scripts/network-platforms/build.cjs`; előkészítés: `node scripts/network-platforms/publish.cjs mastrolavoro --prepare-only`.
