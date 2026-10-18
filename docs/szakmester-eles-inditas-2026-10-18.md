# Szakmester.hu – éles indítás és hibanapló

Dátum: 2026. október 18. Kizárólag a szakmester.hu Loopia-éles környezete.

## Rövid állapot

Az e-mailes regisztráció és a védett hirdetésfogadás elindult. A korábbi indítási szünet nem akadályozza az igazolt magyar fiókokat. A nyilvános megjelenéshez szükséges külön jóváhagyás megmaradt.

**Ez nem az összes üzleti funkció teljes körű készre jelentése.** Az alábbiakban külön szerepel a ténylegesen ellenőrzött működés és a még hiányzó vagy nem igazolt rész.

## Élesben ellenőrzött eredmények

- Mester, munkakereső és munkát feladó: valóban megérkezett regisztrációs levél, böngészős fióklétrehozás, belépés/kilépés.
- Azonos tesztpostafiókkal is három külön fiókazonosító jött létre. A másik két szerepkör státuszlekérdezése nem kapta meg az aktuális fiókot.
- Mester és munkakereső: külön privát adatlap-piszkozat mentése. Ezek nem nyilvános profilok.
- Mester: a teljes, hatlépéses adatlap megnyílt az igazolt fiókból. A belső üzleti/adózási/kapcsolati mezők megjelentek; a teszt nem aktivált csomagot és nem tett közzé mesterprofilt.
- Munkakereső: privát névadatok mentése a böngészőben, tényleges alkalmazásűrlap megnyitása. A javítás után az űrlappal azonos, ellenőrzött HTTP-kérés 200/ok választ kapott; a privát sorban egy fiókhoz kötött, pending technikai kérelem keletkezett. Az utolsó javítás után ezt HTTP-kérés, a tárolt sor és külön klienspróba igazolta, nem egy újabb teljes böngészős kör.
- Munkát feladó: a böngészőből egy technikai munkahirdetés sikeresen bekerült ellenőrzésre. A privát sorban pending állapot, szerveroldali tulajdonos és nem nyilvános kapcsolati jelzés ellenőrizve.
- Üres munkahirdető űrlapot a böngésző nem engedett beküldeni. Hiányzó hozzájárulást a szerver 422-vel, hiányzó küldési védelmet 403-mal utasított el.
- Főoldal, kategóriák, Asztalos leírás és kapcsolódó tartalmak, egy teljes tippek-cikk megnyílt.
- A szakemberkeresőben Asztalos szűréssel 26, törölt szűrőkkel 388 találat látszott. Ezek megfigyelt találatszámok, nem új regisztrációk.
- Mobilmenü 390×844 nézetben nyílt és záródott.
- Piactér: Eladó → Bérlés → Összes szűrés működött; az ellenőrzött állapotban mindegyiknél nulla készlethirdetés volt.
- TypeScript-ellenőrzés sikeres. 34 automatizált szabálypróba és a munkakeresői kliens kapcsolatának külön próbái sikeresek.

## Feltárt és javított hibák

| Hiba | Javítás és bizonyíték |
|---|---|
| A régi kódzár a már igazolt fiókok beküldését is megállította | Az igazolt magyar munkakeresői sor külön, munkamenethez és küldési védelemhez kötött belépést kapott; a névtelen régi fióklétrehozó írókat nem nyitottuk vissza. |
| A munkakeresői fiók privát piszkozatánál nem volt egyértelmű beküldési út | Külön névmentés és közvetlen hivatkozás vezet a teljes jelentkezési űrlaphoz. |
| Az e-mailes fiók még nem tartalmazott a régi jelentkezéshez szükséges valódi nevet | A privát névadatok saját fiókban menthetők; más szerepkörből a végpont nem használható. |
| A régi űrlap nem kapcsolta össze frissen az e-mailes munkamenetet és a beküldést | Célzott klienskapcsolat ellenőrzi a munkakeresői szerepet és csatolja a friss védelmi tokent. |
| A korai PHP-validátor a dátumsegéd betöltése előtt futott | A függőség az első használat elé került. A teljes, érvényes kérelem és a tárolt pending sor igazolta a javítást. |
| A közös IP-korlát érvényes munkakeresői kérelmet is megállított | Az igazolt magyar beküldési keret fiókonként érvényesül; nem kapcsoltuk ki a szerveroldali korlátozást. |
| A munkahirdetés szakmaazonosító helyett megjelenítési nevet kapott | A stabil slug és a magyar felirat külön mező; a meglévő validátorral kompatibilis. |
| A korábbi munkafeladási gombok a szüneteltetett régi útra vezettek | A működő, igazolt fiókot igénylő beküldőre vezetnek; a főmenü és a meglévő oldaltartalom megmaradt. |
| A mester részletes adatlapjának régi belépőjén még kódzár látszott | A meglévő teljes űrlap külön, igazolt mesterfiókhoz kötött útvonalon nyílik meg. |
| A statikus munkalista önmagában nem érvényesített privát kapcsolati és 24 órás szabályt | Szerveroldali nyilvános vetület szűri a jóváhagyást, lejáratot és elsőbbségi időt. Telefon/e-mail és tulajdonosi belső mezők nem kerülnek a nyilvános válaszba. |
| Sérült jóváhagyási sor csendben üres listává alakulhatott | A mentés hibát ad, nem írja felül üres listával a sérült állományt. |

