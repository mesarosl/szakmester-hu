import copy from '../data/coming-soon-copy.json';
import { BrandMark } from '../components/BrandMark';
import { PurposeList } from '../components/PurposeList';
import { NetworkInfo } from '../components/NetworkInfo';

export function Home() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <span data-site-slogan="true" style={{ fontSize: "clamp(.85rem,1.5vw,1.1rem)", fontWeight: 600, textAlign: "center", minWidth: 0, color: "#f97316" }}>Lavoriamo insieme!</span>
        <a className="brand" href="#top" aria-label="mastrolavoro.it, inizio pagina">
          <BrandMark className="brand-mark" />
        </a>
        <div className="top-note"><span className="status-dot" aria-hidden="true" />Prossimamente</div>
      </header>
      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.headlineStart}<br /><em>{copy.headlineEnd}</em></h1>
          <p className="hero-lead">{copy.intro}</p>
        </div>
        <div className="hero-stamp" aria-label="mastrolavoro.it, prossimamente">
          <div className="stamp-inner">
            <BrandMark className="brand-mark stamp-mark" />
            <span className="stamp-small">Italia · Europa</span>
            <span className="stamp-bottom">{copy.heroStampLine}</span>
          </div>
        </div>
      </section>
      <div className="ticker" aria-label="Professionisti, lavori, opportunità, annunci e prodotti">
        <div className="ticker-track">
          {['Professionisti', 'Lavori', 'Opportunità', 'Annunci', 'Prodotti'].map((item) => (
            <span className="ticker-item" key={item}>{item}</span>
          ))}
        </div>
      </div>
      <section className="promise" id="progetto">
        <div className="promise-head">
          <div><p className="section-kicker">{copy.purposeEyebrow}</p><h2>{copy.purposeHeading}</h2></div>
          <p className="promise-intro">{copy.purposeIntro}</p>
        </div>
        <PurposeList />
      </section>
      <NetworkInfo />
      <section className="closing">
        <div><h2>{copy.closingHeading}</h2><p className="closing-note">{copy.closingNote}</p></div>
        <div className="closing-wordmark"><BrandMark className="brand-mark" /></div>
      </section>
      <footer className="footer">
        <span><strong>mastrolavoro.it</strong> · {copy.footerNote}</span>
        <span>{copy.footerPromise}</span>
      </footer>
    </main>
  );
}