import { Hammer, House, MapPinned, Search, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Link } from "wouter";
import { countryPath } from "@/lib/country-routes";

const steps = [
  {
    number: "01",
    title: "Das Vorhaben beschreiben",
    description: "Nennen Sie das Gewerk, den Ort, den Umfang und den gewünschten Termin. Bis zu fünf Fotos helfen, die Aufgabe verständlich zu machen.",
  },
  {
    number: "02",
    title: "Passende Fachbetriebe finden",
    description: "Entdecken Sie Fachbetriebe nach Gewerk und Region. Öffentliche Profile erscheinen erst nach Prüfung und Freigabe.",
  },
  {
    number: "03",
    title: "Details direkt abstimmen",
    description: "Vergleichen Sie Erfahrung, Verfügbarkeit und Angebote. Umfang, Material, Termin und Vergütung vereinbaren Sie direkt.",
  },
];

const privacyCards = [
  {
    icon: Search,
    title: "Öffentlich sichtbar",
    description: "Ein freigegebenes Fachprofil zeigt die Informationen, die für die öffentliche Suche vorgesehen sind.",
  },
  {
    icon: ShieldCheck,
    title: "Persönliche Daten schützen",
    description: "Geben Sie sensible Angaben nur dort bekannt, wo sie für Ihre Anfrage tatsächlich erforderlich sind.",
  },
  {
    icon: UserRoundCheck,
    title: "Freigabe vor Veröffentlichung",
    description: "Profile und Anzeigen werden geprüft, bevor sie öffentlich im jeweiligen Länderbereich erscheinen.",
  },
];

export function HowItWorks() {
  return (
    <>
      <div className="at-how__cta">
        <div className="editorial-shell at-how__cta-grid">
          {[
            {
              icon: House,
              text: "Steht eine Arbeit am Haus an?",
              sub: "Finden Sie passende Gewerke und Fachbetriebe.",
              cta: "Fachbetriebssuche",
              href: countryPath("at", "/fachbetriebssuche"),
              accent: "#f97316",
            },
            {
              icon: MapPinned,
              text: "Sie möchten einen Auftrag vergeben?",
              sub: "Sehen Sie veröffentlichte Kunden-Aufträge.",
              cta: "Kunden-Aufträge",
              href: countryPath("at", "/auftraege"),
              accent: "#fbbf24",
            },
          ].map(({ icon: Icon, text, sub, cta, href, accent }) => (
            <div key={text} className="at-how__cta-card" style={{ borderColor: `${accent}38` }}>
              <Icon aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p>{text}</p>
                <small>{sub}</small>
              </div>
              <Link href={href} data-testid={`link-how-${cta.toLowerCase().replaceAll(" ", "-")}`}>{cta} →</Link>
            </div>
          ))}
        </div>
      </div>

      <section className="at-how__main" aria-labelledby="at-how-heading">
        <div className="at-how__dots" aria-hidden="true" />
        <div className="editorial-shell relative z-10">
          <div className="at-how__heading">
            <span className="at-how__heading-label"><Hammer className="h-4 w-4" aria-hidden="true" /> So funktioniert die Auftragsbörse</span>
            <h2 id="at-how-heading">Vom Auftrag zum passenden Gewerk.</h2>
            <p>Ein klarer Ablauf hilft bei der Vorbereitung, beim Vergleichen und bei der direkten Abstimmung mit einem Fachbetrieb.</p>
          </div>
          <div className="at-how__steps">
            {steps.map((step) => (
              <article className="at-how__step" key={step.number}>
                <span className="at-how__step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="at-how__privacy" aria-labelledby="at-how-privacy-heading">
        <div className="editorial-shell">
          <h3 id="at-how-privacy-heading">Was wird öffentlich angezeigt?</h3>
          <p className="at-how__privacy-intro">Öffentliche Profile und Anzeigen werden vor der Veröffentlichung geprüft.</p>
          <div className="at-how__privacy-grid">
            {privacyCards.map(({ icon: Icon, title, description }) => (
              <article className="at-how__privacy-card" key={title}>
                <Icon className="mb-4 h-5 w-5 text-[#fbbf24]" aria-hidden="true" />
                <h4>{title}</h4>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <div className="at-how__bottom-link">
            <Link href={countryPath("at", "/informationen")}><Search className="h-4 w-4" aria-hidden="true" /> Gewerke und Informationen ansehen <span aria-hidden="true">›</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
