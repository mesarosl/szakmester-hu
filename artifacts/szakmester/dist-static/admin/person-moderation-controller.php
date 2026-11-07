<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!defined('AUTH_COOKIE') || !function_exists('isAdmin')) { http_response_code(403); exit; }
require_once __DIR__.'/../php/admin-moderation-core.php';
$personRoutes=[
    'masters:delete'=>[MASTERS_FILE,'masters','delete'],
    'workers:delete'=>[WORKERS_FILE,'workers','delete'],
    'workers:reject'=>[WORKERS_FILE,'workers','reject'],
    'pending:reject-mester'=>[PENDING_MESTER_FILE,'admin','reject'],
    'pending:reject-munkas'=>[PENDING_MUNKAS_FILE,'admin','reject'],
    'pending:reject-megrendelo'=>[PENDING_MEGRENDELO_FILE,'admin','reject'],
    'pending:delete-mester'=>[PENDING_MESTER_FILE,'admin','delete'],
    'pending:delete-munkas'=>[PENDING_MUNKAS_FILE,'admin','delete'],
    'pending:delete-megrendelo'=>[PENDING_MEGRENDELO_FILE,'admin','delete'],
];
$personRoute=$personRoutes[$tab.':'.$action]??null;
$personNotices=[
    'deleted'=>'Az adatlap törölve.',
    'rejected'=>'Az adatlap elutasítva; a döntést elmentettük.',
    'rejected-mail-attempted'=>'Az adatlap elutasítva; a döntést elmentettük. Az értesítő küldését megkíséreltük; ez nem kézbesítési visszaigazolás.',
    'rejected-mail-failed'=>'Az adatlap elutasítva; a döntést elmentettük. Az értesítő küldése hibát jelzett.',
];
if (!$personRoute && isset($personNotices[(string)($_GET['person-notice']??'')]))
    $msg=$personNotices[(string)$_GET['person-notice']];
if ($personRoute) {
    // Consume the route even on failure: never fall through to an unprotected old handler.
    $action='';
    try {
        [$personFile,$personPermission,$personOperation]=$personRoute;
        if (!($personPermission==='admin'?isAdmin():canDo($personPermission))) {
            http_response_code(403);
            throw new RuntimeException('Ehhez a művelethez nincs jogosultsága.');
        }
        $expected=huAdminModerationToken((string)($_COOKIE[AUTH_COOKIE]??''));
        if (($_SERVER['REQUEST_METHOD']??'')!=='POST'
            || !is_string($_POST['moderation_csrf']??null)
            || !hash_equals($expected,$_POST['moderation_csrf'])) {
            http_response_code(403);
            throw new RuntimeException('Biztonsági ellenőrzés sikertelen. Frissítse az oldalt, és használja az adatlap műveleti gombját.');
        }
        $personChecks=array_values(array_filter((array)($_POST['reject_reasons']??[]),'is_string'));
        $personFree=is_string($_POST['reason']??null)?trim($_POST['reason']):'';
        if (mb_strlen($personFree)>3000) throw new InvalidArgumentException('Az indoklás legfeljebb 3000 karakter lehet.');
        $personReason=buildRejectReasons($personChecks,$personFree);
        $personResult=huAdminModerateFile($personFile,(string)($_GET['id']??''),$personOperation,$personReason,$personChecks);
        $personNotice=$personOperation==='delete'?'deleted':'rejected';
        $msg=$personOperation==='delete'?'Az adatlap törölve.':'Az adatlap elutasítva; a döntést elmentettük.';
        if ($personOperation==='reject' && $personResult['changed'] && !empty($personResult['record']['email'])) {
            $personRecord=$personResult['record'];
            $personName=trim((string)($personRecord['name']??(($personRecord['firstName']??'').' '.($personRecord['lastName']??''))));
            try {
                sendRejectionEmail($personRecord['email'],$personName?:'Kedves Érdeklődő','Regisztráció elutasítása',$personReason);
                $msg.=' Az értesítő levél küldését megkíséreltük; ez nem kézbesítési visszaigazolás.';
                $personNotice='rejected-mail-attempted';
            } catch (Throwable) {
                $msg.=' Az értesítő küldése hibát jelzett; az elutasítást ettől függetlenül elmentettük.';
                $personNotice='rejected-mail-failed';
            }
        }
        if (!headers_sent()) {
            header('Location: ?'.http_build_query(['tab'=>$tab,'person-notice'=>$personNotice]),true,303);
            exit;
        }
    } catch (Throwable $error) {
        $msg='A művelet nem hajtható végre: '.$error->getMessage();
        $msgType='danger';
    }
}
