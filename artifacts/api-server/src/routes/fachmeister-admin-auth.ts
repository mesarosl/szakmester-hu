/**
 * fachmeister-admin-auth.ts
 * Fachmeister.eu admin moderátor kezelés — same pattern as fagyi admin.ts
 * Routes: POST /login, GET/POST/PUT/DELETE /moderators
 */
import { Router, type Request, type Response, type NextFunction } from "express";
import { createHash } from "crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { resolve } from "path";

const DATA_DIR = resolve(process.cwd(), "data");
mkdirSync(DATA_DIR, { recursive: true });
const FACH_MODS_FILE = resolve(DATA_DIR, "fachmeister-moderators.json");
const FACH_ADMIN_PW = "fachmeister2024";

export type FachCountry = "at" | "de" | "both";

export interface FachModerator {
  id: number;
  username: string;
  name: string;
  pwHash: string;
  country: FachCountry;
  permissions: string[];
  active: boolean;
  createdAt: string;
}

function loadMods(): FachModerator[] {
  try {
    if (!existsSync(FACH_MODS_FILE)) return [];
    return JSON.parse(readFileSync(FACH_MODS_FILE, "utf8")) as FachModerator[];
  } catch { return []; }
}

function saveMods(mods: FachModerator[]): void {
  writeFileSync(FACH_MODS_FILE, JSON.stringify(mods, null, 2));
}

function fachHash(pw: string, username: string): string {
  return createHash("sha256").update(`${pw}:fach:${username}:2024`).digest("hex");
}

function nextId(mods: FachModerator[]): number {
  return mods.length === 0 ? 1 : Math.max(...mods.map(m => m.id)) + 1;
}

function requireFachAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers["authorization"] ?? "";
  if (auth === `Bearer ${FACH_ADMIN_PW}`) { next(); return; }
  res.status(401).json({ error: "Unauthorized" });
}

const router = Router();

// POST /api/admin/fachmeister/login
// Verifies moderator credentials against fachmeister-moderators.json
// Returns: { ok, role: "moderator", country, name, permissions }
router.post("/login", (req: Request, res: Response) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    res.status(400).json({ error: "Benutzername und Passwort erforderlich." });
    return;
  }
  const mods = loadMods();
  const mod = mods.find(m => m.username === username && m.active);
  if (!mod || mod.pwHash !== fachHash(password, username)) {
    res.status(401).json({ error: "Falscher Benutzername oder Passwort." });
    return;
  }
  res.json({
    ok: true,
    role: "moderator" as const,
    country: mod.country,
    name: mod.name || mod.username,
    permissions: mod.permissions,
  });
});

// GET /api/admin/fachmeister/moderators (admin only)
router.get("/moderators", requireFachAdmin, (_req: Request, res: Response) => {
  res.json(loadMods().map(m => ({ ...m, pwHash: undefined })));
});

// POST /api/admin/fachmeister/moderators (admin only)
router.post("/moderators", requireFachAdmin, (req: Request, res: Response) => {
  const { username, name, password, country, permissions } = req.body as {
    username?: string; name?: string; password?: string;
    country?: FachCountry; permissions?: string[];
  };
  if (!username || !password) {
    res.status(400).json({ error: "Benutzername und Passwort erforderlich." });
    return;
  }
  const mods = loadMods();
  if (mods.find(m => m.username === username)) {
    res.status(409).json({ error: "Dieser Benutzername ist bereits vergeben." });
    return;
  }
  const mod: FachModerator = {
    id: nextId(mods),
    username,
    name: name ?? username,
    pwHash: fachHash(password, username),
    country: country ?? "at",
    permissions: Array.isArray(permissions) ? permissions : [],
    active: true,
    createdAt: new Date().toISOString().slice(0, 19).replace("T", " "),
  };
  mods.push(mod);
  saveMods(mods);
  res.status(201).json({ ...mod, pwHash: undefined });
});

// PUT /api/admin/fachmeister/moderators/:id (admin only)
router.put("/moderators/:id", requireFachAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, password, country, permissions, active } = req.body as {
    name?: string; password?: string; country?: FachCountry;
    permissions?: string[]; active?: boolean;
  };
  const mods = loadMods();
  const idx = mods.findIndex(m => m.id === id);
  if (idx === -1) { res.status(404).json({ error: "Moderator nicht gefunden." }); return; }
  if (name !== undefined) mods[idx].name = name;
  if (password) mods[idx].pwHash = fachHash(password, mods[idx].username);
  if (country) mods[idx].country = country;
  if (Array.isArray(permissions)) mods[idx].permissions = permissions;
  if (typeof active === "boolean") mods[idx].active = active;
  saveMods(mods);
  res.json({ ...mods[idx], pwHash: undefined });
});

// DELETE /api/admin/fachmeister/moderators/:id (admin only)
router.delete("/moderators/:id", requireFachAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const mods = loadMods();
  const filtered = mods.filter(m => m.id !== id);
  if (filtered.length === mods.length) { res.status(404).json({ error: "Moderator nicht gefunden." }); return; }
  saveMods(filtered);
  res.json({ ok: true });
});

export default router;
