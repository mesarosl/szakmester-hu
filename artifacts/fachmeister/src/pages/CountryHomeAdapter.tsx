import { useEffect, useMemo, useState } from "react";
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
import { CountryInsuranceInquiry } from "@/components/home/CountryInsuranceInquiry";
import { AustriaHomeHero } from "@/pages/AustriaHomeHero";
import { AustriaHomeFinder } from "@/pages/AustriaHomeFinder";
import { AT_STATE_PATHS } from "@/components/home/atData";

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
  { title: "Das Vorhaben beschreiben", description: "Nennen Sie Gewerk, Ort, Umfang und Termin. Bis zu fünf Fotos helfen, die Aufgabe zu verstehen." },
  { title: "Fachbetriebe im Umkreis benachrichtigen", description: "Passende freigegebene Fachbetriebe im Umkreis von 60 km werden über den Auftrag informiert." },
  { title: "24 Stunden Vorrang für Fachbetriebe", description: "In den ersten 24 Stunden haben Fachbetriebe Vorrang. Danach können sich auch Arbeitssuchende melden." },
  { title: "Interessenten vergleichen", description: "Prüfen Sie Erfahrung, Verfügbarkeit und Angebote. Sie entscheiden selbst, mit wem Sie Kontakt aufnehmen." },
  { title: "Landesweite Veröffentlichung selbst wählen", description: "Eine landesweite Veröffentlichung erfolgt nur, wenn der Auftraggeber dies ausdrücklich wählt." },
  { title: "Direkt und nachvollziehbar vereinbaren", description: "Stimmen Sie Umfang, Material, Termin und Vergütung direkt ab und halten Sie Änderungen schriftlich fest." },
];

