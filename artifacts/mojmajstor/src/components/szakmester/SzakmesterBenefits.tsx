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

/* ── Animirani brojač ── */
function Counter({ target, suffix = "", inView }: { target: number; suffix?: string; inView: boolean }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span>{val.toLocaleString("hr-HR")}{suffix}</span>;
}

/* ── Kartica prednosti ── */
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

/* ── Kartica prometa ── */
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

/* ── Dijagram toka: Burza rada → Majstor ── */
function WorkflowDiagram({ inView }: { inView: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 my-6">
      {[
        { emoji: "🏠", label: "Naručitelj objavljuje\noglas" },
        { arrow: true },
        { emoji: "⚙️", label: "Sustav pretražuje\nkategoriju" },
        { arrow: true },
        { emoji: "📨", label: "Obavijest stiže\nna vaš profil" },
        { arrow: true },
        { emoji: "📞", label: "Vi zovete\nnaručitelja" },
        { arrow: true },
        { emoji: "💰", label: "Dobivate\nposao" },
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

/* ── Glavni izvoz ── */
export function SzakmesterBenefits() {
  const benefitsView = useInView();
  const workerView = useInView();
  const statsView = useInView();
  const trafficView = useInView();

  return (
    <div className="mt-12">

      {/* ── Zaglavlje ── */}
      <div className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] py-12 px-4">
        <div className="container mx-auto text-center">
          <span className="inline-block bg-[#f97316]/20 text-[#fbbf24] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            Zašto se isplati biti ovdje?
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
            Naručitelji dolaze iz više izvora — istovremeno
          </h2>
          <p className="text-blue-200 text-sm max-w-xl mx-auto">
            Ova stranica nije samo tražilica — burza rada, baza tražitelja posla i katalog majstora u jednom.
            Zato je posjećenost tako visoka.
          </p>
        </div>
      </div>

      {/* ── 4 glavne kartice prednosti ── */}
      <div ref={benefitsView.ref} className="bg-gray-50 py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <BenefitCard
              emoji="📋"
              title="Oglašivači Burze rada vas pronalaze"
              desc="Oni koji objavljuju posao na Burzi rada, naći će i vaš profil — ako se kategorije i lokacija podudaraju."
              detail={[
                "Automatska obavijest za svaki oglas",
                "Nema potrebe nadzirati stranicu — obavijest dolazi",
                "Oglasi stižu i iz kruga od 60 km",
              ]}
              color="border-[#f97316]"
              delay={0}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🔍"
              title="Pronalaze vas kroz tražilicu majstora"
              desc="Naručitelji vas mogu pronaći na karti i u tražilici, čak i iz susjednih gradova."
              detail={[
                "Vlastita stranica profila s imenom i strukom",
                "Linkovi na TikTok, Instagram, Facebook",
                "Referentne fotografije radova",
              ]}
              color="border-[#1e3a8a]"
              delay={120}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="👷"
              title="Možete pronaći povremene radnike"
              desc="Ako kao obrtnik trebate pomoć za neki posao, možete direktno nazvati tražitelje posla s liste."
              detail={[
                "Filter tražitelja posla po županiji",
                "Direktan kontakt — nema posrednika",
                "Puno radno i honorarno radno vrijeme",
              ]}
              color="border-emerald-500"
              delay={240}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🤝"
              title="Direktno, bez posrednika"
              desc="Sav kontakt se odvija između vas i naručitelja — nema treće strane, nema provizije, nema posredničke naknade."
              detail={[
                "100% sami dogovarate cijenu",
                "Nema obvezne korisničke naknade",
                "Osnovna verzija profila je besplatna i trajna",
              ]}
              color="border-purple-500"
              delay={360}
              inView={benefitsView.inView}
            />
          </div>
        </div>
      </div>

      {/* ── Tijek procesa Burze rada iz vašeg kuta ── */}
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
              Kako dobivate posao s oglasa Burze rada?
            </h3>
            <p className="text-blue-300 text-sm">
              Naručitelj objavljuje oglas — vi ga dobivate i prvi zovete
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
              ⚡ Obavijest stižete u minutama — možete se prijaviti među prvima
            </span>
          </div>
        </div>
      </div>

      {/* ── Statistike (animirani brojevi) ── */}
      <div ref={statsView.ref} className="bg-white py-10 px-4 border-b">
        <div className="container mx-auto">
          <p
            className="text-center text-xs font-black uppercase tracking-widest text-gray-400 mb-6"
            style={{ opacity: statsView.inView ? 1 : 0, transition: "opacity 0.5s ease" }}
          >
            Aktualni podaci
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { target: 282, suffix: "+", label: "Registriranih\nmajstora", color: "text-[#f97316]" },
              { target: 2693, suffix: "", label: "Pregleda\nprofila", color: "text-[#1e3a8a]" },
              { target: 36, suffix: "", label: "Kategorija\nzanata", color: "text-emerald-600" },
              { target: 271, suffix: "+", label: "Pokrivenih\ngradova", color: "text-purple-600" },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  opacity: statsView.inView ? 1 : 0,
                  transform: statsView.inView ? "scale(1)" : "scale(0.85)",
                  transition: `opacity 0.5s ease ${i * 100}ms, transform 0.5s ease ${i * 100}ms`,
                }}
              >
                <div className={`text-4xl font-black ${s.color} mb-1`}>
                  <Counter target={s.target} suffix={s.suffix} inView={statsView.inView} />
                </div>
                <p className="text-xs text-gray-500 font-semibold leading-tight whitespace-pre-line">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Zašto je toliko posjećeno ── */}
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
              📈 Zašto je ova stranica toliko posjećena?
            </h3>
            <p className="text-blue-200 text-sm max-w-lg mx-auto">
              Jer ne ispunjava samo jednu funkciju — zato dolaze i oni koji ne traže izravno majstora.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto mb-8">
            <TrafficCard icon="🗺️" title="Interaktivna karta Europe" desc="Pretraga po zemlji — mnogi samo pregledavaju, ali usput pronalaze vaš profil" delay={0} inView={trafficView.inView} />
            <TrafficCard icon="📋" title="Stranica Burze rada" desc="Oglašivači svakodnevno dolaze — i dok su tu, pogledaju i majstore" delay={100} inView={trafficView.inView} />
            <TrafficCard icon="🔍" title="Lista tražitelja posla" desc="Obrtnici i tvrtke traže pomoć — pritom pretražuju i majstore" delay={200} inView={trafficView.inView} />
            <TrafficCard icon="💡" title="Blog Savjeti & Trikovi" desc="Korisnici dolaze zbog članaka, ali klikaju i na profile u tražilici" delay={300} inView={trafficView.inView} />
            <TrafficCard icon="🏠" title="Preglednik kategorija" desc="74+ kategorija zanata — zainteresirani pretražuju majstore po struci" delay={400} inView={trafficView.inView} />
            <TrafficCard icon="📣" title="Oglasi i banneri" desc="Oglašivači posjećuju stranicu — tako je ukupna posjećenost još viša" delay={500} inView={trafficView.inView} />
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
              Sve ovo znači: vaš profil dostiže <strong className="text-white">mnogo više ljudi</strong>, nego obična oglasna ploča
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/registracija/majstor">
                <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-2xl shadow-lg transition-all hover:scale-105 text-sm">
                  🔨 Registriram se kao majstor →
                </button>
              </Link>
              <Link href="/prijava">
                <button className="border-2 border-white/30 text-white hover:bg-white/10 font-bold px-6 py-3.5 rounded-2xl transition-all text-sm">
                  Već imam račun — Prijava
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
