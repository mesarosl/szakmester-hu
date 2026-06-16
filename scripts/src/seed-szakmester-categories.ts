import { db } from "@workspace/db";
import { szakmesterCategoriesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const categories: { name: string; slug: string; icon: string; group: string; sortOrder: number }[] = [
  // ── HÁZ + LAKÁS ──────────────────────────────────────────
  { name: "Villanyszerelő",           slug: "villanyszerelo",    icon: "⚡",  group: "haz",  sortOrder: 1  },
  { name: "Vízvezetékszerelő",        slug: "vizvezetekszerelo", icon: "🚿",  group: "haz",  sortOrder: 2  },
  { name: "Gázszerelő-fűtésszerelő",  slug: "gazszerelo",        icon: "🔥",  group: "haz",  sortOrder: 3  },
  { name: "Kőműves",                  slug: "komuves",           icon: "🧱",  group: "haz",  sortOrder: 4  },
  { name: "Vakoló",                   slug: "vakolo",            icon: "🏚️", group: "haz",  sortOrder: 5  },
  { name: "Gipszkartonozó",           slug: "gipszkartonos",     icon: "📐",  group: "haz",  sortOrder: 6  },
  { name: "Festő-mázolő",             slug: "festo",             icon: "🖌️", group: "haz",  sortOrder: 7  },
  { name: "Tapétázó",                 slug: "tapetazo",          icon: "🎭",  group: "haz",  sortOrder: 8  },
  { name: "Burkoló-csempéző",         slug: "burkolo",           icon: "🪵",  group: "haz",  sortOrder: 9  },
  { name: "Padlós-parkettás",         slug: "padlos",            icon: "🪨",  group: "haz",  sortOrder: 10 },
  { name: "Ács-tetőfedő",             slug: "acs",               icon: "🪚",  group: "haz",  sortOrder: 11 },
  { name: "Tetőfedő",                 slug: "tetofedo",          icon: "⛺",  group: "haz",  sortOrder: 12 },
  { name: "Szigetelő",                slug: "szigetelo",         icon: "🏗️", group: "haz",  sortOrder: 13 },
  { name: "Asztalos",                 slug: "asztalos",          icon: "🔨",  group: "haz",  sortOrder: 14 },
  { name: "Lakatos",                  slug: "lakatos",           icon: "🔩",  group: "haz",  sortOrder: 15 },
  { name: "Riasztó-kamera telepítő",  slug: "riaszto",           icon: "🔐",  group: "haz",  sortOrder: 16 },
  { name: "Klíma-hőszivattyú",        slug: "klima",             icon: "❄️",  group: "haz",  sortOrder: 17 },
  { name: "Napelem telepítő",         slug: "napelem",           icon: "☀️",  group: "haz",  sortOrder: 18 },
  { name: "Medenceépítő-szerelő",     slug: "medence",           icon: "🏊",  group: "haz",  sortOrder: 19 },
  { name: "Kútfúrás-vízóra",          slug: "kutfuras",          icon: "💧",  group: "haz",  sortOrder: 20 },
  { name: "Beépített bútor készítő",  slug: "beepitebutor",      icon: "🛋️", group: "haz",  sortOrder: 21 },
  { name: "Garázskapu-kerítés",       slug: "garazskapu",        icon: "🚪",  group: "haz",  sortOrder: 22 },
  { name: "Ablakcsere-nyílászáró",    slug: "ablakcsere",        icon: "🪟",  group: "haz",  sortOrder: 23 },
  { name: "Lomtalanítás-költöztetés", slug: "lomtalanitaas",     icon: "🚛",  group: "haz",  sortOrder: 24 },
  { name: "Fa kivágás-favágó",        slug: "fakivagas",         icon: "🪓",  group: "haz",  sortOrder: 25 },
  { name: "Tűzifa szállítás-eladás",  slug: "tuzifa",            icon: "🪵",  group: "haz",  sortOrder: 26 },
  { name: "Takarítás-háztartás",      slug: "takaritas",         icon: "🧹",  group: "haz",  sortOrder: 27 },
  { name: "Kertész-tájrendező",       slug: "kertesz",           icon: "🌿",  group: "haz",  sortOrder: 28 },
  { name: "Belsőépítész",             slug: "belsoepitesz",      icon: "🏠",  group: "haz",  sortOrder: 29 },
  { name: "Vízszigetelés",            slug: "vizszigete",        icon: "💦",  group: "haz",  sortOrder: 30 },

  // ── AUTÓ + JÁRMŰ ─────────────────────────────────────────
  { name: "Autószerelő",              slug: "autoszerelo",       icon: "🔧",  group: "auto", sortOrder: 40 },
  { name: "Autófényező-karosszériás", slug: "autofenyezo",       icon: "🎨",  group: "auto", sortOrder: 41 },
  { name: "Autókárpitos",             slug: "autokarpitos",      icon: "🚗",  group: "auto", sortOrder: 42 },
  { name: "Gumiszerelő",              slug: "gumiszereolo",      icon: "🛞",  group: "auto", sortOrder: 43 },
  { name: "Kézi autómosoda",          slug: "kezi-automoso",     icon: "🧽",  group: "auto", sortOrder: 44 },
  { name: "Autóbontó",                slug: "autobonto",         icon: "🔩",  group: "auto", sortOrder: 45 },
  { name: "Autóvillamossági",         slug: "autovillamossag",   icon: "🔌",  group: "auto", sortOrder: 46 },
  { name: "Autóüveg csere",           slug: "autouveq",          icon: "🪟",  group: "auto", sortOrder: 47 },
  { name: "Klímatöltés-autóklíma",   slug: "klimatoltes",       icon: "❄️",  group: "auto", sortOrder: 48 },
  { name: "Futómű beállítás",         slug: "futomubeallit",     icon: "⚙️",  group: "auto", sortOrder: 49 },
  { name: "Vontatás-autómentő",       slug: "vontato",           icon: "🚐",  group: "auto", sortOrder: 50 },
  { name: "Diagnosztika",             slug: "diagnosztika",      icon: "🔍",  group: "auto", sortOrder: 51 },
  { name: "Műszaki vizsga előkészítő",slug: "muszaki",           icon: "📋",  group: "auto", sortOrder: 52 },
  { name: "Teherautó-szerelő",        slug: "teherszereleo",     icon: "🚚",  group: "auto", sortOrder: 53 },

  // ── EGYÉB SZOLGÁLTATÁSOK ──────────────────────────────────
  { name: "Fodrász",                  slug: "fodrasz",           icon: "✂️", group: "egyeb", sortOrder: 60 },
  { name: "Körmös-manikűr",           slug: "kormos",            icon: "💅",  group: "egyeb", sortOrder: 61 },
  { name: "Műszempilla",              slug: "muszempilla",       icon: "👁️", group: "egyeb", sortOrder: 62 },
  { name: "Kozmetikus",               slug: "kozmetikus",        icon: "💄",  group: "egyeb", sortOrder: 63 },
  { name: "Sminktetoválás",           slug: "sminktetovaalt",    icon: "🎨",  group: "egyeb", sortOrder: 64 },
  { name: "Tetováló",                 slug: "tetovalo",          icon: "🖊️", group: "egyeb", sortOrder: 65 },
  { name: "Masszőr",                  slug: "masszor",           icon: "💆",  group: "egyeb", sortOrder: 66 },
  { name: "Személyi edző",            slug: "szem-edzo",         icon: "🏋️", group: "egyeb", sortOrder: 67 },
  { name: "Jóga-pilates oktató",      slug: "yoga",              icon: "🧘",  group: "egyeb", sortOrder: 68 },
  { name: "Kutyaszalon-állatgondozás",slug: "kutyaszalon",       icon: "🐕",  group: "egyeb", sortOrder: 69 },
  { name: "Állatsétáltató-pet sitter",slug: "allatsitater",      icon: "🐾",  group: "egyeb", sortOrder: 70 },
  { name: "Babysitter-gyermekőrzés",  slug: "babysitter",        icon: "👶",  group: "egyeb", sortOrder: 71 },
  { name: "Idős gondozó",             slug: "idos-gondozo",      icon: "🤲",  group: "egyeb", sortOrder: 72 },
  { name: "Virágüzlet-virágkötő",     slug: "viraguzlet",        icon: "💐",  group: "egyeb", sortOrder: 73 },
  { name: "Szállítás-fuvarozás",      slug: "szallitas",         icon: "🚚",  group: "egyeb", sortOrder: 74 },
  { name: "Szakács-catering",         slug: "szakacs",           icon: "👨‍🍳", group: "egyeb", sortOrder: 75 },
  { name: "Rendezvényszervező",       slug: "rendezvenyszervez", icon: "🎪",  group: "egyeb", sortOrder: 76 },
  { name: "Esküvőszervező",           slug: "eskuvoszervezo",    icon: "💍",  group: "egyeb", sortOrder: 77 },
  { name: "Fotós-videós",             slug: "fotos-videos",      icon: "📷",  group: "egyeb", sortOrder: 78 },
  { name: "Zenész-DJ",                slug: "zenész-dj",         icon: "🎵",  group: "egyeb", sortOrder: 79 },
  { name: "Fordító-tolmács",          slug: "fordito",           icon: "🗣️", group: "egyeb", sortOrder: 80 },
  { name: "Könyvelő-adótanácsadó",    slug: "konyvelo",          icon: "📊",  group: "egyeb", sortOrder: 81 },
  { name: "Ügyvéd-jogi segítség",     slug: "ugyved",            icon: "⚖️",  group: "egyeb", sortOrder: 82 },
  { name: "Informatikus-webfejlesztő",slug: "informatikus",      icon: "💻",  group: "egyeb", sortOrder: 83 },
  { name: "Közösségi média kezelő",   slug: "koz-media",         icon: "📱",  group: "egyeb", sortOrder: 84 },
  { name: "Hímző-varrónő",            slug: "varrono",           icon: "🧵",  group: "egyeb", sortOrder: 85 },
  { name: "Nyelvtanár-különóra",      slug: "nyelvtanar",        icon: "📚",  group: "egyeb", sortOrder: 86 },
  { name: "Pincér-felszolgáló",       slug: "pincer",            icon: "🍽️", group: "egyeb", sortOrder: 87 },
  { name: "Kisüzlet-vállalkozás",     slug: "kisuzlet",          icon: "🏪",  group: "egyeb", sortOrder: 88 },
  { name: "Egyéb szolgáltatás",       slug: "egyeb-svc",         icon: "📌",  group: "egyeb", sortOrder: 99 },
];

async function seed() {
  console.log(`🌱 Kategóriák seed-elése — ${categories.length} kategória...`);

  for (const cat of categories) {
    await db
      .insert(szakmesterCategoriesTable)
      .values({ ...cat, isActive: true })
      .onConflictDoUpdate({
        target: szakmesterCategoriesTable.slug,
        set: {
          name:      sql`excluded.name`,
          icon:      sql`excluded.icon`,
          group:     sql`excluded.group`,
          sortOrder: sql`excluded.sort_order`,
          isActive:  true,
        },
      });
  }

  console.log(`✅ ${categories.length} kategória feltöltve/frissítve.`);
  process.exit(0);
}

seed().catch((e) => {
  console.error("❌ Seed hiba:", e);
  process.exit(1);
});
