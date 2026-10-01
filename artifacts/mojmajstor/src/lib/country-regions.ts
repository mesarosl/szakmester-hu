import type { CountryHomeLocale } from "@/pages/CountryHomeCopy";
import type { MarketCountry } from "@/hooks/useCountryPublicFeed";
import { COUNTRY_MAP_REGION_IDS } from "@/components/home/countryMaps";

const regionLabels: Record<string, Partial<Record<CountryHomeLocale, string>>> = {
  "Grad Zagreb": { hr: "Grad Zagreb" },
  Zagrebačka: { hr: "Zagrebačka županija" },
  "Krapinsko-zagorska": { hr: "Krapinsko-zagorska županija" },
  Varaždinska: { hr: "Varaždinska županija" },
  "Koprivničko-križevačka": { hr: "Koprivničko-križevačka županija" },
  Međimurska: { hr: "Međimurska županija" },
  "Bjelovarsko-bilogorska": { hr: "Bjelovarsko-bilogorska županija" },
  "Virovitičko-podravska": { hr: "Virovitičko-podravska županija" },
  "Požeško-slavonska": { hr: "Požeško-slavonska županija" },
  "Brodsko-posavska": { hr: "Brodsko-posavska županija" },
  "Osječko-baranjska": { hr: "Osječko-baranjska županija" },
  "Vukovarsko-srijemska": { hr: "Vukovarsko-srijemska županija" },
  "Sisačko-moslavačka": { hr: "Sisačko-moslavačka županija" },
  Karlovačka: { hr: "Karlovačka županija" },
  "Ličko-senjska": { hr: "Ličko-senjska županija" },
  Zadarska: { hr: "Zadarska županija" },
  "Šibensko-kninska": { hr: "Šibensko-kninska županija" },
  "Splitsko-dalmatinska": { hr: "Splitsko-dalmatinska županija" },
  "Dubrovačko-neretvanska": { hr: "Dubrovačko-neretvanska županija" },
  "Primorsko-goranska": { hr: "Primorsko-goranska županija" },
  Istarska: { hr: "Istarska županija" },
  Pomurska: { si: "Pomurska" },
  Podravska: { si: "Podravska" },
  Koroška: { si: "Koroška" },
  Savinjska: { si: "Savinjska" },
  Zasavska: { si: "Zasavska" },
  Posavska: { si: "Posavska" },
  "Jugovzhodna Slovenija": { si: "Jugovzhodna Slovenija" },
  "Primorsko-notranjska": { si: "Primorsko-notranjska" },
  Osrednjeslovenska: { si: "Osrednjeslovenska" },
  Gorenjska: { si: "Gorenjska" },
  Goriška: { si: "Goriška" },
  "Obalno-kraška": { si: "Obalno-kraška" },
  "Una-sanska": { ba: "Unsko-sanski kanton" },
  "Posavska kanton": { ba: "Posavski kanton" },
  Tuzlanski: { ba: "Tuzlanski kanton" },
  "Zeničko-dobojski": { ba: "Zeničko-dobojski kanton" },
  "Bosansko-podrinjski": { ba: "Bosansko-podrinjski kanton" },
  Srednjobosanski: { ba: "Srednjobosanski kanton" },
  "Herceg-bosanski": { ba: "Kanton 10" },
  Sarajevski: { ba: "Kanton Sarajevo" },
  "Republika Srpska": { ba: "Republika Srpska" },
  Brčko: { ba: "Brčko distrikt" },
  Sjeverni: { me: "Sjeverna regija" },
  Centralni: { me: "Centralna regija" },
  Primorski: { me: "Primorska regija" },
  Južni: { me: "Južna regija" },
  Vojvodina: { "rs-lat": "Vojvodina", "rs-cyr": "Војводина" },
  Beograd: { "rs-lat": "Beograd", "rs-cyr": "Београд" },
  "Šumadija i Zapadna Srbija": { "rs-lat": "Šumadija i Zapadna Srbija", "rs-cyr": "Шумадија и Западна Србија" },
  "Južna i Istočna Srbija": { "rs-lat": "Južna i Istočna Srbija", "rs-cyr": "Јужна и Источна Србија" },
  Kosovo: { "rs-lat": "Kosovo", "rs-cyr": "Косово" },
  Vardar: { mk: "Вардарски" },
  Istočen: { mk: "Источен" },
  Jugozapaden: { mk: "Југозападен" },
  Jugoistočen: { mk: "Југоисточен" },
  Pelagonija: { mk: "Пелагониски" },
  Polog: { mk: "Полошки" },
  Severoistochen: { mk: "Североисточен" },
  Skopje: { mk: "Скопски" },
};

export function formatCountryRegion(locale: CountryHomeLocale, region: string) {
  const translated = regionLabels[region]?.[locale];
  if (translated) return translated;
  return region;
}

export function getCountryRegions(code: MarketCountry, locale: CountryHomeLocale) {
  return COUNTRY_MAP_REGION_IDS[code].map((value) => ({
    value,
    label: formatCountryRegion(locale, value),
  }));
}