/** Read-only live MySQL probe. Credentials travel only in an authenticated HTTPS body. */
import { Client } from "../node_modules/basic-ftp/dist/index.js";
import { randomBytes, createHash } from "node:crypto";
import { Readable } from "node:stream";

const required = ["FTP_HOST", "FTP_USER", "FTP_PASSWORD", "ADRIAGROUP_DB_HOST",
  "ADRIAGROUP_DB_NAME", "ADRIAGROUP_DB_USER", "ADRIAGROUP_DB_PASSWORD", "ADRIAGROUP_OWNER_PASSWORD"];
if (required.some(key => !process.env[key])) throw new Error("Hiányzó biztonságos konfiguráció.");
// Previously supplied metadata may be a PHP assignment or DSN. Extract only
// an explicit literal, never execute code or invent a provider hostname.
const rawHost = process.env.ADRIAGROUP_DB_HOST.trim();
const assignment = rawHost.match(/(?:^|[\s;])(?:\$?mysql_host|DB_HOST|ADRIAGROUP_DB_HOST)\s*=\s*(?:['"]([^'"\r\n]+)['"]|([^\s;'"]+))/i);
const definition = rawHost.match(/define\s*\(\s*['"]DB_HOST['"]\s*,\s*['"]([^'"\r\n]+)['"]\s*\)/i);
const dsn = rawHost.match(/(?:^|[\s'"])mysql:host=([^;\s'"]+)/i);
const suppliedHost = (assignment?.[1] || assignment?.[2] || definition?.[1] || dsn?.[1] || rawHost).trim();
if (!/^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?(?::[0-9]{1,5})?$/i.test(suppliedHost)) {
  console.error("A mentett kiszolgálóadat formátuma nem használható; értékét nem naplóztuk.");
  process.exit(1);
}
const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
const name = `adriagroup-probe-${randomBytes(12).toString("hex")}.php`;
const php = `<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST'
  || !hash_equals('${tokenHash}', hash('sha256', $_SERVER['HTTP_X_ADRIAGROUP_PROBE'] ?? ''))) {
  http_response_code(404); echo '{"ok":false}'; exit;
}
$input = json_decode(file_get_contents('php://input', false, null, 0, 16384),true);
if (!is_array($input)) { http_response_code(400); echo '{"ok":false}'; exit; }
foreach (['host','name','user','password'] as $key) {
  if (!is_string($input[$key] ?? null) || $input[$key] === '') {
    http_response_code(400); echo '{"ok":false,"reason":"config_missing"}'; exit;
  }
}
if (preg_match('/[;\\\\r\\\\n]/', $input['host'].$input['name'])) {
  http_response_code(400); echo '{"ok":false,"reason":"config_format"}'; exit;
}
try {
  $hostParts=explode(':',$input['host'],2);
  $db = new PDO('mysql:host='.$hostParts[0].(isset($hostParts[1])?';port='.$hostParts[1]:'').';dbname='.$input['name'].';charset=utf8mb4',
    $input['user'],$input['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_TIMEOUT=>8]);
  $tables = $db->query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()')->fetchAll(PDO::FETCH_COLUMN);
  echo json_encode(['ok'=>true,'mysql_connected'=>true,'table_count'=>count($tables),
    'nexus_schema'=>in_array('nexus_schema_version',$tables,true),
    'account_table_collision'=>!in_array('nexus_schema_version',$tables,true)
      && count(array_intersect(['admin_users','moderator_users'],$tables))>0]);
} catch (Throwable $e) {
  $message = $e->getMessage();
  $reason = str_contains($message,'getaddrinfo') || str_contains($message,'php_network_getaddresses') ? 'dns'
    : (str_contains($message,'Access denied') ? 'credentials'
    : (str_contains($message,'Unknown database') ? 'database'
    : (str_contains($message,'Connection refused') ? 'refused'
    : (str_contains($message,'No such file') ? 'socket'
    : (str_contains($message,'could not find driver') ? 'driver' : 'connection')))));
  echo json_encode(['ok'=>false,'mysql_connected'=>false,'reason'=>$reason,
    'driver_code'=>$e instanceof PDOException ? ($e->errorInfo[1] ?? 0) : 0]);
}
`;
const client = new Client(20000);
let uploaded = false;
let stage = "ftp";
try {
  await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
    password: process.env.FTP_PASSWORD, secure: true });
  await client.cd(process.env.FTP_DIR || "/szakmester.hu/public_html/");
  await client.cd("admin");
  stage = "upload";
  if ((await client.list()).some(file => file.name === name)) throw new Error("Ellenőrzőnév-ütközés.");
  await client.uploadFrom(Readable.from(php), name);
  uploaded = true;
  stage = "anonymous_http";
  const url = `https://www.szakmester.hu/admin/${name}`;
  const unauth = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  if (unauth.status !== 404 || (await unauth.text()).trim() !== '{"ok":false}') {
    console.log(JSON.stringify({stage, http_status: unauth.status}));
    throw new Error("Az ellenőrző hozzáférésvédelme nem igazolt; hitelesítő adatot nem küldtünk.");
  }
  stage = "authenticated_http";
  const response = await fetch(url, { method: "POST", redirect: "manual",
    signal: AbortSignal.timeout(25000),
    headers: { "X-Adriagroup-Probe": token, "Content-Type": "application/json" },
    body: JSON.stringify({ host: suppliedHost, name: process.env.ADRIAGROUP_DB_NAME,
      user: process.env.ADRIAGROUP_DB_USER, password: process.env.ADRIAGROUP_DB_PASSWORD }) });
  if (response.status !== 200) {
    console.log(JSON.stringify({stage, http_status: response.status}));
    throw new Error("Az éles ellenőrző nem adott elfogadható választ.");
  }
  stage = "response";
  const result = await response.json();
  console.log(JSON.stringify({ ok: result.ok === true, mysql_connected: result.mysql_connected === true,
    table_count: result.table_count, nexus_schema: result.nexus_schema,
    account_table_collision: result.account_table_collision, reason: result.reason,
    driver_code: result.driver_code, owner_password_long_enough: process.env.ADRIAGROUP_OWNER_PASSWORD.length >= 14 }));
} catch {
  console.error(`Az éles SQL-ellenőrzés nem fejeződött be (${stage}); hitelesítő adatokat nem naplóztunk.`);
  process.exitCode = 1;
} finally {
  if (uploaded) {
    try { await client.remove(name); console.log("Ideiglenes ellenőrző eltávolítva."); }
    catch { console.error("Az ideiglenes ellenőrző eltávolítását nem sikerült igazolni."); process.exitCode = 1; }
  }
  client.close();
}
