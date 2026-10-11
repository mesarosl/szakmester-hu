# Premium Shop médiapipeline — 2026-10-11

Csak a közös PHP médiapipeline/SEO-szolgáltatások és a LogoFactory izolált termékkép-metódusa kerültek élesre. Nem jött létre új Premium Shop belépő, országindítás vagy magyar nyelvű külföldi felület.

- A közös szolgáltatások FTPS-visszaolvasással ellenőrzöttek.
- A főoldal, a regisztrációs kód, a jogosultságok és az útvonalkezelés sértetlenek.
- A 210 kategória csak az igazolt központi SQL-kapcsolatból olvasható: 100 RENTAL, 110 SALE; nincs JSON/helyi helyettesítés vagy műanyag tesztkategória.
- A központi éles SQL-kapcsolat nem igazolt; a katalógus és az új képes kategóriás feltöltés ezért még nem aktivált.
- Termékképek: legalább 1, legfeljebb 3 JPG/PNG, WebP80, méretezés, ékezetmentes SEO-fájlnevek, privát tárolás.
- A közös szolgáltatások telepítése nem engedély külföldi országindításra vagy fiókmigrációra.

Részletes státusz és integrációs szerződés: docs/premium-shop-media-pipeline.md a munkaterület gyökerétől.
