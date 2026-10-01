import { readFile, writeFile, mkdir } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = ["si", "hr", "ba", "rs-lat", "rs-cyr", "me", "mk"];
const LOCALE_FILES = {
  si: "si",
  hr: "hr",
  ba: "ba",
  "rs-lat": "rsLat",
  "rs-cyr": "rsCyr",
  me: "me",
  mk: "mk",
};
const EXPECTED_PARENTS = 142;
const EXPECTED_CHILDREN = 103;
const SITE_NAME = "MojMajstor.eu";
const ORIGIN = "https://www.mojmajstor.eu";
const COUNTRY_ROUTES = {
  si: { base: "slovenija", section: "kategorije", countryName: "Slovenija", lang: "sl", ogLocale: "sl_SI", sectionName: "Kategorije", parentRelation: "Del področja" },
  hr: { base: "hrvatska", section: "zanati", countryName: "Hrvatska", lang: "hr", ogLocale: "hr_HR", sectionName: "Kategorije", parentRelation: "Dio kategorije" },
  ba: { base: "bosna", section: "zanati", countryName: "Bosna i Hercegovina", lang: "bs", ogLocale: "bs_BA", sectionName: "Kategorije", parentRelation: "Deo kategorije" },
  "rs-lat": { base: "srbija", section: "kategorije", countryName: "Srbija", lang: "sr-Latn", ogLocale: "sr_RS", sectionName: "Kategorije", parentRelation: "Deo kategorije" },
  "rs-cyr": { base: "srbija", section: "kategorije", countryName: "Србија", lang: "sr-Cyrl", ogLocale: "sr_RS", sectionName: "Категорије", parentRelation: "Део категорије" },
  me: { base: "crna-gora", section: "zanati", countryName: "Crna Gora", lang: "bs", ogLocale: "sr_ME", sectionName: "Kategorije", parentRelation: "Deo kategorije" },
  mk: { base: "makedonija", section: "zanati", countryName: "Македонија", lang: "mk", ogLocale: "mk_MK", sectionName: "Категории", parentRelation: "Дел од категоријата" },
};
const GROUP_NAMES = {
  si: { h: "Dom in vrt", a: "Vozila", e: "Ostale storitve" },
  hr: { h: "Dom i vrt", a: "Vozila", e: "Ostale usluge" },
  ba: { h: "Kuća i stan", a: "Vozila", e: "Ostale usluge" },
  "rs-lat": { h: "Kuća i dom", a: "Vozila", e: "Ostale usluge" },
  "rs-cyr": { h: "Кућа и дом", a: "Возила", e: "Остале услуге" },
  me: { h: "Kuća i dom", a: "Vozila", e: "Ostale usluge" },
  mk: { h: "Дом и градина", a: "Возила", e: "Други услуги" },
};

function fail(message) {
  throw new Error(`[country-category-seo] ${message}`);
}

async function readUtf8Json(filePath) {
  let bytes;
  try {
    bytes = await readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      fail(`Localized category JSON is not ready: ${path.relative(ROOT, filePath)}.`);
    }
    throw error;
  }
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    fail(`Invalid UTF-8 in ${path.relative(ROOT, filePath)}.`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`Invalid JSON in ${path.relative(ROOT, filePath)}: ${error.message}`);
  }
}

