import { Globe2 } from "lucide-react";
import { Link } from "wouter";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import { ExpansionVote } from "@/components/layout/ExpansionVote";

const platforms = [
  { market: "ro", name: "masterbun.ro", href: "https://www.masterbun.ro/" },
  { market: "pl", name: "dobrymistrz.pl", href: "https://dobrymistrz.pl/" },
  { market: "it", name: "mastrolavoro.it", href: "https://mastrolavoro.it/" },
  { market: "hu", name: "szakmester.hu", href: "https://www.szakmester.hu/" },
  { market: "at", name: "fachmeister.eu/at", href: "https://www.fachmeister.eu/at" },
  { market: "de", name: "fachmeister.eu/de", href: "https://www.fachmeister.eu/de" },
  { market: "nl", name: "werkbijons.eu", href: "https://www.werkbijons.eu/" },
  { market: "si", name: "mojmajstor.eu/slovenija", href: "/slovenija" },
  { market: "hr", name: "mojmajstor.eu/hrvatska", href: "/hrvatska" },
  { market: "rs", name: "mojmajstor.eu/srbija", href: "/srbija?script=lat" },
  { market: "ba", name: "mojmajstor.eu/bosna", href: "/bosna" },
  { market: "me", name: "mojmajstor.eu/crna-gora", href: "/crna-gora" },
  { market: "mk", name: "mojmajstor.eu/makedonija", href: "/makedonija" },
];
const flagUrl = (market: string) => `${import.meta.env.BASE_URL}flags/${market}.svg`;

const platformText: Record<CountryHomeLocale, {
  eyebrow: string; heading: string; description: string; openLink: string;
}> = {
  si: { eyebrow: "Partnerske platforme", heading: "Povezana spletna mesta", description: "Obiščite naše platforme za druge države.", openLink: "Odpre povezavo v novem zavihku" },
  hr: { eyebrow: "Partnerske platforme", heading: "Naše platforme u drugim državama", description: "Odaberite platformu za drugu državu.", openLink: "Otvori poveznicu u novoj kartici" },
  ba: { eyebrow: "Partnerske platforme", heading: "Naše platforme u drugim državama", description: "Odaberite platformu za drugu državu.", openLink: "Otvara vezu u novoj kartici" },
  me: { eyebrow: "Partnerske platforme", heading: "Naše platforme u drugim državama", description: "Odaberite platformu za drugu državu.", openLink: "Otvara vezu u novom prozoru" },
  mk: { eyebrow: "Партнерски платформи", heading: "Наши платформи во други земји", description: "Изберете платформа за друга земја.", openLink: "Ја отвора врската во нов таб" },
  "rs-lat": { eyebrow: "Partnerske platforme", heading: "Naše platforme u drugim zemljama", description: "Izaberite platformu za drugu zemlju.", openLink: "Otvara vezu u novoj kartici" },
  "rs-cyr": { eyebrow: "Партнерске платформе", heading: "Наше платформе у другим земљама", description: "Изаберите платформу за другу земљу.", openLink: "Отвара везу у новој картици" },
};

export function CountryInternationalSections({ locale }: { locale: CountryHomeLocale }) {
  const text = platformText[locale];
  const currentMarket = locale === "rs-lat" || locale === "rs-cyr" ? "rs" : locale;
  const otherPlatforms = platforms.filter(platform => platform.market !== currentMarket);

  return (
    <>
      <section className="country-sister-platforms" aria-labelledby="country-sister-platforms-heading">
        <div className="country-sister-platforms__inner">
          <span className="country-sister-platforms__eyebrow"><Globe2 size={15} aria-hidden="true" />{text.eyebrow}</span>
          <h2 id="country-sister-platforms-heading">{text.heading}</h2>
          <p>{text.description}</p>
          <nav className="country-sister-platforms__grid" aria-label={text.eyebrow}>
            {otherPlatforms.map(platform => {
              const href = platform.market === "rs" ? `/srbija?script=${locale === "rs-cyr" ? "cyr" : "lat"}` : platform.href;
              const content = <><img className="country-sister-platforms__flag" src={flagUrl(platform.market)} alt="" aria-hidden="true" loading="eager"/><strong>{platform.name}</strong><small aria-hidden="true">↗</small></>;
              return ["si","hr","rs","ba","me","mk"].includes(platform.market)
                ? <Link key={platform.market} href={href} aria-label={`${platform.name} — ${text.openLink}`}>{content}</Link>
                : <a key={platform.market} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${platform.name} — ${text.openLink}`}>{content}</a>;
            })}
          </nav>
        </div>
      </section>
      <ExpansionVote locale={locale} />
    </>
  );
}