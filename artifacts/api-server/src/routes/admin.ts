import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname } from "path";
import { mkdirSync } from "fs";
import { storeStorage, bannerStorage, recipeStorage, type Store, type Banner, type Recipe } from "../lib/storage.js";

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

router.get("/stores", requireAuth, (_req: Request, res: Response) => {
  res.json(storeStorage.getAll());
});

router.post("/stores", requireAuth, (req: Request, res: Response) => {
  const stores = storeStorage.getAll();
  const newStore: Store = { ...req.body as Store, id: storeStorage.nextId(stores) };
  stores.push(newStore);
  storeStorage.save(stores);
  res.status(201).json(newStore);
});

router.put("/stores/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const stores = storeStorage.getAll();
  const idx = stores.findIndex((s) => s.id === id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  stores[idx] = { ...stores[idx], ...req.body as Partial<Store>, id };
  storeStorage.save(stores);
  res.json(stores[idx]);
});

router.delete("/stores/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const stores = storeStorage.getAll();
  const filtered = stores.filter((s) => s.id !== id);
  if (filtered.length === stores.length) { res.status(404).json({ error: "Not found" }); return; }
  storeStorage.save(filtered);
  res.json({ ok: true });
});

router.post("/upload/store/:id", requireAuth, storeUpload.single("image"), (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/api/uploads/uzletek/${req.file.filename}`;
  const stores = storeStorage.getAll();
  const idx = stores.findIndex((s) => s.id === Number(req.params.id));
  if (idx !== -1) {
    stores[idx].image = imageUrl;
    storeStorage.save(stores);
  }
  res.json({ url: imageUrl });
});

router.get("/banners", requireAuth, (_req: Request, res: Response) => {
  res.json(bannerStorage.getAll());
});

router.post("/banners", requireAuth, bannerUpload.single("image"), (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "No file" }); return; }
  const imageUrl = `/api/uploads/banners/${req.file.filename}`;
  const banners = bannerStorage.getAll();
  const body = req.body as { type?: string; link?: string; alt?: string };
  const newBanner: Banner = {
    id: `banner-${Date.now()}`,
    type: (body.type as Banner["type"]) ?? "rectangle",
    image: imageUrl,
    link: body.link,
    alt: body.alt,
    active: true,
    createdAt: new Date().toISOString(),
  };
  banners.push(newBanner);
  bannerStorage.save(banners);
  res.status(201).json(newBanner);
});

router.put("/banners/:id", requireAuth, (req: Request, res: Response) => {
  const banners = bannerStorage.getAll();
  const idx = banners.findIndex((b) => b.id === req.params.id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  banners[idx] = { ...banners[idx], ...req.body as Partial<Banner>, id: String(req.params.id) };
  bannerStorage.save(banners);
  res.json(banners[idx]);
});

router.delete("/banners/:id", requireAuth, (req: Request, res: Response) => {
  const banners = bannerStorage.getAll();
  const filtered = banners.filter((b) => b.id !== req.params.id);
  if (filtered.length === banners.length) { res.status(404).json({ error: "Not found" }); return; }
  bannerStorage.save(filtered);
  res.json({ ok: true });
});

router.get("/recipes", requireAuth, (_req: Request, res: Response) => {
  res.json(recipeStorage.getAll());
});

router.post("/recipes", requireAuth, (req: Request, res: Response) => {
  const recipes = recipeStorage.getAll();
  const body = req.body as Omit<Recipe, "id">;
  if (!body.title || !body.slug || !body.category) {
    res.status(400).json({ error: "title, slug és category kötelező" });
    return;
  }
  const newRecipe: Recipe = { ...body, id: recipeStorage.nextId(recipes) };
  recipes.push(newRecipe);
  recipeStorage.save(recipes);
  res.status(201).json(newRecipe);
});

router.put("/recipes/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const recipes = recipeStorage.getAll();
  const idx = recipes.findIndex((r) => r.id === id);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  recipes[idx] = { ...recipes[idx], ...req.body as Partial<Recipe>, id };
  recipeStorage.save(recipes);
  res.json(recipes[idx]);
});

router.delete("/recipes/:id", requireAuth, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const recipes = recipeStorage.getAll();
  const filtered = recipes.filter((r) => r.id !== id);
  if (filtered.length === recipes.length) { res.status(404).json({ error: "Not found" }); return; }
  recipeStorage.save(filtered);
  res.json({ ok: true });
});

router.get("/stats", requireAuth, (_req: Request, res: Response) => {
  res.json({
    stores: storeStorage.getAll().length,
    banners: bannerStorage.getAll().length,
    recipes: recipeStorage.getAll().length,
  });
});

export default router;
