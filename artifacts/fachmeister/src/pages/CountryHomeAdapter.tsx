import { useEffect, useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { CountryHome, type CountryHomeCopy } from "@workspace/country-platform";
import "@workspace/country-platform/styles.css";
import "@/country-parity.css";
import { useSeo } from "@/hooks/useSeo";
import { countryPath, type PublicCountry } from "@/lib/country-routes";
import { Car, HeartHandshake, Home as House, Shield, Star, TrendingUp } from "lucide-react";
import { AustriaMap } from "@/components/home/AustriaMap";
import { GermanyMap } from "@/components/home/GermanyMap";
import { childCategories, parentCategories } from "@/data/country-taxonomy";
import { getCountryCategoryLocalization, getCountryParentGroupId, groupCountryCategories } from "@/lib/country-category-content";
import { useCountryPublicFeed } from "@/hooks/useCountryPublicFeed";
import { parentPathSlug, childPathSlug } from "@/pages/CountryPublicPages";
import { FachHomeCategoryBrowser } from "@/pages/FachHomeCategoryBrowser";

type MarketCopy = {
  name: string;
  locale: string;
  hero: CountryHomeCopy;
  feedCopy: {
    loading: string;
    unavailable: string;
    retry: string;
    profilesCount: string;
    jobsCount: string;
  };
  audience: { title: string; description: string; href: string; action: string; image: string }[];
  infos: { title: string; description: string; href: string; action: string }[];
};

const jobGuideSteps: CountryHomeCopy["workflowSteps"] = [
  { title: "Aufträge veröffentlichen – der geplante Ablauf", description: "Die folgenden Schritte erklären das geplante Verfahren. Neue Registrierungen, Aufträge und Angebote sind derzeit pausiert." },
  { title: "Das Vorhaben beschreiben", description: "Gewerk, Ort und Aufgabe angeben. Die genaue Anschrift bleibt geschützt; neue Einreichungen sind derzeit nicht möglich." },
  { title: "Zuerst die Fachbetriebe vor Ort erreichen", description: "Passende Fachbetriebe könnten anhand von Gewerk und Einsatzgebiet benachrichtigt werden. Der öffentliche Versand ist derzeit pausiert." },
  { title: "Selbst über Angebote entscheiden", description: "Angebote vergleichen und die Details mit dem ausgewählten Fachbetrieb vereinbaren. Kein unpassendes Angebot muss angenommen werden." },
  { title: "Bei Bedarf einen größeren Kreis erreichen", description: "Eine spätere Erweiterung ist nur ohne angenommenes passendes Angebot vorgesehen. Der öffentliche Ablauf ist noch nicht freigeschaltet." },
  { title: "Die eigenen Kontaktdaten schützen", description: "Nur freigegebene Kontaktmöglichkeiten würden geteilt. Die genaue Anschrift bleibt privat; diese Darstellung ist kein aktives Auftragsformular." },
];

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
      infoMessages: ["Gewerke und die Karte Österreichs entdecken.", "Tipps und Informationen rund um gute Arbeit.", "Neue Registrierungen und Inserate sind derzeit pausiert."],
      searchHeading: "Fünf Bereiche bei Fachmeister", newsTitle: "Neuigkeiten aus Österreich", newsEmpty: "Derzeit sind keine Neuigkeiten veröffentlicht.",
      introEyebrow: "Gute Arbeit beginnt mit Verständnis",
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
      { title: "Preise & Werbung", description: "Tarifstruktur und Werbemöglichkeiten; derzeit nicht buchbar.", href: "/at/werbung", action: "Preisübersicht" },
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
      infoMessages: ["Gewerke und die Karte Deutschlands entdecken.", "Tipps und Informationen rund um gute Arbeit.", "Neue Registrierungen und Inserate sind derzeit pausiert."],
      searchHeading: "Fünf Bereiche bei Fachmeister", newsTitle: "Neuigkeiten aus Deutschland", newsEmpty: "Derzeit sind keine Neuigkeiten veröffentlicht.",
      introEyebrow: "Gute Arbeit beginnt mit Verständnis",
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
      { title: "Preise & Werbung", description: "Tarifstruktur und Werbemöglichkeiten; derzeit nicht buchbar.", href: "/de/werbung", action: "Preisübersicht" },
    ],
  },
};

