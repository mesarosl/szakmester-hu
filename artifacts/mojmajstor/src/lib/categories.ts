/* ─── MojMajstor.eu – Potpuna lista kategorija zanata ─── */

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

export const CATEGORY_GROUPS: CatGroup[] = [
  {
    id: "haz",
    label: "Kuća & Stan",
    emoji: "🏠",
    color: "#1e3a8a",
    bg: "#eff6ff",
    items: [
      { id: "villanyszerelo",    label: "Električar",                  emoji: "⚡",  color: "#f97316", bg: "#fff7ed" },
      { id: "vizvezetekszerelo", label: "Vodoinstalater",              emoji: "🚿",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "gazszerelo",        label: "Plinoinstalatér",             emoji: "🔥",  color: "#dc2626", bg: "#fff1f2" },
      { id: "komuves",           label: "Zidar",                       emoji: "🧱",  color: "#92400e", bg: "#fffbeb" },
      { id: "vakolo",            label: "Žbukar",                      emoji: "🏚️", color: "#78350f", bg: "#fef9c3" },
      { id: "gipszkartonos",     label: "Suhogradnja",                 emoji: "📐",  color: "#475569", bg: "#f8fafc" },
      { id: "festo",             label: "Soboslikar / Bojadisar",      emoji: "🖌️", color: "#8b5cf6", bg: "#faf5ff" },
      { id: "tapetazo",          label: "Tapeter",                     emoji: "🎭",  color: "#7c3aed", bg: "#f5f3ff" },
      { id: "burkolo",           label: "Keramičar / Pločičar",        emoji: "🪵",  color: "#dc6b19", bg: "#fff7ed" },
      { id: "padlos",            label: "Parketar",                    emoji: "🪨",  color: "#b45309", bg: "#fffbeb" },
      { id: "acs",               label: "Tesar",                       emoji: "🪚",  color: "#b45309", bg: "#fef3c7" },
      { id: "tetofedo",          label: "Krovopokrivač",               emoji: "⛺",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "szigetelo",         label: "Izolater",                    emoji: "🏗️", color: "#0f766e", bg: "#f0fdfa" },
      { id: "asztalos",          label: "Stolar",                      emoji: "🔨",  color: "#78350f", bg: "#fdf4ff" },
      { id: "lakatos",           label: "Bravar",                      emoji: "🔩",  color: "#374151", bg: "#f9fafb" },
      { id: "riaszto",           label: "Instalater alarma / kamera",  emoji: "🔐",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "klima",             label: "Klima majstor",               emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "napelem",           label: "Instalater solarnih panela",  emoji: "☀️",  color: "#d97706", bg: "#fffbeb" },
      { id: "napelem-karbantartas", label: "Održavanje solarnih panela", emoji: "🔆", color: "#ca8a04", bg: "#fefce8" },
      { id: "medence",           label: "Gradnja bazena",              emoji: "🏊",  color: "#0891b2", bg: "#ecfeff" },
      { id: "kutfuras",          label: "Bušenje bunara",              emoji: "💧",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "beepitebutor",      label: "Ugradbeni namještaj",         emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "garazskapu",        label: "Garažna vrata / ograda",      emoji: "🚪",  color: "#475569", bg: "#f8fafc" },
      { id: "ablakcsere",        label: "Zamjena prozora / vrata",     emoji: "🪟",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "lomtalanitaas",     label: "Odvoz otpada / selidba",      emoji: "🚛",  color: "#4b5563", bg: "#f9fafb" },
      { id: "fakivagas",         label: "Sječa stabala",               emoji: "🪓",  color: "#15803d", bg: "#f0fdf4" },
      { id: "tuzifa",            label: "Dostava ogrjevnog drva",      emoji: "🪵",  color: "#92400e", bg: "#fef9c3" },
      { id: "takaritas",         label: "Čišćenje",                    emoji: "🧹",  color: "#059669", bg: "#ecfdf5" },
      { id: "kertesz",           label: "Vrtlar",                      emoji: "🌿",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "belsoepitesz",      label: "Unutarnji arhitekt",          emoji: "🏠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "vizszigete",        label: "Hidroizolacija",              emoji: "💦",  color: "#0284c7", bg: "#f0f9ff" },
      { id: "keményseprő",       label: "Dimnjačar",                   emoji: "🏭",  color: "#374151", bg: "#f9fafb" },
      { id: "uveges",            label: "Staklar",                     emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "badogos",           label: "Limar",                       emoji: "🔧",  color: "#475569", bg: "#f8fafc" },
      { id: "tetoterbep",        label: "Uređenje potkrovlja",         emoji: "🏠",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "karpitos",          label: "Tapetar / Restauracija namještaja", emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "epuletgepesz",      label: "Strojarski instalater",       emoji: "⚙️",  color: "#0f766e", bg: "#f0fdfa" },
      { id: "szonyegtisztitas",  label: "Čišćenje tepiha",             emoji: "🧽",  color: "#059669", bg: "#ecfdf5" },
      { id: "vegytisztitas",     label: "Kemijsko čišćenje",           emoji: "👔",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "ipari-takaritas",   label: "Industrijsko čišćenje",       emoji: "🏭",  color: "#4b5563", bg: "#f9fafb" },
      { id: "haz-szolgaltatas",  label: "Usluge za kuću & stan",       emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "haz-egyeb",         label: "Ostalo – Kuća & Stan",        emoji: "🏠",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "auto",
    label: "Auto & Vozila",
    emoji: "🚗",
    color: "#b91c1c",
    bg: "#fef2f2",
    items: [
      { id: "autoszerelo",       label: "Automehaničar",               emoji: "🔧",  color: "#1e3a8a", bg: "#eff6ff" },
      { id: "autofenyezo",       label: "Autolakirer",                 emoji: "🎨",  color: "#c2410c", bg: "#fff7ed" },
      { id: "autokarpitos",      label: "Autotapetar",                 emoji: "🚗",  color: "#374151", bg: "#f9fafb" },
      { id: "gumiszereolo",      label: "Vulkanizer",                  emoji: "🛞",  color: "#1f2937", bg: "#f9fafb" },
      { id: "kezi-automoso",     label: "Ručna autopraonica",          emoji: "🧽",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "autobonto",         label: "Autodijelovi",                emoji: "🔩",  color: "#7f1d1d", bg: "#fef2f2" },
      { id: "autovillamossag",   label: "Auto elektrika",              emoji: "🔌",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "autouveq",          label: "Zamjena auto stakla",         emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "klimatoltes",       label: "Punjenje auto klime",         emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "futomubeallit",     label: "Geometrija / podvozje",       emoji: "⚙️",  color: "#374151", bg: "#f9fafb" },
      { id: "vontatо",           label: "Vuča / Auto spašavanje",      emoji: "🚐",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "diagnosztika",      label: "Auto dijagnostika",           emoji: "🔍",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "muszaki",           label: "Tehnički pregled",            emoji: "📋",  color: "#4b5563", bg: "#f9fafb" },
      { id: "teherszereleo",     label: "Servis teretnih vozila",      emoji: "🚚",  color: "#1f2937", bg: "#f9fafb" },
      { id: "autoszalon",        label: "Autosaloni",                  emoji: "🏪",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "auto-szolgaltatas", label: "Auto usluge",                 emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "auto-egyeb",        label: "Ostalo – Auto & Vozila",      emoji: "🚗",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "egyeb",
    label: "Ostale usluge",
    emoji: "⭐",
    color: "#15803d",
    bg: "#f0fdf4",
    items: [
      { id: "fodrasz",           label: "Frizer",                      emoji: "✂️", color: "#be185d", bg: "#fdf2f8" },
      { id: "kormos",            label: "Manikir / Noktić salon",      emoji: "💅",  color: "#db2777", bg: "#fdf2f8" },
      { id: "muszempilla",       label: "Umetne trepavice",            emoji: "👁️", color: "#9333ea", bg: "#faf5ff" },
      { id: "kozmetikus",        label: "Kozmetičar",                  emoji: "💄",  color: "#db2777", bg: "#fdf2f8" },
      { id: "sminktetovaalt",    label: "Trajni make-up",              emoji: "🎨",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "tetovalo",          label: "Tattoo majstor",              emoji: "🖊️", color: "#374151", bg: "#f9fafb" },
      { id: "masszor",           label: "Masažer",                     emoji: "💆",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szem-edzo",         label: "Osobni trener",               emoji: "🏋️", color: "#ea580c", bg: "#fff7ed" },
      { id: "yoga",              label: "Joga / Pilates instruktor",   emoji: "🧘",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "kutyaszalon",       label: "Pas salon",                   emoji: "🐕",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "allatsitater",      label: "Šetač pasa / Pet sitter",     emoji: "🐾",  color: "#15803d", bg: "#f0fdf4" },
      { id: "babysitter",        label: "Dadilja / Čuvanje djece",     emoji: "👶",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "idos-gondozo",      label: "Njega starijih osoba",        emoji: "🤲",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "viraguzlet",        label: "Cvjećar",                     emoji: "💐",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szallitas",         label: "Prijevoz / Dostava",          emoji: "🚚",  color: "#4b5563", bg: "#f9fafb" },
      { id: "szakacs",           label: "Kuhar / Catering",            emoji: "👨‍🍳", color: "#92400e", bg: "#fef9c3" },
      { id: "rendezvenyszervez", label: "Organizator događaja",        emoji: "🎪",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "eskuvoszervező",    label: "Organizator vjenčanja",       emoji: "💍",  color: "#be185d", bg: "#fdf2f8" },
      { id: "fotos-videos",      label: "Fotograf / Snimatelj",        emoji: "📷",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "zenész-dj",         label: "Glazbenik / DJ",              emoji: "🎵",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "fordito",           label: "Prevoditelj / Tumač",         emoji: "🗣️", color: "#0369a1", bg: "#f0f9ff" },
      { id: "konyvelo",          label: "Računovođa / Porezni savjetnik", emoji: "📊", color: "#1d4ed8", bg: "#eff6ff" },
      { id: "ugyved",            label: "Odvjetnik / Pravna pomoć",    emoji: "⚖️",  color: "#374151", bg: "#f9fafb" },
      { id: "informatikus",      label: "IT stručnjak / Web developer", emoji: "💻", color: "#0891b2", bg: "#ecfeff" },
      { id: "koz-media",         label: "Upravljanje društvenim mrežama", emoji: "📱", color: "#7c3aed", bg: "#faf5ff" },
      { id: "varrono",           label: "Krojačica / Švelja",          emoji: "🧵",  color: "#be185d", bg: "#fdf2f8" },
      { id: "nyelvtanar",        label: "Profesor jezika / Instruktor", emoji: "📚", color: "#0369a1", bg: "#f0f9ff" },
      { id: "pincer",            label: "Konobar / Poslužitelj",       emoji: "🍽️", color: "#92400e", bg: "#fef9c3" },
      { id: "kisuzlet",          label: "Mala tvrtka / Obrt",          emoji: "🏪",  color: "#d97706", bg: "#fffbeb" },
      { id: "cukrasz",           label: "Slastičar / Pekar",           emoji: "🎂",  color: "#be185d", bg: "#fdf2f8" },
      { id: "dietetikus",        label: "Dijetetičar / Nutricionist",  emoji: "🥗",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "orvos-venapunkcio", label: "Kućna njega / Medicinsko vađenje krvi", emoji: "🩺", color: "#dc2626", bg: "#fff1f2" },
      { id: "pszichologus",      label: "Psiholog / Terapeut",         emoji: "🧠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "biztositas",        label: "Osiguranje / Financije",      emoji: "📄",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "festomuvesz",       label: "Slikar / Grafičar",           emoji: "🎨",  color: "#9333ea", bg: "#faf5ff" },
      { id: "gepi-funyiras",     label: "Košnja trave / Vrtni strojevi", emoji: "🌿", color: "#15803d", bg: "#f0fdf4" },
      { id: "altalanos-svc",     label: "Opće usluge",                 emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "egyeb-svc",         label: "Ostale usluge",               emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
    ],
  },
];

/* ─── Derived helpers ─── */

/** Flat list of all categories */
export const ALL_CATEGORIES: CatItem[] = CATEGORY_GROUPS.flatMap((g) => g.items);

/** For EuropeMap / trade icon grids */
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

/** For Majstori page (groups with slug/name/emoji) */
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
