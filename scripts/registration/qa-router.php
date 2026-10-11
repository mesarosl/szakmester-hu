<?php
declare(strict_types=1);
// Disposable, loopback-only integration harness. Never include in a release.
if (PHP_SAPI !== 'cli-server' || !in_array($_SERVER['REMOTE_ADDR'] ?? '',['127.0.0.1','::1'],true)) {
    http_response_code(404); exit;
}
$public=realpath(__DIR__.'/../../artifacts/szakmester/public');
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
$_SERVER['DOCUMENT_ROOT']=$public;
$_SERVER['HTTPS']='on';
$_SERVER['HTTP_HOST']='www.szakmester.hu';
if (isset($_SERVER['HTTP_ORIGIN'])) $_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
if (isset($_SERVER['HTTP_REFERER'])) $_SERVER['HTTP_REFERER']='https://www.szakmester.hu/regisztracio/mester';
if ($path==='/php/master-onboarding.php') { require $public.$path; exit; }
if ($path==='/php/subcategories.php') { require $public.$path; exit; }
if ($path==='/admin-review') {
    define('AUTH_COOKIE','registration_qa_admin');
    $_COOKIE[AUTH_COOKIE]='disposable-local-qa';
    function isAdmin(): bool { return true; }
    function canDo(string $permission): bool { return true; }
    function getAuthUser(): array { return ['name'=>'QA owner']; }
    if (isset($_GET['mr-media'])) {
        require_once $public.'/php/master-registration-admin-core.php';
        registrationAdminStreamMedia((string)($_GET['mr-id'] ?? ''),(string)$_GET['mr-media']);
    }
    require $public.'/admin/master-registration-controller.php';
    echo '<!doctype html><html lang="hu"><meta charset="utf-8"><title>Local registration review test</title>';
    require $public.'/admin/master-registration-panel.php';
    exit;
}
if ($path==='/' || $path==='/regisztracio/mester') {
    echo '<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local registration integration test</title><body><main><szakmester-registration-form base="/"></szakmester-registration-form></main><script src="/js/master-onboarding-form-v1.js"></script></body></html>';
    exit;
}
$file=realpath($public.$path);
if (!$file || !str_starts_with($file,$public.'/') || !is_file($file) || !preg_match('/\.(js|css|json|webp|png|woff2)$/D',$file)) {
    http_response_code(404); exit;
}
$type=['js'=>'application/javascript','css'=>'text/css','json'=>'application/json','woff2'=>'font/woff2'];
header('Content-Type: '.($type[pathinfo($file,PATHINFO_EXTENSION)] ?? 'image/webp'));
readfile($file);
