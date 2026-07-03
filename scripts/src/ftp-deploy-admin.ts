/**
 * Admin panel deploy — build + FTP feltöltés a /admin/ mappába
 * Futtatás: pnpm --filter @workspace/scripts run deploy:admin
 */
import * as ftp from "basic-ftp";
import path from "path";
import { execSync } from "child_process";

const ROOT  = path.resolve(import.meta.dirname, "../..");
const DIST  = path.resolve(ROOT, "artifacts/admin-panel/dist/public");

async function deploy() {
  const host     = process.env.FTP_HOST;
  const user     = process.env.FTP_USER;
  const password = process.env.FTP_PASSWORD;
  const baseDir  = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
  const adminDir = baseDir.replace(/\/$/, "") + "/admin/";

  if (!host || !user || !password) {
    console.error("❌ Hiányzó env: FTP_HOST, FTP_USER, FTP_PASSWORD");
    process.exit(1);
  }

  console.log("════════════════════════════════════════════");
  console.log("  Admin Panel → Loopia FTP Deploy");
  console.log("════════════════════════════════════════════");

  // 1. Build
  console.log("\n🔨 1/2  Admin panel build (/admin/ base path)...");
  const t0 = Date.now();
  execSync(
    "pnpm --filter @workspace/admin-panel exec vite build --config vite.config.ts",
    {
      stdio: "inherit",
      cwd: ROOT,
      env: { ...process.env, PORT: "3000", BASE_PATH: "/admin/", NODE_ENV: "production" },
    }
  );
  console.log(`   ✓ kész (${((Date.now() - t0) / 1000).toFixed(1)}s)`);

  // 2. FTP feltöltés
  console.log(`\n📤 2/2  FTP feltöltés → ${host}${adminDir}`);
  const t1 = Date.now();
  const client = new ftp.Client();
  client.ftp.verbose = false;

  try {
    await client.access({ host, user, password, secure: false });
    await client.ensureDir(adminDir);
    await client.cd(adminDir);
    await client.uploadFromDir(DIST);
    console.log(`   ✓ kész (${((Date.now() - t1) / 1000).toFixed(1)}s)`);
  } finally {
    client.close();
  }

  console.log("\n════════════════════════════════════════════");
  console.log("  ✅ SIKERES!");
  console.log("  🌐 https://www.szakmester.hu/admin/");
  console.log(`  🕐 ${new Date().toLocaleString("hu-HU")}`);
  console.log("════════════════════════════════════════════\n");
}

deploy().catch((err) => {
  console.error("\n❌ Deploy hiba:", err instanceof Error ? err.message : err);
  process.exit(1);
});
