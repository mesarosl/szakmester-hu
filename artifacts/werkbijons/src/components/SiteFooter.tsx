import { MapPin, Shield, Wrench } from "lucide-react";
import { ExpansionVote, SisterPlatforms } from "@/components/InternationalFooter";
import "./SiteFooter.css";

type SiteFooterProps = {
  home: string;
  page: (path: string) => string;
};

export function SiteFooter({ home, page }: SiteFooterProps) {
  return (
    <>
      <section className="editorial-insurance insurance" aria-labelledby="insurance-heading">
        <div className="editorial-shell insurance-grid">
          <div>
            <span className="insurance-label"><Shield size={17} aria-hidden="true" /> Verzekeringsinformatie</span>
            <h2 id="insurance-heading">Goed geïnformeerd verder.</h2>
            <p>Verzekeringen kunnen relevant zijn bij werkzaamheden en opdrachten. WerkBijOns geeft hier op dit moment geen verzekeringsadvies en bemiddelt niet in een verzekering.</p>
          </div>
          <div className="insurance-box">
            <strong>Geen aanbod of garantie</strong>
            <p>Er is momenteel geen verzekeringspartner, aanvraagformulier of concrete dekking beschikbaar via WerkBijOns. Raadpleeg voor persoonlijk advies een erkende adviseur.</p>
            <ul className="insurance-list">
              <li>Geen verzekeringsproducten te kiezen</li>
              <li>Geen offerteaanvragen via deze pagina</li>
              <li>Voorwaarden en dekking zijn afhankelijk van aanbieder</li>
            </ul>
          </div>
        </div>
      </section>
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
                <li><a href={page("werkzoekenden")}>Ik zoek werk</a></li>
                <li><a href={page("tips")}>Tips en informatie</a></li>
                <li><a href={page("advertenties")}>Advertenties</a></li>
                <li><a href={page("webshop")}>Webshop</a></li>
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
              <p>Openbare contactgegevens zijn nog niet beschikbaar. Er is geen telefoonnummer, e-mailadres of contactformulier gepubliceerd.</p>
              <a className="site-footer__contact-link" href={page("contact")}>Bekijk de contactstatus <span aria-hidden="true">↗</span></a>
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