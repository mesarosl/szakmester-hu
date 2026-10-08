import { Router, type Request, type Response } from "express";
import { db, szakmesterSubcategoriesTable } from "@workspace/db";
import {
  szakmesterMastersTable,
  szakmesterCategoriesTable,
  szakmesterJobsTable,
  szakmesterInsuranceLeadsTable,
  szakmesterLikesTable,
  szakmesterMasterProfilesTable,
  szakmesterUsersTable,
  szakmesterSuggestedCategoriesTable,
  szakmesterTipsTable,
  szakmesterCategoryPagesTable,
} from "@workspace/db";
import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import centralCategoriesRouter from "./central-categories.js";
import {
  ListMastersQueryParams,
  GetMasterParams,
  RecordMasterViewParams,
  ListJobsQueryParams,
  CreateJobBody,
  GetJobParams,
  CreateInsuranceLeadBody,
  ListJobSeekersQueryParams,
  ListJobSeekersResponse,
} from "@workspace/api-zod";

import { getTableColumns, placeholder } from "drizzle-orm";
import { profileRead, profileBusyResponse } from "../lib/profile-read-budget";

const router = Router();
let viewRequestSequence = 0;
// Existing response fields remain intact. Explicit projections avoid SELECT *.
const masterViewColumns = getTableColumns(szakmesterMastersTable);
const masterProfileColumns = getTableColumns(szakmesterMasterProfilesTable);
const masterById = db.select(masterViewColumns).from(szakmesterMastersTable)
  .where(eq(szakmesterMastersTable.id, placeholder("id"))).prepare("public-master-by-id-v1");
const masterProfileByUser = db.select(masterProfileColumns).from(szakmesterMasterProfilesTable)
  .where(eq(szakmesterMasterProfilesTable.userId, placeholder("id"))).prepare("public-master-profile-v1");
const topMasters = db.select(masterViewColumns).from(szakmesterMastersTable)
  .orderBy(desc(szakmesterMastersTable.views)).limit(6).prepare("public-master-top-v1");
router.use(centralCategoriesRouter);

router.get("/masters", async (req, res) => {
  const parsed = ListMastersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { category, city, county, search } = parsed.data;

  const filters: ReturnType<typeof ilike>[] = [];
  if (category) filters.push(ilike(szakmesterMastersTable.category, `%${category}%`));
  if (city) filters.push(ilike(szakmesterMastersTable.city, `%${city}%`));
  if (county) filters.push(ilike(szakmesterMastersTable.county, `%${county}%`));
  if (search) {
    filters.push(
      or(
        ilike(szakmesterMastersTable.name, `%${search}%`),
        ilike(szakmesterMastersTable.description, `%${search}%`),
        ilike(szakmesterMastersTable.category, `%${search}%`),
      )!,
    );
  }

  try {
  const masters = await profileRead("masters:"+JSON.stringify(parsed.data),async()=>await db
    .select(masterViewColumns)
    .from(szakmesterMastersTable)
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(szakmesterMastersTable.views))
    .prepare("public-master-search-v1-"+[category,city,county,search].map(x=>x?"1":"0").join(""))
    .execute());

  res.json(masters);
  } catch { profileBusyResponse(res); }
});

router.get("/masters/top", async (req, res) => {
  try {
  const masters = await profileRead("masters:top",async()=>await topMasters.execute());
  res.json(masters);
  } catch { profileBusyResponse(res); }
});

router.get("/masters/:id", async (req, res) => {
  const parsed = GetMasterParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  try {
  const [master] = await profileRead("master:"+parsed.data.id,async()=>await masterById.execute({id:parsed.data.id}));
  if (!master) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(master);
  } catch { profileBusyResponse(res); }
});

