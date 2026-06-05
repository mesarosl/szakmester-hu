import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";
import nodemailer from "nodemailer";
import {
  palacsintaStoreStorage,
  palacsintaBannerStorage,
  palacsintaRecipeStorage,
  palacsintaNewsletterStorage,
  palacsintaAdvertisingStorage,
  isUniqueConstraintError,
} from "../lib/palacsinta-storage.js";

const UPLOADS_DIR = resolve(process.cwd(), "uploads/palacsinta");
mkdirSync(resolve(UPLOADS_DIR, "palacsintazok"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "banners"), { recursive: true });

const storeUpload = multer({
  storage: multer.diskStorage({
    destination: resolve(UPLOADS_DIR, "palacsintazok"),
    filename: (req, _file, cb) => cb(null, `${req.params.id}${extname(_file.originalname) || ".webp"}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => { cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype)); },
});

const bannerUpload = multer({
  storage: multer.diskStorage({
    destination: resolve(UPLOADS_DIR, "banners"),
    filename: (_req, file, cb) => {
      const id = `banner-${Date.now()}`;
      cb(null, `${id}${extname(file.originalname) || ".webp"}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => { cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype)); },
});

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as { palacsintaAuthenticated?: boolean };
  if (!session.palacsintaAuthenticated) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

router.get("/stores", async (_req, res) => {
  res.json(await palacsintaStoreStorage.getAll());
});

router.get("/banners", async (_req, res) => {
  const all = await palacsintaBannerStorage.getAll();
  res.json(all.filter((b) => b.active));
});

router.get("/recipes", async (_req, res) => {
  res.json(await palacsintaRecipeStorage.getAll());
});

router.get("/recipes/:slug", async (req: Request, res: Response) => {
  const recipe = await palacsintaRecipeStorage.getBySlug(String(req.params.slug));
  if (!recipe) { res.status(404).json({ error: "Not found" }); return; }
  res.json(recipe);
});

router.post("/contact", async (req, res) => {
  const { name, email, subject, message } = req.body ?? {};
  if (
    typeof name !== "string" || name.trim().length < 1 || name.length > 100 ||
    typeof email !== "string" || !isValidEmail(email) ||
    typeof subject !== "string" || subject.trim().length < 1 || subject.length > 200 ||
    typeof message !== "string" || message.trim().length < 1 || message.length > 5000
  ) {
    res.status(400).json({ error: "Érvénytelen adatok. Töltsd ki az összes mezőt." });
    return;
  }

  const smtpHost = process.env["SMTP_HOST"];
  const smtpPort = Number(process.env["SMTP_PORT"] ?? "587");
  const smtpUser = process.env["SMTP_USER"];
  const smtpPass = process.env["SMTP_PASS"];
  const contactEmail = process.env["PALACSINTA_CONTACT_EMAIL"] ?? "kontakt@palacsinta.com";

  if (!smtpHost || !smtpUser || !smtpPass) {
    req.log.info({ name, email, subject }, "Palacsinta contact form submission (no SMTP)");
    res.json({ ok: true, message: "Üzenet fogadva." });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost, port: smtpPort, secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    await transporter.sendMail({
      from: `"palacsinta.com kapcsolat" <${smtpUser}>`,
      to: contactEmail,
      replyTo: `"${name}" <${email}>`,
      subject: `[palacsinta.com] ${subject}`,
      text: `Feladó: ${name} <${email}>\n\n${message}`,
      html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto"><div style="background:#f97316;padding:24px;border-radius:12px 12px 0 0"><h1 style="color:white;margin:0;font-size:20px">palacsinta.com – Új üzenet</h1></div><div style="background:#fff;padding:24px;border:1px solid #eee;border-radius:0 0 12px 12px"><p><strong>Feladó:</strong> ${name}</p><p><strong>E-mail:</strong> ${email}</p><p><strong>Tárgy:</strong> ${subject}</p><hr/><p style="white-space:pre-wrap">${message.replace(/</g, "&lt;")}</p></div></div>`,
    });
    res.json({ ok: true, message: "Üzenet elküldve!" });
  } catch (err) {
    req.log.error({ err }, "Failed to send palacsinta contact email");
    res.status(500).json({ error: "Email küldés sikertelen." });
  }
});

router.post("/newsletter", async (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Érvénytelen e-mail cím." });
    return;
  }
  const { isNew } = await palacsintaNewsletterStorage.insertIfNew(email);
  if (!isNew) {
    res.json({ ok: true, message: "Ez az e-mail cím már fel van iratkozva a hírlevelünkre." });
    return;
  }
  req.log.info({ email: email.toLowerCase().trim() }, "Palacsinta newsletter subscription");
  res.json({ ok: true, message: "Sikeresen feliratkozott! Köszönjük." });
});

