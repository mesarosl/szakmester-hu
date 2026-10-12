---
name: Központi országadmin és üzenetküldés
description: Tulajdonosi igény az országonként elkülönült oldalak egy központi kezelőfelületről történő kezelésére és célzott/tömeges kommunikációra.
---

## Tervezett országok és további weboldalak
### Tulajdonosi regisztráció-felügyelet

A tulajdonos az országadmin által elmaradt profiljóváhagyások és a meg nem erősített e-mailes regisztrációk kezelését is kéri a főadminból.

**Why:** A tulajdonos a tisztázó kérdésnél mindkét esetet választotta. Nem csak a helyi adminok munkájának megtekintését kérte.

**How to apply:** Az e-mail tulajdonosának kézi igazolása külön, indokolt és naplózott művelet legyen. Ne jelentsen automatikus profilközzétételt, csomagaktiválást vagy feloldást. Az indulás előtt álló országok korlátai megmaradnak.

### Baráti meghívók elhelyezése és célcímei

A tulajdonos a barátoknak készülő meghívóalkalmazást a központi főadminba kérte,
nem valamelyik országos piactér-adminba.
A meghívóspecifikáció új román és külön szerb/horvát célcímeket is megad;
ezek a meghívó céljai, nem engedélyek a jelenlegi országos domainek átnevezésére.
Az egyéves ajánlat szövege önmagában nem jelent automatikus csomagaktiválást.

**Why:** A tulajdonos pontosítása: „ezt az alkalmazast tedd be fo admin feluletbe
hogy eltudjuk kuldeni a baratainknak”. A meghívási célcímek eltérnek a jelenleg
működő országos oldalak egy részétől; a két kör összekeverése nem kívánt átnevezést okozna.

**How to apply:** A kézi megosztó országválasztását kezeld külön a központi
oldalnyilvántartástól. Ismeretlen jövőbeli domain helyett kérj célcímet,
és ne állíts működő regisztrációt, kézbesítést vagy aktivált kedvezményt puszta meghívószöveg alapján.

A tulajdonos további weboldalakat tervez; a központi adminból új országot és országonként több weboldalt is előre fel lehessen venni.

**Why:** A tulajdonos kérte a bővíthető ország- és weboldalkezelést, de a nyilvántartásba vétel nem engedély egy új ország elindítására vagy moderátorjogok automatikus kiterjesztésére.

**How to apply:** Az előre felvett oldal egy privát bejegyzés. A beírt webcím soha ne váljon automatikusan szerveroldali híd-/lekérési célponttá. Külön igazolt országos bekötés nélkül ne mutass működő natív admin-/moderátorkapcsolatot.

Egy központi tulajdonosi főadminfelületen lehessen országot választani, majd az adott ország oldalát irányítani. A tulajdonos minden ország felhasználóit és tartalmát meg akarja nézni és módosítani, továbbá moderátorokat kijelölni és nekik konkrét jogosultságokat adni. Ugyanott lehessen egy-egy felhasználónak, egy ország felhasználóinak vagy minden ország felhasználóinak üzenni. Kért csatornák: alkalmazáson belüli közvetlen üzenet, e-mail, WhatsApp és Viber. A tulajdonos név szerint szeretné kezelni a jogosult munkatársakat és megválasztani a számukra kiadott kezdeti hozzáférést. A moderátorok a saját országuk adminfelületén lépjenek be, ne a központi országválasztón.

**Why:** A tulajdonos nem egymástól független adminbelépők között szeretne váltani, hanem egy áttekinthető országválasztó felületet és központi kommunikációt. Ez nem oldhatja fel az országonként elkülönített adatok és jóváhagyások biztonsági határát.

**How to apply:** A tulajdonosi fiók országok feletti jogosultságát és a moderátorok országonként, műveletenként korlátozott jogait minden olvasásnál/írásnál szerveren ellenőrizzük; az országválasztó önmagában nem ad hozzáférést. Felhasználói és tartalmi módosításoknál legyen visszakövethető, ki mit változtatott. A munkatársak jelszavai soha ne legyenek visszaolvashatók vagy üzenetben továbbítva; kezdeti jelszó vagy meghívás után biztonságos csere legyen. Tömeges külső üzenetküldés előtt tisztázni kell a címzettek hozzájárulását, a csatornák hivatalos integrációját és a célcsoportokat; ne ígérj működő WhatsApp/Viber-küldést puszta linkekből.

## Jóváhagyott ADRIAGROUP-architektúra

A tulajdonos kifejezetten jóváhagyta az admin- és moderátorfiókok
adatmegőrző átvezetését központi SQL-tárolásra, PDO-műveletekkel és a
meglévő adminbelépések hozzáigazításával.

**Why:** A tulajdonos az SQL-változatot választotta a meglévő fájlos
fióktárolás megtartása helyett. Ez nem engedély a mesterek/munkakeresők
fióktárolásának vagy a regisztrációs folyamatnak automatikus átalakítására.

**How to apply:** Az éles átállítás valódi Loopia-kompatibilis SQL-kapcsolatot,
ellenőrzött teljes importot és minden kapcsolódó belépési/jogosultsági
ellenőrzés átvezetését igényli. Aktiválás után nincs fájlos visszaesés
adatbázishibánál, és a törölt SQL-fiók nem hozható vissza a régi
hitelesítő fájlból.

A tulajdonos működési és marketingleveleket is engedélyezett. A
marketinghez kifejezett hozzájárulás szükséges; az igazolt regisztráció
önmagában nem hírlevél-hozzájárulás.

