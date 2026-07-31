export type HrSettlement = { label: string; zip?: string; county: string };

/* ─── Croatian counties (županije) with major cities ─── */
export const SETTLEMENTS_BY_COUNTY: { megye: string; cities: string[] }[] = [
  { megye: "Zagrebačka", cities: ["Zagreb", "Velika Gorica", "Samobor", "Zaprešić", "Dugo Selo"] },
  { megye: "Krapinsko-zagorska", cities: ["Krapina", "Zabok", "Zlatar"] },
  { megye: "Sisačko-moslavačka", cities: ["Sisak", "Petrinja", "Kutina", "Novska"] },
  { megye: "Karlovačka", cities: ["Karlovac", "Ogulin", "Slunj"] },
  { megye: "Varaždinska", cities: ["Varaždin", "Ludbreg", "Ivanec"] },
  { megye: "Koprivničko-križevačka", cities: ["Koprivnica", "Križevci", "Đurđevac"] },
  { megye: "Bjelovarsko-bilogorska", cities: ["Bjelovar", "Čazma", "Daruvar", "Garešnica"] },
  { megye: "Primorsko-goranska", cities: ["Rijeka", "Opatija", "Crikvenica", "Krk", "Rab"] },
  { megye: "Ličko-senjska", cities: ["Gospić", "Senj", "Otočac", "Novalja"] },
  { megye: "Virovitičko-podravska", cities: ["Virovitica", "Slatina", "Orahovica"] },
  { megye: "Požeško-slavonska", cities: ["Požega", "Pleternica", "Pakrac"] },
  { megye: "Brodsko-posavska", cities: ["Slavonski Brod", "Nova Gradiška", "Oriovac"] },
  { megye: "Zadarska", cities: ["Zadar", "Biograd na Moru", "Benkovac", "Pag"] },
  { megye: "Osječko-baranjska", cities: ["Osijek", "Vinkovci", "Vukovar", "Đakovo", "Beli Manastir"] },
  { megye: "Šibensko-kninska", cities: ["Šibenik", "Knin", "Drniš", "Skradin"] },
  { megye: "Vukovarsko-srijemska", cities: ["Vukovar", "Vinkovci", "Županja", "Ilok"] },
  { megye: "Splitsko-dalmatinska", cities: ["Split", "Makarska", "Sinj", "Trogir", "Imotski"] },
  { megye: "Istarska", cities: ["Pula", "Rovinj", "Poreč", "Umag", "Pazin"] },
  { megye: "Dubrovačko-neretvanska", cities: ["Dubrovnik", "Metković", "Ploče", "Korčula"] },
  { megye: "Međimurska", cities: ["Čakovec", "Mursko Središće", "Prelog"] },
  { megye: "Grad Zagreb", cities: ["Zagreb"] },
];

/* ─── Flat list of all settlements ─── */
export const HR_SETTLEMENTS: HrSettlement[] = SETTLEMENTS_BY_COUNTY.flatMap(({ megye, cities }) =>
  cities.map((city) => ({ label: city, county: megye }))
);

/** Kereső: névben egyező találatok (max N db) */
export function searchSettlements(query: string, max = 10): HrSettlement[] {
  if (query.length < 2) return [];
  const q = query.toLowerCase();
  return HR_SETTLEMENTS.filter((s) => s.label.toLowerCase().includes(q)).slice(0, max);
}
