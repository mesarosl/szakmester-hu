import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import {
  szakmesterCategoriesTable,
  szakmesterMastersTable,
  szakmesterJobsTable,
  szakmesterJobSeekersTable,
  szakmesterUsersTable,
  szakmesterSubscriptionsTable,
  szakmesterBannersTable,
  szakmesterArticlesTable,
  szakmesterLikesTable,
  szakmesterSuggestedCategoriesTable,
} from "@workspace/db";
import { eq, desc, sql, and, isNull } from "drizzle-orm";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";

const UPLOADS_DIR = resolve(process.cwd(), "uploads");
mkdirSync(resolve(UPLOADS_DIR, "szakmester"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "banners"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "masters"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "jobs"), { recursive: true });

function makeUploader(subdir: string, prefix: string, sizeMb = 5) {
  return multer({
    storage: multer.diskStorage({
      destination: resolve(UPLOADS_DIR, "szakmester", subdir),
      filename: (_req, file, cb) => {
        cb(null, `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}${extname(file.originalname) || ".jpg"}`);
      },
    }),
    limits: { fileSize: sizeMb * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype));
    },
  });
}

const bannerUpload  = makeUploader("banners", "banner", 10);
const masterUpload  = makeUploader("masters", "master");
const jobUpload     = makeUploader("jobs", "job");

const router = Router();

const ADMIN_PW = () => process.env.ADMIN_PASSWORD ?? "fagyi-admin-2024";

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as { authenticated?: boolean };
  if (session.authenticated) { next(); return; }
  const auth = req.headers["authorization"] ?? "";
  if (auth.startsWith("Bearer ") && auth.slice(7) === ADMIN_PW()) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
}

router.use(requireAuth);

// ─── STATS ───────────────────────────────────────────────────────────────────

router.get("/stats", async (_req, res) => {
  const [masters] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterMastersTable);
  const [jobs] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterJobsTable).where(isNull(szakmesterJobsTable.deletedAt));
  const [pendingJobs] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterJobsTable).where(and(isNull(szakmesterJobsTable.approvedAt), isNull(szakmesterJobsTable.deletedAt)));
  const [users] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterUsersTable);
  const [categories] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterCategoriesTable).where(eq(szakmesterCategoriesTable.isActive, true));
  const [seekers] = await db.select({ count: sql<number>`count(*)::int` }).from(szakmesterJobSeekersTable).where(eq(szakmesterJobSeekersTable.isApproved, true));
  res.json({
    masters: masters?.count ?? 0,
    jobs: jobs?.count ?? 0,
    pendingJobs: pendingJobs?.count ?? 0,
    users: users?.count ?? 0,
    categories: categories?.count ?? 0,
    seekers: seekers?.count ?? 0,
  });
});

// ─── KATEGÓRIÁK ──────────────────────────────────────────────────────────────

router.get("/categories", async (_req, res) => {
  const cats = await db
    .select()
    .from(szakmesterCategoriesTable)
    .orderBy(szakmesterCategoriesTable.sortOrder, szakmesterCategoriesTable.name);
  res.json(cats);
});

router.post("/categories", async (req, res) => {
  const { name, slug, icon, group, sortOrder } = req.body as {
    name: string; slug: string; icon: string; group: string; sortOrder?: number;
  };
  if (!name || !slug || !icon || !group) {
    res.status(400).json({ error: "name, slug, icon, group kötelező" });
    return;
  }
  const [cat] = await db
    .insert(szakmesterCategoriesTable)
    .values({ name, slug, icon, group, sortOrder: sortOrder ?? 0, isActive: true })
    .returning();
  res.status(201).json(cat);
});

router.put("/categories/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, slug, icon, group, sortOrder, isActive } = req.body as Partial<{
    name: string; slug: string; icon: string; group: string; sortOrder: number; isActive: boolean;
  }>;
  const [cat] = await db
    .update(szakmesterCategoriesTable)
    .set({ name, slug, icon, group, sortOrder, isActive })
    .where(eq(szakmesterCategoriesTable.id, id))
    .returning();
  if (!cat) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(cat);
});

