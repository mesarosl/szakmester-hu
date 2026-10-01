import { Globe2 } from "lucide-react";
import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import { ExpansionVote } from "@/components/layout/ExpansionVote";

const platforms = [
  { market: "hu", flag: "🇭🇺", name: "szakmester.hu", href: "https://www.szakmester.hu/" },
  { market: "at", flag: "🇦🇹", name: "fachmeister.eu/at", href: "https://www.fachmeister.eu/at" },
  { market: "de", flag: "🇩🇪", name: "fachmeister.eu/de", href: "https://www.fachmeister.eu/de" },
  { market: "nl", flag: "🇳🇱", name: "werkbijons.eu", href: "https://www.werkbijons.eu/" },
  { market: "si", flag: "🇸🇮", name: "mojmajstor.eu/slovenija", href: "https://www.mojmajstor.eu/slovenija" },
  { market: "hr", flag: "🇭🇷", name: "mojmajstor.eu/hrvatska", href: "https://www.mojmajstor.eu/hrvatska" },
  { market: "rs", flag: "🇷🇸", name: "mojmajstor.eu/srbija", href: "https://www.mojmajstor.eu/srbija?script=lat" },
  { market: "ba", flag: "🇧🇦", name: "mojmajstor.eu/bosna", href: "https://www.mojmajstor.eu/bosna" },
  { market: "me", flag: "🇲🇪", name: "mojmajstor.eu/crna-gora", href: "https://www.mojmajstor.eu/crna-gora" },
  { market: "mk", flag: "🇲🇰", name: "mojmajstor.eu/makedonija", href: "https://www.mojmajstor.eu/makedonija" },
];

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
            {otherPlatforms.map(platform => (
              <a key={platform.market}
                href={platform.market === "rs"
                  ? `https://www.mojmajstor.eu/srbija?script=${locale === "rs-cyr" ? "cyr" : "lat"}`
                  : platform.href}
                target="_blank" rel="noopener noreferrer"
                aria-label={`${platform.flag} ${platform.name} — ${text.openLink}`}>
                <span aria-hidden="true">{platform.flag}</span>
                <strong>{platform.name}</strong>
                <small aria-hidden="true">↗</small>
              </a>
            ))}
          </nav>
        </div>
      </section>
      <ExpansionVote locale={locale} />
    </>
  );
}