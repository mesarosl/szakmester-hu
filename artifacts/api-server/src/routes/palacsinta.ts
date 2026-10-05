import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "fs";
import { createHash, randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import nodemailer from "nodemailer";
import { PALACSINTA_UPLOADS_DIR } from "../lib/palacsinta-uploads.js";
import {
  palacsintaStoreStorage,
  palacsintaBannerStorage,
  palacsintaRecipeStorage,
  palacsintaNewsletterStorage,
  palacsintaAdvertisingStorage,
  isUniqueConstraintError,
} from "../lib/palacsinta-storage.js";

const UPLOADS_DIR = PALACSINTA_UPLOADS_DIR;
const PAL_DATA_DIR = resolve(process.cwd(), "data");
const PAL_MODS_FILE = resolve(PAL_DATA_DIR, "palacsinta-moderators.json");

mkdirSync(resolve(UPLOADS_DIR, "palacsintazok"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "banners"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "recipes"), { recursive: true });
mkdirSync(PAL_DATA_DIR, { recursive: true });

// ── Moderátor tároló ──────────────────────────────────────────────────────────
interface PalModerator {
  id: number;
  username: string;
  name: string;
  pwHash: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

function loadPalMods(): PalModerator[] {
  try {
    if (!existsSync(PAL_MODS_FILE)) return [];
    return JSON.parse(readFileSync(PAL_MODS_FILE, "utf8")) as PalModerator[];
  } catch { return []; }
}

function savePalMods(mods: PalModerator[]): void {
  writeFileSync(PAL_MODS_FILE, JSON.stringify(mods, null, 2));
}

function palModHash(pw: string, username: string): string {
  return createHash("sha256").update(`${pw}:palacsinta:${username}:2024`).digest("hex");
}

function nextPalModId(mods: PalModerator[]): number {
  return mods.length === 0 ? 1 : Math.max(...mods.map((m) => m.id)) + 1;
}

interface PalSession {
  palacsintaAuthenticated?: boolean;
  role?: "admin" | "moderator";
  modId?: number;
  modName?: string;
  modPerms?: string[];
}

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

const recipeImageExtensions: Record<string, string> = {
  "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif",
};
const recipeUpload = multer({
  storage: multer.diskStorage({
    destination: resolve(UPLOADS_DIR, "recipes"),
    filename: (req, file, cb) => cb(null, `${req.params.id}-${randomUUID()}${recipeImageExtensions[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!recipeImageExtensions[file.mimetype]) {
      cb(new Error("Csak JPG, PNG, WebP vagy GIF kép tölthető fel."));
      return;
    }
    cb(null, true);
  },
}).single("image");

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as PalSession;
  if (session.palacsintaAuthenticated) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
}

function requirePalAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as PalSession;
  if (session.palacsintaAuthenticated && session.role === "admin") { next(); return; }
  res.status(403).json({ error: "Admin only" });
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
  const { password, username, role } = req.body as { password?: string; username?: string; role?: string };
  const session = req.session as PalSession;

  // ── Moderátor bejelentkezés ───────────────────────────────────────────────
  if (role === "moderator") {
    if (!username || !password) { res.status(400).json({ error: "Felhasználónév és jelszó kötelező." }); return; }
    const mods = loadPalMods();
    const mod = mods.find((m) => m.username === username && m.active);
    if (!mod || mod.pwHash !== palModHash(password, username)) {
      res.status(401).json({ error: "Hibás felhasználónév vagy jelszó." }); return;
    }
    session.palacsintaAuthenticated = true;
    session.role = "moderator";
    session.modId = mod.id;
    session.modName = mod.name;
    session.modPerms = mod.permissions;
    res.json({ ok: true, role: "moderator", name: mod.name, permissions: mod.permissions });
    return;
  }

  // ── Főadmin bejelentkezés ─────────────────────────────────────────────────
  const adminPassword = process.env.PALACSINTA_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD;
  if (!adminPassword) { res.status(500).json({ error: "PALACSINTA_ADMIN_PASSWORD not configured" }); return; }
  if (password !== adminPassword) { res.status(401).json({ error: "Hibás jelszó." }); return; }
  session.palacsintaAuthenticated = true;
  session.role = "admin";
  res.json({ ok: true, role: "admin", name: "Főadmin" });
});

router.post("/admin/logout", (req: Request, res: Response) => {
  const session = req.session as PalSession;
  session.palacsintaAuthenticated = false;
  delete session.role;
  delete session.modName;
  delete session.modPerms;
  res.json({ ok: true });
});

router.get("/admin/me", requireAuth, (req: Request, res: Response) => {
  const session = req.session as PalSession;
  res.json({
    authenticated: true,
    role: session.role ?? "admin",
    name: session.role === "moderator" ? (session.modName ?? "Moderátor") : "Főadmin",
    permissions: session.role === "moderator" ? (session.modPerms ?? []) : ["all"],
  });
});

// ── Moderátor kezelés (csak Főadmin) ──────────────────────────────────────────
router.get("/admin/moderators", requirePalAdmin, (_req: Request, res: Response) => {
  res.json(loadPalMods().map((m) => ({ ...m, pwHash: undefined })));
});

router.post("/admin/moderators", requirePalAdmin, (req: Request, res: Response) => {
  const { username, name, password, permissions } = req.body as { username?: string; name?: string; password?: string; permissions?: string[] };
  if (!username || !password) { res.status(400).json({ error: "Felhasználónév és jelszó kötelező." }); return; }
  const mods = loadPalMods();
  if (mods.find((m) => m.username === username)) { res.status(409).json({ error: "Ez a felhasználónév már foglalt." }); return; }
  const mod: PalModerator = {
    id: nextPalModId(mods), username, name: name ?? username,
    pwHash: palModHash(password, username),
    permissions: Array.isArray(permissions) ? permissions : [],
    active: true, createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
  };
  mods.push(mod);
  savePalMods(mods);
  res.status(201).json({ ...mod, pwHash: undefined });
});

router.put("/admin/moderators/:id", requirePalAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, password, permissions, active } = req.body as { name?: string; password?: string; permissions?: string[]; active?: boolean };
  const mods = loadPalMods();
  const idx = mods.findIndex((m) => m.id === id);
  if (idx === -1) { res.status(404).json({ error: "Moderátor nem található." }); return; }
  if (name) mods[idx].name = name;
  if (password) mods[idx].pwHash = palModHash(password, mods[idx].username);
  if (Array.isArray(permissions)) mods[idx].permissions = permissions;
  if (typeof active === "boolean") mods[idx].active = active;
  savePalMods(mods);
  res.json({ ...mods[idx], pwHash: undefined });
});

router.delete("/admin/moderators/:id", requirePalAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const mods = loadPalMods();
  const filtered = mods.filter((m) => m.id !== id);
  if (filtered.length === mods.length) { res.status(404).json({ error: "Moderátor nem található." }); return; }
  savePalMods(filtered);
  res.json({ ok: true });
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

router.post("/admin/upload/recipe/:id", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Érvénytelen receptazonosító." });
    return;
  }
  if (!await palacsintaRecipeStorage.getById(id)) {
    res.status(404).json({ error: "A recept nem található." });
    return;
  }
  recipeUpload(req, res, async (err) => {
    if (err) {
      res.status(400).json({ error: err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE"
        ? "A kép legfeljebb 10 MB lehet." : err.message });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Válassz egy képet." });
      return;
    }
    const imageUrl = `/palacsinta-api/uploads/recipes/${req.file.filename}`;
    try {
      const updated = await palacsintaRecipeStorage.update(id, { image: imageUrl });
      if (!updated) {
        await unlink(req.file.path);
        res.status(404).json({ error: "A recept nem található." });
        return;
      }
      res.json({ url: imageUrl });
    } catch (error) {
      await unlink(req.file.path).catch(() => {});
      next(error);
    }
  });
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
