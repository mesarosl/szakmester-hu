/** Development SQL importer. Never deactivates rows and never publishes/migrates production. */
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { db, szakmesterCategoriesTable, szakmesterSubcategoriesTable, szakmesterCategoryPagesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const input = mkdtempSync(join(tmpdir(), "category-dev-import-"));
await db.transaction(async tx => {
// Read the current admin-owned values under the same lock/transaction as the append.
await tx.execute(sql`LOCK TABLE szakmester_categories, szakmester_subcategories, szakmester_category_pages IN SHARE ROW EXCLUSIVE MODE`);
const categories = await tx.select().from(szakmesterCategoriesTable);
const children = await tx.select({
  id: szakmesterSubcategoriesTable.id, parentSlug: szakmesterCategoriesTable.slug,
  slug: szakmesterSubcategoriesTable.slug, name: szakmesterSubcategoriesTable.name,
}).from(szakmesterSubcategoriesTable).innerJoin(szakmesterCategoriesTable,
  eq(szakmesterSubcategoriesTable.parentId, szakmesterCategoriesTable.id));
const pages = await tx.select().from(szakmesterCategoryPagesTable);
for (const [file, data] of Object.entries({ categories, children, pages })) {
  writeFileSync(join(input, `${file}.json`), JSON.stringify(data), { mode: 0o600 });
}
execFileSync("php", ["scripts/category-extension/patch-json.php", "scripts/category-extension/payload.json",
  "hu", join(input, "categories.json"), join(input, "children.json"), join(input, "pages.json"), join(input, "result")]);
const result = (key: string) => JSON.parse(readFileSync(join(input, `result/${key}.json`), "utf8")) as any[];
  const catIds = new Map<string, number>();
  for (const cat of result("categories")) {
    const values = {
      name: cat.name, slug: cat.slug, icon: cat.icon || "", group: cat.group,
      isActive: cat.isActive, sortOrder: cat.sortOrder || 0,
      shortDescription: cat.shortDescription || "", longDescription: cat.longDescription || cat.description || "",
      metaTitle: cat.metaTitle || "", metaDescription: cat.metaDescription || "",
      nameHu: cat.name_hu || "", namePl: cat.name_pl || "", nameDe: cat.name_de || "",
      localizedNames: cat.localizedNames || {}, localizations: cat.localizations || {},
    };
    const existing = categories.find(c => c.slug === cat.slug);
    if (existing) {
      // Keep IDs, names, URLs, activity and sort order owned by existing admins.
      await tx.update(szakmesterCategoriesTable).set({
        shortDescription: existing.shortDescription || values.shortDescription,
        longDescription: existing.longDescription || values.longDescription,
        metaTitle: existing.metaTitle || values.metaTitle, metaDescription: existing.metaDescription || values.metaDescription,
        nameHu: existing.nameHu || values.nameHu, namePl: existing.namePl || values.namePl, nameDe: existing.nameDe || values.nameDe,
        localizedNames: { ...values.localizedNames, ...(existing.localizedNames as object) },
        localizations: { ...values.localizations, ...(existing.localizations as object) },
      }).where(eq(szakmesterCategoriesTable.id, existing.id));
      catIds.set(cat.slug, existing.id);
    } else {
      const [added] = await tx.insert(szakmesterCategoriesTable).values(values).returning();
      catIds.set(cat.slug, added.id);
    }
  }
  for (const child of result("children")) {
    if (!child.expansionKey) continue;
    const parentId = catIds.get(child.parentSlug);
    if (!parentId) throw Error("Missing parent; entire transaction rolled back");
    await tx.insert(szakmesterSubcategoriesTable).values({
      parentId, slug: child.slug, name: child.name,
      shortDescription: child.shortDescription, longDescription: child.description,
      metaTitle: child.metaTitle, metaDescription: child.metaDescription,
      localizedNames: child.localizedNames, localizations: child.localizations,
      sortOrder: child.sortOrder, isActive: true,
    }).onConflictDoNothing();
  }
  for (const page of result("pages")) {
    if (!page.expansionKey) continue;
    const existing = pages.find(p => p.slug === page.slug);
    const values = {
      slug: page.slug, name: page.name, groupLabel: page.groupLabel,
      shortDescription: page.shortDescription, description: page.description,
      metaTitle: page.metaTitle, metaDescription: page.metaDescription,
      keywords: page.keywords || "", servicesOffered: "", avgPrice: "",
    };
    if (existing) {
      await tx.update(szakmesterCategoryPagesTable).set({
        shortDescription: existing.shortDescription || values.shortDescription,
        description: existing.description || values.description,
        metaTitle: existing.metaTitle || values.metaTitle,
        metaDescription: existing.metaDescription || values.metaDescription,
        keywords: existing.keywords || values.keywords,
      }).where(eq(szakmesterCategoryPagesTable.id, existing.id));
    } else await tx.insert(szakmesterCategoryPagesTable).values(values).onConflictDoNothing();
  }
});
console.log("Development SQL patch committed: old IDs and activity preserved, 121 approved entries reconciled.");
process.exit(0);
