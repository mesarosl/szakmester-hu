<?php
declare(strict_types=1);
require_once __DIR__.'/ibox-history.php';
header_remove('X-Powered-By');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? '')!=='POST') {http_response_code(405);exit('{"error":"Csak POST engedélyezett."}');}
if ((isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN']!=='https://www.szakmester.hu') || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '')==='cross-site') {
    http_response_code(403);exit('{"error":"Tiltott kérés."}');
}
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''),'application/json')) {http_response_code(415);exit('{"error":"JSON szükséges."}');}
try {
    $raw=file_get_contents('php://input',false,null,0,18001);
    if (strlen($raw)>18000) {http_response_code(413);exit('{"error":"Túl hosszú kérés."}');}
    $input=json_decode($raw,true,8,JSON_THROW_ON_ERROR);
    if (!is_array($input) || ($input['noticeShown'] ?? false)!==true) throw new InvalidArgumentException('Hiányzó tájékoztatás.');
    iboxRecordQuestion($input,(string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    echo '{"ok":true}';
} catch (OverflowException $e) {http_response_code(429);echo '{"error":"A kérdésnapló átmenetileg túlterhelt."}';}
catch (InvalidArgumentException|JsonException $e) {http_response_code(400);echo '{"error":"Hibás kérdésnapló."}';}
catch (Throwable $e) {http_response_code(503);echo '{"error":"A kérdésnapló most nem menthető."}';}
