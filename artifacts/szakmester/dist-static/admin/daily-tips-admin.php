<?php
declare(strict_types=1);
/* Included only INSIDE the existing authenticated Articles tab. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('loggedIn') || !loggedIn() || !function_exists('canDo') || !canDo('articles')) return;
require_once dirname(__DIR__) . '/php/daily-tips-store.php';
$dtHost = preg_replace('/^www\./', '', strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]));
$dtCross = $dtHost === 'szakmester.hu' && function_exists('isAdmin') && isAdmin();
$dtAllowed = array_values(array_filter(dt_markets(), static fn($m) => $dtCross
    || ($m['domain'] === $dtHost && $m['country'] === (defined('COUNTRY') ? strtolower(COUNTRY) : 'hu'))));
if (!$dtAllowed) return;
$dtCountry = (string)($_GET['daily_market'] ?? $dtAllowed[0]['country']);
$dtSelected = current(array_filter($dtAllowed, static fn($m) => $m['country'] === $dtCountry));
if (!$dtSelected) { echo '<div class="alert alert-danger">403</div>'; return; }
$dtLabels = json_decode((string)file_get_contents(dirname(__DIR__) . '/php/daily-tips-labels.json'), true);
$dtLang = $dtHost === 'szakmester.hu' ? 'hu' : ['at'=>'de','de'=>'de','si'=>'sl','rs'=>'sr','me'=>'bs'][$dtCountry] ?? $dtCountry;
$dtL = $dtLabels[$dtLang] ?? $dtLabels['hu'];
function dt_h($text): string { return htmlspecialchars((string)$text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function dt_admin_request(array $market, array $request): array {
    if (preg_replace('/^www\./', '', explode(':', (string)$_SERVER['HTTP_HOST'])[0]) === $market['domain']) return dt_apply($request);
    $links = json_decode((string)file_get_contents(dt_private() . '/links.json'), true, 512, JSON_THROW_ON_ERROR);
    $key = $links[$market['domain']] ?? '';
    if (!preg_match('/^[a-f0-9]{64}$/D', $key)) throw new RuntimeException('NOT_CONFIGURED');
    $body = json_encode($request, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    $timestamp = (string)time();
    $ch = curl_init('https://www.' . $market['domain'] . '/php/daily-tips.php');
    curl_setopt_array($ch, [CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$body,CURLOPT_RETURNTRANSFER=>true,
        CURLOPT_TIMEOUT=>20,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,
        CURLOPT_HTTPHEADER=>['Content-Type: application/json','X-Tips-Timestamp: '.$timestamp,
        'X-Tips-Signature: '.hash_hmac('sha256',$timestamp."\n".$body,$key)]]);
    $response = curl_exec($ch); $status = curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
    if ($status !== 200 || !is_string($response)) throw new RuntimeException($status === 409 ? 'EDIT_CONFLICT' : 'REMOTE_SAVE_FAILED');
    $data = json_decode($response, true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($data) || isset($data['error'])) throw new RuntimeException('REMOTE_SAVE_FAILED');
    return $data;
}
function dt_upload(array $file): string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])
        || $file['size'] > 12582912 || !function_exists('imagewebp')) throw new RuntimeException('IMAGE_UPLOAD_FAILED');
    $info = @getimagesize($file['tmp_name']);
    if (!$info || $info[0]*$info[1] > 25000000
        || !in_array($info['mime'], ['image/jpeg','image/png','image/webp','image/avif'], true)) throw new RuntimeException('INVALID_IMAGE');
    $img = @imagecreatefromstring((string)file_get_contents($file['tmp_name']));
    if (!$img) throw new RuntimeException('INVALID_IMAGE');
    if ($info['mime'] === 'image/jpeg' && function_exists('exif_read_data')) {
        $exif = @exif_read_data($file['tmp_name']);
        $orientation = (int)($exif['Orientation'] ?? 1);
        if (in_array($orientation,[3,6,8],true)) {
            $rotated=imagerotate($img,[3=>180,6=>-90,8=>90][$orientation],0);
            if ($rotated) { imagedestroy($img); $img=$rotated; }
        }
    }
    $w=imagesx($img); $h=imagesy($img); $scale=min(1,1200/$w,800/$h);
    $dst=imagecreatetruecolor(max(1,(int)round($w*$scale)),max(1,(int)round($h*$scale)));
    imagealphablending($dst,false); imagesavealpha($dst,true);
    imagecopyresampled($dst,$img,0,0,0,0,imagesx($dst),imagesy($dst),$w,$h); imagedestroy($img);
    foreach ([85,80,75] as $q) {
        ob_start(); $ok=imagewebp($dst,null,$q); $bytes=ob_get_clean();
        if ($ok && is_string($bytes) && strlen($bytes)<=204800) { imagedestroy($dst); return base64_encode($bytes); }
    }
    imagedestroy($dst); throw new RuntimeException('UNOPTIMIZED_IMAGE');
}
$dtCsrf = hash_hmac('sha256', 'daily-tips-'.$dtCountry, (string)($_COOKIE[AUTH_COOKIE] ?? ''));
$dtMessage=''; $dtError='';
try {
    if ($_SERVER['REQUEST_METHOD']==='POST' && isset($_POST['daily_action'])) {
        if (!is_string($_POST['daily_csrf']??null) || !hash_equals($dtCsrf,$_POST['daily_csrf'])) throw new RuntimeException('INVALID_CSRF');
        $input=[];
        foreach (['title','excerpt','body','imageAlt'] as $key) $input[$key]=(string)($_POST['daily_'.$key]??'');
        $input['published']=isset($_POST['daily_published']);
        if ($dtCountry==='rs') {
            $input['cyrillic']=[];
            foreach (['title','excerpt','body','imageAlt'] as $key) $input['cyrillic'][$key]=(string)($_POST['daily_cyr_'.$key]??'');
        }
        $request=['action'=>'replace','country'=>$dtCountry,'id'=>(string)($_POST['daily_id']??''),
            'version'=>(string)($_POST['daily_version']??''),'article'=>$input];
        if (!empty($_FILES['daily_image']['name'])) $request['imageData']=dt_upload($_FILES['daily_image']);
        dt_admin_request($dtSelected,$request); $dtMessage=$dtL[9];
    }
    $dtArticles=dt_admin_request($dtSelected,['action'=>'state','country'=>$dtCountry])['articles'];
} catch (Throwable $e) { $dtError=$dtL[10].' ('.dt_h($e->getMessage()).')'; $dtArticles=[]; }
?>
<section class="card mb-4" data-daily-tips-admin="true">
 <div class="card-body">
 <h2 class="h4"><?=dt_h($dtL[0])?></h2>
 <?php if ($dtCross): ?><form method="get"><input type="hidden" name="tab" value="articles">
 <select name="daily_market" class="form-select mb-3" onchange="this.form.submit()">
 <?php foreach ($dtAllowed as $m): ?><option value="<?=dt_h($m['country'])?>" <?=$m['country']===$dtCountry?'selected':''?>><?=dt_h($m['name'])?></option><?php endforeach; ?>
 </select><noscript><button class="btn btn-primary">OK</button></noscript></form><?php endif; ?>
 <?php if ($dtError): ?><div class="alert alert-danger"><?=dt_h($dtError)?></div><?php endif; ?>
 <?php if ($dtMessage): ?><div class="alert alert-success"><?=dt_h($dtMessage)?></div><?php endif; ?>
 <?php if (!$dtArticles && !$dtError): ?><p><?=dt_h($dtL[8])?></p><?php endif; ?>
 <?php foreach ($dtArticles as $a): if (!empty($a['deleted'])) continue; ?>
 <details class="border p-3 mb-3"><summary><?=dt_h($a['date'].' — '.$a['title'])?> · <?=dt_h($dtL[7])?></summary>
 <form method="post" enctype="multipart/form-data" class="mt-3">
 <input type="hidden" name="daily_action" value="replace"><input type="hidden" name="daily_id" value="<?=dt_h($a['id'])?>">
 <input type="hidden" name="daily_version" value="<?=dt_h($a['version'])?>"><input type="hidden" name="daily_csrf" value="<?=dt_h($dtCsrf)?>">
 <img src="<?=dt_h('https://www.'.$dtSelected['domain'].'/'.$a['image'])?>" alt="<?=dt_h($a['imageAlt'])?>" style="max-width:480px;width:100%;height:auto" loading="lazy">
 <?php foreach (['title'=>1,'excerpt'=>2,'body'=>3,'imageAlt'=>4] as $key=>$label): ?>
 <label class="form-label d-block mt-3"><?=dt_h($dtL[$label])?>
 <textarea class="form-control" name="<?=dt_h('daily_'.$key)?>" rows="<?=$key==='body'?16:2?>" required><?=dt_h($a[$key])?></textarea></label>
 <?php endforeach; ?>
 <?php if ($dtCountry==='rs'): ?><h3>Ћирилица</h3><?php foreach (['title'=>1,'excerpt'=>2,'body'=>3,'imageAlt'=>4] as $key=>$label): ?>
 <label class="form-label d-block"><?=dt_h($dtLabels['sr-Cyrl'][$label])?><textarea class="form-control" name="<?=dt_h('daily_cyr_'.$key)?>" rows="<?=$key==='body'?16:2?>" required><?=dt_h($a['cyrillic'][$key]??'')?></textarea></label>
 <?php endforeach; endif; ?>
 <label class="form-label d-block"><?=dt_h($dtL[12])?><input type="file" class="form-control" name="daily_image" accept="image/jpeg,image/png,image/webp,image/avif"></label>
 <label class="form-check-label mb-3"><input type="checkbox" name="daily_published" class="form-check-input" <?=!empty($a['published'])?'checked':''?>> <?=dt_h($dtL[5])?></label>
 <button class="btn btn-primary d-block"><?=dt_h($dtL[6])?></button>
 </form></details>
 <?php endforeach; ?>
 </div>
</section>
