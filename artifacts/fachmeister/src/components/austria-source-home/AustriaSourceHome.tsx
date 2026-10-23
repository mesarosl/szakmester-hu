import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Briefcase, ChevronRight, Shield, Star } from "lucide-react";
import { useCountryPublicFeed } from "@/hooks/useCountryPublicFeed";
import { useSeo } from "@/hooks/useSeo";
import { groupCountryCategories } from "@/lib/country-category-content";
import { countryPath } from "@/lib/country-routes";
import { parentCategories } from "@/data/country-taxonomy";
import { parentPathSlug } from "@/pages/CountryPublicPages";
import { AustriaHomeFinder } from "@/pages/AustriaHomeFinder";
import { HeroSlider } from "./HeroSlider";
import { HomePromotions } from "./HomePromotions";
import { HowItWorks } from "./HowItWorks";
import "./source-home.css";

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

const audienceCards = [
  {
    number: "01",
    title: "Ich bin Fachkraft",
    text: "Melden Sie sich an und verwalten Sie Fachbetrieb und Anzeigen im österreichischen Konto.",
    src: "country-hero-carpenter.jpg",
    alt: "Tischler bei der Arbeit in seiner Werkstatt",
    href: countryPath("at", "/konto"),
    action: "Konto und Anzeigen",
  },
  {
    number: "02",
    title: "Ich suche Arbeit",
    text: "Öffnen Sie die freigegebenen öffentlichen Profile für Arbeitssuchende in Österreich.",
    src: "country-hero-jobseeker.jpg",
    alt: "Arbeitssuchende Person im handwerklichen Umfeld",
    href: countryPath("at", "/arbeitssuchende"),
    action: "Arbeitssuche ansehen",
  },
  {
    number: "03",
    title: "Ich vergebe einen Auftrag",
    text: "Sehen Sie die veröffentlichten Kunden-Aufträge aus Österreich.",
    src: "country-hero-garden.jpg",
    alt: "Gartenarbeit in Österreich",
    href: countryPath("at", "/auftraege"),
    action: "Kunden-Aufträge ansehen",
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
  const [, setLocation] = useLocation();
  const search = useSearch();
  const masters = useCountryPublicFeed("at", "masters");
  const workers = useCountryPublicFeed("at", "workers");
  const jobs = useCountryPublicFeed("at", "jobs");
  const [insuranceTopic, setInsuranceTopic] = useState(insuranceTopics[0]);
  const groups = groupCountryCategories(parentCategories, "at");
  const requestedRegion = new URLSearchParams(search).get("region") ?? "";
  const selectedRegion = requestedRegion;
  const mastersState = masters.isLoading ? "loading" : masters.error ? "error" : "ready";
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
      <HomeBannerSlot position={1} />
      <div className="at-source-search-strip">
        Fachmeister Österreich <span aria-hidden="true">/</span> Gewerke, Fachbetriebe und Aufträge
      </div>

      <AustriaHomeFinder
        selectedRegion={selectedRegion}
        onRegionSelect={(region) => {
          const params = new URLSearchParams(search);
          if (region) params.set("region", region);
          else params.delete("region");
          setLocation(`${countryPath("at", "/")}${params.size ? `?${params}` : ""}`, { replace: true });
        }}
      />

      <section className="at-source-categories" aria-labelledby="at-source-categories-title" data-source-route="/gewerke">
        <div className="editorial-shell">
          <div className="editorial-section-head">
            <div>
              <span className="editorial-kicker">Gewerke · Österreich</span>
              <h2 id="at-source-categories-title">Gewerke entdecken.</h2>
            </div>
            <Link href={countryPath("at", "/gewerke")} className="editorial-link">
              Alle Gewerke ansehen <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="at-source-categories__groups">
            {groups.map((group) => (
              <section className="at-source-category-group" key={group.id} aria-labelledby={`at-source-category-${group.id}`}>
                <h3 id={`at-source-category-${group.id}`}>{group.label}</h3>
                <div>
                  {group.items.slice(0, 8).map((item) => {
                    const sourceCategory = parentCategories.find((parent) => parent.id === item.id);
                    if (!sourceCategory) return null;
                    return (
                      <Link
                        href={countryPath("at", `/gewerke/${parentPathSlug(sourceCategory, "at")}`)}
                        key={item.id}
                        data-category-id={item.id}
                      >
                        {item.at}<ChevronRight size={14} aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
                <Link href={countryPath("at", "/gewerke")} className="at-source-category-group__more">
                  Alle {group.items.length} Gewerke in dieser Gruppe <ChevronRight size={14} aria-hidden="true" />
                </Link>
              </section>
            ))}
          </div>
        </div>
      </section>

      <div className="home-editorial">
        <HomePromotions />

        <section className="editorial-stats" aria-label="Daten für Österreich">
          <div className="editorial-shell editorial-stats__grid">
            {[
              { value: parentCategories.length.toLocaleString("de-AT"), label: "Gewerke" },
              { value: groups.length, label: "Gewerkgruppen" },
              { value: profileState === "loading" ? "…" : profileState === "error" ? "–" : profileTotal, label: "Fachprofile & Gesuche" },
              { value: jobsState === "loading" ? "…" : jobsState === "error" ? "–" : jobs.total, label: "Kunden-Aufträge" },
            ].map(({ value, label }) => (
              <div className="editorial-stat" key={label}>
                <strong data-testid={`stat-at-${label.toLowerCase().replaceAll(" ", "-").replaceAll("&", "und")}`}>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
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
                <span className="editorial-kicker">Munkabörze · Österreich</span>
                <h2 id="at-jobs-heading">Aktuelle Kunden-Aufträge</h2>
              </div>
              <Link href={countryPath("at", "/auftraege")} className="editorial-link" data-testid="link-at-home-jobs">
                Aufträge ansehen <span aria-hidden="true">↗</span>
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
                  <h3>Derzeit sind keine freigegebenen Kunden-Aufträge gelistet.</h3>
                  <p>Die Jobbörse führt Aufträge von Kundinnen und Kunden. Arbeitgeber-Stellenangebote gehören zu einem getrennten Bereich.</p>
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

        <section className="editorial-top editorial-top--workers" aria-labelledby="at-home-workers-heading">
          <div className="editorial-shell editorial-top__layout">
            <div>
              <span className="editorial-kicker">Arbeitssuchende · Österreich</span>
              <h2 id="at-home-workers-heading">Die neuesten 8 Arbeitssuchenden-Profile</h2>
              <Link href={countryPath("at", "/arbeitssuchende")} className="editorial-link mt-6" data-testid="link-at-home-workers">
                Arbeitssuchende ansehen <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="editorial-top__cards" data-testid="at-home-worker-slots">
              {workers.isLoading && <div className="at-source-skeleton" role="status" aria-label="Arbeitssuchenden-Profile werden geladen"><span /><span /></div>}
              {workers.error && <div className="editorial-feed-state" role="alert">
                <h3>Arbeitssuchenden-Profile konnten nicht geladen werden.</h3>
                <p>{workers.error}</p>
                <button type="button" onClick={workers.retry}>Erneut versuchen</button>
              </div>}
              {!workers.isLoading && !workers.error && workers.items.length === 0 && <div className="editorial-feed-state" role="status">
                <h3>Derzeit sind keine freigegebenen öffentlichen Arbeitssuchenden-Profile vorhanden.</h3>
              </div>}
              {!workers.isLoading && !workers.error && workers.items.slice(0, 8).map((item) => (
                <Link href={countryPath("at", "/arbeitssuchende")} className="editorial-master-card" key={item.id} data-testid={`card-at-home-worker-${item.id}`}>
                  <span className="editorial-kicker">{item.workerStatus || item.workType || "Arbeitssuche"}</span>
                  <h3>{item.title}</h3>
                  <p>{[item.city, item.county].filter(Boolean).join(" · ")}</p>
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
                <span className="editorial-kicker">Fachmeister Österreich</span>
                <h2 id="at-audiences-heading">Für wen ist Fachmeister?</h2>
              </div>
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

        <section className="editorial-top" aria-labelledby="at-home-masters-heading">
          <div className="editorial-shell editorial-top__layout">
            <div>
              <span className="editorial-kicker">Fachmeister Österreich</span>
              <h2 id="at-home-masters-heading">Die neuesten 8 Fachbetriebsanzeigen</h2>
              <Link href={countryPath("at", "/fachbetriebssuche")} className="editorial-link mt-6" data-testid="link-at-home-masters">
                Alle Fachbetriebe ansehen <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="editorial-top__cards" data-testid="at-home-master-slots">
              {mastersState === "loading" && (
                <div className="at-source-skeleton" role="status" aria-label="Fachbetriebe werden geladen">
                  {Array.from({ length: 2 }, (_, index) => <span key={index} />)}
                </div>
              )}
              {mastersState === "error" && (
                <div className="editorial-feed-state" role="alert">
                  <h3>Fachbetriebe konnten nicht geladen werden.</h3>
                  <p>{masters.error}</p>
                  <button type="button" onClick={masters.retry}>Erneut versuchen</button>
                </div>
              )}
              {mastersState === "ready" && masters.items.length === 0 && (
                <div className="editorial-feed-state" role="status">
                  <Star size={22} strokeWidth={1.5} color="#b94f2b" aria-hidden="true" />
                  <h3>Derzeit sind keine freigegebenen Fachbetriebsanzeigen vorhanden.</h3>
                </div>
              )}
              {mastersState === "ready" && masters.items.slice(0, 8).map((item) => (
                <Link
                  href={countryPath("at", "/fachbetriebssuche")}
                  className="editorial-master-card"
                  key={item.id}
                  data-testid={`card-at-home-master-${item.id}`}
                >
                  <span className="editorial-kicker">{item.category || item.subcategory || "Fachbetrieb"}</span>
                  <h3>{item.title}</h3>
                  <p>{[item.city, item.county].filter(Boolean).join(" · ")}</p>
                  {item.summary && <p>{item.summary}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Keep the original pricing section's insertion point for the native package scripts.
            package-panels.js/package-modern.js decorate existing plan markup; they do not load plans.
            No approved Austrian plan-data endpoint or source contract exists in this artifact, so no prices are manufactured. */}
        <section
          className="at-source-pricing-anchor at-source-pricing-empty"
          aria-labelledby="at-pricing-heading"
          data-package-section=""
          data-country="AT"
        >
          <div className="editorial-shell">
            <span className="editorial-kicker">Fachmeister Österreich</span>
            <h2 id="at-pricing-heading">Tarife und Pakete</h2>
            <p>Österreichische Tarifinformationen sind derzeit nicht veröffentlicht.</p>
          </div>
        </section>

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
            <div className="at-source-insurance__form" aria-live="polite">
              <span className="editorial-kicker">Ausgewähltes Thema</span>
              <h3>{insuranceTopic}</h3>
              <p>Die Online-Anfrage ist derzeit nicht verfügbar.</p>
              <Link href={countryPath("at", "/kontakt")} className="editorial-link">Kontakt <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
