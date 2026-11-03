# Szakmester központi Python-vezérlő

## Védelmi határ

A hivatalos HU oldal **jóváhagyott program- és elrendezésfájljait** őrzi.
Nem ír át cikket, hirdetést, kategóriatartalmat, fiókot vagy teszteredményt.
Nem tervez újra, nem mozgat DOM-elemeket és nem állít vissza automatikusan élő fájlokat.
A közvetlen FTP-hozzáférés továbbra is jogosult a tárhely módosítására:
az ilyen eltérést figyeli, de az FTP-felhasználót nem korlátozza.
A fájlegyezés és a HTTP-próba nem teljes funkcionális vagy vizuális teszt.

## Részek

- `heart.py`: Python 3, kizárólag standard library. Fordítási/bekötési konfiguráció
  ellenőrzése, böngészőbekötés generálása, privát kiadás-előkészítés, HTTP-monitor.
- `contract.py`: stabil JSON-kanonizálás és SHA-256; oldal/nyelv/modul/admin/API kötése.
- `transport.cjs`: ellenőrzött FTPS/PASV, **kizárólag privát előkészítés**.
  A meglévő környezeti titkokat a már használt kapcsolati adapter olvassa.
- `public/php/platform-heart`: Loopia PHP-adapter; nem igényel Python-futtatást
  a tárhelyen. Az admin jogosultsága és CSRF-védelme szerveroldali.
- `public/js/platform-heart-v1.js`: változatlan megjelenés mellett böngészős
  kapcsolat, modulútvonalak és helyi diagnosztika. Hálózati hiba nem állítja le a lapot.
- `public/platform-heart`: titokmentes ország-, modul- és nyelvi konfiguráció.
- Főadmin → **Rendszervédelem**: referenciaszemle, pontos változatjóváhagyás,
  elutasítás, mostani fájlellenőrzés, eltérések és döntési előzmények.

## Alapváltozat

A telepítés nem jelent automatikus referencia-jóváhagyást. Az első főadmin-belépéskor
referenciajavaslat készíthető a hivatalos élő fájlokból. A második, külön művelet
a megadott SHA-256 változathoz kötött `JÓVÁHAGYOM`. Addig az állapot
`awaiting-approval`, nem zöld és nem aktív védelem.

Azonosító: a manifest tartalmának SHA-256 lenyomata; a kiadási javaslat az
alapváltozathoz, a célfájlokhoz, a bekötési konfigurációhoz és az indokláshoz kötött.
Fájlváltozás a szemle után megakadályozza az elavult jóváhagyást.

## Frissítés

```bash
python3 scripts/platform-heart/heart.py compile
python3 scripts/platform-heart/heart.py status
python3 scripts/platform-heart/heart.py check
python3 scripts/platform-heart/heart.py propose \
  --file js/pelda-v1.js=/abszolut/ut/pelda-v1.js \
  --reason "A tulajdonos által kért célzott javítás"
```

A `propose` nem módosít nyilvános fájlt. Az alkalmazás az adminban történik,
csak főadminnak, CSRF-vel és a jóváhagyó szöveggel. Minden előkészített fájl
ellenőrzött; adatkönyvtár, szerverkonfiguráció és fájltörlés tiltott.
A meglévő HTML hivatkozások cache-verziózásáról a kiadási csomagnak gondoskodnia
kell. A ténylegesen érintett funkciók és nézetek ellenőrzése a kiadás része marad.

Alkalmazás előtt mentés, kizárólag a jóváhagyott alaphoz egyező élő fájlokra írás,
utána teljes fájlegyezés. Hiba esetén feltételes visszaállítás: egy közben
külsőleg módosított fájlt nem ír felül. A privát jóváhagyási állapot is visszaáll.

## Megfigyelés

```bash
python3 scripts/platform-heart/heart.py watch --interval 300
```

A Python-figyelő futás közben a hivatalos HTTP-oldalakat és a PHP fájlellenőrzési
állapotát olvassa. A Loopia-oldal látogatói a PHP-ellenőrzést is kiváltják,
legfeljebb ötpercenként. A két mechanizmus egymástól független.
A Python-figyelő a meglévő magyar webes workflow-val együtt indul (`dev.cjs`);
nem foglal új workflow-helyet, és más termék folyamatát nem állítja le.
Replit-alvás vagy leállás esetén a Python-folyamat nem 24/7 külső rendelkezésre
állási garancia; látogató és futó monitor nélkül nincs új ellenőrzés.

## Másolatok és fordítások

```bash
python3 scripts/platform-heart/heart.py prepare-copy \
  --registry orszag-registry.json --language orszag-nyelv.json \
  --output generated-artifacts/platform-heart/masolat
```

Ez **a központi konfiguráció és annak kezelőszövegei** számára készít ellenőrzött,
azonos kulcsú országcsomagot. Nem indít el országot, nem másol fiókot vagy titkot,
nem fordítja le automatikusan a teljes régi React/PHP/JS tartalmat.
Új domainhez új tulajdonosi belépés és külön adatkötés kell.
A meglévő modulok fokozatosan használhatják a `SzakmesterHeart` API-t.
Első tényleges bekötés: gyakorlóteszt-manifest; az admin eredetcíme szintén
országbeállításból származik, meglévő hitelesítésével együtt.

## Tesztek

```bash
python3 -m unittest discover -s scripts/platform-heart/tests -v
php scripts/platform-heart/tests/core.test.php
node --test scripts/platform-heart/tests/runtime.test.cjs
```
