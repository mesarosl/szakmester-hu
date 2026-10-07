import { InformationGuide, type GuideSlide } from "./InformationGuide";

const art = (name: string) => `${import.meta.env.BASE_URL}images/master-guide/${name}.svg`;
const slides: GuideSlide[] = [
  {
    title: "Mesterként itt kezdődik a bemutatkozás.",
    image: art("profil"), imageAlt: "Szakember profiljának illusztrációja",
    takeaways: ["Az új regisztrációk jelenleg szünetelnek.", "A csomagválasztás önmagában nem aktivál profilt vagy szolgáltatást."],
    details: ["Mutasd meg, mivel foglalkozol, hol vállalsz munkát, és hogyan találhatnak meg a leendő ügyfeleid.", "Ez a bemutató a tervezett lehetőségeket ismerteti. Profil vagy szolgáltatás csak adminisztrátori jóváhagyással és a szüneteltetés feloldása után válhat elérhetővé."],
  },
  {
    title: "1. Egy profil, több szakterület",
    image: art("profil"), imageAlt: "Szakember profiljának illusztrációja",
    takeaways: ["Vállalkozásod és munkád egy bemutatkozásban.", "Több szakmakategóriát és alkategóriát is megadhatsz."],
    details: ["A regisztrációban megadhatod a vállalkozás adatait és a bemutatkozásodat.", "Több szakmakategóriát és azok alkategóriáit is kiválaszthatod, hogy pontosabban leírhasd a munkádat.", "Megadhatod a weboldaladat és közösségi elérhetőségeidet.", "Több külön vállalkozás kezelése egy fiókból későbbi lehetőség; jelenleg nem elérhető."],
  },
  {
    title: "2. Ott jelenj meg, ahol dolgozol",
    image: art("terulet"), imageAlt: "Munkavégzési területet jelölő térkép",
    takeaways: ["Megjelölheted a munkavégzés megyéjét vagy tervezett területi körét.", "A külföldi megjelenés és a gyors helyi láthatóság még csak terv."],
    details: ["A más országban való megjelenés külön nyelvű bemutatkozást és jóváhagyást igényelhet; jelenleg nem aktív publikációs lehetőség.", "A szakmakategórián belüli, tervezett 60 km-es és 24–48 órás első láthatóság még nincs bevezetve."],
  },
  {
    title: "3. Három csomag, 12 hónapos időtartammal",
    image: art("csomagok"), imageAlt: "Három csomag és naptár illusztrációja",
    takeaways: ["Minimalista, Profi és Maximalista: három tervezett fizetős csomag, egyenként 12 hónapra.", "Az árak és jogosultságok még nincsenek jóváhagyva."],
    details: ["A pontos árak és csomagonkénti jogosultságok még nincsenek jóváhagyva; itt nem szerepel végleges ajánlat.", "A meglévő Szerencsés ajánlat külön lehetőség, nem része ennek a három csomagnak, és nem kerül megszüntetésre e bemutató miatt."],
  },
  {
    title: "4. További megjelenési lehetőségek",
    image: art("lehetosegek"), imageAlt: "Termékkatalógust szemléltető illusztráció",
    takeaways: ["Saját termékek katalógusa és munkatárskeresés is felmerült.", "Ezek még tervek, nem működő webshop vagy elérhető hirdetési szolgáltatás."],
    details: ["Csomagtól függően később felmerülhet szakmai termékkatalógus a saját termékeidhez, jutalék nélkül. Ez tervezett lehetőség, nem jelenleg működő webshop.", "A tervek szerint más városban is adhatsz fel munkatárskereső hirdetést; a megkeresőnek nem feltétlenül kell regisztrált tagnak lennie.", "Ezek pontos feltételeit és csomaghoz kapcsolódó elérhetőségét később véglegesítik."],
  },
  {
    title: "5. Az ügyféllel te egyeztetsz",
    image: art("egyeztetes"), imageAlt: "Közvetlen egyeztetés illusztrációja",
    takeaways: ["Az érdeklődő közvetlenül kereshet meg; a munkáról és az árról ti állapodtok meg.", "A megjelenés nem garantál megkeresést vagy munkát."],
    details: ["Az érdeklődők akár regisztráció nélkül is közvetlenül felvehetik veled a kapcsolatot.", "A munkáról, árról és feltételekről ti állapodtok meg egymással. A Szakmester.hu nem közvetít szerződést a felek között.", "A megjelenés nem garantál megkeresést vagy munkát; igazolt nagy forgalomra vonatkozó ígéretet sem teszünk."],
  },
  {
    title: "6. Előbb elbírálás, csak utána megjelenés",
    image: art("jovahagyas"), imageAlt: "Jóváhagyás illusztrációja",
    takeaways: ["A regisztráció és az új kérelmek fogadása jelenleg szünetel.", "A csomag kiválasztása nem megrendelés és nem aktivál semmit."],
    details: ["Amikor a jelentkezés újra elérhető lesz, a beküldött adatokat adminisztrátor ellenőrzi.", "Nyilvános profil vagy külön szolgáltatás csak jóváhagyás és a szüneteltetés feloldása után válhat elérhetővé."],
  },
];
export function MasterRegistrationPresentation() {
  return <InformationGuide slides={slides} audience="Mestereknek" label="Tájékoztató a mester regisztrációról" marker="data-master-registration-presentation" testId="master-guide" />;
}