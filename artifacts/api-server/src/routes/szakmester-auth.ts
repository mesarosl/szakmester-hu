import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import {
  szakmesterUsersTable,
  szakmesterMasterProfilesTable,
  szakmesterWorkerProfilesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";

const router = Router();

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(salt + password).digest("hex");
}

function generateSalt(): string {
  return randomBytes(16).toString("hex");
}

// POST /api/szakmester/auth/register-master
router.post("/register-master", async (req: Request, res: Response) => {
  const {
    email, password,
    firstName, lastName, companyName, taxNumber, bankAccount,
    phone, zipCode, city, county, address,
    displayName, categorySlug, description,
    whatsapp, viber, website, facebook, instagram, tiktok, youtube,
    workingHoursWeekday, workingHoursWeekend,
  } = req.body as Record<string, string>;

  if (!email || !password || !firstName || !lastName || !companyName || !taxNumber || !bankAccount) {
    res.status(400).json({ error: "Hiányzó kötelező mezők" });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Jelszó minimum 8 karakter" });
    return;
  }

  const existing = await db
    .select({ id: szakmesterUsersTable.id })
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.email, email.toLowerCase().trim()));
  if (existing.length > 0) {
    res.status(409).json({ error: "Ez az e-mail cím már regisztrálva van" });
    return;
  }

  const salt = generateSalt();
  const passwordHash = `${salt}:${hashPassword(password, salt)}`;

  const [user] = await db
    .insert(szakmesterUsersTable)
    .values({
      email: email.toLowerCase().trim(),
      passwordHash,
      role: "mester",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      companyName: companyName?.trim(),
      taxNumber: taxNumber?.trim(),
      bankAccount: bankAccount?.trim(),
      phone: phone?.trim(),
      zipCode: zipCode?.trim(),
      city: city?.trim(),
      county: county?.trim(),
      address: address?.trim(),
      isVerified: false,
      isActive: true,
    })
    .returning({ id: szakmesterUsersTable.id, email: szakmesterUsersTable.email });

  await db.insert(szakmesterMasterProfilesTable).values({
    userId: user.id,
    displayName: displayName?.trim() || companyName?.trim(),
    categorySlug: categorySlug?.trim(),
    description: description?.trim(),
    zipCode: zipCode?.trim(),
    city: city?.trim(),
    county: county?.trim(),
    phone: phone?.trim(),
    whatsapp: whatsapp?.trim(),
    viber: viber?.trim(),
    website: website?.trim(),
    facebook: facebook?.trim(),
    instagram: instagram?.trim(),
    tiktok: tiktok?.trim(),
    youtube: youtube?.trim(),
    workingHoursWeekday: workingHoursWeekday?.trim(),
    workingHoursWeekend: workingHoursWeekend?.trim(),
    isPublic: false,
    isApproved: false,
    likes: 0,
  });

  res.status(201).json({ ok: true, email: user.email });
});

// POST /api/szakmester/auth/register-worker
router.post("/register-worker", async (req: Request, res: Response) => {
  const {
    email, password,
    firstName, lastName,
    phone, zipCode, city, county,
    displayName, whatsapp, viber, contactPreference,
    availableFrom, availableTo, bio,
    workType,
  } = req.body as Record<string, string>;
  const birthYear = Number((req.body as Record<string, unknown>).birthYear);
  const specialty = (req.body as Record<string, string>).specialty;

  if (!email || !password || !firstName || !lastName || !phone || !county || !city) {
    res.status(400).json({ error: "Hiányzó kötelező mezők" });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Jelszó minimum 8 karakter" });
    return;
  }

  const existing = await db
    .select({ id: szakmesterUsersTable.id })
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.email, email.toLowerCase().trim()));
  if (existing.length > 0) {
    res.status(409).json({ error: "Ez az e-mail cím már regisztrálva van" });
    return;
  }

  const salt = generateSalt();
  const passwordHash = `${salt}:${hashPassword(password, salt)}`;

  const [user] = await db
    .insert(szakmesterUsersTable)
    .values({
      email: email.toLowerCase().trim(),
      passwordHash,
      role: "worker",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone?.trim(),
      zipCode: zipCode?.trim(),
      city: city?.trim(),
      county: county?.trim(),
      isVerified: false,
      isActive: true,
    })
    .returning({ id: szakmesterUsersTable.id, email: szakmesterUsersTable.email });

  await db.insert(szakmesterWorkerProfilesTable).values({
    userId: user.id,
    displayName: displayName?.trim() || `${firstName} ${lastName}`.trim(),
    birthYear: isNaN(birthYear) ? undefined : birthYear,
    specialty: specialty?.trim(),
    workType: workType || "full",
    phone: phone?.trim(),
    whatsapp: whatsapp?.trim(),
    viber: viber?.trim(),
    contactPreference: contactPreference || "phone",
    availableFrom: availableFrom?.trim(),
    availableTo: availableTo?.trim(),
    bio: bio?.trim(),
    isPublic: true,
    likes: 0,
  });

  res.status(201).json({ ok: true, email: user.email });
});

