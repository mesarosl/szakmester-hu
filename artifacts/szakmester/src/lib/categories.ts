/* ─── Szakmester.hu – Teljes kategória lista (forrás az igazság) ─── */
import categoryCatalog from "../../public/data/category-catalog.json";

export interface CatItem {
  id: string;
  label: string;
  emoji: string;
  color: string;
  bg: string;
}

export interface CatGroup {
  id: string;
  label: string;
  emoji: string;
  color: string;
  bg: string;
  items: CatItem[];
}

const LEGACY_CATEGORY_GROUPS: CatGroup[] = [
  {
    id: "haz",
    label: "Ház & Lakás",
    emoji: "🏠",
    color: "#1e3a8a",
    bg: "#eff6ff",
    items: [
      { id: "villanyszerelo",    label: "Villanyszerelő",           emoji: "⚡",  color: "#f97316", bg: "#fff7ed" },
      { id: "vizvezetekszerelo", label: "Vízvezetékszerelő",        emoji: "🚿",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "gazszerelo",        label: "Gázszerelő-fűtésszerelő",  emoji: "🔥",  color: "#dc2626", bg: "#fff1f2" },
      { id: "komuves",           label: "Kőműves",                  emoji: "🧱",  color: "#92400e", bg: "#fffbeb" },
      { id: "vakolo",            label: "Vakoló",                   emoji: "🏚️", color: "#78350f", bg: "#fef9c3" },
      { id: "gipszkartonos",     label: "Gipszkartonozó",           emoji: "📐",  color: "#475569", bg: "#f8fafc" },
      { id: "festo",             label: "Festő-mázolő",             emoji: "🖌️", color: "#8b5cf6", bg: "#faf5ff" },
      { id: "tapetazo",          label: "Tapétázó",                 emoji: "🎭",  color: "#7c3aed", bg: "#f5f3ff" },
      { id: "burkolo",           label: "Burkoló-csempéző",         emoji: "🪵",  color: "#dc6b19", bg: "#fff7ed" },
      { id: "padlos",            label: "Padlós-parkettás",         emoji: "🪨",  color: "#b45309", bg: "#fffbeb" },
      { id: "acs",               label: "Ács-tetőfedő",             emoji: "🪚",  color: "#b45309", bg: "#fef3c7" },
      { id: "tetofedo",          label: "Tetőfedő",                 emoji: "⛺",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "szigetelo",         label: "Szigetelő",                emoji: "🏗️", color: "#0f766e", bg: "#f0fdfa" },
      { id: "asztalos",          label: "Asztalos",                 emoji: "🔨",  color: "#78350f", bg: "#fdf4ff" },
      { id: "lakatos",           label: "Lakatos",                  emoji: "🔩",  color: "#374151", bg: "#f9fafb" },
      { id: "riaszto",           label: "Riasztó-kamera telepítő",  emoji: "🔐",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "klima",             label: "Klíma-hőszivattyú",        emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "napelem",           label: "Napelem telepítő",         emoji: "☀️",  color: "#d97706", bg: "#fffbeb" },
      { id: "napelem-karbantartas", label: "Napelem Kivitelezés és karbantartás", emoji: "🔆",  color: "#ca8a04", bg: "#fefce8" },
      { id: "medence",           label: "Medenceépítő-szerelő",     emoji: "🏊",  color: "#0891b2", bg: "#ecfeff" },
      { id: "kutfuras",          label: "Kútfúrás-vízóra",          emoji: "💧",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "beepitebutor",      label: "Beépített bútor készítő",  emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "garazskapu",        label: "Garázskapu-kerítés",       emoji: "🚪",  color: "#475569", bg: "#f8fafc" },
      { id: "ablakcsere",        label: "Ablakcsere-nyílászáró",    emoji: "🪟",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "lomtalanitaas",     label: "Lomtalanítás-költöztetés", emoji: "🚛",  color: "#4b5563", bg: "#f9fafb" },
      { id: "fakivagas",         label: "Fa kivágás-favágó",        emoji: "🪓",  color: "#15803d", bg: "#f0fdf4" },
      { id: "tuzifa",            label: "Tűzifa szállítás-eladás",  emoji: "🪵",  color: "#92400e", bg: "#fef9c3" },
      { id: "takaritas",         label: "Takarítás-háztartás",      emoji: "🧹",  color: "#059669", bg: "#ecfdf5" },
      { id: "kertesz",           label: "Kertész-tájrendező",       emoji: "🌿",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "belsoepitesz",      label: "Belsőépítész",             emoji: "🏠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "vizszigete",        label: "Vízszigetelés",            emoji: "💦",  color: "#0284c7", bg: "#f0f9ff" },
      { id: "keményseprő",       label: "Kéményseprő",              emoji: "🏭",  color: "#374151", bg: "#f9fafb" },
      { id: "uveges",            label: "Üveges",                   emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "badogos",           label: "Bádogos",                  emoji: "🔧",  color: "#475569", bg: "#f8fafc" },
      { id: "tetoterbep",        label: "Tetőtér beépítő",          emoji: "🏠",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "karpitos",          label: "Kárpitos-bútorápoló",      emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "epuletgepesz",      label: "Épületgépész",             emoji: "⚙️",  color: "#0f766e", bg: "#f0fdfa" },
      { id: "szonyegtisztitas",  label: "Szőnyegtisztítás",         emoji: "🧽",  color: "#059669", bg: "#ecfdf5" },
      { id: "vegytisztitas",     label: "Vegytisztítás-mosoda",     emoji: "👔",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "ipari-takaritas",   label: "Ipari takarítás",          emoji: "🏭",  color: "#4b5563", bg: "#f9fafb" },
      { id: "haz-szolgaltatas",  label: "Ház & Lakás Szolgáltatás", emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "haz-egyeb",         label: "Egyéb Ház & Lakás",        emoji: "🏠",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    emoji: "🚗",
    color: "#b91c1c",
    bg: "#fef2f2",
    items: [
      { id: "autoszerelo",       label: "Autószerelő",              emoji: "🔧",  color: "#1e3a8a", bg: "#eff6ff" },
      { id: "autofenyezo",       label: "Autófényező-karosszériás", emoji: "🎨",  color: "#c2410c", bg: "#fff7ed" },
      { id: "autokarpitos",      label: "Autókárpitos",             emoji: "🚗",  color: "#374151", bg: "#f9fafb" },
      { id: "gumiszereolo",      label: "Gumiszerelő",              emoji: "🛞",  color: "#1f2937", bg: "#f9fafb" },
      { id: "kezi-automoso",     label: "Kézi autómosoda",          emoji: "🧽",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "autobonto",         label: "Autóbontó",                emoji: "🔩",  color: "#7f1d1d", bg: "#fef2f2" },
      { id: "autovillamossag",   label: "Autóvillamossági",         emoji: "🔌",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "autouveq",          label: "Autóüveg csere",           emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "klimatoltes",       label: "Klímatöltés-autóklíma",   emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "futomubeallit",     label: "Futómű beállítás",         emoji: "⚙️",  color: "#374151", bg: "#f9fafb" },
      { id: "vontatо",           label: "Vontatás-autómentő",       emoji: "🚐",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "diagnosztika",      label: "Diagnosztika",             emoji: "🔍",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "muszaki",           label: "Műszaki vizsga előkészítő",emoji: "📋",  color: "#4b5563", bg: "#f9fafb" },
      { id: "teherszereleo",     label: "Teherautó-szerelő",        emoji: "🚚",  color: "#1f2937", bg: "#f9fafb" },
      { id: "autoszalon",        label: "Autószalonok",             emoji: "🏪",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "auto-szolgaltatas", label: "Autó Szolgáltatás",        emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "auto-egyeb",        label: "Egyéb Autó & Jármű",       emoji: "🚗",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "egyeb",
    label: "Egyéb szolgáltatások",
    emoji: "⭐",
    color: "#15803d",
    bg: "#f0fdf4",
    items: [
      { id: "fodrasz",           label: "Fodrász",                  emoji: "✂️", color: "#be185d", bg: "#fdf2f8" },
      { id: "kormos",            label: "Körmös-manikűr",           emoji: "💅",  color: "#db2777", bg: "#fdf2f8" },
      { id: "muszempilla",       label: "Műszempilla",              emoji: "👁️", color: "#9333ea", bg: "#faf5ff" },
      { id: "kozmetikus",        label: "Kozmetikus",               emoji: "💄",  color: "#db2777", bg: "#fdf2f8" },
      { id: "sminktetovaalt",    label: "Sminktetoválás",           emoji: "🎨",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "tetovalo",          label: "Tetováló",                 emoji: "🖊️", color: "#374151", bg: "#f9fafb" },
      { id: "masszor",           label: "Masszőr",                  emoji: "💆",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szem-edzo",         label: "Személyi edző",            emoji: "🏋️", color: "#ea580c", bg: "#fff7ed" },
      { id: "yoga",              label: "Jóga-pilates oktató",      emoji: "🧘",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "kutyaszalon",       label: "Kutyaszalon-állatgondozás",emoji: "🐕",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "allatsitater",      label: "Állatsétáltató-pet sitter",emoji: "🐾",  color: "#15803d", bg: "#f0fdf4" },
      { id: "babysitter",        label: "Babysitter-gyermekőrzés",  emoji: "👶",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "idos-gondozo",      label: "Idős gondozó",             emoji: "🤲",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "viraguzlet",        label: "Virágüzlet-virágkötő",     emoji: "💐",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szallitas",         label: "Szállítás-fuvarozás",      emoji: "🚚",  color: "#4b5563", bg: "#f9fafb" },
      { id: "szakacs",           label: "Szakács-catering",         emoji: "👨‍🍳", color: "#92400e", bg: "#fef9c3" },
      { id: "rendezvenyszervez", label: "Rendezvényszervező",       emoji: "🎪",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "eskuvoszervező",    label: "Esküvőszervező",           emoji: "💍",  color: "#be185d", bg: "#fdf2f8" },
      { id: "fotos-videos",      label: "Fotós-videós",             emoji: "📷",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "zenész-dj",         label: "Zenész-DJ",                emoji: "🎵",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "fordito",           label: "Fordító-tolmács",          emoji: "🗣️", color: "#0369a1", bg: "#f0f9ff" },
      { id: "konyvelo",          label: "Könyvelő-adótanácsadó",    emoji: "📊",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "ugyved",            label: "Ügyvéd-jogi segítség",     emoji: "⚖️",  color: "#374151", bg: "#f9fafb" },
      { id: "informatikus",      label: "Informatikus-webfejlesztő",emoji: "💻",  color: "#0891b2", bg: "#ecfeff" },
      { id: "koz-media",         label: "Közösségi média kezelő",   emoji: "📱",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "varrono",           label: "Hímző-varrónő",            emoji: "🧵",  color: "#be185d", bg: "#fdf2f8" },
      { id: "nyelvtanar",        label: "Nyelvtanár-különóra",      emoji: "📚",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "pincer",            label: "Pincér-felszolgáló",       emoji: "🍽️", color: "#92400e", bg: "#fef9c3" },
      { id: "kisuzlet",          label: "Kisüzlet-vállalkozás",     emoji: "🏪",  color: "#d97706", bg: "#fffbeb" },
      { id: "cukrasz",           label: "Cukrász-péksütemény",      emoji: "🎂",  color: "#be185d", bg: "#fdf2f8" },
      { id: "dietetikus",        label: "Dietetikus-táplálkozási",  emoji: "🥗",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "orvos-venapunkcio", label: "Házi vérvétel-orvosi",     emoji: "🩺",  color: "#dc2626", bg: "#fff1f2" },
      { id: "pszichologus",      label: "Pszichológus-terapeuta",   emoji: "🧠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "biztositas",        label: "Biztosítás-pénzügyi",      emoji: "📄",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "festomuvesz",       label: "Festőművész-grafikus",     emoji: "🎨",  color: "#9333ea", bg: "#faf5ff" },
      { id: "gepi-funyiras",     label: "Gépi fűnyírás-kerti gép",  emoji: "🌿",  color: "#15803d", bg: "#f0fdf4" },
      { id: "altalanos-svc",     label: "Általános Szolgáltatás",   emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "egyeb-svc",         label: "Egyéb szolgáltatás",       emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
    ],
  },
];

export function categorySlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const legacyIconByName = new Map(
  LEGACY_CATEGORY_GROUPS.flatMap((group) =>
    group.items.map((item) => [item.label.toLocaleLowerCase("hu"), item.emoji] as const)
  )
);

const iconRules: [RegExp, string][] = [
  [/ablak|üveg|nyílászáró|szélvédő/i, "🪟"],
  [/ács|asztalos|bútor|fa kivág|tűzifa/i, "🪚"],
  [/állat|kutya|kisállat/i, "🐾"],
  [/autó|jármű|motor|kamion|teherautó/i, "🚗"],
  [/babysitter|gyermek/i, "👶"],
  [/biztosítás|tanácsadó|ügyvéd/i, "📋"],
  [/burkol|csemp|kőműves|beton|épít|tető|sírkő/i, "🧱"],
  [/cukrász|szakács|pincér|catering/i, "🍽️"],
  [/fénykép|fotós|videós/i, "📷"],
  [/fodrász|kozmet|körmös|smink/i, "✂️"],
  [/fűt|gáz|kandalló|kémény/i, "🔥"],
  [/fűnyír|kert|öntöz|tájrendez/i, "🌿"],
  [/informat|számítástechn|webfejleszt|mobiltelefon/i, "💻"],
  [/klíma|hőszivattyú/i, "❄️"],
  [/költöz|lomtalan|szállít|fuvar|futár/i, "🚚"],
  [/massz|pszichológ|gondoz|vérvétel|orvos/i, "🩺"],
  [/napelem|energetika/i, "☀️"],
  [/nyelvtanár|fordító|tolmács/i, "📚"],
  [/rendezvény|esküvő|ceremónia/i, "🎪"],
  [/sírgondoz/i, "🕯️"],
  [/szállod|turizmus|idegenvezető/i, "🧳"],
  [/takarít|mosoda|szőnyeg|kárpit/i, "🧹"],
  [/villany|riasztó|kamera/i, "⚡"],
  [/vízvezeték|kút|medence/i, "💧"],
];

const groupStyles = [
  { id: "haz", label: "Ház & Lakás", emoji: "🏠", color: "#1e3a8a", bg: "#eff6ff" },
  { id: "auto", label: "Autó & Jármű", emoji: "🚗", color: "#b91c1c", bg: "#fef2f2" },
  { id: "egyeb", label: "Egyéb szolgáltatások", emoji: "⭐", color: "#15803d", bg: "#f0fdf4" },
] as const;

export const CATEGORY_GROUPS: CatGroup[] = groupStyles.map((group) => ({
  ...group,
  items: categoryCatalog[group.id].map((label) => ({
    id: categorySlug(label),
    label,
    emoji: legacyIconByName.get(label.toLocaleLowerCase("hu"))
      ?? iconRules.find(([pattern]) => pattern.test(label))?.[1]
      ?? group.emoji,
    color: group.color,
    bg: group.bg,
  })),
}));

/* ─── Derived helpers ─── */

/** Flat list of all categories */
export const ALL_CATEGORIES: CatItem[] = CATEGORY_GROUPS.flatMap((g) => g.items);

/** For HungaryMap / trade icon grids */
export const HAZ_TRADES  = CATEGORY_GROUPS[0].items;
export const AUTO_TRADES = CATEGORY_GROUPS[1].items;
export const EGYEB_TRADES = CATEGORY_GROUPS[2].items;

/** For MesterRegisztracio (group → string[] items) */
export const MESTER_CATEGORY_GROUPS = CATEGORY_GROUPS.map((g) => ({
  group: `${g.emoji} ${g.label}`,
  items: g.items.map((c) => c.label),
}));

/** For MunkakersoRegisztracio (flat id/emoji/label list) */
export const MUNKAS_CATEGORIES = ALL_CATEGORIES.map((c) => ({
  id: c.id,
  emoji: c.emoji,
  label: c.label,
}));

/** For Szakmesterek page (groups with slug/name/emoji) */
export const SZAKMESTER_CATEGORY_GROUPS = CATEGORY_GROUPS.map((g) => ({
  id: g.id,
  label: g.label,
  emoji: g.emoji,
  color: g.color,
  bg: g.bg,
  categories: g.items.map((c) => ({ slug: c.id, name: c.label, emoji: c.emoji })),
}));

/** For MunkatKeresok (specialty strings + emoji map) */
export const MUNKAKERESO_SPECIALTIES = ALL_CATEGORIES.map((c) => c.label);
export const MUNKAKERESO_EMOJI_MAP: Record<string, string> = Object.fromEntries(
  ALL_CATEGORIES.map((c) => [c.label, c.emoji])
);
