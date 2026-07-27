/**
 * AI-alapú seed script: 50 mesterség leírás generálása OpenAI-jal
 * Futtatás: pnpm --filter @workspace/scripts run generate:category-pages
 */
import { db } from "@workspace/db";
import { szakmesterCategoryPagesTable } from "@workspace/db";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
});

// 50 kategória amit generálunk
const CATEGORIES: { slug: string; name: string; group: string }[] = [
  // Ház & Lakás
  { slug: "villanyszerelo",     name: "Villanyszerelő",                   group: "Ház & Lakás" },
  { slug: "vizvezetekszerelo",  name: "Vízvezetékszerelő",                group: "Ház & Lakás" },
  { slug: "gazszerelo",         name: "Gázszerelő-fűtésszerelő",          group: "Ház & Lakás" },
  { slug: "komuves",            name: "Kőműves",                          group: "Ház & Lakás" },
  { slug: "vakolo",             name: "Vakoló",                           group: "Ház & Lakás" },
  { slug: "gipszkartonos",      name: "Gipszkartonozó",                   group: "Ház & Lakás" },
  { slug: "festo",              name: "Festő-mázolő",                     group: "Ház & Lakás" },
  { slug: "tapetazo",           name: "Tapétázó",                         group: "Ház & Lakás" },
  { slug: "burkolo",            name: "Burkoló-csempéző",                 group: "Ház & Lakás" },
  { slug: "padlos",             name: "Padlós-parkettás",                 group: "Ház & Lakás" },
  { slug: "acs",                name: "Ács-tetőfedő",                     group: "Ház & Lakás" },
  { slug: "tetofedo",           name: "Tetőfedő",                        group: "Ház & Lakás" },
  { slug: "szigetelo",          name: "Szigetelő",                        group: "Ház & Lakás" },
  { slug: "asztalos",           name: "Asztalos",                         group: "Ház & Lakás" },
  { slug: "lakatos",            name: "Lakatos",                          group: "Ház & Lakás" },
  { slug: "riaszto",            name: "Riasztó-kamera telepítő",          group: "Ház & Lakás" },
  { slug: "klima",              name: "Klíma-hőszivattyú szerelő",        group: "Ház & Lakás" },
  { slug: "napelem",            name: "Napelem telepítő",                 group: "Ház & Lakás" },
  { slug: "medence",            name: "Medenceépítő-szerelő",             group: "Ház & Lakás" },
  { slug: "kutfuras",           name: "Kútfúrás-vízóra szerelő",         group: "Ház & Lakás" },
  { slug: "beepitebutor",       name: "Beépített bútor készítő",          group: "Ház & Lakás" },
  { slug: "garazskapu",         name: "Garázskapu-kerítés szerelő",       group: "Ház & Lakás" },
  { slug: "ablakcsere",         name: "Ablakcsere-nyílászáró szerelő",    group: "Ház & Lakás" },
  { slug: "lomtalanitaas",      name: "Lomtalanítás-költöztetés",         group: "Ház & Lakás" },
  { slug: "fakivagas",          name: "Fa kivágás-favágó",                group: "Ház & Lakás" },
  { slug: "takaritas",          name: "Takarítás-háztartás",              group: "Ház & Lakás" },
  { slug: "kertesz",            name: "Kertész-tájrendező",               group: "Ház & Lakás" },
  { slug: "belsoepitesz",       name: "Belsőépítész",                     group: "Ház & Lakás" },
  { slug: "keményseprő",        name: "Kéményseprő",                      group: "Ház & Lakás" },
  { slug: "uveges",             name: "Üveges",                           group: "Ház & Lakás" },
  { slug: "badogos",            name: "Bádogos",                          group: "Ház & Lakás" },
  { slug: "tetoterbep",         name: "Tetőtér beépítő",                  group: "Ház & Lakás" },
  { slug: "karpitos",           name: "Kárpitos-bútorápoló",              group: "Ház & Lakás" },
  { slug: "epuletgepesz",       name: "Épületgépész",                     group: "Ház & Lakás" },
  // Autó & Jármű
  { slug: "autoszerelo",        name: "Autószerelő",                      group: "Autó & Jármű" },
  { slug: "autofenyezo",        name: "Autófényező-karosszériás",          group: "Autó & Jármű" },
  { slug: "autokarpitos",       name: "Autókárpitos",                     group: "Autó & Jármű" },
  { slug: "gumiszereolo",       name: "Gumiszerelő",                      group: "Autó & Jármű" },
  { slug: "kezi-automoso",      name: "Kézi autómosoda",                  group: "Autó & Jármű" },
  { slug: "autovillamossag",    name: "Autóvillamossági szakember",        group: "Autó & Jármű" },
  { slug: "klimatoltes",        name: "Klímatöltés-autóklíma szerelő",    group: "Autó & Jármű" },
  { slug: "futomubeallit",      name: "Futómű beállítás",                 group: "Autó & Jármű" },
  { slug: "diagnosztika",       name: "Autódiagnosztika szakember",       group: "Autó & Jármű" },
  { slug: "vontatо",            name: "Vontatás-autómentő",               group: "Autó & Jármű" },
  // Egyéb
  { slug: "fodrasz",            name: "Fodrász",                          group: "Egyéb szolgáltatások" },
  { slug: "kozmetikus",         name: "Kozmetikus",                       group: "Egyéb szolgáltatások" },
  { slug: "masszor",            name: "Masszőr",                          group: "Egyéb szolgáltatások" },
  { slug: "kutyaszalon",        name: "Kutyaszalon-állatgondozás",        group: "Egyéb szolgáltatások" },
  { slug: "szallitas",          name: "Szállítás-fuvarozás",              group: "Egyéb szolgáltatások" },
  { slug: "fotos-videos",       name: "Fotós-videós",                     group: "Egyéb szolgáltatások" },
  { slug: "informatikus",       name: "Informatikus-webfejlesztő",        group: "Egyéb szolgáltatások" },
];

