# Éles forrásleltár – nem mentés és nem telepítő

Kizárólag a jóváhagyott magyar éles tárhely leltára. Nem használ helyi buildet az éles oldal helyettesítésére.

```sh
node --test scripts/source-lock/inventory.test.cjs
node scripts/source-lock/inventory.cjs
node scripts/source-lock/report.cjs
```

A konfigurált FTPS-kapcsolaton csak listázási, olvasási és munkamenet-parancsok engedélyezettek. Feltöltés, átnevezés, törlés és parancsinjektálás tiltott. A program nem ír ki hitelesítési adatot vagy forráskódtartalmat.

Kimenet: `generated-artifacts/szakmester-source-inventory/`, Gitből és kiadásból kizárt, 0600 jogosultságú fájlokkal. A forrásfájlok teljes tartalma csak memóriában kerül vizsgálatra, nem készül másolat vagy SQL-dump. A főoldal JS/CSS-erőforrásait HTTP/FTP SHA256-egyezéssel köti az ellenőrzött gyökérhez.

A CSV minden felsorolt fájlt megőrzendőnek jelöl. A statikus hivatkozás hiánya nem törlési engedély. A szimbolikus hivatkozások, fel nem dolgozott könyvtárak és hibák külön szerepelnek. A megvizsgált források részleges hash-listája nem teljes archívummanifeszt.

Ez a kimenet **nem** `SZAKMESTER_OFFICIAL_V1`. A teljes archívumhoz minden adatforrás igazolása, konzisztens tartalmi mentés, védett konfigurációkezelés és elkülönített visszaállítási próba kell.
