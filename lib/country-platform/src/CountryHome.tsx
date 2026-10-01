import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowUpRight, BriefcaseBusiness, MapPin, ShieldCheck, Star, Wrench } from "lucide-react";
import type { CountryHomeProps } from "./types";
import "./styles.css";

const imageUrl = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function CountryHome(props: CountryHomeProps) {
  const { brand, countryName, copy, directions, introImage, profileImage, jobsHref, jobsAction, audienceCards, categoryCards, infoCards, statistics, regionSlot, extraSections, topBanner, middleBanner, promotionContent, publicFeeds } = props;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const directionCount = String(directions.length).padStart(2, "0");
  const isRotationPaused = paused || focused;
  const jobsFeed = publicFeeds?.jobs;
  const profilesFeed = publicFeeds?.profiles;

  useEffect(() => {
    if (paused || focused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % directions.length), 8000);
    return () => window.clearTimeout(timer);
  }, [active, paused, focused, directions.length]);

  const activeDirection = directions[active];
  return (
    <main className="country-platform-home">
      <section
        className={`direction-hero${isRotationPaused ? " is-paused" : ""}`}
        aria-label={copy.heading}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        <div className="direction-hero__left">
          <div className="direction-hero__intro">
            <div><p className="direction-hero__kicker">{brand} / {copy.eyebrow}</p><h1>{copy.heading}</h1></div>
            <span className="direction-hero__count">01 — {directionCount}</span>
          </div>
          <nav className="direction-hero__columns" aria-label={copy.searchHeading}>
            {directions.map((item, index) => (
              <Link key={`${index}-${item.href}`} href={item.href} className={`direction-hero__column${index === active ? " is-active" : ""}`} aria-current={index === active ? "true" : undefined} aria-label={`${item.title} – ${item.action}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)}>
                <span className="direction-hero__column-art" style={{ backgroundImage: `url("${imageUrl(item.image)}")` } as CSSProperties} aria-hidden="true" />
                <span className="direction-hero__column-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="direction-hero__column-label">{item.title}</span>
                <span className="direction-hero__column-expanded"><strong>{item.title}</strong><small>{item.action} ↗</small></span>
              </Link>
            ))}
          </nav>
          <div className="direction-hero__rail" aria-hidden="true"><span key={`${active}-${isRotationPaused ? "pause" : "run"}`} /></div>
        </div>
        <div className="direction-hero__right">
          {directions.map((item, index) => <img key={item.image} className={`direction-hero__image${index === active ? " is-active" : ""}`} src={imageUrl(item.image)} alt={index === active ? item.title : ""} aria-hidden={index !== active} />)}
          <div className="direction-hero__shade" />
          <div className="direction-hero__topline"><span>{brand} · {countryName} · {copy.searchHeading}</span><span>{String(active + 1).padStart(2, "0")} / {directionCount}</span></div>
          <div className="direction-hero__story" key={active}>
            <p className="direction-hero__eyebrow">{activeDirection.eyebrow} / {copy.eyebrow}</p>
            <h2>{activeDirection.title}</h2>
            <p>{activeDirection.description}</p>
            <Link href={activeDirection.href} className="direction-hero__cta">{activeDirection.action}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="direction-hero__footer" />
        </div>
      </section>
      <section className="country-pause" role="status"><strong>{copy.pauseTitle}</strong><span>{copy.pauseDescription}</span></section>
      <div className="country-ribbon">{brand} · {countryName}</div>
      {regionSlot}
      {topBanner}
      <div className="home-editorial">
        {promotionContent && <section className="promotions-editorial">
          <div className="editorial-shell">
            <div className="promotions-editorial__heading"><div><span className="editorial-kicker">{promotionContent.eyebrow}</span><h2>{promotionContent.title}</h2></div><p>{promotionContent.description}</p></div>
            <article className="promotions-empty">
              <div className="promotions-empty__image"><img src={imageUrl(promotionContent.image)} alt={promotionContent.imageAlt} loading="lazy" /></div>
              <div className="promotions-empty__body"><span className="promotions-pill">{promotionContent.eyebrow}</span><h3>{promotionContent.status}</h3><p>{promotionContent.description}</p><div className="promotions-empty__actions"><Link href={promotionContent.href} className="editorial-link">{promotionContent.action} ↗</Link></div><span className="promotions-empty__status">{promotionContent.status}</span></div>
            </article>
          </div>
        </section>}
        <section className="editorial-intro"><div className="editorial-shell editorial-intro__grid">
          <div><span className="editorial-kicker">{copy.introEyebrow}</span><h2>{copy.introTitle}</h2><p>{copy.introDescription}</p>
            <div className="editorial-intro__steps">{copy.workflowSteps.slice(0, 3).map((step, i) => <span key={step.title}><b>0{i + 1}</b>{step.title}</span>)}</div>
          </div>
          <figure className="editorial-intro__visual"><img src={imageUrl(introImage)} alt={copy.introTitle} loading="lazy" /><figcaption>{copy.introEyebrow} · {countryName}</figcaption></figure>
        </div></section>
        <section className="editorial-workflow"><div className="editorial-shell"><p className="editorial-kicker">{copy.workflowTitle}</p><div className="editorial-steps">{copy.workflowSteps.map((step, i) => <article key={step.title}><b>0{i + 1}</b><h3>{step.title}</h3><p>{step.description}</p></article>)}</div></div></section>
        {middleBanner}
        <section className="editorial-jobs"><div className="editorial-shell">
          <div className="editorial-section-head"><div><span className="editorial-kicker">{copy.jobsTitle}</span><h2>{copy.jobsDescription}</h2></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>
          {publicFeeds && jobsFeed?.state === "loading" && <div className="editorial-empty-jobs" role="status" aria-busy="true"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{publicFeeds.copy.loading}</h3><div className="editorial-feed-skeleton"><span /><span /><span /></div></div></div>}
          {publicFeeds && jobsFeed?.state === "error" && <div className="editorial-empty-jobs editorial-feed-error" role="alert"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{publicFeeds.copy.unavailable}</h3><p>{copy.pauseDescription}</p></div><button type="button" onClick={jobsFeed.retry}>{publicFeeds.copy.retry}</button></div>}
          {publicFeeds && jobsFeed?.state === "ready" && jobsFeed.total > 0 && <div className="editorial-empty-jobs" role="status"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{jobsFeed.total} {publicFeeds.copy.jobsCount}</h3><p>{copy.pauseDescription}</p></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>}
          {(!publicFeeds || jobsFeed?.state === "ready" && jobsFeed.total === 0) && <div className="editorial-empty-jobs" role="status"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{copy.jobsEmpty}</h3><p>{copy.pauseDescription}</p></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>}
        </div></section>
        <section className="editorial-audiences"><div className="editorial-shell">
          <div className="editorial-section-head"><div><span className="editorial-kicker">{copy.audienceTitle}</span><h2>{copy.profilesTitle}</h2></div><p>{copy.profilesEmpty}</p></div>
          <div className="editorial-audiences__grid">{audienceCards.map((card, index) => <article className="editorial-audience" key={card.title}><img src={card.image ? imageUrl(card.image) : imageUrl(directions[index % directions.length].image)} alt={card.title} loading="lazy" /><div className="editorial-audience__body"><span className="editorial-audience__number">{String(index + 1).padStart(2, "0")} / {brand} · {countryName}</span><h3>{card.title}</h3><p>{card.description}</p><span className="editorial-audience__status">{card.action}</span></div></article>)}</div>
          <p className="editorial-audiences__note">{copy.pauseDescription}</p>
        </div></section>
        <section className="editorial-stats"><div className="editorial-shell editorial-stats__grid">{statistics.map(stat => <div className="editorial-stat" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div></section>
        <section className="editorial-top"><div className="editorial-shell editorial-top__layout"><div><span className="editorial-kicker">{copy.profilesTitle}</span><h2>{copy.profilesTitle}</h2>
          {publicFeeds && profilesFeed?.state === "loading" && <div role="status" aria-busy="true"><p>{publicFeeds.copy.loading}</p><div className="editorial-feed-skeleton"><span /><span /></div></div>}
          {publicFeeds && profilesFeed?.state === "error" && <div role="alert"><p>{publicFeeds.copy.unavailable}</p><button type="button" className="editorial-feed-retry" onClick={profilesFeed.retry}>{publicFeeds.copy.retry}</button></div>}
          {publicFeeds && profilesFeed?.state === "ready" && <p role="status">{profilesFeed.total > 0 ? `${profilesFeed.total} ${publicFeeds.copy.profilesCount}` : copy.profilesEmpty}</p>}
          {!profilesFeed && <p>{copy.profilesEmpty}</p>}
          <Link href={directions[0]?.href ?? "/"} className="editorial-link">{directions[0]?.action} ↗</Link></div>
          <div className="editorial-top__card"><img src={imageUrl(profileImage)} alt={copy.introTitle} loading="lazy" /><div><Star size={22} strokeWidth={1.5} /><h3>{publicFeeds && profilesFeed?.state === "ready" ? profilesFeed.total > 0 ? `${profilesFeed.total} ${publicFeeds.copy.profilesCount}` : copy.profilesEmpty : publicFeeds && profilesFeed?.state === "error" ? publicFeeds.copy.unavailable : publicFeeds?.copy.loading ?? copy.profilesEmpty}</h3><p>{copy.pauseDescription}</p></div></div>
        </div></section>
        <section className="editorial-categories"><div className="editorial-shell"><div className="editorial-section-head"><div><span className="editorial-kicker">{copy.categoriesTitle}</span><h2>{copy.categoriesTitle}</h2><p>{copy.categoriesDescription}</p></div></div>
          <div className="editorial-categories__grid">{categoryCards.map(card => <Link key={card.title} href={card.href} className="editorial-category"><div><h3>{card.title}</h3><p>{card.description}</p></div><span>{card.action} ↗</span></Link>)}</div>
        </div></section>
        {extraSections}
        <section className="editorial-information"><div className="editorial-shell"><div className="editorial-section-head"><div><span className="editorial-kicker">{copy.infoTitle}</span><h2>{copy.infoTitle}</h2></div></div>
          <div className="editorial-information__grid">{infoCards.map((card, i) => <Link key={card.title} href={card.href} className="editorial-information__item"><span>0{i + 1} / {brand.toLocaleUpperCase()}</span><h3>{card.title} ↗</h3><p>{card.description}</p></Link>)}</div>
        </div></section>
        <div className="editorial-footer-strip"><div className="editorial-shell editorial-footer-strip__inner"><span><MapPin aria-hidden="true" />{countryName}</span><span><Wrench aria-hidden="true" />{copy.categoriesTitle}</span><span><ShieldCheck aria-hidden="true" />{copy.infoTitle}</span></div></div>
      </div>
    </main>
  );
}