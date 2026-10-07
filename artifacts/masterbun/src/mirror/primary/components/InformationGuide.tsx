import { useId, useState, type KeyboardEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import "./MasterRegistrationPresentation.css";

export type GuideSlide = {
  title: string;
  image: string;
  imageAlt: string;
  takeaways: readonly string[];
  details: readonly string[];
};

export function InformationGuide({ slides, audience, label, marker, testId, freeHighlights }: {
  slides: readonly GuideSlide[];
  audience: string;
  label: string;
  marker: string;
  testId: string;
  freeHighlights?: readonly string[];
}) {
  const [current, setCurrent] = useState(0);
  const id = useId();
  const slide = slides[current];
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setCurrent(value => Math.max(0, Math.min(slides.length - 1, value + (event.key === "ArrowRight" ? 1 : -1))));
    }
  }
  return (
    <section className="information-guide" data-testid={testId} aria-label={label} {...{ [marker]: "" }}>
      <div className="information-guide__frame" tabIndex={0} role="region" aria-roledescription="ghid interactiv" aria-label={label} aria-describedby={`${id}-instructions`} onKeyDown={onKeyDown}>
        <div className="information-guide__top"><p className="information-guide__brand">Masterbun.ro / {audience}</p><span className="information-guide__status">Informații</span></div>
        <div className="information-guide__body" key={current}>
          <div className="information-guide__copy">
            <p className="information-guide__index">Ghid · {String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</p>
            <h2 className="information-guide__title">{slide.title}</h2>
            <ul className="information-guide__points">{slide.takeaways.map(point => <li key={point}>{point}</li>)}</ul>
            {freeHighlights && freeHighlights.length > 0 && (
              <div className="information-guide__free" data-testid={`${testId}-free-highlights`}>
                <strong className="information-guide__free-amount">0 Ft</strong>
                <ul className="information-guide__free-list">
                  {freeHighlights.map((highlight, index) => <li key={`${index}-${highlight}`}>{highlight}</li>)}
                </ul>
              </div>
            )}
            <details className="information-guide__details">
              <summary data-testid={testId === "master-guide" ? "button-master-guide-details" : undefined}>Detalii și condiții <ChevronDown size={17} aria-hidden="true" /></summary>
              <div className="information-guide__detail-copy">{slide.details.map(detail => <p key={detail}>{detail}</p>)}</div>
            </details>
          </div>
          <div className="information-guide__art"><img src={slide.image} alt={slide.imageAlt} /></div>
        </div>
        <div className="information-guide__footer">
          <button type="button" className="information-guide__control" aria-label="Diapozitivul anterior" data-testid={testId === "master-guide" ? "button-master-guide-previous" : undefined} disabled={current === 0} onClick={() => setCurrent(value => value - 1)}><ChevronLeft size={18} aria-hidden="true" /><span className="information-guide__arrow-label">Anterior</span></button>
          <div className="information-guide__steps" role="group" aria-label="Selectați diapozitivul">
            {slides.map((item, index) => <button key={item.title} type="button" className="information-guide__control" data-testid={testId === "master-guide" ? `button-master-guide-slide-${index + 1}` : undefined} aria-label={`${index + 1}. dia: ${item.title}`} aria-current={current === index ? "step" : undefined} onClick={() => setCurrent(index)}>{index + 1}</button>)}
          </div>
          <button type="button" className="information-guide__control" aria-label="Diapozitivul următor" data-testid={testId === "master-guide" ? "button-master-guide-next" : undefined} disabled={current === slides.length - 1} onClick={() => setCurrent(value => value + 1)}><span className="information-guide__arrow-label">Următorul</span><ChevronRight size={18} aria-hidden="true" /></button>
        </div>
        <div className="information-guide__progress" aria-hidden="true"><span style={{ width: `${(current + 1) / slides.length * 100}%` }} /></div>
      </div>
      <span className="information-guide__sr" id={`${id}-instructions`}>Folosiți săgețile stânga și dreapta pentru a parcurge ghidul.</span>
      <span className="information-guide__sr" role="status" aria-live="polite">Diapozitivul {current + 1} din {slides.length}. {slide.title}</span>
    </section>
  );
}