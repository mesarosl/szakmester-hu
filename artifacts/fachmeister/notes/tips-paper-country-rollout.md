# Tipps & Tricks – közös országos megjelenés

## 2026-10-05 – A főoldali cetlik éles átvezetése

A német és osztrák főoldalon is látható a magyar referencia hat tájékoztató cetlije németül, fehér lapokon, felül/alul halványuló szürke kockás háttéren. A korábbi tipptájékoztató, archívumlink és három meglévő cikk megmaradt. Nem hoztunk létre új admincikkeket. A célzott élesítés a közös adminhéj tippek-előnézeti stílusát is frissítette; a jelenlegi PHP-vezérlők nem változtak. Mindkét országos főoldal tényleges hatlapos megjelenése asztali böngészőben ellenőrizve, a német változat mobilon is.

## Korábbi ellenőrzés (történeti)

Az engedély kizárólag a tipplisták és cikk-előnézetek megjelenésére szól. A teljes honlap és admin, a cikkek, képek, műveletek és fordítások nem kerültek lecserélésre.

- A meglévő német cikkek sima fehér lapokon látszanak, a lapok körüli 16 pixeles négyzetháló felül/alul átlátszóra halványul.
- A valós országos útvonal: `/#/de/tipps-tricks`; az osztrák változat ugyanazt a közös megjelenítést használja.
- Három meglévő cikk három asztali oszlopban, telefonon két oszlopban marad; nem készültek mintacikkek.
- Élő root és közös admin-belépő célzott frissítése megtörtént; az országos adminok ezt a közös adminhéjat használják.
- A német asztali és telefonos tipplista böngészővel ellenőrizve. A közös Szakmester cikktervező-előnézet külön, bejelentkezés után ellenőrizve.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; élesítés: `scripts/src/publish-country-tips-theme.cjs fachmeister`.
- A kiadó csak a friss élő belépőkben lévő saját CSS/JS-hivatkozásokat változtatja. Nem cserél alkalmazáscsomagot, nem másol régi PHP-t, nem ír adminadatot.