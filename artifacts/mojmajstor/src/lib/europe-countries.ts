export interface PlatformCountry {
  code: string;
  flag: string;
  nameLocal: string;
  nameHr: string; // Croatian name
  platform: string;
  url: string;
  isActive: boolean; // true = clickable, go to URL
  comingSoon?: boolean; // show "Uskoro" badge
}

export const PLATFORM_COUNTRIES: PlatformCountry[] = [
  { code: "hu", flag: "🇭🇺", nameLocal: "Magyarország", nameHr: "Mađarska",   platform: "szakmester.hu",    url: "https://www.szakmester.hu",       isActive: true  },
  { code: "at", flag: "🇦🇹", nameLocal: "Österreich",   nameHr: "Austrija",   platform: "fachmeister.eu/at",url: "https://www.fachmeister.eu",      isActive: false, comingSoon: true },
  { code: "de", flag: "🇩🇪", nameLocal: "Deutschland",  nameHr: "Njemačka",   platform: "fachmeister.eu/de",url: "https://www.fachmeister.eu",      isActive: false, comingSoon: true },
  { code: "hr", flag: "🇭🇷", nameLocal: "Hrvatska",     nameHr: "Hrvatska",   platform: "mojmajstor.eu/hr", url: "https://www.mojmajstor.eu/hr",    isActive: false, comingSoon: true },
  { code: "rs", flag: "🇷🇸", nameLocal: "Srbija",       nameHr: "Srbija",     platform: "mojmajstor.eu/rs", url: "https://www.mojmajstor.eu/rs",    isActive: false, comingSoon: true },
  { code: "si", flag: "🇸🇮", nameLocal: "Slovenija",    nameHr: "Slovenija",  platform: "mojmajstor.eu/si", url: "https://www.mojmajstor.eu/si",    isActive: false, comingSoon: true },
  { code: "ba", flag: "🇧🇦", nameLocal: "Bosna i Hercegovina", nameHr: "Bosna i Hercegovina", platform: "mojmajstor.eu/ba", url: "https://www.mojmajstor.eu/ba", isActive: false, comingSoon: true },
  { code: "me", flag: "🇲🇪", nameLocal: "Crna Gora",   nameHr: "Crna Gora",  platform: "mojmajstor.eu/me", url: "https://www.mojmajstor.eu/me",    isActive: false, comingSoon: true },
  { code: "mk", flag: "🇲🇰", nameLocal: "Македонија",  nameHr: "Makedonija", platform: "mojmajstor.eu/mk", url: "https://www.mojmajstor.eu/mk",    isActive: false, comingSoon: true },
  { code: "nl", flag: "🇳🇱", nameLocal: "Nederland",   nameHr: "Nizozemska", platform: "werkbijons.eu",    url: "https://www.werkbijons.eu",        isActive: false, comingSoon: true },
];
