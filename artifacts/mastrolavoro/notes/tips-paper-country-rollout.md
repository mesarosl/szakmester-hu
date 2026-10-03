# Tippek közös megjelenése – olasz indulás előtti oldal

- A jóváhagyás kizárólag a tippek és cikk-előnézetek megjelenésére vonatkozik.
- A fejlesztői változatban a közös, fehér lapos, középen négyzethálós megjelenítés kész. Nem indult el teljes platform, nem készült mintacikk vagy új cikkadmin.
- Az éles módosítás nincs feltöltve: a meglévő FTP-hozzáférés nem látja a `/mastrolavoro.it/public_html` tárhelyet; az elérhető gyökérben sem található mastrolavoro könyvtár.
- Más domain tárhelyét nem használtuk fel helyette, és nem módosítottuk az olasz élő tájékoztatót.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; megfelelő tárhely-hozzáférés után a célzott élesítés: `scripts/src/publish-country-tips-theme.cjs mastrolavoro`.