router.post("/masters/:id/view", async (req, res) => {
  const parsed = RecordMasterViewParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  try {
  const updated = await profileRead("view-write:"+ ++viewRequestSequence,async()=>{
  const [current] = await db
    .select({ dailyViews: szakmesterMastersTable.dailyViews, dailyViewsDate: szakmesterMastersTable.dailyViewsDate })
    .from(szakmesterMastersTable)
    .where(eq(szakmesterMastersTable.id, parsed.data.id))
    .prepare("public-master-view-read-v1").execute();
  if (!current) {
    return null;
  }
  const isNewDay = current.dailyViewsDate !== today;
  const [updated] = await db
    .update(szakmesterMastersTable)
    .set({
      views: sql`${szakmesterMastersTable.views} + 1`,
      dailyViews: isNewDay ? 1 : sql`${szakmesterMastersTable.dailyViews} + 1`,
      dailyViewsDate: today,
    })
    .where(eq(szakmesterMastersTable.id, parsed.data.id))
    .returning({ views: szakmesterMastersTable.views, dailyViews: szakmesterMastersTable.dailyViews })
    .prepare("public-master-view-update-v1-"+(isNewDay?"new":"same")).execute();
  return updated ?? null;
  });
  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json({ views: updated.views, dailyViews: updated.dailyViews });
  } catch { profileBusyResponse(res); }
});

router.get("/categories", async (_req, res) => {
  const categories = await db
    .select()
    .from(szakmesterCategoriesTable)
    .where(eq(szakmesterCategoriesTable.isActive, true))
    .orderBy(szakmesterCategoriesTable.sortOrder, szakmesterCategoriesTable.id);
  res.json(categories);
});

router.get("/subcategories", async (req, res) => {
  const parent = typeof req.query.parent === "string" ? req.query.parent : "";
  const slug = typeof req.query.slug === "string" ? req.query.slug : "";
  if ((parent && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(parent)) ||
      (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
    res.status(400).json({ error: "Invalid category slug" }); return;
  }
  const conditions = [eq(szakmesterCategoriesTable.isActive, true), eq(szakmesterSubcategoriesTable.isActive, true)];
  if (parent) conditions.push(eq(szakmesterCategoriesTable.slug, parent));
  if (slug) conditions.push(eq(szakmesterSubcategoriesTable.slug, slug));
  const children = await db.select({
    id: szakmesterSubcategoriesTable.id, parentSlug: szakmesterCategoriesTable.slug,
    parentName: szakmesterCategoriesTable.name, slug: szakmesterSubcategoriesTable.slug,
    name: szakmesterSubcategoriesTable.name, description: szakmesterSubcategoriesTable.longDescription,
    shortDescription: szakmesterSubcategoriesTable.shortDescription,
    metaTitle: szakmesterSubcategoriesTable.metaTitle, metaDescription: szakmesterSubcategoriesTable.metaDescription,
    localizations: szakmesterSubcategoriesTable.localizations,
    sortOrder: szakmesterSubcategoriesTable.sortOrder,
  }).from(szakmesterSubcategoriesTable).innerJoin(szakmesterCategoriesTable,
    eq(szakmesterSubcategoriesTable.parentId, szakmesterCategoriesTable.id))
    .where(and(...conditions)).orderBy(szakmesterSubcategoriesTable.sortOrder, szakmesterSubcategoriesTable.id);
  if (slug) {
    if (!children[0]) { res.status(404).json({ error: "Subcategory not found" }); return; }
    res.json(children[0]); return;
  }
  res.json(children);
});

router.get("/jobs", async (req, res) => {
  const parsed = ListJobsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { category, city } = parsed.data;

  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

  const filters = [];
  if (category) filters.push(ilike(szakmesterJobsTable.category, `%${category}%`));
  if (city) filters.push(ilike(szakmesterJobsTable.city, `%${city}%`));

  const jobs = await db
    .select()
    .from(szakmesterJobsTable)
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(szakmesterJobsTable.createdAt));

  const result = jobs.map((job) => {
    const isOldEnough = job.createdAt < threeDaysAgo;
    if (isOldEnough || job.isPublic) {
      return job;
    }
    return { ...job, phone: null, email: null };
  });

  res.json(result);
});

router.post("/jobs", async (req, res) => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }
  const [job] = await db
    .insert(szakmesterJobsTable)
    .values({ ...parsed.data, images: [], isPublic: false })
    .returning();
  res.status(201).json(job);
});

router.get("/jobs/:id", async (req, res) => {
  const parsed = GetJobParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [job] = await db
    .select()
    .from(szakmesterJobsTable)
    .where(eq(szakmesterJobsTable.id, parsed.data.id));
  if (!job) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(job);
});

