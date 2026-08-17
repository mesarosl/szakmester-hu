import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { resolve, extname, join } from "path";
import { mkdirSync, existsSync, readdirSync, statSync, readFileSync, writeFileSync } from "fs";
import { createHash } from "node:crypto";
import AdmZip from "adm-zip";
import { storeStorage, bannerStorage, recipeStorage, newsletterStorage, isUniqueConstraintError } from "../lib/storage.js";
import { db } from "@workspace/db";
import { szakmesterTipsTable, szakmesterMastersTable, szakmesterJobsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const UPLOADS_DIR = resolve(process.cwd(), "uploads");
const DATA_DIR = resolve(process.cwd(), "data");
const FAGYI_MODS_FILE = resolve(DATA_DIR, "fagyi-moderators.json");

mkdirSync(resolve(UPLOADS_DIR, "uzletek"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "banners"), { recursive: true });
mkdirSync(resolve(UPLOADS_DIR, "tippek"), { recursive: true });
mkdirSync(DATA_DIR, { recursive: true });

// ── Moderátor JSON tároló ─────────────────────────────────────────────────────
interface FagyiModerator {
  id: number;
  username: string;
  name: string;
  pwHash: string;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

function loadFagyiMods(): FagyiModerator[] {
  try {
    if (!existsSync(FAGYI_MODS_FILE)) return [];
    return JSON.parse(readFileSync(FAGYI_MODS_FILE, "utf8")) as FagyiModerator[];
  } catch { return []; }
}

function saveFagyiMods(mods: FagyiModerator[]): void {
  writeFileSync(FAGYI_MODS_FILE, JSON.stringify(mods, null, 2));
}

function fagyiModHash(pw: string, username: string): string {
  return createHash("sha256").update(`${pw}:fagyi:${username}:2024`).digest("hex");
}

function nextModId(mods: FagyiModerator[]): number {
  return mods.length === 0 ? 1 : Math.max(...mods.map((m) => m.id)) + 1;
}

// ── Session típus ─────────────────────────────────────────────────────────────
interface FagyiSession {
  authenticated?: boolean;
  role?: "admin" | "moderator";
  modId?: number;
  modName?: string;
  modPerms?: string[];
}

const tipImageUpload = multer({
  storage: multer.diskStorage({
    destination: resolve(UPLOADS_DIR, "tippek"),
    filename: (req, file, cb) => cb(null, `tip-${req.params.id ?? Date.now()}${extname(file.originalname) || ".webp"}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, /image\/(jpeg|png|webp|gif)/.test(file.mimetype));
  },
});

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

const ADMIN_PW      = () => process.env.ADMIN_PASSWORD      ?? "fagyi-admin-2024";
const FACH_ADMIN_PW = () => process.env.FACH_ADMIN_PASSWORD ?? "fachmeister2024";

function isValidAdminBearer(token: string): boolean {
  return token === ADMIN_PW() || token === FACH_ADMIN_PW();
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as FagyiSession;
  if (session.authenticated) { next(); return; }
  // Bearer token fallback (iframe-ban nem működnek a session cookie-k)
  const auth = req.headers["authorization"] ?? "";
  if (auth.startsWith("Bearer ") && isValidAdminBearer(auth.slice(7))) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = req.session as FagyiSession;
  const auth = req.headers["authorization"] ?? "";
  const isBearerAdmin = auth.startsWith("Bearer ") && isValidAdminBearer(auth.slice(7));
  if (session.authenticated && (session.role === "admin" || isBearerAdmin)) { next(); return; }
  // Bearer without session role = admin
  if (isBearerAdmin && !session.authenticated) { next(); return; }
  res.status(403).json({ error: "Admin only" });
}

router.post("/login", (req: Request, res: Response) => {
  const { password, username, role } = req.body as { password?: string; username?: string; role?: string };
  const session = req.session as FagyiSession;

  // ── Moderátor bejelentkezés ───────────────────────────────────────────────
  if (role === "moderator") {
    if (!username || !password) { res.status(400).json({ error: "Felhasználónév és jelszó kötelező." }); return; }
    const mods = loadFagyiMods();
    const mod = mods.find((m) => m.username === username && m.active);
    if (!mod || mod.pwHash !== fagyiModHash(password, username)) {
      res.status(401).json({ error: "Hibás felhasználónév vagy jelszó." }); return;
    }
    session.authenticated = true;
    session.role = "moderator";
    session.modId = mod.id;
    session.modName = mod.name;
    session.modPerms = mod.permissions;
    res.json({ ok: true, role: "moderator", name: mod.name, permissions: mod.permissions });
    return;
  }

  // ── Főadmin bejelentkezés ─────────────────────────────────────────────────
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) { res.status(500).json({ error: "ADMIN_PASSWORD not configured" }); return; }
  if (password !== adminPassword) { res.status(401).json({ error: "Hibás jelszó." }); return; }
  session.authenticated = true;
  session.role = "admin";
  res.json({ ok: true, role: "admin", name: "Főadmin" });
});

router.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => res.json({ ok: true }));
});

router.get("/me", requireAuth, (req: Request, res: Response) => {
  const session = req.session as FagyiSession;
  const auth = req.headers["authorization"] ?? "";
  const isBearerAdmin = auth.startsWith("Bearer ") && auth.slice(7) === ADMIN_PW();
  const role = session.role ?? (isBearerAdmin ? "admin" : "moderator");
  res.json({
    authenticated: true,
    role,
    name: role === "admin" ? "Főadmin" : (session.modName ?? "Moderátor"),
    permissions: role === "admin" ? ["all"] : (session.modPerms ?? []),
  });
});

// ── Moderátor kezelés (csak Főadmin) ──────────────────────────────────────────
router.get("/moderators", requireAdmin, (_req: Request, res: Response) => {
  res.json(loadFagyiMods().map((m) => ({ ...m, pwHash: undefined })));
});

router.post("/moderators", requireAdmin, (req: Request, res: Response) => {
  const { username, name, password, permissions } = req.body as { username?: string; name?: string; password?: string; permissions?: string[] };
  if (!username || !password) { res.status(400).json({ error: "Felhasználónév és jelszó kötelező." }); return; }
  const mods = loadFagyiMods();
  if (mods.find((m) => m.username === username)) { res.status(409).json({ error: "Ez a felhasználónév már foglalt." }); return; }
  const mod: FagyiModerator = {
    id: nextModId(mods), username, name: name ?? username,
    pwHash: fagyiModHash(password, username),
    permissions: Array.isArray(permissions) ? permissions : [],
    active: true, createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
  };
  mods.push(mod);
  saveFagyiMods(mods);
  res.status(201).json({ ...mod, pwHash: undefined });
});

router.put("/moderators/:id", requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, password, permissions, active } = req.body as { name?: string; password?: string; permissions?: string[]; active?: boolean };
  const mods = loadFagyiMods();
  const idx = mods.findIndex((m) => m.id === id);
  if (idx === -1) { res.status(404).json({ error: "Moderátor nem található." }); return; }
  if (name) mods[idx].name = name;
  if (password) mods[idx].pwHash = fagyiModHash(password, mods[idx].username);
  if (Array.isArray(permissions)) mods[idx].permissions = permissions;
  if (typeof active === "boolean") mods[idx].active = active;
  saveFagyiMods(mods);
  res.json({ ...mods[idx], pwHash: undefined });
});

router.delete("/moderators/:id", requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const mods = loadFagyiMods();
  const filtered = mods.filter((m) => m.id !== id);
  if (filtered.length === mods.length) { res.status(404).json({ error: "Moderátor nem található." }); return; }
  saveFagyiMods(filtered);
  res.json({ ok: true });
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

// ─── Szakmester Tippek CRUD ───────────────────────────────────────────────────

router.get("/szakmester-tips", requireAuth, async (_req: Request, res: Response) => {
  const tips = await db.select().from(szakmesterTipsTable).orderBy(desc(szakmesterTipsTable.createdAt));
  res.json(tips);
});

router.post("/szakmester-tips", requireAuth, async (req: Request, res: Response) => {
  const body = req.body as { title?: string; excerpt?: string; category?: string; readTime?: string; imageUrl?: string; featured?: boolean };
  if (!body.title?.trim()) { res.status(400).json({ error: "A cím kötelező." }); return; }
  if (!body.excerpt?.trim()) { res.status(400).json({ error: "A leírás kötelező." }); return; }
  if (!body.category?.trim()) { res.status(400).json({ error: "A kategória kötelező." }); return; }
  const [tip] = await db.insert(szakmesterTipsTable).values({
    title: body.title.trim(),
    excerpt: body.excerpt.trim(),
    category: body.category.trim(),
    readTime: body.readTime?.trim() || "5 perc",
    imageUrl: body.imageUrl?.trim() || null,
    featured: body.featured ?? false,
  }).returning();
  res.status(201).json(tip);
});

router.put("/szakmester-tips/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const body = req.body as { title?: string; excerpt?: string; category?: string; readTime?: string; imageUrl?: string; featured?: boolean };
  const [updated] = await db.update(szakmesterTipsTable)
    .set({
      ...(body.title !== undefined && { title: body.title.trim() }),
      ...(body.excerpt !== undefined && { excerpt: body.excerpt.trim() }),
      ...(body.category !== undefined && { category: body.category.trim() }),
      ...(body.readTime !== undefined && { readTime: body.readTime.trim() }),
      ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl.trim() || null }),
      ...(body.featured !== undefined && { featured: body.featured }),
    })
    .where(eq(szakmesterTipsTable.id, id))
    .returning();
  if (!updated) { res.status(404).json({ error: "Nem található." }); return; }
  res.json(updated);
});

router.delete("/szakmester-tips/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const [deleted] = await db.delete(szakmesterTipsTable).where(eq(szakmesterTipsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Nem található." }); return; }
  res.json({ ok: true });
});

router.post("/szakmester-tips/:id/image", requireAuth, tipImageUpload.single("image"), async (req: Request, res: Response) => {
  if (!req.file) { res.status(400).json({ error: "Nincs fájl." }); return; }
  const imageUrl = `/api/uploads/tippek/${req.file.filename}`;
  const id = Number(req.params.id);
  const [updated] = await db.update(szakmesterTipsTable).set({ imageUrl }).where(eq(szakmesterTipsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Nem található." }); return; }
  res.json({ url: imageUrl });
});

router.post("/szakmester-tips/seed", requireAuth, async (_req: Request, res: Response) => {
  const existing = await db.select().from(szakmesterTipsTable).limit(1);
  if (existing.length > 0) { res.json({ seeded: false, message: "Az adatbázis már tartalmaz tippeket." }); return; }
  const SEED_TIPS = [
    { title: "Hogyan válasszunk megbízható villanyszerelőt?", excerpt: "A villanyszerelő kiválasztásánál az engedélyeken kívül figyeljen a referenciákra és a biztosításra is.", category: "Villanyszerelés", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/villanyszerelo-tipp-szakember-valasztas.png", featured: true },
    { title: "5 dolog amit ellenőrizz mielőtt villanyszerelőt hívasz", excerpt: "Mielőtt telefont ragad, ezeket nézze át maga is — sok esetben el lehet kerülni a drága kiszállást.", category: "Villanyszerelés", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/villanyszerelo-tipp-szakember-valasztas.png", featured: false },
    { title: "Mikor tilos saját kezűleg végezni a villanyszerelési munkát?", excerpt: "Vannak munkák, amiket csak engedéllyel rendelkező szakember végezhet el. Ismerje a határokat!", category: "Villanyszerelés", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/villanyszerelo-tipp-szakember-valasztas.png", featured: false },
    { title: "5 jel hogy a csap cseréjén túl nagyobb probléma van", excerpt: "Ha a csap cseréje után sem szűnik meg a nyomásesés, érdemes az egész vízrendszert átvizsgálni.", category: "Vízszerelés", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/vizszerelo-tipp-csap-vizrendszer.png", featured: true },
    { title: "Hogyan előzzük meg a vízvezeték befagyását télen?", excerpt: "A befagyott cső rengeteg bajt okozhat. Mutjuk a legjobb megelőző megoldásokat.", category: "Vízszerelés", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/vizszerelo-tipp-csap-vizrendszer.png", featured: false },
    { title: "Víznyomásproblémák: okok és megoldások", excerpt: "Alacsony víznyomás a zuhanyban? Lehet csapvíz-szűrő, lehet szivattyú — megmutatjuk hogyan derítsük ki.", category: "Vízszerelés", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/vizszerelo-tipp-csap-vizrendszer.png", featured: false },
    { title: "Festés előtt: minden amit tudni kell az alapozásról", excerpt: "A jó festés titka az alapozás. Nézze meg mikor és mivel érdemes alapozni különböző felületeken.", category: "Festés-mázolás", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/festes-mazolas-tipp-alapozo-technika.png", featured: true },
    { title: "Beltéri festés: mikor kell két réteg?", excerpt: "Egy réteg néha elég, néha nem. Megmutatjuk mikor spórolhatsz egy körrel és mikor ne próbáld meg.", category: "Festés-mázolás", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/festes-mazolas-tipp-alapozo-technika.png", featured: false },
    { title: "Milyen festéket válasszunk fürdőszobába?", excerpt: "A nedves helyiségek különleges igényeket támasztanak. Páraálló, mosható, gombaálló — mit kell figyelni.", category: "Festés-mázolás", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/festes-mazolas-tipp-alapozo-technika.png", featured: false },
    { title: "Repedések a falon: mikor kell aggódni?", excerpt: "Nem minden repedés jelent statikai problémát. Mutatjuk melyik az amin érdemes dolgozni és mikor kell szakembert hívni.", category: "Kőműves munkák", readTime: "7 perc", imageUrl: "/szakmester/images/tippek/komuves-munka-tipp-repedes-fal-javitas.png", featured: false },
    { title: "Fugázás és tömítés: mikor kell újracsinálni?", excerpt: "Az elöregedett fuga nemcsak csúnya de be is enged vizet. Mutatjuk mikor és hogyan kell pótolni.", category: "Kőműves munkák", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/komuves-munka-tipp-repedes-fal-javitas.png", featured: false },
    { title: "Tetőfelújítás előtt: ellenőrző lista", excerpt: "Mielőtt az ácsmesternek szólna ezeket nézze át saját maga is! Időt és pénzt spórolhat meg.", category: "Ács-tetőfedés", readTime: "8 perc", imageUrl: "/szakmester/images/tippek/acs-tetofedes-tipp-tetofujitas-ellenorzes.png", featured: false },
    { title: "Cserép vagy bádog: melyiket válasszuk tetőfedéshez?", excerpt: "Mindkettőnek megvan az előnye — az ár, tartósság és esztétika alapján segítünk dönteni.", category: "Ács-tetőfedés", readTime: "7 perc", imageUrl: "/szakmester/images/tippek/acs-tetofedes-tipp-tetofujitas-ellenorzes.png", featured: false },
    { title: "Autójavítás: mit csinálhat saját maga és mit bízzon szakemberre?", excerpt: "Kerékcsere olajcsere – ezeket még megpróbálhatja. De az ABS és a fékrendszer már nem az Ön asztala.", category: "Autójavítás", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/autojavitas-tipp-sajatkezujavitas-szakember.png", featured: true },
    { title: "Fék és kerékcsere: mikor sürgős és mikor várhat?", excerpt: "Néhány figyelmeztető jel egyértelműen azonnali beavatkozást igényel — ismerje fel őket időben!", category: "Autójavítás", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/autojavitas-tipp-sajatkezujavitas-szakember.png", featured: false },
    { title: "Kertépítés tavasszal: mit tegyünk először?", excerpt: "A tavaszi szezon megkezdésekor van egy helyes sorrend a munkálatokhoz — ez időt és pénzt takarít meg.", category: "Kertészet", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/kerteszet-tipp-kerti-munka-novenygondozas.png", featured: false },
    { title: "Hogyan válasszunk megbízható kertészt?", excerpt: "A kert is a ház része — fontos kivel bízzuk meg. Mire figyelj a kertész keresésénél?", category: "Kertészet", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/kerteszet-tipp-kerti-munka-novenygondozas.png", featured: false },
    { title: "Mélytakarítás vs. fenntartó takarítás: mikor melyik?", excerpt: "Mélytakarítást évente egyszer mindenképp javasolt elvégezni — de melyik szezón a legjobb?", category: "Takarítás", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/takaritas-tipp-hazi-profitakaritas-modszerek.png", featured: false },
    { title: "Takarítási tippek házigazdáknak: mit csináljon a profi?", excerpt: "Ha takarítót fogadsz fel tudni kell mit és hogyan kérj tőle — hogy mindkét fél elégedett legyen.", category: "Takarítás", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/takaritas-tipp-hazi-profitakaritas-modszerek.png", featured: false },
    { title: "Biztosíték vagy áramköri megszakító: mikor váltja ki magát?", excerpt: "Az érintésvédelmi kapcsoló (FI relé) és a túláramvédelem más-más okból old — értse meg a különbséget.", category: "Villanyszerelés", readTime: "7 perc", imageUrl: "/szakmester/images/tippek/villanyszerelo-tipp-szakember-valasztas.png", featured: false },
    // Nyári tippek
    { title: "Hogyan tartsuk hidegen a lakást klíma nélkül is?", excerpt: "Sötétítő függöny, nedves lepedő, éjjeli szellőztetés — bevált trükkök arra, hogy a nyári hőségben is elviselhető legyen az otthon.", category: "Nyári tippek", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/nyari-tipp-lakashutes-klima-szellozes.png", featured: true },
    { title: "Hogyan állítsuk be helyesen a klímát nyáron?", excerpt: "A 24-26°C a legoptimálisabb hőmérséklet. Mutatjuk a helyes beállítást, a légáramlat irányát és azt, mikor ne hagyjuk egész éjjel bekapcsolva.", category: "Nyári tippek", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/nyari-tipp-lakashutes-klima-szellozes.png", featured: false },
    { title: "Mikor szellőztessünk nyáron — és mikor ne?", excerpt: "Reggel 6 előtt és este 9 után érdemes szellőztetni, amikor kint hűvösebb a levegő. Napközben inkább zárva tartani az ablakokat — így marad bent a hűvösség.", category: "Nyári tippek", readTime: "3 perc", imageUrl: "/szakmester/images/tippek/nyari-tipp-lakashutes-klima-szellozes.png", featured: false },
    { title: "Miért éri meg befektetni szúnyoghálóba?", excerpt: "A jó szúnyogháló nemcsak rovarmentesen tartja a lakást, de szellőztetni is lehet nyitott ablakkal. Mutatjuk a típusokat és mire figyeljen vásárlásnál.", category: "Nyári tippek", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/nyari-tipp-lakashutes-klima-szellozes.png", featured: false },
    { title: "Ablaksötétítés 2025-ben: milyen új megoldások léteznek?", excerpt: "A redőny, a sötétítő fólia, az elektromos roló, az okos üveg — rengeteg lehetőség van. Összehasonlítjuk az árakat, hatékonyságot és beépítési nehézséget.", category: "Nyári tippek", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/nyari-tipp-lakashutes-klima-szellozes.png", featured: false },
    // Kertészet — nyári
    { title: "Mikor és hogyan locsoljuk a virágokat nyáron?", excerpt: "Reggel vagy este? Mennyi vizet? Mutatjuk miért tilos déli napsütésben locsolni, és hogyan ismerjük fel ha a növény túl sokat vagy túl keveset kapott.", category: "Kertészet", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/kerteszet-fuzvagas-nyar-locsolas-viragok.png", featured: false },
    { title: "Mikor vágjuk a füvet nyáron — és mikor hagyjuk pihenni?", excerpt: "Kánikulában magasabbra érdemes hagyni a füvet, mert védi a talajt a kiszáradástól. Megmutatjuk a nyári fűnyírás helyes ritmusát és a legjobb napszakot.", category: "Kertészet", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/kerteszet-fuzvagas-nyar-locsolas-viragok.png", featured: false },
    // Medence
    { title: "Hogyan tisztítsük helyesen a medencét?", excerpt: "A heti porszívózás, a pH mérés és a klórozás az alapok. Mutatjuk a helyes sorrendet és azt, milyen eszközökre van szükség az átlátszó vízhez.", category: "Medence", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: true },
    { title: "A szűrőrendszer helyes karbantartása és visszamosása", excerpt: "A homokszűrőt legalább hetente egyszer vissza kell mosni. Megmutatjuk a visszamosás lépéseit és mikor érdemes cserélni a szűrőhomokot.", category: "Medence", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
    { title: "Milyen homokot tegyünk a medenceszűrőbe?", excerpt: "Nem minden homok egyforma! A speciális szűrőhomok (0,4–0,8 mm szemcseméret) a legfontosabb. Alternatíva a zeolith és az üvegszűrő-granulátum — összehasonlítjuk.", category: "Medence", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
    { title: "Milyen vegyszereket és alga elleni szereket használjunk?", excerpt: "Klórtabletták, pH-csökkentő, pH-emelő, algaölő — mi mire való? Mutatjuk a helyes adagolást és azt, milyen sorrendben kell a szereket beleszórni a vízbe.", category: "Medence", readTime: "7 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
    { title: "Miért ne menjünk napkrém után azonnal a medencébe?", excerpt: "A napkrém olajtartalma felborítja a víz kémiai egyensúlyát és bepiszkítja a szűrőt. Mennyi idő kell várni, és mit tehetünk ellene? Megmutatjuk.", category: "Medence", readTime: "3 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
    { title: "Hogyan védjük a medencét a rovaroktól és levelektől?", excerpt: "A takaróponyva az egyik legjobb megoldás. Ezen kívül mutatjuk a rovarcsapdás, uszó levelészeti hálós és vegyszer alapú módszereket is.", category: "Medence", readTime: "4 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
    { title: "Gyermekbiztonság a medence körül — amit minden szülőnek tudni kell", excerpt: "A medence körüli kerítés, a biztonsági fedél és az állandó felügyelet elengedhetetlen. Mutatjuk a legfontosabb szabályokat és mit kell tenni veszélyhelyzetben.", category: "Medence", readTime: "6 perc", imageUrl: "/szakmester/images/tippek/medence-gyermekbiztonsag-felugyelat-nyar.png", featured: true },
    { title: "Mit tegyünk a medence alá felállítás előtt?", excerpt: "A felfújható és keretes medencék alatt a talaj előkészítése kulcsfontosságú. Mutatjuk mit kell lekaszálni, feltölteni, leteríteni — hogy a medence ne süppedjen és ne szúrja ki az alap.", category: "Medence", readTime: "5 perc", imageUrl: "/szakmester/images/tippek/medence-tisztitas-karbantartas-szuro.png", featured: false },
  ];
  await db.insert(szakmesterTipsTable).values(SEED_TIPS);
  res.json({ seeded: true, count: SEED_TIPS.length });
});

// ─── Szakmester Masters Admin ─────────────────────────────────────────────────

router.get("/szakmester/masters", requireAuth, async (_req: Request, res: Response) => {
  const masters = await db.select().from(szakmesterMastersTable).orderBy(desc(szakmesterMastersTable.createdAt));
  res.json(masters);
});

router.put("/szakmester/masters/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterMastersTable).set(req.body as Record<string, unknown>).where(eq(szakmesterMastersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/szakmester/masters/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(szakmesterMastersTable).where(eq(szakmesterMastersTable.id, id));
  res.json({ ok: true });
});

router.post("/szakmester/masters/:id/approve", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterMastersTable).set({ isApproved: true }).where(eq(szakmesterMastersTable.id, id)).returning();
  res.json(updated);
});

router.post("/szakmester/masters/:id/reject", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterMastersTable).set({ isApproved: false }).where(eq(szakmesterMastersTable.id, id)).returning();
  res.json(updated);
});

// ─── Szakmester Jobs Admin ────────────────────────────────────────────────────

router.get("/szakmester/jobs", requireAuth, async (_req: Request, res: Response) => {
  const jobs = await db.select().from(szakmesterJobsTable).orderBy(desc(szakmesterJobsTable.createdAt));
  res.json(jobs);
});

router.put("/szakmester/jobs/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterJobsTable).set(req.body as Record<string, unknown>).where(eq(szakmesterJobsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/szakmester/jobs/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(szakmesterJobsTable).where(eq(szakmesterJobsTable.id, id));
  res.json({ ok: true });
});

router.post("/szakmester/jobs/:id/approve", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterJobsTable).set({ isPublic: true }).where(eq(szakmesterJobsTable.id, id)).returning();
  res.json(updated);
});

router.post("/szakmester/jobs/:id/reject", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [updated] = await db.update(szakmesterJobsTable).set({ isPublic: false }).where(eq(szakmesterJobsTable.id, id)).returning();
  res.json(updated);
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
