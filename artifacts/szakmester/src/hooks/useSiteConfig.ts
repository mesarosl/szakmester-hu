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
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  sliders: SlideConfig[];
}

const DEFAULT_CONFIG: SiteConfig = {
  phone: "+36 30 654 7123",
  phoneHref: "tel:+36306547123",
  email: "info@szakmester.hu",
  insuranceEmail: "info@szakmester.hu",
  address: "1111 Budapest, Szakmester utca 1.",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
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

function buildPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:+${digits}` : "tel:+36306547123";
}

let _cache: SiteConfig | null = null;

export function useSiteConfig(): SiteConfig {
  const [config, setConfig] = useState<SiteConfig>(_cache ?? DEFAULT_CONFIG);

  useEffect(() => {
    if (_cache) return;
    fetch("/data/site-settings.json", { cache: "no-cache" })
      .then((r) => r.ok ? r.json() as Promise<Record<string, unknown>> : Promise.reject())
      .then((data) => {
        const merged: SiteConfig = {
          ...DEFAULT_CONFIG,
          phone:         (data.phone as string)          || DEFAULT_CONFIG.phone,
          phoneHref:     buildPhoneHref((data.phone as string) || DEFAULT_CONFIG.phone),
          email:         (data.email as string)          || DEFAULT_CONFIG.email,
          insuranceEmail:(data.insurance_email as string)|| DEFAULT_CONFIG.insuranceEmail,
          address:       (data.address as string)        || DEFAULT_CONFIG.address,
          facebook:      (data.facebook as string)       || "",
          instagram:     (data.instagram as string)      || "",
          tiktok:        (data.tiktok as string)         || "",
          youtube:       (data.youtube as string)        || "",
          sliders: Array.isArray(data.sliders) && (data.sliders as unknown[]).length > 0
            ? (data.sliders as SlideConfig[])
            : DEFAULT_CONFIG.sliders,
        };
        _cache = merged;
        setConfig(merged);
      })
      .catch(() => {});
  }, []);

  return config;
}
