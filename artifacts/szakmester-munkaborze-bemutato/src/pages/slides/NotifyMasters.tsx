export default function NotifyMasters() {
  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-bg px-[5.5vw] py-[5vh] font-body text-text">
      <div className="absolute inset-x-0 top-0 h-[1vh] bg-accent" />
      <header className="mb-[4vh] flex shrink-0 items-start justify-between gap-[3vw]">
        <h1 className="max-w-[78vw] font-display text-[4.1vw] font-extrabold leading-none tracking-tight">2. A helyi mesterek értesülnek róla</h1>
        <span className="font-display text-[9vw] font-extrabold leading-[0.7] text-accent/25" aria-hidden="true">02</span>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[2.3vh]">
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-[#f97316]/35 bg-[#f97316]/10 px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-accent" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">A rendszer a feladat és a szakma alapján keresi a 60 km-en belüli mestereket.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-white/10 bg-white/[0.055] px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-accent" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">Az érintett mesterek adatlapjukon és e-mailben kapnak értesítést és linket a feladathoz.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-white/10 bg-white/[0.055] px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-[#fbbf24]" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">Elsőként ők jelentkezhetnek és tehetnek ajánlatot.</p>
        </div>
        <div className="flex items-center gap-[1.5vw] rounded-[1.2vw] border border-white/10 bg-white/[0.055] px-[2.4vw]">
          <span className="h-[1.2vw] w-[1.2vw] shrink-0 bg-[#fbbf24]" aria-hidden="true" />
          <p className="text-[2vw] font-bold leading-[1.3]">A feladó csak az általa engedélyezett elérhetőséget osztja meg velük.</p>
        </div>
      </div>
    </div>
  );
}