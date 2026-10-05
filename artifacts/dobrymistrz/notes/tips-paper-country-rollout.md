# Tippek közös megjelenése – lengyel indulás előtti oldal

## 2026-10-05 – A főoldali cetlik éles átvezetése

Az aktuális nyilvános állományok érvényes TLS-kapcsolaton ellenőrizhetők voltak; a régi tanúsítvány miatti kiadási akadály ebben a frissítésben nem jelentkezett. A lengyel éles tájékoztató főoldalon most látható a magyar referencia hat rövid cetlije lengyelül, fehér lapokkal és halványuló szürke négyzethálóval. A meglévő tartalom és indulási korlátozások megmaradtak, nem indult cikkadmin vagy teljes piactér. A renderelt hat cetli és háttér éles böngészőben ellenőrizve.

## Korábbi ellenőrzés (történeti)

- A jóváhagyás kizárólag a tippek és cikk-előnézetek megjelenésére vonatkozik.
- A fejlesztői változatban a közös, fehér lapos, középen négyzethálós megjelenítés kész. Nem indult el a teljes platform, nem készült mintacikk vagy új cikkadmin.
- Az élesítés a biztonságos nyilvános állományellenőrzésnél leállt: az apex a www címre irányít át, amelynek tanúsítványa nem érvényes a www névre.
- Ezért az éles HTML-belépőt nem módosítottuk, és nem került megkerülésre a TLS-ellenőrzés. A szerveren maradt korábbi verziózott, nem hivatkozott megjelenítési állományok nem aktiválják a stílust.
- A meglévő tájékoztató, kategóriák és egyéb tartalom megmaradtak. A már nyilvántartott www-tanúsítványjavítás után a célzott kiadás folytatható.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; élesítés: `scripts/src/publish-country-tips-theme.cjs dobrymistrz`.