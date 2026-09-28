const base = import.meta.env.BASE_URL;

export default function Opening() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg font-body text-text">
      <img
        src={`${base}hero-mester.webp`}
        crossOrigin="anonymous"
        alt="Villanyszerelő munka közben"
        className="absolute right-0 top-0 h-full w-[58vw] object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0d1b3e] via-[#0d1b3e] via-[43%] to-[#0d1b3e]/20" />
      <div className="absolute inset-x-0 top-0 h-[1.2vh] bg-accent" />
      <div className="absolute left-[6vw] top-[9vh] h-[0.45vh] w-[11vw] bg-[#fbbf24]" />
      <main className="relative flex h-full max-w-[68vw] flex-col justify-center pl-[6vw] pr-[4vw]">
        <h1 className="max-w-[62vw] font-display text-[6vw] font-extrabold leading-[0.98] tracking-tight text-text">
          Munka feladása – 3 egyszerű lépésben
        </h1>
        <p className="mt-[5vh] max-w-[55vw] text-[2.25vw] font-bold leading-snug text-text">
          Így jut el a feladatod a közeledben dolgozó mesterekhez.
        </p>
        <p className="mt-[5vh] max-w-[55vw] border-l-[0.5vw] border-[#fbbf24] pl-[2vw] text-[1.7vw] leading-snug text-[#e2e8f0]">
          Jelenleg tájékoztató: a nyilvános feladatfeladás átmenetileg szünetel.
        </p>
      </main>
    </div>
  );
}