router.post("/insurance-leads", async (req, res) => {
  const parsed = CreateInsuranceLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  await db.insert(szakmesterInsuranceLeadsTable).values(parsed.data);
  res.status(201).json({ success: true });
});

router.get("/job-seekers", async (req, res): Promise<void> => {
  const parsed = ListJobSeekersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  // This legacy DB schema has no explicit public-search consent or profile
  // version. Fail closed rather than exposing approved rows with private fields.
  res.json(ListJobSeekersResponse.parse([]));
});

router.post("/job-seekers", async (_req, res): Promise<void> => {
  // Job-seeker applications use the Loopia protected pending-review queue.
  res.status(503).json({
    error: "Public job-seeker registration is unavailable through this API. Please use the moderated registration flow.",
  });
});

router.get("/tips", async (_req, res) => {
  const tips = await db.select().from(szakmesterTipsTable).orderBy(desc(szakmesterTipsTable.createdAt));
  res.json(tips);
});

router.get("/stats", async (_req, res) => {
  const [mastersCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(szakmesterMastersTable);
  const [jobsCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(szakmesterJobsTable);
  const [viewsSum] = await db
    .select({ total: sql<number>`coalesce(sum(views), 0)::int` })
    .from(szakmesterMastersTable);
  const [categoriesCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(szakmesterCategoriesTable);
  const [citiesCount] = await db
    .select({ count: sql<number>`count(distinct city)::int` })
    .from(szakmesterMastersTable);

  res.json({
    totalMasters: mastersCount?.count ?? 0,
    totalJobs: jobsCount?.count ?? 0,
    totalViews: viewsSum?.total ?? 0,
    totalCategories: categoriesCount?.count ?? 0,
    totalCities: citiesCount?.count ?? 0,
  });
});

// ─── LIKES (IP alapú szív gomb) ──────────────────────────────────────────────

router.post("/likes", async (req: Request, res: Response) => {
  const { targetType, targetId } = req.body as { targetType?: string; targetId?: number };
  if (!targetType || targetId == null) {
    res.status(400).json({ error: "targetType és targetId kötelező" });
    return;
  }

  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const postFilters: any[] = [
    eq(szakmesterLikesTable.targetType, targetType),
    eq(szakmesterLikesTable.targetId, targetId),
    eq(szakmesterLikesTable.ipAddress, ip),
  ];

  const existing = await db
    .select({ id: szakmesterLikesTable.id })
    .from(szakmesterLikesTable)
    .where(and(...postFilters));

  if (existing.length > 0) {
    // Már like-olta — visszavonjuk
    await db
      .delete(szakmesterLikesTable)
      .where(eq(szakmesterLikesTable.id, existing[0]!.id));
    res.json({ liked: false });
    return;
  }

  await db.insert(szakmesterLikesTable).values({
    targetType,
    targetId,
    ipAddress: ip,
  });
  res.json({ liked: true });
});

router.get("/likes/:type/:id", async (req: Request, res: Response) => {
  const targetType = String(req.params.type);
  const targetId = Number(req.params.id);
  if (!targetType || isNaN(targetId)) {
    res.status(400).json({ error: "Érvénytelen paraméter" });
    return;
  }

  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
    req.socket.remoteAddress ||
    "unknown";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const countFilters: any[] = [
    eq(szakmesterLikesTable.targetType, targetType),
    eq(szakmesterLikesTable.targetId, targetId),
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const myFilters: any[] = [
    eq(szakmesterLikesTable.targetType, targetType),
    eq(szakmesterLikesTable.targetId, targetId),
    eq(szakmesterLikesTable.ipAddress, ip),
  ];

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(szakmesterLikesTable)
    .where(and(...countFilters));

  const [myLike] = await db
    .select({ id: szakmesterLikesTable.id })
    .from(szakmesterLikesTable)
    .where(and(...myFilters));

  res.json({ count: countRow?.count ?? 0, liked: !!myLike });
});

// GET /api/szakmester/masters/:id/profile — bővített mester profil (user alapú)
router.get("/masters/:id/profile", async (req, res) => {
  const userId = Number(req.params.id);
  if (!userId || isNaN(userId)) {
    res.status(400).json({ error: "Érvénytelen azonosító" });
    return;
  }
  try {
  const [profile] = await profileRead("master-profile:"+userId,async()=>await masterProfileByUser.execute({id:userId}));
  if (!profile) {
    res.status(404).json({ error: "Profil nem található" });
    return;
  }
  res.json(profile);
  } catch { profileBusyResponse(res); }
});

// PUT /api/szakmester/masters/:id/profile — bővített profil frissítése (bejelentkezett user)
router.put("/masters/:id/profile", async (req, res) => {
  const session = req.session as { szakmesterUserId?: number; szakmesterUserRole?: string };
  const userId = Number(req.params.id);
  if (!userId || isNaN(userId)) {
    res.status(400).json({ error: "Érvénytelen azonosító" });
    return;
  }
  if (!session.szakmesterUserId) {
    res.status(401).json({ error: "Nincs bejelentkezve" });
    return;
  }
  if (session.szakmesterUserRole !== "admin" && session.szakmesterUserId !== userId) {
    res.status(403).json({ error: "Nincs jogosultság" });
    return;
  }

  const {
    displayName, categorySlug, description,
    zipCode, city, county, phone,
    whatsapp, viber, website,
    facebook, instagram, tiktok, youtube,
    workingHoursWeekday, workingHoursWeekend,
  } = req.body as Record<string, string | undefined>;

  const [existing] = await db
    .select({ id: szakmesterMasterProfilesTable.id })
    .from(szakmesterMasterProfilesTable)
    .where(eq(szakmesterMasterProfilesTable.userId, userId));

  const updateData = {
    displayName: displayName ?? null,
    categorySlug: categorySlug ?? null,
    description: description ?? null,
    zipCode: zipCode ?? null,
    city: city ?? null,
    county: county ?? null,
    phone: phone ?? null,
    whatsapp: whatsapp ?? null,
    viber: viber ?? null,
    website: website ?? null,
    facebook: facebook ?? null,
    instagram: instagram ?? null,
    tiktok: tiktok ?? null,
    youtube: youtube ?? null,
    workingHoursWeekday: workingHoursWeekday ?? null,
    workingHoursWeekend: workingHoursWeekend ?? null,
    updatedAt: new Date(),
  };

  if (existing) {
    const [updated] = await db
      .update(szakmesterMasterProfilesTable)
      .set(updateData)
      .where(eq(szakmesterMasterProfilesTable.userId, userId))
      .returning();
    res.json(updated);
  } else {
    const [created] = await db
      .insert(szakmesterMasterProfilesTable)
      .values({ userId, ...updateData })
      .returning();
    res.json(created);
  }
});

// ─── KATEGÓRIA LEÍRÁS OLDALAK (SEO) ─────────────────────────────────────────

router.get("/category-pages", async (_req, res) => {
  const pages = await db
    .select()
    .from(szakmesterCategoryPagesTable)
    .orderBy(szakmesterCategoryPagesTable.name);
  res.json(pages);
});

router.get("/category-pages/:slug", async (req, res) => {
  const [page] = await db
    .select()
    .from(szakmesterCategoryPagesTable)
    .where(eq(szakmesterCategoryPagesTable.slug, req.params.slug));
  if (!page) {
    res.status(404).json({ error: "Nem található" });
    return;
  }
  res.json(page);
});

// ─── JAVASOLT KATEGÓRIA ──────────────────────────────────────────────────────

router.post("/suggest-category", async (req: Request, res: Response) => {
  const { name, group, icon, suggestedByEmail, suggestedByName } = req.body as {
    name?: string; group?: string; icon?: string;
    suggestedByEmail?: string; suggestedByName?: string;
  };
  if (!name || !name.trim()) {
    res.status(400).json({ error: "A kategória neve kötelező" });
    return;
  }
  const [created] = await db
    .insert(szakmesterSuggestedCategoriesTable)
    .values({
      name: name.trim(),
      group: group ?? "egyeb",
      icon: icon ?? "📌",
      suggestedByEmail: suggestedByEmail ?? null,
      suggestedByName: suggestedByName ?? null,
      status: "pending",
    })
    .returning();
  res.json({ ok: true, id: created.id });
});

export default router;
