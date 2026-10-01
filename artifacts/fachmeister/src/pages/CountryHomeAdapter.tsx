import { useEffect } from "react";
import { Link } from "wouter";
import { CountryHome, type CountryHomeCopy, type CountryHomeProps } from "@workspace/country-platform";
import "@workspace/country-platform/styles.css";
import "@/country-parity.css";
import { useSeo } from "@/hooks/useSeo";
import { countryPath, type PublicCountry } from "@/lib/country-routes";
import { AustriaMap } from "@/components/home/AustriaMap";
import { GermanyMap } from "@/components/home/GermanyMap";
import { parentCategories } from "@/data/country-taxonomy";
import { groupCountryCategories } from "@/lib/country-category-content";
import { useCountryPublicFeed } from "@/hooks/useCountryPublicFeed";

type MarketCopy = {
  name: string;
  locale: string;
  hero: CountryHomeCopy;
  feedCopy: NonNullable<CountryHomeProps["publicFeeds"]>["copy"];
  audience: CountryHomeProps["audienceCards"];
  infos: CountryHomeProps["infoCards"];
};

const marketText: Record<PublicCountry, MarketCopy> = {
  at: {
    name: "Österreich", locale: "de-AT",
    feedCopy: {
      loading: "Länder-Feed wird geladen.",
      unavailable: "Der öffentliche Länder-Feed ist derzeit nicht verfügbar.",
      retry: "Feed erneut laden",
      profilesCount: "freigegebene Fachbetriebe und Gesuche",
      jobsCount: "freigegebene Aufträge und Jobangebote",
    },
    hero: {
      eyebrow: "Österreich entdecken", heading: "WO GEHT'S FÜR SIE LOS?",
       pauseTitle: "Neue Inserate und Registrierungen sind derzeit pausiert.",
      pauseDescription: "Karte, Gewerke und Informationsseiten bleiben verfügbar.",
      searchHeading: "Fünf Bereiche bei Fachmeister", introEyebrow: "Gute Arbeit beginnt mit Verständnis",
      introTitle: "Gute Arbeit beginnt mit dem richtigen Verständnis.",
       introDescription: "Ob Sie einen Fachbetrieb suchen oder selbst im Handwerk tätig sind: Hier finden Sie Gewerke und Informationen für Österreich. Neue Registrierungen und Einreichungen sind derzeit pausiert; freigegebene Inhalte werden im jeweiligen Länderbereich angezeigt.",
      workflowTitle: "So finden Sie sich zurecht",
      workflowSteps: [
        { title: "Gewerke entdecken", description: "Stöbern Sie durch den österreichischen Katalog mit lokal bezeichneten Gewerken." },
        { title: "Informationen lesen", description: "Erfahren Sie, wie die Bereiche der Plattform aufgebaut sind." },
         { title: "Status prüfen", description: "Neue Einreichungen und Registrierungen sind aktuell pausiert; freigegebene Inhalte bleiben im Länder-Feed sichtbar." },
      ],
      jobsTitle: "Jobbörse Österreich", jobsDescription: "Aufträge und Jobs in Österreich",
      jobsEmpty: "Derzeit sind keine öffentlichen Auftragsinserate freigeschaltet.",
      audienceTitle: "Drei Perspektiven, ein Treffpunkt", profilesTitle: "Für wen ist Fachmeister?",
       profilesEmpty: "Profile und öffentliche Einreichungen werden nur nach Prüfung und Freigabe im Länder-Feed angezeigt.",
      categoriesTitle: "Gewerke entdecken", categoriesDescription: "Der österreichische Gewerke-Katalog mit lokal bezeichneten Kategorien.",
      infoTitle: "Weitere Informationen",
    },
    audience: [
      { title: "Ich bin Fachkraft", description: "Das eigene Gewerk und die Leistungen vorstellen, sobald Einreichungen wieder möglich sind.", href: "/at/informationen", action: "Registrierung pausiert", image: "country-hero-carpenter.jpg" },
      { title: "Ich suche Arbeit", description: "Informationen für Arbeitssuchende in Österreich.", href: "/at/arbeitssuchende", action: "Einreichung pausiert", image: "country-hero-jobseeker.jpg" },
      { title: "Ich vergebe Aufträge", description: "Auftragsinformationen für Haushalte und Betriebe in Österreich.", href: "/at/auftraege", action: "Inserate pausiert", image: "country-hero-garden.jpg" },
    ],
    infos: [
      { title: "Über Fachmeister", description: "Hintergrund und Informationen zur Plattform.", href: "/at/ueber-uns", action: "Mehr erfahren" },
      { title: "Kontakt", description: "Kontaktinformationen für allgemeine Plattformfragen.", href: "/at/kontakt", action: "Kontaktseite" },
      { title: "Richtlinien", description: "Informationen zu Regeln und verantwortungsvoller Nutzung.", href: "/at/rechtliches", action: "Richtlinien lesen" },
    ],
  },
  de: {
    name: "Deutschland", locale: "de-DE",
    feedCopy: {
      loading: "Länder-Feed wird geladen.",
      unavailable: "Der öffentliche Länder-Feed ist derzeit nicht verfügbar.",
      retry: "Feed erneut laden",
      profilesCount: "freigegebene Fachbetriebe und Gesuche",
      jobsCount: "freigegebene Aufträge und Stellen",
    },
    hero: {
      eyebrow: "Deutschland entdecken", heading: "WO GEHT'S FÜR SIE LOS?",
       pauseTitle: "Neue Inserate und Registrierungen sind derzeit pausiert.",
      pauseDescription: "Karte, Gewerke und Informationsseiten bleiben verfügbar.",
      searchHeading: "Fünf Bereiche bei Fachmeister", introEyebrow: "Gute Arbeit beginnt mit Verständnis",
      introTitle: "Gute Arbeit beginnt mit dem richtigen Verständnis.",
       introDescription: "Ob Sie einen Fachbetrieb suchen oder selbst im Handwerk tätig sind: Hier finden Sie Gewerke und Informationen für Deutschland. Neue Registrierungen und Einreichungen sind derzeit pausiert; freigegebene Inhalte werden im jeweiligen Länderbereich angezeigt.",
      workflowTitle: "So finden Sie sich zurecht",
      workflowSteps: [
        { title: "Gewerke entdecken", description: "Stöbern Sie durch den deutschen Katalog mit lokal bezeichneten Gewerken." },
        { title: "Informationen lesen", description: "Erfahren Sie, wie die Bereiche der Plattform aufgebaut sind." },
         { title: "Status prüfen", description: "Neue Einreichungen und Registrierungen sind aktuell pausiert; freigegebene Inhalte bleiben im Länder-Feed sichtbar." },
      ],
      jobsTitle: "Jobbörse Deutschland", jobsDescription: "Aufträge und Stellen in Deutschland",
      jobsEmpty: "Derzeit sind keine öffentlichen Auftragsinserate freigeschaltet.",
      audienceTitle: "Drei Perspektiven, ein Treffpunkt", profilesTitle: "Für wen ist Fachmeister?",
       profilesEmpty: "Profile und öffentliche Einreichungen werden nur nach Prüfung und Freigabe im Länder-Feed angezeigt.",
      categoriesTitle: "Gewerke entdecken", categoriesDescription: "Der deutsche Gewerke-Katalog mit lokal bezeichneten Kategorien.",
      infoTitle: "Weitere Informationen",
    },
    audience: [
      { title: "Ich bin Fachkraft", description: "Das eigene Gewerk und die Leistungen vorstellen, sobald Einreichungen wieder möglich sind.", href: "/de/informationen", action: "Registrierung pausiert", image: "country-hero-carpenter.jpg" },
      { title: "Ich suche Arbeit", description: "Informationen für Arbeitssuchende in Deutschland.", href: "/de/arbeitssuchende", action: "Einreichung pausiert", image: "country-hero-jobseeker.jpg" },
      { title: "Ich vergebe Aufträge", description: "Auftragsinformationen für Haushalte und Betriebe in Deutschland.", href: "/de/auftraege", action: "Inserate pausiert", image: "country-hero-garden.jpg" },
    ],
    infos: [
      { title: "Über Fachmeister", description: "Hintergrund und Informationen zur Plattform.", href: "/de/ueber-uns", action: "Mehr erfahren" },
      { title: "Kontakt", description: "Kontaktinformationen für allgemeine Plattformfragen.", href: "/de/kontakt", action: "Kontaktseite" },
      { title: "Richtlinien", description: "Informationen zu Regeln und verantwortungsvoller Nutzung.", href: "/de/rechtliches", action: "Richtlinien lesen" },
    ],
  },
};

