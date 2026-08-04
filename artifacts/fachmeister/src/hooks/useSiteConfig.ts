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
  phone: "+43 650 963 6300",
  phoneHref: "tel:+436509636300",
  email: "info@fachmeister.eu",
  insuranceEmail: "info@fachmeister.eu",
  address: "1010 Wien, Fachmeister Straße 1.",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  sliders: [
    {
      image: "hero-1.png",
      title: "Österreichs & Deutschlands Handwerker-Portal",
      subtitle: "Vom Elektriker bis zum Maurer – alle Berufe an einem Ort, innerhalb von 24 Stunden!",
      badge: "74+ Berufskategorien",
      cta: "Handwerker suchen",
      ctaLink: "/fachleute",
      ctaSecondary: "Inserat aufgeben",
      ctaSecondaryLink: "/inserat-aufgeben",
    },
    {
      image: "hero-2.png",
      title: "Auftrag vergeben – Angebote erhalten!",
      subtitle: "Mit der Jobbörse finden Handwerker Ihr Projekt schnell und unkompliziert.",
      badge: "Kostenlose Registrierung",
      cta: "Auftrag aufgeben",
      ctaLink: "/jobborse",
      ctaSecondary: "Inserate ansehen",
      ctaSecondaryLink: "/jobborse",
    },
    {
      image: "hero-3.png",
      title: "Werden Sie als Fachmeister sichtbar!",
      subtitle: "Registrieren Sie sich als Handwerker und erreichen Sie potenzielle Auftraggeber in ganz Österreich und Deutschland.",
      badge: "Premium-Auftritt",
      cta: "Als Handwerker registrieren",
      ctaLink: "/inserat-aufgeben",
      ctaSecondary: "Mehr erfahren",
      ctaSecondaryLink: "/kontakt",
    },
  ],
};

function buildPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:+${digits}` : "tel:+4312345678";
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
