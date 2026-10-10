/** Explicit new ADRIAGROUP files only; never overwrite country credentials or logins. */
import { Client } from "../node_modules/basic-ftp/dist/index.js";
import { Readable } from "node:stream";
import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ftp = new Client(20000);
const temporary = mkdtempSync(join(tmpdir(), "adr-setup-private-"));
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const privateRoot = "admin-data/adriagroup-nexus";
const baseUrl = "https://www.szakmester.hu";
const moduleFiles = ["database-config.php", "setup-controller.php", "setup-view.php", "setup.css"];
const deny = "RewriteEngine On\nRewriteRule ^ - [F,L]\n";
const backup = new Map();
const modified = [];
let stage = "configuration";
async function download(remote) {
  const file = join(temporary, randomBytes(8).toString("hex"));
  await ftp.downloadTo(file, remote);
  return readFileSync(file);
}
async function exists(remote) {
  const slash = remote.lastIndexOf("/");
  const dir = slash < 0 ? "." : remote.slice(0, slash);
  return (await ftp.list(dir)).some(item => item.name === remote.slice(slash + 1));
}
async function replace(remote, bytes) {
  if (await exists(remote)) backup.set(remote, await download(remote));
  else backup.set(remote, null);
  await ftp.uploadFrom(Readable.from(bytes), remote);
  modified.push(remote);
  if (hash(await download(remote)) !== hash(bytes)) throw new Error("Fájl-visszaolvasás sikertelen.");
}
try {
  for (const name of ["FTP_HOST", "FTP_USER", "FTP_PASSWORD", "ADRIAGROUP_OWNER_PASSWORD"]) {
    if (!process.env[name]) throw new Error("Hiányzó hozzáférési beállítás.");
  }
  if (process.env.ADRIAGROUP_OWNER_PASSWORD.length < 14) throw new Error("Túl rövid tulajdonosi jelszó.");
  stage = "ftp";
  await ftp.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD, secure: true });
  await ftp.cd("/szakmester.hu/public_html");
  const protectedHashes = {};
  for (const path of ["admin/index.php", "admin-data/admin-credentials.php"]) protectedHashes[path] = hash(await download(path));
  stage = "private-directory";
  await ftp.ensureDir(privateRoot + "/config");
  await ftp.cd("/szakmester.hu/public_html");
  stage = "private-guards";
  for (const path of [privateRoot + "/.htaccess", privateRoot + "/config/.htaccess"]) {
    if (!(await exists(path))) await replace(path, Buffer.from(deny));
    else if (!/denied|Deny from all|\[F,L\]/.test((await download(path)).toString())) {
      throw new Error("Nem igazolt privát hozzáférésvédelem.");
    }
  }
  const guard = privateRoot + "/config/guard-" + randomBytes(8).toString("hex") + ".txt";
  stage = "private-http-check";
  await ftp.uploadFrom(Readable.from("private-access-probe"), guard);
  try {
    const response = await fetch(baseUrl + "/" + guard, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    const body = await response.text();
    let blocked = [403,404].includes(response.status) && !body.includes("private-access-probe");
    if (response.status === 500 && !body.includes("private-access-probe")) {
      // This specific inherited Szakmester deny is known to return 500; verify its baseline.
      const baseline = await fetch(baseUrl + "/admin-data/admin-credentials.php", { redirect: "manual", signal: AbortSignal.timeout(20000) });
      const baselineBody = await baseline.text();
      blocked = baseline.status === 500 && !/passwordHash|sessionKey/.test(baselineBody)
        && /Internal Server Error|500/.test(body);
    }
    if (!blocked) {
      console.log(JSON.stringify({stage, http_status:response.status}));
      throw new Error("A privát könyvtár HTTP-n hozzáférhető.");
    }
  } finally { await ftp.remove(guard); }
  stage = "owner-provision";
  const ownerPath = privateRoot + "/owner.php";
  const keyFile = join(temporary, "key");
  if (!(await exists(ownerPath))) {
    const key = randomBytes(32).toString("base64");
    writeFileSync(keyFile, key, { mode: 0o600 });
    const ownerHash = execFileSync("php", ["-r", 'echo password_hash(getenv("ADRIAGROUP_OWNER_PASSWORD"),PASSWORD_BCRYPT,["cost"=>12]);'], { encoding: "utf8" });
    if (!/^\$2y\$12\$[./A-Za-z0-9]{53}$/.test(ownerHash)) throw new Error("Tulajdonosi hash generálása sikertelen.");
    const bytes = Buffer.from(`<?php\nif (!defined('ADRIAGROUP_INTERNAL')) { http_response_code(404); exit; }\nreturn ['password_hash'=>'${ownerHash}','encryption_key'=>'${key}'];\n`);
    await replace(ownerPath, bytes);
  } else {
    const ownerLocal = join(temporary, "owner.php");
    writeFileSync(ownerLocal, await download(ownerPath), { mode: 0o600 });
    const key = execFileSync("php", ["-r", "define('ADRIAGROUP_INTERNAL',true);$o=require $argv[1];echo $o['encryption_key'];", ownerLocal], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    if (Buffer.from(key, "base64").length !== 32) throw new Error("Érvénytelen mentett titkosítási kulcs.");
    writeFileSync(keyFile, key, { mode: 0o600 });
  }
  // Database config is created only by the manual owner form, never seeded or guessed.
  stage = "module";
  await ftp.ensureDir("services/adriagroup/module");
  await ftp.cd("/szakmester.hu/public_html");
  for (const file of moduleFiles) {
    if (file.endsWith(".php")) execFileSync("php", ["-l", "scripts/adriagroup/module/" + file], { stdio: "ignore" });
    await replace("services/adriagroup/module/" + file, readFileSync("scripts/adriagroup/module/" + file));
  }
  stage = "entry";
  await replace("admin/adriagroup-nexus.php", readFileSync("scripts/adriagroup/adriagroup-nexus.php"));
  stage = "live-login-page";
   const response = await fetch(baseUrl + "/admin/adriagroup-nexus.php?view=database", { redirect: "manual", signal: AbortSignal.timeout(20000) });
  const page = await response.text();
  if (response.status !== 200 || !page.includes('name="owner_password"') || page.includes('name="DB_PASS"')) {
    throw new Error("Az éles tulajdonosi belépő nem igazolt.");
  }
  const css = await fetch(baseUrl + "/services/adriagroup/module/setup.css", { signal: AbortSignal.timeout(20000) });
  if (css.status !== 200 || !(css.headers.get("content-type") || "").includes("text/css")) throw new Error("Stíluslap nem érhető el.");
  for (const path of [ownerPath, privateRoot + "/config/database.php"]) {
    const blocked = await fetch(baseUrl + "/" + path, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    const body = await blocked.text();
    if (![403,404,500].includes(blocked.status) || /password_hash|encryption_key|DB_PASS|DB_HOST/.test(body)) {
      throw new Error("Privát konfiguráció HTTP-védelme nem igazolt.");
    }
  }
  for (const [path, before] of Object.entries(protectedHashes)) {
    if (hash(await download(path)) !== before) throw new Error("Megváltozott meglévő belépési fájl.");
  }
  console.log("Éles ADRIAGROUP beállítófelület elérhető; privát konfiguráció védett; meglévő belépési fájlok változatlanok.");
} catch (error) {
  console.error(`Az ADRIAGROUP célzott feltöltése nem fejeződött be (${stage}, kód: ${typeof error.code === "number" ? error.code : "local"}); hitelesítő adatot nem naplóztunk.`);
  for (const path of modified.reverse()) {
    try {
      const previous = backup.get(path);
      if (previous === null) await ftp.remove(path);
      else await ftp.uploadFrom(Readable.from(previous), path);
    } catch { console.error("Egy új modul fájljának korábbi állapotát nem sikerült helyreállítani."); }
  }
  process.exitCode = 1;
} finally { ftp.close(); rmSync(temporary, { recursive: true, force: true }); }
