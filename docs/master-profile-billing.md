# Fizetős mester-adatlapok számlázási adatküldése

## Tulajdonosi pontosítás
- A fizetős mester-adatlap a számlázás tárgya, nem a Profi 3 / Maximalista 15 saját B2B-hirdetése.
- A zöld `KISZÁMLÁZVA` jelzés a számlázási adatok sikeres SMTP-átvételét jelenti, **nem tényleges számlakiállítást**.
- Az országpontosításban `hu` szerepelt. Ez meglévő ország, nem három új ország/domain meghatározása.
- Az ingyenes munkakeresői profilok és a munkakeresői diák érintetlenek.

## Kötelező SQL, nincs fájlos pótlék
A központi ADRIAGROUP meglévő munkatárs-/postafiók-kezelése továbbra is a korábban jóváhagyott fájlos módon működik.
A számlázás ettől külön, kizárólag igazolt központi MySQL/PostgreSQL-kapcsolatot használ. Fejlesztői SQL vagy a meglévő
nyilvános/fájlos mesteradatok nem lesznek automatikusan az éles pénzügyi forrás helyett használva.

A tárhely dokumentumgyökerén kívüli `private-data/invoice-sql.php` visszatérési értéke:
`['pdo' => $existingVerifiedPrimaryPDO, 'countries' => $verifiedRegionalMasterTableMappings]`.
Ez **nem új adatbázis létrehozására vagy tárolóváltásra szóló engedély**. A valódi mestertáblák és regisztrációs
cégadatmezők bekötése előtt nem szabad kitalált táblákat, próba-adatlapokat vagy fiktív cégadatokat létrehozni élesen.

Egy ország mappingje: `table`, `paid_column`, `paid_values` (kizárólag valódi tárolt fizetős értékek),
`approval_column`, közös országos táblánál `country_column` és opcionális `country_value`;
`fields`: `id`, `company_name`, `tax_number`, `business_registration_number`, `billing_address`,
`secondary_email`, valamint `contract_end` és/vagy `contract_days`.
A mezőértékek a regisztráció valódi cégadatai; a mellék címet nem helyettesítjük a nyilvános kapcsolati címmel.

## Hozzáfűző, kézzel indítandó sémafrissítés
Privát szerveroldali futtatás:
`php scripts/adriagroup/billing/schema.php --apply /absolute/private-data/invoice-sql.php`.
A futtató nem kerül nyilvános végpontként a tárhelyre.

- Az összes explicit regionális mestertábla és forrásmező előzetes ellenőrzése.
- Új mező MySQL-ben: `approved_at DATETIME NULL`, `invoice_status ENUM('red','green') NOT NULL DEFAULT 'red'`.
- PostgreSQL-ben azonos jelentésű időpont és ellenőrzött red/green szöveg.
- Fizetős adatlap SQL-jóváhagyásakor adatbázistrigger rögzíti az időpontot; szokásos szerkesztés nem írja felül.
- Az új MySQL jóváhagyási időpont UTC; nem függ a kapcsolat vagy az ország webszerverének helyi órájától.
- A múltbeli hiányzó időpontot nem pótolja a mai dátummal.
- Újrajóváhagyás új piros számlázási ciklust nyit.
- Új központi `adria_invoice_dispatches` tábla az ismételt/bizonytalan küldések kizárására.
- MySQL DDL nem tranzakciós: hiba esetén le kell állni, és a részben alkalmazott sémát felülvizsgálni.

## Küldés és biztonsági határok
- A főadmin és az ADRIAGROUP tulajdonos indíthatja; anonim látogató, mester vagy munkakereső nem.
- Natív admin: saját CSRF-munkamenet, HTTPS Origin-ellenőrzés; országközi híd: ország/domain-kötött HMAC,
  rövid érvényesség és nonce-alapú visszajátszás-védelem.
- A HTTP-kliens csak az adatlapazonosítót adja át; nem választhat csomagot, cégadatot, címzettet vagy időpontot.
- PHPMailer, kizárólag TLS-es Loopia SMTP, külön az adott ország védett beállításaival.
- To: `szamla@szakmester.hu`, minden bekötött ország számlázási adatátadásánál; CC: a mester SQL-ben tárolt mellék e-mail-címe.
- Az ügyfélnek küldött eredeti számladokumentum továbbra is az ügyfélhez megy, de a központi számlázási postafiók kötelező másolatot kap. Egy külön megadott másolati cím ezt nem írhatja felül. A címeket a küldő összevonja, ezért a központi cím nem kap két példányt ugyanabban a levélben.
- Pontos tárgy: `ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - [ORSZÁGKÓD] - [NAGYBETŰS CÉGNÉV]`.
- A levélben az eredeti cégadatok, a hiteles jóváhagyási időpont és a tárolt szerződésből számolt lejárat.
- Küldési foglalás mentése SMTP előtt; zöld állapot csak sikeres SMTP-átvétel és SQL-mentés után.
- Egyértelmű, SMTP-kapcsolat előtti hiba után piros állapot, kézi újrapróbálási lehetőség.
- Bizonytalan SMTP-eredmény/átvétel utáni SQL-hiba nem indít automatikus újraküldést.
- A felület kattintás közben letiltja a gombot, ország-/fiókváltáskor üríti a korábbi sorokat.

## Országok és átadási határ
A központi országnyilvántartás 15 országot tartalmaz. A meglévő aktív országközi híd
HU/RO/DE/AT/RS/HR/SI/ME/BA/MK/PL/NL országokat köt össze. TR/ES és az olasz bemutató nem kerül automatikusan aktiválásra.
Az ECHIPAPRO és a kért további három ország tényleges domain-/ország-hozzárendelése nincs igazolva.
A meg nem nevezett további országoknál nem állítunk működő bekötést.

**Az éles SQL-bekötés és regionális sémafrissítés nem történt meg.**
A meglévő fájlos mester-adatlapok nincsenek átmigrálva; jelenleg nem állítunk sikeres éles számlázási adatküldést.
Az új adminvezérlő ezen hiány esetén hibát mutat, nem küld levelet és nem színez zöldre.

## ADRIA: külön Számlázás kategória

A tulajdonosi vezérlőpult külön **Számlázás** fület kapott. Az országos
alkalmazások, natív adminok és számlázási panelek megmaradnak.
A központi ügyintézés a tulajdonos saját munkamenetét használja; nem
kell hozzá az országos főadmin jelszava, és nem cserél szerepköröket.

Az országválasztó a központi nyilvántartásból töltődik, nem rögzített
országlistából. Egy új ország vagy helyi weboldal felvétele továbbra
sem kapcsol be számlázási adatforrást: az igazolt helyi adattár
bekötése külön feltétel. A működő országos adatokat nem migráltuk.

A célzott éles kiadás csak az ADRIA nézetet és annak klienskódját
érinti. A natív magyar admin, a nyilvános belépő, a regisztrációs
kapuk és a védett profil-/csomagadatok változatlanságát ellenőrzi.
