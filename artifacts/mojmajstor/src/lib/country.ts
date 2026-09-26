export const MOJMAJSTOR_COUNTRIES = ["si", "hr", "rs", "me", "ba", "mk"] as const;
export type MojMajstorCountry = (typeof MOJMAJSTOR_COUNTRIES)[number];

export function getMojMajstorCountry(): MojMajstorCountry {
  if (typeof window === "undefined") return "hr";
  const url = new URL(window.location.href);
  const pathParts = `${url.pathname}/${url.hash.replace(/^#\/?/, "")}`.split("/").filter(Boolean);
  const candidates = [
    url.searchParams.get("country"),
    ...pathParts,
    window.localStorage.getItem("mojmajstor-country"),
  ];
  const selected = candidates.find((value): value is MojMajstorCountry =>
    MOJMAJSTOR_COUNTRIES.includes(value as MojMajstorCountry)
  );
  if (selected) return selected;
  const language = window.navigator.language.toLowerCase();
  if (language.startsWith("sl")) return "si";
  if (language.startsWith("mk")) return "mk";
  if (language.startsWith("sr")) return "rs";
  if (language.startsWith("bs")) return "ba";
  return "hr";
}

export const WORK_SUBMISSION_COPY: Record<MojMajstorCountry, {
  parentCategory: string;
  specialty: string;
  subcategory: string;
  chooseCategoryForSubcategory: string;
  noSubcategories: string;
  concreteDescription: string;
  descriptionHint: string;
  optionalConstraints: string;
  region: string;
  pending: string;
  submit: string;
}> = {
  hr: {
    parentCategory: "Glavna kategorija", specialty: "Specifična struka",
    subcategory: "Uža podkategorija (neobavezno)", noSubcategories: "Trenutno nema objavljenih užih podkategorija za ovaj odabir. Opišite konkretan posao.",
    chooseCategoryForSubcategory: "Najprije odaberite postojeću kategoriju.",
    concreteDescription: "Konkretan opis posla / iskustva", descriptionHint: "Opišite što se konkretno treba napraviti ili koje ste poslove ranije izvodili.",
    optionalConstraints: "Posebni uvjeti (neobavezno)", region: "Regija / županija",
    pending: "Poslano na pregled moderatoru. Oglas/profil neće biti javan dok ne bude odobren.",
    submit: "Pošalji na pregled",
  },
  si: {
    parentCategory: "Glavna kategorija", specialty: "Specifična stroka",
    subcategory: "Ožja podkategorija (neobvezno)", noSubcategories: "Za ta izbor trenutno ni objavljenih ožjih podkategorij. Opišite konkretno delo.",
    chooseCategoryForSubcategory: "Najprej izberite obstoječo kategorijo.",
    concreteDescription: "Konkreten opis dela / izkušenj", descriptionHint: "Opišite, kaj je treba opraviti oziroma katera dela ste že izvajali.",
    optionalConstraints: "Posebni pogoji (neobvezno)", region: "Regija",
    pending: "Poslano v pregled moderatorju. Oglas/profil ne bo javen, dokler ne bo odobren.",
    submit: "Pošlji v pregled",
  },
  rs: {
    parentCategory: "Glavna kategorija", specialty: "Specifična struka",
    subcategory: "Uža potkategorija (opciono)", noSubcategories: "Za ovaj izbor trenutno nema objavljenih užih potkategorija. Opišite konkretan posao.",
    chooseCategoryForSubcategory: "Najpre izaberite postojeću kategoriju.",
    concreteDescription: "Konkretan opis posla / iskustva", descriptionHint: "Opišite šta konkretno treba uraditi ili koje ste poslove ranije obavljali.",
    optionalConstraints: "Posebni uslovi (opciono)", region: "Regija / okrug",
    pending: "Poslato moderatoru na pregled. Oglas/profil neće biti javan dok ne bude odobren.",
    submit: "Pošalji na pregled",
  },
  me: {
    parentCategory: "Glavna kategorija", specialty: "Specifična struka",
    subcategory: "Uža potkategorija (opciono)", noSubcategories: "Za ovaj izbor trenutno nema objavljenih užih potkategorija. Opišite konkretan posao.",
    chooseCategoryForSubcategory: "Najpre izaberite postojeću kategoriju.",
    concreteDescription: "Konkretan opis posla / iskustva", descriptionHint: "Opišite šta konkretno treba uraditi ili koje ste poslove ranije obavljali.",
    optionalConstraints: "Posebni uslovi (neobavezno)", region: "Regija / opština",
    pending: "Poslato moderatoru na pregled. Oglas/profil neće biti javan dok ne bude odobren.",
    submit: "Pošalji na pregled",
  },
  ba: {
    parentCategory: "Glavna kategorija", specialty: "Specifična struka",
    subcategory: "Uža potkategorija (opciono)", noSubcategories: "Za ovaj izbor trenutno nema objavljenih užih potkategorija. Opišite konkretan posao.",
    chooseCategoryForSubcategory: "Najpre izaberite postojeću kategoriju.",
    concreteDescription: "Konkretan opis posla / iskustva", descriptionHint: "Opišite šta konkretno treba uraditi ili koje ste poslove ranije obavljali.",
    optionalConstraints: "Posebni uslovi (neobavezno)", region: "Regija / kanton",
    pending: "Poslano moderatoru na pregled. Oglas/profil neće biti javan dok ne bude odobren.",
    submit: "Pošalji na pregled",
  },
  mk: {
    parentCategory: "Главна категорија", specialty: "Специфична струка",
    subcategory: "Потесна подкатегорија (опционално)", noSubcategories: "За овој избор сè уште нема објавени потесни подкатегории. Опишете ја конкретната работа.",
    chooseCategoryForSubcategory: "Прво изберете постоечка категорија.",
    concreteDescription: "Конкретен опис на работата / искуството", descriptionHint: "Опишете што конкретно треба да се направи или кои работи сте ги извршувале.",
    optionalConstraints: "Посебни услови (опционално)", region: "Регион",
    pending: "Испратено на преглед кај модератор. Огласот/профилот нема да биде јавен пред одобрување.",
    submit: "Испрати на преглед",
  },
};