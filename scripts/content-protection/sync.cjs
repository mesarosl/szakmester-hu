const fs = require("node:fs/promises");
const path = require("node:path");
const markets = require("./markets.cjs");

async function sync() {
  const files = (await fs.readdir(path.join(__dirname, "module"))).sort();
  for (const [site, domain] of Object.entries(markets)) {
    const artifact = path.resolve(__dirname, "../../artifacts", site);
    const destination = path.join(artifact, "public/php/content-protection");
    await fs.mkdir(destination, { recursive: true });
    for (const file of files) await fs.copyFile(path.join(__dirname, "module", file), path.join(destination, file));
    await fs.writeFile(path.join(artifact, "CONTENT_PROTECTION.md"),
      `# ${domain} — tartalommásolás elleni modul\n\n` +
      "Állapot: előkészített, **inaktív**. A PHP és a frontend kapcsolója egyaránt kikapcsolt; " +
      "nincs beillesztve az oldalba, nincs útvonal- vagy .htaccess-módosítás.\n\n" +
      "Közös forrás és bekötési/ellenőrzési útmutató: `../../scripts/content-protection/README.md`.\n" +
      "10 GET-oldallekérés megengedett gördülő 1 másodpercben; a 11. kérés 60 másodperces gyanús jelölést indít. " +
      "A válasz 429-es, generált kamu HTML, no-store/noindex fejlécekkel. Admin, belépés, API és statikus fájlok kivételek. " +
      "Ez nem teljes másolásvédelem vagy jogosultság-ellenőrzés; az éles bekapcsolás külön jóváhagyást igényel.\n");
  }
  console.log("Synced inactive module and site notes to all seven national artifacts.");
}
sync().catch(() => { console.error("Content protection sync failed."); process.exitCode = 1; });
