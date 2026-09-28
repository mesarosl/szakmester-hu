export default function NoOffer() {
  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-bg px-[5.5vw] py-[5vh] font-body text-text">
      <div className="absolute inset-x-0 top-0 h-[1vh] bg-accent" />
      <header className="mb-[4vh] shrink-0">
        <h1 className="font-display text-[4.25vw] font-extrabold leading-none tracking-tight">Mi történik, ha nincs megfelelő ajánlat?</h1>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[2.3vh]">
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-[#f97316]/35 bg-[#f97316]/10 px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-accent" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">24 óra után egy gombbal szélesebb körben is megjelenítheted a feladatot.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-[#fbbf24]/35 bg-[#fbbf24]/10 px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-[#fbbf24]" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">Ha 48 óra után sincs megfelelő ajánlat, a szélesebb megjelenés automatikus.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-white/10 bg-white/[0.055] px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-accent" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">Ilyenkor más érdeklődők is jelentkezhetnek.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-white/10 bg-white/[0.055] px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-[#fbbf24]" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">A pontos cím és a nem engedélyezett elérhetőség ekkor sem kerül nyilvánosságra.</p>
        </div>
      </div>
    </div>
  );
}