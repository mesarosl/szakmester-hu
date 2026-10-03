# Tippek és trükkök – papírcetlis szerveres próba

A szerveres próbát megnézve a tulajdonos a színes, görbülő papírlapokat túl színesnek és nem üzletiesnek találta. Legutóbbi pontosítása szerint a szakasz háttere négyzethálós, a tartalmi cetlik pedig sima fehér felületek, egyenes szélekkel, visszafogott árnyékkal és letisztult betűkkel. A próba továbbra is kizárólag a szakmester.hu főoldalán jelenik meg.

- Hat cetli egy sorban nagy kijelzőn; telefonon két oszlopban, három sorban.
- A szakasz hátterén egyértelműen látható, 16 pixeles szürke négyzetháló van. A tulajdonos pontosítására a tartalmi cetlik sima fehér felületet kaptak: a szöveg mögött nincs rács.
- A rács csak a cetlik körüli középső sávban látszik, felfelé és lefelé átlátszóra halványul. A főcím és az alsó szöveg háttere sima, hogy jól olvashatók maradjanak.
- Helye: a térképes kereső után, a meglévő Hírek és ajánlatok blokk előtt. A korábbi blokkok és navigáció megmaradtak.
- A jelölés: **Próbamegjelenés · mintatartalom**. Nem új admincikkeket publikálunk.
- A mintatippeket az Elolvasom gombok natív, bezárható párbeszédablakban mutatják.
- A közzétett admincikkek továbbra is az eredeti Tippek és trükkök oldalon érhetők el, a próba alatti hivatkozással is.
- Az éles kiadás csak két új, verziózott nyilvános megjelenítési fájlt és azok két főoldali hivatkozását adta hozzá. A meglévő alkalmazáscsomag, PHP-vezérlők és adatforrások nem kerültek felülírásra.
- A forrásból újraépíthető önálló próba: `node artifacts/szakmester/scripts/build-home-tips-trial.cjs`.
- A célzott kiadási eljárás: `scripts/src/ftp-publish-szakmester-home-tips.cjs`; a főoldal további változtatása előtt új élő összehasonlítás szükséges.
- Közvetlen ellenőrzési cím: `https://www.szakmester.hu/?cetlik=negyzethalos`, amely az új szakaszhoz görget.

Az éles böngészőellenőrzés igazolta a hatos asztali, a 2×3-as telefonos elrendezést, a vízszintes túlcsordulás hiányát, valamint a mintatipp megnyitását és Escape-pel történő bezárását. A nyilvános admincikk-válasz a kiadás előtt és után változatlan volt.

**További országos kiadás csak a tulajdonos szerveres megtekintése és kifejezett jóváhagyása után engedélyezett.**