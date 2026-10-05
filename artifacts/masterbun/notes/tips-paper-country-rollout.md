# Tippek közös megjelenése – román indulás előtti oldal

## 2026-10-05 – A főoldali cetlik éles átvezetése

Az élő tájékoztató főoldalon már ténylegesen megjelenik a magyar referencia hat rövid cetlije románul: sima fehér lapok és halványuló szürke négyzetháló. Ez tájékoztató kiegészítés, nem a teljes piactér vagy egy új cikkadmin indítása. A meglévő kategóriák, linkek és indulási tájékoztatók változatlanok. A HTML-belépőben kizárólag a saját stílus- és szkripthivatkozások frissültek. Az éles asztali és telefonos megjelenés ellenőrizve.

## Korábbi ellenőrzés (történeti)

- A jóváhagyás kizárólag a tippek és cikk-előnézetek megjelenésére vonatkozik.
- A közös, fehér lapos, középen négyzethálós megjelenítés forrása és verziózott állományai bekerültek; az éles tájékoztató belépője célzottan megkapta a stílus hivatkozásait.
- A megjelenítés csak létező tipplistát/előnézetet formáz. A jelenlegi indulás előtti tájékoztatón nincs ilyen cikklista vagy általános cikkadmin, ezért annak látható tartalma változatlan marad.
- Nem indult el a teljes román platform, nem készültek mintacikkek, és a meglévő kategóriák/tájékoztatók nem kerültek törlésre.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; célzott élesítés: `scripts/src/publish-country-tips-theme.cjs masterbun`.