const marketText: Record<PublicCountry, MarketCopy> = {
  at: {
    name: "Österreich", locale: "de-AT",
    feedCopy: {
      loading: "Länder-Feed wird geladen.",
      unavailable: "Die Einträge konnten nicht geladen werden. Bitte versuchen Sie es erneut.",
      retry: "Feed erneut laden",
      profilesCount: "freigegebene Fachbetriebe und Gesuche",
      jobsCount: "freigegebene Aufträge und Jobangebote",
    },
    hero: {
      eyebrow: "Österreich entdecken", heading: "WO GEHT'S FÜR SIE LOS?",
      pauseTitle: "Handwerk in Österreich finden.",
      pauseDescription: "Entdecken Sie Gewerke, regionale Fachbetriebe und praktische Orientierung.",
      infoMessages: ["Gewerke und Regionen entdecken.", "Passende Fachbetriebe in Österreich finden.", "Praktische Tipps für gute Arbeit lesen."],
      searchHeading: "Fünf Bereiche bei Fachmeister", newsTitle: "Neuigkeiten aus Österreich", newsEmpty: "Derzeit sind keine Neuigkeiten veröffentlicht.",
      introEyebrow: "Gute Arbeit beginnt mit Verständnis",
      introTitle: "Gute Arbeit beginnt mit dem richtigen Verständnis.",
        introDescription: "Ob Sie einen Fachbetrieb suchen oder selbst im Handwerk tätig sind: Finden Sie Gewerke, regionale Informationen und praktische Orientierung für Österreich.",
      workflowTitle: "So finden Sie sich zurecht",
      workflowSteps: [
        { title: "Gewerke entdecken", description: "Stöbern Sie durch den österreichischen Katalog mit lokal bezeichneten Gewerken." },
        { title: "Informationen lesen", description: "Erfahren Sie, wie die Bereiche der Plattform aufgebaut sind." },
          { title: "Direkt vergleichen", description: "Öffnen Sie die Suche und vergleichen Sie passende Betriebe und öffentlich gelistete Angebote." },
      ],
      jobsTitle: "Jobbörse Österreich", jobsDescription: "Aufträge und Jobs in Österreich",
      jobsEmpty: "Derzeit sind keine öffentlichen Auftragsinserate freigeschaltet.",
      audienceTitle: "Drei Perspektiven, ein Treffpunkt", profilesTitle: "Für wen ist Fachmeister?",
       profilesEmpty: "Öffentliche Profile erscheinen erst nach Prüfung und Freigabe.",
      categoriesTitle: "Gewerke entdecken", categoriesDescription: "Der österreichische Gewerke-Katalog mit lokal bezeichneten Kategorien.",
      infoTitle: "Weitere Informationen",
    },
    audience: [
      { title: "Ich bin Fachkraft", description: "Gewerke, Fachbetriebssuche und Informationen für Betriebe.", href: "/at/fachbetriebssuche", action: "Betriebe finden", image: "country-hero-carpenter.jpg" },
      { title: "Ich suche Arbeit", description: "Fachprofile, Bewerbungstipps und Werkzeuge für die Arbeitssuche.", href: "/at/arbeitssuchende", action: "Arbeitssuche öffnen", image: "country-hero-jobseeker.jpg" },
      { title: "Ich vergebe Aufträge", description: "Fachbetriebe und Aufträge für Haushalte und Betriebe in Österreich.", href: "/at/auftraege", action: "Aufträge ansehen", image: "country-hero-garden.jpg" },
    ],
    infos: [
      { title: "Über Fachmeister", description: "Hintergrund und Informationen zur Plattform.", href: "/at/ueber-uns", action: "Mehr erfahren" },
      { title: "Kontakt", description: "Kontaktinformationen für allgemeine Plattformfragen.", href: "/at/kontakt", action: "Kontaktseite" },
      { title: "Preise & Werbung", description: "Informationen zu Tarifen, Profilen und Werbemöglichkeiten.", href: "/at/werbung", action: "Preisübersicht" },
    ],
  },
  de: {
    name: "Deutschland", locale: "de-DE",
    feedCopy: {
      loading: "Länder-Feed wird geladen.",
      unavailable: "Die Einträge konnten nicht geladen werden. Bitte versuchen Sie es erneut.",
      retry: "Feed erneut laden",
      profilesCount: "freigegebene Fachbetriebe und Gesuche",
      jobsCount: "freigegebene Aufträge und Stellen",
    },
    hero: {
      eyebrow: "Deutschland entdecken", heading: "WO GEHT'S FÜR SIE LOS?",
       pauseTitle: "Handwerk in Deutschland finden.",
       pauseDescription: "Entdecken Sie Gewerke, regionale Fachbetriebe und praktische Orientierung.",
       infoMessages: ["Gewerke und Regionen entdecken.", "Passende Fachbetriebe in Deutschland finden.", "Praktische Tipps für gute Arbeit lesen."],
      searchHeading: "Fünf Bereiche bei Fachmeister", newsTitle: "Neuigkeiten aus Deutschland", newsEmpty: "Derzeit sind keine Neuigkeiten veröffentlicht.",
      introEyebrow: "Gute Arbeit beginnt mit Verständnis",
      introTitle: "Gute Arbeit beginnt mit dem richtigen Verständnis.",
        introDescription: "Ob Sie einen Fachbetrieb suchen oder selbst im Handwerk tätig sind: Finden Sie Gewerke, regionale Informationen und praktische Orientierung für Deutschland.",
      workflowTitle: "So finden Sie sich zurecht",
      workflowSteps: [
        { title: "Gewerke entdecken", description: "Stöbern Sie durch den deutschen Katalog mit lokal bezeichneten Gewerken." },
        { title: "Informationen lesen", description: "Erfahren Sie, wie die Bereiche der Plattform aufgebaut sind." },
          { title: "Direkt vergleichen", description: "Öffnen Sie die Suche und vergleichen Sie passende Betriebe und öffentlich gelistete Angebote." },
      ],
      jobsTitle: "Jobbörse Deutschland", jobsDescription: "Aufträge und Stellen in Deutschland",
      jobsEmpty: "Derzeit sind keine öffentlichen Auftragsinserate freigeschaltet.",
      audienceTitle: "Drei Perspektiven, ein Treffpunkt", profilesTitle: "Für wen ist Fachmeister?",
        profilesEmpty: "Öffentliche Profile erscheinen erst nach Prüfung und Freigabe.",
      categoriesTitle: "Gewerke entdecken", categoriesDescription: "Der deutsche Gewerke-Katalog mit lokal bezeichneten Kategorien.",
      infoTitle: "Weitere Informationen",
    },
    audience: [
      { title: "Ich bin Fachkraft", description: "Gewerke, Fachbetriebssuche und Informationen für Betriebe.", href: "/de/fachbetriebssuche", action: "Betriebe finden", image: "country-hero-carpenter.jpg" },
      { title: "Ich suche Arbeit", description: "Fachprofile, Bewerbungstipps und Werkzeuge für die Arbeitssuche.", href: "/de/arbeitssuchende", action: "Arbeitssuche öffnen", image: "country-hero-jobseeker.jpg" },
      { title: "Ich vergebe Aufträge", description: "Fachbetriebe und Aufträge für Haushalte und Betriebe in Deutschland.", href: "/de/auftraege", action: "Aufträge ansehen", image: "country-hero-garden.jpg" },
    ],
    infos: [
      { title: "Über Fachmeister", description: "Hintergrund und Informationen zur Plattform.", href: "/de/ueber-uns", action: "Mehr erfahren" },
      { title: "Kontakt", description: "Kontaktinformationen für allgemeine Plattformfragen.", href: "/de/kontakt", action: "Kontaktseite" },
      { title: "Preise & Werbung", description: "Informationen zu Tarifen, Profilen und Werbemöglichkeiten.", href: "/de/werbung", action: "Preisübersicht" },
    ],
  },
};

