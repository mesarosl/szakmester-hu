import { useState } from "react";
import { Link } from "wouter";
import { Briefcase, Car, House, MapPin, Shield, Star, Wrench } from "lucide-react";
import { useCountryPublicFeed } from "@/hooks/useCountryPublicFeed";
import { useSeo } from "@/hooks/useSeo";
import { CountryInsuranceInquiry } from "@/components/home/CountryInsuranceInquiry";
import { AustriaMap } from "@/components/home/AustriaMap";
import { groupCountryCategories } from "@/lib/country-category-content";
import { countryPath } from "@/lib/country-routes";
import { parentCategories } from "@/data/country-taxonomy";
import { HeroSlider } from "./HeroSlider";
import { HomePromotions } from "./HomePromotions";
import { HowItWorks } from "./HowItWorks";
import "./source-home.css";

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

const audienceCards = [
  {
    number: "01",
    title: "Ich bin Fachkraft",
    text: "Entdecken Sie Gewerke, Informationen und den Bereich für Fachbetriebe.",
    src: "country-hero-carpenter.jpg",
    alt: "Tischler bei der Arbeit in seiner Werkstatt",
    href: countryPath("at", "/fachbetriebssuche"),
    action: "Fachbetriebssuche öffnen",
  },
  {
    number: "02",
    title: "Ich suche Arbeit",
    text: "Finden Sie Informationen und Angebote für Arbeitssuchende in Österreich.",
    src: "country-hero-jobseeker.jpg",
    alt: "Arbeitssuchende Person im handwerklichen Umfeld",
    href: countryPath("at", "/arbeitssuchende"),
    action: "Arbeitssuche ansehen",
  },
  {
    number: "03",
    title: "Ich vergebe einen Auftrag",
    text: "Informieren Sie sich über passende Gewerke und österreichische Fachbetriebe.",
    src: "country-hero-garden.jpg",
    alt: "Gartenarbeit in Österreich",
    href: countryPath("at", "/auftraege"),
    action: "Jobbörse öffnen",
  },
];

const insuranceTopics = [
  "Haus / Wohnung",
  "Vermögenswerte",
  "Kfz",
  "Drohne",
  "Lebensversicherung",
  "Krankenversicherung",
];

function HomeBannerSlot({ position }: { position: 1 | 2 }) {
  return (
    <aside
      className={`managed-banner-slot country-ad-slot country-ad-slot--${position === 1 ? "top" : "middle"}`}
      data-banner-studio-live=""
      data-slot-number={String(position)}
      data-country="AT"
      aria-label="Werbefläche"
    />
  );
}

