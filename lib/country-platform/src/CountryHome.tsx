import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowUpRight, BriefcaseBusiness, ChevronLeft, ChevronRight, MapPin, ShieldCheck, Star, Wrench } from "lucide-react";
import type { CountryHomeProps } from "./types";
import { CountryWorkflowIllustration } from "./CountryWorkflowIllustration";
import "./styles.css";
import "./workflow-parity.css";

const imageUrl = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export function CountryHome(props: CountryHomeProps) {
  const { brand, countryName, copy, directions, introImage, profileImage, jobsHref, jobsAction, audienceCards, categoryCards, infoCards, statistics, regionSlot, guideLinks = [], extraSections, topBanner, middleBanner, promotionContent, publicFeeds, reassuranceCards, showInfoStrip = true, workflowLabels } = props;
  const [active, setActive] = useState(0);
  const [activeJobSlide, setActiveJobSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [infoIndex, setInfoIndex] = useState(0);
  const [infoPaused, setInfoPaused] = useState(false);
  const directionCount = String(directions.length).padStart(2, "0");
  const isRotationPaused = paused || focused;
  const infoMessages = copy.infoMessages;

  useEffect(() => {
    if (!showInfoStrip || infoPaused || infoMessages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setInfoIndex(index => (index + 1) % infoMessages.length), 5000);
    return () => window.clearInterval(timer);
  }, [infoPaused, infoMessages.length, showInfoStrip]);
  const jobsFeed = publicFeeds?.jobs;
  const profilesFeed = publicFeeds?.profiles;

  useEffect(() => {
    if (paused || focused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % directions.length), 8000);
    return () => window.clearTimeout(timer);
  }, [active, paused, focused, directions.length]);

  const activeDirection = directions[active];
  const jobSlides = copy.workflowSteps;
  return (
    <main className="country-platform-home">
      {showInfoStrip && <aside className="country-info-strip" aria-label={copy.infoTitle} onMouseEnter={() => setInfoPaused(true)} onMouseLeave={() => setInfoPaused(false)} onFocusCapture={() => setInfoPaused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInfoPaused(false); }}>
        <strong>INFO</strong>
        <span key={infoIndex} aria-live="polite">{infoMessages[infoIndex]}</span>
        <nav aria-label={copy.infoTitle}>{infoMessages.map((message, index) => <button key={`${index}-${message}`} type="button" aria-label={`${index + 1} / ${infoMessages.length}`} aria-current={index === infoIndex ? "true" : undefined} onClick={() => setInfoIndex(index)} />)}</nav>
      </aside>}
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
      <div className="home-editorial">
        {topBanner}
        <section className="country-pause" role="status"><strong>{copy.pauseTitle}</strong><span>{copy.pauseDescription}</span></section>
        <div className="country-ribbon">{brand} · {countryName}</div>
        {regionSlot}
        {middleBanner}
        {promotionContent && <section className="promotions-editorial">
          <div className="editorial-shell">
            <div className="promotions-editorial__heading"><div><span className="editorial-kicker">{promotionContent.eyebrow}</span><h2>{promotionContent.title}</h2></div><p>{promotionContent.description}</p></div>
            <article className="promotions-empty">
              <div className="promotions-empty__image"><img src={imageUrl(promotionContent.image)} alt={promotionContent.imageAlt} loading="lazy" /></div>
              <div className="promotions-empty__body"><span className="promotions-pill">{promotionContent.eyebrow}</span><h3>{promotionContent.status}</h3><p>{promotionContent.description}</p><div className="promotions-empty__actions"><Link href={promotionContent.href} className="editorial-link">{promotionContent.action} ↗</Link></div><span className="promotions-empty__status">{promotionContent.status}</span></div>
            </article>
          </div>
        </section>}
        <section className="country-home-news" aria-labelledby="country-home-news-heading">
          <div className="editorial-shell">
            <div><span className="editorial-kicker">{copy.newsTitle}</span><h2 id="country-home-news-heading">{copy.newsTitle}</h2></div>
            <p role="status">{copy.newsEmpty}</p>
          </div>
        </section>
        <section className="home-middle-guide" aria-label={copy.introEyebrow}><div className="home-middle-guide__content">
          <div><span className="editorial-kicker">{copy.introEyebrow}</span><h2>{copy.introTitle}</h2><p>{copy.introDescription}</p>
            <nav className="home-middle-guide__links" aria-label={copy.infoTitle}>{guideLinks.map(item => <Link key={item.href} href={item.href}>{item.label} ↗</Link>)}</nav>
          </div>
          </div>
          <figure className="home-middle-guide__visual"><img src={imageUrl(introImage)} alt={copy.introTitle} loading="lazy" /><figcaption>{copy.introEyebrow} · {countryName}</figcaption></figure>
        </section>
        <section className="editorial-stats"><div className="editorial-shell editorial-stats__grid">{statistics.map(stat => <div className="editorial-stat" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div></section>
        <section className="editorial-jobs"><div className="editorial-shell">
          <div className="editorial-section-head"><div><span className="editorial-kicker">{copy.jobsTitle}</span><h2>{copy.jobsDescription}</h2></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>
          {publicFeeds && jobsFeed?.state === "loading" && <div className="editorial-empty-jobs" role="status" aria-busy="true"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{publicFeeds.copy.loading}</h3><div className="editorial-feed-skeleton"><span /><span /><span /></div></div></div>}
          {publicFeeds && jobsFeed?.state === "error" && <div className="editorial-empty-jobs editorial-feed-error" role="alert"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{publicFeeds.copy.unavailable}</h3><p>{copy.pauseDescription}</p></div><button type="button" onClick={jobsFeed.retry}>{publicFeeds.copy.retry}</button></div>}
          {publicFeeds && jobsFeed?.state === "ready" && jobsFeed.total > 0 && <div className="editorial-empty-jobs" role="status"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{jobsFeed.total} {publicFeeds.copy.jobsCount}</h3><p>{copy.pauseDescription}</p></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>}
          {(!publicFeeds || jobsFeed?.state === "ready" && jobsFeed.total === 0) && <div className="editorial-empty-jobs" role="status"><div className="editorial-empty-jobs__icon"><BriefcaseBusiness aria-hidden="true" /></div><div><h3>{copy.jobsEmpty}</h3><p>{copy.pauseDescription}</p></div><Link href={jobsHref} className="editorial-link">{jobsAction} ↗</Link></div>}
        </div></section>
        <section className="editorial-home-category-ctas" aria-label={copy.categoriesTitle}>
          {categoryCards.slice(0, 2).map(card => <Link key={`home-cta-${card.title}`} href={card.href}><span>{copy.categoriesTitle}</span><strong>{card.title}</strong><small>{card.action} ↗</small></Link>)}
        </section>
        <section className="editorial-workflow editorial-job-explainer" aria-label={copy.workflowTitle}>
          <div className="editorial-shell">
            <div className="editorial-job-explainer__heading"><p className="editorial-kicker">{copy.workflowTitle}</p><span>{String(activeJobSlide + 1).padStart(2, "0")} / {String(jobSlides.length).padStart(2, "0")}</span></div>
            <article className="editorial-job-explainer__slide editorial-job-explainer__illustrated" key={activeJobSlide}>
              <div><b>{String(activeJobSlide + 1).padStart(2, "0")}</b><h2>{jobSlides[activeJobSlide].title}</h2><p>{jobSlides[activeJobSlide].description}</p></div>
              <figure>
                {jobSlides[activeJobSlide].image
                  ? <img src={imageUrl(jobSlides[activeJobSlide].image!)} alt={workflowLabels?.illustration ?? jobSlides[activeJobSlide].title} loading="lazy"/>
                  : <CountryWorkflowIllustration privacy={activeJobSlide === jobSlides.length - 1} label={workflowLabels?.illustration ?? jobSlides[activeJobSlide].title}/>}
                <figcaption>{workflowLabels?.illustration}</figcaption>
              </figure>
            </article>
            <div className="editorial-job-explainer__controls">
              <div>{jobSlides.map((slide, index) => <button key={`${index}-${slide.title}`} type="button" aria-label={`${index + 1} / ${jobSlides.length}`} aria-current={index === activeJobSlide ? "step" : undefined} onClick={() => setActiveJobSlide(index)} />)}</div>
              <span>
                <button type="button" aria-label={workflowLabels?.previous ?? "←"} disabled={activeJobSlide === 0} onClick={() => setActiveJobSlide(index => Math.max(0, index - 1))}><ChevronLeft aria-hidden="true" /></button>
                <button type="button" aria-label={workflowLabels?.next ?? "→"} disabled={activeJobSlide === jobSlides.length - 1} onClick={() => setActiveJobSlide(index => Math.min(jobSlides.length - 1, index + 1))}><ChevronRight aria-hidden="true" /></button>
              </span>
            </div>
          </div>
        </section>
        <section className="editorial-top"><div className="editorial-shell editorial-top__layout"><div><span className="editorial-kicker">{copy.profilesTitle}</span><h2>{copy.profilesTitle}</h2>
          {publicFeeds && profilesFeed?.state === "loading" && <div role="status" aria-busy="true"><p>{publicFeeds.copy.loading}</p><div className="editorial-feed-skeleton"><span /><span /></div></div>}
          {publicFeeds && profilesFeed?.state === "error" && <div role="alert"><p>{publicFeeds.copy.unavailable}</p><button type="button" className="editorial-feed-retry" onClick={profilesFeed.retry}>{publicFeeds.copy.retry}</button></div>}
          {publicFeeds && profilesFeed?.state === "ready" && <p role="status">{profilesFeed.total > 0 ? `${profilesFeed.total} ${publicFeeds.copy.profilesCount}` : copy.profilesEmpty}</p>}
          {!profilesFeed && <p>{copy.profilesEmpty}</p>}
          <Link href={directions[0]?.href ?? "/"} className="editorial-link">{directions[0]?.action} ↗</Link></div>
          <div className="editorial-top__card"><img src={imageUrl(profileImage)} alt={copy.introTitle} loading="lazy" /><div><Star size={22} strokeWidth={1.5} /><h3>{publicFeeds && profilesFeed?.state === "ready" ? profilesFeed.total > 0 ? `${profilesFeed.total} ${publicFeeds.copy.profilesCount}` : copy.profilesEmpty : publicFeeds && profilesFeed?.state === "error" ? publicFeeds.copy.unavailable : publicFeeds?.copy.loading ?? copy.profilesEmpty}</h3><p>{copy.pauseDescription}</p></div></div>
        </div></section>
        {extraSections}
        <section className="editorial-categories"><div className="editorial-shell"><div className="editorial-section-head"><div><span className="editorial-kicker">{copy.categoriesTitle}</span><h2>{copy.categoriesTitle}</h2><p>{copy.categoriesDescription}</p></div></div>
          <div className="editorial-categories__grid">{categoryCards.map(card => <Link key={card.title} href={card.href} className="editorial-category"><div><h3>{card.title}</h3><p>{card.description}</p></div><span>{card.action} ↗</span></Link>)}</div>
        </div></section>
        <section className="editorial-information"><div className="editorial-shell"><div className="editorial-section-head"><div><span className="editorial-kicker">{copy.infoTitle}</span><h2>{copy.infoTitle}</h2></div></div>
          <div className="editorial-information__grid">{infoCards.map((card, i) => <Link key={card.title} href={card.href} className="editorial-information__item"><span>0{i + 1} / {brand.toLocaleUpperCase()}</span><h3>{card.title} ↗</h3><p>{card.description}</p></Link>)}</div>
        </div></section>
        {reassuranceCards && <section className="editorial-reassurance" aria-label={copy.infoTitle}><div className="editorial-shell">{reassuranceCards.map((item, i) => <article key={item.title}><span>0{i + 1}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></section>}
        <div className="editorial-footer-strip"><div className="editorial-shell editorial-footer-strip__inner"><span><MapPin aria-hidden="true" />{countryName}</span><span><Wrench aria-hidden="true" />{copy.categoriesTitle}</span><span><ShieldCheck aria-hidden="true" />{copy.infoTitle}</span></div></div>
      </div>
    </main>
  );
}