// POST /api/szakmester/auth/register-megrendelo
router.post("/register-megrendelo", async (req: Request, res: Response) => {
  const {
    email, password,
    firstName, lastName,
    phone, city, county, companyName,
  } = req.body as Record<string, string>;

  if (!email || !password || !firstName || !lastName || !phone || !county || !city) {
    res.status(400).json({ error: "Hiányzó kötelező mezők" });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Jelszó minimum 8 karakter" });
    return;
  }

  const existing = await db
    .select({ id: szakmesterUsersTable.id })
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.email, email.toLowerCase().trim()));
  if (existing.length > 0) {
    res.status(409).json({ error: "Ez az e-mail cím már regisztrálva van" });
    return;
  }

  const salt = generateSalt();
  const passwordHash = `${salt}:${hashPassword(password, salt)}`;

  const [user] = await db
    .insert(szakmesterUsersTable)
    .values({
      email: email.toLowerCase().trim(),
      passwordHash,
      role: "megrendelo",
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      companyName: companyName?.trim(),
      phone: phone?.trim(),
      city: city?.trim(),
      county: county?.trim(),
      isVerified: false,
      isActive: true,
    })
    .returning({ id: szakmesterUsersTable.id, email: szakmesterUsersTable.email });

  res.status(201).json({ ok: true, email: user.email });
});

// POST /api/szakmester/auth/login
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "E-mail és jelszó kötelező" });
    return;
  }

  const [user] = await db
    .select()
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.email, email.toLowerCase().trim()));

  if (!user || !user.isActive) {
    res.status(401).json({ error: "Hibás e-mail vagy jelszó" });
    return;
  }

  const [salt, hash] = user.passwordHash.split(":");
  if (!salt || !hash || hashPassword(password, salt) !== hash) {
    res.status(401).json({ error: "Hibás e-mail vagy jelszó" });
    return;
  }

  const session = req.session as { szakmesterUserId?: number; szakmesterUserRole?: string };
  session.szakmesterUserId = user.id;
  session.szakmesterUserRole = user.role;

  res.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      isVerified: user.isVerified,
    },
  });
});

// POST /api/szakmester/auth/verify-email
router.post("/verify-email", async (req: Request, res: Response) => {
  const { token } = req.body as { token?: string };
  if (!token) {
    res.status(400).json({ error: "Token kötelező" });
    return;
  }

  const [user] = await db
    .select()
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.verifyToken, token));

  if (!user) {
    res.status(400).json({ error: "Érvénytelen vagy lejárt token" });
    return;
  }

  if (user.verifyTokenExpiry && new Date(user.verifyTokenExpiry) < new Date()) {
    res.status(400).json({ error: "A verifikációs link lejárt" });
    return;
  }

  await db
    .update(szakmesterUsersTable)
    .set({ isVerified: true, verifyToken: null, verifyTokenExpiry: null })
    .where(eq(szakmesterUsersTable.id, user.id));

  res.json({ ok: true, message: "E-mail sikeresen megerősítve" });
});

// POST /api/szakmester/auth/logout
router.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

// GET /api/szakmester/auth/me
router.get("/me", async (req: Request, res: Response) => {
  const session = req.session as { szakmesterUserId?: number };
  if (!session.szakmesterUserId) {
    res.status(401).json({ error: "Nincs bejelentkezve" });
    return;
  }
  const [user] = await db
    .select({
      id: szakmesterUsersTable.id,
      email: szakmesterUsersTable.email,
      role: szakmesterUsersTable.role,
      firstName: szakmesterUsersTable.firstName,
      lastName: szakmesterUsersTable.lastName,
      isVerified: szakmesterUsersTable.isVerified,
    })
    .from(szakmesterUsersTable)
    .where(eq(szakmesterUsersTable.id, session.szakmesterUserId));

  if (!user) {
    res.status(401).json({ error: "Felhasználó nem található" });
    return;
  }
  res.json(user);
});

export default router;
