import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BASE = "https://www.szakmester.hu";
const TODAY = new Date().toISOString().split("T")[0];
const OUT = join(__dirname, "../../artifacts/szakmester/public/sitemap.xml");

// ─── TOP 80 TELEPÜLÉS (SEO fókusz) ──────────────────────────────────────────
const TOP_CITIES = [
  "Budapest", "Debrecen", "Miskolc", "Pécs", "Győr", "Szeged", "Nyíregyháza",
  "Kecskemét", "Székesfehérvár", "Érd", "Szombathely", "Szolnok", "Tatabánya",
  "Kaposvár", "Sopron", "Eger", "Veszprém", "Zalaegerszeg", "Ózd",
  "Hódmezővásárhely", "Dunakeszi", "Dunaújváros", "Cegléd", "Békéscsaba",
  "Nagykanizsa", "Gyöngyös", "Hajdúböszörmény", "Gödöllő", "Mosonmagyaróvár",
  "Esztergom", "Salgótarján", "Kazincbarcika", "Ajka", "Pápa", "Baja",
  "Siófok", "Gyula", "Hajdúszoboszló", "Szekszárd", "Budaörs",
  "Dombóvár", "Paks", "Komárom", "Tapolca", "Orosháza", "Makó",
  "Ráckeve", "Vác", "Szentendre", "Szigetszentmiklós", "Gárdony",
  "Monor", "Dabas", "Vecsés", "Dunaharaszti", "Pomáz", "Visegrád",
  "Balassagyarmat", "Hatvan", "Pásztó", "Gyöngyöspata",
  "Mezőkövesd", "Eger", "Füzesabony", "Heves",
  "Nyírbátor", "Kisvárda", "Vásárosnamény", "Mátészalka",
  "Hajdúhadháza", "Hajdúnánás", "Püspökladány", "Berettyóújfalu",
  "Dévaványa", "Orosháza", "Szarvas", "Mezőberény",
];

// ─── KATEGÓRIÁK ──────────────────────────────────────────────────────────────
const KATEGORIAK = [
  "villanyszerelo", "vizszerelo", "komuves", "festo", "acs",
  "burkolo", "gazszerelo", "tetofedo", "klimaszerelo", "asztalos",
  "kertesz", "autoszerelo",
];

// ─── ÖSSZES VÁRMEGYE ─────────────────────────────────────────────────────────
const VARMEGYEK = [
  "Budapest", "Baranya", "Bács-Kiskun", "Békés", "Borsod-Abaúj-Zemplén",
  "Csongrád-Csanád", "Fejér", "Győr-Moson-Sopron", "Hajdú-Bihar", "Heves",
  "Jász-Nagykun-Szolnok", "Komárom-Esztergom", "Nógrád", "Pest", "Somogy",
  "Szabolcs-Szatmár-Bereg", "Tolna", "Vas", "Veszprém", "Zala",
];

// ─── URL helpers ─────────────────────────────────────────────────────────────
function enc(s: string) { return encodeURIComponent(s); }

function url(loc: string, priority: string, changefreq: string, lastmod = TODAY): string {
  return `  <url>
    <loc>${BASE}${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

// ─── SITEMAP BUILD ───────────────────────────────────────────────────────────
const urls: string[] = [];

// 1. FŐOLDALAK
urls.push(url("/",                    "1.0", "daily"));
urls.push(url("/szakmesterek",        "0.95", "hourly"));
urls.push(url("/munkaborze",          "0.90", "hourly"));
urls.push(url("/munkat-keresok",      "0.90", "hourly"));
urls.push(url("/tippek-trukkok",      "0.80", "weekly"));
urls.push(url("/hirdetes-feladasa",   "0.75", "monthly"));
urls.push(url("/regisztracio/mester", "0.75", "monthly"));
urls.push(url("/regisztracio/munkas", "0.70", "monthly"));
urls.push(url("/kontakt",             "0.60", "monthly"));
urls.push(url("/reklamanyagok",       "0.55", "monthly"));
urls.push(url("/biztositas",          "0.55", "monthly"));

// 2. KATEGÓRIA OLDALAK (/szakmesterek?kategoria=X)
for (const kat of KATEGORIAK) {
  urls.push(url(`/szakmesterek?kategoria=${kat}`, "0.90", "daily"));
}

// 3. VÁRMEGYE SZŰRŐK
for (const v of VARMEGYEK) {
  urls.push(url(`/szakmesterek?county=${enc(v)}`,    "0.80", "daily"));
  urls.push(url(`/munkaborze?county=${enc(v)}`,       "0.75", "daily"));
  urls.push(url(`/munkat-keresok?county=${enc(v)}`,   "0.75", "daily"));
}

// 4. TOP 80 VÁROS — szakmesterek oldal
for (const city of TOP_CITIES) {
  urls.push(url(`/szakmesterek?varos=${enc(city)}`, "0.85", "daily"));
}

// 5. VÁROS × KATEGÓRIA KOMBINÁCIÓK (top 50 × 12 = 600 URL)
const TOP50 = TOP_CITIES.slice(0, 50);
for (const city of TOP50) {
  for (const kat of KATEGORIAK) {
    urls.push(url(`/szakmesterek?varos=${enc(city)}&kategoria=${kat}`, "0.80", "daily"));
  }
}

// 6. MUNKABÖRZE — TOP 50 VÁROS
for (const city of TOP50) {
  urls.push(url(`/munkaborze?varos=${enc(city)}`, "0.70", "daily"));
}

// 7. MUNKÁT KERESŐK — TOP 20 VÁROS
for (const city of TOP_CITIES.slice(0, 20)) {
  urls.push(url(`/munkat-keresok?varos=${enc(city)}`, "0.70", "daily"));
}

// ─── XML összeállítás ─────────────────────────────────────────────────────────
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">

${urls.join("\n\n")}

</urlset>`;

writeFileSync(OUT, xml, "utf8");
console.log(`✅ Sitemap generálva: ${urls.length} URL → ${OUT}`);
