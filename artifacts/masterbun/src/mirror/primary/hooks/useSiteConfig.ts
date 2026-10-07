import { useState, useEffect } from "react";
import { currentMasterPath } from "@/mirror/primary/lib/master-paths";
import { currentJobPath } from "@/mirror/primary/lib/job-paths";
import liveReferenceSettings from "@/mirror/primary/data/live-site-settings.ro.json";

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
  phone: "",
  phoneHref: "",
  email: "",
  insuranceEmail: "",
  address: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  registrationVisible: true,
  registrationLabel: "Regisztráció",
  slogan: "Să lucrăm împreună!",
  infoMessages: [
    "Categorii de meserii și harta României, într-un singur loc.",
    "Sfaturi și trucuri pentru renovarea locuinței – consultați articolele noastre.",
    "Anunțurile publice și înregistrările sunt suspendate temporar.",
  ],
  insuranceTitle: "Meseriaș protejat = afacere de succes",
  insuranceDescription: "Fără asigurare de răspundere civilă, vă asumați un risc la fiecare lucrare. Solicitați informații despre opțiunile de asigurare disponibile.",
  sliders: [
    {
      image: "hero-1.png",
      title: "Căutare de meseriași în România",
      subtitle: "De la electricieni la zidari – toate meseriile într-un singur loc.",
      badge: "Categorii de meserii",
      cta: "Caut un meseriaș",
      ctaLink: "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",
      ctaSecondary: "Public un anunț",
      ctaSecondaryLink: "/hirdetes-feladasa",
    },
    {
      image: "hero-2.png",
      title: "Publicați o lucrare – primiți oferte!",
      subtitle: "Cu ajutorul bursei de lucru, meseriașii vă pot găsi proiectul.",
      badge: "Înregistrare gratuită",
      cta: "Public o lucrare",
      ctaLink: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
      ctaSecondary: "Văd anunțurile",
      ctaSecondaryLink: "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
    },
    {
      image: "hero-3.png",
      title: "Fiți vizibil ca meseriaș!",
      subtitle: "Înregistrați-vă ca meseriaș și ajungeți la potențialii clienți din România.",
      badge: "Prezentare premium",
      cta: "Mă înregistrez ca meseriaș",
      ctaLink: "/hirdetes-feladasa",
      ctaSecondary: "Aflați mai multe",
      ctaSecondaryLink: "/kontakt",
    },
  ],
};

function buildPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:+${digits}` : "";
}

let _cache: SiteConfig | null = null;

export function useSiteConfig(): SiteConfig {
  const [config, setConfig] = useState<SiteConfig>(_cache ?? DEFAULT_CONFIG);

  useEffect(() => {
    if (_cache) return;
    fetch(`${import.meta.env.BASE_URL}data/site-settings.json`, { cache: "no-store" })
      .then((r) => r.ok ? r.json() as Promise<Record<string, unknown>> : Promise.reject())
      .catch(() => liveReferenceSettings)
      .then((data: Record<string, unknown>) => {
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
          slogan:        typeof data.slogan === "string" && data.slogan !== "Ide egy szakmester kell!" ? data.slogan : DEFAULT_CONFIG.slogan,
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
