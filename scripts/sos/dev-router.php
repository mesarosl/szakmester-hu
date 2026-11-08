<?php
// Vite-owned, disposable PHP preview. This file is NEVER uploaded to Loopia.
declare(strict_types=1);
$root=getenv('SOS_PREVIEW_ROOT');
if (PHP_SAPI!=='cli-server' || !$root || !str_starts_with($root,'/tmp/szakmester-sos-')) exit;
define('SOS_PREVIEW_PROFILES',$root.'/profiles.json');
define('SUITE_PREVIEW_PACKAGES',$root.'/packages.json');
$GLOBALS['sosPreviewBase']=getenv('SOS_PREVIEW_BASE') ?: '.';
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
// HTTPS terminates at the Replit proxy, not at this loopback-only child server.
$_SERVER['HTTPS']='on'; $_SERVER['HTTP_HOST']='www.szakmester.hu';
if (isset($_SERVER['HTTP_ORIGIN'])) $_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
if ($path==='/php/sos-fixture.php') {
    if ($_SERVER['REQUEST_METHOD']!=='POST') {http_response_code(405);exit;}
    require __DIR__.'/../../artifacts/szakmester/public/php/worker-account-core.php';
    $in=json_decode(file_get_contents('php://input'),true);
    $actor=['approved'=>'a','unapproved'=>'b','member'=>'c','other'=>'d'][$in['actor'] ?? 'approved'] ?? 'a';
    $id=str_repeat($actor,32);
    if (!workerAccountStartSession() || !workerAccountRotateSession($id,1)) {
        http_response_code(503); exit('Fixture session failed');
    }
    header('Content-Type: application/json'); echo '{"ok":true}'; exit;
}
if ($path==='/sos-mentoszolgalat.php') {require __DIR__.'/../../artifacts/szakmester/public/sos-mentoszolgalat.php';exit;}
if ($path==='/php/sos.php') {require __DIR__.'/../../artifacts/szakmester/public/php/sos.php';exit;}
if ($path==='/php/master-suite.php') {require __DIR__.'/../../artifacts/szakmester/public/php/master-suite.php';exit;}
if ($path==='/php/market-commerce.php') {require __DIR__.'/../../artifacts/szakmester/public/php/market-commerce.php';exit;}
if ($path==='/php/master-ads.php') {require __DIR__.'/../../artifacts/szakmester/public/php/master-ads.php';exit;}
if ($path==='/php/hu-employment-search.php') {require __DIR__.'/../../artifacts/szakmester/public/php/hu-employment-search.php';exit;}
if ($path==='/php/hu-employment-offers.php') {require __DIR__.'/../../artifacts/szakmester/public/php/hu-employment-offers.php';exit;}
if ($path==='/master/dashboard.php') {require __DIR__.'/../../artifacts/szakmester/public/master/dashboard.php';exit;}
if ($path==='/premium-shop/index.php') {require __DIR__.'/../../artifacts/szakmester/public/premium-shop/index.php';exit;}
if ($path==='/premium-shop/product.php') {require __DIR__.'/../../artifacts/szakmester/public/premium-shop/product.php';exit;}
if ($path==='/premium-shop/image.php') {require __DIR__.'/../../artifacts/szakmester/public/premium-shop/image.php';exit;}
if ($path==='/admin/logo-media-preview.php') {require __DIR__.'/../logo-factory/preview.php';exit;}
$nativePages=[
    '/registration.php','/munkakereso-jelentkezes.php','/mester-adatlap-feladas.php',
    '/munka-feladas.php','/advertiser-details.php','/advertiser-language-profile.php',
    '/teszteredmenyek.php','/php/email-registration-api.php','/php/worker-account.php',
    '/php/hu-ad-lifecycle.php','/php/advertiser-details.php',
];
if(in_array($path,$nativePages,true)){
    $file=__DIR__.'/../../artifacts/szakmester/public'.$path;
    if(!is_file($file)){http_response_code(404);exit('Not found');}
    require $file;exit;
}
http_response_code(404); echo 'Not found';
