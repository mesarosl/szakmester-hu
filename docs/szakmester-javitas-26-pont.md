# Szakmester.hu – 26 pontos javítási nyilvántartás

Hatókör: csak szakmester.hu, meglévő megjelenés és funkciók javítása, újratervezés nélkül.
Az eredeti audit megállapításai nem mind bizonyított programhibák: van köztük
nyitott üzleti adat, hiányzó valós kínálat és még nem igazolt teljes folyamat.
Ezeket csak tényleges bizonyíték alapján lehet lezárni.

1. **H01 B2B SQL-kategóriák – BLOKKOLT.** A meglévő éles adatkapcsolat nem használható. A mentett szervernév és adatbázisnév külső szóközeinek levágása után a Loopia PHP-próba már elérte a szervert, de az MySQL 1045-tel visszautasította az azonosítást. A mentett alternatív központi kapcsolat sem használható. A tényleges adatbázis-felhasználó és tárhely-jogosultság tisztázandó; nem helyettesítjük másik adatbázissal vagy ál-katalógussal.
2. **H02 Eladás/bérlés SQL-kategóriák – BLOKKOLT.** Ugyanaz a központi kapcsolat; a helyreállítás után mindkét ág külön ellenőrzendő.
3. **H03 Hibás segédprogram-útvonalak – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** A friss éles shell két hibás fájlnév-felbontása célzottan javítva. A piac, SOS és mesteri felület nem kér hibás 404-es segédprogramot.
4. **H04 Kapcsolati űrlap – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** Használható mezők és valódi Loopia SMTP-küldés, rögzített címzett, CSRF, azonos eredet és küldéskorlátozás. Egy technikai próba SMTP-átvétele 200. A címzetti postaládába érkezést nem állítjuk. Hibás adat 422, idegen Origin 403; szimulált 503-nál a beírt szöveg megmaradt.
5. **H05 Csomagleírások – VÁRAKOZIK.** A konkrét árak nem jóváhagyottak; nem találunk ki díjakat.
6. **H06 Díjazási tájékoztatás – VÁRAKOZIK.**
7. **H07 Üzemeltető/cím/tárhely – RÉSZBEN KÜLSŐ ADAT KELL.** Valódi cégadatot nem találunk ki.
8. **H08 Nyilvános kategóriaszám – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** A saját tájékoztatók 139-es régi száma a tényleges nyilvános katalógus rövid összesítőjéből frissül (jelenleg 194). Védett adminadatot nem írtunk felül.
9. **H09 Valós tagkínálat – VALÓDI TARTALOM KELL.** Nem gyártunk tagprofilt vagy álaktivitást.
10. **H10 Státuszfeliratok – RÉSZLEGES.** A fejléc csupa nagybetűs szlogenje és a régi belépési tájékoztató zsákutcája javítási kezelést kapott; a teljes szövegegyeztetés még nincs lezárva.
11. **H11 Munkabörze teljes út – VÁRAKOZIK.**
12. **H12 SOS teljes út és tájékoztatás – VÁRAKOZIK.** Valós ügyfeleknek nem küldünk próbaradiasztást.
13. **H13 Adatcsomagok – VÁRAKOZIK.**
14. **H14 Hirdetéslista kirajzolása – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** Kezdetben 24 kártya; További találatok gombbal további 24. A mért 24→48 betöltés sikeres, a teljes találatszám megmarad, szűrésváltozás újra az első csoportról indul.
15. **H15 Manifest-kép – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** A manifest a tényleges image/jpeg választ adó /opengraph.jpg képet használja.
16. **H16 Mérési helykitöltők – VALÓDI MÉRÉSI AZONOSÍTÓ KELL.**
17. **H17 Mélylinkek/metaadatok – VÁRAKOZIK.**
18. **H18 Jogi szövegek – RÉSZBEN ÜZLETI/JOGI ADAT KELL.**
19. **H19 Belépés útja – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** Valódi mobilos kattintás a natív e-mail/jelszó belépőre vezet. A régi hash-cím kompatibilitási átvezetést kapott. E-mail/jelszó mezők aktívak; fiókos azonosítási próbát nem végeztünk.
20. **H20 Mesteri felület kivétel/felirat – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** A worker-search observer nem figyel nem létező React-gyökeret. Piacon, SOS-on és mesteri felületen nincs mért saját kivétel. A Phase 2 felirat eltávolítása helyett az ügyfélnek szóló Mesteri munkatér cím maradt.
21. **H21 Mobil fiókelérések – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** Telefon, Belépés, Regisztráció a fejlécben; mindhárom 44 px magas és látható 390 px-en. Az asztali elrendezés megmaradt.
22. **H22 Mobil képrács kivágása – JAVÍTVA ÉS ÉLESEN ELLENŐRIZVE.** Az eredeti 4×2-es rács megmaradt; a képek a 0–390 px tartományon belül, egyik felirat sem fut túl. Nem újratervezés.
23. **H23 Közösségi célok – HIVATALOS CÉLADAT KELL.** Meglévő ikont nem törlünk és nem linkelünk idegen/fiktív fiókra.
24. **H24 Videó alternatív megnyitása – RÉSZLEGES.** A YouTube iframe mellett külső megnyitási lehetőség kódja elkészült; a szolgáltatói botellenőrzés megszűnését nem állítjuk, a videós állapotot még külön ellenőrizni kell.
25. **H25 Naplóhibák – RÉSZLEGES.** A saját observer-kivétel megszűnt a vizsgált három natív oldalon. A külső iframe-ek TrustedHTML és szolgáltatói hibáit nem fedjük el és nem lazítunk miattuk biztonsági házirendet.
26. **H26 Logó – REFERENCIAELLENTMONDÁS.** A rögzített színosztás és a megőrzendő footer-referencia ellentmond. Nem festjük át önkényesen.

## Kiadási szabály

Csak célzott, a frissen letöltött éles fájllal összevetett módosítás. Nincs
teljes régi build visszatöltése, nincs adminadat-felülírás. Minden elkészült
pontnál rögzítendő a helyi és az éles ellenőrzés; a feltöltés önmagában nem
működési bizonyíték.

## Első javítási kör ellenőrzése

- 9 pont javítva: H03, H04, H08, H14, H15, H19, H20, H21, H22.
- 3 pont részleges: H10, H24, H25.
- A további 14 pont nincs késznek jelentve; közöttük külső adatkapcsolat,
  valós kínálat, üzleti adatok, hitelesített folyamatok és további kódmunka is van.
- TypeScript ellenőrzés sikeres; módosított JS/PHP szintaxisellenőrzés sikeres.
- Keresőszűrés- és főoldali hirdetésforrás-regresszió sikeres.
- Csak a szakmester.hu Loopia-fájljai módosultak. Más ország nem kapott feltöltést.
- Technikai bizonyítékok: `generated-artifacts/hu-audit-fixes/` alatt, titkok nélkül.
