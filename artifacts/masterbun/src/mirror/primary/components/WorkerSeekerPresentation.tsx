import { InformationGuide, type GuideSlide } from "./InformationGuide";
import profile from "../assets/information-hub/worker-profile.svg";
import path from "../assets/information-hub/worker-path.svg";

const slides: GuideSlide[] = [
  { title: "Munkát keresel? Mutasd meg, mit tudsz.", image: profile, imageAlt: "Munkakeresői profil és jóváhagyás rajza",
    takeaways: ["A munkakeresői hirdetés feladása 0 Ft, a munkakeresés 0 Ft – jelenleg a nyilvános megjelenés szünetel.", "A jelentkezési űrlap most csak adminisztrátori ellenőrzésre küld adatlapot, nem hoz létre belépési fiókot."],
    details: ["A külföldi társoldali megjelenés fejlesztés alatt áll, a nyilvános munkafeladat-feladás szünetel. A lentiek a tervezett működés feltételei, nem elérhető állásajánlatok."] },
  { title: "1. A hirdetésed 0 Ft, valós adatokkal", image: profile, imageAlt: "Munkakeresői profil rajza",
    takeaways: ["A tervezett fiók, a munkakeresés és a munkakeresői hirdetés egyaránt 0 Ft.", "A valós regisztrációs adataid nem kerülnek automatikusan a nyilvános profilra."],
    details: ["A nyilvános megjelenésnél te választasz az anonim vagy a névvel megjelenő profil között.", "Névvel is megjelenhetsz keresztnévvel vagy becenévvel, vezetéknév nélkül – például: Ilona 26."] },
  { title: "2. Óvd a személyes adataidat", image: profile, imageAlt: "Védett profil illusztrációja",
    takeaways: ["Nyilvános profilhoz ne tölts fel önéletrajzot, és ne írj bele elérhetőséget.", "Te döntöd el, kivel osztod meg közvetlenül a kapcsolati adataidat."],
    details: ["Ne írj telefonszámot, e-mail-címet, pontos lakcímet vagy más azonosító adatot a bemutatkozásba.", "A tervek szerint egy fényképet vagy a rendszer 20 választható ikonjának egyikét használhatod."] },
  { title: "3. Mondd el, milyen munkát keresel", image: path, imageAlt: "Szakmai útvonal illusztrációja",
    takeaways: ["Jelöld külön a korábbi szakmákat és azt, milyen területen dolgoznál.", "A bemutatkozás 200–800 karakterben foglalja össze a tapasztalatot és a célt."],
    details: ["Választható alkalmi, teljes vagy részmunkaidős munkavégzés.", "Jelölheted a helyzetedet – például tanuló vagy nyugdíjas –, és azt is, ha új munkaterületre váltanál."] },
  { title: "4. Külföldi munkához helyi nyelv", image: path, imageAlt: "Országok közötti útvonal rajza",
    takeaways: ["Jelöld a célországot; Ausztriához és Németországhoz német bemutatkozás szükséges.", "Megfelelő nyelvű szöveg nélkül ott nem jelenhet meg a profil."],
    details: ["Minden célországhoz az ott használt nyelven is add meg a bemutatkozást.", "A fordított bemutatkozás is 200–800 karakteres legyen, és pontosan tükrözze a magyar változatot. A külföldi megjelenés jelenleg fejlesztés alatt áll."] },
  { title: "5. Te döntesz a megjelenésről", image: profile, imageAlt: "Jóváhagyott profil illusztrációja",
    takeaways: ["Csak az engedélyezett és adminisztrátor által jóváhagyott profil kerülhet listára.", "Személyes kapcsolati adatot a nyilvános lista nem jelenít meg."],
    details: ["Választhatsz névvel vagy anonim megjelenést.", "A hirdetés keretén belül látható lesz, melyik országból adtad fel – például: Magyarországról keres munkát."] },
  { title: "6. A munkaadóval te egyeztetsz", image: path, imageAlt: "Két fél kapcsolódását jelölő útvonal",
    takeaways: ["A munkáról és bérről közvetlenül a munkaadóval állapodsz meg.", "A platform nem köt szerződést helyetted és nem kér jutalékot."],
    details: ["A munkáltatóval való megállapodás nem a Szakmester.hu-n keresztül történik.", "A munkakeresés ingyenes; a platform felől nem terhel jutalék, fizetési vagy szerződéskötési kötelezettség.", "A Szakmester.hu feladata a jóváhagyott hirdetés nyilvánossá tétele, nem a felek közötti tárgyalás. Jelenleg a nyilvános profilmegjelenés szünetel."] },
];
export function WorkerSeekerPresentation() {
  return <InformationGuide slides={slides} audience="Munkát keresőknek" label="Tájékoztató a munkakeresői profilról" marker="data-worker-seeker-presentation" testId="worker-guide" freeHighlights={["Munkakeresői hirdetés: 0 Ft", "Munkakeresés: 0 Ft"]} />;
}