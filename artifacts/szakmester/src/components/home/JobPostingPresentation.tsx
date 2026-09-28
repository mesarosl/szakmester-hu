import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Munka feladása – 3 egyszerű lépésben",
    intro: "Így jut el a feladatod a közeledben dolgozó mesterekhez.",
    notice: "Jelenleg tájékoztató: a nyilvános feladatfeladás átmenetileg szünetel.",
  },
  {
    title: "1. Feladod a munkát – ingyen",
    points: [
      "Regisztrálsz, majd leírod, milyen munkát kell elvégezni.",
      "Kiválasztod a szakmát és megadod a települést; utcát és házszámot nem teszünk közzé.",
      "Választasz nevet és kapcsolattartást: telefon vagy e-mail.",
      "A feladat feladása és az ajánlatkérés ingyenes; a munka díjáról később egyeztek meg.",
    ],
  },
  {
    title: "2. A helyi mesterek értesülnek róla",
    points: [
      "A rendszer a feladat és a szakma alapján keresi a 60 km-en belüli mestereket.",
      "Az érintett mesterek adatlapjukon és e-mailben kapnak értesítést és linket a feladathoz.",
      "Elsőként ők jelentkezhetnek és tehetnek ajánlatot.",
      "A feladó csak az általa engedélyezett elérhetőséget osztja meg velük.",
    ],
  },
  {
    title: "3. Ajánlatokat kapsz, és te döntesz",
    points: [
      "A mesterek jelentkeznek az általad leírt munkára.",
      "Átnézed az ajánlatokat, és kiválasztod azt, amelyik megfelel minden elvárásodnak.",
      "A munka részleteit és díját a választott mesterrel egyezteted.",
      "Nem kötelező elfogadnod a nem megfelelő ajánlatot.",
    ],
  },
  {
    title: "Mi történik, ha nincs megfelelő ajánlat?",
    points: [
      "24 óra után egy gombbal szélesebb körben is megjelenítheted a feladatot.",
      "Ha 48 óra után sincs megfelelő ajánlat, a szélesebb megjelenés automatikus.",
      "Ilyenkor más érdeklődők is jelentkezhetnek.",
      "A pontos cím és a nem engedélyezett elérhetőség ekkor sem kerül nyilvánosságra.",
    ],
  },
  {
    title: "Te döntesz az adataidról",
    points: [
      "A feladat lényege és a település látható; az utca és a házszám nem.",
      "Használhatsz választott nevet, és megadhatod, hogy telefonon vagy e-mailben keressenek.",
      "Csak az általad engedélyezett kapcsolat kerülhet ki.",
      "A regisztráció és a nyilvános feladatfeladás jelenleg szünetel; ez a tervezett működés bemutatása.",
    ],
  },
] as const;

export function JobPostingPresentation() {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];

  return (
    <div data-munkaborze-presentation className="mx-auto max-w-5xl">
      <div
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0d1b3e] shadow-2xl"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") setCurrent((value) => Math.min(slides.length - 1, value + 1));
          if (event.key === "ArrowLeft") setCurrent((value) => Math.max(0, value - 1));
        }}
        tabIndex={0}
        role="region"
        aria-label="A Munkabörze működése – lapozható bemutató"
      >
        <div className="absolute inset-x-0 top-0 z-10 h-2 bg-[#f97316]" />
        {current === 0 && (
          <>
            <img
              src={`${import.meta.env.BASE_URL}images/hero-1-1408.webp`}
              alt="Villanyszerelő munka közben"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d1b3e] via-[#0d1b3e]/95 to-[#0d1b3e]/30" />
          </>
        )}
        <div className="relative flex min-h-[465px] flex-col justify-center p-6 text-white sm:p-10 md:aspect-video md:min-h-0 md:p-12">
          <span className="mb-4 w-fit border-b-2 border-[#fbbf24] pb-1 text-xs font-black uppercase tracking-widest text-[#fbbf24]">
            Szakmester.hu · Munkabörze
          </span>
          <h3 className={`max-w-4xl font-black leading-tight ${current === 0 ? "max-w-2xl text-3xl sm:text-5xl" : "text-2xl sm:text-4xl"}`}>
            {slide.title}
          </h3>
          {"intro" in slide ? (
            <div className="mt-6 max-w-2xl">
              <p className="text-lg font-bold leading-snug sm:text-2xl">{slide.intro}</p>
              <p className="mt-6 border-l-4 border-[#fbbf24] pl-4 text-sm leading-relaxed text-slate-200 sm:text-base">{slide.notice}</p>
            </div>
          ) : (
            <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5">
              {slide.points.map((point, index) => (
                <li key={point} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-4 text-sm font-bold leading-snug sm:text-base md:px-5 md:py-5 md:text-lg">
                  <span className={`h-3 w-3 shrink-0 ${index > 1 ? "bg-[#fbbf24]" : "bg-[#f97316]"}`} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setCurrent((value) => Math.max(0, value - 1))} disabled={current === 0}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-white/30 px-4 font-bold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Előző dia">
          <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Előző</span>
        </button>
        <div className="flex items-center gap-1.5" role="group" aria-label="Dia kiválasztása">
          {slides.map((item, index) => (
            <button type="button" key={item.title} onClick={() => setCurrent(index)} aria-label={`${index + 1}. dia: ${item.title}`}
              aria-current={current === index ? "step" : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black transition sm:h-10 sm:w-10 ${current === index ? "bg-[#f97316] text-[#0d1b3e]" : "bg-white/10 text-white hover:bg-white/20"}`}>
              {index + 1}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setCurrent((value) => Math.min(slides.length - 1, value + 1))} disabled={current === slides.length - 1}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-white/30 px-4 font-bold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Következő dia">
          <span className="hidden sm:inline">Következő</span> <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}