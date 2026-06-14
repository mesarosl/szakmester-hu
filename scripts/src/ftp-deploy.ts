import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";

const DIST = path.resolve(import.meta.dirname, "../../artifacts/szakmester/dist-static");

async function deploy() {
  const host     = process.env.FTP_HOST;
  const user     = process.env.FTP_USER;
  const password = process.env.FTP_PASSWORD;
  const dir      = process.env.FTP_DIR ?? "/public_html";

  if (!host || !user || !password) {
    console.error("❌ Hiányzó környezeti változók: FTP_HOST, FTP_USER, FTP_PASSWORD");
    console.error("   Állítsd be őket Replit Secrets-ben, majd futtasd újra.");
    process.exit(1);
  }

  if (!fs.existsSync(DIST)) {
    console.error(`❌ A dist-static mappa nem létezik: ${DIST}`);
    console.error("   Előbb futtasd a buildet: pnpm --filter @workspace/szakmester exec vite build --config vite.config.static.ts");
    process.exit(1);
  }

  const client = new ftp.Client();
  client.ftp.verbose = false;

  try {
    console.log(`\n🔌 Kapcsolódás: ${host}...`);
    await client.access({ host, user, password, secure: false });
    console.log("✅ Kapcsolat felépítve");

    console.log(`📂 Könyvtár: ${dir}`);
    await client.ensureDir(dir);
    await client.cd(dir);

    console.log(`📤 Feltöltés: ${DIST} → ${dir}`);
    console.log("   (Ez eltarthat 1-2 percig a fájlok méretétől függően...)\n");

    await client.uploadFromDir(DIST);

    console.log("\n✅ Kész! Az összes fájl feltöltve.");
    console.log(`🌐 Ellenőrizd: https://www.szakmester.hu`);
  } catch (err) {
    console.error("\n❌ FTP hiba:", err instanceof Error ? err.message : err);
    process.exit(1);
  } finally {
    client.close();
  }
}

deploy();
