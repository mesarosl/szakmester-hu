/**
 * Deploy script — build + FTP feltöltés (fachmeister.eu)
 * 1. Buildi a statikus React oldalt
 * 2. index.static.html → index.html átnevezés
 * 3. Feltölti FTP-n a Loopia szerverre
 *
 * Futtatás: pnpm --filter @workspace/scripts run deploy:fachmeister
 */
import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";
import { execSync } from "child_process";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DIST = path.resolve(ROOT, "artifacts/fachmeister/dist-static");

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
  const dir      = "/fachmeister.eu/public_html/";

  if (!host || !user || !password) {
    console.error("❌ Hiányzó env: FTP_HOST, FTP_USER, FTP_PASSWORD");
    process.exit(1);
  }

  console.log("════════════════════════════════════════════");
  console.log("  fachmeister.eu → Loopia FTP Deploy");
  console.log("════════════════════════════════════════════");

  // 1. Static build
  await runStep("🔨 1/3  Statikus build...", () => {
    execSync(
      "pnpm --filter @workspace/fachmeister exec vite build --config vite.config.static.ts",
      { stdio: "inherit", cwd: ROOT }
    );
  });

  if (!fs.existsSync(DIST)) {
    console.error(`❌ Dist mappa nem található: ${DIST}`);
    process.exit(1);
  }

  // 2. index.static.html → index.html
  await runStep("📄 2/3  index.html elkészítése...", () => {
    const staticHtml = path.join(DIST, "index.static.html");
    const indexHtml  = path.join(DIST, "index.html");
    if (fs.existsSync(staticHtml)) {
      fs.renameSync(staticHtml, indexHtml);
      console.log("   index.static.html → index.html");
    } else if (fs.existsSync(indexHtml)) {
      console.log("   index.html már létezik");
    } else {
      throw new Error("Sem index.static.html, sem index.html nem található!");
    }
  });

  // 3. FTP feltöltés
  await runStep(`📤 3/3  FTP feltöltés → ${host}${dir}`, async () => {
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
  console.log("  🌐 https://www.fachmeister.eu");
  console.log(`  🕐 ${new Date().toLocaleString("hu-HU")}`);
  console.log("════════════════════════════════════════════\n");
}

deploy().catch((err) => {
  console.error("\n❌ Deploy hiba:", err instanceof Error ? err.message : err);
  process.exit(1);
});
