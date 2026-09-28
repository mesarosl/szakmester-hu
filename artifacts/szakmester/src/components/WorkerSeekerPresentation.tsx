import { useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: "Munkát keresel? Mutasd meg, mit tudsz.",
    intro: "Rövid útmutató a munkakeresői profil tervezett működéséhez.",
    notice: "Jelenleg a jelentkezési űrlap csak adminisztrátori ellenőrzésre küld adatlapot; nem hoz létre belépési fiókot. A külföldi társoldali megjelenés fejlesztés alatt áll, a nyilvános munkafeladat-feladás pedig szünetel.",
  },
  {
    title: "1. Ingyenes regisztráció, valódi adatokkal",
    points: [
      "A munkakeresés, a tervezett fiók és a hirdetésfeladás díjmentes.",
      "A regisztrációhoz valós személyes adatokat adsz meg; ezek nem kerülnek automatikusan a nyilvános profilra.",
      "A nyilvános megjelenésnél te választasz az anonim vagy a névvel megjelenő profil között.",
      "Névvel is megjelenhetsz keresztnévvel vagy becenévvel, vezetéknév nélkül – például: Ilona 26.",
    ],
  },
  {
    title: "2. Csak biztonságos adatot tegyél közzé",
    points: [
      "A nyilvános profilhoz ne tölts fel önéletrajzot.",
      "Ne írj telefonszámot, e-mail-címet, pontos lakcímet vagy más azonosító adatot a bemutatkozásba.",
      "A tervek szerint egy fényképet vagy a rendszer 20 választható ikonjának egyikét használhatod.",
      "Az elérhetőségedet te döntöd el, kivel osztod meg közvetlenül.",
    ],
  },
  {
    title: "3. Írd le, milyen munkát keresel",
    points: [
      "Külön jelölheted, milyen szakmákban dolgoztál korábban, és milyen területen keresel munkát.",
      "Válaszd ki, alkalmi, teljes vagy részmunkaidős munkát keresel-e.",
      "Jelöld a helyzetedet – például tanuló vagy nyugdíjas –, és azt is, ha új munkaterületre váltanál.",
      "A bemutatkozó szöveg 200–800 karakterben foglalja össze a tapasztalatodat és a célodat.",
    ],
  },
  {
    title: "4. Külföldi munkánál válaszd ki a nyelvet",
    points: [
      "Jelöld meg, melyik országban keresel munkát, például Magyarországon, Ausztriában vagy Németországban.",
      "Minden célországhoz az ott használt nyelven is add meg a bemutatkozást; Ausztriában és Németországban németül.",
      "A fordított bemutatkozás is 200–800 karakteres legyen, és pontosan tükrözze a magyar változatot.",
      "A megfelelő nyelvű szöveg nélkül a profil nem jelenik meg az adott célország listáján.",
    ],
  },
  {
    title: "5. Te döntesz a nyilvános megjelenésről",
    points: [
      "A profilod névvel vagy anonim módon jelenhet meg, az általad választott beállítás szerint.",
      "A hirdetés keretén belül látható lesz, melyik országból adtad fel – például: Magyarországról keres munkát.",
      "Csak az általad engedélyezett és adminisztrátor által jóváhagyott profil kerülhet nyilvános listára.",
      "Személyes kapcsolati adatokat a nyilvános lista nem jelenít meg.",
    ],
  },
  {
    title: "6. A munkaadóval közvetlenül egyeztetsz",
    points: [
      "Ha egy munkaadó érdeklődik, a munkáról és a bérről közvetlenül vele beszéled meg a részleteket.",
      "A munkáltatóval való megállapodás nem a Szakmester.hu-n keresztül történik.",
      "A munkakeresés ingyenes; a platform felől nem terhel jutalék, fizetési vagy szerződéskötési kötelezettség.",
      "A Szakmester.hu feladata a hirdetés nyilvánossá tétele, nem a felek közötti tárgyalás.",
    ],
  },
] as const;

export function WorkerSeekerPresentation() {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setCurrent((value) => Math.min(slides.length - 1, value + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setCurrent((value) => Math.max(0, value - 1));
    }
  }

  return (
    <section
      data-worker-seeker-presentation
      className="mx-auto w-full max-w-5xl"
      aria-label="Tájékoztató a munkakeresői profilról"
    >
      <div
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0d1b3e] shadow-2xl"
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="lapozható bemutató"
        aria-label="Munkakeresői profil – lapozható tájékoztató"
      >
        <div className="absolute inset-x-0 top-0 z-10 h-2 bg-[#f97316]" />
        <div className="flex min-h-[420px] flex-col justify-center p-6 text-white sm:min-h-[440px] sm:p-10 md:min-h-[440px] md:p-12">
          <span className="mb-4 w-fit border-b-2 border-[#fbbf24] pb-1 text-xs font-black uppercase tracking-widest text-[#fbbf24]">
            Szakmester.hu · Munkát keresők
          </span>
          <div key={current} aria-live="polite" aria-atomic="true">
            <h2 className={`max-w-4xl font-black leading-tight ${current === 0 ? "max-w-2xl text-3xl sm:text-5xl" : "text-2xl sm:text-4xl"}`}>
              {slide.title}
            </h2>
            {"intro" in slide ? (
              <div className="mt-6 max-w-2xl">
                <p className="text-lg font-bold leading-snug sm:text-2xl">{slide.intro}</p>
                <p className="mt-6 border-l-4 border-[#fbbf24] pl-4 text-sm leading-relaxed text-slate-200 sm:text-base">
                  {slide.notice}
                </p>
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
          <p className="sr-only" aria-live="polite" aria-atomic="true">{current + 1}. dia, összesen {slides.length} dia</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setCurrent((value) => Math.max(0, value - 1))} disabled={current === 0}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-slate-400 px-4 font-bold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Előző dia">
          <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Előző</span>
        </button>
        <div className="flex items-center gap-1.5" role="group" aria-label="Dia kiválasztása">
          {slides.map((item, index) => (
            <button type="button" key={item.title} onClick={() => setCurrent(index)}
              aria-label={`${index + 1}. dia: ${item.title}`}
              aria-current={current === index ? "step" : undefined}
              className={`flex h-10 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] ${current === index ? "bg-[#f97316] text-[#0d1b3e]" : "bg-slate-200 text-[#0d1b3e] hover:bg-slate-300"}`}>
              {index + 1}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setCurrent((value) => Math.min(slides.length - 1, value + 1))} disabled={current === slides.length - 1}
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-slate-400 px-4 font-bold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Következő dia">
          <span className="hidden sm:inline">Következő</span> <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}