export function CountryHomeAdapter({ country }: { country: PublicCountry }) {
  const text = marketText[country];
  const masterFeed = useCountryPublicFeed(country, "masters");
  const workerFeed = useCountryPublicFeed(country, "workers");
  const jobFeed = useCountryPublicFeed(country, "jobs");
  useEffect(() => {
    document.documentElement.lang = text.locale;
    return () => { document.documentElement.lang = "de"; };
  }, [text.locale]);
  useSeo({
    title: `Gewerke und Informationen für ${text.name} — FACHMEISTER.EU`,
    description: `Der Fachmeister-Länderkatalog für ${text.name}. Neue Einreichungen und Registrierungen sind derzeit pausiert; freigegebene Inhalte bleiben sichtbar.`,
    canonical: `/${country}`,
  });
  const market = country === "at" ? "at" : "de";
  const categories = groupCountryCategories(parentCategories, country);
  const profileState = masterFeed.isLoading || workerFeed.isLoading
    ? "loading"
    : masterFeed.error || workerFeed.error ? "error" : "ready";
  const jobsState = jobFeed.isLoading ? "loading" : jobFeed.error ? "error" : "ready";
  const profilesTotal = masterFeed.total + workerFeed.total;
  const directions = [
    { title: "Fachbetriebssuche", eyebrow: "01 / Fachkräfte finden", description: `Gewerke und Fachbetriebssuche für ${text.name}. Neue Registrierungen sind derzeit pausiert.`, action: "Gewerke ansehen", href: countryPath(market, "/masters-search"), image: "country-hero-carpenter.jpg" },
    { title: country === "at" ? "Aufträge & Jobs" : "Aufträge & Stellen", eyebrow: "02 / Aufträge und Arbeit", description: "Die Jobbörse ist vorbereitet; neue Inserate und Einreichungen sind derzeit pausiert. Freigegebene Inhalte bleiben abrufbar.", action: "Zur Jobbörse", href: countryPath(market, "/jobs"), image: "country-hero-garden.jpg" },
    { title: "Arbeitssuchende", eyebrow: "03 / Für Arbeitssuchende", description: `Informationen für Arbeitssuchende in ${text.name}. Öffentliche Gesuche können derzeit nicht eingereicht werden.`, action: "Informationen ansehen", href: countryPath(market, "/worker-search"), image: "country-hero-jobseeker.jpg" },
    { title: "Meisteranzeigen", eyebrow: "04 / Für Fachbetriebe", description: "Die Informationsseite für Meisteranzeigen ist vorbereitet. Öffentliche Anzeigen können derzeit nicht eingereicht werden.", action: "Status ansehen", href: `/${market}/meisteranzeigen`, image: "country-hero-masters.jpg" },
    { title: "Webshop", eyebrow: "05 / Fachbedarf", description: "Der Fachmeister-Webshop ist noch nicht eröffnet. Es werden keine Produkte oder Preise angezeigt.", action: "Status ansehen", href: `/${market}/webshop`, image: "country-hero-shop.jpg" },
  ];
  const categoryCards = categories.slice(0, 6).map(group => ({
    title: group.label,
    description: `${group.items.length} Gewerke im Katalog für ${text.name}.`,
    href: countryPath(market, "/categories"), action: "Katalog öffnen",
  }));
  const stats = [
    { value: parentCategories.length, label: "Gewerke" }, { value: categories.length, label: "Gewerkegruppen" },
    { value: profileState === "loading" ? "…" : profileState === "error" ? "–" : profilesTotal, label: "Profile & Gesuche" },
    { value: jobsState === "loading" ? "…" : jobsState === "error" ? "–" : jobFeed.total, label: "Aufträge" },
  ];
  return <>
    <CountryHome
      brand="Fachmeister"
      countryName={text.name}
      copy={text.hero}
      directions={directions}
      introImage="country-hero-masters.jpg"
      profileImage="country-hero-masters.jpg"
      jobsHref={countryPath(market, "/jobs")}
      jobsAction="Status der Jobbörse"
      audienceCards={text.audience}
      categoryCards={categoryCards}
      infoCards={text.infos}
      statistics={stats}
      publicFeeds={{
        profiles: {
          state: profileState,
          total: profilesTotal,
          retry: () => { masterFeed.retry(); workerFeed.retry(); },
        },
        jobs: { state: jobsState, total: jobFeed.total, retry: jobFeed.retry },
        copy: text.feedCopy,
      }}
      promotionContent={{
        eyebrow: "Werbung und Angebote",
        title: `Informationen für ${text.name}`,
        description: "Derzeit gibt es keine bestätigten Werbeangebote oder veröffentlichten Aktionen. Hinweise zu Werbemöglichkeiten finden Sie auf der Länderseite.",
        status: "Zurzeit sind keine Angebote veröffentlicht.",
        image: "country-hero-masters.jpg",
        imageAlt: `Bildbeispiel aus dem Handwerk in ${text.name}`,
        href: countryPath(market, "/ads"),
        action: "Informationen ansehen",
      }}
      regionSlot={country === "at" ? <AustriaMap /> : <GermanyMap />}
      extraSections={<div className="country-retained-sections">
        <CountryGallery countryName={text.name} />
        <CountryPricingStatus country={market} countryName={text.name} />
        <section className="country-crosslink"><p>{country === "at" ? "Auch den deutschen Katalog ansehen?" : "Auch den österreichischen Katalog ansehen?"}</p><Link href={country === "at" ? "/de" : "/at"} className="editorial-link">{country === "at" ? "Deutschland" : "Österreich"} · Gewerke &amp; Status ↗</Link></section>
      </div>}
    />
    <InsuranceContact country={market} countryName={text.name} />
  </>;
}