export function CountryHomeAdapter({ country }: { country: PublicCountry }) {
  const [, setHomeLocation] = useLocation();
  const homeSearch = useSearch();
  const requestedRegion = useMemo(() => new URLSearchParams(homeSearch).get("region"), [homeSearch]);
  const selectedRegion = useMemo(() => country === "at"
    ? AT_STATE_PATHS.find((state) => state.name === requestedRegion || state.id === requestedRegion)?.name ?? null
    : requestedRegion, [country, requestedRegion]);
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
    description: `Gewerke, Fachbetriebssuche, Aufträge und Arbeitsuchendenprofile für ${text.name}.`,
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
    if (country === "at") {
      const current = new URLSearchParams(homeSearch);
      const params = new URLSearchParams();
      const category = parentCategories.find((item) => String(item.id) === current.get("category"));
      const subcategory = category && childCategories.find((item) =>
        item.parentId === category.id && String(item.id) === current.get("subcategory"),
      );
      if (next) params.set("region", next);
      if (category) params.set("category", String(category.id));
      if (subcategory) params.set("subcategory", String(subcategory.id));
      setHomeLocation(`${root}${params.size ? `?${params}` : ""}`, { replace: true });
      return;
    }
    setHomeLocation(`${root}${next ? `?region=${encodeURIComponent(next)}` : ""}`);
  };
  const profileState = masterFeed.isLoading || workerFeed.isLoading
    ? "loading"
    : masterFeed.error || workerFeed.error ? "error" : "ready";
  const jobsState = jobFeed.isLoading ? "loading" : jobFeed.error ? "error" : "ready";
  const profilesTotal = masterFeed.total + workerFeed.total;
  const directions = [
    { title: "Fachbetriebssuche", eyebrow: "01 / Fachkräfte finden", description: `Gewerke und Fachbetriebe in ${text.name} finden und nach Region filtern.`, action: "Betriebe finden", href: countryPath(market, "/fachbetriebssuche"), image: "country-hero-carpenter.jpg" },
    { title: country === "at" ? "Aufträge & Jobs" : "Aufträge & Stellen", eyebrow: "02 / Aufträge und Arbeit", description: "Aufträge nach Gewerk und Einsatzgebiet durchsuchen.", action: "Aufträge ansehen", href: countryPath(market, "/auftraege"), image: "country-hero-garden.jpg" },
    { title: "Arbeitssuchende", eyebrow: "03 / Für Arbeitssuchende", description: `Profile, Bewerbungstipps und Werkzeuge für Arbeitssuchende in ${text.name}.`, action: "Arbeitssuche öffnen", href: countryPath(market, "/arbeitssuchende"), image: "country-hero-jobseeker.jpg" },
    { title: "Meisteranzeigen", eyebrow: "04 / Für Fachbetriebe", description: "Eigene Fachbetriebsanzeigen verwalten und nach Gewerk filtern.", action: "Anzeigen verwalten", href: `/${market}/meisteranzeigen`, image: "country-hero-masters.jpg" },
    { title: "Online-Marktplatz und Vermietung", eyebrow: "05 / Fachbedarf", description: "Produkte und Mietbedarf für das Handwerk entdecken.", action: "Marktplatz öffnen", href: `/${market}/webshop`, image: "country-hero-shop.jpg" },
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
    <aside className={`managed-banner-slot country-ad-slot country-ad-slot--${slot}`} data-banner-studio-live="" data-slot-number={slot === "top" ? "1" : slot === "middle" ? "2" : "3"} aria-label="Werbefläche" />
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
    catalogueOnly={country === "at"}
  />;
  const homeRegionSlot = country === "at"
    ? <>
        <AustriaHomeFinder selectedRegion={selectedRegion} onRegionSelect={onRegionSelect} />
        <div className="at-home-category-browser">{categoryMapAndBrowse}</div>
      </>
    : categoryMapAndBrowse;
  const countryHome = <CountryHome
    brand="Fachmeister"
    countryName={text.name}
    copy={{ ...text.hero, workflowTitle: "So funktioniert die Jobbörse", workflowSteps: jobGuideSteps }}
    showInfoStrip={false}
    workflowLabels={{ previous: "Vorheriger Schritt", next: "Nächster Schritt", illustration: "Illustration – kein öffentliches Profil" }}
    directions={country === "at" ? directions.slice(0, 1) : directions}
    introImage="country-hero-masters.jpg"
    profileImage="country-hero-masters.jpg"
    jobsHref={countryPath(market, "/jobs")}
    jobsAction="Aufträge ansehen"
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
      eyebrow: "Profi · Geschenkaktion",
      title: `Profi-Geschenkpaket für ${text.name}`,
      description: `Je Land sind 600 Profi-Geschenkaktivierungen vorgesehen. Das Paket läuft sechs Monate ab Aktivierung; auf das Kontingent wird erst bei tatsächlicher Aktivierung angerechnet. Prüfung und zunächst privater Status gelten vor einer öffentlichen Freigabe.`,
      status: "600 je Land · sechs Monate · Kontingent zählt erst bei Aktivierung.",
      image: "country-hero-masters.jpg",
      imageAlt: `Bildbeispiel aus dem Handwerk in ${text.name}`,
      href: countryPath(market, "/ads"),
      action: "Aktion und Pakete ansehen",
    }}
    regionSlot={homeRegionSlot}
    topBanner={bannerSlot("top")}
    middleBanner={<>{bannerSlot("middle")}<CountryHomeTips country={market} countryName={text.name} />{categoryShowcase}</>}
    extraSections={<>
      <CountryVisibilityNotice countryName={text.name} />
      <CountryReferralNotice country={market} countryName={text.name} />
      {bannerSlot("footer")}
      <InsuranceContact country={market} countryName={text.name} />
    </>}
    guideLinks={[
      { label: "Gewerke entdecken", href: countryPath(market, "/categories") },
      { label: "Tipps & Tricks", href: countryPath(market, "/tips") },
    ]}
    reassuranceCards={[
      { title: "Klare Länderzuordnung", description: `Inhalte für ${text.name} bleiben vom anderen Markt getrennt.` },
      { title: "Prüfung vor Freigabe", description: "Öffentlich gelistete Fachprofile und Anzeigen benötigen Prüfung und Freigabe." },
    { title: "Privat bis zur Freigabe", description: "Profile und Anzeigen bleiben privat, bis die Prüfung abgeschlossen ist." },
    ]}
  />;
  return country === "at"
    ? <div className="at-home-parity">
        <AustriaHomeHero heading={text.hero.heading} />
        {countryHome}
      </div>
    : countryHome;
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
  const [selectedTopic, setSelectedTopic] = useState(topics[0].label);
  const checklists: Record<string, string[]> = {
    "Haus / Wohnung": ["Prüfen, ob Betriebs- und Privatnutzung abgedeckt sind.", "Selbstbehalt und Ausschlüsse im Vertrag vergleichen.", "Schäden und Fristen nachvollziehbar dokumentieren."],
    Vermögenswerte: ["Werkzeuge, Maschinen und Lagerbestand vollständig auflisten.", "Außenlagerung, Transport und Diebstahlbedingungen prüfen.", "Versicherungssummen regelmäßig an den Bestand anpassen."],
    Kfz: ["Fahrzeugnutzung und berufliche Fahrten korrekt angeben.", "Deckungsumfang, Selbstbehalt und Schutzbrief vergleichen.", "Bei mehreren Fahrzeugen mögliche Flottenkonditionen erfragen."],
    Drohne: ["Einsatzgebiet und gewerbliche Nutzung beim Anbieter angeben.", "Haftpflichtanforderungen für den Einsatzort prüfen.", "Registrierungs- und Kennzeichnungspflichten beachten."],
    Lebensversicherung: ["Zweck, Laufzeit und begünstigte Personen festlegen.", "Kosten und Bedingungen verständlich erklären lassen.", "Angebote nicht nur nach Monatsbeitrag vergleichen."],
    Krankenversicherung: ["Leistungsumfang, Wartezeiten und Erstattungsregeln prüfen.", "Berufliche Anforderungen und bestehende Absicherung berücksichtigen.", "Vor Abschluss eine zugelassene Beratung einholen."],
  };
  const steps = [
    { number: "01", title: "Risiko einordnen", text: "Notieren Sie, was abgesichert werden soll und welche Tätigkeit damit verbunden ist." },
    { number: "02", title: "Verträge vergleichen", text: "Lesen Sie Leistungsumfang, Ausschlüsse, Selbstbehalt und Laufzeit." },
    { number: "03", title: "Beratung prüfen", text: `Wenden Sie sich bei Bedarf an eine für ${countryName} zugelassene Beratung.` },
  ];
  return <section className="country-insurance-note" aria-labelledby="insurance-status">
    <div className="country-insurance-note__copy">
      <span className="country-insurance-kicker"><Shield size={16} aria-hidden="true" /> Orientierung · {countryName}</span>
      <h2 id="insurance-status">Versicherung im Betrieb gut vergleichen</h2>
      <p>Eine kurze Prüfliste für Gespräche mit einer zugelassenen Beratung — ohne Produktwerbung oder ungeprüfte Deckungsversprechen.</p>
      <div className="country-insurance-steps">{steps.map(step => <div className="country-insurance-step" key={step.number}>
        <span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div>
      </div>)}</div>
    </div>
    <div className="country-insurance-form">
      <h3>Checkliste nach Thema</h3>
      <label htmlFor="insurance-topic">Worum geht es?</label>
      <select id="insurance-topic" value={selectedTopic} onChange={event => setSelectedTopic(event.target.value)}>
        {topics.map(topic => <option key={topic.label}>{topic.label}</option>)}
      </select>
      <ul aria-live="polite">{checklists[selectedTopic].map(item => <li key={item}>{item}</li>)}</ul>
      <small>Allgemeine Orientierung, keine Versicherungs- oder Rechtsberatung.</small>
      <Link href={countryPath(country, "/contact")} className="country-insurance-contact">Frage an Fachmeister ↗</Link>
      <CountryInsuranceInquiry key={country} country={country} topic={selectedTopic} onTopicChange={setSelectedTopic} />
    </div>
  </section>;
}

