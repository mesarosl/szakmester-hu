/**
 * Narrow Loopia release of the public webshop UI.
 * Upload only new hashed assets, then switch the public entrypoint.
 * Never upload data/, admin-data/, admin/, or other public files.
 */
import { Client } from "/home/runner/workspace/node_modules/.pnpm/basic-ftp@6.0.1/node_modules/basic-ftp/dist/index.js";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dist = join(process.cwd(), "artifacts/szakmester/dist-static");
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: password } = process.env;
if (!host || !user || !password) throw new Error("Hiányzik a Loopia FTP-kapcsolat.");
const remoteRoot = process.env.FTP_DIR || "/szakmester.hu/public_html/";
const localHtml = join(dist, "index.static.html");
if (!existsSync(localHtml)) throw new Error("Előbb készítse el a statikus buildet.");
const html = readFileSync(localHtml, "utf8");
const assets = [...new Set([...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]))];
if (!assets.some(file => file.endsWith(".js")) || !assets.some(file => file.endsWith(".css"))) {
  throw new Error("Hiányzó statikus JavaScript vagy CSS.");
}
for (const file of assets) if (!existsSync(join(dist, file))) throw new Error(`Hiányzó build-asset: ${file}`);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const normalize = text => text.replace(/\/assets\/[^"' ]+\.(?:js|css)/g, value =>
  value.endsWith(".js") ? "/assets/__HASH__.js" : "/assets/__HASH__.css");
const directory = mkdtempSync(join(tmpdir(), "sz-webshop-upload-"));
const client = new Client(30_000);
const newlyUploaded = [];
let entrypointChanged = false;
try {
  await client.access({ host, user, password, secure: true });
  await client.cd(remoteRoot);
  const previousEntry = join(directory, "previous-index.html");
  await client.downloadTo(previousEntry, "index.html");
  if (normalize(readFileSync(previousEntry, "utf8")) !== normalize(html)) {
    throw new Error("Az éles kezdőlap nem egyezik az ellenőrzött korábbi változattal; feltöltés leállítva.");
  }
  for (const [index, file] of assets.entries()) {
    const exists = await client.size(file).then(() => true).catch(() => false);
    if (exists) {
      const previous = join(directory, `asset-${index}`);
      await client.downloadTo(previous, file);
      if (sha(readFileSync(previous)) !== sha(readFileSync(join(dist, file)))) {
        throw new Error(`Ütköző éles asset: ${file}`);
      }
    }
  }
  console.log(`Ellenőrzött kezdőlap; ${assets.length} verziózott asset.`);
  if (process.argv.includes("--check")) {
    console.log("Csak ellenőrzés történt.");
  } else {
    try {
      for (const [index, file] of assets.entries()) {
        if (await client.size(file).then(() => true).catch(() => false)) continue;
        newlyUploaded.push(file);
        await client.uploadFrom(join(dist, file), file);
        const copy = join(directory, `asset-verified-${index}`);
        await client.downloadTo(copy, file);
        if (sha(readFileSync(copy)) !== sha(readFileSync(join(dist, file)))) {
          throw new Error(`Asset-visszaolvasási hiba: ${file}`);
        }
      }
      entrypointChanged = true;
      await client.uploadFrom(localHtml, "index.html");
      const copy = join(directory, "index-verified.html");
      await client.downloadTo(copy, "index.html");
      if (sha(readFileSync(copy)) !== sha(readFileSync(localHtml))) {
        throw new Error("A kezdőlap visszaolvasása sikertelen.");
      }
      console.log("Nyilvános webshop-felület feltöltve, visszaolvasva; éles adatok érintetlenek.");
    } catch (error) {
      if (entrypointChanged) await client.uploadFrom(previousEntry, "index.html");
      for (const file of newlyUploaded.reverse()) await client.remove(file).catch(() => {});
      throw error;
    }
  }
} finally {
  client.close();
  rmSync(directory, { recursive: true, force: true });
}