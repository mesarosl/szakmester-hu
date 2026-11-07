<?php
if (!function_exists('isAdmin') || !isAdmin()) {http_response_code(403);exit;}
require_once __DIR__.'/../php/ibox-store.php';
require_once __DIR__.'/../php/ibox-history.php';
$aiCsrf=hash_hmac('sha256','szakmester-ibox-admin',(string)($_COOKIE[AUTH_COOKIE] ?? ''));
$aiError='';$aiMessage='';
try {
    if (($_SERVER['REQUEST_METHOD'] ?? '')==='POST') {
        if (!is_string($_POST['ai_csrf'] ?? null) || !hash_equals($aiCsrf,$_POST['ai_csrf'])) throw new RuntimeException('A biztonsági ellenőrzés sikertelen. Frissítse az oldalt.');
        $historyAction=$_POST['ai_action'] ?? '';
        if (in_array($historyAction,['history_save','history_publish'],true)) {
            $aiState=iboxReviewQuestion($_POST,$historyAction==='history_publish');
            $aiMessage=$historyAction==='history_publish'
                ? 'Elmentve a kérdés–válasz tudástárba. Az aktív javítást a segítő a következő kérdésnél használja.'
                : 'A javított kérdés és válasz privát szerkesztésként elmentve; a nyilvános tudástár még nem változott.';
        } else {
            $aiState=iboxSave($_POST);
            $aiMessage='Elmentve. Az aktív tudásanyag a következő kérdésnél megjelenik a segítőben.';
        }
    } else $aiState=iboxState();
} catch (Throwable $e) {$aiError=$e->getMessage();$aiState=iboxState();}
$aiConfigured=!empty(iboxRead('provider',[])['key']);
try { $aiHistory=iboxHistory(); }
catch (Throwable $e) {
    $aiHistory=['recent'=>[],'frequent'=>[]];
    $aiError=trim($aiError.' A kérdésnapló nem olvasható; az alábbi kérdéslista hiányos. A tudástár külön továbbra is kezelhető.');
}
