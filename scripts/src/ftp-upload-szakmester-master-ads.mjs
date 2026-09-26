/**
 * Narrow Loopia upload: master ads and a main-admin credential rotation.
 * Never upload the mutable data/ or admin-data/ directories.
 */
import { Client } from "/home/runner/workspace/node_modules/.pnpm/basic-ftp@6.0.1/node_modules/basic-ftp/dist/index.js";
import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const dist = join(root, "artifacts/szakmester/dist-static");
const password = process.env.SZAKMESTER_ADMIN_NEW_PASSWORD;
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: ftpPassword } = process.env;
const remoteRoot = process.env.FTP_DIR || "/szakmester.hu/public_html/";
if (!host || !user || !ftpPassword || typeof password !== "string" || password.length < 16) {
  throw new Error("FTP hozzáférés és legalább 16 karakteres új adminjelszó szükséges.");
}
const phpFiles = [
  "admin/master-ads-panel.php", "php/master-ads-eligibility.php", "php/master-ads.php",
];
const html = readFileSync(join(dist, "index.static.html"), "utf8");
const assets = [...new Set([...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1]))];
if (assets.length < 2 || !assets.some(f => f.endsWith(".js"))) throw new Error("Érvénytelen statikus build.");
const files = [
  ...phpFiles, "images/master-ads-community.jpg", ...assets, "index.html", "admin/index.php",
];
for (const file of files) {
  const source = join(dist, file === "index.html" ? "index.static.html" : file);
  if (!existsSync(source)) throw new Error(`Hiányzó build fájl: ${file}`);
}
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const norm = text => text.replace(/\/assets\/[^"' ]+\.(?:js|css)/g, value =>
  value.endsWith(".js") ? "/assets/__HASH__.js" : "/assets/__HASH__.css");
const dir = mkdtempSync(join(tmpdir(), "sz-master-ads-upload-"));
const client = new Client(30_000);
try {
  await client.access({ host, user, password: ftpPassword, secure: true });
  await client.cd(remoteRoot);
  const htaccess = join(dir, "htaccess");
  await client.downloadTo(htaccess, "admin-data/.htaccess");
  if (!readFileSync(htaccess, "utf8").includes("Deny from all")) {
    throw new Error("A védett adatmappa hozzáférésvédelme nem igazolt.");
  }
  const backup = new Map();
  for (const [i, file] of files.entries()) {
    const existing = await client.size(file).then(() => true).catch(() => false);
    if (!existing) {
      if (file === "index.html" || file === "admin/index.php") throw new Error(`Hiányzó éles alapfájl: ${file}`);
      backup.set(file, null);
      continue;
    }
    const snapshot = join(dir, `before-${i}`);
    await client.downloadTo(snapshot, file);
    backup.set(file, snapshot);
    const current = readFileSync(snapshot);
    const local = readFileSync(join(dist, file === "index.html" ? "index.static.html" : file));
    if (sha(current) === sha(local)) continue;
    if (file === "admin/index.php") {
      const baseline = execFileSync("git", ["show",
        "117a18dfd:artifacts/szakmester/public/admin/index.php"], { cwd: root });
      if (sha(current) !== sha(baseline)) throw new Error("Az éles admin eltér az ellenőrzött alapverziótól.");
    } else if (file === "index.html") {
      if (norm(current.toString("utf8")) !== norm(local.toString("utf8"))) {
        throw new Error("Az éles belépő HTML eltér az ellenőrzött alapverziótól.");
      }
    } else {
      throw new Error(`Éles fájlütközés: ${file}`);
    }
  }
  if (await client.size("admin-data/admin-credentials.php").then(() => true).catch(() => false)) {
    throw new Error("Már létezik éles admin hitelesítési fájl; a forgatást külön kell ellenőrizni.");
  }
  console.log("Az éles alapverzió és a védett adatmappa ellenőrzése sikeres.");
  if (process.argv.includes("--check")) {
    console.log("Csak ellenőrzés történt, fájl nem módosult.");
  } else {
    const hash = execFileSync("php", ["-r",
      'echo password_hash(getenv("SZAKMESTER_ADMIN_NEW_PASSWORD"), PASSWORD_DEFAULT);'],
    { env: process.env, encoding: "utf8" });
    if (!/^\$2y\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) throw new Error("A jelszó hash-elése sikertelen.");
    const config = join(dir, "admin-credentials.php");
    writeFileSync(config, `<?php\nreturn [\n  'passwordHash' => '${hash}',\n  'sessionKey' => '${randomBytes(32).toString("hex")}',\n];\n`, { mode: 0o600 });
    chmodSync(config, 0o600);
    execFileSync("php", ["-l", config], { stdio: "ignore" });
    await client.uploadFrom(config, "admin-data/admin-credentials.php");
    const authReadback = join(dir, "credential-readback");
    await client.downloadTo(authReadback, "admin-data/admin-credentials.php");
    if (sha(readFileSync(authReadback)) !== sha(readFileSync(config))) throw new Error("Hitelesítési fájl visszaolvasása sikertelen.");
    const uploaded = [];
    try {
      for (const file of files) {
        const local = join(dist, file === "index.html" ? "index.static.html" : file);
        if (backup.get(file) && sha(readFileSync(backup.get(file))) === sha(readFileSync(local))) continue;
        uploaded.push(file);
        await client.uploadFrom(local, file);
        const verified = join(dir, `verified-${uploaded.length}`);
        await client.downloadTo(verified, file);
        if (sha(readFileSync(verified)) !== sha(readFileSync(local))) throw new Error(`Visszaolvasási hiba: ${file}`);
        console.log(`Ellenőrizve: ${file}`);
      }
      console.log("Célzott feltöltés befejezve; éles adatok nem módosultak.");
    } catch (error) {
      for (const file of uploaded.reverse()) {
        const previous = backup.get(file);
        if (previous) await client.uploadFrom(previous, file);
        else await client.remove(file);
      }
      await client.remove("admin-data/admin-credentials.php");
      throw error;
    }
  }
} finally {
  client.close();
  rmSync(dir, { recursive: true, force: true });
}