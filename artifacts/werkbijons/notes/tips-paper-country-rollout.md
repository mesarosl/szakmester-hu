# Tips – közös országos megjelenés

Csak a tippek és a hozzájuk tartozó előnézetek megjelenése tartozik a jóváhagyott hatókörbe. Az eredeti holland cikk, képek, fejléc, navigáció és egyéb tájékoztatók megmaradnak.

- A `/tips/` cikkhivatkozása fehér lapon, külön, felül/alul elhalványuló négyzethálós keretben látszik. A szakasz címe a kereten kívül marad.
- A `/tips/wielen-wisselen/` cikk törzse külön fehér felületet és körülötte halványuló négyzethálót kap; a cikk főcíme nem rácsozott.
- Mindkét útvonal saját statikus HTML-belépő: ezeket külön frissítettük a főoldal mellett. Mindkettő böngészővel ellenőrizve.
- Nem került be új cikk vagy új adminfelület. A jelenlegi szerveren nincs önálló általános cikkadmin; ennek hiányát a megjelenésfrissítés nem pótolja.
- Közös forrás: `scripts/templates/tips-paper-theme.{css,js}`; újraépítés: `scripts/src/build-country-tips-theme.cjs`; célzott élesítés: `scripts/src/publish-country-tips-theme.cjs werkbijons`.
- A kiadás az élő belépőkben csak saját CSS/JS-hivatkozásokat módosít; nem ír át más statikus útvonalat vagy adatforrást.
- Külön, meglévő tartalmi/SEO-probléma: a kerékcsere-cikk törzse megjelenik, de a dokumentum címe még „Artikel niet beschikbaar”. Ezt a stílusfrissítés nem változtatja meg.