router.delete("/categories/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterCategoriesTable).where(eq(szakmesterCategoriesTable.id, id));
  res.json({ ok: true });
});

// ─── MESTEREK ────────────────────────────────────────────────────────────────

router.get("/masters", async (_req, res) => {
  const masters = await db
    .select()
    .from(szakmesterMastersTable)
    .orderBy(desc(szakmesterMastersTable.createdAt));
  res.json(masters);
});

router.put("/masters/:id", async (req, res) => {
  const id = Number(req.params.id);
  const updates = req.body as Partial<typeof szakmesterMastersTable.$inferSelect>;
  const [master] = await db
    .update(szakmesterMastersTable)
    .set(updates)
    .where(eq(szakmesterMastersTable.id, id))
    .returning();
  if (!master) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(master);
});

router.post("/masters/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const [master] = await db
    .update(szakmesterMastersTable)
    .set({ isApproved: true })
    .where(eq(szakmesterMastersTable.id, id))
    .returning();
  if (!master) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(master);
});

router.delete("/masters/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterMastersTable).where(eq(szakmesterMastersTable.id, id));
  res.json({ ok: true });
});

router.post("/masters/:id/highlight", async (req, res) => {
  const id = Number(req.params.id);
  const color = req.body?.color ?? null;
  const validColors = [null, "orange", "blue"];
  if (!validColors.includes(color)) {
    res.status(400).json({ error: "Érvénytelen szín. Lehetséges értékek: orange, blue, null" });
    return;
  }
  const [master] = await db
    .update(szakmesterMastersTable)
    .set({ highlightColor: color })
    .where(eq(szakmesterMastersTable.id, id))
    .returning();
  if (!master) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(master);
});

router.post("/masters/:id/upload-image", masterUpload.single("image"), async (req, res) => {
  const id = Number(req.params.id);
  const file = req.file;
  if (!file) { res.status(400).json({ error: "Nincs feltöltött fájl" }); return; }
  const imageUrl = `/api/uploads/szakmester/masters/${file.filename}`;
  const [master] = await db
    .update(szakmesterMastersTable)
    .set({ image: imageUrl })
    .where(eq(szakmesterMastersTable.id, id))
    .returning();
  if (!master) { res.status(404).json({ error: "Nem található" }); return; }
  res.json({ url: imageUrl, master });
});

// ─── HIRDETÉSEK (jobs) ───────────────────────────────────────────────────────

router.get("/jobs", async (_req, res) => {
  const jobs = await db
    .select()
    .from(szakmesterJobsTable)
    .where(isNull(szakmesterJobsTable.deletedAt))
    .orderBy(desc(szakmesterJobsTable.createdAt));
  res.json(jobs);
});

router.post("/jobs/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ isPublic: true, approvedAt: new Date(), approvedBy: "admin" })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  if (!job) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(job);
});

router.post("/jobs/:id/reject", async (req, res) => {
  const id = Number(req.params.id);
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ deletedAt: new Date() })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  if (!job) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(job);
});

router.post("/jobs/:id/upload-images", jobUpload.array("images", 3), async (req, res) => {
  const id = Number(req.params.id);
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) { res.status(400).json({ error: "Nincs feltöltött fájl" }); return; }
  const [existing] = await db.select({ images: szakmesterJobsTable.images }).from(szakmesterJobsTable).where(eq(szakmesterJobsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Nem található" }); return; }
  const newUrls = files.map(f => `/api/uploads/szakmester/jobs/${f.filename}`);
  const merged = [...(existing.images ?? []), ...newUrls].slice(0, 3);
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ images: merged })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  res.json({ urls: newUrls, job });
});

