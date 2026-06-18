import { useState, useEffect } from "react";

export interface SlideConfig {
  image: string;
  title: string;
  subtitle: string;
  badge: string;
  cta: string;
  ctaLink: string;
  ctaSecondary: string;
  ctaSecondaryLink: string;
}

export interface SiteConfig {
  phone: string;
  phoneHref: string;
  email: string;
  insuranceEmail: string;
  address: string;
  sliders: SlideConfig[];
}

const DEFAULT_CONFIG: SiteConfig = {
  phone: "+36 30 654 7123",
  phoneHref: "tel:+36306547123",
  email: "info@szakmester.hu",
  insuranceEmail: "info@szakmester.hu",
  address: "1111 Budapest, Szakmester utca 1.",
  sliders: [
    {
      image: "hero-1.png",
      title: "Magyarország szakember keresője",
      subtitle: "Villanyszerelőtől a kőművestig – minden szakma egy helyen, 24 órán belül!",
      badge: "74+ szakma kategória",
      cta: "Szakembert keresek",
      ctaLink: "/szakmesterek",
      ctaSecondary: "Hirdetést feladok",
      ctaSecondaryLink: "/hirdetes-feladasa",
    },
    {
      image: "hero-2.png",
      title: "Adj fel munkát – kapj ajánlatokat!",
      subtitle: "A Munkabörze segítségével a szakemberek megtalálják az Ön projektjét.",
      badge: "Ingyenes regisztráció",
      cta: "Munkát adok fel",
      ctaLink: "/munkaborze",
      ctaSecondary: "Megnézem a hirdetéseket",
      ctaSecondaryLink: "/munkaborze",
    },
    {
      image: "hero-3.png",
      title: "Legyen Ön is látható szakmesterként!",
      subtitle: "Regisztráljon mesternek és érje el a potenciális megbízókat Magyarország-szerte.",
      badge: "Prémium megjelenés",
      cta: "Regisztrálok mesternek",
      ctaLink: "/hirdetes-feladasa",
      ctaSecondary: "Tudj meg többet",
      ctaSecondaryLink: "/kontakt",
    },
  ],
};

let cachedConfig: SiteConfig | null = null;

export function useSiteConfig(): SiteConfig {
  const [config, setConfig] = useState<SiteConfig>(cachedConfig ?? DEFAULT_CONFIG);

  useEffect(() => {
    if (cachedConfig) return;
    fetch(`${import.meta.env.BASE_URL}api/content.php`, {
      cache: "no-cache",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const cfg: SiteConfig = {
          phone: data.phone ?? DEFAULT_CONFIG.phone,
          phoneHref: data.phone_href ?? DEFAULT_CONFIG.phoneHref,
          email: data.email ?? DEFAULT_CONFIG.email,
          insuranceEmail: data.insurance_email ?? DEFAULT_CONFIG.insuranceEmail,
          address: data.address ?? DEFAULT_CONFIG.address,
          sliders:
            Array.isArray(data.sliders) && data.sliders.length > 0
              ? data.sliders
              : DEFAULT_CONFIG.sliders,
        };
        cachedConfig = cfg;
        setConfig(cfg);
      })
      .catch(() => {
        /* Replit dev-en nincs PHP — default marad */
      });
  }, []);

  return config;
}