async function readCatalogue() {
  const filePath = path.join(ROOT, "src/lib/country-catalogue-data.ts");
  const source = await readFile(filePath, "utf8");
  const packed = source.match(/const PACKED\s*=\s*\[([\s\S]*?)\]\.join\(""\);/);
  if (!packed) fail("Could not find the reviewed compressed country catalogue.");
  const chunks = [...packed[1].matchAll(/"([^"]*)"/g)].map((match) => match[1]);
  if (!chunks.length) fail("The reviewed country catalogue is empty.");
  let payload;
  try {
    payload = JSON.parse(inflateSync(Buffer.from(chunks.join(""), "base64")).toString("utf8"));
  } catch {
    fail("Could not decode the reviewed country catalogue.");
  }
  if (!Array.isArray(payload.labels) || !Array.isArray(payload.parents) || !Array.isArray(payload.children)) {
    fail("The reviewed country catalogue has an unexpected structure.");
  }
  const namesFor = (indices, context) => {
    if (indices.length !== LOCALES.length) fail(`Invalid locale name count for ${context}.`);
    return Object.fromEntries(indices.map((index, position) => {
      const name = payload.labels[index];
      if (typeof name !== "string" || !name.trim()) fail(`Missing localized name for ${context} (${LOCALES[position]}).`);
      if (LOCALES[position] === "rs-cyr" && /[A-Za-z]/.test(name)) {
        fail(`Serbian Cyrillic taxonomy label contains Latin text: ${context}.`);
      }
      return [LOCALES[position], name];
    }));
  };
  const parents = payload.parents.map((row) => {
    if (!Array.isArray(row) || row.length !== 4 + LOCALES.length ||
        !Number.isInteger(row[0]) || typeof row[1] !== "string" ||
        !["h", "a", "e"].includes(row[2]) || !Number.isInteger(row[3])) {
      fail("Invalid reviewed parent taxonomy row.");
    }
    return {
      id: row[0],
      slug: row[1],
      group: row[2],
      order: row[3],
      names: namesFor(row.slice(4), `parent ${row[0]}`),
      children: [],
    };
  });
  const children = payload.children.map((row) => {
    if (!Array.isArray(row) || row.length !== 3 + LOCALES.length ||
        !Number.isInteger(row[0]) || !Number.isInteger(row[1]) || typeof row[2] !== "string") {
      fail("Invalid reviewed child taxonomy row.");
    }
    return {
      id: row[0],
      parentId: row[1],
      slug: row[2],
      names: namesFor(row.slice(3), `child ${row[0]}`),
    };
  });
  const parentById = new Map(parents.map((parent) => [parent.id, parent]));
  if (parents.length !== EXPECTED_PARENTS || children.length !== EXPECTED_CHILDREN ||
      parentById.size !== parents.length || new Set(children.map((child) => child.id)).size !== children.length) {
    fail(`Reviewed taxonomy must contain ${EXPECTED_PARENTS}/${EXPECTED_CHILDREN} unique parent/child IDs; found ${parents.length}/${children.length}.`);
  }
  for (const child of children) {
    const parent = parentById.get(child.parentId);
    if (!parent) fail(`Child ${child.id} refers to missing parent ${child.parentId}.`);
    parent.children.push(child);
  }
  return { parents, children, parentById };
}

function recordMap(value, context) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(`Missing ${context} localization map.`);
  }
  return value;
}

function copyFor(localeData, level, id, locale) {
  const copy = recordMap(localeData[level], `${locale}.${level}`)[String(id)];
  if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
    fail(`Missing ${locale}.${level}[${id}] category description.`);
  }
  if (typeof copy.description !== "string" || copy.description.trim() === "") {
    fail(`Missing ${locale}.${level}[${id}].description.`);
  }
  for (const key of ["shortDescription", "seoTitle", "seoDescription"]) {
    if (copy[key] !== undefined && typeof copy[key] !== "string") {
      fail(`Invalid ${locale}.${level}[${id}].${key}; expected plain text.`);
    }
  }
  if (copy.keywords !== undefined && typeof copy.keywords !== "string" &&
      (!Array.isArray(copy.keywords) || copy.keywords.some((value) => typeof value !== "string"))) {
    fail(`Invalid ${locale}.${level}[${id}].keywords.`);
  }
  return copy;
}

function keywordsFor(value) {
  const keywords = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  return [...new Set(keywords.map((keyword) => keyword.trim()).filter(Boolean))];
}

const cyrillicToLatin = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "dj", е: "e", ж: "z", з: "z", и: "i", ј: "j", к: "k", л: "l", љ: "lj",
  м: "m", н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t", ћ: "c", у: "u", ф: "f", х: "h", ц: "c", ч: "c", џ: "dz", ш: "s",
  ѓ: "gj", ѕ: "dz", ќ: "kj",
};

