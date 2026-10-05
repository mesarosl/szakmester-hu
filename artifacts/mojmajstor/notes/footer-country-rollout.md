# Lábléc – központi és hat országos változat

## 2026-10-05

- A MojMajstor első oldalának saját tartalma és elrendezése megmaradt; a lábléc zászlósávja erre is érvényes.
- A központi oldal és mind a hat országos változat ugyanazt a 13 országos zászlólistát használja, a megfelelő nyelven és írásmóddal. A szerb cirill változat szerb hivatkozása megőrzi a cirill beállítást.
- Egységes zászlóképek, kártyaméretek és asztali/mobilos tördelés. A saját ország jelölése útvonalváltáskor változik, az új lábléc nem duplázódik.
- A régi országnavigáció látható helyét a közös lista veszi át; a framework saját DOM-ja sértetlen marad. A magyarázatok láthatók, a többi láblécszakasz megmaradt.
- A meglévő szavazás dekoratív zászlójelzései valódi SVG-kre váltottak; a szavazatküldés és számlálás nem változott.
- Célzott, FTP-visszaolvasással ellenőrzött élesítés; PHP-vezérlő, átirányítás, országadat és adminadat változatlan.
- Forrás: `scripts/network-platforms/footer-layout.{js,css}`; építés: `node scripts/network-platforms/build.cjs`; kiadás: `node scripts/network-platforms/publish.cjs mojmajstor`.
