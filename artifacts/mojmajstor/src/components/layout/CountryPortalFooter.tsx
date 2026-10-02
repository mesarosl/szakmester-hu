import { ArrowUpRight, Globe2 } from "lucide-react";
import { Link } from "wouter";
import type { CountryLocale } from "@/lib/country-catalogue";
import {
  getCountryRoleCopy,
  REGISTRATION_ROLES,
  type RegistrationRole,
} from "@/components/layout/CountryRoleRegistration";

type MarketCode = "si" | "hr" | "rs" | "ba" | "me" | "mk";
type PageLabels = Record<
  "information" | "privacy" | "cookies" | "terms" | "about" | "contact" | "howItWorks" | "advertising" | "imprint" | "pricing" | "rules",
  string
>;
type FooterLinks = Array<{ href: string; label: string }>;

const footerHeadings: Record<CountryLocale, {
  navigation: string;
  information: string;
  country: string;
  contact: string;
  login: string;
}> = {
  si: { navigation: "Hitra navigacija", information: "Informacije in pogoji", country: "Države", contact: "Podpora", login: "Prijava" },
  hr: { navigation: "Brza navigacija", information: "Informacije i uvjeti", country: "Države", contact: "Podrška", login: "Prijava" },
  ba: { navigation: "Brza navigacija", information: "Informacije i uslovi", country: "Države", contact: "Podrška", login: "Prijava" },
  me: { navigation: "Brza navigacija", information: "Informacije i uslovi", country: "Države", contact: "Podrška", login: "Prijava" },
  mk: { navigation: "Брза навигација", information: "Информации и услови", country: "Земји", contact: "Поддршка", login: "Најава" },
  "rs-lat": { navigation: "Brza navigacija", information: "Informacije i uslovi", country: "Države", contact: "Podrška", login: "Prijava" },
  "rs-cyr": { navigation: "Брза навигација", information: "Информације и услови", country: "Државе", contact: "Подршка", login: "Пријава" },
};

export function CountryPortalFooter({
  locale,
  country,
  countryNames,
  brandHref,
  homeLabel,
  pausedLabel,
  loginHref,
  loginLabel,
  navigationLinks,
  informationLabels,
  informationLinks,
  countryHref,
  roleHref,
}: {
  locale: CountryLocale;
  country: string;
  countryNames: Record<MarketCode, string>;
  brandHref: string;
  homeLabel: string;
  pausedLabel: string;
  loginHref: string;
  loginLabel: string;
  navigationLinks: FooterLinks;
  informationLabels: PageLabels;
  informationLinks: Record<keyof PageLabels, string>;
  countryHref: (country: MarketCode) => string;
  roleHref: (role: RegistrationRole) => string;
}) {
  const headings = footerHeadings[locale];
  const roles = getCountryRoleCopy(locale);
  const legalLabels: Array<keyof PageLabels> = [
    "information",
    "about",
    "howItWorks",
    "contact",
    "advertising",
    "pricing",
    "terms",
    "rules",
    "privacy",
    "cookies",
    "imprint",
  ];
  const marketCodes: MarketCode[] = ["si", "hr", "rs", "ba", "me", "mk"];

  return (
    <footer className="country-footer">
      <div className="country-footer__content">
        <div className="country-footer__brand">
          <Link href={brandHref} className="country-brand" aria-label={`MojMajstor — ${country}`}>
            <span className="brand-script">moj</span>
            <span className="brand-word">MAJSTOR</span>
            <span className="brand-domain">.eu</span>
          </Link>
          <p>{pausedLabel}</p>
          <span className="country-footer__badge">{country}</span>
        </div>

        <nav className="country-footer__column" aria-labelledby="country-footer-nav-heading">
          <h2 id="country-footer-nav-heading">{headings.navigation}</h2>
          {navigationLinks.map((link, index) => (
            <Link href={link.href} key={`${link.href}-${index}`}>{link.label}</Link>
          ))}
          <Link href={loginHref}>{loginLabel}</Link>
          {REGISTRATION_ROLES.map((role) => (
            <Link href={roleHref(role)} key={role}>{roles.roles[role].label}</Link>
          ))}
        </nav>

        <nav className="country-footer__column" aria-labelledby="country-footer-info-heading">
          <h2 id="country-footer-info-heading">{headings.information}</h2>
          {legalLabels.map((key) => (
            <Link href={informationLinks[key]} key={key}>{informationLabels[key]}</Link>
          ))}
        </nav>

        <div className="country-footer__column country-footer__markets">
          <h2>{headings.country}</h2>
          <p><Globe2 size={15} aria-hidden="true" />{countryNames[locale === "rs-lat" || locale === "rs-cyr" ? "rs" : locale]}</p>
          <nav aria-label={headings.country}>
            {marketCodes.map((market) => (
              <Link href={countryHref(market)} key={market}>{countryNames[market]}</Link>
            ))}
          </nav>
          <Link className="country-footer__contact" href={informationLinks.contact}>
            {headings.contact}<ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <p className="country-footer__status">{roles.paused}</p>
        </div>
      </div>
      <div className="country-footer__bottom">
        <span>© MojMajstor.eu · {country}</span>
        <span>{homeLabel}</span>
      </div>
    </footer>
  );
}