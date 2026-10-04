/* Isolated test harness only. This file is NEVER copied into any artifact or published. */
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), cp = require("node:child_process");
const root = fs.mkdtempSync(path.join(os.tmpdir(),"ad-slider-browser-"));
for (const dir of ["php","admin","css","js"]) fs.mkdirSync(path.join(root,dir));
for (const [source,target] of [
  ["scripts/ad-slider/ad-slider.php","php/ad-slider.php"],
  ["scripts/ad-slider/ad-slider-admin.php","admin/ad-slider-admin.php"],
  ["scripts/ad-slider/ad-surface.php","php/ad-surface.php"],
  ["scripts/ad-slider/ad-surface-admin.php","admin/ad-surface-admin.php"],
  ["scripts/ad-slider/ad-slider-editor.js","js/ad-slider-editor.js"],
  ["scripts/ad-slider/ad-slider-editor.css","css/ad-slider-editor.css"],
  ["scripts/ad-slider/network-ad-slider.js","js/network-ad-slider.js"],
  ["artifacts/szakmester/public/js/ad-slider-trial.js","js/ad-slider-trial.js"],
  ["artifacts/szakmester/public/css/ad-slider-trial.css","css/ad-slider-trial.css"]
]) fs.copyFileSync(source,path.join(root,target));
const router = path.join(root,"router.php");
fs.writeFileSync(router, `<?php
session_start();
$path = parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if ($path === '/php/ad-slider.php' || $path === '/php/ad-surface.php') {
  $m = $_GET['market'] ?? 'hu';
  $_SERVER['HTTP_HOST'] = in_array($m,['at','de'])?'fachmeister.eu':(in_array($m,['si','hr','rs','rs-cyr','me','ba','mk'])?'mojmajstor.eu':'szakmester.hu');
  $_SERVER['SCRIPT_FILENAME'] = __DIR__.$path;
  if ($path === '/php/ad-surface.php') ob_start(static function($output) {
    $data = json_decode($output, true);
    if (isset($data['record']['imageUrl'])) $data['record']['imageUrl'] = str_replace('https://www.szakmester.hu/images/ad-slider/', 'http://127.0.0.1:23871/images/ad-slider/', $data['record']['imageUrl']);
    return json_encode($data, JSON_UNESCAPED_SLASHES);
  });
  require __DIR__.$path; exit;
}
if (str_starts_with($path,'/admin')) {
  if (isset($_POST['dev_login']) && ($_POST['password']??'') === 'slider-test-only') $_SESSION['dev_auth'] = true;
  if (empty($_SESSION['dev_auth'])) { echo '<form method="post"><input name="password" type="password"><button name="dev_login" value="1">Belépés</button></form>'; exit; }
  $code = explode('/',trim($path,'/'))[1] ?? 'hu';
  if (!in_array($code,['de','at','si','hr','rs','me','ba','mk'])) $code='hu';
  define('COUNTRY',$code);
  $_SERVER['HTTP_HOST'] = in_array($code,['at','de'])?'fachmeister.eu':($code==='hu'?'szakmester.hu':'mojmajstor.eu');
  function getAuthUser() { return ['role'=>'admin','perms'=>['all']]; }
  function canDo($p) { return !empty($_SESSION['dev_auth']); }
  echo '<!doctype html><html><head><title>Isolated banner admin test</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>';
  require __DIR__.'/admin/ad-slider-admin.php';
  echo '<p id="legacy-test">Korábbi bannerkezelő érintetlen</p></body></html>'; exit;
}
if ($path === '/') {
  echo '<!doctype html><html lang="nl"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/css/ad-slider-trial.css"><script defer src="/js/ad-slider-trial.js"></script><script defer data-market="nl" data-api="/php/ad-slider.php" src="/js/network-ad-slider.js"></script></head><body><main><section style="padding:20px"><h1>Original page</h1><svg width="200" height="50">';
  for ($i=0;$i<12;$i++) echo '<path d="M'.($i*10).' 0v20h8v-20z"/>';
  echo '</svg></section><section id="body-test">Original body preserved</section></main></body></html>'; exit;
}
if (str_starts_with($path,'/admin-data')) { http_response_code(403); exit; }
return false;
`);
console.log("Isolated PHP ad-slider harness:",root,"on port 23871. Test-only password: slider-test-only. No live data is used.");
const child = cp.spawn("php",["-S","0.0.0.0:23871","-t",root,router], {stdio:"inherit"});
process.on("SIGTERM",()=>child.kill("SIGTERM"));
child.on("exit",code=>process.exit(code||0));