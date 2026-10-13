import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { countryPath, type PublicCountry } from "@/lib/country-routes";
import "@/country-parity.css";

export function CountryPrelaunchPage({ page }: { page: "meisteranzeigen" | "webshop" }) {
  const [location] = useLocation();
  const country: PublicCountry = location.startsWith("/at") ? "at" : "de";
  const market = country === "at" ? "Österreich" : "Deutschland";
  const locale = country === "at" ? "de-AT" : "de-DE";
  const ads = page === "meisteranzeigen";
  const marketCode = country.toUpperCase();
  const shopUrl = `${import.meta.env.BASE_URL}premium-shop/index.php?country=${marketCode}`;
  useEffect(() => {
    document.documentElement.lang = locale;
    return () => { document.documentElement.lang = "de"; };
  }, [locale]);
  useEffect(() => {
    if (!ads) window.location.replace(shopUrl);
  }, [ads, shopUrl]);
  const shopTitle = "Online-Marktplatz und Vermietung";
  const title = ads ? "Meisteranzeigen" : shopTitle;
  const description = ads
    ? `Verwalten Sie Ihre Fachbetriebsanzeigen für ${market}: nach Gewerk filtern, Entwürfe bearbeiten und eigene Einträge im Blick behalten.`
    : `Öffnen Sie den Fachmeister-Marktplatz für ${market} mit dem vorhandenen Produkt- und Bestellbereich.`;
  useSeo({ title: `${title} · ${market} | Fachmeister`, description, canonical: `/${country}/${page}` });
  const destinations = [
    ["Fachbetriebssuche", countryPath(country, "/masters-search")],
    ["Aufträge & Jobs", countryPath(country, "/jobs")],
    ["Arbeitssuchende", countryPath(country, "/worker-search")],
    ["Meisteranzeigen", `/${country}/meisteranzeigen`],
    [shopTitle, `/${country}/webshop`],
  ];
  if (ads) return <main className="country-public-main master-ads-page">
    <header className="country-public-hero country-public-hero--ads">
      <div className="country-public-hero__inner">
        <p className="country-public-eyebrow">FACHMEISTER.EU <i /> FÜR FACHBETRIEBE <i /> {market.toLocaleUpperCase(locale)}</p>
        <h1>Meisteranzeigen<br /><em>für Ihr Gewerk.</em></h1>
        <p className="country-public-hero__lead">{description}</p>
      </div>
    </header>
    <section aria-labelledby="submit-heading" className="master-ads-intro">
      <p className="editorial-kicker">Fachbetriebs-Konto</p>
      <h2 id="submit-heading">Eigene Anzeigen verwalten</h2>
      <p>Öffentliche Anzeigen bleiben bis zur Freigabe privat. Melden Sie sich mit Ihrem Fachbetriebs-Konto an, um Anzeigen anzulegen, zu bearbeiten und nach Gewerken zu organisieren.</p>
    </section>
    <section className="master-ads-module-slot" aria-label="Anzeigenverwaltung" />
  </main>;
  return <main className="country-prelaunch">
    <header className="country-prelaunch__head"><Link href={`/${country}`} className="country-prelaunch__back"><ArrowLeft aria-hidden="true" /> Zur Länderübersicht</Link><span>Fachmeister · {market}</span></header>
    <section className="country-prelaunch__hero">
      <div className="country-prelaunch__copy">
        <p className="editorial-kicker">Online-Marktplatz · {market}</p>
        <h1>Fachbedarf finden.<br />Direkt im Marktplatz.</h1>
        <p className="country-prelaunch__lead">{description}</p>
        <a className="country-market-launch" href={shopUrl}>Marktplatz öffnen <ArrowUpRight aria-hidden="true" /></a>
      </div>
      <div className="country-prelaunch__illustration" aria-hidden="true"><ShoppingBag /></div>
    </section>
    <section className="country-prelaunch__nav">
      <p className="editorial-kicker">Fachmeister in {market}</p><h2>Weitere Bereiche</h2>
      <div>{destinations.map(([label, href]) => <Link href={href} key={href} className="country-prelaunch__destination">{label}<ArrowUpRight aria-hidden="true" /></Link>)}</div>
      <a href={shopUrl} className="editorial-link">Zum vorhandenen Marktplatz <ArrowUpRight aria-hidden="true" /></a>
    </section>
  </main>;
}
