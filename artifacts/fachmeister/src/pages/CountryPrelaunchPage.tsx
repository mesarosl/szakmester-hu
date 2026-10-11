import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowUpRight, CircleAlert, ShoppingBag, UserRoundCog } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { countryPath, type PublicCountry } from "@/lib/country-routes";
import "@/country-parity.css";

export function CountryPrelaunchPage({ page }: { page: "meisteranzeigen" | "webshop" }) {
  const [location] = useLocation();
  const country: PublicCountry = location.startsWith("/at") ? "at" : "de";
  const market = country === "at" ? "Österreich" : "Deutschland";
  const locale = country === "at" ? "de-AT" : "de-DE";
  const ads = page === "meisteranzeigen";
  useEffect(() => {
    document.documentElement.lang = locale;
    return () => { document.documentElement.lang = "de"; };
  }, [locale]);
  const shopTitle = "Online-Marktplatz und Vermietung";
  const title = ads ? "Meisteranzeigen" : shopTitle;
  const description = ads
    ? `Informationen zu Meisteranzeigen für ${market}. Öffentliche Anzeigen und Einreichungen sind derzeit pausiert.`
    : `Der Fachmeister-Bereich für Online-Marktplatz und Vermietung in ${market} ist noch nicht eröffnet. Es sind keine Produkte oder Preise verfügbar.`;
  useSeo({ title: `${title} · ${market} | Fachmeister`, description, canonical: `/${country}/${page}` });
  const destinations = [
    ["Fachbetriebssuche", countryPath(country, "/masters-search")],
    ["Aufträge & Jobs", countryPath(country, "/jobs")],
    ["Arbeitssuchende", countryPath(country, "/worker-search")],
    ["Meisteranzeigen", `/${country}/meisteranzeigen`],
    [shopTitle, `/${country}/webshop`],
  ];
  return <main className="country-prelaunch">
    <header className="country-prelaunch__head"><Link href={`/${country}`} className="country-prelaunch__back"><ArrowLeft aria-hidden="true" /> Zur Länderübersicht</Link><span>Fachmeister · {market}</span></header>
    <section className="country-prelaunch__hero">
      <div className="country-prelaunch__copy">
        <p className="editorial-kicker">{ads ? "Für Fachbetriebe" : "Fachbedarf"} · {market}</p>
        <h1>{ads ? "Meisteranzeigen" : "Online-Marktplatz und Vermietung kommen später."}</h1>
        <p className="country-prelaunch__lead">{description}</p>
        <div className="country-prelaunch__status" role="status"><CircleAlert aria-hidden="true" /><div><strong>{ads ? "Anzeigenbereich in Vorbereitung" : "Noch keine Produkte verfügbar"}</strong><p>{ads ? "Es können derzeit keine öffentlichen Meisteranzeigen erstellt oder veröffentlicht werden." : "Es werden keine Artikel, Preise oder Bestellmöglichkeiten dargestellt."}</p></div></div>
      </div>
      <div className="country-prelaunch__illustration" aria-hidden="true">{ads ? <UserRoundCog /> : <ShoppingBag />}</div>
    </section>
    <section className="country-prelaunch__nav">
      <p className="editorial-kicker">Fachmeister in {market}</p><h2>Weitere Bereiche</h2>
      <div>{destinations.map(([label, href]) => <Link href={href} key={href} className="country-prelaunch__destination">{label}<ArrowUpRight aria-hidden="true" /></Link>)}</div>
      <Link href={countryPath(country, "/info")} className="editorial-link">Informationen zum Plattformstatus <ArrowUpRight aria-hidden="true" /></Link>
    </section>
  </main>;
}