function urlSlug(value) {
  return [...value.toLocaleLowerCase()]
    .map((character) => cyrillicToLatin[character] ?? character)
    .join("")
    .replace(/đ/g, "d")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function localRouteSlug(item, siblings, locale) {
  const candidate = urlSlug(item.names[locale]) || "usluga";
  const collision = siblings.some((other) =>
    other.slug === candidate || (other.id !== item.id && urlSlug(other.names[locale]) === candidate));
  return collision ? `${candidate}-${item.id}` : candidate;
}

function localeGroupLabel(locale, group) {
  return GROUP_NAMES[locale][group];
}

function makePage({ locale, parent, child, copy, parents }) {
  const market = COUNTRY_ROUTES[locale];
  const isChild = Boolean(child);
  const item = child ?? parent;
  const itemName = item.names[locale];
  const parentName = parent.names[locale];
  const sectionPath = `/${market.base}/${market.section}`;
  const parentPath = `${sectionPath}/${localRouteSlug(parent, parents, locale)}`;
  const canonicalPath = isChild
    ? `${parentPath}/${localRouteSlug(item, parent.children, locale)}`
    : parentPath;
  const title = copy.seoTitle || itemName;
  const description = copy.seoDescription ||
    copy.description ||
    copy.shortDescription ||
    `Pregled usluge ${itemName} u državi ${market.countryName}.`;
  if (description.trim() === "") fail(`Empty SEO description for ${locale} category ${item.id}.`);
  const shortDescription = copy.shortDescription || description;
  const breadcrumbs = [
    { name: market.countryName, url: `${ORIGIN}/${market.base}` },
    { name: market.sectionName, url: `${ORIGIN}${sectionPath}` },
  ];
  if (isChild) {
    breadcrumbs.push({ name: parentName, url: `${ORIGIN}${parentPath}` });
  }
  breadcrumbs.push({ name: itemName, url: `${ORIGIN}${canonicalPath}` });

  return {
    locale,
    lang: market.lang,
    ogLocale: market.ogLocale,
    parentRelation: market.parentRelation,
    countryName: market.countryName,
    groupName: localeGroupLabel(locale, parent.group),
    sectionName: market.sectionName,
    sectionPath,
    title,
    description,
    keywords: keywordsFor(copy.keywords),
    canonicalPath,
    canonical: `${ORIGIN}${canonicalPath}`,
    itemName,
    parentName,
    parentPath,
    shortDescription,
    fullDescription: copy.description,
    breadcrumbs,
  };
}

function validateUniqueMetadata(metadataRows) {
  for (const locale of LOCALES) {
    const titles = new Set();
    const descriptions = new Set();
    for (const page of metadataRows.filter((row) => row.locale === locale)) {
      if (titles.has(page.title)) fail(`Duplicate ${locale} SEO title: ${page.title}`);
      if (descriptions.has(page.description)) fail(`Duplicate ${locale} SEO description: ${page.description}`);
      titles.add(page.title);
      descriptions.add(page.description);
    }
  }
}

export async function generateCountryCategorySeoManifest(outputPaths = []) {
  const { parents, children, parentById } = await readCatalogue();
  const localeData = Object.fromEntries(await Promise.all(LOCALES.map(async (locale) => [
    locale,
    await readUtf8Json(path.join(ROOT, `src/lib/category-localizations/${LOCALE_FILES[locale]}.json`)),
  ])));
  const routes = {};
  const metadataRows = [];

  for (const locale of LOCALES) {
    const catalogue = localeData[locale];
    for (const parent of parents) {
      const copy = copyFor(catalogue, "parents", parent.id, locale);
      const page = makePage({ locale, parent, copy, parents });
      if (!routes[page.canonicalPath]) {
        routes[page.canonicalPath] = { defaultLocale: locale, variants: {} };
      }
      if (locale === "rs-lat") routes[page.canonicalPath].defaultLocale = "rs-lat";
      routes[page.canonicalPath].variants[locale] = page;
      metadataRows.push(page);
    }
    for (const child of children) {
      const parent = parentById.get(child.parentId);
      const copy = copyFor(catalogue, "children", child.id, locale);
      const page = makePage({ locale, parent, child, copy, parents });
      if (!routes[page.canonicalPath]) {
        routes[page.canonicalPath] = { defaultLocale: locale, variants: {} };
      }
      if (locale === "rs-lat") routes[page.canonicalPath].defaultLocale = "rs-lat";
      routes[page.canonicalPath].variants[locale] = page;
      metadataRows.push(page);
    }
  }

  if (metadataRows.length !== LOCALES.length * (EXPECTED_PARENTS + EXPECTED_CHILDREN)) {
    fail("Not all localized category routes were included in the manifest.");
  }
  validateUniqueMetadata(metadataRows);
  const sortedRoutes = Object.fromEntries(Object.entries(routes).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  const manifest = {
    schemaVersion: 1,
    site: "mojmajstor.eu",
    contentType: "static-publication-seo",
    taxonomy: { parents: EXPECTED_PARENTS, children: EXPECTED_CHILDREN },
    locales: LOCALES,
    routeCount: Object.keys(sortedRoutes).length,
    routes: sortedRoutes,
  };
  const json = `${JSON.stringify(manifest, null, 2)}\n`;
  for (const outputPath of outputPaths) {
    const absolutePath = path.isAbsolute(outputPath) ? outputPath : path.resolve(ROOT, outputPath);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, json, "utf8");
  }
  return manifest;
}

const args = process.argv.slice(2);
const outputPaths = [];
for (let index = 0; index < args.length; index += 1) {
  if (args[index] === "--output" && args[index + 1]) outputPaths.push(args[++index]);
  else fail(`Unknown argument: ${args[index]}`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try {
    const manifest = await generateCountryCategorySeoManifest(outputPaths.length
      ? outputPaths
      : ["public/php/country-category-seo-manifest.json"]);
    process.stdout.write(`Generated ${manifest.routeCount} country category routes from localized descriptions.\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}