import { db } from "@workspace/db";
import { szakmesterCategoriesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const categories = [
  // --- HÁZ + LAKÁS ---
  { name: "Villanyszerelő", slug: "villanyszerelo", icon: "⚡", group: "haz", sortOrder: 1 },
  { name: "Vízvezetékszerelő", slug: "vizvezetekszerelo", icon: "🔧", group: "haz", sortOrder: 2 },
  { name: "Kőműves", slug: "komuves", icon: "🧱", group: "haz", sortOrder: 3 },
  { name: "Gipszkartonozó", slug: "gipszkartonozo", icon: "🪚", group: "haz", sortOrder: 4 },
  { name: "Festő-mázolő", slug: "festo-mazoló", icon: "🖌️", group: "haz", sortOrder: 5 },
  { name: "Burkoló", slug: "burkolo", icon: "🏠", group: "haz", sortOrder: 6 },
  { name: "Ács-tetőfedő", slug: "acs-tetofedo", icon: "🏗️", group: "haz", sortOrder: 7 },
  { name: "Asztalos", slug: "asztalos", icon: "🪑", group: "haz", sortOrder: 8 },
  { name: "Lakatos", slug: "lakatos", icon: "🔩", group: "haz", sortOrder: 9 },
  { name: "Kertész-tájrendező", slug: "kertesz-tajrendezo", icon: "🌿", group: "haz", sortOrder: 10 },
  { name: "Takarítás-háztartás", slug: "takaritas-haztartas", icon: "🧹", group: "haz", sortOrder: 11 },
  { name: "Riasztó-kamerarendszer", slug: "riastzto-kamerarendszer", icon: "📷", group: "haz", sortOrder: 12 },
  { name: "Klíma-hőszivattyú", slug: "klima-hoszivattyu", icon: "❄️", group: "haz", sortOrder: 13 },
  // --- AUTÓ ---
  { name: "Autószerelő", slug: "autoszerelo", icon: "🔧", group: "auto", sortOrder: 20 },
  { name: "Autófényező", slug: "autofenyezo", icon: "🚗", group: "auto", sortOrder: 21 },
  { name: "Autókárpitos", slug: "autokarpitos", icon: "🪑", group: "auto", sortOrder: 22 },
  { name: "Gumiszerelő", slug: "gumiszerelo", icon: "🛞", group: "auto", sortOrder: 23 },
  // --- EGYÉB ---
  { name: "Fodrász", slug: "fodrasz", icon: "✂️", group: "egyeb", sortOrder: 30 },
  { name: "Körmös", slug: "kormos", icon: "💅", group: "egyeb", sortOrder: 31 },
  { name: "Műszempilla", slug: "muszempilla", icon: "👁️", group: "egyeb", sortOrder: 32 },
  { name: "Kutyaszalon", slug: "kutyaszalon", icon: "🐾", group: "egyeb", sortOrder: 33 },
  { name: "Számítástechnika", slug: "szamitastechnika", icon: "💻", group: "egyeb", sortOrder: 34 },
  { name: "Festő-grafikus", slug: "festo-grafikus", icon: "🎨", group: "egyeb", sortOrder: 35 },
  { name: "Fotós-videós", slug: "fotos-videos", icon: "📸", group: "egyeb", sortOrder: 36 },
  { name: "Esküvőszervező", slug: "eskuvoszervezo", icon: "💍", group: "egyeb", sortOrder: 37 },
  { name: "Kisüzlet", slug: "kisuzlet", icon: "🏪", group: "egyeb", sortOrder: 38 },
  { name: "Egyéb szolgáltatás", slug: "egyeb-szolgaltatas", icon: "⭐", group: "egyeb", sortOrder: 99 },
];

async function seed() {
  console.log("🌱 Kategóriák seed-elése...");

  for (const cat of categories) {
    await db
      .insert(szakmesterCategoriesTable)
      .values({ ...cat, isActive: true })
      .onConflictDoUpdate({
        target: szakmesterCategoriesTable.slug,
        set: {
          name: sql`excluded.name`,
          icon: sql`excluded.icon`,
          group: sql`excluded.group`,
          sortOrder: sql`excluded.sort_order`,
          isActive: true,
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
