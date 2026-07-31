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
  phone: "+385 91 234 5678",
  phoneHref: "tel:+385912345678",
  email: "info@mojmajstor.eu",
  insuranceEmail: "info@mojmajstor.eu",
  address: "Hrvatska",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  sliders: [
    {
      image: "hero-1.png",
      title: "Pronađite majstora u vašem kraju",
      subtitle: "Od električara do zidara – svi zanati na jednom mjestu, odgovor u 24 sata!",
      badge: "74+ kategorija zanata",
      cta: "Tražim majstora",
      ctaLink: "/majstori",
      ctaSecondary: "Objavi oglas",
      ctaSecondaryLink: "/objavi-oglas",
    },
    {
      image: "hero-2.png",
      title: "Objavi posao – dobij ponude!",
      subtitle: "Burza rada pomaže majstorima da pronađu vaš projekt.",
      badge: "Besplatna registracija",
      cta: "Objavljujem posao",
      ctaLink: "/burza-rada",
      ctaSecondary: "Pogledaj oglase",
      ctaSecondaryLink: "/burza-rada",
    },
    {
      image: "hero-3.png",
      title: "Postanite vidljivi kao majstor!",
      subtitle: "Registrirajte se kao majstor i dođite do potencijalnih naručitelja na cijelom Balkanu.",
      badge: "Premium oglašavanje",
      cta: "Registriram se kao majstor",
      ctaLink: "/objavi-oglas",
      ctaSecondary: "Saznaj više",
      ctaSecondaryLink: "/kontakt",
    },
  ],
};

function buildPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:+${digits}` : "tel:+385912345678";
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
