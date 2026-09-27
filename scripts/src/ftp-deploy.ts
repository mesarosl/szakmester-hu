/**
 * Teljes deploy script — DB export + build + FTP feltöltés
 * 1. Valós adatokat exportál a DB-ből JSON fájlokba
 * 2. Buildi a statikus React oldalt
 * 3. index.static.html → index.html átnevezés (Apache kompatibilitás)
 * 4. Feltölti FTP-n a Loopia szerverre
 *
 * Futtatás: pnpm --filter @workspace/scripts run deploy:ftp
 */
import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";
import { execSync } from "child_process";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DIST = path.resolve(ROOT, "artifacts/szakmester/dist-static");
const PUBLIC_WORKERS = path.resolve(ROOT, "artifacts/szakmester/public/data/jobs.json");

function assertPublicWorkerFeedIsEmpty(file: string) {
  if (!fs.existsSync(file)) {
    throw new Error(`Nyilvános munkakereső-feed nem található: ${file}`);
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf-8"));
  if (!Array.isArray(parsed) || parsed.length !== 0) {
    throw new Error("A publikálás leállt: a nyilvános jobs.json fájlnak üresnek kell lennie.");
  }
}

async function runStep(label: string, fn: () => void | Promise<void>) {
  console.log(`\n${label}`);
  const t0 = Date.now();
  await fn();
  console.log(`   ✓ kész (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}

async function deploy() {
  const host     = process.env.FTP_HOST;
  const user     = process.env.FTP_USER;
  const password = process.env.FTP_PASSWORD;
  const dir      = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";

  if (!host || !user || !password) {
    console.error("❌ Hiányzó env: FTP_HOST, FTP_USER, FTP_PASSWORD");
    process.exit(1);
  }

  console.log("════════════════════════════════════════════");
  console.log("  szakmester.hu → Loopia FTP Deploy");
  console.log("════════════════════════════════════════════");

  // 1. DB export
  await runStep("📦 1/4  Adatok exportálása DB-ből...", () => {
    execSync(
      "pnpm --filter @workspace/scripts run dump:data",
      { stdio: "inherit", cwd: ROOT, env: { ...process.env, PRESERVE_LOOPIA_CATEGORIES: "1" } }
    );
    assertPublicWorkerFeedIsEmpty(PUBLIC_WORKERS);
  });

  // 2. Static build
  await runStep("🔨 2/4  Statikus build...", () => {
    execSync(
      "pnpm --filter @workspace/szakmester exec vite build --config vite.config.static.ts",
      { stdio: "inherit", cwd: ROOT }
    );
  });

  if (!fs.existsSync(DIST)) {
    console.error(`❌ Dist mappa nem található: ${DIST}`);
    process.exit(1);
  }

  // 3. index.static.html → index.html (Apache a "index.html"-t keresi)
  await runStep("📄 3/4  index.html elkészítése...", () => {
    const staticHtml = path.join(DIST, "index.static.html");
    const indexHtml  = path.join(DIST, "index.html");
    if (fs.existsSync(staticHtml)) {
      fs.renameSync(staticHtml, indexHtml);
      console.log("   index.static.html → index.html");
    } else if (fs.existsSync(indexHtml)) {
      console.log("   index.html már létezik");
    } else {
      throw new Error("Sem index.static.html, sem index.html nem található a dist-static-ban!");
    }
    assertPublicWorkerFeedIsEmpty(path.join(DIST, "data", "jobs.json"));
    if (fs.existsSync(path.join(DIST, "admin-data"))) {
      throw new Error("A statikus build tartalmaz admin-data könyvtárat; védett munkakereső-adatok feltöltését megtagadom.");
    }
  });

  // 4. FTP feltöltés
  await runStep(`📤 4/4  FTP feltöltés → ${host}${dir}`, async () => {
    const client = new ftp.Client();
    client.ftp.verbose = false;

    try {
      await client.access({ host, user, password, secure: false });
      await client.ensureDir(dir);
      await client.cd(dir);
      await client.uploadFromDir(DIST);
    } finally {
      client.close();
    }
  });

  console.log("\n════════════════════════════════════════════");
  console.log("  ✅ SIKERES! Az oldal élő a szerveren.");
  console.log("  🌐 https://www.szakmester.hu");
  console.log(`  🕐 ${new Date().toLocaleString("hu-HU")}`);
  console.log("════════════════════════════════════════════\n");
}

deploy().catch((err) => {
  console.error("\n❌ Deploy hiba:", err instanceof Error ? err.message : err);
  process.exit(1);
});
