<?php
declare(strict_types=1);
require_once __DIR__.'/ibox-store.php';
header_remove('X-Powered-By');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {http_response_code(405);exit('{"error":"Csak olvasás engedélyezett."}');}
try {echo json_encode(iboxPublic(iboxState()),JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);}
catch (Throwable $e) {http_response_code(503);echo '{"error":"A segítő tudásanyaga átmenetileg nem érhető el."}';}