router.put("/jobs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, category, city, county, zipCode, startDate, deadline, posterName, phone, email, whatsappPhone, viberPhone } = req.body as Partial<{
    title: string; description: string; category: string; city: string; county: string;
    zipCode: string | null; startDate: string; deadline: string; posterName: string;
    phone: string | null; email: string | null; whatsappPhone: string | null; viberPhone: string | null;
  }>;
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ title, description, category, city, county, zipCode, startDate, deadline, posterName, phone, email, whatsappPhone, viberPhone })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  if (!job) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(job);
});

router.delete("/jobs/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.update(szakmesterJobsTable).set({ deletedAt: new Date() }).where(eq(szakmesterJobsTable.id, id));
  res.json({ ok: true });
});

// ─── FELHASZNÁLÓK ────────────────────────────────────────────────────────────

router.get("/users", async (_req, res) => {
  const users = await db
    .select({
      id: szakmesterUsersTable.id,
      email: szakmesterUsersTable.email,
      role: szakmesterUsersTable.role,
      firstName: szakmesterUsersTable.firstName,
      lastName: szakmesterUsersTable.lastName,
      phone: szakmesterUsersTable.phone,
      companyName: szakmesterUsersTable.companyName,
      county: szakmesterUsersTable.county,
      city: szakmesterUsersTable.city,
      isVerified: szakmesterUsersTable.isVerified,
      isActive: szakmesterUsersTable.isActive,
      createdAt: szakmesterUsersTable.createdAt,
    })
    .from(szakmesterUsersTable)
    .orderBy(desc(szakmesterUsersTable.createdAt));
  res.json(users);
});

router.put("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { isActive, isVerified, role } = req.body as { isActive?: boolean; isVerified?: boolean; role?: string };
  const [user] = await db
    .update(szakmesterUsersTable)
    .set({ isActive, isVerified, role })
    .where(eq(szakmesterUsersTable.id, id))
    .returning({
      id: szakmesterUsersTable.id,
      email: szakmesterUsersTable.email,
      role: szakmesterUsersTable.role,
      isActive: szakmesterUsersTable.isActive,
      isVerified: szakmesterUsersTable.isVerified,
    });
  if (!user) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(user);
});

router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.update(szakmesterUsersTable).set({ isActive: false }).where(eq(szakmesterUsersTable.id, id));
  res.json({ ok: true });
});

// ─── MUNKAKERESŐ ─────────────────────────────────────────────────────────────

router.get("/job-seekers", async (_req, res) => {
  const seekers = await db
    .select()
    .from(szakmesterJobSeekersTable)
    .orderBy(desc(szakmesterJobSeekersTable.createdAt));
  res.json(seekers);
});

router.post("/job-seekers/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const [seeker] = await db
    .update(szakmesterJobSeekersTable)
    .set({ isApproved: true })
    .where(eq(szakmesterJobSeekersTable.id, id))
    .returning();
  if (!seeker) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(seeker);
});

router.put("/job-seekers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, county, city, birthYear, specialty, workHistory, workType, phone, email, whatsapp, viber, contactPreference, bio, availableFrom, availableTo } = req.body as Partial<{
    name: string; county: string; city: string; birthYear: number; specialty: string;
    workHistory: string; workType: string | null; phone: string | null; email: string | null;
    whatsapp: string | null; viber: string | null; contactPreference: string | null;
    bio: string | null; availableFrom: string | null; availableTo: string | null;
  }>;
  const [seeker] = await db
    .update(szakmesterJobSeekersTable)
    .set({ name, county, city, birthYear, specialty, workHistory, workType, phone, email, whatsapp, viber, contactPreference, bio, availableFrom, availableTo })
    .where(eq(szakmesterJobSeekersTable.id, id))
    .returning();
  if (!seeker) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(seeker);
});

router.delete("/job-seekers/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterJobSeekersTable).where(eq(szakmesterJobSeekersTable.id, id));
  res.json({ ok: true });
});

// ─── BANNEREK ────────────────────────────────────────────────────────────────