**Why:** A marketingválaszt jóváhagyta a hozzájárulás szerinti szűréssel.

**How to apply:** Országonként a tényleges, aktuális hozzájárulást
ellenőrizd, ne statikus hirdetőlistából következtesd ki.

A postaládák beállításait és a jogi nyilatkozat teljes szövegét a tulajdonos
a központi kezelőfelületen akarja megadni.

**Why:** A tulajdonos pontosítása: „ezt is tujam en beirni”.

**How to apply:** A hiányzó jogi szöveget ne helyettesítsd kitalált,
jóváhagyottnak látszó nyilatkozattal. A konfigurációra váró, felületen
jelzett „(0)” nem valós olvasatlanlevél-szám.

## Kézi SQL-konfiguráció az ADRIAGROUP-ban

A tulajdonos kifejezetten kérte, hogy hibás vagy nem feloldható egyedi
MySQL-szervernév esetén a központi panel ne álljon meg: tulajdonosi
belépés után kézi adatbázis-beállítófelület legyen, helyi védett
konfigurációs fájlba mentéssel. A tulajdonos későbbi pontosítása:
„mivel minden adatot te tettel ide tolsd ki hogy ezzel ne en foglalkozzak
en meg beirom majd a email cimeket es a passwordokat”.
A meglévő ismert kapcsolati adatokat elő kell tölteni; a jelszó maradjon
üres. A példák csak segédszövegek, soha nem tényleges értékek.

**Why:** A tárhely pontos szervernevét a tulajdonos a saját Loopia
Customer Panel felületéről akarja megadni; nem globális mintacímmel,
ismételt adatbekérő-megerősítéssel vagy kitalált hosttal kell helyettesíteni.

**How to apply:** A tulajdonosi hozzáférés és a beállítófelület ne függjön
az SQL működésétől. A panelben mentett konfiguráció az irányadó; későbbi
feltöltés ne írja felül régi környezeti értékekkel. A tulajdonos kérésére
korábbi adatokból csak a nem jelszó jellegű mezők előtöltése megengedett;
ez nem bizonyít működő kapcsolatot. Hibás, nem feloldható címet ne adj
vissza kész beállításként, és hiányzó adatot ne találj ki.
A beállítóképernyő megnyitása ne
indítson kapcsolódási hurkot; ellenőrzés a tulajdonos mentési/ellenőrzési
műveletére történjen. Ez a beállítás nem aktiválja automatikusan az
országos fiókmigrációt.

## ADRIAGROUP fájlos tárolás — tulajdonosi döntés

A tulajdonos a működésképtelen MySQL-bekötés után kifejezetten ezt
választotta: „Építsd át védett fájlos tárolásra”.
Ez az ADRIAGROUP tulajdonosi felületére vonatkozik, nem a kategóriák
központi SQL-autorításának vagy más meglévő adatbázisoknak a lecserélésére.
A korábbi SQL-tervhez csak új, kifejezett döntéssel térj vissza.
A jelszavak maradjanak szerveroldalon, ne jelenjenek meg a beszélgetésben.

**Why:** A tulajdonos működő felületet kért a hiányzó kiszolgálóadat
kézi kiderítése helyett, és tudatosan jóváhagyta az eltérő tárolási módot.

**How to apply:** Őrizd meg a titkosított országos beállításokat és
a visszavonási nyilvántartást minden kiadásnál. A meglévő jelszó
megőrzése nem jelent engedélyt a már visszavont fiók újraaktiválására.
Nyilvános országindítás és regisztrációs szünet feloldása továbbra is
külön jóváhagyást igényel. Az országkapcsolatoknál kanonikus hostot
használj: a lengyel apex átirányítása elveszíti a PHP-végpont útvonalát.

## Szerepkör és jogosultság külön választása

A tulajdonos egyénileg akarja beállítani, ki mit végezhet; a moderátor és
főadmin cím oda-vissza változtatható, nem kötött feladatsor.
Az országok és oldalnevük későbbi bővítése privát előkészítés lehet.

**Why:** A tulajdonos kifejezetten szabadon szerkeszthető munkatársakat és
szerepkörváltást kért, nem előre kiosztott feladatlistát vagy automatikus
országindítást.

**How to apply:** Egy főadmin-cím önmagában ne írja felül az egyéni jogokat.
Új ország/márka felvétele nem jelent engedélyt publikálásra. Meglévő
admin újraépítésekor a Nexus hozzáférési ellenőrzése maradjon érvényes
régi sütikre is; a natív teljes-admin szerep nem lehet kerülőút.

## Beillesztett konfigurációs szöveg

A tárolt kiszolgálóadat lehet bemásolt változóértékadás vagy PHP-részlet,
nem puszta szervernév. Ebből legfeljebb az egyértelműen megadott literál
nyerhető ki; kódot futtatni vagy a megjegyzés példacímét választani nem szabad.

**Why:** Egy korábbi kapcsolati hiba mögött konfigurációs szöveg állt.
A literál kinyerése után sem jött létre igazolt kapcsolat; a formailag
helyes érték nem igazolja a szolgáltató által kiosztott adatokat.

**How to apply:** A sikeres kapcsolatot tényleges, írásmentes
szolgáltatói PDO-próba igazolja. Az FTP-hozzáférés nem helyettesíti
a Customer Zone adatbázis-adatlapját; hiányzó kiszolgálócím vagy név
esetén onnan kell hiteles adat, nem újabb hosttalálgatás.