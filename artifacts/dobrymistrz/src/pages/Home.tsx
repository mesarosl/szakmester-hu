import copy from '../data/coming-soon-copy.json';
import { BrandMark } from '../components/BrandMark';
import { Catalogue } from '../components/Catalogue';
import { PurposeList } from '../components/PurposeList';
import { CategoryNames } from '../components/CategoryNames';
import { NetworkInfo } from '../components/NetworkInfo';

export function Home() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="dobrymistrz.pl — początek strony">
          <BrandMark className="brand-mark" />
        </a>
        <span data-site-slogan="true" style={{ fontSize: "clamp(.85rem,1.5vw,1.1rem)", fontWeight: 600, textAlign: "center", minWidth: 0, color: "#f97316" }}>Pracujmy razem!</span>
        <div className="top-note">
          <span className="status-dot" aria-hidden="true" />
          Wkrótce
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>
            {copy.headlineStart}
            <br />
            <em>{copy.headlineEnd}</em>
          </h1>
          <p className="hero-lead">{copy.intro}</p>
        </div>
        <div className="hero-stamp" aria-label="dobrymistrz.pl, wkrótce">
          <div className="stamp-inner">
            <BrandMark className="brand-mark stamp-mark" />
            <span className="stamp-small">Polska · Europa</span>
            <span className="stamp-bottom">{copy.heroStampLine}</span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-label="Fachowcy, zlecenia, praca, ogłoszenia i produkty">
        <div className="ticker-track">
          {['Fachowcy', 'Zlecenia', 'Możliwości pracy', 'Ogłoszenia', 'Produkty'].map((item) => (
            <span className="ticker-item" key={item}>
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="promise" id="o-projekcie">
        <div className="promise-head">
          <div>
            <p className="section-kicker">{copy.purposeEyebrow}</p>
            <h2>{copy.purposeHeading}</h2>
          </div>
          <p className="promise-intro">{copy.purposeIntro}</p>
        </div>
        <PurposeList />
      </section>

      <NetworkInfo />
      <Catalogue />

      <section className="closing">
        <div>
          <h2>{copy.closingHeading}</h2>
          <p className="closing-note">{copy.closingNote}</p>
        </div>
        <div className="closing-wordmark">
          <BrandMark className="brand-mark" />
        </div>
      </section>

      <CategoryNames />

      <footer className="footer">
        <span>
          <strong>dobrymistrz.pl</strong> · {copy.footerNote}
        </span>
        <span>{copy.footerPromise}</span>
      </footer>
    </main>
  );
}