router.get("/banners", async (_req, res) => {
  const banners = await db
    .select()
    .from(szakmesterBannersTable)
    .orderBy(desc(szakmesterBannersTable.createdAt));
  res.json(banners);
});

router.post("/banners", bannerUpload.single("image"), async (req, res) => {
  const file = req.file;
  if (!file) { res.status(400).json({ error: "Kép szükséges" }); return; }
  const { type, placement, link, alt, durationDays } = req.body as {
    type?: string; placement?: string; link?: string; alt?: string; durationDays?: string;
  };
  const imageUrl = `/api/uploads/szakmester/banners/${file.filename}`;
  const expiresAt = durationDays
    ? new Date(Date.now() + Number(durationDays) * 24 * 60 * 60 * 1000)
    : null;
  const [banner] = await db
    .insert(szakmesterBannersTable)
    .values({
      type: type ?? "leaderboard",
      placement: placement ?? "home",
      image: imageUrl,
      link: link ?? null,
      alt: alt ?? null,
      isActive: true,
      expiresAt: expiresAt ?? undefined,
    })
    .returning();
  res.status(201).json(banner);
});

router.put("/banners/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { isActive, link, alt } = req.body as { isActive?: boolean; link?: string; alt?: string };
  const [banner] = await db
    .update(szakmesterBannersTable)
    .set({ isActive, link, alt })
    .where(eq(szakmesterBannersTable.id, id))
    .returning();
  if (!banner) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(banner);
});

router.delete("/banners/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterBannersTable).where(eq(szakmesterBannersTable.id, id));
  res.json({ ok: true });
});

// ─── CIKKEK (Tippek & Trükkök) ───────────────────────────────────────────────

router.get("/articles", async (_req, res) => {
  const articles = await db
    .select()
    .from(szakmesterArticlesTable)
    .orderBy(desc(szakmesterArticlesTable.createdAt));
  res.json(articles);
});

router.post("/articles", async (req, res) => {
  const { title, slug, content, excerpt, image, category, isPublished } = req.body as {
    title: string; slug: string; content: string; excerpt?: string;
    image?: string; category?: string; isPublished?: boolean;
  };
  if (!title || !slug || !content) {
    res.status(400).json({ error: "title, slug, content kötelező" });
    return;
  }
  const [article] = await db
    .insert(szakmesterArticlesTable)
    .values({
      title, slug, content,
      excerpt: excerpt ?? null,
      image: image ?? null,
      category: category ?? "tipp",
      isPublished: isPublished ?? false,
      publishedAt: isPublished ? new Date() : undefined,
    })
    .returning();
  res.status(201).json(article);
});

router.put("/articles/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, content, excerpt, image, category, isPublished } = req.body as Partial<{
    title: string; content: string; excerpt: string; image: string; category: string; isPublished: boolean;
  }>;
  const [article] = await db
    .update(szakmesterArticlesTable)
    .set({
      title, content, excerpt, image, category, isPublished,
      publishedAt: isPublished ? new Date() : undefined,
      updatedAt: new Date(),
    })
    .where(eq(szakmesterArticlesTable.id, id))
    .returning();
  if (!article) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(article);
});

router.delete("/articles/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterArticlesTable).where(eq(szakmesterArticlesTable.id, id));
  res.json({ ok: true });
});

// ─── ELŐFIZETÉSEK ────────────────────────────────────────────────────────────

router.get("/subscriptions", async (_req, res) => {
  const subs = await db
    .select({
      id: szakmesterSubscriptionsTable.id,
      userId: szakmesterSubscriptionsTable.userId,
      packageDays: szakmesterSubscriptionsTable.packageDays,
      startDate: szakmesterSubscriptionsTable.startDate,
      endDate: szakmesterSubscriptionsTable.endDate,
      isPaid: szakmesterSubscriptionsTable.isPaid,
      paidAt: szakmesterSubscriptionsTable.paidAt,
      amountHuf: szakmesterSubscriptionsTable.amountHuf,
      notes: szakmesterSubscriptionsTable.notes,
      createdAt: szakmesterSubscriptionsTable.createdAt,
      userEmail: szakmesterUsersTable.email,
      userName: sql<string>`concat(${szakmesterUsersTable.firstName}, ' ', ${szakmesterUsersTable.lastName})`,
      companyName: szakmesterUsersTable.companyName,
    })
    .from(szakmesterSubscriptionsTable)
    .leftJoin(szakmesterUsersTable, eq(szakmesterSubscriptionsTable.userId, szakmesterUsersTable.id))
    .orderBy(desc(szakmesterSubscriptionsTable.createdAt));
  res.json(subs);
});

