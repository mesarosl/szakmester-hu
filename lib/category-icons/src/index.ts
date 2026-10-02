/**
 * IDs from the owner's approved 149-icon Szakmester allocation. Keep this
 * allow-list in sync with docs/szakmester-vonalas-ikonterv.tsv: a category
 * without an approved counterpart must not accidentally request a made-up
 * numeric asset path.
 */
const APPROVED_ICON_IDS = new Set([
  895, 831, 899, 10, 901, 109, 905, 906, 907, 908, 909, 910, 911, 912, 913,
  914, 3, 917, 918, 919, 920, 83, 922, 20, 925, 929, 930, 932, 933, 934, 935,
  936, 4, 938, 7, 65, 941, 48, 943, 944, 49, 946, 947, 948, 949, 950, 951,
  952, 953, 956, 52, 958, 960, 44, 1048, 1, 2, 898, 116, 31, 968, 32, 970,
  971, 972, 973, 15, 975, 976, 56, 978, 33, 980, 981, 982, 983, 984, 1047,
  985, 986, 74, 988, 989, 71, 991, 992, 903, 994, 995, 78, 41, 998, 34, 1000,
  1001, 1002, 1003, 1004, 915, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012,
  13, 923, 1014, 1015, 926, 1016, 927, 1017, 928, 1018, 1019, 1020, 60, 931,
  1022, 1023, 151, 1025, 1026, 1027, 1028, 73, 1030, 1031, 1032, 1033, 1034,
  1035, 1036, 1037, 1038, 1039, 61, 130, 1042, 1043, 1044, 955, 1045, 1046,
  959, 962,
]);

/**
 * Explicit links from the older country-family category slugs to approved
 * Szakmester icon ids. Only entries with a clear semantic counterpart belong
 * here; unmapped categories keep their country-local Lucide icon instead.
 */
const LEGACY_CATEGORY_ICON_IDS: Record<string, number> = {
  villanyszerelo: 1,
  festo: 3,
  burkolo: 906,
  acs: 831,
  tetofedo: 52,
  asztalos: 10,
  lakatos: 7,
  medence: 48,
  kutfuras: 938,
  ablakcsere: 895,
  lomtalanitaas: 941,
  fakivagas: 915,
  takaritas: 953,
  kertesz: 935,
  belsoepitesz: 109,
  vizszigete: 951,
  "keményseprő": 933,
  uveges: 960,
  badogos: 901,
  karpitos: 930,
  epuletgepesz: 914,
  szonyegtisztitas: 952,
  vegytisztitas: 962,
  "ipari-takaritas": 928,
  autoszerelo: 15,
  autofenyezo: 31,
  autokarpitos: 32,
  gumiszereolo: 33,
  autobonto: 116,
  autovillamossag: 976,
  autouveq: 975,
  klimatoltes: 970,
  futomubeallit: 978,
  "vontatо": 972,
  diagnosztika: 56,
  muszaki: 983,
  teherszereleo: 984,
  autoszalon: 973,
  fodrasz: 34,
  kormos: 1015,
  muszempilla: 1023,
  sminktetovaalt: 1033,
  tetovalo: 130,
  masszor: 60,
  "szem-edzo": 61,
  yoga: 1009,
  allatsitater: 988,
  babysitter: 989,
  "idos-gondozo": 1007,
  szallitas: 1036,
  szakacs: 1035,
  rendezvenyszervez: 73,
  "eskuvoszervező": 41,
  "fotos-videos": 1001,
  "zenész-dj": 1046,
  fordito: 1000,
  konyvelo: 1014,
  ugyved: 1043,
  informatikus: 1008,
  "koz-media": 1016,
  varrono: 1044,
  nyelvtanar: 151,
  pincer: 1027,
  kisuzlet: 1012,
  cukrasz: 994,
  dietetikus: 995,
  "orvos-venapunkcio": 1004,
  pszichologus: 1028,
  biztositas: 71,
  festomuvesz: 998,
  "gepi-funyiras": 923,
};

function numericApprovedId(value: string | number | undefined): number | null {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && APPROVED_ICON_IDS.has(id) ? id : null;
}

/** Resolve either an approved numeric category id or an explicit legacy slug. */
export function resolveApprovedCategoryIconId(
  value: string | number | undefined,
): number | null {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const text = String(value).trim();
  if (/^\d+$/.test(text)) return numericApprovedId(text);
  const id = LEGACY_CATEGORY_ICON_IDS[text];
  return id !== undefined && APPROVED_ICON_IDS.has(id) ? id : null;
}

/**
 * Child ids are not globally unique across the parent catalog. When a caller
 * identifies a child, never resolve its numeric id as a parent icon; use an
 * independently approved slug mapping or inherit the explicit parent icon.
 */
export function resolveCategoryIconId(options: {
  id?: string | number;
  sourceSlug?: string;
  parentId?: string | number;
  parentSlug?: string;
  isChild?: boolean;
}): number | null {
  if (options.isChild) {
    const independentId = options.sourceSlug
      ? resolveApprovedCategoryIconId(options.sourceSlug)
      : null;
    return independentId
      ?? numericApprovedId(options.parentId)
      ?? (options.parentSlug ? resolveApprovedCategoryIconId(options.parentSlug) : null);
  }
  return resolveApprovedCategoryIconId(options.id)
    ?? (options.sourceSlug ? resolveApprovedCategoryIconId(options.sourceSlug) : null);
}

export function getApprovedCategoryIconPath(
  categoryId: string | number | undefined,
  baseUrl: string,
): string | null {
  const id = resolveApprovedCategoryIconId(categoryId);
  if (id === null) return null;
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${base}images/category-icons/${id}.svg`;
}

export function hasApprovedCategoryIcon(categoryId: string | number | undefined): boolean {
  return resolveApprovedCategoryIconId(categoryId) !== null;
}

export function getApprovedCategoryIconCoverage(categoryIds: readonly (string | number)[]) {
  const mapped = categoryIds.filter((id) => hasApprovedCategoryIcon(id));
  return { mapped: mapped.length, total: categoryIds.length, unmapped: categoryIds.length - mapped.length };
}