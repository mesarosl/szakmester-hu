# Szakmester.hu webshop – jóváhagyott kategóriák

**Állapot: JÓVÁHAGYVA (2026-09-27).** A tulajdonos a három termékfőcsoportot és az alábbi alkategóriákat kifejezetten jóváhagyta. Új nevekhez vagy átcsoportosításhoz újabb egyeztetés kell.

## Két külön böngészési szempont

1. **Szakmai főcsoport**: a meglévő szakember-katalógus három csoportja (Ház/Otthon, Autó/Jármű, Egyéb szolgáltatások). A meglévő kategóriák neve, sorrendje, URL-je és adatai nem változnak.
2. **Termékfőcsoport és alkategória**: a webshop külön terméktaxonómiája. Egy cég és termékei később ezekhez rendelhetők. Nem következtetünk termékkategóriára automatikusan a cég szakmai kategóriájából.

A nyilvános oldalnak cégek szerint és termékcsoportok szerint is böngészhetőnek kell lennie. Valódi céget vagy terméket nem jelenítünk meg próbaadatként. A céges termékfeltöltés, az ellenőrzés és az ehhez tartozó felületek későbbi szakasz; rendelési lehetőségről még nincs döntés.

## A webshop működési és jogosultsági modellje

- **Cégek:** saját termékeiket maguk töltik fel a webshopba. Nem a szakmester.hu adminisztrációja viszi fel helyettük a termékeket.
- **Csomagjogosultság:** a feltöltés nem jár automatikusan egy regisztrációval; a mester/cég aktív, admin által aktivált csomagjához tartozó jogokat ellenőrizni kell. Hogy pontosan melyik csomag jogosít webshopos feltöltésre, még nincs eldöntve; lásd `docs/szakmester-csomagok-arjegyzek-jegyzet.md`.
- **Szakmester.hu adminisztráció:** létrehozza és kezeli a webshop alkategóriáit, ellenőrzi a cégek által beküldött termékeket, majd jóváhagyja vagy elutasítja azokat.
- **Nyilvános webshop:** csak jóváhagyott termék jelenhet meg. A beküldött, még el nem bírált vagy elutasított termék nem lehet nyilvánosan böngészhető.
- Az admin-felület termékkel kapcsolatos feladata **moderálás**, nem termékfeltöltés. A cégek saját feltöltőfelülete és az admin moderálási felülete külön szerepkör.

## Jóváhagyott terméktaxonómia

| Főcsoport | Alkategóriák |
| --- | --- |
| **Ház/lakás termékek** | Építőanyagok; Szerelvények; Szerszámok és gépek; Otthon és lakberendezés |
| **Autós termékek** | Alkatrészek; Autós szerszámok; Ápolás és tisztítás; Autós kiegészítők |
| **Egyéb termékek** | Munkavédelmi felszerelések; Kerti és kültéri termékek; Ipari kellékek; Szezonális termékek |

## Későbbi ütemben eldöntendő

- Egy termék több termék-alkategóriába is kerülhet-e? A megjelenés tervezéséhez egy elsődleges alkategóriával számolunk, amíg más döntés nem születik.

Először a nyilvános, reszponzív webshop megjelenés és a valós adatok hiányában is őszinte üres állapot készül el. A céges termékfeltöltés és az admin ellenőrzési/jóváhagyási felülete külön későbbi lépés.