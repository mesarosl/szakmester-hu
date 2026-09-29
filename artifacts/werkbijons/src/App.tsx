function App() {
  const heroImage = `${import.meta.env.BASE_URL}images/hero-tradesperson.webp`;

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Ga naar de inhoud</a>
      <header className="masthead">
        <div className="masthead-inner">
          <a className="wordmark" href="#top" aria-label="WerkBijOns — naar boven">
            <span className="wordmark-blue">WERK</span><span className="wordmark-light">BIJONS</span>
          </a>
          <nav className="main-nav" aria-label="Hoofdnavigatie">
            <a href="#over">Over WerkBijOns</a>
            <a href="#categorieen">Categorieën</a>
            <a className="nav-status" href="#status">Huidige status</a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-heading">
          <img
            className="hero-image"
            src={heroImage}
            alt="Vakman aan het werk bij een elektrische installatie"
            width="1408"
            height="768"
            fetchPriority="high"
          />
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow">Een Nederlands platform in voorbereiding</span>
              <h1 id="hero-heading">Vakwerk begint <br />bij <span>elkaar vinden.</span></h1>
              <p className="hero-description">
                WerkBijOns werkt aan een overzichtelijke plek rond vakmensen en hun werk. We delen hier wat al duidelijk is — en wat nog in ontwikkeling is.
              </p>
              <div className="hero-actions">
                <a className="button" href="#over">Ontdek WerkBijOns</a>
                <a className="button button-secondary" href="#status">Bekijk de status</a>
              </div>
            </div>
          </div>
          <div className="hero-bottom-line" aria-hidden="true" />
        </section>

        <section className="status-band" id="status" aria-labelledby="status-heading" role="status">
          <div className="status-band-inner">
            <span className="status-mark" aria-hidden="true" />
            <div>
              <strong id="status-heading">WerkBijOns is nog niet geopend.</strong>
              <p>Categorieën worden vertaald en gecontroleerd. Aanbod bekijken en registreren is op dit moment nog niet mogelijk.</p>
            </div>
          </div>
        </section>

        <section className="intro-section" id="over" aria-labelledby="intro-heading">
          <div className="section-shell intro-grid">
            <div className="intro-copy">
              <span className="section-kicker">Over WerkBijOns</span>
              <h2 id="intro-heading">Een helder vertrekpunt voor vakwerk.</h2>
              <p>
                WerkBijOns is in ontwikkeling als informatief platform voor Nederland. De bedoeling is om straks een duidelijk overzicht te bieden van vakgebieden en de mensen die daarin werken.
              </p>
              <p className="intro-note">
                Dit is een informatieve homepage. Er zijn nog geen openbare profielen of aanbiedingen beschikbaar.
              </p>
            </div>
            <div className="editorial-visual" aria-label="Over WerkBijOns">
              <div className="visual-panel">
                <span className="visual-index">WERKBIJONS / IN ONTWIKKELING</span>
                <div>
                  <blockquote>Goed werk verdient een plek die duidelijk begint.</blockquote>
                  <p>We bouwen eerst aan een zorgvuldige basis en heldere informatie.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="category-section" id="categorieen" aria-labelledby="categories-heading">
          <div className="section-shell">
            <div className="section-heading">
              <span className="section-kicker">Vakgebieden</span>
              <h2 id="categories-heading">Categorieën in voorbereiding.</h2>
              <p>
                De categorieën worden momenteel naar het Nederlands vertaald en inhoudelijk beoordeeld. We tonen ze pas wanneer de benamingen en indeling zijn nagekeken.
              </p>
            </div>
            <div className="category-notice" role="note">
              <span className="notice-symbol" aria-hidden="true">i</span>
              <div>
                <h3>Er zijn nog geen categorieën te bekijken.</h3>
                <p>
                  We publiceren hier geen voorlopige of onbevestigde lijst. Ook openbare aanbiedingen en registratie zijn nog niet beschikbaar.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="process-section" aria-labelledby="approach-heading">
          <div className="section-shell">
            <div className="process-heading">
              <div className="section-heading">
                <span className="section-kicker">Een zorgvuldige start</span>
                <h2 id="approach-heading">Eerst duidelijkheid, dan aanbod.</h2>
                <p>We houden de informatie op deze pagina actueel en maken geen functies zichtbaar die nog niet klaar zijn.</p>
              </div>
              <p className="process-heading-aside">Zo weet je waar WerkBijOns staat, zonder vooruit te lopen op wat nog wordt uitgewerkt.</p>
            </div>
            <div className="process-rows">
              <article className="process-row">
                <span className="process-number">FASE 01</span>
                <h3>Lokaliseren</h3>
                <p>Categoriebenamingen worden passend gemaakt voor de Nederlandse taal.</p>
              </article>
              <article className="process-row">
                <span className="process-number">FASE 02</span>
                <h3>Controleren</h3>
                <p>De inhoud en indeling worden beoordeeld voordat categorieën worden getoond.</p>
              </article>
              <article className="process-row">
                <span className="process-number">FASE 03</span>
                <h3>Informeren</h3>
                <p>Wanneer er iets verandert, wordt de status op deze pagina aangepast.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="closing-section" aria-labelledby="closing-heading">
          <div className="section-shell closing-layout">
            <div className="closing-copy">
              <span className="section-kicker">De huidige stand</span>
              <h2 id="closing-heading">Nog niet beschikbaar — wel in voorbereiding.</h2>
              <p>
                Op dit moment kun je nog geen aanbod bekijken of een account registreren. Deze pagina geeft alleen informatie over de ontwikkeling van WerkBijOns.
              </p>
            </div>
            <a className="closing-link" href="#top">Terug naar boven <span aria-hidden="true">↑</span></a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-domain">WerkBijOns.eu</span>
          <span className="footer-note">Een Nederlands platform in voorbereiding.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;