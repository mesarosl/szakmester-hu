---
name: Loopia útvonalkiadás forrásbájtjai
description: A HTTP-kimenet és az FTP-forrás eltérése; statikus stage-fájlok ellenőrzése.
---

A meglévő HTML/XML belépők mentési alapja az FTP-n tárolt forrás legyen, ne a nyilvános HTTP-válasz.

**Why:** A Loopia átirányításai a létező index.html és sitemap.xml kérésére is PHP által előállított dokumentumot adhatnak. Ennek visszatöltése a forrás helyére nem célzott útvonalcsere.

**How to apply:** A forrásbájtokat FTP-n ellenőrizd és mentsd; a HTTP-válasz külön a nyilvános működés bizonyítéka. Megszakítás után az aktuális utóhash alapján folytass, mert a fájlcsere az ellenőrzési hiba előtt is megtörténhetett.

A HTTP-n ellenőrzött ideiglenes JS-fájl neve is .js-re végződjön. Nagy privát mentést kis, sorrendezett és egyenként visszaolvasott részekben is lehet tárolni.

**Why:** A nem JS-végződésű stage-fájl kérésére a szerver 200-as HTML-választ adhatott a tényleges JS helyett; a nagy FTP-visszaolvasások pedig időkorlátba ütközhetnek.

**How to apply:** A státuszkód mellett a teljes bájthash számít. A részek sorrendjét és eredeti összhashét őrizd meg, az átmeneti nyilvános stage-fájlt távolítsd el.

A gyorsítótár-frissítést a ténylegesen kiadott HTML-ben és korábban megnyitott böngészővel is ellenőrizd, ne csak a PHP-forrás filemtime-paraméteréből következtesd.

**Why:** A közös HTML-utófeldolgozás a JS-verzióparamétereket állandó értékre írhatja át. Emiatt az új fájl FTP-n és friss HTTP-kérésben helyes, de a visszatérő böngésző a régi működést futtatja.

**How to apply:** Célzott új modulnál őrizd meg a valódi verziózott URL-t a globális átírás megváltoztatása nélkül. A cache ürítése csak diagnózis, nem a látogatók számára megfelelő javítás.