router.post("/advertising-request", async (req: Request, res: Response) => {
  const { companyName, contactName, email, phone, adType, budget, message } = req.body as {
    companyName?: string; contactName?: string; email?: string;
    phone?: string; adType?: string; budget?: string; message?: string;
  };
  if (
    !companyName || typeof companyName !== "string" || companyName.trim().length < 1 ||
    !contactName || typeof contactName !== "string" || contactName.trim().length < 1 ||
    !email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !adType || typeof adType !== "string" || adType.trim().length < 1 ||
    !message || typeof message !== "string" || message.trim().length < 1
  ) {
    res.status(400).json({ error: "Kérjük töltse ki a kötelező mezőket." });
    return;
  }
  const newReq = await palacsintaAdvertisingStorage.insert({
    companyName: companyName.trim(),
    contactName: contactName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone?.trim() ?? null,
    adType: adType.trim(),
    budget: budget?.trim() ?? null,
    message: message.trim(),
  });
  req.log.info({ companyName: newReq.companyName, email: newReq.email, adType: newReq.adType }, "Palacsinta advertising request");
  res.json({ ok: true, message: "Ajánlatkérése megérkezett! Munkatársunk 1-2 munkanapon belül felveszi Önnel a kapcsolatot." });
});

router.get("/admin/newsletter", requireAuth, async (_req: Request, res: Response) => {
  res.json(await palacsintaNewsletterStorage.getAll());
});

router.get("/admin/advertising-requests", requireAuth, async (_req: Request, res: Response) => {
  res.json(await palacsintaAdvertisingStorage.getAll());
});

router.post("/admin/login", (req: Request, res: Response) => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env.PALACSINTA_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD;
  if (!adminPassword) { res.status(500).json({ error: "PALACSINTA_ADMIN_PASSWORD not configured" }); return; }
  if (password !== adminPassword) { res.status(401).json({ error: "Wrong password" }); return; }
  const session = req.session as { palacsintaAuthenticated?: boolean };
  session.palacsintaAuthenticated = true;
  res.json({ ok: true });
});

router.post("/admin/logout", (req: Request, res: Response) => {
  const session = req.session as { palacsintaAuthenticated?: boolean };
  session.palacsintaAuthenticated = false;
  res.json({ ok: true });
});

router.get("/admin/me", requireAuth, (_req: Request, res: Response) => {
  res.json({ authenticated: true });
});

router.get("/admin/stats", requireAuth, async (_req: Request, res: Response) => {
  const [stores, banners, recipes, newsletter, advertisingRequests] = await Promise.all([
    palacsintaStoreStorage.getAll(),
    palacsintaBannerStorage.getAll(),
    palacsintaRecipeStorage.getAll(),
    palacsintaNewsletterStorage.getAll(),
    palacsintaAdvertisingStorage.getAll(),
  ]);
  res.json({
    stores: stores.length,
    banners: banners.length,
    recipes: recipes.length,
    newsletter: newsletter.length,
    advertisingRequests: advertisingRequests.length,
  });
});

router.get("/admin/stores", requireAuth, async (_req: Request, res: Response) => {
  res.json(await palacsintaStoreStorage.getAll());
});

router.post("/admin/stores", requireAuth, async (req: Request, res: Response) => {
  const body = req.body as { name?: string; city?: string; county?: string; [key: string]: unknown };
  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    res.status(400).json({ error: "A palacsintázó neve kötelező." });
    return;
  }
  const name = body.name.trim();
  const existing = await palacsintaStoreStorage.getByName(name);
  if (existing) {
    res.status(409).json({ error: `Már létezik '${name}' nevű palacsintázó.` });
    return;
  }
  try {
    const newStore = await palacsintaStoreStorage.insert({ ...body, name } as Parameters<typeof palacsintaStoreStorage.insert>[0]);
    res.status(201).json(newStore);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      res.status(409).json({ error: "Már létezik ilyen nevű palacsintázó." });
    } else {
      throw err;
    }
  }
});

