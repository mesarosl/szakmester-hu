# Polski publiczny portal — mirroring magyar éles forrásból

A tulajdonos engedélyezte a teljes nyilvános lengyel portál publikálását a korábbi bemutató helyett. A tényleges Loopia magyar belépő és komponensek a referencia; kizárólag lengyel feliratok, saját ország, domain és útvonalak használhatók.

- A nyilvános főoldal, navigáció, keresési szűrők, kategória- és alkategóriaoldalak, tájékoztatók és csomagablakok elérhetők.
- A magyar oldalon szünetelő regisztráció, profilok, beküldés és vásárlás szünete megmarad. Nincs kitalált profil vagy sikeresnek mutatott beküldés.
- A magyar éles, jóváhagyott hierarchia: 195 kategória, 179 alkategória. A hiányzó 56 kategóriához és 39 alkategóriához a meglévő központi helyi fordítások kerültek a frontend fordítási állományába; a taxonómia nem változott.
- A korábbi bemutató `/o-nas` alatt megmarad.
- A meglévő, országcsatornás központi hirdetés-, csomag- és közösségi betöltők megmaradnak.
- Az éles kiadás nem írhat PHP/admin/auth/adatállományt vagy feltöltött hirdetői képet. A publikálási bizonylat `review/full-mirror-release.json`.
- Nem történt éles SQL-átállás; a központi SQL éles bekötése külön ellenőrzendő.

A román változat ugyanazt a nyilvános javítást kapja; a holland oldalon ugyanezen ellenőrzés 19 hiányzó alkategóriát azonosított.
