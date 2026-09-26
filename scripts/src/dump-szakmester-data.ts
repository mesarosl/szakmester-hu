/**
 * DB → JSON export script
 * Valós adatokat exportál a PostgreSQL DB-ből a statikus JSON fájlokba.
 * A Loopia PHP admin által jóváhagyott adatokat is bevonja (merge).
 *
 * Futtatás: pnpm --filter @workspace/scripts run dump:data
 */
import pg from "pg";
import { writeFileSync, mkdirSync } from "fs";
import path from "path";

const { Client } = pg;

const DATA_DIR = path.resolve(
  import.meta.dirname,
  "../../artifacts/szakmester/public/data"
);

function save(filename: string, data: unknown) {
  mkdirSync(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, filename);
  writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  const count = Array.isArray(data) ? data.length : "?";
  console.log(`  ✅ ${filename} — ${count} rekord`);
}

/** Loopia PHP-admin által jóváhagyott adatok letöltése */
async function fetchApproved(type: "masters" | "workers" | "jobs"): Promise<unknown[]> {
  const url = `https://www.szakmester.hu/php/approved-data.php?key=szak2024&type=${type}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      if (type === "jobs") throw new Error(`Loopia approved jobs unavailable (${res.status}); refusing to omit approved PHP jobs`);
      return [];
    }
    const data = await res.json() as unknown;
    return Array.isArray(data) ? data : [];
  } catch {
    if (type === "jobs") throw new Error("Loopia approved jobs unavailable; refusing to omit approved PHP jobs");
    console.log(`  ⚠️  Loopia ${type} lekérés sikertelen (offline?), kihagyva.`);
    return [];
  }
}

/** Loopia site-settings.json letöltése (social linkek, kapcsolati adatok) */
async function fetchSiteSettings(): Promise<Record<string, unknown> | null> {
  const url = `https://www.szakmester.hu/data/site-settings.json`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json() as unknown;
    return data && typeof data === "object" ? data as Record<string, unknown> : null;
  } catch {
    console.log(`  ⚠️  site-settings.json lekérés sikertelen (offline?), kihagyva.`);
    return null;
  }
}

