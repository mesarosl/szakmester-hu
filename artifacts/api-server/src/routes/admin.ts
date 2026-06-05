import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";
import { storeStorage, bannerStorage, recipeStorage, newsletterStorage, isUniqueConstraintError } from "../lib/storage.js";

const UPLOADS_DIR = resolve(process.cwd(), "uploads");

mkdirSync(resolve(UPLOADS_DIR, "uzletek"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "banners"), { recursive: true });

const storeUpload = multer({
  storage: multer.diskStorage({
    destination: resolve(UPLOADS_DIR, "uzletek"),
    filename: (req, _file, cb) => cb(null, `${req.params.id}${extname(_file.originalname) || ".webp"}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype));
  },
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
  fileFilter: (_req, file, cb) => {
    cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype));
  },
});

const router = Router();

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as { authenticated?: boolean };
  if (!session.authenticated) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.post("/login", (req: Request, res: Response) => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    res.status(500).json({ error: "ADMIN_PASSWORD not configured" });
    return;
  }
  if (password !== adminPassword) {
    res.status(401).json({ error: "Wrong password" });
    return;
  }
  const session = req.session as { authenticated?: boolean };
  session.authenticated = true;
  res.json({ ok: true });
});

router.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get("/me", requireAuth, (_req: Request, res: Response) => {
  res.json({ authenticated: true });
});

router.get("/stores", requireAuth, async (_req: Request, res: Response) => {
  res.json(await storeStorage.getAll());
});

router.post("/stores", requireAuth, async (req: Request, res: Response) => {
  const body = req.body as { name?: string; city?: string; county?: string; [key: string]: unknown };
  if (!body.name || typeof body.name !== "string" || body.name.trim().length === 0) {
    res.status(400).json({ error: "A bolt neve kötelező." });
    return;
  }
  const name = body.name.trim();
  const existing = await storeStorage.getByName(name);
  if (existing) {
    res.status(409).json({ error: `Már létezik '${name}' nevű bolt.` });
    return;
  }
  try {
    const newStore = await storeStorage.insert({ ...body, name } as Parameters<typeof storeStorage.insert>[0]);
    res.status(201).json(newStore);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      res.status(409).json({ error: "Már létezik ilyen nevű bolt." });
    } else {
      throw err;
    }
  }
});

router.put("/stores/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const updated = await storeStorage.update(id, req.body as Parameters<typeof storeStorage.update>[1]);
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/stores/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const deleted = await storeStorage.delete(id);
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

router.post("/upload/store/:id", requireAuth, storeUpload.single("image"), async (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/api/uploads/uzletek/${req.file.filename}`;
  await storeStorage.update(Number(req.params.id), { image: imageUrl });
  res.json({ url: imageUrl });
});

router.get("/banners", requireAuth, async (_req: Request, res: Response) => {
  res.json(await bannerStorage.getAll());
});

router.post("/banners", requireAuth, bannerUpload.single("image"), async (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/api/uploads/banners/${req.file.filename}`;
  const body = req.body as { type?: string; link?: string; alt?: string; durationDays?: string };
  const durationDays = body.durationDays ? parseInt(body.durationDays, 10) : null;
  const expiresAt = durationDays && durationDays > 0
    ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
    : null;
  const newBanner = await bannerStorage.insert({
    id: `banner-${Date.now()}`,
    type: (body.type as "leaderboard" | "rectangle") ?? "rectangle",
    image: imageUrl,
    link: body.link ?? null,
    alt: body.alt ?? null,
    active: true,
    expiresAt,
  });
  res.status(201).json(newBanner);
});

router.put("/banners/:id", requireAuth, async (req: Request, res: Response) => {
  const updated = await bannerStorage.update(String(req.params.id), req.body as Parameters<typeof bannerStorage.update>[1]);
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/banners/:id", requireAuth, async (req: Request, res: Response) => {
  const deleted = await bannerStorage.delete(String(req.params.id));
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

router.get("/recipes", requireAuth, async (_req: Request, res: Response) => {
  res.json(await recipeStorage.getAll());
});

router.post("/recipes", requireAuth, async (req: Request, res: Response) => {
  const body = req.body as Parameters<typeof recipeStorage.insert>[0] & { title?: string; slug?: string; category?: string };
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
  const existing = await recipeStorage.getBySlug(slug);
  if (existing) {
    res.status(409).json({ error: `Már létezik '${slug}' sluggal rendelkező recept.` });
    return;
  }
  try {
    const newRecipe = await recipeStorage.insert({ ...body, title, slug, category });
    res.status(201).json(newRecipe);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      res.status(409).json({ error: "Már létezik recept ezzel a sluggal." });
    } else {
      throw err;
    }
  }
});

router.put("/recipes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const data = { ...(req.body as Parameters<typeof recipeStorage.update>[1] & { slug?: string }) };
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
    const existing = await recipeStorage.getBySlug(data.slug);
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
    const updated = await recipeStorage.update(id, data);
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

router.delete("/recipes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const deleted = await recipeStorage.delete(id);
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ok: true });
});

router.get("/newsletter", requireAuth, async (_req: Request, res: Response) => {
  res.json(await newsletterStorage.getAll());
});

router.get("/stats", requireAuth, async (_req: Request, res: Response) => {
  const [stores, banners, recipes, newsletter] = await Promise.all([
    storeStorage.getAll(),
    bannerStorage.getAll(),
    recipeStorage.getAll(),
    newsletterStorage.getAll(),
  ]);
  res.json({
    stores: stores.length,
    banners: banners.length,
    recipes: recipes.length,
    newsletter: newsletter.length,
  });
});

export default router;
