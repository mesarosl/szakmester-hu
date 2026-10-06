# Kategóriakezelő

Az éles főadmin új, hozzáadott kezelője külön **Mester Kategóriák** és **Munkás Kategóriák** fület használ. A hagyományos menüpontok és jogosultságaik megmaradnak.

- Meglévő JSON/PHP tárolás; nincs SQL-migráció.
- Főadmin-ellenőrzés, CSRF és verzióütközés-védelem.
- Sorrendezés, csoport/szülő váltás, név, slug és SEO szerkesztése.
- Megerősített archiválás; a profilok és tokenek nem íródnak át.
- Régi azonosítók/hivatkozások megőrzése, keresőkonfiguráció és sitemap szinkronja.
- A kiadás kizárólag kódot tartalmazott; nem másolt fel katalógus- vagy profiladatokat.
- A 120 szakma pontos listája továbbra sincs megadva; nincs mesterségesen 120-ra kiegészített katalógus.

Éles belépő: https://www.szakmester.hu/admin/categories-manager.php
Ellenőrzött: backendpróbák, valódi bejelentkezett adatlekérés és hibás CSRF elutasítása. A külön adatmásolatra irányított böngészős szerkesztési próba a tesztböngésző elakadása miatt nem zárult le; nem tekinthető sikeres CRUD-ellenőrzésnek.
