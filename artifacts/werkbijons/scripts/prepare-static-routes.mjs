import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { routes } from "./route-manifest.mjs";

const dist = path.resolve(import.meta.dirname, "../dist/public");

for (const route of routes) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await copyFile(path.join(dist, "index.html"), path.join(directory, "index.html"));
}

console.log(`Prepared ${routes.length} standalone deep-link entries.`);