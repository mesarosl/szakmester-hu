import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { db, pool } from "@workspace/db";
import { fagyi_recipes } from "@workspace/db/schema";
import { sql } from "drizzle-orm";

const __dirname = dirname(fileURLToPath(import.meta.url));

interface RawRecipe {
  id: number;
  title: string;
  slug: string;
  description?: string;
  metaDescription?: string;
  category: string;
  difficulty?: string;
  time?: string;
  servings?: number;
  image?: string;
  hasVideo?: boolean;
  keywords?: string[];
  ingredients?: string[];
  steps?: string[];
}

async function main() {
  const recipesPath = resolve(__dirname, "../../artifacts/api-server/data/recipes.json");
  const recipes: RawRecipe[] = JSON.parse(readFileSync(recipesPath, "utf-8"));

  console.log(`Seeding ${recipes.length} fagyi recipes...`);

  const rows = recipes.map((r) => ({
    title: r.title,
    slug: r.slug,
    description: r.description ?? "",
    metaDescription: r.metaDescription ?? "",
    category: r.category,
    difficulty: r.difficulty ?? "",
    time: r.time ?? "",
    servings: r.servings ?? 4,
    image: r.image ?? "",
    hasVideo: r.hasVideo ?? false,
    keywords: r.keywords ?? [],
    ingredients: r.ingredients ?? [],
    steps: r.steps ?? [],
  }));

  const CHUNK = 100;
  let inserted = 0;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    await db
      .insert(fagyi_recipes)
      .values(chunk)
      .onConflictDoUpdate({
        target: fagyi_recipes.slug,
        set: {
          title: sql`EXCLUDED.title`,
          description: sql`EXCLUDED.description`,
          metaDescription: sql`EXCLUDED.meta_description`,
          category: sql`EXCLUDED.category`,
          difficulty: sql`EXCLUDED.difficulty`,
          time: sql`EXCLUDED.time`,
          servings: sql`EXCLUDED.servings`,
          image: sql`EXCLUDED.image`,
          hasVideo: sql`EXCLUDED.has_video`,
          keywords: sql`EXCLUDED.keywords`,
          ingredients: sql`EXCLUDED.ingredients`,
          steps: sql`EXCLUDED.steps`,
        },
      });
    inserted += chunk.length;
    console.log(`  ${inserted}/${rows.length}`);
  }

  console.log("Done.");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