function CountryGallery({ countryName }: { countryName: string }) {
  const illustrations = [
    { image: "country-hero-carpenter.jpg", label: "Holz- und Ausbauarbeiten" },
    { image: "country-hero-garden.jpg", label: "Arbeiten rund ums Haus" },
    { image: "country-hero-jobseeker.jpg", label: "Technische Gewerke" },
  ];
  return <section className="country-gallery" aria-labelledby="country-gallery-title">
    <div className="country-gallery__head"><div><span className="editorial-kicker">Referenzgalerie · {countryName}</span><h2 id="country-gallery-title">Arbeiten aus verschiedenen Gewerken</h2></div><p>Öffentliche Referenzarbeiten werden erst nach Prüfung und Freigabe angezeigt.</p></div>
    <div className="country-gallery__grid">{illustrations.map(item => <figure key={item.image}><img src={`${import.meta.env.BASE_URL}images/${item.image}`} alt={`${item.label} · Symbolbild, keine Kundenreferenz`} loading="lazy" /><figcaption>{item.label}</figcaption></figure>)}</div>
    <p className="country-gallery__note" role="status">Diese Bilder sind illustrative Bereichsmotive. Sie zeigen keine verifizierten Aufträge, Kundenbewertungen oder Fachprofile.</p>
  </section>;
}

