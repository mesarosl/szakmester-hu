import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowRight, BookOpen, BriefcaseBusiness, CircleAlert, MapPin, RefreshCw, Search, ShieldCheck, Wrench } from "lucide-react";
import { useCountryPublicFeed, type CountryFeedType, type SafeCountryListing } from "@/hooks/useCountryPublicFeed";
import { useSeo } from "@/hooks/useSeo";
import { parentCategories } from "@/data/country-taxonomy";
import { groupCountryCategories } from "@/lib/country-category-content";
import { countryPath } from "@/lib/country-routes";
import { ALL_BUNDESLAENDER } from "@/lib/de-at-settlements";
import "./at-source-public-pages.css";

const countyNames = ALL_BUNDESLAENDER.map(({ bundesland }) => bundesland);
const groups = groupCountryCategories(parentCategories, "at");

function categorySlug(label: string, id: number) {
  const readable = label.toLocaleLowerCase("de")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${readable || "gewerk"}--${id}`;
}

function SourceMasthead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="at-source-masthead">
      <div className="at-source-page__shell">
        <p className="at-source-masthead__eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="at-source-masthead__intro">{intro}</p>
      </div>
    </header>
  );
}

function FeedStatus({ type, loading, error, retry, empty }: {
  type: CountryFeedType;
  loading: boolean;
  error: string | null;
  retry: () => void;
  empty: boolean;
}) {
  if (loading) {
    return <div className="at-source-feed-state" role="status" aria-label="Einträge werden geladen"><span /><span /><span /></div>;
  }
  if (error) {
    return <div className="at-source-feed-message" role="alert">
      <CircleAlert aria-hidden="true" />
      <div><h2>Die Einträge konnten nicht geladen werden.</h2><p>{error}</p></div>
      <button type="button" onClick={retry}><RefreshCw aria-hidden="true" /> Erneut versuchen</button>
    </div>;
  }
  if (empty) {
    const message = type === "jobs"
      ? "Derzeit sind keine öffentlichen Aufträge im österreichischen Kunden-Auftragsfeed eingetragen."
      : type === "workers"
        ? "Derzeit sind keine freigegebenen öffentlichen Arbeitssuchenden-Profile eingetragen."
        : "Derzeit sind keine freigegebenen öffentlichen Fachbetriebsanzeigen eingetragen.";
    return <div className="at-source-empty" role="status"><span>0</span><p>{message}</p></div>;
  }
  return null;
}

function ListingCard({ item, kind }: { item: SafeCountryListing; kind: CountryFeedType }) {
  const meta = [item.category, item.subcategory, item.city, item.county].filter(Boolean);
  return (
    <article className="at-source-listing" data-country="AT">
      <div className="at-source-listing__top">
        <span>{kind === "jobs" ? "Auftrag" : kind === "workers" ? "Arbeitssuche" : "Fachbetrieb"}</span>
        {item.workType && <span>{item.workType}</span>}
      </div>
      <h2>{item.title}</h2>
      {meta.length > 0 && <p className="at-source-listing__meta"><MapPin aria-hidden="true" />{meta.join(" · ")}</p>}
      {item.summary && <p className="at-source-listing__summary">{item.summary}</p>}
      {item.skills.length > 0 && <ul className="at-source-listing__skills">{item.skills.slice(0, 6).map((skill) => <li key={skill}>{skill}</li>)}</ul>}
      <div className="at-source-listing__foot">
        <span><ShieldCheck aria-hidden="true" /> Freigegebene öffentliche Angaben</span>
        <Link href={countryPath("at", kind === "jobs" ? "/auftraege" : kind === "workers" ? "/arbeitssuchende" : "/fachbetriebssuche")}>
          Zur Übersicht <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className="at-source-search">
    <Search aria-hidden="true" />
    <span className="sr-only">Suchen</span>
    <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type="search" />
  </label>;
}

export function AtSourceCategoryPage() {
  const params = useParams<{ slug?: string }>();
  const [search, setSearch] = useState("");
  const category = params.slug
    ? parentCategories.find((item) => categorySlug(item.at, item.id) === params.slug || item.slug === params.slug)
    : undefined;
  useSeo({
    title: category ? `${category.at} – Gewerke | Fachmeister Österreich` : "Gewerke entdecken | Fachmeister Österreich",
    description: category ? `Informationen und passende Fachbetriebe für ${category.at} in Österreich.` : "Der österreichische Gewerke-Katalog mit freigegebenen Bezeichnungen und IDs.",
    canonical: category ? `/at/gewerke/${categorySlug(category.at, category.id)}` : "/at/gewerke",
  });
  const filteredGroups = useMemo(() => groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => !search || item.at.toLocaleLowerCase("de-AT").includes(search.toLocaleLowerCase("de-AT"))),
  })).filter((group) => group.items.length > 0), [search]);

  return (
    <main className="at-source-page">
      <SourceMasthead
        eyebrow="Gewerke · Österreich"
        title={category?.at ?? "Gewerke entdecken."}
        intro={category ? `Finden Sie Informationen und passende Fachbetriebe für ${category.at}.` : "Stöbern Sie durch die österreichischen Gewerke und wählen Sie den passenden Bereich."}
      />
      <div className="at-source-page__shell at-source-category-layout">
        {category ? (
          <section className="at-source-category-detail">
            <p className="at-source-page__kicker">Gewerk · Österreich</p>
            <h2>{category.at}</h2>
            <p>Wählen Sie Ihr Bundesland und suchen Sie nach einem passenden Fachbetrieb. Öffentlich sichtbare Anzeigen erscheinen erst nach Freigabe.</p>
            <Link href={countryPath("at", "/fachbetriebssuche")} className="at-source-primary-link">Fachbetriebe in diesem Gewerk suchen <ArrowRight aria-hidden="true" /></Link>
            <Link href={countryPath("at", "/gewerke")} className="at-source-back-link">Alle Gewerke ansehen</Link>
          </section>
        ) : (
          <>
            <div className="at-source-category-toolbar">
              <SearchBar value={search} onChange={setSearch} placeholder="Gewerk suchen …" />
              <p>{parentCategories.length} Gewerke · Österreich</p>
            </div>
            {filteredGroups.length === 0 ? <p className="at-source-empty" role="status">Keine passenden Gewerke gefunden.</p> :
              filteredGroups.map((group) => <section className="at-source-category-group" key={group.id}>
                <header><span>{group.id}</span><h2>{group.label}</h2><p>{group.items.length} Gewerke</p></header>
                <div className="at-source-category-grid">
                  {group.items.map((item) => <Link key={item.id} href={countryPath("at", `/gewerke/${categorySlug(item.at, item.id)}`)} data-category-id={item.id}>
                    <span>{item.at}</span><ArrowRight aria-hidden="true" />
                  </Link>)}
                </div>
              </section>)
            }
          </>
        )}
      </div>
    </main>
  );
}

function ListingsPage({ kind }: { kind: CountryFeedType }) {
  const feed = useCountryPublicFeed("at", kind);
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState("");
  const [category, setCategory] = useState("");
  const config = {
    masters: { title: "Fachbetriebssuche", intro: "Suchen Sie nach österreichischen Fachbetrieben und wählen Sie ein Gewerk oder Bundesland.", empty: "Fachbetriebe suchen" },
    jobs: { title: "Aufträge und Jobs in Österreich", intro: "Öffentliche Kunden-Aufträge aus Österreich – getrennt von Arbeitgeber-Stellenangeboten.", empty: "Aufträge durchsuchen" },
    workers: { title: "Arbeitssuchende in Österreich", intro: "Freigegebene öffentliche Profile von Arbeitssuchenden. Persönliche Kontaktdaten werden hier nicht ergänzt.", empty: "Profile durchsuchen" },
  }[kind];
  const filteredItems = useMemo(() => feed.items.filter((item) => {
    const needle = search.trim().toLocaleLowerCase("de-AT");
    const haystack = [item.title, item.category, item.subcategory, item.city, item.county, item.summary, ...item.skills].filter(Boolean).join(" ").toLocaleLowerCase("de-AT");
    const matchesCategory = !category || item.category === category || item.subcategory === category;
    return (!needle || haystack.includes(needle)) && (!county || item.county === county) && matchesCategory;
  }), [feed.items, search, county, category]);
  const slug = kind === "masters" ? "fachbetriebssuche" : kind === "jobs" ? "auftraege" : "arbeitssuchende";
  useSeo({ title: `${config.title} | Fachmeister`, description: config.intro, canonical: `/at/${slug}` });

  return (
    <main className="at-source-page">
      <SourceMasthead eyebrow="Fachmeister · Österreich" title={config.title} intro={config.intro} />
      <div className="at-source-page__shell">
        <section className="at-source-listing-controls" aria-label="Einträge filtern">
          <SearchBar value={search} onChange={setSearch} placeholder={config.empty} />
          <label className="at-source-select"><span>Gewerk</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">Alle Gewerke</option>{parentCategories.map((item) => <option value={item.at} key={item.id}>{item.at}</option>)}
            </select>
          </label>
          <label className="at-source-select"><span>Bundesland</span>
            <select value={county} onChange={(event) => setCounty(event.target.value)}>
              <option value="">Alle Bundesländer</option>{countyNames.map((name) => <option value={name} key={name}>{name}</option>)}
            </select>
          </label>
          <p className="at-source-results-count">{filteredItems.length} von {feed.total} öffentlichen Einträgen</p>
        </section>
        {filteredItems.length === 0 && !feed.isLoading && !feed.error && feed.items.length > 0
          ? <p className="at-source-empty" role="status">Keine passenden Einträge gefunden. Ändern Sie die Suche oder wählen Sie ein anderes Bundesland.</p>
          : <FeedStatus type={kind} loading={feed.isLoading} error={feed.error} retry={feed.retry} empty={!feed.isLoading && !feed.error && filteredItems.length === 0} />}
        {filteredItems.length > 0 && <div className="at-source-listing-grid">{filteredItems.map((item) => <ListingCard item={item} kind={kind} key={item.id} />)}</div>}
        {kind === "jobs" && <aside className="at-source-feed-note"><BriefcaseBusiness aria-hidden="true" /><p>Dies ist der Kunden-Auftragsfeed „Munkabörze“. Arbeitgeber-Angebote werden auf einer getrennten, derzeit nicht verfügbaren Oberfläche geführt.</p></aside>}
      </div>
    </main>
  );
}

export function AtSourceMasterSearchPage() { return <ListingsPage kind="masters" />; }
export function AtSourceCustomerJobsPage() { return <ListingsPage kind="jobs" />; }
export function AtSourceWorkerSearchPage() { return <ListingsPage kind="workers" />; }

const guideItems = [
  { title: "Den Arbeitsumfang vorab festhalten", section: "Planung", text: "Notieren Sie, welche Räume oder Bauteile betroffen sind, welche Ergebnisse Sie erwarten und welche Arbeiten ausdrücklich nicht dazugehören. Fotos und Maße erleichtern die erste Einschätzung." },
  { title: "Angebote vergleichbar machen", section: "Auftrag", text: "Bitten Sie um eine nachvollziehbare Aufstellung von Arbeitszeit, Material und allfälligen Zusatzleistungen. Stimmen Sie ab, wie Änderungen während der Ausführung dokumentiert und freigegeben werden." },
  { title: "Termine und Zugang abstimmen", section: "Ablauf", text: "Klären Sie vor Beginn, wann die Arbeiten stattfinden, wer Zugang zu Haus oder Wohnung ermöglicht und wie sensible Bereiche geschützt werden." },
  { title: "Abnahme und Unterlagen sichern", section: "Abschluss", text: "Gehen Sie das Ergebnis gemeinsam durch. Bewahren Sie Angebot, Änderungen, Rechnungen und allfällige Produkt- oder Wartungsunterlagen für spätere Rückfragen auf." },
];

export function AtSourceTipsPage() {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const filtered = guideItems.filter((item) => `${item.title} ${item.section} ${item.text}`.toLocaleLowerCase("de-AT").includes(search.trim().toLocaleLowerCase("de-AT")));
  useSeo({ title: "Tipps & Tricks | Fachmeister Österreich", description: "Praktische Hinweise zur Vorbereitung und Abstimmung von Arbeiten in Österreich.", canonical: "/at/tipps-tricks" });
  return <main className="at-source-page">
    <SourceMasthead eyebrow="Informationen · Österreich" title="Tipps & Tricks für gute Planung." intro="Praktische Hinweise für die Vorbereitung, Abstimmung und den Abschluss eines Auftrags." />
    <div className="at-source-page__shell">
      <div className="at-source-tips-toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Tipps durchsuchen …" /><span>{filtered.length} Beiträge</span></div>
      {filtered.length === 0 ? <p className="at-source-empty" role="status">Keine passenden Tipps gefunden.</p> :
        <div className="at-source-guide-list">{filtered.map((item) => <article className={`at-source-guide ${active === item.title ? "is-open" : ""}`} key={item.title}>
          <button type="button" aria-expanded={active === item.title} onClick={() => setActive(active === item.title ? null : item.title)}>
            <span className="at-source-guide__number">{String(guideItems.indexOf(item) + 1).padStart(2, "0")}</span><span><small>{item.section}</small><strong>{item.title}</strong></span><BookOpen aria-hidden="true" />
          </button>
          {active === item.title && <p>{item.text}</p>}
        </article>)}</div>
      }
    </div>
  </main>;
}

export function AtSourceAboutPage() {
  useSeo({ title: "Über Fachmeister | Fachmeister Österreich", description: "Informationen zu Fachmeister und den österreichischen öffentlichen Bereichen.", canonical: "/at/ueber-uns" });
  return <main className="at-source-page">
    <SourceMasthead eyebrow="Fachmeister · Österreich" title="Über uns" intro="Fachmeister führt österreichische Gewerke, öffentliche Fachbetriebsanzeigen und Kunden-Aufträge in einem gemeinsamen Verzeichnis zusammen." />
    <div className="at-source-page__shell at-source-about">
      <section><span>01</span><div><h2>Ein Verzeichnis für Gewerke und Regionen</h2><p>Der österreichische Gewerke-Katalog ermöglicht den Einstieg nach Fachbereich. Die Fachbetriebssuche ergänzt die Auswahl um Bundesland und freigegebene öffentliche Anzeigen.</p></div></section>
      <section><span>02</span><div><h2>Öffentliche Angaben mit Freigabe</h2><p>Die öffentlichen Einträge werden aus dem österreichischen Länder-Feed geladen. Nicht freigegebene oder private Angaben gehören nicht in diese Ansichten.</p></div></section>
      <section><span>03</span><div><h2>Kunden-Aufträge bleiben eigenständig</h2><p>Die Jobbörse zeigt Kunden-Aufträge. Sie ist nicht die separate Arbeitgeber-Angebotsfunktion für Arbeitssuchende.</p></div></section>
      <div className="at-source-about__actions"><Link href={countryPath("at", "/gewerke")}>Gewerke ansehen <ArrowRight aria-hidden="true" /></Link><Link href={countryPath("at", "/kontakt")}>Kontakt <ArrowRight aria-hidden="true" /></Link></div>
    </div>
  </main>;
}

export function AtSourceContactPage() {
  useSeo({ title: "Kontakt | Fachmeister Österreich", description: "Kontaktmöglichkeiten für Fragen zu Fachmeister Österreich.", canonical: "/at/kontakt" });
  return <main className="at-source-page">
    <SourceMasthead eyebrow="Fachmeister · Österreich" title="Kontakt" intro="Fragen zu Fachmeister, zum österreichischen Verzeichnis oder zu Ihrem Konto?" />
    <div className="at-source-page__shell at-source-contact">
      <section><MapPin aria-hidden="true" /><div><h2>Österreich</h2><p>Für Fragen zu den österreichischen öffentlichen Bereichen wenden Sie sich bitte über die zentrale Fachmeister-Kontaktadresse an das Team.</p></div></section>
      <a href="mailto:info@fachmeister.eu" className="at-source-contact__link">info@fachmeister.eu <ArrowRight aria-hidden="true" /></a>
      <p>Es wurde kein neues Kontaktformular eingebunden. Damit werden Nachrichten nicht fälschlich als versendet bestätigt.</p>
    </div>
  </main>;
}

type OnboardingStatus = {
  account?: unknown;
  draft?: unknown;
  media?: unknown;
  application?: unknown;
  campaign?: unknown;
};

function hasStatus(value: unknown) {
  return value === true || (typeof value === "object" && value !== null && Object.keys(value).length > 0);
}

export function AtSourceMasterAdsPage() {
  const [status, setStatus] = useState<{ state: "loading" | "ready" | "error"; data?: OnboardingStatus; message?: string }>({ state: "loading" });
  const [refresh, setRefresh] = useState(0);
  const retry = useCallback(() => setRefresh((key) => key + 1), []);

  useSeo({ title: "Meisteranzeigen | Fachmeister Österreich", description: "Öffnen Sie die österreichische Fachbetriebs-Anzeigenverwaltung und prüfen Sie den vorhandenen Onboarding-Status.", canonical: "/at/meisteranzeigen" });
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
    fetch(`${base}/php/master-onboarding.php?action=status&country=AT`, {
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    }).then(async (response) => {
      const data = await response.json() as Record<string, unknown>;
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Der Status konnte nicht geladen werden.");
      if (current) setStatus({ state: "ready", data: data as OnboardingStatus });
    }).catch((error: unknown) => {
      if (!current || controller.signal.aborted) return;
      setStatus({ state: "error", message: error instanceof Error ? error.message : "Verbindung fehlgeschlagen." });
    });
    return () => { current = false; controller.abort(); };
  }, [refresh]);

  const sections: Array<[keyof OnboardingStatus, string]> = [
    ["account", "Fachbetriebskonto"],
    ["draft", "Anzeigenentwurf"],
    ["media", "Medien"],
    ["application", "Anmeldung"],
    ["campaign", "Kampagne"],
  ];
  const dashboard = `${import.meta.env.BASE_URL.replace(/\/+$/, "")}/master/dashboard.php?country=AT`;
  return <main className="at-source-page">
    <SourceMasthead eyebrow="Fachmeister · Österreich" title="Meisteranzeigen" intro="Prüfen Sie den bestehenden österreichischen Onboarding-Status und öffnen Sie die geschützte Anzeigenverwaltung." />
    <div className="at-source-page__shell at-source-master-ads">
      {status.state === "loading" && <div className="at-source-feed-state" role="status" aria-label="Anzeigenstatus wird geladen"><span /><span /><span /></div>}
      {status.state === "error" && <div className="at-source-feed-message" role="alert">
        <CircleAlert aria-hidden="true" /><div><h2>Status derzeit nicht verfügbar</h2><p>{status.message}</p></div>
        <button type="button" onClick={retry}><RefreshCw aria-hidden="true" /> Erneut versuchen</button>
      </div>}
      {status.state === "ready" && <section className="at-source-status-grid" aria-label="Österreichischer Anzeigenstatus">
        {sections.map(([key, label]) => <article key={key}>
          <span>{label}</span>
          <strong>{hasStatus(status.data?.[key]) ? "Eintrag vorhanden" : "Kein Eintrag gefunden"}</strong>
        </article>)}
      </section>}
      <div className="at-source-master-ads__actions">
        <a href={dashboard}>Anzeigenverwaltung öffnen <ArrowRight aria-hidden="true" /></a>
        <Link href={countryPath("at", "/fachbetriebssuche")}>Öffentliche Fachbetriebssuche <ArrowRight aria-hidden="true" /></Link>
      </div>
      <p className="at-source-master-ads__note">Anmeldungen, Entwürfe und Veröffentlichungen werden in der bestehenden geschützten Verwaltung bearbeitet.</p>
    </div>
  </main>;
}

export function AtSourceShopPage() {
  useSeo({ title: "Premium-Shop | Fachmeister Österreich", description: "Zum bestehenden Premium-Shop von Fachmeister.", canonical: "/at/webshop" });
  return <main className="at-source-page">
    <SourceMasthead eyebrow="Fachmeister · Österreich" title="Premium-Shop" intro="Der Premium-Shop wird über den bestehenden Shop-Auftritt bereitgestellt." />
    <div className="at-source-page__shell at-source-shop">
      <Wrench aria-hidden="true" />
      <p>Die Shop-Produkte und Bestellabläufe werden nicht aus dem öffentlichen AT-Verzeichnis abgeleitet.</p>
      <a href={`${import.meta.env.BASE_URL}premium-shop/index.php`}>Zum bestehenden Premium-Shop <ArrowRight aria-hidden="true" /></a>
    </div>
  </main>;
}
