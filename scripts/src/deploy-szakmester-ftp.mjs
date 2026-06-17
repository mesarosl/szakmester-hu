/**
 * FTP deploy script — szakmester.hu → Loopia
 * Használat: node scripts/src/deploy-szakmester-ftp.mjs
 *
 * Szükséges env változók (Replit Secrets):
 *   FTP_HOST, FTP_USER, FTP_PASSWORD, FTP_DIR
 */

import { Client } from "/home/runner/workspace/node_modules/.pnpm/basic-ftp@6.0.1/node_modules/basic-ftp/dist/index.js";
import { execSync } from "child_process";
import { existsSync, readdirSync, statSync } from "fs";
import { join } from "path";

const HOST = process.env.FTP_HOST;
const USER = process.env.FTP_USER;
const PASS = process.env.FTP_PASSWORD;
const DIR  = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const DIST = "artifacts/szakmester/dist";

if (!HOST || !USER || !PASS) {
  console.error("❌ Hiányzó env: FTP_HOST, FTP_USER, FTP_PASSWORD szükséges!");
  process.exit(1);
}

// 1. Build
console.log("🔨 Build folyamatban...");
try {
  execSync(
    "pnpm --filter @workspace/szakmester run build",
    { stdio: "inherit", env: { ...process.env, BASE_PATH: "/" } }
  );
} catch {
  console.error("❌ Build sikertelen!");
  process.exit(1);
}

if (!existsSync(DIST)) {
  console.error(`❌ Dist mappa nem található: ${DIST}`);
  process.exit(1);
}

// 2. FTP feltöltés
const client = new Client();
client.ftp.verbose = false;

async function uploadDir(localDir, remoteDir) {
  const entries = readdirSync(localDir);
  for (const entry of entries) {
    const localPath  = join(localDir, entry);
    const remotePath = `${remoteDir}/${entry}`;
    if (statSync(localPath).isDirectory()) {
      try { await client.ensureDir(remotePath); } catch {}
      await uploadDir(localPath, remotePath);
      await client.cd(remoteDir);
    } else {
      process.stdout.write(`  ⬆  ${remotePath}\n`);
      await client.uploadFrom(localPath, entry);
    }
  }
}

try {
  console.log(`\n🔗 Csatlakozás: ${HOST} ...`);
  await client.access({
    host:     HOST,
    user:     USER,
    password: PASS,
    secure:   false,
    port:     21,
  });

  console.log(`📂 Navigálás: ${DIR}`);
  await client.ensureDir(DIR);

  console.log("📤 Feltöltés folyamatban...\n");
  await uploadDir(DIST, DIR);

  console.log("\n✅ Feltöltés sikeres! Az oldal elérhető: https://www.szakmester.hu");
} catch (err) {
  console.error("❌ FTP hiba:", err.message);
  process.exit(1);
} finally {
  client.close();
}
