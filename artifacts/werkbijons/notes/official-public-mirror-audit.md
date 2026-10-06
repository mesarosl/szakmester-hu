# Közös országos forrásellenőrzés

A lengyel és román nyilvános portál magyar éles mintájú felhelyezésével együtt a holland katalógust is ellenőriztük a védett magyar éles forrással.

- A 195 kategória és a meglévő 160 holland alkategória szövege, azonosítója és szerkezete megmarad.
- 19, a magyar éles forrásban már meglévő alkategória holland fordítása lett hozzáadva; így 179 alkategória szerepel.
- Nincs új taxonómia vagy holland adatbázis. A holland fordítási lookup a központi forrásból származik.
- A főoldal éles HTML-je és meglévő külső betöltői megmaradnak; csak a fő frontend assetpár és a központi forrásból származó fordítási lookup frissül.
- PHP/admin/auth, központi kategóriaadat és admin által kezelt tartalom nem változik.
- Az éles kiadási bizonylat `review/full-mirror-release.json`.

A magyar, német és balkáni főoldalak HTTP-ellenőrzése sikeres; az olasz domain DNS-hibája külön akadály, a meglévő indulási korlát marad.
