import { writeFileSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const { recipes } = await import("../../artifacts/fagyi/src/lib/data.js");

const dataDir = resolve(__dirname, "../../artifacts/api-server/data");
mkdirSync(dataDir, { recursive: true });

const out = resolve(dataDir, "recipes.json");
writeFileSync(out, JSON.stringify(recipes, null, 2), "utf-8");

console.log(`Migrated ${(recipes as unknown[]).length} recipes → ${out}`);
