import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(resolve(root, "src/data/category-catalog.pl.json"), "utf8"));
const slug = (value) => value.toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const routes = [
  "/", "/fachowcy", "/gielda-zlecen", "/szukam-pracy", "/kategorie", "/porady", "/ogloszenia-fachowcow", "/sklep",
  "/kontakt", "/o-nas", "/cennik", "/regulamin", "/polityka-prywatnosci", "/pliki-cookie", "/informacje-prawne",
  "/zasady-publikacji", "/dodaj-ogloszenie", "/reklama", "/logowanie", "/rejestracja",
  "/rejestracja/fachowiec", "/rejestracja/zlecajacy", "/rejestracja/pracownik",
  "/porady/przygotowanie-do-remontu", "/porady/rozmowa-z-fachowcem", "/porady/wybor-specjalizacji",
];
for (const parent of data.parents) {
  const parentPath = `/kategorie/${slug(parent.name)}`;
  routes.push(parentPath);
  for (const child of data.children.filter((item) => item.parentId === parent.id)) routes.push(`${parentPath}/${slug(child.name)}`);
}
const manifest = `${JSON.stringify({ locale: "pl-PL", domain: "dobrymistrz.pl", routes: [...new Set(routes)] }, null, 2)}\n`;
writeFileSync(resolve(root, "public-route-manifest.json"), manifest);
writeFileSync(resolve(root, "public/public-route-manifest.json"), manifest);
console.log(`Generated Polish public route manifest: ${routes.length} routes.`);
if (process.argv.includes("--emit-html")) {
  const builtIndex = resolve(root, "dist/public/index.html");
  const basePath = process.env.BASE_PATH || "/";
  const baseHref = basePath.endsWith("/") ? basePath : `${basePath}/`;
  const staticEntry = readFileSync(builtIndex, "utf8").replace("<head>", `<head><base href="${baseHref}">`);
  for (const route of [...new Set(routes)].filter((route) => route !== "/")) {
    const target = resolve(root, "dist/public", route.replace(/^\/+/, ""), "index.html");
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, staticEntry);
  }
  writeFileSync(resolve(root, "dist/public/public-route-manifest.json"), manifest);
  console.log(`Emitted ${routes.length - 1} native static directory entries (no rewrite rules required).`);
}