/** Loopia category-pages.json letöltése (PHP-admin által szerkesztett verzió megőrzése) */
async function fetchCategoryPages(): Promise<unknown[] | null> {
  const url = `https://www.szakmester.hu/data/category-pages.json`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json() as unknown;
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

/** In FTP deploy mode, keep the categories edited in the live PHP admin. */
async function fetchLiveCategories(): Promise<Record<string, unknown>[]> {
  const res = await fetch("https://www.szakmester.hu/data/categories.json", {
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Loopia categories unavailable (${res.status}); refusing to overwrite admin changes`);
  const data = await res.json() as unknown;
  if (!Array.isArray(data) || data.length === 0 ||
      data.some((item) =>
        !item || typeof item !== "object" ||
        typeof item.name !== "string" || typeof item.slug !== "string" ||
        !["haz", "auto", "egyeb"].includes(item.group)
      )) {
    throw new Error("Loopia categories invalid; refusing to overwrite admin changes");
  }
  return data as Record<string, unknown>[];
}

/**
 * Admin által kézzel szerkesztett mester overrides letöltése.
 * admin-data/masters-overrides.json — deploy NEM írja felül (protected)
 * Kulcs = mester id (string), érték = {facebook, instagram, tiktok, youtube, whatsapp, viber, website, phone, email}
 */
async function fetchMasterOverrides(): Promise<Record<string, Record<string, string>>> {
  const url = `https://www.szakmester.hu/php/master-overrides.php?key=szak2024`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return {};
    const data = await res.json() as unknown;
    return data && typeof data === "object" && !Array.isArray(data)
      ? data as Record<string, Record<string, string>>
      : {};
  } catch {
    console.log(`  ⚠️  masters-overrides lekérés sikertelen (offline?), kihagyva.`);
    return {};
  }
}

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  console.log("🔗 DB kapcsolat felépítve\n📤 Adatok exportálása...\n");

  // Overrides előre letöltve (async, párhuzamosan fut a DB lekéréssel)
  const overridesPromise = fetchMasterOverrides();

  // ── 1. Mesterek ────────────────────────────────────────────────────────
  const { rows: masters } = await client.query(`
    SELECT
      id, name, category, city, county,
      zip_code, phone, email, description,
      image, views, likes,
      facebook, instagram, tiktok, youtube, website,
      whatsapp, viber, package_days, package_start, package_end,
      is_approved, highlight_color, daily_views, daily_views_date, created_at
    FROM szakmester_masters
    WHERE is_approved = true
    ORDER BY views DESC, created_at DESC
  `);

  const mastersJson = (masters as Record<string, unknown>[]).map((m) => ({
    id: m.id,
    name: m.name,
    category: m.category,
    city: m.city,
    county: m.county,
    zipCode: m.zip_code ?? null,
    phone: m.phone ?? null,
    email: m.email ?? null,
    description: m.description,
    image: m.image ?? null,
    views: m.views ?? 0,
    likes: m.likes ?? 0,
    rating: (4.5 + Math.random() * 0.5).toFixed(1),
    facebook: m.facebook ?? null,
    instagram: m.instagram ?? null,
    tiktok: m.tiktok ?? null,
    youtube: m.youtube ?? null,
    website: m.website ?? null,
    whatsapp: m.whatsapp ?? null,
    viber: m.viber ?? null,
    packageDays: m.package_days ?? 60,
    packageStart: m.package_start ?? null,
    packageEnd: m.package_end ?? null,
    highlightColor: m.highlight_color ?? null,
    dailyViews: m.daily_views ?? 0,
    dailyViewsDate: m.daily_views_date ?? null,
    createdAt: m.created_at,
    source: "db",
  }));

  // PHP-admin jóváhagyott mesterek merge-elése
  const approvedMasters = await fetchApproved("masters") as Array<Record<string, unknown>>;
  const mastersList = mastersJson as Array<Record<string, unknown>>;
  const dbEmails = new Set(mastersList.map((m) => m.email as string | null).filter(Boolean));
  const dbNames  = new Set(mastersList.map((m) => (m.name as string).toLowerCase()));
  let phpMasterCount = 0;
  let maxId = mastersList.reduce((mx: number, m) => Math.max(mx, m.id as number), 0);

  for (const am of approvedMasters) {
    const email = am.email as string | null;
    const name  = (am.name as string ?? "").toLowerCase();
    // Skip ha már benne van a DB-ben (email vagy név egyezés)
    if (email && dbEmails.has(email)) continue;
    if (name && dbNames.has(name)) continue;
    maxId++;
    mastersList.push({
      id: maxId,
      name: am.name as string ?? "",
      category: am.category as string ?? "",
      city: am.city as string ?? "",
      county: am.county as string ?? "",
      zipCode: (am.zipCode as string) ?? null,
      publicStreet: (am.publicStreet as string) ?? null,
      phone: (am.phone as string) ?? null,
      email: (am.email as string) ?? null,
      description: am.description as string ?? "",
      image: (am.image as string) ?? null,
      views: 0,
      likes: 0,
      rating: "5.0",
      facebook: (am.facebook as string) ?? null,
      instagram: (am.instagram as string) ?? null,
      tiktok: (am.tiktok as string) ?? null,
      youtube: (am.youtube as string) ?? null,
      website: (am.website as string) ?? null,
      whatsapp: (am.whatsapp as string) ?? null,
      viber: (am.viber as string) ?? null,
      packageDays: 60,
      packageStart: null,
      packageEnd: null,
      highlightColor: null,
      dailyViews: 0,
      dailyViewsDate: null,
      createdAt: am.createdAt as string ?? new Date().toISOString(),
      source: "php-admin",
    });
    dbEmails.add(email ?? "");
    dbNames.add(name);
    phpMasterCount++;
  }

  if (phpMasterCount > 0) {
    console.log(`  ➕ ${phpMasterCount} PHP-admin mester hozzáadva`);
  }

  // ── Admin overrides alkalmazása (social linkek, elérhetőségek) ──────
  const overrides = await overridesPromise;
  const overrideCount = Object.keys(overrides).length;
  if (overrideCount > 0) {
    let applied = 0;
    for (const m of mastersList) {
      const ov = overrides[String(m.id)];
      if (!ov) continue;
      const fields: Array<keyof typeof ov> = ["facebook","instagram","tiktok","youtube","whatsapp","viber","website","phone","email","publicStreet"];
      for (const f of fields) {
        if (ov[f] !== undefined) (m as Record<string, unknown>)[f] = ov[f] || null;
      }
      applied++;
    }
    console.log(`  🔧 ${applied} mester admin-override alkalmazva (${overrideCount} override a fájlban)`);
  } else {
    console.log(`  ℹ️  Nincs masters-override (admin-data/masters-overrides.json üres vagy nem elérhető)`);
  }

  save("masters.json", mastersJson);

  // ── 2. Munkát keresők ──────────────────────────────────────────────────
  const { rows: seekers } = await client.query(`
    SELECT
      id, name, county, city, birth_year,
      specialty, work_history, work_type,
      phone, email, whatsapp, viber,
      contact_preference, bio,
      available_from, available_to,
      likes, is_approved, created_at
    FROM szakmester_job_seekers
    WHERE is_approved = true
    ORDER BY created_at DESC
  `);

  const seekersJson = (seekers as Record<string, unknown>[]).map((s) => ({
    id: s.id,
    name: s.name,
    county: s.county,
    city: s.city,
    birthYear: s.birth_year,
    specialty: s.specialty,
    workHistory: s.work_history,
    workType: s.work_type ?? "full",
    phone: s.phone ?? null,
    email: s.email ?? null,
    whatsapp: s.whatsapp ?? null,
    viber: s.viber ?? null,
    contactPreference: s.contact_preference ?? "phone",
    bio: s.bio ?? null,
    availableFrom: s.available_from ?? null,
    availableTo: s.available_to ?? null,
    likes: s.likes ?? 0,
    createdAt: s.created_at,
    source: "db" as const,
  }));

  // PHP-admin jóváhagyott munkakeresők merge-elése
  const approvedWorkers = await fetchApproved("workers") as Array<Record<string, unknown>>;
  const seekersList = seekersJson as Array<Record<string, unknown>>;
  const dbWorkerEmails = new Set(seekersList.map((s) => s.email as string | null).filter(Boolean));
  let phpWorkerCount = 0;
  let maxWorkerId = seekersList.reduce((mx: number, s) => Math.max(mx, s.id as number), 0);

  for (const aw of approvedWorkers) {
    const email = aw.email as string | null;
    if (email && dbWorkerEmails.has(email)) continue;
    maxWorkerId++;
    seekersList.push({
      id: maxWorkerId,
      name: aw.name as string ?? "",
      county: aw.county as string ?? "",
      city: aw.city as string ?? "",
      birthYear: aw.birthYear as number ?? 1990,
      specialty: aw.specialty as string ?? "",
      workHistory: aw.workHistory as string ?? "",
      workType: aw.workType as string ?? "full",
      phone: (aw.phone as string) ?? null,
      email: (aw.email as string) ?? null,
      whatsapp: (aw.whatsapp as string) ?? null,
      viber: (aw.viber as string) ?? null,
      contactPreference: "phone",
      bio: null,
      availableFrom: null,
      availableTo: null,
      likes: 0,
      createdAt: aw.createdAt as string ?? new Date().toISOString(),
      source: "php-admin",
    });
    dbWorkerEmails.add(email ?? "");
    phpWorkerCount++;
  }

  if (phpWorkerCount > 0) {
    console.log(`  ➕ ${phpWorkerCount} PHP-admin munkakereső hozzáadva`);
  }
  save("jobs.json", seekersJson);

  // ── 3. Munkabörze hirdetések ───────────────────────────────────────────
  const { rows: jobs } = await client.query(`
    SELECT
      id, title, description, category,
      city, county, zip_code,
      start_date, deadline,
      poster_name, phone, email,
      whatsapp_phone, viber_phone,
      images, approved_at, created_at
    FROM szakmester_jobs
    WHERE deleted_at IS NULL
    ORDER BY created_at DESC
  `);

  const jobsJson = (jobs as Record<string, unknown>[]).map((j) => ({
    id: j.id,
    title: j.title,
    description: j.description,
    category: j.category,
    city: j.city,
    county: j.county,
    zipCode: j.zip_code ?? null,
    startDate: j.start_date,
    deadline: j.deadline,
    posterName: j.poster_name,
    phone: j.phone ?? null,
    email: j.email ?? null,
    whatsappPhone: j.whatsapp_phone ?? null,
    viberPhone: j.viber_phone ?? null,
    images: j.images ?? [],
    approvedAt: j.approved_at,
    createdAt: j.created_at,
  }));
  // A Loopia adminban jóváhagyott hirdetések admin-data/-ban maradnak,
  // ezért deploy előtt ezeket vissza kell merge-elni a publikus exportba.
  const approvedPhpJobs = await fetchApproved("jobs") as Array<Record<string, unknown>>;
  const jobsList = jobsJson as Array<Record<string, unknown>>;
  const knownJobIds = new Set(jobsList.map((j) => String(j.id)));
  let phpJobCount = 0;
  let nextPhpJobId = Math.max(
    1_000_000_000,
    ...jobsList.map((j) => Number(j.id) + 1).filter(Number.isFinite),
  );
  for (const job of approvedPhpJobs) {
    const sourceId = String(job.id ?? "");
    if (sourceId && knownJobIds.has(sourceId)) continue;
    const id = Number(job.id);
    const publicJob = {
      ...job,
      id: Number.isSafeInteger(id) && id > 0 ? id : nextPhpJobId++,
      title: String(job.title ?? ""),
      description: String(job.description ?? ""),
      category: String(job.category ?? ""),
      city: String(job.city ?? ""),
      county: String(job.county ?? ""),
      startDate: job.startDate ?? null,
      deadline: job.deadline ?? null,
      posterName: String(job.posterName ?? ""),
      phone: job.phone ?? null,
      email: job.email ?? null,
      images: Array.isArray(job.images) ? job.images : [],
      approved: true,
      source: "php-admin",
    };
    jobsList.push(publicJob);
    if (sourceId) knownJobIds.add(sourceId);
    phpJobCount++;
  }
  if (phpJobCount > 0) console.log(`  ➕ ${phpJobCount} Loopia-admin munkabörze hirdetés hozzáadva`);
  save("jobs-munkaborze.json", jobsList);

  // ── 4. Kategóriák ─────────────────────────────────────────────────────
  const { rows: categories } = await client.query(`
    SELECT id, name, slug, icon, "group", is_active, sort_order
    FROM szakmester_categories
    WHERE is_active = true
    ORDER BY sort_order ASC, name ASC
  `);

  const categoriesJson = (categories as Record<string, unknown>[]).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    group: c.group,
    isActive: c.is_active,
    sortOrder: c.sort_order,
  }));
  if (process.env.PRESERVE_LOOPIA_CATEGORIES === "1") {
    const liveCategories = await fetchLiveCategories();
    save("categories.json", liveCategories);
    console.log(`  ✅ categories.json — Loopia-admin változatai megőrizve (${liveCategories.length})`);
  } else {
    save("categories.json", categoriesJson);
  }

  // ── 5. Kategória leírások (SEO oldalak) ──────────────────────────────────
  // Ha Loopián már van PHP-admin által szerkesztett verzió, azt tartja meg.
  // Ha nincs (első deploy), a DB-ből exportálja.
  const loopiaPages = await fetchCategoryPages();
  if (loopiaPages) {
    save("category-pages.json", loopiaPages);
    console.log(`  ✅ category-pages.json — Loopia verzió megőrizve (${loopiaPages.length} leírás)`);
  } else {
    const { rows: categoryPages } = await client.query(`
      SELECT
        id, slug, name, group_label, short_description,
        description, services_offered, avg_price,
        meta_title, meta_description, keywords, updated_at
      FROM szakmester_category_pages
      ORDER BY name ASC
    `);
    const categoryPagesJson = (categoryPages as Record<string, unknown>[]).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      groupLabel: p.group_label,
      shortDescription: p.short_description,
      description: p.description,
      servicesOffered: p.services_offered,
      avgPrice: p.avg_price,
      metaTitle: p.meta_title,
      metaDescription: p.meta_description,
      keywords: p.keywords,
      updatedAt: p.updated_at,
    }));
    save("category-pages.json", categoryPagesJson);
  }

  // ── 6. Statisztikák ───────────────────────────────────────────────────
  const stats = {
    masters: mastersJson.length,
    jobs: jobsJson.length,
    seekers: seekersJson.length,
    categories: categoriesJson.length,
    cities: new Set(mastersList.map((m) => m.city as string)).size,
    exportedAt: new Date().toISOString(),
  };
  save("stats.json", stats);

  // ── 6. Site beállítások megőrzése (social linkek stb.) ────────────────
  const siteSettings = await fetchSiteSettings();
  if (siteSettings) {
    save("site-settings.json", siteSettings);
    console.log(`  ✅ site-settings.json — megőrizve`);
  } else {
    console.log(`  ℹ️  site-settings.json — nem elérhető, kihagyva`);
  }

  await client.end();

  console.log("\n📊 Összesítés:");
  console.log(`   Mesterek:           ${stats.masters}`);
  console.log(`   Munkabörze hirdetés: ${stats.jobs}`);
  console.log(`   Munkát keresők:     ${stats.seekers}`);
  console.log(`   Kategóriák:         ${stats.categories}`);
  console.log(`   Városok:            ${stats.cities}`);
  console.log(`\n✅ Export kész: ${DATA_DIR}`);
}

main().catch((err) => {
  console.error("❌ Hiba:", err.message);
  process.exit(1);
});
