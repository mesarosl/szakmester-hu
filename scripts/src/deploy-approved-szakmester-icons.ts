/**
 * One-time, guarded Loopia release of the owner's approved 149 monochrome icons.
 * Only new static files, the entry, admin renderer and live category icon values change.
 * Usage: pnpm --filter @workspace/scripts exec tsx src/deploy-approved-szakmester-icons.ts --check
 */
import * as ftp from "basic-ftp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

const root = path.resolve(import.meta.dirname, "../..");
const dist = path.join(root, "artifacts/szakmester/dist-static");
const publicDir = path.join(root, "artifacts/szakmester/public");
const mapping = fs.readFileSync(path.join(root, "docs/szakmester-vonalas-ikonterv.tsv"), "utf8")
  .split("\n").filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split("\t") as [string, string]);
const icons = new Map(mapping.map(([id]) => [Number(id), `icons/categories/${id}.svg`]));
if (mapping.length !== 149 || icons.size !== 149 || new Set(mapping.map(([, icon]) => icon)).size !== 149) {
  throw new Error("Expected exactly 149 distinct approved icons");
}
const htmlFile = path.join(dist, "index.static.html");
const html = fs.readFileSync(htmlFile, "utf8");
const bundles = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:css|js))"/g)].map((m) => m[1]);
if (bundles.length !== 2 || !html.includes("__SZ_TITLE__")) throw new Error("Unexpected static build");
const hash = (content: Buffer | string) => createHash("sha256").update(content).digest("hex");
const remoteDir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("FTP access not configured");
const client = new ftp.Client(30_000);
client.ftp.verbose = false;
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "approved-szakmester-icons-"));
const remoteAdmin = path.join(temp, "admin.php");
const remoteIndex = path.join(temp, "index.html");
const remoteCats = path.join(temp, "categories.json");
const proposedCats = path.join(temp, "categories-proposed.json");
const checkOnly = process.argv.includes("--check");
const originalAdminHash = "9b6ae56cad0f8b94b1ac46bb7d808efb747686272a8ca87e08894f16f8377d4a";
const originalFiles: Array<[string, string]> = [
  ["admin/index.php", remoteAdmin],
  ["index.html", remoteIndex],
  ["data/categories.json", remoteCats],
];
const changed = new Set<string>();

try {
  await client.access({ host, user, password, secure: false });
  await client.cd(remoteDir);
  for (const [remote, local] of originalFiles) await client.downloadTo(local, remote);
  if (hash(fs.readFileSync(remoteAdmin)) !== originalAdminHash) {
    throw new Error("The live admin differs from the reviewed pre-change version; reconcile before upload");
  }
  const oldEntry = fs.readFileSync(remoteIndex, "utf8");
  if (!oldEntry.includes("/assets/index.static-") || !oldEntry.includes("__SZ_TITLE__")) {
    throw new Error("Unexpected live entry; stopping");
  }
  const original = JSON.parse(fs.readFileSync(remoteCats, "utf8")) as Array<Record<string, unknown>>;
  if (!Array.isArray(original)) throw new Error("Live category file is not an array");
  const active = original.filter((row) => row.isActive === true);
  if (active.length !== 149 || new Set(active.map((row) => row.id)).size !== 149 ||
    active.some((row) => typeof row.id !== "number" || !icons.has(row.id)) ||
    original.some((row) => row.isActive !== true && icons.has(row.id as number))) {
    throw new Error("The approved mapping no longer matches the 149 live active category IDs");
  }
  const updated = original.map((row) => row.isActive === true
    ? { ...row, icon: icons.get(row.id as number) }
    : row);
  if (original.some((row, i) => Object.keys(row).some((key) =>
    key !== "icon" && JSON.stringify(row[key]) !== JSON.stringify(updated[i][key])))) {
    throw new Error("Unexpected non-icon category change");
  }
  fs.writeFileSync(proposedCats, JSON.stringify(updated, null, 2) + "\n");
  const files: Array<[string, string]> = [
    ...mapping.map(([id]): [string, string] => [
      path.join(dist, "icons/categories", `${id}.svg`), `icons/categories/${id}.svg`,
    ]),
    ...bundles.map((file): [string, string] => [path.join(dist, file), file]),
    [path.join(publicDir, "admin/index.php"), "admin/index.php"],
    [htmlFile, "index.html"],
    [proposedCats, "data/categories.json"],
  ];
  for (const [file] of files) if (!fs.existsSync(file)) throw new Error(`Missing release file: ${file}`);
  console.log(`Preflight OK: ${active.length} live active categories, ${mapping.length} distinct icon files, immutable category fields preserved.`);
  if (checkOnly) {
    console.log("Dry run only; nothing uploaded.");
  } else {
    try {
      await client.ensureDir("icons/categories");
      await client.cd(remoteDir);
      for (const [local, remote] of files) {
        // For mutable data, reject concurrent edits that happened after the preflight.
        if (remote === "data/categories.json") {
          const latest = path.join(temp, "categories-latest.json");
          await client.downloadTo(latest, remote);
          if (hash(fs.readFileSync(latest)) !== hash(fs.readFileSync(remoteCats))) {
            throw new Error("Live categories changed during upload; data was not replaced");
          }
        }
        const exists = await client.size(remote).then(() => true).catch(() => false);
        if (exists && remote.startsWith("icons/categories/")) {
          const previous = path.join(temp, `existing-${path.basename(remote)}`);
          await client.downloadTo(previous, remote);
          if (hash(fs.readFileSync(previous)) !== hash(fs.readFileSync(local))) {
            throw new Error(`Icon file already exists with different content: ${remote}`);
          }
          continue;
        }
        if (exists && remote.startsWith("assets/")) {
          const previous = path.join(temp, `existing-${path.basename(remote)}`);
          await client.downloadTo(previous, remote);
          if (hash(fs.readFileSync(previous)) !== hash(fs.readFileSync(local))) {
            throw new Error(`Versioned asset already exists with different content: ${remote}`);
          }
          continue;
        }
        await client.uploadFrom(local, remote);
        changed.add(remote);
        const back = path.join(temp, `readback-${path.basename(remote)}`);
        await client.downloadTo(back, remote);
        if (hash(fs.readFileSync(local)) !== hash(fs.readFileSync(back))) {
          throw new Error(`Readback mismatch: ${remote}`);
        }
      }
      console.log("Live upload and FTP readback complete: 149 icons, frontend, admin and icon-only category data.");
    } catch (error) {
      for (const [remote, local] of originalFiles) {
        if (changed.has(remote)) await client.uploadFrom(local, remote);
      }
      throw error;
    }
  }
} finally {
  client.close();
  fs.rmSync(temp, { recursive: true, force: true });
}