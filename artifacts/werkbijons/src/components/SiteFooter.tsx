import { ArrowUpRight, Car, HeartHandshake, Home, MapPin, Shield, Star, TrendingUp, Wrench } from "lucide-react";
import { ExpansionVote, SisterPlatforms } from "@/components/InternationalFooter";
import "./SiteFooter.css";

type SiteFooterProps = {
  home: string;
  page: (path: string) => string;
};

export function HomeInsurancePanel() {
  const topics = [
    { label: "Huis / Wonen", Icon: Home },
    { label: "Bezittingen", Icon: Shield },
    { label: "Voertuig", Icon: Car },
    { label: "Drone", Icon: TrendingUp },
    { label: "Levensverzekering", Icon: HeartHandshake },
    { label: "Gezondheid", Icon: Star },
  ];
  return (
    <section className="editorial-insurance insurance" aria-labelledby="insurance-heading">
      <div className="editorial-shell insurance-shell">
        <div className="insurance-badge"><span><Shield size={15} aria-hidden="true" /> Verzekeringsinformatie</span></div>
        <div className="insurance-intro">
          <div>
            <h2 id="insurance-heading">Een beschermde vakmens bouwt met vertrouwen.</h2>
            <p>WerkBijOns biedt op dit moment geen verzekeringsadvies of bemiddeling aan. Er is nog geen Nederlandse verzekeringspartner beschikbaar.</p>
            <div className="insurance-steps" aria-label="Beoogde werkwijze, nog niet beschikbaar">
              {[
                ["01", "Vul de aanvraag in", "Geef aan welke informatie je zoekt."],
                ["02", "Doorsturen naar een partner", "Dit kan pas met een bevestigde lokale aanbieder."],
                ["03", "Persoonlijke toelichting", "Een aanbieder zou de mogelijkheden rechtstreeks toelichten."],
              ].map(([number, title, detail]) => (
                <article className="insurance-step" key={number}>
                  <span>{number}</span><div><h3>{title}</h3><p>{detail}</p></div>
                </article>
              ))}
            </div>
            <div className="insurance-topics" aria-label="Onderwerpen ter oriëntatie; geen lokaal aanbod">
              {topics.map(({ label, Icon }) => <span key={label}><Icon size={15} aria-hidden="true" />{label}</span>)}
            </div>
            <small className="insurance-topics-note">Oriënterende onderwerpen · geen lokale producten of dekking beschikbaar.</small>
          </div>
          <form className="insurance-box" aria-label="Verzekeringsaanvraag niet beschikbaar" onSubmit={(event) => event.preventDefault()}>
            <div className="insurance-form-heading"><strong>Verzekeringsinformatie aanvragen</strong><span>Niet beschikbaar</span></div>
            <p>Er is nog geen partner om aanvragen aan door te sturen. De velden hieronder zijn daarom uitgeschakeld.</p>
            <div className="insurance-form-grid">
              <label>Volledige naam<input type="text" autoComplete="name" placeholder="Niet beschikbaar" disabled /></label>
              <label>Telefoonnummer<input type="tel" autoComplete="tel" placeholder="Niet beschikbaar" disabled /></label>
              <label>E-mailadres (optioneel)<input type="email" autoComplete="email" placeholder="Niet beschikbaar" disabled /></label>
              <label>Type verzekering<select disabled defaultValue="Huis / Wonen"><option>Huis / Wonen</option>{topics.slice(1).map(({ label }) => <option key={label}>{label}</option>)}</select></label>
            </div>
            <label className="insurance-consent"><input type="checkbox" disabled /> Ik stem in met de verwerking van gegevens voor deze aanvraag.</label>
            <button type="submit" disabled>Informatie aanvragen <ArrowUpRight size={15} aria-hidden="true" /></button>
            <small>Geen verzekeringsproduct, advies, offerte of dekking beschikbaar via WerkBijOns.</small>
          </form>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ home, page }: SiteFooterProps) {
  return (
    <>
      <SisterPlatforms />
      <ExpansionVote />
      <footer className="site-footer site-footer--full">
        <div className="site-footer__container">
          <div className="site-footer__columns">
            <div className="site-footer__brand-column">
              <a className="site-footer__brand" href={home} aria-label="WerkBijOns.eu — startpagina">
                <span>WERK</span>BIJONS<small>.eu</small>
              </a>
              <p>Een informatief platform in ontwikkeling voor Nederland. De vakgebieden worden zorgvuldig beoordeeld; openbare profielen, opdrachten en registratie zijn nog niet beschikbaar.</p>
              <div className="site-footer__highlights" aria-label="Platforminformatie">
                <span><MapPin size={15} aria-hidden="true" /> Nederlandse vakgebieden</span>
                <span><Wrench size={15} aria-hidden="true" /> Informatie per vakgebied</span>
                <span><Shield size={15} aria-hidden="true" /> Heldere stand van zaken</span>
              </div>
            </div>

            <nav className="site-footer__column" aria-label="Navigatie in de footer">
              <h2>Navigatie</h2>
              <ul>
                <li><a href={home}>Start</a></li>
                <li><a href={page("categorieen")}>Categorieën</a></li>
                <li><a href={page("vakmensen")}>Vakmensen zoeken</a></li>
                <li><a href={page("klussenmarkt")}>Klussenmarkt</a></li>
                <li><a href={page("werkzoekenden")}>Werkzoekenden</a></li>
                <li><a href={page("tips")}>Tips en informatie</a></li>
                <li><a href={page("advertenties")}>Advertenties</a></li>
                <li><a href={page("webshop")}>Online marktplaats en verhuur</a></li>
                <li><a href={page("registratie")}>Registratie</a></li>
                <li><a href={page("registratie/vakman")}>Inschrijven als vakmens — gepauzeerd</a></li>
                <li><a href={page("registratie/werkzoekende")}>Inschrijven als werkzoekende — gepauzeerd</a></li>
                <li><a href={page("registratie/opdrachtgever")}>Inschrijven als opdrachtgever — gepauzeerd</a></li>
                <li><a href={page("inloggen")}>Inloggen</a></li>
              </ul>
            </nav>

            <nav className="site-footer__column" aria-label="Informatie en juridische pagina's">
              <h2>Informatie &amp; juridisch</h2>
              <ul>
                <li><a href={page("over-ons")}>Over WerkBijOns</a></li>
                <li><a href={page("tarieven")}>Tarieven</a></li>
                <li><a href={page("voorwaarden")}>Gebruiksvoorwaarden</a></li>
                <li><a href={page("privacy")}>Privacyverklaring</a></li>
                <li><a href={page("cookiebeleid")}>Cookiebeleid</a></li>
                <li><a href={page("impressum")}>Impressum</a></li>
              </ul>
            </nav>

            <div className="site-footer__column site-footer__contact">
              <h2>Contact</h2>
              <p>WerkBijOns heeft dezelfde beheerder als Szakmester.hu.</p>
              <p>Openbare contactgegevens zijn nog niet beschikbaar. Er is geen telefoonnummer, e-mailadres of contactformulier gepubliceerd.</p>
              <a className="site-footer__contact-link" href={page("contact")}>Bekijk de contactstatus <span aria-hidden="true">↗</span></a>
              <a className="site-footer__contact-link" href="https://www.szakmester.hu/#/kontakt" target="_blank" rel="noopener noreferrer">Contactpagina van onze gezamenlijke beheerder <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="site-footer__bottom">
            <a href={home}>© {new Date().getFullYear()} WerkBijOns.eu</a>
            <p>Een informatief platform in ontwikkeling voor Nederland.</p>
            <a href={page("impressum")}>Impressum</a>
          </div>
        </div>
      </footer>
    </>
  );
}