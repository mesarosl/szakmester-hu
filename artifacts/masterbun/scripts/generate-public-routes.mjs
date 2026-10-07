import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalogue = JSON.parse(readFileSync(resolve(root, "src/data/category-catalog.ro.json"), "utf8"));
const slug = (value) => value.toLocaleLowerCase("ro-RO").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hasRomanianLabel = (item) => item.name.trim().length > 0 && !/[őű]/i.test(item.name);
const routes = [
  "/", "/mesteri", "/bursa-de-lucrari", "/caut-loc-de-munca", "/categorii", "/sfaturi",
  "/adauga-anunt", "/anunturi-meseriasi", "/anunturi-de-la-mesteri", "/publicitate", "/magazin", "/contact", "/despre-noi",
  "/pachete", "/termeni-si-conditii", "/confidentialitate", "/cookie-uri", "/informatii-legale",
  "/reguli-publicare", "/autentificare", "/inregistrare", "/inregistrare/meserias",
  "/inregistrare/client", "/inregistrare/lucrator",
  "/sfaturi/pregatirea-unei-renovari", "/sfaturi/discutia-cu-meseriasul", "/sfaturi/alegerea-specializarii",
];
for (const parent of catalogue.parents.filter(hasRomanianLabel)) {
  const parentPath = `/categorii/${slug(parent.name)}`;
  routes.push(parentPath);
  const children = catalogue.children.filter((item) => item.parentId === parent.id && hasRomanianLabel(item));
  for (const child of children) {
    const childSlug = slug(child.name);
    const collision = children.filter((item) => slug(item.name) === childSlug);
    const routeSlug = collision.length > 1 && collision[0].id !== child.id ? `${childSlug}-${child.id}` : childSlug;
    routes.push(`${parentPath}/${routeSlug}`);
  }
}
const uniqueRoutes = [...new Set(routes)];
const manifest = `${JSON.stringify({ locale: "ro-RO", domain: "masterbun.ro", routes: uniqueRoutes }, null, 2)}\n`;
writeFileSync(resolve(root, "public-route-manifest.json"), manifest);
writeFileSync(resolve(root, "public/public-route-manifest.json"), manifest);
console.log(`Generated Romanian public route manifest: ${uniqueRoutes.length} routes.`);

if (process.argv.includes("--emit-html")) {
  const output = resolve(root, "dist/public");
  const builtIndex = resolve(output, "index.html");
  const basePath = process.env.BASE_PATH || "/";
  const baseHref = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const staticEntry = readFileSync(builtIndex, "utf8").replace("<head>", `<head><base href="${baseHref}">`);
  for (const route of uniqueRoutes.filter((route) => route !== "/")) {
    const target = resolve(output, route.replace(/^\/+/, ""), "index.html");
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, staticEntry);
  }
  writeFileSync(resolve(output, "public-route-manifest.json"), manifest);
  console.log(`Emitted ${uniqueRoutes.length - 1} native static directory entries.`);
}
