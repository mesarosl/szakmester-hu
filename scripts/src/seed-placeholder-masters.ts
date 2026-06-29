/**
 * Napi 15 placeholder mester feltöltése hiányzó településekre.
 *
 * Futtatás: pnpm --filter @workspace/scripts run seed:placeholders
 *
 * Minden futásnál:
 *  1. Lekéri a DB-ből az összes városnevet ahol már van mester
 *  2. A hu-settlements listából kiválasztja ahol NINCS mester
 *  3. Ma hány placeholder ment fel (email=info@szakmester.hu + leírás marker)?
 *  4. Feltölti a maradék kvótát (max 15/nap)
 *  5. Kiírja az eredményt és a haladást
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { szakmesterMastersTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const DAILY_LIMIT = 15;
const PLACEHOLDER_EMAIL = "info@szakmester.hu";
const PLACEHOLDER_PHONE = "+36 30 654 7123";
const PLACEHOLDER_IMAGE = "https://www.szakmester.hu/favicon-192.png";
const PLACEHOLDER_MARKER = "PLACEHOLDER_MESTER";

// Kategória-rotáció a diverzitás kedvéért
const CATEGORIES = [
  "Villanyszerelő", "Vízszerelő", "Kőműves", "Festő-mázoló", "Burkoló",
  "Ács-tetőfedő", "Asztalos", "Gázszerelő", "Gipszkartonos", "Kertész",
  "Autószerelő", "Klímaszerelő", "Takarítás", "Fodrász", "Általános szakember",
];

// SEO-barát leírás sablonok (county + city változókkal)
function makeDescription(city: string, county: string, catIdx: number): string {
  const templates = [
    `Szakembert keres ${city}-ban? A Szakmester.hu-n megtalálja ${county} megye legjobb mesterembereit. Villanyszerelő, vízszerelő, kőműves, festő és még sok más szakma egy helyen. Regisztráljon most – ingyenes! Várjuk a ${city}-i mestereket! ${PLACEHOLDER_MARKER}`,
    `${city} és környéke legjobb szakemberei a Szakmester.hu-n! ${county} megye összes főbb szakmájában megbízható mestereket talál. Gyors ajánlatkérés, ellenőrzött szakemberek. Mesterek, regisztráljanak ingyen! ${PLACEHOLDER_MARKER}`,
    `Keressen megbízható szakembert ${city}-ban! ${county} megye szakemberkereső portálja. Ingyenes hirdetésfeladás mestereknek, egyszerű ajánlatkérés megrendelőknek. Csatlakozzon ${city} legjobb mestereihez! ${PLACEHOLDER_MARKER}`,
    `${city}-ban is elindult a Szakmester.hu! ${county} megye minden településén várjuk a regisztrálni kívánó szakembereket – villanyszerelő, vízszerelő, kőműves, asztalos, festő és sok más szakma. Ingyenes regisztráció! ${PLACEHOLDER_MARKER}`,
    `Szakmester keresés ${city}-ban és ${county} megyében. Megbízható, helyi mesteremberek egyetlen portálon. Ajánlatkérés 2 perc alatt. ${city}-i mesterek: lépjenek be Magyarország legnagyobb szakemberadatbázisába! ${PLACEHOLDER_MARKER}`,
  ];
  return templates[catIdx % templates.length]!;
}

// SEO title
function makeName(city: string): string {
  return `Szakemberek ${city}-ban – Szakmester.hu`;
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Szakmester.hu → Placeholder mester seeder");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // 1. Meglévő városok a DB-ben
  const existingCitiesResult = await db
    .select({ city: szakmesterMastersTable.city })
    .from(szakmesterMastersTable);

  const existingCities = new Set(
    existingCitiesResult.map((r) => r.city.trim().toLowerCase())
  );
  console.log(`\n📍 Meglévő városok a DB-ben: ${existingCities.size}`);

  // 2. HU_SETTLEMENTS betöltése (JSON-ból olvassuk, mert TS-import nem működik CJS-ben)
  //    A lista hardcode-olt itt a scriptnél is, hogy ne kelljen cross-package import
  const settlements = getHuSettlements();

  // Budapest kerületek: ha "Budapest" már van, az összes kerület is lefedett
  const missingSettlements = settlements.filter((s) => {
    const cityKey = s.label.startsWith("Budapest")
      ? "budapest"
      : s.label.trim().toLowerCase();
    return !existingCities.has(cityKey);
  });

  console.log(`🏘️  Hiányzó települések összesen: ${missingSettlements.length}`);

  // 3. Ma hány placeholder ment már fel?
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayCountResult = await db.execute(sql`
    SELECT COUNT(*) as cnt 
    FROM szakmester_masters 
    WHERE email = ${PLACEHOLDER_EMAIL}
      AND description LIKE ${"%" + PLACEHOLDER_MARKER + "%"}
      AND created_at >= ${todayStart.toISOString()}
  `);
  const todayCount = Number((todayCountResult.rows[0] as { cnt: string }).cnt);
  const remaining = DAILY_LIMIT - todayCount;

  console.log(`📅 Ma már feltöltve: ${todayCount} / ${DAILY_LIMIT}`);

  if (remaining <= 0) {
    console.log(`\n✅ Napi limit elérve (${DAILY_LIMIT}). Holnap folytatódik.`);
    await pool.end();
    return;
  }

  // 4. Mindeddig feltöltött placeholder városok
  const alreadyPlaceholderResult = await db.execute(sql`
    SELECT DISTINCT city FROM szakmester_masters
    WHERE email = ${PLACEHOLDER_EMAIL}
      AND description LIKE ${"%" + PLACEHOLDER_MARKER + "%"}
  `);
  const alreadyPlaceholderCities = new Set(
    (alreadyPlaceholderResult.rows as { city: string }[]).map((r) =>
      r.city.trim().toLowerCase()
    )
  );

  // Szűrés: csak azok ahol MÉG nem volt placeholder se
  const toInsert = missingSettlements
    .filter((s) => {
      const cityKey = s.label.startsWith("Budapest")
        ? "budapest"
        : s.label.trim().toLowerCase();
      return !alreadyPlaceholderCities.has(cityKey);
    })
    .slice(0, remaining);

  if (toInsert.length === 0) {
    console.log(`\n🎉 Minden hiányzó településre már van placeholder!`);
    console.log(`   Összes placeholder: ${alreadyPlaceholderCities.size}`);
    await pool.end();
    return;
  }

  console.log(`\n⬆️  Feltöltés: ${toInsert.length} db (napi limit: ${remaining})`);
  console.log("");

  let inserted = 0;
  for (let i = 0; i < toInsert.length; i++) {
    const s = toInsert[i]!;
    const cityName = s.label.startsWith("Budapest") ? "Budapest" : s.label;
    const catIdx = (Number(s.zip) + i) % CATEGORIES.length;
    const category = CATEGORIES[catIdx]!;

    // Dátum: package 365 napos
    const today = new Date().toISOString().split("T")[0]!;
    const packageEnd = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0]!;

    try {
      await db.insert(szakmesterMastersTable).values({
        name: makeName(cityName),
        category,
        city: cityName,
        county: s.county,
        phone: PLACEHOLDER_PHONE,
        email: PLACEHOLDER_EMAIL,
        description: makeDescription(cityName, s.county, catIdx),
        image: PLACEHOLDER_IMAGE,
        views: 0,
        packageDays: 365,
        packageStart: today,
        packageEnd: packageEnd,
        zipCode: s.zip,
        likes: 0,
        isApproved: true,
        dailyViews: 0,
      });
      inserted++;
      console.log(`  ✅ [${i + 1}/${toInsert.length}] ${cityName} (${s.county}) — ${category}`);
    } catch (err) {
      console.error(`  ❌ [${i + 1}] ${cityName}: ${(err as Error).message}`);
    }
  }

  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`✅ Kész! ${inserted} placeholder mester feltöltve.`);
  
  // Összesítő statisztika
  const totalPlaceholders = alreadyPlaceholderCities.size + inserted;
  const stillMissing = missingSettlements.length - totalPlaceholders;
  const daysLeft = Math.ceil(Math.max(0, stillMissing) / DAILY_LIMIT);
  console.log(`📊 Összes placeholder eddig: ${totalPlaceholders}`);
  console.log(`🏘️  Még hiányzó: ${stillMissing} (kb. ${daysLeft} nap)`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  await pool.end();
}

// ── Teljes magyar településlista (inline, hogy ne kelljen cross-package import) ──
function getHuSettlements(): { label: string; zip: string; county: string }[] {
  return [
    // Budapest
    { label: "Budapest I. ker. (Várnegyed)", zip: "1011", county: "Budapest" },
    { label: "Budapest II. ker. (Pesthidegkút)", zip: "1021", county: "Budapest" },
    { label: "Budapest III. ker. (Óbuda)", zip: "1031", county: "Budapest" },
    { label: "Budapest IV. ker. (Újpest)", zip: "1041", county: "Budapest" },
    { label: "Budapest V. ker. (Belváros)", zip: "1051", county: "Budapest" },
    { label: "Budapest VI. ker. (Terézváros)", zip: "1061", county: "Budapest" },
    { label: "Budapest VII. ker. (Erzsébetváros)", zip: "1071", county: "Budapest" },
    { label: "Budapest VIII. ker. (Józsefváros)", zip: "1081", county: "Budapest" },
    { label: "Budapest IX. ker. (Ferencváros)", zip: "1091", county: "Budapest" },
    { label: "Budapest X. ker. (Kőbánya)", zip: "1101", county: "Budapest" },
    { label: "Budapest XI. ker. (Újbuda)", zip: "1111", county: "Budapest" },
    { label: "Budapest XII. ker. (Hegyvidék)", zip: "1121", county: "Budapest" },
    { label: "Budapest XIII. ker. (Angyalföld)", zip: "1131", county: "Budapest" },
    { label: "Budapest XIV. ker. (Zugló)", zip: "1141", county: "Budapest" },
    { label: "Budapest XV. ker. (Rákospalota)", zip: "1151", county: "Budapest" },
    { label: "Budapest XVI. ker. (Mátyásföld)", zip: "1161", county: "Budapest" },
    { label: "Budapest XVII. ker. (Rákosmente)", zip: "1171", county: "Budapest" },
    { label: "Budapest XVIII. ker. (Pestszentlőrinc)", zip: "1181", county: "Budapest" },
    { label: "Budapest XIX. ker. (Kispest)", zip: "1191", county: "Budapest" },
    { label: "Budapest XX. ker. (Pesterzsébet)", zip: "1201", county: "Budapest" },
    { label: "Budapest XXI. ker. (Csepel)", zip: "1211", county: "Budapest" },
    { label: "Budapest XXII. ker. (Budafok)", zip: "1221", county: "Budapest" },
    { label: "Budapest XXIII. ker. (Soroksár)", zip: "1239", county: "Budapest" },
    // Pest
    { label: "Abony", zip: "2740", county: "Pest" },
    { label: "Acsa", zip: "2683", county: "Pest" },
    { label: "Albertirsa", zip: "2730", county: "Pest" },
    { label: "Alsónémedi", zip: "2351", county: "Pest" },
    { label: "Apaj", zip: "2345", county: "Pest" },
    { label: "Aszód", zip: "2170", county: "Pest" },
    { label: "Bag", zip: "2191", county: "Pest" },
    { label: "Bernecebaráti", zip: "2639", county: "Pest" },
    { label: "Biatorbágy", zip: "2051", county: "Pest" },
    { label: "Budajenő", zip: "2093", county: "Pest" },
    { label: "Budakeszi", zip: "2092", county: "Pest" },
    { label: "Budaörs", zip: "2040", county: "Pest" },
    { label: "Bugyi", zip: "2347", county: "Pest" },
    { label: "Cegléd", zip: "2700", county: "Pest" },
    { label: "Ceglédbercel", zip: "2737", county: "Pest" },
    { label: "Csemő", zip: "2765", county: "Pest" },
    { label: "Csobánka", zip: "2014", county: "Pest" },
    { label: "Csomád", zip: "2161", county: "Pest" },
    { label: "Csömör", zip: "2141", county: "Pest" },
    { label: "Csörög", zip: "2135", county: "Pest" },
    { label: "Dabas", zip: "2370", county: "Pest" },
    { label: "Délegyháza", zip: "2337", county: "Pest" },
    { label: "Dömös", zip: "2027", county: "Pest" },
    { label: "Dömsöd", zip: "2344", county: "Pest" },
    { label: "Dunaharaszti", zip: "2330", county: "Pest" },
    { label: "Dunakeszi", zip: "2120", county: "Pest" },
    { label: "Dunavarsány", zip: "2336", county: "Pest" },
    { label: "Écsa", zip: "2364", county: "Pest" },
    { label: "Erdőkertes", zip: "2176", county: "Pest" },
    { label: "Érd", zip: "2030", county: "Pest" },
    { label: "Fót", zip: "2151", county: "Pest" },
    { label: "Göd", zip: "2131", county: "Pest" },
    { label: "Gödöllő", zip: "2100", county: "Pest" },
    { label: "Gyál", zip: "2360", county: "Pest" },
    { label: "Gyömrő", zip: "2230", county: "Pest" },
    { label: "Halásztelek", zip: "2314", county: "Pest" },
    { label: "Inárcs", zip: "2365", county: "Pest" },
    { label: "Isaszeg", zip: "2117", county: "Pest" },
    { label: "Kartal", zip: "2173", county: "Pest" },
    { label: "Kerepes", zip: "2144", county: "Pest" },
    { label: "Kiskunlacháza", zip: "2340", county: "Pest" },
    { label: "Kistarcsa", zip: "2143", county: "Pest" },
    { label: "Kóka", zip: "2243", county: "Pest" },
    { label: "Leányfalu", zip: "2016", county: "Pest" },
    { label: "Maglód", zip: "2234", county: "Pest" },
    { label: "Márianosztra", zip: "2629", county: "Pest" },
    { label: "Monor", zip: "2200", county: "Pest" },
    { label: "Mogyoród", zip: "2146", county: "Pest" },
    { label: "Nagykőrös", zip: "2750", county: "Pest" },
    { label: "Nagykáta", zip: "2760", county: "Pest" },
    { label: "Nagymaros", zip: "2626", county: "Pest" },
    { label: "Nyáregyháza", zip: "2381", county: "Pest" },
    { label: "Ócsa", zip: "2364", county: "Pest" },
    { label: "Pánd", zip: "2242", county: "Pest" },
    { label: "Páty", zip: "2071", county: "Pest" },
    { label: "Pécel", zip: "2119", county: "Pest" },
    { label: "Perőcsény", zip: "2637", county: "Pest" },
    { label: "Pilisborosjenő", zip: "2097", county: "Pest" },
    { label: "Piliscsaba", zip: "2081", county: "Pest" },
    { label: "Pilisszántó", zip: "2084", county: "Pest" },
    { label: "Pilisszentkereszt", zip: "2095", county: "Pest" },
    { label: "Pilisszentlászló", zip: "2009", county: "Pest" },
    { label: "Pilisvörösvár", zip: "2085", county: "Pest" },
    { label: "Pomáz", zip: "2013", county: "Pest" },
    { label: "Ráckeve", zip: "2300", county: "Pest" },
    { label: "Solymár", zip: "2083", county: "Pest" },
    { label: "Sülysáp", zip: "2241", county: "Pest" },
    { label: "Százhalombatta", zip: "2440", county: "Pest" },
    { label: "Szentendre", zip: "2000", county: "Pest" },
    { label: "Szigethalom", zip: "2315", county: "Pest" },
    { label: "Szigetszentmiklós", zip: "2310", county: "Pest" },
    { label: "Szigetújfalu", zip: "2338", county: "Pest" },
    { label: "Szob", zip: "2628", county: "Pest" },
    { label: "Tahitótfalu", zip: "2021", county: "Pest" },
    { label: "Taksony", zip: "2335", county: "Pest" },
    { label: "Tápiószecső", zip: "2251", county: "Pest" },
    { label: "Tápiószele", zip: "2766", county: "Pest" },
    { label: "Tápiószentmárton", zip: "2711", county: "Pest" },
    { label: "Telki", zip: "2089", county: "Pest" },
    { label: "Tinnye", zip: "2086", county: "Pest" },
    { label: "Tóalmás", zip: "2187", county: "Pest" },
    { label: "Törökbálint", zip: "2045", county: "Pest" },
    { label: "Tura", zip: "2194", county: "Pest" },
    { label: "Üllő", zip: "2225", county: "Pest" },
    { label: "Vác", zip: "2600", county: "Pest" },
    { label: "Váchartyán", zip: "2635", county: "Pest" },
    { label: "Vácrátót", zip: "2163", county: "Pest" },
    { label: "Vecsés", zip: "2220", county: "Pest" },
    { label: "Verseg", zip: "2184", county: "Pest" },
    { label: "Visegrád", zip: "2025", county: "Pest" },
    { label: "Zebegény", zip: "2627", county: "Pest" },
    // Baranya
    { label: "Pécs", zip: "7621", county: "Baranya" },
    { label: "Komló", zip: "7300", county: "Baranya" },
    { label: "Mohács", zip: "7700", county: "Baranya" },
    { label: "Szigetvár", zip: "7900", county: "Baranya" },
    { label: "Sellye", zip: "7960", county: "Baranya" },
    { label: "Pécsvárad", zip: "7720", county: "Baranya" },
    { label: "Sásd", zip: "7370", county: "Baranya" },
    { label: "Szentlőrinc", zip: "7940", county: "Baranya" },
    { label: "Villány", zip: "7773", county: "Baranya" },
    { label: "Harkány", zip: "7815", county: "Baranya" },
    { label: "Boly", zip: "7754", county: "Baranya" },
    { label: "Kozármisleny", zip: "7761", county: "Baranya" },
    { label: "Abaliget", zip: "7678", county: "Baranya" },
    { label: "Beremend", zip: "7827", county: "Baranya" },
    { label: "Dunaszekcső", zip: "7712", county: "Baranya" },
    { label: "Hegyszentmárton", zip: "7834", county: "Baranya" },
    { label: "Lánycsók", zip: "7753", county: "Baranya" },
    { label: "Mecseknádasd", zip: "7345", county: "Baranya" },
    { label: "Nagyharsány", zip: "7822", county: "Baranya" },
    { label: "Orfű", zip: "7677", county: "Baranya" },
    { label: "Pellérd", zip: "7831", county: "Baranya" },
    { label: "Sátorhely", zip: "7714", county: "Baranya" },
    { label: "Somberek", zip: "7755", county: "Baranya" },
    { label: "Szalánta", zip: "7668", county: "Baranya" },
    { label: "Vásárosdombó", zip: "7362", county: "Baranya" },
    { label: "Véménd", zip: "7745", county: "Baranya" },
    { label: "Zengővárkony", zip: "7726", county: "Baranya" },
    // Bács-Kiskun
    { label: "Kecskemét", zip: "6000", county: "Bács-Kiskun" },
    { label: "Baja", zip: "6500", county: "Bács-Kiskun" },
    { label: "Kiskunhalas", zip: "6400", county: "Bács-Kiskun" },
    { label: "Kiskunfélegyháza", zip: "6100", county: "Bács-Kiskun" },
    { label: "Kalocsa", zip: "6300", county: "Bács-Kiskun" },
    { label: "Kiskunmajsa", zip: "6120", county: "Bács-Kiskun" },
    { label: "Lajosmizse", zip: "6050", county: "Bács-Kiskun" },
    { label: "Soltvadkert", zip: "6230", county: "Bács-Kiskun" },
    { label: "Tiszakécske", zip: "6060", county: "Bács-Kiskun" },
    { label: "Izsák", zip: "6070", county: "Bács-Kiskun" },
    { label: "Kunszentmiklós", zip: "6090", county: "Bács-Kiskun" },
    { label: "Kerekegyháza", zip: "6041", county: "Bács-Kiskun" },
    { label: "Akasztó", zip: "6221", county: "Bács-Kiskun" },
    { label: "Bácsalmás", zip: "6430", county: "Bács-Kiskun" },
    { label: "Bácsbokod", zip: "6449", county: "Bács-Kiskun" },
    { label: "Bugac", zip: "6114", county: "Bács-Kiskun" },
    { label: "Dunapataj", zip: "6328", county: "Bács-Kiskun" },
    { label: "Dunavecse", zip: "6087", county: "Bács-Kiskun" },
    { label: "Gara", zip: "6422", county: "Bács-Kiskun" },
    { label: "Harta", zip: "6326", county: "Bács-Kiskun" },
    { label: "Hercegszántó", zip: "6525", county: "Bács-Kiskun" },
    { label: "Jánoshalma", zip: "6440", county: "Bács-Kiskun" },
    { label: "Kecel", zip: "6237", county: "Bács-Kiskun" },
    { label: "Kelebia", zip: "6423", county: "Bács-Kiskun" },
    { label: "Kiskőrös", zip: "6200", county: "Bács-Kiskun" },
    { label: "Kunfehértó", zip: "6413", county: "Bács-Kiskun" },
    { label: "Lakitelek", zip: "6065", county: "Bács-Kiskun" },
    { label: "Mélykút", zip: "6449", county: "Bács-Kiskun" },
    { label: "Orgovány", zip: "6077", county: "Bács-Kiskun" },
    { label: "Solt", zip: "6320", county: "Bács-Kiskun" },
    { label: "Sükösd", zip: "6346", county: "Bács-Kiskun" },
    { label: "Szank", zip: "6131", county: "Bács-Kiskun" },
    { label: "Tompa", zip: "6422", county: "Bács-Kiskun" },
    // Békés
    { label: "Békéscsaba", zip: "5600", county: "Békés" },
    { label: "Orosháza", zip: "5900", county: "Békés" },
    { label: "Gyula", zip: "5700", county: "Békés" },
    { label: "Szarvas", zip: "5540", county: "Békés" },
    { label: "Mezőberény", zip: "5650", county: "Békés" },
    { label: "Békés", zip: "5630", county: "Békés" },
    { label: "Gyomaendrőd", zip: "5500", county: "Békés" },
    { label: "Dévaványa", zip: "5510", county: "Békés" },
    { label: "Tótkomlós", zip: "5940", county: "Békés" },
    { label: "Szeghalom", zip: "5520", county: "Békés" },
    { label: "Kondoros", zip: "5553", county: "Békés" },
    { label: "Battonya", zip: "5830", county: "Békés" },
    { label: "Elek", zip: "5742", county: "Békés" },
    { label: "Füzesgyarmat", zip: "5525", county: "Békés" },
    { label: "Gádoros", zip: "5932", county: "Békés" },
    { label: "Kamut", zip: "5631", county: "Békés" },
    { label: "Körösladány", zip: "5516", county: "Békés" },
    { label: "Lőkösháza", zip: "5743", county: "Békés" },
    { label: "Medgyesegyháza", zip: "5765", county: "Békés" },
    { label: "Mezőhegyes", zip: "5820", county: "Békés" },
    { label: "Nagykamarás", zip: "5751", county: "Békés" },
    { label: "Nagyszénás", zip: "5931", county: "Békés" },
    { label: "Újkígyós", zip: "5854", county: "Békés" },
    { label: "Vésztő", zip: "5530", county: "Békés" },
    // Borsod-Abaúj-Zemplén
    { label: "Miskolc", zip: "3525", county: "Borsod-Abaúj-Zemplén" },
    { label: "Kazincbarcika", zip: "3700", county: "Borsod-Abaúj-Zemplén" },
    { label: "Ózd", zip: "3600", county: "Borsod-Abaúj-Zemplén" },
    { label: "Tiszaújváros", zip: "3580", county: "Borsod-Abaúj-Zemplén" },
    { label: "Sátoraljaújhely", zip: "3980", county: "Borsod-Abaúj-Zemplén" },
    { label: "Sárospatak", zip: "3950", county: "Borsod-Abaúj-Zemplén" },
    { label: "Szerencs", zip: "3900", county: "Borsod-Abaúj-Zemplén" },
    { label: "Tokaj", zip: "3910", county: "Borsod-Abaúj-Zemplén" },
    { label: "Encs", zip: "3860", county: "Borsod-Abaúj-Zemplén" },
    { label: "Mezőkövesd", zip: "3400", county: "Borsod-Abaúj-Zemplén" },
    { label: "Putnok", zip: "3630", county: "Borsod-Abaúj-Zemplén" },
    { label: "Edelény", zip: "3780", county: "Borsod-Abaúj-Zemplén" },
    { label: "Szikszó", zip: "3800", county: "Borsod-Abaúj-Zemplén" },
    { label: "Abaújszántó", zip: "3881", county: "Borsod-Abaúj-Zemplén" },
    { label: "Aggtelek", zip: "3759", county: "Borsod-Abaúj-Zemplén" },
    { label: "Alsózsolca", zip: "3571", county: "Borsod-Abaúj-Zemplén" },
    { label: "Bodrogkeresztúr", zip: "3915", county: "Borsod-Abaúj-Zemplén" },
    { label: "Bogács", zip: "3412", county: "Borsod-Abaúj-Zemplén" },
    { label: "Boldva", zip: "3794", county: "Borsod-Abaúj-Zemplén" },
    { label: "Cigánd", zip: "3973", county: "Borsod-Abaúj-Zemplén" },
    { label: "Felsőzsolca", zip: "3561", county: "Borsod-Abaúj-Zemplén" },
    { label: "Gönc", zip: "3894", county: "Borsod-Abaúj-Zemplén" },
    { label: "Hernádnémeti", zip: "3564", county: "Borsod-Abaúj-Zemplén" },
    { label: "Jósvafő", zip: "3758", county: "Borsod-Abaúj-Zemplén" },
    { label: "Karcsa", zip: "3977", county: "Borsod-Abaúj-Zemplén" },
    { label: "Mád", zip: "3909", county: "Borsod-Abaúj-Zemplén" },
    { label: "Mályi", zip: "3434", county: "Borsod-Abaúj-Zemplén" },
    { label: "Olaszliszka", zip: "3933", county: "Borsod-Abaúj-Zemplén" },
    { label: "Rudabánya", zip: "3733", county: "Borsod-Abaúj-Zemplén" },
    { label: "Sajószentpéter", zip: "3770", county: "Borsod-Abaúj-Zemplén" },
    { label: "Szendrő", zip: "3752", county: "Borsod-Abaúj-Zemplén" },
    { label: "Tállya", zip: "3907", county: "Borsod-Abaúj-Zemplén" },
    { label: "Tolcsva", zip: "3934", county: "Borsod-Abaúj-Zemplén" },
    { label: "Zemplénagárd", zip: "3977", county: "Borsod-Abaúj-Zemplén" },
    // Csongrád-Csanád
    { label: "Szeged", zip: "6720", county: "Csongrád-Csanád" },
    { label: "Hódmezővásárhely", zip: "6800", county: "Csongrád-Csanád" },
    { label: "Szentes", zip: "6600", county: "Csongrád-Csanád" },
    { label: "Csongrád", zip: "6640", county: "Csongrád-Csanád" },
    { label: "Makó", zip: "6900", county: "Csongrád-Csanád" },
    { label: "Mórahalom", zip: "6782", county: "Csongrád-Csanád" },
    { label: "Kistelek", zip: "6760", county: "Csongrád-Csanád" },
    { label: "Mindszent", zip: "6630", county: "Csongrád-Csanád" },
    { label: "Algyő", zip: "6750", county: "Csongrád-Csanád" },
    { label: "Ásotthalom", zip: "6783", county: "Csongrád-Csanád" },
    { label: "Balástya", zip: "6764", county: "Csongrád-Csanád" },
    { label: "Bordány", zip: "6795", county: "Csongrád-Csanád" },
    { label: "Csanytelek", zip: "6647", county: "Csongrád-Csanád" },
    { label: "Deszk", zip: "6772", county: "Csongrád-Csanád" },
    { label: "Domaszék", zip: "6781", county: "Csongrád-Csanád" },
    { label: "Kiszombor", zip: "6775", county: "Csongrád-Csanád" },
    { label: "Maroslele", zip: "6921", county: "Csongrád-Csanád" },
    { label: "Nagymágocs", zip: "6622", county: "Csongrád-Csanád" },
    { label: "Röszke", zip: "6758", county: "Csongrád-Csanád" },
    { label: "Sándorfalva", zip: "6762", county: "Csongrád-Csanád" },
    { label: "Szegvár", zip: "6635", county: "Csongrád-Csanád" },
    { label: "Zsombó", zip: "6798", county: "Csongrád-Csanád" },
    // Fejér
    { label: "Székesfehérvár", zip: "8000", county: "Fejér" },
    { label: "Dunaújváros", zip: "2400", county: "Fejér" },
    { label: "Bicske", zip: "2060", county: "Fejér" },
    { label: "Gárdony", zip: "2483", county: "Fejér" },
    { label: "Mór", zip: "8060", county: "Fejér" },
    { label: "Ercsi", zip: "2451", county: "Fejér" },
    { label: "Adony", zip: "2457", county: "Fejér" },
    { label: "Polgárdi", zip: "8154", county: "Fejér" },
    { label: "Bodajk", zip: "8053", county: "Fejér" },
    { label: "Enying", zip: "8130", county: "Fejér" },
    { label: "Sárbogárd", zip: "7000", county: "Fejér" },
    { label: "Baracska", zip: "2471", county: "Fejér" },
    { label: "Cece", zip: "7013", county: "Fejér" },
    { label: "Csákvár", zip: "8083", county: "Fejér" },
    { label: "Etyek", zip: "2091", county: "Fejér" },
    { label: "Iváncsa", zip: "2454", county: "Fejér" },
    { label: "Kincsesbánya", zip: "8044", county: "Fejér" },
    { label: "Kulcs", zip: "2458", county: "Fejér" },
    { label: "Lajoskomárom", zip: "8136", county: "Fejér" },
    { label: "Lovasberény", zip: "8093", county: "Fejér" },
    { label: "Mezőfalva", zip: "2421", county: "Fejér" },
    { label: "Perkáta", zip: "2431", county: "Fejér" },
    { label: "Pusztaszabolcs", zip: "2490", county: "Fejér" },
    { label: "Rácalmás", zip: "2459", county: "Fejér" },
    { label: "Seregélyes", zip: "8111", county: "Fejér" },
    { label: "Velence", zip: "2481", county: "Fejér" },
    // Győr-Moson-Sopron
    { label: "Győr", zip: "9021", county: "Győr-Moson-Sopron" },
    { label: "Sopron", zip: "9400", county: "Győr-Moson-Sopron" },
    { label: "Mosonmagyaróvár", zip: "9200", county: "Győr-Moson-Sopron" },
    { label: "Kapuvár", zip: "9330", county: "Győr-Moson-Sopron" },
    { label: "Csorna", zip: "9300", county: "Győr-Moson-Sopron" },
    { label: "Fertőd", zip: "9431", county: "Győr-Moson-Sopron" },
    { label: "Győrújbarát", zip: "9081", county: "Győr-Moson-Sopron" },
    { label: "Bábolna", zip: "2943", county: "Győr-Moson-Sopron" },
    { label: "Fertőszentmiklós", zip: "9444", county: "Győr-Moson-Sopron" },
    { label: "Abda", zip: "9151", county: "Győr-Moson-Sopron" },
    { label: "Dunakiliti", zip: "9225", county: "Győr-Moson-Sopron" },
    { label: "Halászi", zip: "9228", county: "Győr-Moson-Sopron" },
    { label: "Jánossomorja", zip: "9233", county: "Győr-Moson-Sopron" },
    { label: "Lébény", zip: "9155", county: "Győr-Moson-Sopron" },
    { label: "Nagycenk", zip: "9485", county: "Győr-Moson-Sopron" },
    { label: "Nyúl", zip: "9082", county: "Győr-Moson-Sopron" },
    { label: "Öttevény", zip: "9153", county: "Győr-Moson-Sopron" },
    { label: "Rábapatona", zip: "9144", county: "Győr-Moson-Sopron" },
    { label: "Rajka", zip: "9224", county: "Győr-Moson-Sopron" },
    { label: "Sarród", zip: "9435", county: "Győr-Moson-Sopron" },
    { label: "Szany", zip: "9306", county: "Győr-Moson-Sopron" },
    { label: "Tét", zip: "9100", county: "Győr-Moson-Sopron" },
    // Hajdú-Bihar
    { label: "Debrecen", zip: "4024", county: "Hajdú-Bihar" },
    { label: "Hajdúböszörmény", zip: "4220", county: "Hajdú-Bihar" },
    { label: "Hajdúszoboszló", zip: "4200", county: "Hajdú-Bihar" },
    { label: "Hajdúnánás", zip: "4080", county: "Hajdú-Bihar" },
    { label: "Hajdúdorog", zip: "4087", county: "Hajdú-Bihar" },
    { label: "Berettyóújfalu", zip: "4100", county: "Hajdú-Bihar" },
    { label: "Püspökladány", zip: "4150", county: "Hajdú-Bihar" },
    { label: "Derecske", zip: "4130", county: "Hajdú-Bihar" },
    { label: "Balmazújváros", zip: "4060", county: "Hajdú-Bihar" },
    { label: "Téglás", zip: "4243", county: "Hajdú-Bihar" },
    { label: "Hajdúhadház", zip: "4242", county: "Hajdú-Bihar" },
    { label: "Biharkeresztes", zip: "4110", county: "Hajdú-Bihar" },
    { label: "Bocskaikert", zip: "4241", county: "Hajdú-Bihar" },
    { label: "Egyek", zip: "4069", county: "Hajdú-Bihar" },
    { label: "Ebes", zip: "4002", county: "Hajdú-Bihar" },
    { label: "Födes", zip: "4177", county: "Hajdú-Bihar" },
    { label: "Görbeháza", zip: "4254", county: "Hajdú-Bihar" },
    { label: "Hajdúsámson", zip: "4251", county: "Hajdú-Bihar" },
    { label: "Hortobágy", zip: "4071", county: "Hajdú-Bihar" },
    { label: "Komádi", zip: "4138", county: "Hajdú-Bihar" },
    { label: "Mikepércs", zip: "4271", county: "Hajdú-Bihar" },
    { label: "Nádudvar", zip: "4181", county: "Hajdú-Bihar" },
    { label: "Nyíradony", zip: "4254", county: "Hajdú-Bihar" },
    { label: "Polgár", zip: "4090", county: "Hajdú-Bihar" },
    { label: "Tiszacsege", zip: "4066", county: "Hajdú-Bihar" },
    { label: "Újfehértó", zip: "4244", county: "Hajdú-Bihar" },
    // Heves
    { label: "Eger", zip: "3300", county: "Heves" },
    { label: "Gyöngyös", zip: "3200", county: "Heves" },
    { label: "Hatvan", zip: "3000", county: "Heves" },
    { label: "Füzesabony", zip: "3390", county: "Heves" },
    { label: "Bélapátfalva", zip: "3346", county: "Heves" },
    { label: "Pétervására", zip: "3250", county: "Heves" },
    { label: "Recsk", zip: "3275", county: "Heves" },
    { label: "Lőrinci", zip: "3024", county: "Heves" },
    { label: "Abasár", zip: "3261", county: "Heves" },
    { label: "Egerszalók", zip: "3394", county: "Heves" },
    { label: "Erdőtelek", zip: "3376", county: "Heves" },
    { label: "Felsőtárkány", zip: "3324", county: "Heves" },
    { label: "Gyöngyöspata", zip: "3214", county: "Heves" },
    { label: "Heves", zip: "3360", county: "Heves" },
    { label: "Kál", zip: "3350", county: "Heves" },
    { label: "Kisköre", zip: "3384", county: "Heves" },
    { label: "Maklár", zip: "3397", county: "Heves" },
    { label: "Ostoros", zip: "3396", county: "Heves" },
    { label: "Poroszló", zip: "3388", county: "Heves" },
    { label: "Sirok", zip: "3332", county: "Heves" },
    { label: "Tiszanána", zip: "3385", county: "Heves" },
    { label: "Verpelét", zip: "3351", county: "Heves" },
    // Jász-Nagykun-Szolnok
    { label: "Szolnok", zip: "5000", county: "Jász-Nagykun-Szolnok" },
    { label: "Jászberény", zip: "5100", county: "Jász-Nagykun-Szolnok" },
    { label: "Karcag", zip: "5300", county: "Jász-Nagykun-Szolnok" },
    { label: "Törökszentmiklós", zip: "5200", county: "Jász-Nagykun-Szolnok" },
    { label: "Jászapáti", zip: "5130", county: "Jász-Nagykun-Szolnok" },
    { label: "Kunszentmárton", zip: "5440", county: "Jász-Nagykun-Szolnok" },
    { label: "Mezőtúr", zip: "5400", county: "Jász-Nagykun-Szolnok" },
    { label: "Tiszafüred", zip: "5350", county: "Jász-Nagykun-Szolnok" },
    { label: "Kisújszállás", zip: "5310", county: "Jász-Nagykun-Szolnok" },
    { label: "Túrkeve", zip: "5420", county: "Jász-Nagykun-Szolnok" },
    { label: "Kunhegyes", zip: "5340", county: "Jász-Nagykun-Szolnok" },
    { label: "Abádszalók", zip: "5241", county: "Jász-Nagykun-Szolnok" },
    { label: "Cserkeszőlő", zip: "5465", county: "Jász-Nagykun-Szolnok" },
    { label: "Fegyvernek", zip: "5231", county: "Jász-Nagykun-Szolnok" },
    { label: "Jászkisér", zip: "5137", county: "Jász-Nagykun-Szolnok" },
    { label: "Kengyel", zip: "5083", county: "Jász-Nagykun-Szolnok" },
    { label: "Kunmadaras", zip: "5321", county: "Jász-Nagykun-Szolnok" },
    { label: "Martfű", zip: "5435", county: "Jász-Nagykun-Szolnok" },
    { label: "Rákóczifalva", zip: "5085", county: "Jász-Nagykun-Szolnok" },
    { label: "Tiszaföldvár", zip: "5430", county: "Jász-Nagykun-Szolnok" },
    // Komárom-Esztergom
    { label: "Tatabánya", zip: "2800", county: "Komárom-Esztergom" },
    { label: "Esztergom", zip: "2500", county: "Komárom-Esztergom" },
    { label: "Komárom", zip: "2900", county: "Komárom-Esztergom" },
    { label: "Oroszlány", zip: "2840", county: "Komárom-Esztergom" },
    { label: "Dorog", zip: "2510", county: "Komárom-Esztergom" },
    { label: "Kisbér", zip: "2870", county: "Komárom-Esztergom" },
    { label: "Nyergesújfalu", zip: "2536", county: "Komárom-Esztergom" },
    { label: "Tata", zip: "2890", county: "Komárom-Esztergom" },
    { label: "Lábatlan", zip: "2541", county: "Komárom-Esztergom" },
    { label: "Ács", zip: "2941", county: "Komárom-Esztergom" },
    { label: "Almásfüzitő", zip: "2931", county: "Komárom-Esztergom" },
    { label: "Bajna", zip: "2525", county: "Komárom-Esztergom" },
    { label: "Csolnok", zip: "2521", county: "Komárom-Esztergom" },
    { label: "Kesztölc", zip: "2523", county: "Komárom-Esztergom" },
    { label: "Mocsa", zip: "2834", county: "Komárom-Esztergom" },
    { label: "Nagyigmánd", zip: "2855", county: "Komárom-Esztergom" },
    { label: "Neszmély", zip: "2544", county: "Komárom-Esztergom" },
    { label: "Pilismarót", zip: "2028", county: "Komárom-Esztergom" },
    { label: "Szomód", zip: "2822", county: "Komárom-Esztergom" },
    { label: "Tata", zip: "2890", county: "Komárom-Esztergom" },
    { label: "Vértesszőlős", zip: "2837", county: "Komárom-Esztergom" },
    // Nógrád
    { label: "Salgótarján", zip: "3100", county: "Nógrád" },
    { label: "Balassagyarmat", zip: "2660", county: "Nógrád" },
    { label: "Pásztó", zip: "3060", county: "Nógrád" },
    { label: "Szécsény", zip: "3170", county: "Nógrád" },
    { label: "Bátonyterenye", zip: "3070", county: "Nógrád" },
    { label: "Rétság", zip: "2651", county: "Nógrád" },
    { label: "Romhány", zip: "2655", county: "Nógrád" },
    { label: "Érsekvadkert", zip: "2659", county: "Nógrád" },
    { label: "Berkenye", zip: "2643", county: "Nógrád" },
    { label: "Borsosberény", zip: "2657", county: "Nógrád" },
    { label: "Drégelypalánk", zip: "2646", county: "Nógrád" },
    { label: "Endrefalva", zip: "3183", county: "Nógrád" },
    { label: "Karancsalja", zip: "3143", county: "Nógrád" },
    { label: "Kazár", zip: "3127", county: "Nógrád" },
    { label: "Kisterenye", zip: "3145", county: "Nógrád" },
    { label: "Nagybárkány", zip: "3186", county: "Nógrád" },
    { label: "Sóshartyán", zip: "3126", county: "Nógrád" },
    { label: "Szurdokpüspöki", zip: "3064", county: "Nógrád" },
    { label: "Tar", zip: "3073", county: "Nógrád" },
    // Somogy
    { label: "Kaposvár", zip: "7400", county: "Somogy" },
    { label: "Siófok", zip: "8600", county: "Somogy" },
    { label: "Marcali", zip: "8700", county: "Somogy" },
    { label: "Fonyód", zip: "8640", county: "Somogy" },
    { label: "Balatonboglár", zip: "8630", county: "Somogy" },
    { label: "Balatonföldvár", zip: "8623", county: "Somogy" },
    { label: "Tab", zip: "8660", county: "Somogy" },
    { label: "Csurgó", zip: "8840", county: "Somogy" },
    { label: "Barcs", zip: "7570", county: "Somogy" },
    { label: "Zamárdi", zip: "8621", county: "Somogy" },
    { label: "Lengyeltóti", zip: "8693", county: "Somogy" },
    { label: "Nagyatád", zip: "7500", county: "Somogy" },
    { label: "Balatonlelle", zip: "8638", county: "Somogy" },
    { label: "Balatonszemes", zip: "8636", county: "Somogy" },
    { label: "Balatonszárszó", zip: "8624", county: "Somogy" },
    { label: "Balatonmáriafürdő", zip: "8647", county: "Somogy" },
    { label: "Balatonberény", zip: "8649", county: "Somogy" },
    { label: "Böhönye", zip: "8757", county: "Somogy" },
    { label: "Buzsák", zip: "8695", county: "Somogy" },
    { label: "Darány", zip: "7584", county: "Somogy" },
    { label: "Gamás", zip: "8684", county: "Somogy" },
    { label: "Gyékényes", zip: "8888", county: "Somogy" },
    { label: "Kadarkút", zip: "7530", county: "Somogy" },
    { label: "Nagybajom", zip: "7561", county: "Somogy" },
    { label: "Segesd", zip: "7562", county: "Somogy" },
    { label: "Szenna", zip: "7408", county: "Somogy" },
    { label: "Taszár", zip: "7436", county: "Somogy" },
    // Szabolcs-Szatmár-Bereg
    { label: "Nyíregyháza", zip: "4400", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Kisvárda", zip: "4600", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nyírbátor", zip: "4300", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Mátészalka", zip: "4700", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Fehérgyarmat", zip: "4900", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Záhony", zip: "4625", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Tiszavasvári", zip: "4440", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nyíradony", zip: "4254", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Balkány", zip: "4233", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Demecser", zip: "4516", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Kemecse", zip: "4501", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Ibrány", zip: "4484", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Ajak", zip: "4541", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Baktalórántháza", zip: "4561", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Csenger", zip: "4765", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Dombrád", zip: "4492", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Fényeslitke", zip: "4621", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Hodász", zip: "4334", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Kálmánháza", zip: "4462", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Kántorjánosi", zip: "4335", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Kocsord", zip: "4751", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Levelek", zip: "4524", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Máriapócs", zip: "4326", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nagykálló", zip: "4320", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nagyecsed", zip: "4355", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nyírcsaholy", zip: "4731", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nyírpazony", zip: "4405", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Nyírtelek", zip: "4461", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Pócspetri", zip: "4326", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Tiszabercel", zip: "4474", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Tiszalök", zip: "4450", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Tuzsér", zip: "4623", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Újdombrád", zip: "4492", county: "Szabolcs-Szatmár-Bereg" },
    { label: "Vásárosnamény", zip: "4800", county: "Szabolcs-Szatmár-Bereg" },
    // Tolna
    { label: "Szekszárd", zip: "7100", county: "Tolna" },
    { label: "Dombóvár", zip: "7200", county: "Tolna" },
    { label: "Bonyhád", zip: "7150", county: "Tolna" },
    { label: "Paks", zip: "7030", county: "Tolna" },
    { label: "Tamási", zip: "7090", county: "Tolna" },
    { label: "Bátaszék", zip: "7140", county: "Tolna" },
    { label: "Fadd", zip: "7132", county: "Tolna" },
    { label: "Dunaföldvár", zip: "7020", county: "Tolna" },
    { label: "Tolna", zip: "7130", county: "Tolna" },
    { label: "Báta", zip: "7149", county: "Tolna" },
    { label: "Bikács", zip: "7039", county: "Tolna" },
    { label: "Bogyiszló", zip: "7132", county: "Tolna" },
    { label: "Bölcske", zip: "7025", county: "Tolna" },
    { label: "Döbrököz", zip: "7274", county: "Tolna" },
    { label: "Gyönk", zip: "7065", county: "Tolna" },
    { label: "Iregszemcse", zip: "7095", county: "Tolna" },
    { label: "Kölesd", zip: "7053", county: "Tolna" },
    { label: "Nagydorog", zip: "7042", county: "Tolna" },
    { label: "Nagymányok", zip: "7355", county: "Tolna" },
    { label: "Ozora", zip: "7086", county: "Tolna" },
    { label: "Regöly", zip: "7062", county: "Tolna" },
    { label: "Simontornya", zip: "7081", county: "Tolna" },
    { label: "Zomba", zip: "7173", county: "Tolna" },
    // Vas
    { label: "Szombathely", zip: "9700", county: "Vas" },
    { label: "Körmend", zip: "9900", county: "Vas" },
    { label: "Sárvár", zip: "9600", county: "Vas" },
    { label: "Celldömölk", zip: "9500", county: "Vas" },
    { label: "Kőszeg", zip: "9730", county: "Vas" },
    { label: "Vasvár", zip: "9800", county: "Vas" },
    { label: "Bük", zip: "9737", county: "Vas" },
    { label: "Szentgotthárd", zip: "9970", county: "Vas" },
    { label: "Répcelak", zip: "9653", county: "Vas" },
    { label: "Jánosháza", zip: "9544", county: "Vas" },
    { label: "Csepreg", zip: "9735", county: "Vas" },
    { label: "Ják", zip: "9798", county: "Vas" },
    { label: "Körmend", zip: "9900", county: "Vas" },
    { label: "Rábagyarmat", zip: "9983", county: "Vas" },
    { label: "Rum", zip: "9766", county: "Vas" },
    { label: "Velem", zip: "9726", county: "Vas" },
    { label: "Vép", zip: "9751", county: "Vas" },
    // Veszprém
    { label: "Veszprém", zip: "8200", county: "Veszprém" },
    { label: "Ajka", zip: "8400", county: "Veszprém" },
    { label: "Tapolca", zip: "8300", county: "Veszprém" },
    { label: "Balatonfüred", zip: "8230", county: "Veszprém" },
    { label: "Várpalota", zip: "8100", county: "Veszprém" },
    { label: "Zirc", zip: "8420", county: "Veszprém" },
    { label: "Devecser", zip: "8460", county: "Veszprém" },
    { label: "Sümeg", zip: "8330", county: "Veszprém" },
    { label: "Balatonalmádi", zip: "8220", county: "Veszprém" },
    { label: "Csopak", zip: "8229", county: "Veszprém" },
    { label: "Tihany", zip: "8237", county: "Veszprém" },
    { label: "Herend", zip: "8440", county: "Veszprém" },
    { label: "Balatonkenese", zip: "8174", county: "Veszprém" },
    { label: "Pápa", zip: "8500", county: "Veszprém" },
    { label: "Ábrahámhegy", zip: "8256", county: "Veszprém" },
    { label: "Badacsonytomaj", zip: "8258", county: "Veszprém" },
    { label: "Balatonakali", zip: "8243", county: "Veszprém" },
    { label: "Berhida", zip: "8181", county: "Veszprém" },
    { label: "Dörgicse", zip: "8244", county: "Veszprém" },
    { label: "Gyenesdiás", zip: "8315", county: "Veszprém" },
    { label: "Halimba", zip: "8452", county: "Veszprém" },
    { label: "Kapolcs", zip: "8294", county: "Veszprém" },
    { label: "Litér", zip: "8196", county: "Veszprém" },
    { label: "Lovas", zip: "8228", county: "Veszprém" },
    { label: "Nagyvázsony", zip: "8291", county: "Veszprém" },
    { label: "Olaszfalu", zip: "8414", county: "Veszprém" },
    { label: "Révfülöp", zip: "8253", county: "Veszprém" },
    { label: "Somlóvásárhely", zip: "8481", county: "Veszprém" },
    { label: "Szigliget", zip: "8264", county: "Veszprém" },
    { label: "Taliándörögd", zip: "8295", county: "Veszprém" },
    { label: "Úrkút", zip: "8409", county: "Veszprém" },
    { label: "Vászoly", zip: "8235", county: "Veszprém" },
    // Zala
    { label: "Zalaegerszeg", zip: "8900", county: "Zala" },
    { label: "Nagykanizsa", zip: "8800", county: "Zala" },
    { label: "Keszthely", zip: "8360", county: "Zala" },
    { label: "Lenti", zip: "8960", county: "Zala" },
    { label: "Letenye", zip: "8868", county: "Zala" },
    { label: "Zalakaros", zip: "8749", county: "Zala" },
    { label: "Hévíz", zip: "8380", county: "Zala" },
    { label: "Zalaszentgrót", zip: "8790", county: "Zala" },
    { label: "Pacsa", zip: "8761", county: "Zala" },
    { label: "Cserszegtomaj", zip: "8372", county: "Zala" },
    { label: "Balatonmáriafürdő", zip: "8647", county: "Zala" },
    { label: "Becsehely", zip: "8864", county: "Zala" },
    { label: "Galambok", zip: "8751", county: "Zala" },
    { label: "Garabonc", zip: "8762", county: "Zala" },
    { label: "Gyenesdiás", zip: "8315", county: "Zala" },
    { label: "Hahót", zip: "8744", county: "Zala" },
    { label: "Kehidakustány", zip: "8784", county: "Zala" },
    { label: "Lovászi", zip: "8881", county: "Zala" },
    { label: "Nemesnép", zip: "8966", county: "Zala" },
    { label: "Orosztony", zip: "8765", county: "Zala" },
    { label: "Rédics", zip: "8978", county: "Zala" },
    { label: "Söjtör", zip: "8762", county: "Zala" },
    { label: "Teskánd", zip: "8911", county: "Zala" },
    { label: "Újudvar", zip: "8848", county: "Zala" },
    { label: "Vonyarcvashegy", zip: "8314", county: "Zala" },
    { label: "Zalaapáti", zip: "8741", county: "Zala" },
    { label: "Zalabér", zip: "8781", county: "Zala" },
    { label: "Zalaszabar", zip: "8764", county: "Zala" },
    { label: "Zalaszentbalázs", zip: "8756", county: "Zala" },
    { label: "Zalaszentgyörgy", zip: "8991", county: "Zala" },
    { label: "Zalaszentmihály", zip: "8921", county: "Zala" },
    { label: "Zalavár", zip: "8392", county: "Zala" },
  ];
}

main().catch((err) => {
  console.error("Hiba:", err);
  process.exit(1);
});