interface GeneratedPage {
  shortDescription: string;
  description: string;
  servicesOffered: string;
  avgPrice: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
}

async function generateForCategory(cat: { slug: string; name: string; group: string }): Promise<GeneratedPage> {
  const prompt = `Generálj SEO-optimalizált magyar nyelvű tartalmat a következő szakmáról a szakmester.hu oldalra:

Szakma neve: ${cat.name}
Csoport: ${cat.group}

Válaszolj pontosan ebben a JSON formátumban (ne írj semmi mást, csak valid JSON-t):
{
  "shortDescription": "1-2 mondatos összefoglaló (max 160 karakter), ami megjelenik a kártyán",
  "description": "350-500 szavas részletes leírás 3 bekezdésben: 1) Mit csinál ez a szakember? 2) Mikor érdemes hívni? 3) Mire számítson az ügyfél? Természetes, informatív, SEO-barát magyar szöveg.",
  "servicesOffered": "8-12 konkrét elvégzett munka, soronként egy tétel, nincs sorszám, nincs kötőjel az elején",
  "avgPrice": "Reális magyar piaci ár pl. '5 000 – 12 000 Ft/óra' vagy 'hétvégi pótdíj: 20%' formátumban",
  "metaTitle": "Keresőoptimalizált title max 60 karakter | szakmester.hu",
  "metaDescription": "Keresőoptimalizált description max 155 karakter, tartalmazza a főbb kulcsszavakat",
  "keywords": "6-10 vesszővel elválasztott kulcsszó"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.6-luna",
    max_completion_tokens: 1500,
    messages: [
      { role: "system", content: "Te egy profi magyar SEO szövegíró vagy, aki szakember-kereső weboldalakra ír tartalmat. Mindig valid JSON-t adsz vissza." },
      { role: "user", content: prompt }
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleaned) as GeneratedPage;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  // Check which slugs already exist
  const existing = await db.select({ slug: szakmesterCategoryPagesTable.slug }).from(szakmesterCategoryPagesTable);
  const existingSlugs = new Set(existing.map(e => e.slug));
  
  const toGenerate = CATEGORIES.filter(c => !existingSlugs.has(c.slug));
  console.log(`Meglévő: ${existingSlugs.size} | Generálandó: ${toGenerate.length}`);

  let success = 0;
  let failed = 0;

  // Process in batches of 3 with delay to avoid rate limits
  for (let i = 0; i < toGenerate.length; i += 3) {
    const batch = toGenerate.slice(i, i + 3);
    
    await Promise.all(batch.map(async (cat) => {
      try {
        process.stdout.write(`  ⏳ ${cat.name}...`);
        const generated = await generateForCategory(cat);
        
        await db.insert(szakmesterCategoryPagesTable).values({
          slug: cat.slug,
          name: cat.name,
          groupLabel: cat.group,
          shortDescription: generated.shortDescription,
          description: generated.description,
          servicesOffered: generated.servicesOffered,
          avgPrice: generated.avgPrice,
          metaTitle: generated.metaTitle,
          metaDescription: generated.metaDescription,
          keywords: generated.keywords,
        }).onConflictDoNothing();
        
        console.log(` ✓`);
        success++;
      } catch (err) {
        console.log(` ✗ HIBA: ${err instanceof Error ? err.message : String(err)}`);
        failed++;
      }
    }));

    // Delay between batches
    if (i + 3 < toGenerate.length) {
      await sleep(1200);
    }
  }

  console.log(`\n✅ Kész! Sikeres: ${success} | Hibás: ${failed}`);
  process.exit(0);
}

main().catch(err => {
  console.error("Fatális hiba:", err);
  process.exit(1);
});