function CountryVisibilityNotice({ countryName }: { countryName: string }) {
  return <section className="country-home-visibility" aria-labelledby="country-home-visibility-title">
    <span className="country-insurance-kicker">Öffentlichkeit &amp; Freigabe · {countryName}</span>
    <h2 id="country-home-visibility-title">Privat starten. Geprüft sichtbar werden.</h2>
    <p>Öffentliche Fachprofile und Anzeigen folgen einem Prüfprozess. Veröffentlicht werden nur freigegebene Inhalte für den jeweiligen Markt.</p>
    <div><span>01 / Persönliche Daten schützen</span><span>02 / Prüfung vor Veröffentlichung</span><span>03 / Länder getrennt führen</span></div>
  </section>;
}

function CountryReferralNotice({ country, countryName }: { country: PublicCountry; countryName: string }) {
  const [copied, setCopied] = useState(false);
  const referralUrl = typeof window === "undefined" ? countryPath(country, "/fachbetriebssuche") : `${window.location.origin}${countryPath(country, "/fachbetriebssuche")}`;
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Fachbetriebe in ${countryName}`, url: referralUrl });
      else { await navigator.clipboard.writeText(referralUrl); setCopied(true); }
    } catch { setCopied(false); }
  };
  return <section className="country-home-referral" aria-labelledby="country-home-referral-title">
    <div><span className="editorial-kicker">Fachbetriebe empfehlen</span><h2 id="country-home-referral-title">Einen Betrieb weiterempfehlen.</h2><p>Teilen Sie die regionale Suche mit Kolleginnen, Kunden oder Auftraggebern. Es werden dabei keine persönlichen Daten erhoben.</p></div>
    <div className="country-home-referral__share"><button type="button" onClick={share}>{copied ? "Link kopiert" : "Suche teilen"}</button><a href={referralUrl}>{referralUrl}</a></div>
     <div key={country} data-community-suggestions="" aria-label="Fachbetrieb oder fehlendes Gewerk empfehlen" />
  </section>;
}

function CountryHomeTips({ country, countryName }: { country: PublicCountry; countryName: string }) {
  return <section className="country-home-tips" aria-labelledby="country-home-tips-title">
    <div><span className="editorial-kicker">Orientierung · {countryName}</span><h2 id="country-home-tips-title">Tipps &amp; Tricks für gute Planung.</h2><p>Praktische Hinweise zu Planung, Angebotsvergleich, Privatsphäre und sicherer Zusammenarbeit im Handwerk.</p></div>
    <Link href={countryPath(country, "/tips")}>Tipps &amp; Tricks ansehen ↗</Link>
  </section>;
}

export function Austria() { return <CountryHomeAdapter country="at" />; }
export function Germany() { return <CountryHomeAdapter country="de" />; }