export function CountryHomeAdapter({ country }: { country: PublicCountry }) {
  const [, setHomeLocation] = useLocation();
  const homeSearch = useSearch();
  const selectedRegion = useMemo(() => new URLSearchParams(homeSearch).get("region"), [homeSearch]);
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
  const homeGroups = categories.map((group) => ({ id: group.id, label: group.label, count: group.items.length }));
  const categoryEntries = parentCategories.map((parent) => {
    const parentSlug = parentPathSlug(parent, country);
    return {
      id: parent.id,
      name: parent[country],
      groupId: getCountryParentGroupId(parent.id),
      href: countryPath(country, `/categories/${parentSlug}`),
      shortDescription: getCountryCategoryLocalization(country, "parents", parent.id)?.shortDescription,
      children: childCategories.filter((child) => child.parentId === parent.id).map((child) => ({
        id: child.id,
        name: child[country],
        href: countryPath(country, `/categories/${parentSlug}/${childPathSlug(child, country)}`),
        shortDescription: getCountryCategoryLocalization(country, "children", child.id)?.shortDescription,
      })),
    };
  });
  const onRegionSelect = (region: string) => {
    const next = selectedRegion === region ? null : region;
    const root = countryPath(country, "/");
    setHomeLocation(`${root}${next ? `?region=${encodeURIComponent(next)}` : ""}`);
  };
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
    { title: "Online-Marktplatz und Vermietung", eyebrow: "05 / Fachbedarf", description: "Der Fachmeister-Bereich für Produkte und Vermietung ist noch nicht eröffnet. Es werden keine Produkte oder Preise angezeigt.", action: "Status ansehen", href: `/${market}/webshop`, image: "country-hero-shop.jpg" },
  ];
  const categoryCards = categories.slice(0, 3).map(group => ({
    title: group.label,
    description: `${group.items.length} Gewerke im Katalog für ${text.name}.`,
    href: countryPath(market, "/categories"), action: "Katalog öffnen",
  }));
  const stats = [
    { value: parentCategories.length, label: "Gewerke" }, { value: categories.length, label: "Gewerkegruppen" },
    { value: profileState === "loading" ? "…" : profileState === "error" ? "–" : profilesTotal, label: "Profile & Gesuche" },
    { value: jobsState === "loading" ? "…" : jobsState === "error" ? "–" : jobFeed.total, label: "Aufträge" },
  ];
  const leadCategoryGroup = categories[0];
  const categoryShowcase = (
    <section className="country-category-showcase" aria-labelledby="country-category-showcase-title">
      <img src={`${import.meta.env.BASE_URL}images/country-hero-masters.jpg`} alt="" loading="lazy" />
      <div className="country-category-showcase__copy">
        <span className="editorial-kicker">Fachmeister · Gewerke</span>
        <h2 id="country-category-showcase-title">Gewerke für {text.name} entdecken</h2>
        <p>Der geprüfte Katalog bündelt 142 Gewerke in drei Gruppen. Entdecken Sie Fachbereiche und regionale Beschreibungen für Ihren Markt.</p>
        {leadCategoryGroup && <p className="country-category-showcase__group">{leadCategoryGroup.label} · {leadCategoryGroup.items.length} Gewerke</p>}
        <Link href={countryPath(market, "/categories")} className="country-category-showcase__link">Zum Gewerke-Katalog ↗</Link>
      </div>
    </section>
  );
  const bannerSlot = (slot: "top" | "middle" | "footer") => (
    <aside className={`country-ad-slot country-ad-slot--${slot}`} aria-label="Werbefläche">
      <span>Anzeige</span>
    </aside>
  );
  const regionMap = country === "at"
    ? <AustriaMap selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} mapOnly />
    : <GermanyMap selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} mapOnly />;
  const mastersHref = countryPath(country, `/masters-search${selectedRegion ? `?region=${encodeURIComponent(selectedRegion)}` : ""}`);
  const categoryMapAndBrowse = <FachHomeCategoryBrowser
    country={country}
    countryName={text.name}
    groups={homeGroups}
    categories={categoryEntries}
    map={regionMap}
    selectedRegion={selectedRegion}
    mastersHref={mastersHref}
    indexHref={countryPath(country, "/categories")}
    onRegionSelect={onRegionSelect}
    compact
  />;
  return <CountryHome
    brand="Fachmeister"
    countryName={text.name}
    copy={{ ...text.hero, workflowTitle: "So funktioniert die Jobbörse", workflowSteps: jobGuideSteps }}
    showInfoStrip={false}
    workflowLabels={{ previous: "Vorheriger Schritt", next: "Nächster Schritt", illustration: "Illustration – kein öffentliches Profil" }}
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
    regionSlot={categoryMapAndBrowse}
    topBanner={bannerSlot("top")}
    middleBanner={<>{bannerSlot("middle")}<CountryHomeTips country={market} countryName={text.name} />{categoryShowcase}</>}
    extraSections={<>
      <CountryVisibilityNotice countryName={text.name} />
      <CountryReferralNotice countryName={text.name} />
      {bannerSlot("footer")}
      <InsuranceContact country={market} countryName={text.name} />
    </>}
    guideLinks={[
      { label: "Gewerke entdecken", href: countryPath(market, "/categories") },
      { label: "Tipps & Tricks", href: countryPath(market, "/tips") },
    ]}
    reassuranceCards={[
      { title: "Klare Länderzuordnung", description: `Inhalte für ${text.name} bleiben vom anderen Markt getrennt.` },
      { title: "Prüfung vor Freigabe", description: "Es erscheinen keine ungeprüften Inserate oder Beispielprofile." },
      { title: "Pausenstatus sichtbar", description: "Registrierungen und neue Einreichungen sind als pausiert gekennzeichnet." },
    ]}
  />;
}

