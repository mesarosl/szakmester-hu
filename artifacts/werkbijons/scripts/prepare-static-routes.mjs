import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { routes } from "./route-manifest.mjs";

const dist = path.resolve(import.meta.dirname, "../dist/public");
const sourceCatalog = path.resolve(import.meta.dirname, "../src/data/category-catalog.nl.json");
const publicCatalog = path.join(dist, "data/category-catalog.nl.json");
const sourceHtaccess = path.resolve(import.meta.dirname, "../public/.htaccess");
const publicHtaccess = path.join(dist, ".htaccess");

const catalogBytes = await readFile(sourceCatalog);
let catalog;
try {
  catalog = JSON.parse(catalogBytes.toString("utf8"));
} catch {
  throw new Error("Generated Dutch category catalogue is not valid JSON.");
}
if (!catalog || !Array.isArray(catalog.groups) ||
    !Array.isArray(catalog.parents) || !Array.isArray(catalog.children)) {
  throw new Error("Generated Dutch category catalogue does not match the public route schema.");
}
await mkdir(path.dirname(publicCatalog), { recursive: true });
await copyFile(sourceCatalog, publicCatalog);

for (const route of routes) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await copyFile(path.join(dist, "index.html"), path.join(directory, "index.html"));
}

// Keep the category-only PHP dispatcher rules byte-for-byte intact after route preparation.
await copyFile(sourceHtaccess, publicHtaccess);

console.log(`Prepared ${routes.length} standalone deep-link entries.`);

// The same approved catalogue drives the XML URLs and browser routes.
const xmlEscape = (value) => String(value).replace(/[<>&"']/g, char => ({
  "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
}[char]));
const pages = ["", ...routes.map(route => `${route}/`)];
for (const parent of catalog.parents) {
  pages.push(`categorieen/${encodeURIComponent(parent.urlSlug)}/`);
}
for (const child of catalog.children) {
  const parent = catalog.parents.find(item => String(item.id) === String(child.parentId));
  if (!parent) throw new Error(`Orphan Dutch child category: ${child.id}`);
  pages.push(`categorieen/${encodeURIComponent(parent.urlSlug)}/${encodeURIComponent(child.urlSlug)}/`);
}
const origin = "https://www.werkbijons.eu/";
await writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(pages)].map(page => `<url><loc>${xmlEscape(origin + page)}</loc></url>`).join("\n")}\n</urlset>\n`);