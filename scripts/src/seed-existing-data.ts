import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { db, pool } from "@workspace/db";
import {
  fagyi_stores,
  palacsinta_stores,
  palacsinta_recipes,
} from "@workspace/db/schema";
import { and, eq, sql } from "drizzle-orm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = resolve(__dirname, "../../artifacts/api-server/data");

async function seedFagyiStores() {
  const raw: Array<Record<string, unknown>> = JSON.parse(readFileSync(resolve(DATA, "stores.json"), "utf-8"));
  if (raw.length === 0) { console.log("No fagyi stores to seed."); return; }
  console.log(`Seeding ${raw.length} fagyi stores...`);
  const rows = raw.map((s) => ({
    name: String(s.name ?? ""),
    county: String(s.county ?? ""),
    city: String(s.city ?? ""),
    address: String(s.address ?? ""),
    phone: s.phone != null ? String(s.phone) : null,
    email: s.email != null ? String(s.email) : null,
    website: s.website != null ? String(s.website) : null,
    facebook: s.facebook != null ? String(s.facebook) : null,
    instagram: s.instagram != null ? String(s.instagram) : null,
    tiktok: s.tiktok != null ? String(s.tiktok) : null,
    whatsapp: s.whatsapp != null ? String(s.whatsapp) : null,
    viber: s.viber != null ? String(s.viber) : null,
    description: String(s.description ?? ""),
    rating: s.rating != null ? String(s.rating) : null,
    hours: s.hours != null ? String(s.hours) : null,
    image: s.image != null ? String(s.image) : null,
  }));
  for (const row of rows) {
    const existing = await db.select({ id: fagyi_stores.id }).from(fagyi_stores)
      .where(and(eq(fagyi_stores.name, row.name), eq(fagyi_stores.address, row.address))).limit(1);
    if (existing.length === 0) await db.insert(fagyi_stores).values(row);
  }
  console.log("Fagyi stores done.");
}

async function seedPalacsintaStores() {
  const raw: Array<Record<string, unknown>> = JSON.parse(readFileSync(resolve(DATA, "palacsinta/stores.json"), "utf-8"));
  if (raw.length === 0) { console.log("No palacsinta stores to seed."); return; }
  console.log(`Seeding ${raw.length} palacsinta stores...`);
  const rows = raw.map((s) => ({
    name: String(s.name ?? ""),
    county: String(s.county ?? ""),
    city: String(s.city ?? ""),
    address: String(s.address ?? ""),
    phone: s.phone != null ? String(s.phone) : null,
    email: s.email != null ? String(s.email) : null,
    website: s.website != null ? String(s.website) : null,
    facebook: s.facebook != null ? String(s.facebook) : null,
    instagram: s.instagram != null ? String(s.instagram) : null,
    tiktok: s.tiktok != null ? String(s.tiktok) : null,
    whatsapp: s.whatsapp != null ? String(s.whatsapp) : null,
    viber: s.viber != null ? String(s.viber) : null,
    description: String(s.description ?? ""),
    rating: s.rating != null ? String(s.rating) : null,
    hours: s.hours != null ? String(s.hours) : null,
    image: s.image != null ? String(s.image) : null,
  }));
  for (const row of rows) {
    const existing = await db.select({ id: palacsinta_stores.id }).from(palacsinta_stores)
      .where(and(eq(palacsinta_stores.name, row.name), eq(palacsinta_stores.address, row.address))).limit(1);
    if (existing.length === 0) await db.insert(palacsinta_stores).values(row);
  }
  console.log("Palacsinta stores done.");
}

async function seedPalacsintaRecipes() {
  const raw: Array<Record<string, unknown>> = JSON.parse(readFileSync(resolve(DATA, "palacsinta/recipes.json"), "utf-8"));
  if (raw.length === 0) { console.log("No palacsinta recipes to seed."); return; }
  console.log(`Seeding ${raw.length} palacsinta recipes...`);
  const rows = raw.map((r) => ({
    title: String(r.title ?? ""),
    slug: String(r.slug ?? ""),
    description: String(r.description ?? ""),
    metaDescription: String(r.metaDescription ?? ""),
    category: String(r.category ?? ""),
    difficulty: String(r.difficulty ?? ""),
    time: String(r.time ?? ""),
    servings: Number(r.servings ?? 4),
    image: String(r.image ?? ""),
    hasVideo: Boolean(r.hasVideo ?? false),
    keywords: Array.isArray(r.keywords) ? (r.keywords as string[]) : [],
    ingredients: Array.isArray(r.ingredients) ? (r.ingredients as string[]) : [],
    steps: Array.isArray(r.steps) ? (r.steps as string[]) : [],
  }));
  await db
    .insert(palacsinta_recipes)
    .values(rows)
    .onConflictDoUpdate({
      target: palacsinta_recipes.slug,
      // Fill incomplete records without resetting recipes edited through the admin.
      setWhere: sql`${palacsinta_recipes.description} = ''`,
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
  console.log("Palacsinta recipes done.");
}

async function main() {
  try {
    await seedFagyiStores();
    await seedPalacsintaStores();
    await seedPalacsintaRecipes();
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
