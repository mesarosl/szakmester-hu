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
  type PalacsintaStore,
  type PalacsintaBanner,
  type PalacsintaRecipe,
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

router.get("/stores", (_req, res) => {
  res.json(palacsintaStoreStorage.getAll());
});

router.get("/banners", (_req, res) => {
  const all = palacsintaBannerStorage.getAll();
  res.json(all.filter((b) => b.active));
});

router.get("/recipes", (_req, res) => {
  res.json(palacsintaRecipeStorage.getAll());
});

router.get("/recipes/:slug", (req: Request, res: Response) => {
  const recipe = palacsintaRecipeStorage.getAll().find((r) => r.slug === req.params.slug);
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

router.post("/newsletter", (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Érvénytelen e-mail cím." });
    return;
  }
  const subscribers = palacsintaNewsletterStorage.getAll();
  const already = subscribers.some((s) => s.email.toLowerCase() === email.toLowerCase());
  if (already) {
    res.json({ ok: true, message: "Ez az e-mail cím már fel van iratkozva a hírlevelünkre." });
    return;
  }
  const newSub = {
    id: palacsintaNewsletterStorage.nextId(subscribers),
    email: email.toLowerCase().trim(),
    subscribedAt: new Date().toISOString(),
  };
  subscribers.push(newSub);
  palacsintaNewsletterStorage.save(subscribers);
  req.log.info({ email: newSub.email }, "Palacsinta newsletter subscription");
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
  const requests = palacsintaAdvertisingStorage.getAll();
  const newReq = {
    id: palacsintaAdvertisingStorage.nextId(requests),
    companyName: companyName.trim(),
    contactName: contactName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone?.trim(),
    adType: adType.trim(),
    budget: budget?.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString(),
  };
  requests.push(newReq);
  palacsintaAdvertisingStorage.save(requests);
  req.log.info({ companyName: newReq.companyName, email: newReq.email, adType: newReq.adType }, "Palacsinta advertising request");
  res.json({ ok: true, message: "Ajánlatkérése megérkezett! Munkatársunk 1-2 munkanapon belül felveszi Önnel a kapcsolatot." });
});

router.get("/admin/newsletter", requireAuth, (_req: Request, res: Response) => {
  res.json(palacsintaNewsletterStorage.getAll());
});

router.get("/admin/advertising-requests", requireAuth, (_req: Request, res: Response) => {
  res.json(palacsintaAdvertisingStorage.getAll());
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

router.get("/admin/stats", requireAuth, (_req: Request, res: Response) => {
  res.json({
    stores: palacsintaStoreStorage.getAll().length,
    banners: palacsintaBannerStorage.getAll().length,
    recipes: palacsintaRecipeStorage.getAll().length,
  });
});

router.get("/admin/stores", requireAuth, (_req: Request, res: Response) => {
  res.json(palacsintaStoreStorage.getAll());
});

router.post("/admin/stores", requireAuth, (req: Request, res: Response) => {
  const stores = palacsintaStoreStorage.getAll();
  const newStore: PalacsintaStore = { ...req.body as PalacsintaStore, id: palacsintaStoreStorage.nextId(stores) };
  stores.push(newStore);
  palacsintaStoreStorage.save(stores);
  res.status(201).json(newStore);
});

router.put("/admin/stores/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const stores = palacsintaStoreStorage.getAll();
  const idx = stores.findIndex((s) => s.id === id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  stores[idx] = { ...stores[idx], ...req.body as Partial<PalacsintaStore>, id };
  palacsintaStoreStorage.save(stores);
  res.json(stores[idx]);
});

router.delete("/admin/stores/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const stores = palacsintaStoreStorage.getAll();
  const filtered = stores.filter((s) => s.id !== id);
  if (filtered.length === stores.length) { res.status(404).json({ error: "Not found" }); return; }
  palacsintaStoreStorage.save(filtered);
  res.json({ ok: true });
});

router.post("/admin/upload/store/:id", requireAuth, storeUpload.single("image"), (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/palacsinta-api/uploads/palacsintazok/${req.file.filename}`;
  const stores = palacsintaStoreStorage.getAll();
  const idx = stores.findIndex((s) => s.id === Number(req.params.id));
  if (idx !== -1) { stores[idx].image = imageUrl; palacsintaStoreStorage.save(stores); }
  res.json({ url: imageUrl });
});

router.get("/admin/banners", requireAuth, (_req: Request, res: Response) => {
  res.json(palacsintaBannerStorage.getAll());
});

router.post("/admin/banners", requireAuth, bannerUpload.single("image"), (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/palacsinta-api/uploads/banners/${req.file.filename}`;
  const banners = palacsintaBannerStorage.getAll();
  const body = req.body as { type?: string; link?: string; alt?: string };
  const newBanner: PalacsintaBanner = {
    id: `banner-${Date.now()}`,
    type: (body.type as PalacsintaBanner["type"]) ?? "rectangle",
    image: imageUrl, link: body.link, alt: body.alt, active: true,
    createdAt: new Date().toISOString(),
  };
  banners.push(newBanner);
  palacsintaBannerStorage.save(banners);
  res.status(201).json(newBanner);
});

router.put("/admin/banners/:id", requireAuth, (req: Request, res: Response) => {
  const banners = palacsintaBannerStorage.getAll();
  const idx = banners.findIndex((b) => b.id === req.params.id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  banners[idx] = { ...banners[idx], ...req.body as Partial<PalacsintaBanner>, id: String(req.params.id) };
  palacsintaBannerStorage.save(banners);
  res.json(banners[idx]);
});

router.delete("/admin/banners/:id", requireAuth, (req: Request, res: Response) => {
  const banners = palacsintaBannerStorage.getAll();
  const filtered = banners.filter((b) => b.id !== req.params.id);
  if (filtered.length === banners.length) { res.status(404).json({ error: "Not found" }); return; }
  palacsintaBannerStorage.save(filtered);
  res.json({ ok: true });
});

router.get("/admin/recipes", requireAuth, (_req: Request, res: Response) => {
  res.json(palacsintaRecipeStorage.getAll());
});

router.post("/admin/recipes", requireAuth, (req: Request, res: Response) => {
  const recipes = palacsintaRecipeStorage.getAll();
  const body = req.body as Omit<PalacsintaRecipe, "id">;
  if (!body.title || !body.slug || !body.category) {
    res.status(400).json({ error: "title, slug és category kötelező" }); return;
  }
  const newRecipe: PalacsintaRecipe = { ...body, id: palacsintaRecipeStorage.nextId(recipes) };
  recipes.push(newRecipe);
  palacsintaRecipeStorage.save(recipes);
  res.status(201).json(newRecipe);
});

router.put("/admin/recipes/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const recipes = palacsintaRecipeStorage.getAll();
  const idx = recipes.findIndex((r) => r.id === id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  recipes[idx] = { ...recipes[idx], ...req.body as Partial<PalacsintaRecipe>, id };
  palacsintaRecipeStorage.save(recipes);
  res.json(recipes[idx]);
});

router.delete("/admin/recipes/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const recipes = palacsintaRecipeStorage.getAll();
  const filtered = recipes.filter((r) => r.id !== id);
  if (filtered.length === recipes.length) { res.status(404).json({ error: "Not found" }); return; }
  palacsintaRecipeStorage.save(filtered);
  res.json({ ok: true });
});

export default router;
