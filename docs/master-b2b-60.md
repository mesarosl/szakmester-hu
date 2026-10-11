# Mesterek hirdetései — 60 B2B-kategória

## Jóváhagyott szabályok
- Kizárólag igazolt mesteri fiók adhat fel hirdetést.
- Aktív Profi: 3; aktív Maximalista: 15 egyidejű hely.
- A moderálásra váró, még le nem járt hirdetés is helyet foglal.
- Alap/ingyenes csomag feladási üzenete:
  **AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ!**
- A meglévő négy képes főcsoport, az események, a bemutató és a régi hirdetések megmaradnak.
- A webshop, gépbérlés és brigádok csomagkerete nem változik.

## SQL
A jóváhagyott importforrás a scripts/master-b2b/approved-60.json.
Ez importbemenet, **nem** a működő kategóriaválasztó JSON-pótléka.
Öt blokk: 15/15/10/10/10 nagybetűs kategória; kizárólag a
master_b2b_categories új táblába, a szakmester.hu elsődleges SQL-kapcsolatán.

A két külön jóváhagyott javítás:
BRIGÁD SZÁLLÁS (10+ FŐ); HELIKOPTERES ALJZATSIMÍTÁS.
Más megnevezés nem lett javítva.

Az import hozzáfűző, ismételhető és ütközéskor leáll; meglévő sorokat
nem ír át és nem töröl. Privát, tulajdonosi PDO-bootstrap szükséges.
A futtató CLI-only; nem került fel nyilvános SQL-módosító végpont.

## Átadás állapota
A hirdetési kód és az új magyar kezelőfelület Loopia-éles frissítése megtörtént.
A fájlokat visszaolvasás igazolta; a regisztrációs és védett hirdetési/
csomagadatok nem változtak.

**Az éles SQL-import nem történt meg.** A központi kategóriavégpont 503-at
ad. Emiatt az új kategóriaválasztó és kategóriás feladás nem használható;
nincs beégetett, JSON-os vagy fejlesztői adatbázisos kategóriafallback.
A korábbi adminisztráció SQL-hiány esetén is megmarad.

## Ellenőrzések
- Elkülönített fejlesztői PostgreSQL-sémában: 60 beszúrás, ismétléskor 0,
  korábbi sor megőrzése, ütközéskor visszagörgetés és SQL-visszaolvasás.
- Eldobható natív PHP/HTTP-környezetben: valódi ellenőrzött szerep/munkamenet,
  CSRF és eredetellenőrzés, alapcsomag tiltása, 3/15 keret, tulajdonjog,
  szerkesztés telített keretnél, moderálás, kategóriaszűrés és visszavonás.
- Régi adminfolyamat regressziója: jóváhagyás, csomagváltás, visszavonás,
  elutasítás és nyilvános lista.
- Éles magyar HTTP: lista 200, anonim fiókadat 200, anonim feladás 401,
  kategóriák 503. Nem állítunk sikeres éles kategóriás feladást.

## Testvéroldalak
A közös SQL-katalógusolvasó és jogosultsági segéd felkerült mind a hat
testvérdomainre. A meglévő román hirdetési végpont/admin közös írási
ellenőrzése is frissült. Ahol nem volt natív hirdetési végpont, nem indult
új külföldi fiókfunkció. Az országos főoldalak és indulási korlátok megmaradtak.
