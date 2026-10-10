const fs = require("node:fs/promises");
const path = require("node:path");
const markets = require("./markets.cjs");
const activation = require("./activation.json");
const frontendOnly = require("./frontend-only.json");
const liveStatus = require("./live-status.json");
const publicCrawlerAccess = require("./public-crawler-access.json");
const { routing, phpHook, activatedConfig, frontendHtml } = require("./integration.cjs");

async function sync() {
  const files = (await fs.readdir(path.join(__dirname, "module"))).sort();
  for (const [site, domain] of Object.entries(markets)) {
    const artifact = path.resolve(__dirname, "../../artifacts", site);
    const destination = path.join(artifact, "public/php/content-protection");
    await fs.mkdir(destination, { recursive: true });
    for (const file of files) {
      let bytes = await fs.readFile(path.join(__dirname, "module", file));
      if (file === "config.php" && activation[site]) {
        let config = activatedConfig(bytes.toString("utf8"), site);
        if (frontendOnly.includes(site)) config = config.replace("'enabled' => true", "'enabled' => false");
        bytes = Buffer.from(config);
      }
      if (file === "config.php" && publicCrawlerAccess[site]) {
        bytes = Buffer.from(bytes.toString("utf8").replace(/('enabled'\s*=>\s*)true\b/g, "$1false"));
      }
      await fs.writeFile(path.join(destination, file), bytes);
    }
    if (activation[site]) {
      // Source integration preserves each artifact's own current HTML/PHP, not a stale live copy.
      const entry = path.join(artifact, "index.html");
      let html = await fs.readFile(entry, "utf8");
      const js = await fs.readFile(path.join(__dirname, "module/content-protection.js"), "utf8");
      const css = await fs.readFile(path.join(__dirname, "module/content-protection.css"), "utf8");
      html = frontendHtml(html, css, js);
      await fs.writeFile(entry, html);
      const htaccess = path.join(artifact, "public/.htaccess");
      let oldRouting = "";
      try { oldRouting = await fs.readFile(htaccess, "utf8"); } catch (error) { if (error.code !== "ENOENT") throw error; }
      let hasPhpRoot = false;
      try { await fs.access(path.join(artifact, "public/index.php")); hasPhpRoot = true; } catch (_) {}
      if (frontendOnly.includes(site)) {
        const preserved = oldRouting.replace(/# BEGIN SITE CONTENT PROTECTION[\s\S]*?# END SITE CONTENT PROTECTION\n?/, "");
        if (preserved.trim()) await fs.writeFile(htaccess, preserved);
        else if (oldRouting.includes("# BEGIN SITE CONTENT PROTECTION")) await fs.unlink(htaccess);
      } else await fs.writeFile(htaccess, routing(oldRouting, !hasPhpRoot));
      for (const file of (frontendOnly.includes(site) ? [] : site === "werkbijons" ? ["categorieen/index.php"] : ["index.php"])) {
        const filename = path.join(artifact, "public", file);
        try { await fs.writeFile(filename, phpHook(await fs.readFile(filename, "utf8"), file.includes("/"))); }
        catch (error) { if (error.code !== "ENOENT") throw error; }
      }
    }
    await fs.writeFile(path.join(artifact, "CONTENT_PROTECTION.md"),
      `# ${domain} — tartalommásolás elleni modul\n\n` +
      (publicCrawlerAccess[site] ? "Állapot: **nyilvános keresőrobot-hozzáférés engedélyezve**, a PHP sebességalapú robotkorlátozás kikapcsolva. A privát jogosultságkezelés változatlan; a böngészős másolásvédelem külön funkció.\n\n" : activation[site] ? (frontendOnly.includes(site)
        ? "Állapot: **böngészős védelem**, PHP-korlátozás kikapcsolva. A Loopia statikus főoldalán a rewrite-os PHP-bekötés nem érvényesült; a tartalom és az indulás előtti állapot változatlan.\n\n"
        : "Állapot: **aktiválásra jóváhagyott**, PHP- és frontend-bekötéssel. A Loopia-ellenőrzés eredményét az aktiválási jegyzőkönyv rögzíti.\n\n")
        : "Állapot: előkészített, **inaktív**. Nincs nyilvános indulás vagy útvonal-módosítás; az olasz DNS és főoldali belépő hiányzik.\n\n") +
      "Közös forrás és bekötési/ellenőrzési útmutató: `../../scripts/content-protection/README.md`.\n" +
      "10 GET-oldallekérés megengedett gördülő 1 másodpercben; a 11. kérés 60 másodperces gyanús jelölést indít. " +
      "A válasz 429-es, generált kamu HTML, no-store/noindex fejlécekkel. Admin, belépés, API és statikus fájlok kivételek. " +
      "A privát tárhely legfeljebb 5000 IP-számlálót tart; új IP-nél az egy órája inaktív rekordokból legfeljebb 64-et töröl, közös zárolás alatt. " +
      "Ez nem teljes másolásvédelem vagy jogosultság-ellenőrzés. A számlálótár hibája explicit 503, nem hallgatag megkerülés.\n" +
      "\nKapcsolati kivétel: a `selectable-contact` mezők és leszármazottaik kijelölhetők/másolhatók, a telefon-, e-mail-, WhatsApp- és Viber-linkek működnek. A már nyilvános részletnézetek kapcsolati linkjei mobilbarát narancs/kék gombot kapnak. Csak meglévő, látható adatok; privát vagy feloldásra váró adatokhoz nincs új hozzáférés.\n" +
      `\nLoopia-éles ellenőrzés (${liveStatus.verifiedOn}): böngészős védelem ${liveStatus.sites[site].frontend ? "**aktív**" : "**inaktív**"}; ` +
      `PHP-korlátozás ${liveStatus.sites[site].backend ? "**aktív, valós párhuzamos HTTP-próbával igazolva**" : "**kikapcsolva**"}. ` +
      "Az indulási szünetek, meglévő tartalom és belépési útvonalak megmaradtak.\n");
  }
  console.log("Synced module, approved integration and site notes; Italian activation remains off.");
}
sync().catch(() => { console.error("Content protection sync failed."); process.exitCode = 1; });
