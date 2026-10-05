# Lábléc – közös országos zászlóelrendezés

## 2026-10-05

- A tulajdonos pontosítása alapján a lábléc javult; a fejléc és a főoldali képes nyitórész nem változott.
- Közös, helyi nyelvű, 13 országos zászlókártya-lista váltja a korábbi eltérő országválasztó megjelenítéseket. A holland kártya bekerült, Ausztria és Németország külön célpontot kapott. A központi országválasztó linkjei is megmaradtak.
- Az eredeti partnerlista framework által kezelt DOM-ja sértetlen marad; a kért zászlólista megjelenítését a közös változat helyettesíti. A korábbi magyarázó és státuszszövegek láthatók az új lista alatt.
- A navigációs, jogi, kapcsolati és közösségi tartalom megmaradt; a lábléc hivatkozásai kompaktabbak. Sem adminadat, sem kapcsolatadat nem változott.
- A meglévő szavazógombok zászlóemojijait valódi SVG-képek helyettesítik. A gombok, számlálók, eseménykezelők és az adatküldés változatlanok.
- Éles Loopia HTML-héjak célzottan frissítve; az eredeti alkalmazáscsomag, `index.php`, `.htaccess` és adatállományok nem kerültek lecserélésre.
- Közös forrás: `scripts/network-platforms/footer-layout.{js,css}`. Építés: `node scripts/network-platforms/build.cjs`; kiadás: `node scripts/network-platforms/publish.cjs szakmester`.
- Ellenőrzések: `node scripts/network-platforms/footer-test.cjs`, read-only országos böngészős audit és mobilnézet.
