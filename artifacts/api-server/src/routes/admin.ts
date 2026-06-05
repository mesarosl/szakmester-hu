import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname, join } from "path";
import { mkdirSync, existsSync, readdirSync, statSync, readFileSync } from "fs";
import AdmZip from "adm-zip";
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

const ADMIN_PW = () => process.env.ADMIN_PASSWORD ?? "fagyi-admin-2024";

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as { authenticated?: boolean };
  if (session.authenticated) { next(); return; }
  // Bearer token fallback (iframe-ban nem működnek a session cookie-k)
  const auth = req.headers["authorization"] ?? "";
  if (auth.startsWith("Bearer ") && auth.slice(7) === ADMIN_PW()) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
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

// ─── Export: teljes cPanel ZIP generálás ─────────────────────────────────────
// Elfogad session-t VAGY Authorization: Bearer <jelszó> header-t
router.get("/export", async (req: Request, res: Response) => {
  const authHeader = req.headers["authorization"] ?? "";
  const bearerPw   = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const queryPw    = typeof req.query["pw"] === "string" ? req.query["pw"] : null;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "fagyi-admin-2024";
  const sessionOk  = !!(req.session as unknown as Record<string, unknown>)["authenticated"];
  if (!sessionOk && bearerPw !== ADMIN_PASSWORD && queryPw !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Nem vagy bejelentkezve." });
    return;
  }
  try {
    req.log.info("Starting site export...");

    const workspaceRoot = resolve(process.cwd(), "../.."); // /home/runner/workspace
    const distDir       = resolve(workspaceRoot, "artifacts/fagyi/dist/public");
    const cpanelPhpDir  = resolve(workspaceRoot, "scripts/cpanel");

    if (!existsSync(distDir)) {
      res.status(400).json({ error: "A frontend még nem lett lebuildelve. Futtasd le előbb: pnpm --filter @workspace/fagyi run build" });
      return;
    }

    // 2. Adatok a DB-ből
    const [stores, allBanners] = await Promise.all([
      storeStorage.getAll(),
      bannerStorage.getAll(),
    ]);

    // 3. Kép URL-ek átírása: /api/uploads/... → /images/...
    const storesExport = stores.map((s) => ({
      ...s,
      image: s.image ? s.image.replace(/^\/api\/uploads\/uzletek\//, "/images/stores/") : null,
    }));
    const bannersExport = allBanners.map((b) => ({
      ...b,
      image: b.image.replace(/^\/api\/uploads\/banners\//, "/images/banners/"),
    }));

    // 4. ZIP összeállítás adm-zip-pel
    const zip = new AdmZip();

    // 4a. Épített frontend fájlok – rekurzív
    // images/ mappán belül: .png fájlok kihagyva (webp elég), nagy almappák kihagyva
    const SKIP_DIRS     = new Set(["uzletek", "banners"]);
    const SKIP_IMG_SUBS = new Set(["fagylalt_receptek_jegkrem_fagyi"]);
    function addDirToZip(dir: string, zipBase: string) {
      for (const entry of readdirSync(dir)) {
        if (SKIP_DIRS.has(entry)) continue;
        const full  = join(dir, entry);
        const zpath = zipBase ? `${zipBase}/${entry}` : entry;
        if (statSync(full).isDirectory()) {
          if (SKIP_IMG_SUBS.has(entry)) continue;
          addDirToZip(full, zpath);
        } else {
          // images/ mappában csak .webp marad be (.png ~10x nagyobb, ugyanaz a tartalom)
          if (zipBase.startsWith("images") && entry.endsWith(".png")) continue;
          zip.addFile(zpath, readFileSync(full));
        }
      }
    }
    if (existsSync(distDir)) {
      addDirToZip(distDir, "");
    }

    // 4b. PHP fájlok (api/, admin/, .htaccess)
    if (existsSync(cpanelPhpDir)) {
      zip.addLocalFolder(join(cpanelPhpDir, "api"),   "api");
      zip.addLocalFolder(join(cpanelPhpDir, "admin"), "admin");
      const htaccessPath = join(cpanelPhpDir, ".htaccess");
      if (existsSync(htaccessPath)) {
        zip.addLocalFile(htaccessPath, "");
      }
    }

    // 4c. Generált JSON adatfájlok
    zip.addFile("data/stores.json",  Buffer.from(JSON.stringify(storesExport,  null, 2), "utf8"));
    zip.addFile("data/banners.json", Buffer.from(JSON.stringify(bannersExport, null, 2), "utf8"));
    zip.addFile("data/newsletter.csv", Buffer.from("", "utf8"));

    // 4d. Feltöltött képek (eredeti helyről)
    const storeImgDir  = resolve(UPLOADS_DIR, "uzletek");
    const bannerImgDir = resolve(UPLOADS_DIR, "banners");
    if (existsSync(storeImgDir)) {
      for (const f of readdirSync(storeImgDir)) {
        const fp = join(storeImgDir, f);
        if (statSync(fp).isFile()) zip.addLocalFile(fp, "images/stores");
      }
    }
    if (existsSync(bannerImgDir)) {
      for (const f of readdirSync(bannerImgDir)) {
        const fp = join(bannerImgDir, f);
        if (statSync(fp).isFile()) zip.addLocalFile(fp, "images/banners");
      }
    }

    const zipBuffer = zip.toBuffer();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="fagyi-com-${new Date().toISOString().slice(0,10)}.zip"`);
    res.setHeader("Content-Length", zipBuffer.length);
    res.send(zipBuffer);
    req.log.info("Export ZIP generated successfully");
  } catch (err) {
    req.log.error({ err }, "Export failed");
    if (!res.headersSent) {
      res.status(500).json({ error: "Export sikertelen. Próbáld újra." });
    }
  }
});

export default router;