router.post("/subscriptions/:id/mark-paid", async (req, res) => {
  const id = Number(req.params.id);
  const { amountHuf, notes } = req.body as { amountHuf?: number; notes?: string };
  const [sub] = await db
    .update(szakmesterSubscriptionsTable)
    .set({ isPaid: true, paidAt: new Date(), amountHuf, notes })
    .where(eq(szakmesterSubscriptionsTable.id, id))
    .returning();
  if (!sub) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(sub);
});

// ─── LIKES TÖRLÉS ────────────────────────────────────────────────────────────

router.get("/likes/stats", async (_req, res) => {
  const stats = await db
    .select({
      targetType: szakmesterLikesTable.targetType,
      targetId: szakmesterLikesTable.targetId,
      count: sql<number>`count(*)::int`,
    })
    .from(szakmesterLikesTable)
    .groupBy(szakmesterLikesTable.targetType, szakmesterLikesTable.targetId)
    .orderBy(desc(sql`count(*)`))
    .limit(20);
  res.json(stats);
});

// ─── JAVASOLT KATEGÓRIÁK ─────────────────────────────────────────────────────

router.get("/suggested-categories", async (_req, res) => {
  const rows = await db
    .select()
    .from(szakmesterSuggestedCategoriesTable)
    .orderBy(desc(szakmesterSuggestedCategoriesTable.createdAt));
  res.json(rows);
});

router.post("/suggested-categories/:id/approve", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { icon, group, adminNotes } = req.body as { icon?: string; group?: string; adminNotes?: string };

  const [suggestion] = await db
    .select()
    .from(szakmesterSuggestedCategoriesTable)
    .where(eq(szakmesterSuggestedCategoriesTable.id, id));

  if (!suggestion) {
    res.status(404).json({ error: "Nem található" });
    return;
  }

  const name = suggestion.name;
  const finalGroup = group ?? suggestion.group;
  const finalIcon = icon ?? suggestion.icon;
  const slug = name
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const existing = await db
    .select()
    .from(szakmesterCategoriesTable)
    .where(eq(szakmesterCategoriesTable.slug, slug));

  if (existing.length === 0) {
    await db.insert(szakmesterCategoriesTable).values({
      name,
      slug,
      icon: finalIcon,
      group: finalGroup,
      isActive: true,
      sortOrder: 999,
    });
  }

  const [updated] = await db
    .update(szakmesterSuggestedCategoriesTable)
    .set({ status: "approved", adminNotes: adminNotes ?? null, reviewedAt: new Date() })
    .where(eq(szakmesterSuggestedCategoriesTable.id, id))
    .returning();

  res.json({ ok: true, suggestion: updated });
});

router.post("/suggested-categories/:id/reject", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { adminNotes } = req.body as { adminNotes?: string };

  const [updated] = await db
    .update(szakmesterSuggestedCategoriesTable)
    .set({ status: "rejected", adminNotes: adminNotes ?? null, reviewedAt: new Date() })
    .where(eq(szakmesterSuggestedCategoriesTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Nem található" });
    return;
  }
  res.json({ ok: true, suggestion: updated });
});

router.delete("/suggested-categories/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await db.delete(szakmesterSuggestedCategoriesTable).where(eq(szakmesterSuggestedCategoriesTable.id, id));
  res.json({ ok: true });
});

export default router;
