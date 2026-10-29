/** Rotate only the protected Loopia main-admin credential; never print passwords or hashes. */
import { Client } from "/home/runner/workspace/node_modules/.pnpm/basic-ftp@6.0.1/node_modules/basic-ftp/dist/index.js";
import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const password = process.env.SZAKMESTER_ADMIN_NEW_PASSWORD;
const { FTP_HOST: host, FTP_USER: user, FTP_PASSWORD: ftpPassword } = process.env;
if (!host || !user || !ftpPassword || !password || password.length < 16 || password.trim() !== password) {
  throw new Error("FTP hozzáférés és legalább 16 karakteres, szélső szóköz nélküli új jelszó szükséges.");
}
const remoteRoot = process.env.FTP_DIR || "/szakmester.hu/public_html/";
const digest = data => createHash("sha256").update(data).digest("hex");
const temp = mkdtempSync(join(tmpdir(), "sz-admin-rotate-"));
const client = new Client(30_000);
let modified = false;
try {
  await client.access({ host, user, password: ftpPassword, secure: true });
  await client.cd(remoteRoot);
  const liveAdmin = join(temp, "admin-index.php");
  await client.downloadTo(liveAdmin, "admin/index.php");
   // An explicitly reviewed live snapshot permits credential-only rotation
   // without overwriting newer admin features with the local version.
   const expectedAdmin = readFileSync(process.env.SZ_ADMIN_REVIEWED_BASELINE || "artifacts/szakmester/public/admin/index.php");
  if (digest(readFileSync(liveAdmin)) !== digest(expectedAdmin)) {
    throw new Error("Az éles admin nem egyezik az ellenőrzött változattal; jelszócsere leállítva.");
  }
  const htaccess = join(temp, "htaccess");
  await client.downloadTo(htaccess, "admin-data/.htaccess");
   const protection = readFileSync(htaccess, "utf8");
   if (!protection.includes("Deny from all")
       && !(/^\s*RewriteEngine\s+On\s*$/im.test(protection)
         && /^\s*RewriteRule\s+\^\s+-\s+\[F,L\]\s*$/im.test(protection))) {
    throw new Error("A hitelesítési fájl hozzáférésvédelme nem igazolt.");
  }
   const protectionCheck = await fetch("https://www.szakmester.hu/admin-data/admin-credentials.php",
     { redirect: "manual", signal: AbortSignal.timeout(30000) });
   if (protectionCheck.status !== 403) throw new Error("A hitelesítési fájl HTTP-tiltása nem igazolt.");
   await protectionCheck.body?.cancel();
  const before = join(temp, "old-credentials.php");
  await client.downloadTo(before, "admin-data/admin-credentials.php");
  execFileSync("php", ["-l", before], { stdio: "ignore" });
  const oldContent = readFileSync(before, "utf8");
  if (!oldContent.startsWith("<?php") || !oldContent.includes("'passwordHash'") || !oldContent.includes("'sessionKey'")) {
    throw new Error("Ismeretlen éles hitelesítési fájlformátum.");
  }
  const hash = execFileSync("php", ["-r",
    'echo password_hash(getenv("SZAKMESTER_ADMIN_NEW_PASSWORD"), PASSWORD_DEFAULT);'],
  { env: process.env, encoding: "utf8" });
  if (!/^\$2y\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) throw new Error("Jelszó hash-elési hiba.");
  const next = join(temp, "new-credentials.php");
  writeFileSync(next, `<?php\nreturn [\n  'passwordHash' => '${hash}',\n  'sessionKey' => '${randomBytes(32).toString("hex")}',\n];\n`, { mode: 0o600 });
  chmodSync(next, 0o600);
  execFileSync("php", ["-l", next], { stdio: "ignore" });
  const prepared = join(temp, "prepared.php");
  await client.uploadFrom(next, "admin-data/admin-credentials-prepared.php");
  await client.downloadTo(prepared, "admin-data/admin-credentials-prepared.php");
  if (digest(readFileSync(prepared)) !== digest(readFileSync(next))) throw new Error("Az előkészített fájl visszaolvasása sikertelen.");
  await client.uploadFrom(next, "admin-data/admin-credentials.php");
  modified = true;
  const readback = join(temp, "readback.php");
  await client.downloadTo(readback, "admin-data/admin-credentials.php");
  if (digest(readFileSync(readback)) !== digest(readFileSync(next))) throw new Error("A hitelesítési fájl visszaolvasása sikertelen.");

  let authenticated = false;
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch("https://www.szakmester.hu/admin/", {
      method: "POST", redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ login_pw: password, login_role: "admin" }),
    });
    const cookie = response.headers.get("set-cookie")?.split(";")[0] || "";
    if (response.status === 302 && cookie.startsWith("sz_adm4=")) {
      const panel = await fetch("https://www.szakmester.hu/admin/?tab=master-ads",
        { headers: { cookie }, redirect: "manual" });
      const page = await panel.text();
       if (panel.status === 200 && !page.includes('id="loginForm"')
           && page.includes("?tab=") && page.includes("Főadmin")) {
        authenticated = true;
        break;
      }
    }
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  if (!authenticated) throw new Error("Az új jelszóval nem sikerült éles adminbelépést igazolni.");
  const protectedResponse = await fetch("https://www.szakmester.hu/admin-data/admin-credentials.php");
  const protectedBody = await protectedResponse.text();
  if (/passwordHash|sessionKey/.test(protectedBody)) throw new Error("A védett hitelesítési fájl közvetlenül olvasható.");
  console.log("Az új jelszóval az éles adminbelépés működik; a régi munkamenetkulcs érvénytelen.");
} catch (error) {
  if (modified) {
    await client.uploadFrom(join(temp, "old-credentials.php"), "admin-data/admin-credentials.php");
    console.error("Az ellenőrzés nem sikerült, a korábbi hitelesítés visszaállítva.");
  }
  throw error;
} finally {
  await client.remove("admin-data/admin-credentials-prepared.php").catch(() => {});
  client.close();
  rmSync(temp, { recursive: true, force: true });
}