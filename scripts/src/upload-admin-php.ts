import * as ftp from "basic-ftp";
import path from "path";
import fs from "fs";

const dir = process.env.FTP_DIR ?? "/szakmester.hu/public_html/";
const distDir = path.resolve(import.meta.dirname, "../../artifacts/szakmester/dist-static");
const adminFile = path.join(distDir, "admin", "index.php");

if (!fs.existsSync(adminFile)) {
  console.error("❌ Nem található:", adminFile);
  process.exit(1);
}
console.log(`📐 Helyi fájl: ${adminFile} (${fs.statSync(adminFile).size} byte)`);

const client = new ftp.Client();
client.ftp.verbose = false;

try {
  await client.access({
    host: process.env.FTP_HOST!,
    user: process.env.FTP_USER!,
    password: process.env.FTP_PASSWORD!,
    secure: false,
  });

  const adminDir = dir + "admin/";
  await client.ensureDir(adminDir);
  await client.cd(adminDir);

  // Töröljük és újra feltöltjük, hogy biztosan felülírja
  try {
    await client.remove("index.php");
    console.log("🗑️  Régi fájl törölve a szerverről");
  } catch {
    console.log("ℹ️  Törlés sikertelen (lehet, nem volt)");
  }

  await client.uploadFrom(adminFile, "index.php");

  const list = await client.list();
  const remote = list.find(f => f.name === "index.php");
  console.log(`✅ Admin PHP feltöltve! Szerver méret: ${remote?.size ?? "?"} byte`);

  if (remote && remote.size !== fs.statSync(adminFile).size) {
    console.warn("⚠️  Méret eltérés! Helyi:", fs.statSync(adminFile).size, "Szerver:", remote.size);
  } else {
    console.log("✅ Méret egyezik — sikeres feltöltés");
  }
} finally {
  client.close();
}
