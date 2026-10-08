import { Router, type Request, type Response, type NextFunction } from "express";
import nodemailer from "nodemailer";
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
  szakmesterCategoryPagesTable,
} from "@workspace/db";
import { eq, desc, sql, and, isNull } from "drizzle-orm";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";
import { unlink, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { imageMetadata, optimizeUploadedImage } from "../lib/image-optimizer";

const UPLOADS_DIR = resolve(process.cwd(), "uploads");
mkdirSync(resolve(UPLOADS_DIR, "szakmester"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "banners"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "masters"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "szakmester", "jobs"), { recursive: true });

// ── EMAIL ────────────────────────────────────────────────────────────────────
function makeTransport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendRejectionEmail(to: string, posterName: string, jobTitle: string, reasons: string[]) {
  const transport = makeTransport();
  const from = process.env.SMTP_FROM ?? "noreply@szakmester.hu";
  const reasonList = reasons.map(r => `• ${r}`).join("\n");
  const html = `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <div style="background:#0f1f4a;padding:16px 24px;border-radius:12px 12px 0 0">
        <span style="color:#f97316;font-weight:900;font-size:20px">SZAK</span><span style="color:#fff;font-weight:900;font-size:20px">MESTER</span><span style="color:#fff;opacity:0.4">.hu</span>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;padding:24px">
        <h2 style="color:#0f1f4a;margin:0 0 12px">Hirdetés elutasítva</h2>
        <p style="color:#475569">Kedves <strong>${posterName}</strong>!</p>
        <p style="color:#475569">Sajnáljuk, de a következő munkabörze hirdetésedet nem tudtuk jóváhagyni:</p>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0">
          <strong style="color:#0f1f4a">${jobTitle}</strong>
        </div>
        <p style="color:#475569"><strong>Az elutasítás oka(i):</strong></p>
        <ul style="color:#ef4444;margin:8px 0 16px;padding-left:20px">
          ${reasons.map(r => `<li style="margin-bottom:4px">${r}</li>`).join("")}
        </ul>
        <p style="color:#475569">Kérjük, javítsd a hirdetést a fenti szempontok alapján, és küldd be újra a <a href="https://szakmester.hu" style="color:#f97316">szakmester.hu</a> oldalon.</p>
        <p style="color:#94a3b8;font-size:13px;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:16px">
          Ha úgy gondolod, hogy ez tévedés, vedd fel velünk a kapcsolatot: info@szakmester.hu
        </p>
      </div>
    </div>`;

  if (!transport) {
    console.log(`[EMAIL – no SMTP configured] To: ${to}\nReasons: ${reasonList}`);
    return;
  }
  await transport.sendMail({ from, to, subject: `Hirdetésed elutasítva – szakmester.hu: ${jobTitle}`, html });
}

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
const FACH_ADMIN_PW = () => process.env.FACH_ADMIN_PASSWORD ?? "fachmeister2024";
const MOJ_ADMIN_PW  = () => process.env.MOJ_ADMIN_PASSWORD  ?? "mojmajstor2024";

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as { authenticated?: boolean };
  if (session.authenticated) { next(); return; }
  const auth = req.headers["authorization"] ?? "";
  if (auth.startsWith("Bearer ")) {
    const token = auth.slice(7);
    if (token === ADMIN_PW() || token === FACH_ADMIN_PW() || token === MOJ_ADMIN_PW()) { next(); return; }
  }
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
  let filename: string;
  const imageGroup = randomUUID().replaceAll("-","");
  const directory = resolve(UPLOADS_DIR,"szakmester","masters",String(id),imageGroup);
  try {
    if (!Number.isSafeInteger(id) || id<1) throw new Error("IMAGE_ENTITY");
    const [source] = await db.select().from(szakmesterMastersTable).where(eq(szakmesterMastersTable.id,id)).limit(1);
    if (!source) throw new Error("IMAGE_ENTITY");
    filename = await optimizeUploadedImage(file.path,directory,"master",await imageMetadata(source));
    const imageUrl = `/api/uploads/szakmester/masters/${id}/${imageGroup}/${filename}`;
    const [master] = await db.update(szakmesterMastersTable).set({image:imageUrl})
      .where(eq(szakmesterMastersTable.id,id)).returning();
    if (!master) throw new Error("IMAGE_ENTITY");
    res.json({url:imageUrl,master});
  } catch (error) {
    await unlink(file.path).catch(()=>{});
    await rm(directory,{recursive:true,force:true}).catch(()=>{});
    const busy = error instanceof Error && error.message === "IMAGE_BUSY";
    const missing = error instanceof Error && error.message === "IMAGE_ENTITY";
    res.status(missing?404:busy?429:422).json({error:busy?"A képfeldolgozó jelenleg foglalt. Próbálja újra rövidesen.":"A kép vagy a kiválasztott hely/szakma adatai nem dolgozhatók fel. A korábbi képet nem módosítottuk."});
    return;
  }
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
  const reasons: string[] = Array.isArray(req.body?.reasons) ? req.body.reasons : [];
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ rejectedAt: new Date(), rejectionReasons: reasons.length ? reasons : null })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  if (!job) { res.status(404).json({ error: "Nem található" }); return; }
  // Send rejection email if we have an email address and reasons
  if (job.email && reasons.length) {
    sendRejectionEmail(job.email, job.posterName, job.title, reasons).catch(err =>
      console.error("[rejection email error]", err)
    );
  }
  res.json(job);
});

