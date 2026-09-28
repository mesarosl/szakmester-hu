import { useId, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./MasterRegistrationPresentation.css";

const slides = [
  {
    title: "Mesterként itt kezdődik a bemutatkozás.",
    intro: "Mutasd meg, mivel foglalkozol, hol vállalsz munkát, és hogyan találhatnak meg a leendő ügyfeleid.",
    notice: "Az új regisztrációk jelenleg szünetelnek. Ez a bemutató a tervezett lehetőségeket ismerteti; a csomag választása nem aktivál profilt vagy szolgáltatást adminisztrátori jóváhagyás nélkül.",
  },
  {
    title: "1. Egy profil, több szakterület",
    points: [
      "A regisztrációban megadhatod a vállalkozás adatait és a bemutatkozásodat.",
      "Több szakmakategóriát és azok alkategóriáit is kiválaszthatod, hogy pontosabban leírhasd a munkádat.",
      "Megadhatod a weboldaladat és közösségi elérhetőségeidet.",
      "Több külön vállalkozás kezelése egy fiókból későbbi lehetőség; jelenleg nem elérhető.",
    ],
  },
  {
    title: "2. Ott jelenj meg, ahol dolgozol",
    points: [
      "Jelöld meg a munkavégzés megyéjét vagy tervezett területi körét.",
      "A más országban való megjelenés külön nyelvű bemutatkozást és jóváhagyást igényelhet.",
      "A külföldi megjelenés fejlesztési terv, jelenleg nem aktív publikációs lehetőség.",
      "A szakmakategórián belüli, tervezett 60 km-es és 24–48 órás első láthatóság még nincs bevezetve.",
    ],
  },
  {
    title: "3. Három csomag, 12 hónapos időtartammal",
    points: [
      "A tervezett fizetős csomagok neve: Minimalista, Profi és Maximalista.",
      "Mindhárom csomag tervezett időtartama 12 hónap.",
      "A pontos árak és csomagonkénti jogosultságok még nincsenek jóváhagyva; itt nem szerepel végleges ajánlat.",
      "A meglévő Szerencsés ajánlat külön lehetőség, nem része ennek a három csomagnak, és nem kerül megszüntetésre e bemutató miatt.",
    ],
  },
  {
    title: "4. További megjelenési lehetőségek",
    points: [
      "Csomagtól függően később felmerülhet szakmai termékkatalógus a saját termékeidhez, jutalék nélkül.",
      "A termékkatalógus tervezett lehetőség, nem jelenleg működő webshop.",
      "A tervek szerint más városban is adhatsz fel munkatárskereső hirdetést; a megkeresőnek nem feltétlenül kell regisztrált tagnak lennie.",
      "Ezek pontos feltételeit és csomaghoz kapcsolódó elérhetőségét később véglegesítik.",
    ],
  },
  {
    title: "5. Az ügyféllel te egyeztetsz",
    points: [
      "A bemutatkozás célja, hogy az érdeklődők – akár regisztráció nélkül – közvetlenül felvehessék veled a kapcsolatot.",
      "A munkáról, árról és feltételekről ti állapodtok meg egymással.",
      "A Szakmester.hu nem közvetít szerződést a felek között.",
      "A megjelenés nem garantál megkeresést vagy munkát; igazolt nagy forgalomra vonatkozó ígéretet sem teszünk.",
    ],
  },
  {
    title: "6. Előbb elbírálás, csak utána megjelenés",
    points: [
      "A regisztráció és az új kérelmek fogadása jelenleg szünetel.",
      "A bemutatóban szereplő csomag kiválasztása önmagában nem rendel meg és nem aktivál semmit.",
      "Amikor a jelentkezés újra elérhető lesz, a beküldött adatokat adminisztrátor ellenőrzi.",
      "Nyilvános profil vagy külön szolgáltatás csak jóváhagyás és a szüneteltetés feloldása után válhat elérhetővé.",
    ],
  },
] as const;

export function MasterRegistrationPresentation() {
  const [current, setCurrent] = useState(0);
  const id = useId();
  const slide = slides[current];

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setCurrent((value) => Math.max(0, Math.min(slides.length - 1, value + (event.key === "ArrowRight" ? 1 : -1))));
    }
  }

  return (
    <section className="master-guide" data-master-registration-presentation aria-label="Tájékoztató a mester regisztrációról">
      <div className="master-guide__shell" data-slide={current} tabIndex={0} role="region" aria-roledescription="lapozható bemutató" aria-label="Mester regisztráció – lapozható tájékoztató" aria-describedby={`${id}-instructions`} onKeyDown={handleKeyDown}>
        <div className="master-guide__content">
          <div className="master-guide__topline">
            <p className="master-guide__eyebrow">Szakmester.hu / Mestereknek</p>
            <span className="master-guide__count" aria-hidden="true">{String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
          </div>
          <div className="master-guide__body" key={current}>
            <h2 className="master-guide__title">{slide.title}</h2>
            {"intro" in slide ? (
              <>
                <p className="master-guide__intro">{slide.intro}</p>
                <p className="master-guide__notice">{slide.notice}</p>
              </>
            ) : (
              <ul className="master-guide__points">{slide.points.map((point) => <li key={point}>{point}</li>)}</ul>
            )}
          </div>
        </div>
      </div>
      <p className="master-guide__sr" id={`${id}-instructions`}>A bemutató fókuszában a bal és jobb nyílbillentyűkkel is lapozhatsz.</p>
      <div className="master-guide__footer">
        <button type="button" className="master-guide__button" data-testid="button-master-guide-previous" aria-label="Előző dia" disabled={current === 0} onClick={() => setCurrent((value) => Math.max(0, value - 1))}>
          <ChevronLeft size={19} aria-hidden="true" /><span className="master-guide__arrow-label">Előző</span>
        </button>
        <div className="master-guide__steps" role="group" aria-label="Dia kiválasztása">
          {slides.map((item, index) => (
            <button key={item.title} type="button" className="master-guide__button" data-testid={`button-master-guide-slide-${index + 1}`} aria-label={`${index + 1}. dia: ${item.title}`} aria-current={current === index ? "step" : undefined} onClick={() => setCurrent(index)}>{index + 1}</button>
          ))}
        </div>
        <button type="button" className="master-guide__button" data-testid="button-master-guide-next" aria-label="Következő dia" disabled={current === slides.length - 1} onClick={() => setCurrent((value) => Math.min(slides.length - 1, value + 1))}>
          <span className="master-guide__arrow-label">Következő</span><ChevronRight size={19} aria-hidden="true" />
        </button>
      </div>
      <div className="master-guide__progress" aria-hidden="true"><span style={{ width: `${((current + 1) / slides.length) * 100}%` }} /></div>
      <span className="master-guide__sr" role="status" aria-live="polite" aria-atomic="true">{current + 1}. dia, összesen {slides.length} dia. {slide.title}</span>
    </section>
  );
}