## Pontos működési határok

- A beküldés nem közzététel, fizetés, számlakiállítás, SOS-riasztás vagy garantált kiérkezés.
- A technikai kérelmeket nem hagytuk jóvá. Egy technikai munkahirdetés és egy technikai munkakeresői kérelem maradt a privát ellenőrzési sorban, egyértelmű „NE HAGYJA JÓVÁ” / „NE KÖZZÉTENNI” jelöléssel.
- A nyilvános listákon nincs általunk jóváhagyott vagy közzétett új tesztprofil.
- Az országos megjelenés külön feladói választás. Az ezt nem kérő új munkát nem tesszük automatikusan országossá.
- A 24 órás és adatvédelmi szabályt elkülönített szabálypróbák és az éles végpont igazolták. Nem tettünk közzé fiktív hirdetést egy éles jóváhagyási próba kedvéért.

## Még nem kész vagy nem teljesen igazolt

1. **A munkához csatolható öt kép:** az új szöveges munkafeladás nem tartalmaz kész, teljes képfeltöltési folyamatot.
2. **A megrendelő által engedélyezett kapcsolati átadás:** a nyilvános válasz most nem adja ki a telefonszámot/e-mailt. A feladó által kiválasztott érdeklődő mesterhez történő biztonságos átadást külön végig kell építeni és próbálni.
3. **Valódi 60 km-es értesítés:** ez külön, korábban is nyitott munka. Nem igazoltunk tömeges vagy automatikus földrajzi kézbesítést, és a teszt nem küldött SOS- vagy környékbeli tömeges riasztást.
4. **Új mesterhirdetés teljes éles jóváhagyása és csomagaktiválása:** a teljes űrlap megnyitása igazolt; végleges aktiválási/csomagfogyasztási próbát nem végeztünk.
5. **Termékrendelés, bérlési kérelem és fizetés teljes útja:** üres kínálat mellett csak az oldal és a szűrők ellenőrzése történt. Nem készült valódi rendelés, foglalás vagy terhelés.
6. **Ritka konzolfigyelmeztetések:** néhány SPA-váltáskor rövid sötét betöltési állapot, CSP/TrustedHTML és átmeneti 401-bejegyzés látszott. A vizsgált oldalak utána megjelentek; ezeket nem minősítjük megoldott, teljesen feltárt hibának.
7. **Védett adatkönyvtár HTTP-tiltása – javítva:** a Loopia-kompatibilis tiltás után az adatkönyvtár, egy profiladatfájl és a belső tulajdonosi konfiguráció közvetlen HTTP-lekérése egyaránt 403 választ adott. A főadmin bejelentkezése és a magyar számlalista továbbra is működött. Az adatkönyvtár védelmét nem oldottuk fel.

## Belépők

- Regisztráció: https://www.szakmester.hu/registration.php?country=hu
- Munka feladása: https://www.szakmester.hu/munka-feladas.php
- Teljes mesteradatlap: https://www.szakmester.hu/mester-adatlap-feladas.php

## Bizonyítékok a munkatérben

A `generated-artifacts/hu-live-launch/` könyvtárban vannak a titokmentes kiadási nyugták, szabálypróbák és tárolási összefoglalók. A tesztjelszavak, belépési linkek és munkamenetek nem kerültek a jelentésbe.
