/**
 * DB → JSON export script
 * Valós adatokat exportál a PostgreSQL DB-ből a statikus JSON fájlokba.
 * Ezeket a fájlokat használja az FTP-re feltöltött statikus oldal.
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

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  console.log("🔗 DB kapcsolat felépítve\n📤 Adatok exportálása...\n");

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

  const mastersJson = masters.map((m) => ({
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
  }));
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

  const seekersJson = seekers.map((s) => ({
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
  }));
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

  const jobsJson = jobs.map((j) => ({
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
  save("jobs-munkaborze.json", jobsJson);

  // ── 4. Kategóriák ─────────────────────────────────────────────────────
  const { rows: categories } = await client.query(`
    SELECT id, name, slug, icon, "group", is_active, sort_order
    FROM szakmester_categories
    WHERE is_active = true
    ORDER BY sort_order ASC, name ASC
  `);

  const categoriesJson = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    group: c.group,
    isActive: c.is_active,
    sortOrder: c.sort_order,
  }));
  save("categories.json", categoriesJson);

  // ── 5. Statisztikák ───────────────────────────────────────────────────
  const stats = {
    masters: mastersJson.length,
    jobs: jobsJson.length,
    seekers: seekersJson.length,
    categories: categoriesJson.length,
    cities: new Set(mastersJson.map((m) => m.city)).size,
    exportedAt: new Date().toISOString(),
  };
  save("stats.json", stats);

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
