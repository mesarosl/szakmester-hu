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

/* ── Animierter Zähler ── */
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
  return <span>{val.toLocaleString("de-DE")}{suffix}</span>;
}

/* ── Vorteilskarte ── */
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

/* ── Besuchererklärungskarte ── */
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

/* ── Ablauf: Jobbörse → Fachmann ── */
function WorkflowDiagram({ inView }: { inView: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 my-6">
      {[
        { emoji: "🏠", label: "Auftraggeber gibt\ndas Inserat auf" },
        { arrow: true },
        { emoji: "⚙️", label: "System sucht\nin der Kategorie" },
        { arrow: true },
        { emoji: "📨", label: "Benachrichtigung\nan Ihr Profil" },
        { arrow: true },
        { emoji: "📞", label: "Sie rufen den\nAuftraggeber an" },
        { arrow: true },
        { emoji: "💰", label: "Sie erhalten\nden Auftrag" },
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
  const statsView = useInView();
  const trafficView = useInView();

  return (
    <div className="mt-12">

      {/* ── Kopfbereich ── */}
      <div className="bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] py-12 px-4">
        <div className="container mx-auto text-center">
          <span className="inline-block bg-[#f97316]/20 text-[#fbbf24] text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            Warum lohnt es sich, hier dabei zu sein?
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
            Auftraggeber kommen aus mehreren Quellen — gleichzeitig
          </h2>
          <p className="text-blue-200 text-sm max-w-xl mx-auto">
            Diese Seite betreibt nicht nur eine Suche — Jobbörse, Arbeitssuchenden-Datenbank und Fachleute-Katalog gleichzeitig.
            Deshalb ist die Besucherzahl so hoch.
          </p>
        </div>
      </div>

      {/* ── 4 Hauptvorteile ── */}
      <div ref={benefitsView.ref} className="bg-gray-50 py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <BenefitCard
              emoji="📋"
              title="Auftraggeber der Jobbörse finden Sie"
              desc="Wer auf der Jobbörse einen Auftrag inseriert, findet auch Ihr Profil — sofern Kategorie und Umkreis übereinstimmen."
              detail={[
                "Automatische Benachrichtigung bei jedem Inserat",
                "Kein Beobachten der Seite nötig — Nachricht kommt zu Ihnen",
                "Inserate auch aus dem 60-km-Umkreis",
              ]}
              color="border-[#f97316]"
              delay={0}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🔍"
              title="Besucher der Fachleute-Suche finden Sie"
              desc="Auftraggeber finden Ihr Profil auf der Karte und in der Suche — auch aus benachbarten Bezirken."
              detail={[
                "Eigene Profilseite mit Name und Fachkenntnissen",
                "TikTok, Instagram, Facebook-Links",
                "Referenzfotos mit Beschreibung",
              ]}
              color="border-[#1e3a8a]"
              delay={120}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="👷"
              title="Aushilfskräfte finden"
              desc="Wenn Sie als Unternehmer eine Hilfskraft für einen Auftrag benötigen, können Sie diese direkt aus der Arbeitssuchenden-Liste anrufen."
              detail={[
                "Bezirksfilter für Arbeitssuchende",
                "Direktes Telefon — kein Vermittlungsbüro",
                "Auch Teilzeit- und Aushilfskräfte",
              ]}
              color="border-emerald-500"
              delay={240}
              inView={benefitsView.inView}
            />
            <BenefitCard
              emoji="🤝"
              title="Ohne Vermittler, direkt"
              desc="Alle Kontakte laufen direkt zwischen Ihnen und dem Auftraggeber (oder Arbeitssuchenden) — kein Dritter, keine Provision, keine Vermittlungsgebühr."
              detail={[
                "100 % Sie verhandeln den Preis",
                "Keine Pflichtnutzergebühr",
                "Das Basisprofil ist dauerhaft kostenlos und aktiv",
              ]}
              color="border-purple-500"
              delay={360}
              inView={benefitsView.inView}
            />
          </div>
        </div>
      </div>

      {/* ── Jobbörse-Ablauf aus Ihrer Sicht ── */}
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
              Wie erhalten Sie Aufträge über die Jobbörse?
            </h3>
            <p className="text-blue-300 text-sm">
              Der Auftraggeber gibt das Inserat auf — Sie erhalten es und rufen als Erster an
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
              ⚡ Sie erhalten die Benachrichtigung in Minuten — und können als Erster ein Angebot machen
            </span>
          </div>
        </div>
      </div>

      {/* ── Statistiken (animierte Zahlen) ── */}
      <div ref={statsView.ref} className="bg-white py-10 px-4 border-b">
        <div className="container mx-auto">
          <p
            className="text-center text-xs font-black uppercase tracking-widest text-gray-400 mb-6"
            style={{ opacity: statsView.inView ? 1 : 0, transition: "opacity 0.5s ease" }}
          >
            Aktuelle Zahlen
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { target: 282, suffix: "+", label: "Registrierte\nFachleute", color: "text-[#f97316]" },
              { target: 2693, suffix: "", label: "Profil-\naufrufe", color: "text-[#1e3a8a]" },
              { target: 36, suffix: "", label: "Gewerke-\nkategorien", color: "text-emerald-600" },
              { target: 271, suffix: "+", label: "Abgedeckte\nOrte", color: "text-purple-600" },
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

      {/* ── Warum so viele Besucher ── */}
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
              📈 Warum hat diese Seite so viele Besucher?
            </h3>
            <p className="text-blue-200 text-sm max-w-lg mx-auto">
              Weil sie nicht nur eine Funktion erfüllt — deshalb kommen auch Menschen, die nicht gezielt einen Fachmann suchen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto mb-8">
            <TrafficCard icon="🗺️" title="Interaktive Österreich-Karte" desc="Bezirksbasierte Suche — viele surfen nur, finden dabei aber Ihr Profil" delay={0} inView={trafficView.inView} />
            <TrafficCard icon="📋" title="Jobbörse-Seite" desc="Inserenten besuchen die Seite täglich — und schauen sich dabei auch die Fachleute an" delay={100} inView={trafficView.inView} />
            <TrafficCard icon="🔍" title="Liste der Arbeitssuchenden" desc="Unternehmer und Firmen suchen Aushilfen — sie schauen sich auch Fachleute an" delay={200} inView={trafficView.inView} />
            <TrafficCard icon="💡" title="Tipps & Tricks Blog" desc="Nutzer kommen wegen der Artikel, klicken in der Suche aber auch auf Profile" delay={300} inView={trafficView.inView} />
            <TrafficCard icon="🏠" title="Kategorie-Browser" desc="12+ Gewerke-Kategorien — Interessenten durchsuchen Fachleute nach Gewerk" delay={400} inView={trafficView.inView} />
            <TrafficCard icon="📣" title="Werbung und Banner" desc="Auch Inserenten besuchen die Seite — dadurch ist der Gesamtverkehr noch höher" delay={500} inView={trafficView.inView} />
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
              Das bedeutet: Ihr Profil erreicht <strong className="text-white">viel mehr Menschen</strong>, als ein einfaches schwarzes Brett
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/regisztracio/mester">
                <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-[#0f1f4a] font-black px-8 py-3.5 rounded-2xl shadow-lg transition-all hover:scale-105 text-sm">
                  🔨 Als Fachmann registrieren →
                </button>
              </Link>
              <Link href="/belepés">
                <button className="border-2 border-white/30 text-white hover:bg-white/10 font-bold px-6 py-3.5 rounded-2xl transition-all text-sm">
                  Ich habe bereits ein Konto — Anmelden
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
