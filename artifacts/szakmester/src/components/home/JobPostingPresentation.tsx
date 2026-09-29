import { InformationGuide, type GuideSlide } from "../InformationGuide";
import steps from "../../assets/information-hub/job-steps.svg";
import privacy from "../../assets/information-hub/job-privacy.svg";

const slides: GuideSlide[] = [
  { title: "Munka feladása – hogyan működne?", image: steps, imageAlt: "Három lépésből álló folyamat ábrája",
    takeaways: ["A munka meghirdetése 0 Ft, az ajánlatkérés 0 Ft a megrendelőnek; a munka díja külön megállapodás.", "Jelenleg a regisztráció és a nyilvános feladatfeladás szünetel."],
    details: ["Ez az útmutató a tervezett működést ismerteti. Most nem adható fel nyilvános munkafeladat, nem érkeznek ajánlatok és nem történik fizetés a felületen. A 0 Ft a hirdetésre és az ajánlatkérésre, nem az elvégzett munkára vonatkozik."] },
  { title: "1. Meghirdeted a munkát – 0 Ft", image: steps, imageAlt: "Feladat rögzítésének illusztrációja",
    takeaways: ["A tervek szerint regisztráció után szakmát választasz és megadod a települést.", "Az utca és házszám nem kerül nyilvánosságra."],
    details: ["Választott nevet és telefonos vagy e-mailes kapcsolattartást adhatsz meg; csak az általad engedélyezett elérhetőséget osztod meg.", "A feladat feladása és az ajánlatkérés ingyenes; a munka díjáról később a mesterrel egyeztek meg. Jelenleg a feladás szünetel."] },
  { title: "2. Először a helyi mesterekhez jutna el", image: steps, imageAlt: "Helyi mester elérését mutató folyamatábra",
    takeaways: ["A rendszer szakma és feladat alapján 60 km-en belüli mestereket keresne.", "Ők adatlapjukon és e-mailben kapnának értesítést és feladatlinket."],
    details: ["Elsőként az érintett mesterek jelentkezhetnének és tehetnének ajánlatot.", "A feladó csak az általa engedélyezett elérhetőséget osztja meg velük. Az értesítési folyamat jelenleg nem működik nyilvános munkafeladatokhoz."] },
  { title: "3. Az ajánlatok közül te döntesz", image: steps, imageAlt: "Döntést mutató folyamatábra",
    takeaways: ["Átnézheted a jelentkezéseket; nem kötelező elfogadni nem megfelelő ajánlatot.", "A részleteket és a munka díját a választott mesterrel egyezteted."],
    details: ["A mesterek a leírt munkára jelentkeznének. Csak azt az ajánlatot fogadnád el, amelyik megfelel az elvárásaidnak.", "Jelenleg nincs aktív ajánlatkérés vagy ajánlatfogadás a nyilvános Munkabörzében."] },
  { title: "Ha nincs megfelelő ajánlat", image: steps, imageAlt: "Szélesebb elérés felé vezető út",
    takeaways: ["24 óra után kézzel kérhetnéd a szélesebb megjelenést, de csak megfelelő ajánlat hiányában.", "48 óra után csak akkor lenne automatikus a szélesebb elérés, ha továbbra sincs megfelelő ajánlat."],
    details: ["Elfogadott megfelelő ajánlat után a feladat nem nyílna meg szélesebb körnek.", "Szélesebb megjelenés esetén más érdeklődők is jelentkezhetnének. A pontos cím és a nem engedélyezett elérhetőség ekkor sem kerül nyilvánosságra.", "Ez a szabály a tervezett működés része; jelenleg minden Munkabörze-funkció szünetel."] },
  { title: "Adataid a te kezedben", image: privacy, imageAlt: "Címet és kapcsolatot védő pajzs illusztrációja",
    takeaways: ["A feladat lényege és a település látszana, nem a pontos cím.", "Csak az engedélyezett telefonszám vagy e-mail kerülhetne a kapcsolattartáshoz."],
    details: ["Használhatsz választott nevet és megadhatod, hogy telefonon vagy e-mailben keressenek.", "A regisztráció és nyilvános feladatfeladás jelenleg szünetel; ez kizárólag a tervezett működés bemutatása."] },
];
export function JobPostingPresentation() {
  return <InformationGuide slides={slides} audience="Munkabörze" label="A Munkabörze működése – lapozható tájékoztató" marker="data-munkaborze-presentation" testId="job-guide" freeHighlights={["Munka meghirdetése: 0 Ft", "Ajánlatkérés: 0 Ft"]} />;
}