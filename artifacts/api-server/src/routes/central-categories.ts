import { Router } from "express";
import { db, szakmesterCategoriesTable, szakmesterSubcategoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

// One existing central DB pool. These hosts select translations, not databases.
const hosts: Record<string, string[]> = {
  "szakmester.hu": ["hu"], "fachmeister.eu": ["de", "at"], "dobrymistrz.pl": ["pl"],
  "masterbun.ro": ["ro"], "werkbijons.eu": ["nl"], "mastrolavoro.it": ["it"],
  "mojmajstor.eu": ["hr", "si", "ba", "me", "mk", "rsLat", "rsCyr"],
  "mesterek-szakemberek.hu": ["hu"],
};
const router = Router();
router.get("/category-repository", async (req, res) => {
  const domain = typeof req.query.domain === "string"
    ? req.query.domain.toLowerCase().replace(/^www\./, "")
    : req.hostname.toLowerCase().replace(/^www\./, "");
  const markets = hosts[domain];
  // Development callers must specify an allowlisted domain explicitly.
  if (!markets) { res.status(400).json({ error: "Unknown category domain" }); return; }
  const requested = typeof req.query.locale === "string" ? req.query.locale : markets[0];
  const locale = ({ "rs-lat": "rsLat", "rs-cyr": "rsCyr" } as Record<string,string>)[requested] ?? requested;
  if (!markets.includes(locale)) { res.status(400).json({ error: "Domain/locale mismatch" }); return; }
  const categories = await db.select().from(szakmesterCategoriesTable)
    .where(eq(szakmesterCategoriesTable.isActive, true))
    .orderBy(szakmesterCategoriesTable.sortOrder, szakmesterCategoriesTable.id);
  const children = await db.select({ row: szakmesterSubcategoriesTable, parentSlug: szakmesterCategoriesTable.slug })
    .from(szakmesterSubcategoriesTable).innerJoin(szakmesterCategoriesTable,
      eq(szakmesterSubcategoriesTable.parentId, szakmesterCategoriesTable.id))
    .where(and(eq(szakmesterCategoriesTable.isActive,true),eq(szakmesterSubcategoriesTable.isActive,true)))
    .orderBy(szakmesterSubcategoriesTable.sortOrder, szakmesterSubcategoriesTable.id);
  function project(row: typeof categories[number] | typeof children[number]["row"], parentSlug?: string) {
    const dictionary = row.localizations as Record<string, Record<string,string>>;
    const names = row.localizedNames as Record<string,string>;
    const translation = locale === "hu" ? {
      name: row.name, slug: row.slug, shortDescription: row.shortDescription,
      description: row.longDescription, metaTitle: row.metaTitle, metaDescription: row.metaDescription,
    } : dictionary[locale] ?? {};
    return {
      id: row.id, parentId: "parentId" in row ? row.parentId : null,
      parentSlug: parentSlug ?? null, slug: row.slug, localizedSlug: translation.slug ?? row.slug,
      name: translation.name ?? names[locale] ?? row.name,
      shortDescription: translation.shortDescription ?? row.shortDescription,
      longDescription: translation.description ?? row.longDescription,
      metaTitle: translation.metaTitle ?? row.metaTitle, metaDescription: translation.metaDescription ?? row.metaDescription,
      sortOrder: row.sortOrder, group: "group" in row ? row.group : null,
      icon: "icon" in row ? row.icon : null,
      corePath: `/kategoria/${parentSlug ? encodeURIComponent(parentSlug)+"/" : ""}${encodeURIComponent(row.slug)}`,
    };
  }
  res.setHeader("Cache-Control","no-store");
  res.json({ core:"szakmester.hu", locale, categories:categories.map(row=>project(row)),
    subcategories:children.map(({row,parentSlug})=>project(row,parentSlug)) });
});
export default router;
