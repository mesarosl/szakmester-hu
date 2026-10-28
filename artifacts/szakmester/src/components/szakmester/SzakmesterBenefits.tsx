import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ── Benefit kártya ── */
function BenefitCard({ emoji, title, desc, detail, color, delay, inView }: {
  emoji: string; title: string; desc: string; detail: string[];
  color: string; delay: number; inView: boolean;
}) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
      className={`rounded-3xl border-2 ${color} bg-white p-6 shadow-sm hover:shadow-lg transition-shadow`}
    >
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="text-base font-black text-[#0f1f4a] mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-3 leading-relaxed">{desc}</p>
      <ul className="space-y-1.5">
        {detail.map((d) => (
          <li key={d} className="flex items-start gap-2 text-xs text-gray-500">
            <span className="text-green-500 font-black mt-0.5 shrink-0">✓</span>
            {d}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Forgalom magyarázat kártya ── */
function TrafficCard({ icon, title, desc, delay, inView }: {
  icon: string; title: string; desc: string; delay: number; inView: boolean;
}) {
  return (
    <div
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateX(0)" : "translateX(-16px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
      className="flex items-start gap-3 bg-white/10 rounded-2xl p-4 border border-white/20"
    >
      <span className="text-2xl shrink-0">{icon}</span>
      <div>
        <p className="font-black text-white text-sm mb-0.5">{title}</p>
        <p className="text-blue-200 text-xs leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

/* ── Folyamat: Munkabörze → Szakember ── */
function WorkflowDiagram({ inView }: { inView: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 my-6">
      {[
        { emoji: "🏠", label: "Megrendelő feladja\na hirdetést" },
        { arrow: true },
        { emoji: "⚙️", label: "Rendszer keres\na kategóriában" },
        { arrow: true },
        { emoji: "📨", label: "Értesítés megy\naz Ön profilára" },
        { arrow: true },
        { emoji: "📞", label: "Ön felhívja\na megrendelőt" },
        { arrow: true },
        { emoji: "💰", label: "Megkapja\na munkát" },
      ].map((item, i) => {
        if ("arrow" in item) {
          return (
            <div
              key={i}
              className="text-[#f97316] font-black text-xl sm:mx-1 rotate-90 sm:rotate-0"
              style={{
                opacity: inView ? 1 : 0,
                transition: `opacity 0.3s ease ${200 + i * 100}ms`,
              }}
            >
              →
            </div>
          );
        }
        return (
          <div
            key={i}
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? "scale(1)" : "scale(0.8)",
              transition: `opacity 0.5s ease ${100 + i * 100}ms, transform 0.5s ease ${100 + i * 100}ms`,
            }}
            className="flex flex-col items-center text-center bg-white/10 rounded-2xl px-3 py-3 border border-white/20 min-w-[90px]"
          >
            <span className="text-3xl mb-1">{item.emoji}</span>
            <p className="text-[10px] text-blue-100 font-semibold leading-tight whitespace-pre-line">{item.label}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ── Main export ── */
export function SzakmesterBenefits() {
  const benefitsView = useInView();
  const workerView = useInView();
  const trafficView = useInView();

  return (
    <div className="mt-12">

      {/* ── Fejléc ── */}
      <div className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] py-12 px-4">
        <div className="container mx-auto text-center">
          <span className="inline-block bg-[#f97316]/20 text-[#fbbf24] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            Miért éri meg itt lenni?
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
            Több forrásból jönnek a megrendelők — egyszerre
          </h2>
          <p className="text-blue-200 text-sm max-w-xl mx-auto">
            Ez az oldal nem csak keresőt üzemeltet — munkabörze, munkakereső adatbázis és szakember katalógus egyszerre.
            Ezek a felületek többféle módon segítik a szakemberek és a megrendelők egymásra találását.
          </p>
        </div>
      </div>

      {/* ── 4 fő benefit kártya ── */}
      <div ref={benefitsView.ref} className="bg-gray-50 py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <BenefitCard
              emoji="📋"
              title="Munkabörze hirdetők megtalálják"
              desc="Akik munkát hirdetnek a Munkabörze oldalon, az Ön profiljára is rátalálnak — ha a kategóriája és körzetük egyezik."
              detail={[
                "Automatikus értesítés minden hirdetésről",
                "Nem kell figyelni az oldalt — jön az értesítés",
                "60 km-es körzetből is jönnek hirdetések",
              ]}
              color="border-[#f97316]"
              delay={0}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🔍"
              title="Szakmester keresőből jönnek"
              desc="A megrendelők a térképen és a keresőben is rátalálnak az Ön profiljára, akár megy is a megye szomszédjából."
              detail={[
                "Saját profiloldal a neve és szaktudása",
                "TikTok, Instagram, Facebook linkek",
                "Munkafotók referenciával",
              ]}
              color="border-[#1e3a8a]"
              delay={120}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="👷"
              title="Alkalmi munkásokat találhat"
              desc="Ha vállalkozóként kisegítőre van szüksége egy munkához, az Állásbörze hirdetéseiből közvetlenül felhívhatja őket."
              detail={[
                "Megye szerinti szűrő a munkakeresőkre",
                "Közvetlen telefon — nincs közvetítő iroda",
                "Részmunkaidős és alkalmi munkások is",
              ]}
              color="border-emerald-500"
              delay={240}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🤝"
              title="Közvetítő nélkül, direkt"
              desc="Minden kapcsolat Ön és a megrendelő (vagy munkakereső) között zajlik — nincs harmadik fél, nincs jutalék, nincs közvetítési díj."
              detail={[
                "100%-ban Ön egyezik meg az árban",
                "Nincsen kötelező felhasználói díj",
                "Az alap profil ingyenes és korlátlan ideig aktív",
              ]}
              color="border-purple-500"
              delay={360}
              inView={benefitsView.inView}
            />
          </div>
        </div>
      </div>

      {/* ── Munkabörze folyamat az Ön szemszögéből ── */}
      <div ref={workerView.ref} className="bg-[#0f1f4a] py-10 px-4">
        <div className="container mx-auto">
          <div
            className="text-center mb-2"
            style={{
              opacity: workerView.inView ? 1 : 0,
              transition: "opacity 0.5s ease",
            }}
          >
            <h3 className="text-lg font-black text-white mb-1">
              Hogyan kap munkát a Munkabörze hirdetésből?
            </h3>
            <p className="text-blue-300 text-sm">
              A megrendelő feladja a hirdetést — Ön megkapja, és elsőként hívja
            </p>
          </div>
          <WorkflowDiagram inView={workerView.inView} />
          <div
            className="text-center mt-4"
            style={{
              opacity: workerView.inView ? 1 : 0,
              transition: "opacity 0.5s ease 800ms",
            }}
          >
            <span className="inline-block bg-[#f97316]/20 border border-[#f97316]/30 text-[#fbbf24] text-xs font-semibold px-4 py-1.5 rounded-full">
              ⚡ Perceken belül megkapja az értesítést — az elsők közt ajánlkozhat
            </span>
          </div>
        </div>
      </div>

      {/* ── Miért ilyen látogatott ── */}
      <div ref={trafficView.ref} className="bg-gradient-to-br from-[#1e3a8a] to-[#0f1f4a] py-12 px-4">
        <div className="container mx-auto">
          <div
            className="text-center mb-8"
            style={{
              opacity: trafficView.inView ? 1 : 0,
              transition: "opacity 0.5s ease",
            }}
          >
            <h3 className="text-xl font-black text-white mb-2">
              Többféle lehetőség egy helyen
            </h3>
            <p className="text-blue-200 text-sm max-w-lg mx-auto">
              A szakemberkereső, a Munkabörze és a munkakeresők listája különböző igényekhez kínál kapcsolatfelvételi lehetőséget.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto mb-8">
            <TrafficCard icon="🗺️" title="Interaktív Magyarország térkép" desc="Megye alapú kereséssel böngészhet a szakemberek között" delay={0} inView={trafficView.inView} />
            <TrafficCard icon="📋" title="Munkabörze oldal" desc="A megrendelők munkát hirdethetnek, a szakemberek pedig jelentkezhetnek" delay={100} inView={trafficView.inView} />
            <TrafficCard icon="🔍" title="Állásbörze – munkakeresői hirdetések" desc="A vállalkozások megtekinthetik a munkát keresők profiljait" delay={200} inView={trafficView.inView} />
            <TrafficCard icon="💡" title="Tippek & Trükkök blog" desc="Tájékoztató cikkek a szakembereknek és megrendelőknek" delay={300} inView={trafficView.inView} />
            <TrafficCard icon="🏠" title="Kategória böngésző" desc="Szakmák szerint szűrheti és tekintheti meg a szakembereket" delay={400} inView={trafficView.inView} />
            <TrafficCard icon="📣" title="További tájékoztatók" desc="Hasznos tartalmak segítik az eligazodást a szolgáltatás felületein" delay={500} inView={trafficView.inView} />
          </div>

          {/* CTA */}
          <div
            className="text-center"
            style={{
              opacity: trafficView.inView ? 1 : 0,
              transform: trafficView.inView ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.5s ease 600ms, transform 0.5s ease 600ms",
            }}
          >
            <p className="text-blue-300 text-sm mb-4">
              Válassza az igényeinek megfelelő felületet, és tegye elérhetővé szakmai profilját
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/regisztracio/mester">
                <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-2xl shadow-lg transition-all hover:scale-105 text-sm">
                  🔨 Regisztrálok mesterként →
                </button>
              </Link>
              <Link href="/belepés">
                <button className="border-2 border-white/30 text-white hover:bg-white/10 font-bold px-6 py-3.5 rounded-2xl transition-all text-sm">
                  Már van fiókom — Belépés
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