function CountryPricingStatus({ country, countryName }: { country: PublicCountry; countryName: string }) {
  return <section className="country-pricing-status" aria-labelledby="country-pricing-title">
    <div><span className="editorial-kicker">Pakete und Preise · {countryName}</span><h2 id="country-pricing-title">Tarife werden zum Plattformstart bekanntgegeben.</h2><p>Für {countryName} sind derzeit keine bestätigten Paketpreise oder buchbaren Leistungen veröffentlicht.</p></div>
    <Link href={countryPath(country, "/ads")} className="editorial-link">Informationen zu Werbemöglichkeiten ↗</Link>
  </section>;
}

function InsuranceContact({ country, countryName }: { country: PublicCountry; countryName: string }) {
  const topics = ["Haus / Wohnung", "Vermögenswerte", "Kfz", "Drohne", "Lebensversicherung", "Krankenversicherung"];
  return <section className="country-insurance-note" aria-labelledby="insurance-status">
    <div className="country-insurance-note__copy">
      <span className="editorial-kicker">Versicherungsthemen · {countryName}</span>
      <h2 id="insurance-status">Versicherungsfragen für Handwerksbetriebe</h2>
      <p>Die folgenden Themen dienen der Orientierung und ersetzen keine individuelle Beratung. Eine Rückmeldung zu einem Kontaktwunsch kann nicht zugesichert werden.</p>
      <p className="country-insurance-paused" role="status"><strong>Kontaktfunktion derzeit pausiert.</strong> Das Formular ist nicht betriebsbereit; eingegebene Angaben werden nicht übermittelt.</p>
      <ul className="country-insurance-topics">{topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
      <Link href={countryPath(country, "/info")} className="editorial-link">Informationen zum Status ↗</Link>
    </div>
    <form className="country-insurance-form" onSubmit={event => event.preventDefault()}>
      <h3>Kontaktformular · pausiert</h3>
      <p>Die Anfragefunktion ist noch nicht betriebsbereit.</p>
      <label>Name<input name="name" autoComplete="name" minLength={2} required disabled /></label>
      <label>Telefon<input name="phone" type="tel" autoComplete="tel" minLength={6} required disabled /></label>
      <label>E-Mail (optional)<input name="email" type="email" autoComplete="email" disabled /></label>
      <button type="submit" disabled>Kontaktfunktion nicht verfügbar</button>
      <small>Keine Angaben werden gespeichert oder versendet. Leistungen und Konditionen sind nicht Bestandteil dieser Informationsseite.</small>
    </form>
  </section>;
}

export function Austria() { return <CountryHomeAdapter country="at" />; }
export function Germany() { return <CountryHomeAdapter country="de" />; }