function InsuranceContact({ country, countryName }: { country: PublicCountry; countryName: string }) {
  const topics = [
    { Icon: House, label: "Haus / Wohnung" },
    { Icon: Shield, label: "Vermögenswerte" },
    { Icon: Car, label: "Kfz" },
    { Icon: TrendingUp, label: "Drohne" },
    { Icon: HeartHandshake, label: "Lebensversicherung" },
    { Icon: Star, label: "Krankenversicherung" },
  ];
  const steps = [
    { number: "01", title: "Thema auswählen", text: "Wählen Sie den Bereich, zu dem Sie sich informieren möchten." },
    { number: "02", title: "Ansprechpartner finden", text: "Für diesen Markt ist derzeit kein bestätigter Versicherungspartner hinterlegt." },
    { number: "03", title: "Individuell beraten lassen", text: "Bitte wenden Sie sich an einen selbst gewählten, örtlich zugelassenen Versicherungsberater." },
  ];
  return <section className="country-insurance-note" aria-labelledby="insurance-status">
    <div className="country-insurance-note__copy">
      <span className="country-insurance-kicker"><Shield size={16} aria-hidden="true" /> Versicherung · {countryName}</span>
      <h2 id="insurance-status">Versicherungsschutz für Handwerksbetriebe</h2>
      <p>Informationen zu möglichen Versicherungsthemen. Diese Übersicht ist keine Versicherungsberatung und stellt kein Angebot für den lokalen Markt dar.</p>
      <div className="country-insurance-steps">{steps.map(step => <div className="country-insurance-step" key={step.number}>
        <span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div>
      </div>)}</div>
      <div className="country-insurance-topics">{topics.map(({ Icon, label }) => <span key={label}><Icon size={15} aria-hidden="true" />{label}</span>)}</div>
    </div>
    <form className="country-insurance-form" aria-label={`Versicherungsinformation ${countryName}`}>
      <h3>Versicherungspartner</h3>
      <p>Für {countryName} ist derzeit kein lokaler Versicherungspartner bestätigt. Eine Anfrage ist nicht möglich.</p>
      <label>Vollständiger Name<input type="text" disabled placeholder="Derzeit nicht verfügbar" /></label>
      <label>Telefonnummer<input type="tel" disabled placeholder="Derzeit nicht verfügbar" /></label>
      <label>E-Mail (optional)<input type="email" disabled placeholder="Derzeit nicht verfügbar" /></label>
      <label>Versicherungsthema<select disabled defaultValue="Haus / Wohnung">{topics.map(topic => <option key={topic.label}>{topic.label}</option>)}</select></label>
      <label className="country-insurance-consent"><input type="checkbox" disabled /><span>Einwilligung zur Kontaktaufnahme · derzeit nicht verfügbar</span></label>
      <button type="button" disabled>Keine Anfrage möglich</button>
      <small>Es werden keine personenbezogenen Daten erhoben oder weitergegeben. Eine lokale Versicherungsleistung oder Deckung wird nicht zugesichert.</small>
      <Link href={countryPath(country, "/contact")} className="country-insurance-contact">Allgemeine Plattformfragen ↗</Link>
    </form>
  </section>;
}

