import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = ["at", "de"];
const EXPECTED_PARENTS = 142;
const EXPECTED_CHILDREN = 103;
const SITE_NAME = "Fachmeister";
const ORIGIN = "https://www.fachmeister.eu";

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

async function readTaxonomyRows(variableName) {
  const filePath = path.join(ROOT, "src/data/country-taxonomy.ts");
  const source = await readFile(filePath, "utf8");
  const declaration = new RegExp(`const ${variableName}:\\s*[^=]+?=\\s*\\[`);
  const start = source.search(declaration);
  if (start < 0) fail(`Could not find ${variableName} in src/data/country-taxonomy.ts.`);
  const open = source.indexOf("[", start);
  const close = source.indexOf("];", open);
  if (close < 0) fail(`Could not read the ${variableName} taxonomy array.`);
  const rows = [];
  for (const match of source.slice(open + 1, close).matchAll(/^\s*(\[[^\r\n]*\]),?\s*$/gm)) {
    try {
      rows.push(JSON.parse(match[1]));
    } catch {
      fail(`Invalid reviewed taxonomy row in ${variableName}.`);
    }
  }
  return rows;
}

function localizedSlug(label, id) {
  const readable = label
    .toLocaleLowerCase("de")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${readable || "gewerk"}--${id}`;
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

function makePage({ country, locale, parent, child, copy }) {
  const isChild = Boolean(child);
  const item = child ?? parent;
  const itemName = item.label;
  const parentName = parent.label;
  const parentPath = `/${country}/gewerke/${localizedSlug(parentName, parent.id)}`;
  const canonicalPath = isChild
    ? `${parentPath}/${localizedSlug(itemName, item.id)}`
    : parentPath;
  const countryName = country === "at" ? "Österreich" : "Deutschland";
  const sectionPath = `/${country}/gewerke`;
  const authoredTitle = copy.seoTitle;
  const title = authoredTitle
    ? `${authoredTitle} | ${SITE_NAME}`
    : `${itemName} in ${countryName} | ${SITE_NAME}`;
  const description = copy.seoDescription ??
    copy.shortDescription ??
    `${itemName}: Informationen aus dem veröffentlichten Gewerke-Katalog für ${countryName}.`;
  if (description.trim() === "") fail(`Empty SEO description for ${locale} category ${item.id}.`);
  const shortDescription = copy.shortDescription || description;
  const parentUrl = `${ORIGIN}${parentPath}`;
  const breadcrumbs = [
    { name: countryName, url: `${ORIGIN}/${country}` },
    { name: "Gewerke", url: `${ORIGIN}${sectionPath}` },
  ];
  if (isChild) breadcrumbs.push({ name: parentName, url: parentUrl });
  breadcrumbs.push({ name: itemName, url: `${ORIGIN}${canonicalPath}` });

  return {
    locale,
    lang: country === "at" ? "de-AT" : "de-DE",
    ogLocale: country === "at" ? "de_AT" : "de_DE",
    title,
    description,
    keywords: keywordsFor(copy.keywords),
    canonical: `${ORIGIN}${canonicalPath}`,
    canonicalPath,
    country,
    countryName,
    sectionPath,
    itemName,
    parentName,
    parentPath,
    shortDescription,
    fullDescription: copy.description,
    breadcrumbs,
  };
}

function validateUniqueMetadata(routes) {
  for (const locale of LOCALES) {
    const titles = new Set();
    const descriptions = new Set();
    for (const route of Object.values(routes)) {
      const page = route.variants[locale];
      if (!page) continue;
      if (titles.has(page.title)) fail(`Duplicate ${locale} SEO title: ${page.title}`);
      if (descriptions.has(page.description)) fail(`Duplicate ${locale} SEO description: ${page.description}`);
      titles.add(page.title);
      descriptions.add(page.description);
    }
  }
}

export async function generateCountryCategorySeoManifest(outputPaths = []) {
  const parents = await readTaxonomyRows("parentRows");
  const children = await readTaxonomyRows("childRows");
  if (parents.length !== EXPECTED_PARENTS || children.length !== EXPECTED_CHILDREN) {
    fail(`Reviewed taxonomy must contain ${EXPECTED_PARENTS}/${EXPECTED_CHILDREN} parent/child rows; found ${parents.length}/${children.length}.`);
  }
  const parentById = new Map();
  for (const row of parents) {
    if (!Array.isArray(row) || row.length < 3 || !Number.isInteger(row[0]) ||
        typeof row[1] !== "string" || typeof row[2] !== "string" || !row[1]) {
      fail("Invalid reviewed parent taxonomy row.");
    }
    if (parentById.has(row[0])) fail(`Duplicate reviewed parent ID ${row[0]}.`);
    parentById.set(row[0], { id: row[0], sourceSlug: row[1], names: { de: row[2], at: row[3] ?? row[2] } });
  }
  const childrenById = new Map();
  for (const row of children) {
    if (!Array.isArray(row) || row.length < 4 || !Number.isInteger(row[0]) ||
        !Number.isInteger(row[1]) || typeof row[2] !== "string" || typeof row[3] !== "string") {
      fail("Invalid reviewed child taxonomy row.");
    }
    if (childrenById.has(row[0])) fail(`Duplicate reviewed child ID ${row[0]}.`);
    const parent = parentById.get(row[1]);
    if (!parent) fail(`Child ${row[0]} refers to missing parent ${row[1]}.`);
    childrenById.set(row[0], {
      id: row[0],
      parentId: row[1],
      sourceSlug: row[2],
      names: { de: row[3], at: row[4] ?? row[3] },
      parent,
    });
  }

  const localeFiles = Object.fromEntries(await Promise.all(LOCALES.map(async (locale) => [
    locale,
    await readUtf8Json(path.join(ROOT, `src/data/category-localizations/${locale}.json`)),
  ])));
  const routes = {};
  const metadataRows = [];

  for (const country of LOCALES) {
    const catalogue = localeFiles[country];
    for (const parent of parentById.values()) {
      const parentCopy = copyFor(catalogue, "parents", parent.id, country);
      const parentPage = makePage({
        country,
        locale: country,
        parent: { ...parent, label: parent.names[country] },
        copy: parentCopy,
      });
      if (!routes[parentPage.canonicalPath]) {
        routes[parentPage.canonicalPath] = { defaultLocale: country, variants: {} };
      }
      routes[parentPage.canonicalPath].variants[country] = parentPage;
      metadataRows.push([country, parentPage]);
    }
    for (const childData of childrenById.values()) {
      const parent = childData.parent;
      const childCopy = copyFor(catalogue, "children", childData.id, country);
      const childPage = makePage({
        country,
        locale: country,
        parent: { ...parent, label: parent.names[country] },
        child: { ...childData, label: childData.names[country] },
        copy: childCopy,
      });
      if (!routes[childPage.canonicalPath]) {
        routes[childPage.canonicalPath] = { defaultLocale: country, variants: {} };
      }
      routes[childPage.canonicalPath].variants[country] = childPage;
      metadataRows.push([country, childPage]);
    }
  }

  if (metadataRows.length !== LOCALES.length * (EXPECTED_PARENTS + EXPECTED_CHILDREN)) {
    fail("Not all localized category routes were included in the manifest.");
  }
  validateUniqueMetadata(routes);
  const sortedRoutes = Object.fromEntries(Object.entries(routes).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  const manifest = {
    schemaVersion: 1,
    site: "fachmeister.eu",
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