import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { db, szakmesterCategoriesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

type Group = "haz" | "auto" | "egyeb";
type Category = { name: string; slug: string; icon: string; group: Group; sortOrder: number };

const catalogPath = fileURLToPath(new URL("../../artifacts/szakmester/public/data/category-catalog.json", import.meta.url));
const exportPath = fileURLToPath(new URL("../../artifacts/szakmester/public/data/categories.json", import.meta.url));
const catalog = JSON.parse(readFileSync(catalogPath, "utf8")) as Record<Group, string[]>;
const oldExport = JSON.parse(readFileSync(exportPath, "utf8")) as { name: string; icon: string }[];
const oldIcons = new Map(oldExport.map((item) => [item.name.toLocaleLowerCase("hu"), item.icon]));

const slugify = (name: string) => name
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const groupIcons: Record<Group, string> = { haz: "🏠", auto: "🚗", egyeb: "⭐" };
const groups: Group[] = ["haz", "auto", "egyeb"];
const collator = new Intl.Collator("hu-HU", { sensitivity: "base" });
const categories: Category[] = groups.flatMap((group) =>
  catalog[group].map((name, index) => ({
    name,
    slug: slugify(name),
    icon: oldIcons.get(name.toLocaleLowerCase("hu")) ?? groupIcons[group],
    group,
    sortOrder: index + 1,
  }))
);

function validate() {
  const slugs = categories.map((item) => item.slug);
  if (new Set(slugs).size !== slugs.length || slugs.some((slug) => !slug)) {
    throw new Error("Duplicate or empty category slug; no changes made");
  }
  for (const group of groups) {
    if (!Array.isArray(catalog[group]) || catalog[group].some((item) => !item.trim())) {
      throw new Error(`Missing or empty entries for ${group}; no changes made`);
    }
    const outOfOrder = catalog[group].findIndex(
      (item, index) => index > 0 && collator.compare(catalog[group][index - 1], item) > 0
    );
    if (outOfOrder >= 0) throw new Error(`${group} list is not in Hungarian ABC order; no changes made`);
  }
}

async function seed() {
  validate();
  await db.transaction(async (tx) => {
    // Keep old rows and their IDs for old references/SEO pages; hide only
    // categories superseded by the approved list.
    await tx.update(szakmesterCategoriesTable).set({ isActive: false });
    for (const category of categories) {
      await tx.insert(szakmesterCategoriesTable)
        .values({ ...category, isActive: true })
        .onConflictDoUpdate({
          target: szakmesterCategoriesTable.slug,
          set: {
            name: sql`excluded.name`,
            icon: sql`excluded.icon`,
            group: sql`excluded."group"`,
            sortOrder: sql`excluded.sort_order`,
            isActive: true,
          },
        });
    }
  });
  const rows = await db.select().from(szakmesterCategoriesTable);
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  const result = categories.map((category) => {
    const row = bySlug.get(category.slug);
    if (!row?.isActive) throw new Error(`Missing active category: ${category.slug}`);
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      icon: row.icon,
      group: row.group,
      isActive: row.isActive,
      sortOrder: row.sortOrder,
    };
  });
  writeFileSync(exportPath, JSON.stringify(result, null, 2) + "\n");
  process.stdout.write(`Synced ${result.length} categories in three groups; old rows remain inactive.\n`);
}

seed().catch((error) => {
  process.stderr.write(`Category sync failed: ${String(error)}\n`);
  process.exitCode = 1;
});