function CountryVisibilityNotice({ countryName }: { countryName: string }) {
  return <section className="country-home-visibility" aria-labelledby="country-home-visibility-title">
    <span className="country-insurance-kicker">Öffentlichkeit &amp; Freigabe · {countryName}</span>
    <h2 id="country-home-visibility-title">Nur freigegebene Inhalte werden öffentlich.</h2>
    <p>Neue Profile, Inserate und Registrierungen sind derzeit pausiert. Dieser Länderbereich zeigt ausschließlich Inhalte, die für den jeweiligen Markt geprüft und freigegeben wurden.</p>
    <div><span>01 / Keine Demo-Profile</span><span>02 / Freigabe vor Veröffentlichung</span><span>03 / Länderfeed getrennt geführt</span></div>
  </section>;
}

function CountryReferralNotice({ countryName }: { countryName: string }) {
  return <section className="country-home-referral" aria-labelledby="country-home-referral-title">
    <div><span className="editorial-kicker">Fachbetriebe empfehlen</span><h2 id="country-home-referral-title">Kennen Sie einen guten Fachbetrieb?</h2><p>Empfehlungen und neue Registrierungen werden in {countryName} derzeit nicht entgegengenommen. Der Bereich bleibt bis zur Freigabe geschlossen.</p></div>
    <form aria-label={`Empfehlungsformular für ${countryName}`} onSubmit={event => event.preventDefault()}>
      <label>Kontakt-E-Mail<input type="email" disabled placeholder="Derzeit nicht verfügbar" /></label>
      <label className="country-home-referral__consent"><input type="checkbox" disabled />Einwilligung zur einmaligen Kontaktaufnahme</label>
      <button type="button" disabled>Empfehlungen pausiert</button>
      <small>Es werden keine Kontaktdaten erhoben oder weitergeleitet.</small>
    </form>
  </section>;
}

function CountryHomeTips({ country, countryName }: { country: PublicCountry; countryName: string }) {
  return <section className="country-home-tips" aria-labelledby="country-home-tips-title">
    <div><span className="editorial-kicker">Orientierung · {countryName}</span><h2 id="country-home-tips-title">Tipps &amp; Tricks für gute Planung.</h2><p>Wissenswertes rund um Handwerk, Aufträge und die Vorbereitung Ihres Vorhabens. Neue Fachbeiträge werden veröffentlicht, sobald geprüfte Inhalte für diesen Markt vorliegen.</p></div>
    <Link href={countryPath(country, "/tips")}>Tipps &amp; Tricks ansehen ↗</Link>
  </section>;
}

export function Austria() { return <CountryHomeAdapter country="at" />; }
export function Germany() { return <CountryHomeAdapter country="de" />; }