router.post("/jobs/:id/upload-images", jobUpload.array("images", 3), async (req, res) => {
  const id = Number(req.params.id);
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) { res.status(400).json({ error: "Nincs feltöltött fájl" }); return; }
  const newUrls: string[] = [];
  const group = randomUUID().replaceAll("-","");
  const directory = resolve(UPLOADS_DIR,"szakmester","jobs",String(id),group);
  try {
    if (!Number.isSafeInteger(id) || id<1) throw new Error("IMAGE_ENTITY");
    const [existing] = await db.select().from(szakmesterJobsTable).where(eq(szakmesterJobsTable.id,id));
    if (!existing) throw new Error("IMAGE_ENTITY");
    if ((existing.images?.length??0)+files.length>3) throw new Error("IMAGE_CAPACITY");
    const metadata = await imageMetadata(existing);
    for (const file of files) {
      const filename = await optimizeUploadedImage(file.path,directory,"employer",metadata);
      newUrls.push(`/api/uploads/szakmester/jobs/${id}/${group}/${filename}`);
    }
    const job = await db.transaction(async(tx)=>{
      const [latest] = await tx.select().from(szakmesterJobsTable).where(eq(szakmesterJobsTable.id,id)).for("update");
      if (!latest) throw new Error("IMAGE_ENTITY");
      if ((latest.images?.length??0)+newUrls.length>3) throw new Error("IMAGE_CAPACITY");
      const [updated]=await tx.update(szakmesterJobsTable).set({images:[...(latest.images??[]),...newUrls]})
        .where(eq(szakmesterJobsTable.id,id)).returning();
      return updated;
    });
    res.json({urls:newUrls,job});
  } catch (error) {
    await Promise.all(files.map(f=>unlink(f.path).catch(()=>{})));
    await rm(directory,{recursive:true,force:true}).catch(()=>{});
    const busy = error instanceof Error && error.message === "IMAGE_BUSY";
    const capacity = error instanceof Error && error.message==="IMAGE_CAPACITY";
    const missing = error instanceof Error && error.message==="IMAGE_ENTITY";
    res.status(missing?404:capacity?409:busy?429:422).json({error:capacity?"Legfeljebb 3 képet tárolhat a hirdetés. Előbb távolítson el egy korábbi képet.":busy?"A képfeldolgozó jelenleg foglalt. Próbálja újra rövidesen.":"A kép vagy a hely/szakma adatai nem dolgozhatók fel. A korábbi képek változatlanok."});
    return;
  }
});

router.put("/jobs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const {
    title, description, category, city, county, zipCode, startDate, deadline, posterName,
    phone, email, whatsappPhone, viberPhone,
    facebook, instagram, tiktok, linkedin, youtube,
  } = req.body as Partial<{
    title: string; description: string; category: string; city: string; county: string;
    zipCode: string | null; startDate: string; deadline: string; posterName: string;
    phone: string | null; email: string | null; whatsappPhone: string | null; viberPhone: string | null;
    facebook: string | null; instagram: string | null; tiktok: string | null;
    linkedin: string | null; youtube: string | null;
  }>;
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ title, description, category, city, county, zipCode, startDate, deadline, posterName, phone, email, whatsappPhone, viberPhone, facebook, instagram, tiktok, linkedin, youtube })
    .where(eq(szakmesterJobsTable.id, id))
    .returning();
  if (!job) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(job);
});

router.post("/jobs/:id/reactivate", async (req, res) => {
  const id = Number(req.params.id);
  const [job] = await db
    .update(szakmesterJobsTable)
    .set({ rejectedAt: null, rejectionReasons: null })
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

// ─── KATEGÓRIA LEÍRÁS OLDALAK (SEO) ─────────────────────────────────────────

router.get("/category-pages", async (_req, res) => {
  const pages = await db
    .select()
    .from(szakmesterCategoryPagesTable)
    .orderBy(szakmesterCategoryPagesTable.name);
  res.json(pages);
});

router.post("/category-pages", async (req, res) => {
  const {
    slug, name, groupLabel, shortDescription, description,
    servicesOffered, avgPrice, metaTitle, metaDescription, keywords,
  } = req.body as Record<string, string>;
  if (!slug || !name) {
    res.status(400).json({ error: "slug és name kötelező" });
    return;
  }
  const [page] = await db
    .insert(szakmesterCategoryPagesTable)
    .values({
      slug, name,
      groupLabel: groupLabel ?? "",
      shortDescription: shortDescription ?? "",
      description: description ?? "",
      servicesOffered: servicesOffered ?? "",
      avgPrice: avgPrice ?? "",
      metaTitle: metaTitle ?? "",
      metaDescription: metaDescription ?? "",
      keywords: keywords ?? "",
    })
    .returning();
  res.status(201).json(page);
});

router.put("/category-pages/:id", async (req, res) => {
  const id = Number(req.params.id);
  const {
    slug, name, groupLabel, shortDescription, description,
    servicesOffered, avgPrice, metaTitle, metaDescription, keywords,
  } = req.body as Record<string, string>;
  const [page] = await db
    .update(szakmesterCategoryPagesTable)
    .set({
      slug, name, groupLabel, shortDescription, description,
      servicesOffered, avgPrice, metaTitle, metaDescription, keywords,
      updatedAt: new Date(),
    })
    .where(eq(szakmesterCategoryPagesTable.id, id))
    .returning();
  if (!page) { res.status(404).json({ error: "Nem található" }); return; }
  res.json(page);
});

router.delete("/category-pages/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(szakmesterCategoryPagesTable).where(eq(szakmesterCategoryPagesTable.id, id));
  res.json({ ok: true });
});

export default router;