router.put("/admin/stores/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const updated = await palacsintaStoreStorage.update(id, req.body as Parameters<typeof palacsintaStoreStorage.update>[1]);
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/admin/stores/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const deleted = await palacsintaStoreStorage.delete(id);
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

router.post("/admin/upload/store/:id", requireAuth, storeUpload.single("image"), async (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/palacsinta-api/uploads/palacsintazok/${req.file.filename}`;
  await palacsintaStoreStorage.update(Number(req.params.id), { image: imageUrl });
  res.json({ url: imageUrl });
});

router.get("/admin/banners", requireAuth, async (_req: Request, res: Response) => {
  res.json(await palacsintaBannerStorage.getAll());
});

router.post("/admin/banners", requireAuth, bannerUpload.single("image"), async (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/palacsinta-api/uploads/banners/${req.file.filename}`;
  const body = req.body as { type?: string; link?: string; alt?: string };
  const newBanner = await palacsintaBannerStorage.insert({
    id: `banner-${Date.now()}`,
    type: (body.type as "leaderboard" | "rectangle") ?? "rectangle",
    image: imageUrl,
    link: body.link ?? null,
    alt: body.alt ?? null,
    active: true,
  });
  res.status(201).json(newBanner);
});

router.put("/admin/banners/:id", requireAuth, async (req: Request, res: Response) => {
  const updated = await palacsintaBannerStorage.update(String(req.params.id), req.body as Parameters<typeof palacsintaBannerStorage.update>[1]);
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/admin/banners/:id", requireAuth, async (req: Request, res: Response) => {
  const deleted = await palacsintaBannerStorage.delete(String(req.params.id));
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

router.get("/admin/recipes", requireAuth, async (_req: Request, res: Response) => {
  res.json(await palacsintaRecipeStorage.getAll());
});

router.post("/admin/recipes", requireAuth, async (req: Request, res: Response) => {
  const body = req.body as Parameters<typeof palacsintaRecipeStorage.insert>[0] & { title?: string; slug?: string; category?: string };
  if (!body.title || typeof body.title !== "string" || body.title.trim().length === 0) {
    res.status(400).json({ error: "A recept címe kötelező." });
    return;
  }
  if (!body.slug || typeof body.slug !== "string" || body.slug.trim().length === 0) {
    res.status(400).json({ error: "A slug kötelező." });
    return;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug.trim())) {
    res.status(400).json({ error: "A slug csak kisbetűket, számokat és kötőjeleket tartalmazhat (pl. csokis-palacsinta)." });
    return;
  }
  if (!body.category || typeof body.category !== "string" || body.category.trim().length === 0) {
    res.status(400).json({ error: "A kategória kötelező." });
    return;
  }
  const title = body.title.trim();
  const slug = body.slug.trim();
  const category = body.category.trim();
  const existing = await palacsintaRecipeStorage.getBySlug(slug);
  if (existing) {
    res.status(409).json({ error: `Már létezik '${slug}' sluggal rendelkező recept.` });
    return;
  }
  try {
    const newRecipe = await palacsintaRecipeStorage.insert({ ...body, title, slug, category });
    res.status(201).json(newRecipe);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      res.status(409).json({ error: "Már létezik recept ezzel a sluggal." });
    } else {
      throw err;
    }
  }
});

router.put("/admin/recipes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const data = { ...(req.body as Parameters<typeof palacsintaRecipeStorage.update>[1] & { slug?: string }) };
  if (data.slug !== undefined) {
    if (typeof data.slug !== "string" || data.slug.trim().length === 0) {
      res.status(400).json({ error: "A slug nem lehet üres." });
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug.trim())) {
      res.status(400).json({ error: "A slug csak kisbetűket, számokat és kötőjeleket tartalmazhat." });
      return;
    }
    data.slug = data.slug.trim();
    const existing = await palacsintaRecipeStorage.getBySlug(data.slug);
    if (existing && existing.id !== id) {
      res.status(409).json({ error: `Már létezik '${data.slug}' sluggal rendelkező recept.` });
      return;
    }
  }
  if (typeof (data as { title?: unknown }).title === "string") {
    (data as { title?: string }).title = ((data as { title?: string }).title as string).trim();
  }
  if (typeof (data as { category?: unknown }).category === "string") {
    (data as { category?: string }).category = ((data as { category?: string }).category as string).trim();
  }
  try {
    const updated = await palacsintaRecipeStorage.update(id, data);
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(updated);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      res.status(409).json({ error: "Már létezik recept ezzel a sluggal." });
    } else {
      throw err;
    }
  }
});

router.delete("/admin/recipes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const deleted = await palacsintaRecipeStorage.delete(id);
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

export default router;
