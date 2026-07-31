/* ─── Fachmeister.eu – Vollständige Kategorienliste ─── */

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
    label: "Haus & Wohnung",
    emoji: "🏠",
    color: "#1e3a8a",
    bg: "#eff6ff",
    items: [
      { id: "villanyszerelo",    label: "Elektriker",                    emoji: "⚡",  color: "#f97316", bg: "#fff7ed" },
      { id: "vizvezetekszerelo", label: "Installateur/Klempner",         emoji: "🚿",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "gazszerelo",        label: "Gasinstallateur",               emoji: "🔥",  color: "#dc2626", bg: "#fff1f2" },
      { id: "komuves",           label: "Maurer",                        emoji: "🧱",  color: "#92400e", bg: "#fffbeb" },
      { id: "vakolo",            label: "Verputzer",                     emoji: "🏚️", color: "#78350f", bg: "#fef9c3" },
      { id: "gipszkartonos",     label: "Trockenbauer",                  emoji: "📐",  color: "#475569", bg: "#f8fafc" },
      { id: "festo",             label: "Maler/Anstreicher",             emoji: "🖌️", color: "#8b5cf6", bg: "#faf5ff" },
      { id: "tapetazo",          label: "Tapezierer",                    emoji: "🎭",  color: "#7c3aed", bg: "#f5f3ff" },
      { id: "burkolo",           label: "Fliesenleger",                  emoji: "🪵",  color: "#dc6b19", bg: "#fff7ed" },
      { id: "padlos",            label: "Bodenleger/Parkettleger",       emoji: "🪨",  color: "#b45309", bg: "#fffbeb" },
      { id: "acs",               label: "Zimmermann/Dachdecker",         emoji: "🪚",  color: "#b45309", bg: "#fef3c7" },
      { id: "tetofedo",          label: "Dachdecker",                    emoji: "⛺",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "szigetelo",         label: "Isolierer/Dämmtechniker",       emoji: "🏗️", color: "#0f766e", bg: "#f0fdfa" },
      { id: "asztalos",          label: "Tischler/Schreiner",            emoji: "🔨",  color: "#78350f", bg: "#fdf4ff" },
      { id: "lakatos",           label: "Schlosser",                     emoji: "🔩",  color: "#374151", bg: "#f9fafb" },
      { id: "riaszto",           label: "Alarmanlagen-/Kameratechniker", emoji: "🔐",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "klima",             label: "Klimaanlagenmonteur",           emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "napelem",           label: "Photovoltaik-Monteur",          emoji: "☀️",  color: "#d97706", bg: "#fffbeb" },
      { id: "napelem-karbantartas", label: "PV-Anlage Wartung & Ausbau", emoji: "🔆",  color: "#ca8a04", bg: "#fefce8" },
      { id: "medence",           label: "Poolbauer/-techniker",          emoji: "🏊",  color: "#0891b2", bg: "#ecfeff" },
      { id: "kutfuras",          label: "Brunnenbau/Wasseruhr",          emoji: "💧",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "beepitebutor",      label: "Einbaumöbel-Tischler",         emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "garazskapu",        label: "Garagentor-/Zaunanlagen",       emoji: "🚪",  color: "#475569", bg: "#f8fafc" },
      { id: "ablakcsere",        label: "Fenstermonteur",                emoji: "🪟",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "lomtalanitaas",     label: "Entrümpelung/Umzug",            emoji: "🚛",  color: "#4b5563", bg: "#f9fafb" },
      { id: "fakivagas",         label: "Baumfällung/Holzfäller",        emoji: "🪓",  color: "#15803d", bg: "#f0fdf4" },
      { id: "tuzifa",            label: "Brennholz Lieferung/Verkauf",   emoji: "🪵",  color: "#92400e", bg: "#fef9c3" },
      { id: "takaritas",         label: "Reinigung/Haushalt",            emoji: "🧹",  color: "#059669", bg: "#ecfdf5" },
      { id: "kertesz",           label: "Gärtner/Landschaftsgärtner",   emoji: "🌿",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "belsoepitesz",      label: "Innenarchitekt",                emoji: "🏠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "vizszigete",        label: "Wasserdichtung/Abdichtung",     emoji: "💦",  color: "#0284c7", bg: "#f0f9ff" },
      { id: "keményseprő",       label: "Kaminkehrer/Rauchfangkehrer",   emoji: "🏭",  color: "#374151", bg: "#f9fafb" },
      { id: "uveges",            label: "Glaser",                        emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "badogos",           label: "Spengler/Klempner",             emoji: "🔧",  color: "#475569", bg: "#f8fafc" },
      { id: "tetoterbep",        label: "Dachbodenausbau",               emoji: "🏠",  color: "#4f46e5", bg: "#eef2ff" },
      { id: "karpitos",          label: "Polsterer/Möbelpfleger",        emoji: "🛋️", color: "#92400e", bg: "#fef9c3" },
      { id: "epuletgepesz",      label: "Gebäudetechniker/HKS",         emoji: "⚙️",  color: "#0f766e", bg: "#f0fdfa" },
      { id: "szonyegtisztitas",  label: "Teppichreinigung",              emoji: "🧽",  color: "#059669", bg: "#ecfdf5" },
      { id: "vegytisztitas",     label: "Chemischreinigung/Wäscherei",   emoji: "👔",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "ipari-takaritas",   label: "Industriereinigung",            emoji: "🏭",  color: "#4b5563", bg: "#f9fafb" },
      { id: "haz-szolgaltatas",  label: "Haus & Wohnung Dienstleistung", emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "haz-egyeb",         label: "Sonstiges Haus & Wohnung",      emoji: "🏠",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "auto",
    label: "Auto & Fahrzeug",
    emoji: "🚗",
    color: "#b91c1c",
    bg: "#fef2f2",
    items: [
      { id: "autoszerelo",       label: "KFZ-Mechaniker",                emoji: "🔧",  color: "#1e3a8a", bg: "#eff6ff" },
      { id: "autofenyezo",       label: "KFZ-Lackierer/Karosserie",      emoji: "🎨",  color: "#c2410c", bg: "#fff7ed" },
      { id: "autokarpitos",      label: "KFZ-Polsterer",                 emoji: "🚗",  color: "#374151", bg: "#f9fafb" },
      { id: "gumiszereolo",      label: "Reifenmonteur",                 emoji: "🛞",  color: "#1f2937", bg: "#f9fafb" },
      { id: "kezi-automoso",     label: "Handwaschanlage",               emoji: "🧽",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "autobonto",         label: "KFZ-Verwerter/Ersatzteile",     emoji: "🔩",  color: "#7f1d1d", bg: "#fef2f2" },
      { id: "autovillamossag",   label: "KFZ-Elektriker",                emoji: "🔌",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "autouveq",          label: "Autoglaser/Scheibentausch",     emoji: "🪟",  color: "#0891b2", bg: "#ecfeff" },
      { id: "klimatoltes",       label: "KFZ-Klimaservice",              emoji: "❄️",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "futomubeallit",     label: "Fahrwerkseinstellung",          emoji: "⚙️",  color: "#374151", bg: "#f9fafb" },
      { id: "vontatо",           label: "Abschleppdienst",               emoji: "🚐",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "diagnosztika",      label: "KFZ-Diagnose",                  emoji: "🔍",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "muszaki",           label: "Hauptuntersuchung Vorbereitung",emoji: "📋",  color: "#4b5563", bg: "#f9fafb" },
      { id: "teherszereleo",     label: "LKW-Mechaniker",                emoji: "🚚",  color: "#1f2937", bg: "#f9fafb" },
      { id: "autoszalon",        label: "Autohäuser",                    emoji: "🏪",  color: "#b91c1c", bg: "#fef2f2" },
      { id: "auto-szolgaltatas", label: "KFZ-Dienstleistung",            emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "auto-egyeb",        label: "Sonstiges Auto & Fahrzeug",     emoji: "🚗",  color: "#6b7280", bg: "#f3f4f6" },
    ],
  },
  {
    id: "egyeb",
    label: "Sonstige Dienstleistungen",
    emoji: "⭐",
    color: "#15803d",
    bg: "#f0fdf4",
    items: [
      { id: "fodrasz",           label: "Friseur",                       emoji: "✂️", color: "#be185d", bg: "#fdf2f8" },
      { id: "kormos",            label: "Nageldesigner/Maniküre",        emoji: "💅",  color: "#db2777", bg: "#fdf2f8" },
      { id: "muszempilla",       label: "Wimpernverlängerung",           emoji: "👁️", color: "#9333ea", bg: "#faf5ff" },
      { id: "kozmetikus",        label: "Kosmetikerin",                  emoji: "💄",  color: "#db2777", bg: "#fdf2f8" },
      { id: "sminktetovaalt",    label: "Permanent-Make-up",             emoji: "🎨",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "tetovalo",          label: "Tätowierer",                    emoji: "🖊️", color: "#374151", bg: "#f9fafb" },
      { id: "masszor",           label: "Masseur/Massagetherapeutin",    emoji: "💆",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szem-edzo",         label: "Personaltrainer",               emoji: "🏋️", color: "#ea580c", bg: "#fff7ed" },
      { id: "yoga",              label: "Yoga-/Pilates-Trainer",         emoji: "🧘",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "kutyaszalon",       label: "Hundesalon/Tierpflege",         emoji: "🐕",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "allatsitater",      label: "Gassi-Service/Pet-Sitter",      emoji: "🐾",  color: "#15803d", bg: "#f0fdf4" },
      { id: "babysitter",        label: "Babysitter/Kinderbetreuung",    emoji: "👶",  color: "#0ea5e9", bg: "#f0f9ff" },
      { id: "idos-gondozo",      label: "Altenpfleger/Pflegedienst",     emoji: "🤲",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "viraguzlet",        label: "Blumenladen/Florist",           emoji: "💐",  color: "#db2777", bg: "#fdf2f8" },
      { id: "szallitas",         label: "Transport/Spedition",           emoji: "🚚",  color: "#4b5563", bg: "#f9fafb" },
      { id: "szakacs",           label: "Koch/Catering",                 emoji: "👨‍🍳", color: "#92400e", bg: "#fef9c3" },
      { id: "rendezvenyszervez", label: "Eventplaner",                   emoji: "🎪",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "eskuvoszervező",    label: "Hochzeitsplaner",               emoji: "💍",  color: "#be185d", bg: "#fdf2f8" },
      { id: "fotos-videos",      label: "Fotograf/Videograf",            emoji: "📷",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "zenész-dj",         label: "Musiker/DJ",                    emoji: "🎵",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "fordito",           label: "Übersetzer/Dolmetscher",        emoji: "🗣️", color: "#0369a1", bg: "#f0f9ff" },
      { id: "konyvelo",          label: "Buchhalter/Steuerberater",      emoji: "📊",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "ugyved",            label: "Rechtsanwalt/Rechtshilfe",      emoji: "⚖️",  color: "#374151", bg: "#f9fafb" },
      { id: "informatikus",      label: "IT-Techniker/Webentwickler",    emoji: "💻",  color: "#0891b2", bg: "#ecfeff" },
      { id: "koz-media",         label: "Social-Media-Manager",          emoji: "📱",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "varrono",           label: "Sticker/Schneiderin",           emoji: "🧵",  color: "#be185d", bg: "#fdf2f8" },
      { id: "nyelvtanar",        label: "Sprachlehrer/Nachhilfe",        emoji: "📚",  color: "#0369a1", bg: "#f0f9ff" },
      { id: "pincer",            label: "Kellner/Servicepersonal",       emoji: "🍽️", color: "#92400e", bg: "#fef9c3" },
      { id: "kisuzlet",          label: "Kleinbetrieb/Gewerbe",          emoji: "🏪",  color: "#d97706", bg: "#fffbeb" },
      { id: "cukrasz",           label: "Konditor/Bäckerei",             emoji: "🎂",  color: "#be185d", bg: "#fdf2f8" },
      { id: "dietetikus",        label: "Ernährungsberater/Diätist",     emoji: "🥗",  color: "#16a34a", bg: "#f0fdf4" },
      { id: "orvos-venapunkcio", label: "Hausblutabnahme/Ärztliche",     emoji: "🩺",  color: "#dc2626", bg: "#fff1f2" },
      { id: "pszichologus",      label: "Psychologe/Therapeut",          emoji: "🧠",  color: "#7c3aed", bg: "#faf5ff" },
      { id: "biztositas",        label: "Versicherung/Finanzberatung",   emoji: "📄",  color: "#1d4ed8", bg: "#eff6ff" },
      { id: "festomuvesz",       label: "Künstler/Grafiker",             emoji: "🎨",  color: "#9333ea", bg: "#faf5ff" },
      { id: "gepi-funyiras",     label: "Rasenmähen/Gartengeräte",       emoji: "🌿",  color: "#15803d", bg: "#f0fdf4" },
      { id: "altalanos-svc",     label: "Allgemeine Dienstleistung",     emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
      { id: "egyeb-svc",         label: "Sonstige Dienstleistung",       emoji: "📌",  color: "#6b7280", bg: "#f9fafb" },
    ],
  },
];

/* ─── Derived helpers ─── */

/** Flat list of all categories */
export const ALL_CATEGORIES: CatItem[] = CATEGORY_GROUPS.flatMap((g) => g.items);

/** For AustriaGermanyMap / trade icon grids */
export const HAZ_TRADES  = CATEGORY_GROUPS[0].items;
export const AUTO_TRADES = CATEGORY_GROUPS[1].items;
export const EGYEB_TRADES = CATEGORY_GROUPS[2].items;

/** For HandwerkerRegistrierung (group → string[] items) */
export const MESTER_CATEGORY_GROUPS = CATEGORY_GROUPS.map((g) => ({
  group: `${g.emoji} ${g.label}`,
  items: g.items.map((c) => c.label),
}));

/** For ArbeiterRegistrierung (flat id/emoji/label list) */
export const MUNKAS_CATEGORIES = ALL_CATEGORIES.map((c) => ({
  id: c.id,
  emoji: c.emoji,
  label: c.label,
}));

/** For Fachleute page (groups with slug/name/emoji) */
export const SZAKMESTER_CATEGORY_GROUPS = CATEGORY_GROUPS.map((g) => ({
  id: g.id,
  label: g.label,
  emoji: g.emoji,
  color: g.color,
  bg: g.bg,
  categories: g.items.map((c) => ({ slug: c.id, name: c.label, emoji: c.emoji })),
}));

/** For Arbeitssuchende (specialty strings + emoji map) */
export const MUNKAKERESO_SPECIALTIES = ALL_CATEGORIES.map((c) => c.label);
export const MUNKAKERESO_EMOJI_MAP: Record<string, string> = Object.fromEntries(
  ALL_CATEGORIES.map((c) => [c.label, c.emoji])
);
