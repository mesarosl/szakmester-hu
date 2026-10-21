import { useState, useEffect } from "react";
import { currentMasterPath } from "@/lib/master-paths";
import { currentJobPath } from "@/lib/job-paths";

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
  registrationVisible: boolean;
  registrationLabel: string;
  sliders: SlideConfig[];
  slogan: string;
  infoMessages: string[];
  insuranceTitle: string;
  insuranceDescription: string;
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
  registrationVisible: true,
  registrationLabel: "Regisztráció",
  slogan: "Dolgozzunk együtt!",
  infoMessages: [
    "🔨 Szakmakategóriák és a Magyarország-térkép egy helyen.",
    "💡 Tippek és trükkök otthoni felújításhoz – nézze meg cikkeinket!",
    "📋 A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.",
  ],
  insuranceTitle: "Lakossági és vállalkozói biztosítások",
  insuranceDescription: "Lakossági és vállalkozói biztosítások magánszemélyeknek, családoknak, mestereknek és vállalkozásoknak. Tájékozódjon otthona, vagyontárgyai, gépjárműve, élete és egészsége biztosításáról, és kérjen ingyenes, személyre szabott ajánlatot!",
  sliders: [
    {
      image: "hero-1.png",
      title: "Magyarország szakember keresője",
      subtitle: "Villanyszerelőtől a kőművestig – minden szakma egy helyen, 24 órán belül!",
      badge: "Szakmakategóriák",
      cta: "Szakembert keresek",
      ctaLink: "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",
      ctaSecondary: "Hirdetést feladok",
      ctaSecondaryLink: "/hirdetes-feladasa",
    },
    {
      image: "hero-2.png",
      title: "Adj fel munkát – kapj ajánlatokat!",
      subtitle: "A Munkabörze segítségével a szakemberek megtalálják az Ön projektjét.",
      badge: "Ingyenes regisztráció",
      cta: "Munkát adok fel",
      ctaLink: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
      ctaSecondary: "Megnézem a hirdetéseket",
      ctaSecondaryLink: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
    },
    {
      image: "hero-3-1408.webp",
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
    const updateSlogan = () => {
      const slogan = (window as Window & { PlatformSlogan?: { logoSlogan: string } }).PlatformSlogan?.logoSlogan;
      if (!slogan) return;
      setConfig(previous => {
        if (previous.slogan === slogan) return previous;
        const localized = { ...previous, slogan };
        if (_cache) _cache = { ..._cache, slogan };
        return localized;
      });
    };
    updateSlogan();
    window.addEventListener("platform-slogan", updateSlogan);
    return () => window.removeEventListener("platform-slogan", updateSlogan);
  }, []);

  useEffect(() => {
    if (_cache) return;
    fetch(`${import.meta.env.BASE_URL}data/site-settings.json`, { cache: "no-store" })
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
          registrationVisible: data.header_registration_visible !== false,
          registrationLabel: typeof data.header_registration_label === "string" && data.header_registration_label.trim()
            ? data.header_registration_label.trim()
            : DEFAULT_CONFIG.registrationLabel,
          slogan:        (window as Window & { PlatformSlogan?: { logoSlogan: string } }).PlatformSlogan?.logoSlogan || DEFAULT_CONFIG.slogan,
          infoMessages:  Array.isArray(data.info_messages) && data.info_messages.every((item: unknown) => typeof item === "string")
            ? (data.info_messages as string[]).filter(Boolean)
            : DEFAULT_CONFIG.infoMessages,
          insuranceTitle: typeof data.insurance_title === "string" ? data.insurance_title : DEFAULT_CONFIG.insuranceTitle,
          insuranceDescription: typeof data.insurance_description === "string" ? data.insurance_description : DEFAULT_CONFIG.insuranceDescription,
          sliders: Array.isArray(data.sliders) && (data.sliders as unknown[]).length > 0
            ? (data.sliders as SlideConfig[]).map(slide => ({
                ...slide,
                ctaLink: currentJobPath(currentMasterPath(slide.ctaLink)),
                ctaSecondaryLink: currentJobPath(currentMasterPath(slide.ctaSecondaryLink)),
              }))
            : DEFAULT_CONFIG.sliders,
        };
        _cache = merged;
        setConfig(merged);
      })
      .catch(() => {});
  }, []);

  return config;
}
