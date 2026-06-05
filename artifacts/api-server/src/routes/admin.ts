import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";
import { storeStorage, bannerStorage, recipeStorage, newsletterStorage } from "../lib/storage.js";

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
  const body = req.body as { name?: string };
  if (!body.name) { res.status(400).json({ error: "name kötelező" }); return; }
  const newStore = await storeStorage.insert(body as Parameters<typeof storeStorage.insert>[0]);
  res.status(201).json(newStore);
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
  const body = req.body as { type?: string; link?: string; alt?: string };
  const newBanner = await bannerStorage.insert({
    id: `banner-${Date.now()}`,
    type: (body.type as "leaderboard" | "rectangle") ?? "rectangle",
    image: imageUrl,
    link: body.link ?? null,
    alt: body.alt ?? null,
    active: true,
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
  if (!body.title || !body.slug || !body.category) {
    res.status(400).json({ error: "title, slug és category kötelező" });
    return;
  }
  const newRecipe = await recipeStorage.insert(body);
  res.status(201).json(newRecipe);
});

router.put("/recipes/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const updated = await recipeStorage.update(id, req.body as Parameters<typeof recipeStorage.update>[1]);
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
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
