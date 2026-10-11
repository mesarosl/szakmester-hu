/** Read-only inspection on the primary host. No secrets or account data are returned. */
import { Client } from "../node_modules/basic-ftp/dist/index.js";
import { randomBytes, createHash } from "node:crypto";
import { Readable, Writable } from "node:stream";

const token = randomBytes(32).toString("hex");
const digest = createHash("sha256").update(token).digest("hex");
const filename = `shop-dictionary-probe-${randomBytes(12).toString("hex")}.php`;
const php = `<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST'
 || !hash_equals('${digest}', hash('sha256', $_SERVER['HTTP_X_SHOP_PROBE'] ?? ''))) {
 http_response_code(404); echo '{"ok":false}'; exit;
}
if (($_SERVER['HTTP_HOST'] ?? '') !== 'www.szakmester.hu') {
 http_response_code(404); echo '{"ok":false}'; exit;
}
try {
 $root=dirname(__DIR__);
 $private=$root.'/admin-data/adriagroup-nexus';
 $environmentKeys=[];
 foreach (['DB_HOST','DB_NAME','DB_DATABASE','DB_USER','DB_PASSWORD','DATABASE_URL',
   'MYSQL_HOST','MYSQL_DATABASE','MYSQL_USER','MYSQL_PASSWORD',
   'ADRIAGROUP_DB_HOST','ADRIAGROUP_DB_NAME'] as $name) {
  $environmentKeys[$name]=getenv($name)!==false && getenv($name)!=='';
 }
 if (!is_file($private.'/owner.php') || !is_file($private.'/config/database.php')) {
  echo json_encode(['ok'=>false,'reason'=>'saved_config_missing',
   'drivers'=>PDO::getAvailableDrivers(),'runtime_database_keys_present'=>$environmentKeys,
   'webp_supported'=>function_exists('imagewebp'),'gd_supported'=>extension_loaded('gd'),
   'upload_max_filesize'=>ini_get('upload_max_filesize'),'post_max_size'=>ini_get('post_max_size')]); exit;
 }
 define('ADRIAGROUP_INTERNAL',true);
 require_once $root.'/services/adriagroup/module/database-config.php';
 $owner=require $private.'/owner.php';
 $key=base64_decode($owner['encryption_key'] ?? '',true);
 if ($key===false) throw new RuntimeException('CONFIG');
 $config=new AdriaDatabaseConfig($private.'/config',$key);
 $status=$config->status();
 if ($status['status']!=='connected') {
  echo json_encode(['ok'=>false,'reason'=>$status['status'],'drivers'=>PDO::getAvailableDrivers()]); exit;
 }
 $db=$config->pdo();
 $exists=$db->query("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='shop_product_groups'")->fetchColumn();
 $out=['ok'=>true,'driver'=>$db->getAttribute(PDO::ATTR_DRIVER_NAME),'table_exists'=>(bool)$exists];
 if ($exists) {
  $out['columns']=$db->query("SELECT COLUMN_NAME,DATA_TYPE,IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='shop_product_groups' ORDER BY ORDINAL_POSITION")->fetchAll(PDO::FETCH_ASSOC);
  $out['rows']=(int)$db->query('SELECT COUNT(*) FROM shop_product_groups')->fetchColumn();
  $out['indexes']=$db->query('SHOW INDEX FROM shop_product_groups')->fetchAll(PDO::FETCH_ASSOC);
 }
 echo json_encode($out,JSON_UNESCAPED_UNICODE);
} catch(Throwable $e) {
 echo json_encode(['ok'=>false,'reason'=>'inspection_failed','error_class'=>get_class($e)]);
}
`;
const ftp = new Client(20000);
let uploaded = false;
let stage = "configuration";
async function readRemote(path) {
  const chunks = [];
  await ftp.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), path);
  return createHash("sha256").update(Buffer.concat(chunks)).digest("hex");
}
try {
  if (["FTP_HOST", "FTP_USER", "FTP_PASSWORD"].some(key => !process.env[key])) {
    throw new Error("Missing secure configuration");
  }
  stage = "ftp";
  await ftp.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER,
    password: process.env.FTP_PASSWORD, secure: true });
  await ftp.cd("/szakmester.hu/public_html/");
  const protectedFiles = ["admin-data/admin-credentials.php",
    "admin-data/adriagroup-nexus/owner.php", "admin-data/adriagroup-nexus/config/database.php"];
  const before = {};
  for (const path of protectedFiles) {
    const slash = path.lastIndexOf("/");
    if ((await ftp.list(path.slice(0, slash))).some(file => file.name === path.slice(slash + 1))) {
      before[path] = await readRemote(path);
    }
  }
  await ftp.cd("admin");
  if ((await ftp.list()).some(file => file.name === filename)) throw new Error("Name collision");
  await ftp.uploadFrom(Readable.from(php), filename);
  uploaded = true;
  const url = `https://www.szakmester.hu/admin/${filename}`;
  stage = "http_guard";
  const denied = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  if (denied.status !== 404 || (await denied.text()).trim() !== '{"ok":false}') {
    throw new Error("Access guard failed");
  }
  stage = "inspection";
  const response = await fetch(url, { method: "POST", redirect: "manual",
    headers: { "X-Shop-Probe": token }, signal: AbortSignal.timeout(30000) });
  if (response.status !== 200) throw new Error("Inspection failed");
  console.log(JSON.stringify(await response.json()));
  await ftp.cd("..");
  for (const [path, hash] of Object.entries(before)) {
    if (await readRemote(path) !== hash) throw new Error("Protected file changed");
  }
  console.log("Protected configuration and login files unchanged.");
  await ftp.cd("admin");
} catch {
  console.error(`Live dictionary inspection failed (${stage}); credentials were not logged.`);
  process.exitCode = 1;
} finally {
  if (uploaded) {
    try {
      await ftp.remove(`/szakmester.hu/public_html/admin/${filename}`);
      console.log("Temporary inspection endpoint removed.");
    } catch {
      console.error("Temporary endpoint cleanup not verified.");
      process.exitCode = 1;
    }
  }
  ftp.close();
}
