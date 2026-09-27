function App() {
  const heroImage = `${import.meta.env.BASE_URL}images/hero-tradesperson.webp`;

  return (
    <div className="site-shell">
      <header className="masthead">
        <div className="masthead-inner">
          <div className="wordmark" aria-label="WerkBijOns">
            <span className="wordmark-orange">WERK</span><span className="wordmark-light">BIJONS</span>
          </div>
          <span className="masthead-note">Binnenkort online</span>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-heading">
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
              <span className="eyebrow">WerkBijOns is in de maak</span>
              <h1 id="hero-heading">Goed werk begint <br />bij de <span>juiste mensen.</span></h1>
              <p className="hero-description">
                Een nieuwe plek voor mensen die een vakman zoeken en vakmensen die hun werk verstaan. We bouwen eraan.
              </p>
            </div>
          </div>
          <div className="hero-bottom-line" aria-hidden="true" />
        </section>

        <section className="information" aria-labelledby="information-heading">
          <div className="information-inner">
            <p className="status-label" data-testid="status-coming-soon">Binnenkort beschikbaar</p>
            <div>
              <h2 id="information-heading">Nog even geduld.</h2>
              <p>
                WerkBijOns is nog niet geopend. Achter de schermen werken we aan een plek waar goed vakwerk en de mensen die het nodig hebben elkaar straks kunnen vinden.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-domain">werkbijons.eu</span>
          <span>WerkBijOns is in voorbereiding.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;