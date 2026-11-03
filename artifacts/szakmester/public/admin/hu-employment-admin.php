<?php
declare(strict_types=1);
/* Included only in the existing, authenticated Hungarian worker management tab. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('loggedIn')||!loggedIn()||!function_exists('canDo')||!canDo('workers')
    ||!in_array(strtolower((string)($_SERVER['HTTP_HOST']??'')),['szakmester.hu','www.szakmester.hu'],true)) return;
require_once dirname(__DIR__).'/php/hu-employment-core.php';
$employmentCookie=defined('AUTH_COOKIE')?(string)($_COOKIE[AUTH_COOKIE]??''):'';
if ($employmentCookie==='') return;
$employmentCsrf=hash_hmac('sha256','hu-employment-moderation-v1',$employmentCookie);
$employmentMessage='';$employmentError='';
$employmentEscape=static fn($s)=>htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
try {
    if (($_SERVER['REQUEST_METHOD']??'GET')==='POST'&&isset($_POST['employment_action'])) {
        if (!is_string($_POST['employment_csrf']??null)||!hash_equals($employmentCsrf,$_POST['employment_csrf'])) {
            throw new DomainException('A biztonsági azonosító lejárt. Frissítse az oldalt.');
        }
        $employmentId=employmentText($_POST,'employment_id',34,34);
        $employmentAction=employmentText($_POST,'employment_action',1,20);
        $employmentVersion=employmentText($_POST,'employment_version',64,64);
        employmentStore(static function(&$state)use($employmentId,$employmentAction,$employmentVersion) {
            employmentModerate($state,$employmentId,$employmentAction,$employmentVersion,'HU admin',time());
        },true);
        $employmentMessage='Az álláshirdetés állapota frissült.';
    }
    $employmentRows=employmentStore(static fn(&$state)=>array_reverse(array_values($state['offers'])));
} catch (Throwable $e) {
    $employmentError=$e instanceof DomainException||$e instanceof InvalidArgumentException?$e->getMessage():
        'Az álláshirdetések most nem érhetők el; a meglévő adatok nem módosultak.';
    $employmentRows=[];
}
?>
<section class="card my-4" id="munkaltatoi-allasajanlatok" aria-labelledby="employment-admin-title">
<div class="card-body">
<h2 id="employment-admin-title" class="h5">Munkáltatói állásajánlatok</h2>
<p class="text-muted">Külön álláshirdetések, nem Munkabörze-megbízások. Csak a jóváhagyott, le nem járt és vissza nem vont hirdetés nyilvános.</p>
<?php if ($employmentMessage): ?><p role="status" class="alert alert-success"><?= $employmentEscape($employmentMessage) ?></p><?php endif ?>
<?php if ($employmentError): ?><p role="alert" class="alert alert-danger"><?= $employmentEscape($employmentError) ?></p><?php endif ?>
<?php if (!$employmentRows&&!$employmentError): ?><p>Még nincs beküldött munkáltatói álláshirdetés.</p><?php endif ?>
<?php
$employmentStatuses=['pending'=>'Jóváhagyásra vár','approved'=>'Jóváhagyott','rejected'=>'Elutasított','hidden'=>'Elrejtett','withdrawn'=>'Visszavont'];
foreach ($employmentRows as $employmentRow):
$employmentStatus=$employmentRow['status']??'pending';
?>
<article class="border p-3 mb-3">
<h3 class="h6"><?= $employmentEscape($employmentRow['title']) ?> — <?= $employmentEscape($employmentRow['company']) ?></h3>
<p>Keresett munkatársak: <?= (int)($employmentRow['positions']??1) ?> fő</p>
<p><?= $employmentEscape($employmentRow['county'].' · '.$employmentRow['city']) ?> ·
<?= $employmentEscape($employmentStatuses[$employmentStatus]??$employmentStatus) ?> · Lejárat: <?= $employmentEscape($employmentRow['expiresAt']) ?></p>
<p style="white-space:pre-wrap"><?= $employmentEscape($employmentRow['description']) ?></p>
<p><?= $employmentEscape(implode(', ',$employmentRow['categorySlugs']??[])) ?> ·
<?= $employmentEscape(implode(', ',array_map(static fn($v)=>['full'=>'Teljes munkaidő','part'=>'Részmunkaidő','occasional'=>'Alkalmi munka'][$v]??$v,$employmentRow['workTypes']??[]))) ?></p>
<p>Nyilvánosságra engedélyezett kapcsolat: <?= $employmentEscape($employmentRow['phone'].' '.$employmentRow['email']) ?></p>
<?php if (in_array($employmentStatus,['pending','approved'],true)): ?>
<form method="post" action="?tab=workers#munkaltatoi-allasajanlatok">
<input type="hidden" name="employment_id" value="<?= $employmentEscape($employmentRow['id']) ?>">
<input type="hidden" name="employment_version" value="<?= $employmentEscape(employmentVersion($employmentRow)) ?>">
<input type="hidden" name="employment_csrf" value="<?= $employmentEscape($employmentCsrf) ?>">
<?php if ($employmentStatus==='pending'): ?>
<button class="btn btn-success btn-sm" name="employment_action" value="approve">Jóváhagyás és közzététel</button>
<button class="btn btn-outline-danger btn-sm" name="employment_action" value="reject">Elutasítás</button>
<?php else: ?>
<button class="btn btn-outline-danger btn-sm" name="employment_action" value="hide">Nyilvános megjelenés megszüntetése</button>
<?php endif ?>
</form>
<?php endif ?>
</article>
<?php endforeach ?>
</div></section>
