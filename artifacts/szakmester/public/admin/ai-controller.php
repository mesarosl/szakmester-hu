<?php
if (!function_exists('isAdmin') || !isAdmin()) {http_response_code(403);exit;}
require_once __DIR__.'/../php/ibox-store.php';
$aiCsrf=hash_hmac('sha256','szakmester-ibox-admin',(string)($_COOKIE[AUTH_COOKIE] ?? ''));
$aiError='';$aiMessage='';
try {
    if (($_SERVER['REQUEST_METHOD'] ?? '')==='POST') {
        if (!is_string($_POST['ai_csrf'] ?? null) || !hash_equals($aiCsrf,$_POST['ai_csrf'])) throw new RuntimeException('A biztonsági ellenőrzés sikertelen. Frissítse az oldalt.');
        $aiState=iboxSave($_POST);
        $aiMessage='Elmentve. Az aktív tudásanyag a következő megnyitáskor megjelenik a segítőben.';
    } else $aiState=iboxState();
} catch (Throwable $e) {$aiError=$e->getMessage();$aiState=iboxState();}
$aiConfigured=!empty(iboxRead('provider',[])['key']);