export function AustriaSourceHome() {
  const masters = useCountryPublicFeed("at", "masters");
  const workers = useCountryPublicFeed("at", "workers");
  const jobs = useCountryPublicFeed("at", "jobs");
  const [insuranceTopic, setInsuranceTopic] = useState(insuranceTopics[0]);
  const groups = groupCountryCategories(parentCategories, "at");
  const profileState = masters.isLoading || workers.isLoading
    ? "loading"
    : masters.error || workers.error ? "error" : "ready";
  const jobsState = jobs.isLoading ? "loading" : jobs.error ? "error" : "ready";
  const profileTotal = masters.total + workers.total;

  useSeo({
    title: "Fachmeister – Gewerke und Fachbetriebe in Österreich",
    description: "Entdecken Sie österreichische Gewerke, Fachbetriebe, Aufträge und Informationen bei Fachmeister.",
    canonical: "/at",
  });

  return (
    <div className="at-source-home" data-country="AT">
      <HeroSlider />
      <div className="at-source-search-strip">
        Fachmeister · Fachbetriebe finden
        <p>Gemeinsam gute Arbeit möglich machen.</p>
      </div>

      <div className="at-source-map">
        <AustriaMap mapOnly />
      </div>

      <div className="home-editorial">
        <HomeBannerSlot position={1} />
        <section className="editorial-top" aria-labelledby="at-home-masters-heading">
          <div className="editorial-shell editorial-top__layout">
            <div>
              <span className="editorial-kicker">Aktuelle Fachbetriebe</span>
              <h2 id="at-home-masters-heading">Neueste Fachbetriebe</h2>
              <p>Freigegebene Fachbetriebe aus dem österreichischen Länder-Feed. Öffentliche Einträge werden hier mit ihren freigegebenen Angaben angezeigt.</p>
              <Link href={countryPath("at", "/fachbetriebssuche")} className="editorial-link mt-6" data-testid="link-at-home-masters">
                Fachbetriebssuche <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="editorial-top__cards" data-testid="at-home-master-slots">
              {profileState === "loading" && (
                <div className="at-source-skeleton" role="status" aria-label="Fachbetriebe werden geladen">
                  {Array.from({ length: 2 }, (_, index) => <span key={index} />)}
                </div>
              )}
              {profileState === "error" && (
                <div className="editorial-feed-state" role="alert">
                  <h3>Fachbetriebe konnten nicht geladen werden.</h3>
                  <p>{masters.error || workers.error}</p>
                  <button type="button" onClick={() => { masters.retry(); workers.retry(); }}>Erneut versuchen</button>
                </div>
              )}
              {profileState === "ready" && masters.items.length === 0 && (
                <div className="editorial-feed-state" role="status">
                  <Star size={22} strokeWidth={1.5} color="#b94f2b" aria-hidden="true" />
                  <h3>Derzeit sind keine freigegebenen Fachbetriebe gelistet.</h3>
                  <p>Die österreichische Fachbetriebssuche bleibt über den Gewerke- und Regionskatalog erreichbar.</p>
                </div>
              )}
              {profileState === "ready" && masters.items.slice(0, 8).map((item) => (
                <Link
                  href={countryPath("at", "/fachbetriebssuche")}
                  className="editorial-master-card"
                  key={item.id}
                  data-testid={`card-at-home-master-${item.id}`}
                >
                  <span className="editorial-kicker">{item.category || item.subcategory || "Fachbetrieb"}</span>
                  <h3>{item.title}</h3>
                  <p>{[item.city, item.county].filter(Boolean).join(" · ") || "Österreich"}</p>
                  {item.summary && <p>{item.summary}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <HomePromotions />
        {/* House banners follow the public /api/banners.php contract used by banner-studio-live.js.
            The Hungarian /php/news.php endpoint has no Fachmeister/Austria counterpart in this artifact. */}

        <section className="editorial-intro" aria-labelledby="at-intro-heading">
          <div className="editorial-shell editorial-intro__grid">
            <div>
              <span className="editorial-kicker">Hinter jedem Gewerk steht ein Mensch</span>
              <h2 id="at-intro-heading">Gute Arbeit beginnt mit <em>Verständnis.</em></h2>
              <p>Ob Sie selbst im Handwerk tätig sind oder einen Fachbetrieb suchen: Lernen Sie die Gewerke kennen und finden Sie Orientierung für Ihr Vorhaben in Österreich.</p>
              <div className="editorial-intro__steps" aria-label="Orientierung auf Fachmeister">
                <span><b>01</b> Gewerke entdecken</span>
                <span><b>02</b> Regionen auswählen</span>
                <span><b>03</b> Details abstimmen</span>
              </div>
            </div>
            <figure className="editorial-intro__visual">
              <img src={image("country-hero-masters.jpg")} alt="Fachleute bei der gemeinsamen Planung" loading="lazy" />
              <figcaption>Einblick ins Handwerk · Österreich</figcaption>
            </figure>
          </div>
        </section>

        <div className="editorial-workflow" id="so-funktioniert-es">
          <HowItWorks />
        </div>
        <HomeBannerSlot position={2} />

        <section className="editorial-jobs" aria-labelledby="at-jobs-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Jobbörse Österreich</span>
                <h2 id="at-jobs-heading">Aktuelle Aufträge und Jobs</h2>
              </div>
              <Link href={countryPath("at", "/auftraege")} className="editorial-link" data-testid="link-at-home-jobs">
                Jobbörse ansehen <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="editorial-jobs__grid" data-testid="at-home-job-slots">
              {jobsState === "loading" && (
                <div className="at-source-skeleton" role="status" aria-label="Aufträge werden geladen">
                  {Array.from({ length: 2 }, (_, index) => <span key={index} />)}
                </div>
              )}
              {jobsState === "error" && (
                <div className="editorial-feed-state" role="alert">
                  <h3>Aufträge konnten nicht geladen werden.</h3>
                  <p>{jobs.error}</p>
                  <button type="button" onClick={jobs.retry}>Erneut versuchen</button>
                </div>
              )}
              {jobsState === "ready" && jobs.items.length === 0 && (
                <div className="editorial-feed-state" role="status">
                  <Briefcase size={28} strokeWidth={1.6} aria-hidden="true" />
                  <h3>Derzeit sind keine freigegebenen Aufträge gelistet.</h3>
                  <p>Öffnen Sie die Jobbörse, um die verfügbaren Bereiche und Informationen für Österreich zu sehen.</p>
                </div>
              )}
              {jobsState === "ready" && jobs.items.slice(0, 3).map((item) => (
                <Link
                  href={countryPath("at", "/auftraege")}
                  className="editorial-job-card"
                  key={item.id}
                  data-testid={`card-at-home-job-${item.id}`}
                >
                  <span className="editorial-kicker">{item.category || item.subcategory || "Auftrag"}</span>
                  <h3>{item.title}</h3>
                  <p>{[item.city, item.county].filter(Boolean).join(" · ") || "Österreich"}</p>
                  {item.summary && <p>{item.summary}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="editorial-audiences" aria-labelledby="at-audiences-heading">
          <div className="editorial-shell">
            <div className="editorial-section-head">
              <div>
                <span className="editorial-kicker">Drei Perspektiven, ein Treffpunkt</span>
                <h2 id="at-audiences-heading">Für wen ist Fachmeister?</h2>
              </div>
              <p>Finden Sie den passenden Einstieg für Ihr Anliegen.</p>
            </div>
            <div className="editorial-audiences__grid">
              {audienceCards.map((item) => (
                <article className="editorial-audience" key={item.number}>
                  <img src={image(item.src)} alt={item.alt} loading="lazy" />
                  <div className="editorial-audience__body">
                    <span className="editorial-audience__number">{item.number} / FACHMEISTER</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <Link className="editorial-link mt-5 !text-white" href={item.href} data-testid={`link-at-audience-${item.number}`}>
                      {item.action} <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <p className="at-source-note">Die Bilder sind Illustrationen und keine Profile von registrierten Fachbetrieben oder Auftraggebern.</p>
          </div>
        </section>

        <section className="editorial-stats" aria-label="Daten für Österreich">
          <div className="editorial-shell editorial-stats__grid">
            {[
              { value: parentCategories.length.toLocaleString("de-AT"), label: "Gewerke" },
              { value: groups.length, label: "Gewerkgruppen" },
              { value: profileState === "loading" ? "…" : profileState === "error" ? "–" : profileTotal, label: "Fachprofile & Gesuche" },
              { value: jobsState === "loading" ? "…" : jobsState === "error" ? "–" : jobs.total, label: "Aufträge" },
            ].map(({ value, label }) => (
              <div className="editorial-stat" key={label}>
                <strong data-testid={`stat-at-${label.toLowerCase().replaceAll(" ", "-").replaceAll("&", "und")}`}>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Keep the original pricing section's insertion point for the native package scripts.
            package-panels.js/package-modern.js decorate existing plan markup; they do not load plans.
            No approved Austrian plan-data endpoint or source contract exists in this artifact, so no prices are manufactured. */}
        <section
          className="at-source-pricing-anchor"
          aria-label="Szakmester csomagok"
          data-package-section=""
          data-country="AT"
        />

        <div className="editorial-footer-strip">
          <div className="editorial-shell editorial-footer-strip__inner">
            {[
              { icon: MapPin, text: "Gewerke und Regionen in Österreich" },
              { icon: Wrench, text: "Nach Gewerken stöbern" },
              { icon: Shield, text: "Informationen und Kontakt" },
              { icon: Car, text: "Mobil in ganz Österreich" },
            ].map(({ icon: Icon, text }) => (
              <span key={text}><Icon size={17} aria-hidden="true" />{text}</span>
            ))}
          </div>
        </div>

        <section className="at-source-insurance" aria-labelledby="at-insurance-heading">
          <div className="editorial-shell at-source-insurance__grid">
            <div>
              <span className="editorial-kicker"><Shield size={16} aria-hidden="true" /> Orientierung · Österreich</span>
              <h2 id="at-insurance-heading">Versicherungen verständlich vergleichen.</h2>
              <p>Wählen Sie ein Thema und richten Sie Ihre Anfrage an die österreichische Kontaktstelle. Allgemeine Orientierung ersetzt keine persönliche Beratung.</p>
              <div className="mt-7 flex flex-wrap gap-2">
                {insuranceTopics.map((topic) => (
                  <button
                    className="border border-[#d8d4ca] bg-white px-3 py-2 text-xs font-bold text-[#263b5b] transition-colors hover:border-[#b94f2b]"
                    key={topic}
                    type="button"
                    aria-pressed={insuranceTopic === topic}
                    onClick={() => setInsuranceTopic(topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-xs">Allgemeine Orientierung, keine Versicherungs- oder Rechtsberatung.</p>
            </div>
            <div className="at-source-insurance__form">
              <CountryInsuranceInquiry country="at" topic={insuranceTopic} onTopicChange={setInsuranceTopic} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
