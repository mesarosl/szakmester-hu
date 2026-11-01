<?php
declare(strict_types=1);
// Local-only integration harness. Never publish this router or its synthetic records.
if (!in_array($_SERVER['REMOTE_ADDR']??'', ['127.0.0.1','::1'],true)) {http_response_code(403);exit;}
$public=__DIR__.'/../../artifacts/szakmester/public';
$dir=__DIR__.'/../../generated-artifacts/admin-functional/fixture';
if(!is_dir($dir))mkdir($dir,0700,true);
define('AUTH_COOKIE','moderation_fixture');
$_COOKIE[AUTH_COOKIE]='isolated-fixture-not-a-live-session';
foreach(['MASTERS_FILE'=>'masters','WORKERS_FILE'=>'workers','PENDING_MESTER_FILE'=>'pending-masters','PENDING_MUNKAS_FILE'=>'pending-workers','PENDING_MEGRENDELO_FILE'=>'pending-customers'] as $key=>$name) {
    define($key,$dir.'/'.$name.'.json');
    if(!file_exists(constant($key)))file_put_contents(constant($key),json_encode([
        ['id'=>'1','name'=>'Elutasítás próba','status'=>'pending','email'=>''],
        ['id'=>2,'name'=>'Törlés próba','status'=>'pending','email'=>''],
    ],JSON_UNESCAPED_UNICODE));
}
function isAdmin():bool {return ($_GET['role']??'admin')==='admin';}
function canDo(string $permission):bool {return isAdmin();}
function h(mixed $value):string {return htmlspecialchars((string)$value,ENT_QUOTES,'UTF-8');}
function buildRejectReasons(array $checks,string $free):string {
    $known=['kepek'=>'Képek hiányosak','szoveg'=>'Hiányos szöveg','telefon'=>'Hibás telefonszám','helyszin'=>'Hiányos helyadatok','szabalyzat'=>'Szabályzatba ütköző tartalom','duplikat'=>'Duplikált regisztráció'];
    return implode("\n",array_merge(array_values(array_intersect_key($known,array_flip($checks))),$free!==''?[$free]:[]));
}
function sendRejectionEmail(string $email,string $name,string $title,string $reason):void {throw new RuntimeException('Fixture must never send email');}
$tab=(string)($_GET['tab']??'pending');$action=(string)($_GET['action']??'');$msg='';$msgType='success';
require $public.'/admin/person-moderation-controller.php';
$rows=json_decode((string)file_get_contents(PENDING_MUNKAS_FILE),true);
?>
<!doctype html><html lang="hu"><meta charset="utf-8"><title>Elkülönített admin működési próba</title>
<style>body{font:16px system-ui;margin:24px;color:#123}table{border-collapse:collapse}td{padding:14px;border:1px solid #ccc}button{padding:10px;cursor:pointer}.approve-modal{display:none;position:fixed;inset:0;background:#0008;align-items:center;justify-content:center}.approve-modal.show{display:flex}.approve-box{background:white;padding:24px;width:450px;max-height:85vh;overflow:auto}.d-flex{display:flex;gap:10px}.flex-column{flex-direction:column}.d-inline{display:inline-block}textarea{display:block;width:90%;min-height:70px}#notice{padding:12px}</style>
<h1>Elkülönített admin működési próba</h1>
<p>Csak mesterséges próbaadatok; nincs éles felhasználó vagy levélküldés.</p>
<p id="notice" role="status" data-state="<?= h($msgType) ?>"><?= h($msg) ?></p>
<h2>Beérkezett regisztrációk</h2>
<table><tbody>
<?php foreach($rows as $row): if(($row['status']??'pending')!=='pending')continue; ?>
<tr data-record-id="<?= h($row['id']) ?>"><td><?= h($row['name']) ?></td><td>
<button type="button" onclick="openPendingReject('reject-munkas',<?= (int)$row['id'] ?>,<?= h(json_encode($row['name'])) ?>)">Elutasítás</button>
<?php huAdminDeleteForm('pending','delete-munkas',(string)$row['id']); ?>
</td></tr>
<?php endforeach; ?>
</tbody></table>
<h2>Elutasítottak</h2>
<div id="rejected"><?php foreach($rows as $row)if(($row['status']??'')==='rejected')echo '<p>'.h($row['name']).' — '.h($row['rejectReason']).'</p>'; ?></div>
<?php require $public.'/admin/pending-rejection-modal.php'; ?>
<script><?php
$index=(string)file_get_contents($public.'/admin/index.php');
$start=strpos($index,'function openPendingReject(');$end=strpos($index,'// Képfájlnév',$start);
echo substr($index,$start,$end-$start);
?></script>
</html>
