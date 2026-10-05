# Lábléc – osztrák, német és központi oldal

## 2026-10-05

- A különálló német/osztrák megjelenés és a központi kezdőlap megmaradt. A zászlójavítás mindhárom láblécre vonatkozik.
- Egységes, német nyelvű, 13 országos zászlósáv; az országos oldal saját országjelölést kap, a központi országválasztó nem állít magáról konkrét országot.
- Közös kártyaméretek, valódi SVG-képek, mobilon olvasható nevek és domainek. A mozgó zászlóhatás megmarad a közös képeken, csökkentett mozgás beállításnál leáll.
- A régi országválasztó célpontjait a közös országkártyák és a külön portállinkek fedik le; az eredeti framework-DOM sértetlen. A partnerlista magyarázatai láthatók, a további navigáció/jogi/kapcsolati elemek változatlanok.
- Az éles HTML csak a saját zászlószkript-hivatkozásban módosult. A jelenlegi PHP, átirányítások és adminadatok megmaradtak.
- Közös forrás: `scripts/network-platforms/footer-layout.{js,css}`; építés: `node scripts/network-platforms/build.cjs`; kiadás: `node scripts/network-platforms/publish.cjs fachmeister`.
