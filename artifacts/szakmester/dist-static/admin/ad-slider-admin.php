<?php
declare(strict_types=1);
/* Included only inside the existing, authenticated banners tab. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('getAuthUser') || !function_exists('canDo') || !getAuthUser() || !canDo('banners')) return;
require_once dirname(__DIR__).'/php/ad-slider.php';
$networkRoot = dirname(__DIR__);
$networkUser = getAuthUser();
$networkOwn = defined('COUNTRY') ? (string)COUNTRY : 'hu';
$networkAllowed = [$networkOwn];
if ($networkOwn === 'rs') $networkAllowed[] = 'rs-cyr';
if ($networkOwn === 'hu' && ($networkUser['role'] ?? '') === 'admin') $networkAllowed = ['hu','nl','ro','pl','it'];
$networkMarket = (string)($_GET['market'] ?? $networkOwn);
if (!in_array($networkMarket, $networkAllowed, true)) { http_response_code(403); echo '<p>Ehhez az országhoz nincs jogosultsága.</p>'; return; }
if (session_status() !== PHP_SESSION_ACTIVE) session_start();
if (empty($_SESSION['network_ad_csrf'])) $_SESSION['network_ad_csrf'] = bin2hex(random_bytes(32));
$networkError = '';
require __DIR__.'/ad-surface-admin.php';
$networkMessage = '';
$networkData = null;
try {
    $networkData = networkAdLoad($networkMarket, $networkRoot);
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' && ($_GET['action'] ?? '') === 'slider-save') {
        if (!is_string($_POST['slider_csrf'] ?? null) || !hash_equals($_SESSION['network_ad_csrf'], $_POST['slider_csrf'])) throw new RuntimeException('Érvénytelen biztonsági token. Frissítse az oldalt.');
        if (($_POST['slider_market'] ?? '') !== $networkMarket) throw new RuntimeException('Az ország nem egyezik a megnyitott adminnal.');
        $incoming = $_POST['slides'] ?? [];
        if (!is_array($incoming) || array_keys($incoming) !== [0,1,2]) throw new RuntimeException('Pontosan három dia szükséges.');
        $clean = [];
        foreach ($incoming as $i=>$slide) {
            if (!is_array($slide)) throw new RuntimeException('Hibás dia.');
            $row = [];
            foreach (['kind','title','body','caption','imageUrl','youtubeUrl','linkUrl','altText'] as $key) {
                if (isset($slide[$key]) && !is_string($slide[$key])) throw new RuntimeException('Hibás szövegmező.');
                $row[$key] = trim($slide[$key] ?? '');
                if (strlen($row[$key]) > (in_array($key,['title','caption','altText']) ? 1000 : 4000)) throw new RuntimeException('Túl hosszú szöveg.');
            }
            if (!in_array($row['kind'], ['image','video'], true) || $row['title'] === '' || $row['caption'] === '') throw new RuntimeException('Minden diához típus, cím és alsó szöveg szükséges.');
            $row['durationSeconds'] = $row['kind'] === 'video' ? networkAdDuration($slide['durationSeconds'] ?? null) : null;
            if (!networkAdUrl($row['imageUrl']) || !networkAdUrl($row['linkUrl'])) throw new RuntimeException('Csak biztonságos HTTP(S) vagy belső képlink/hivatkozás engedélyezett.');
            $filePresent = isset($_FILES['slide_images']['error'][$i]) && $_FILES['slide_images']['error'][$i] !== UPLOAD_ERR_NO_FILE;
            if ($row['kind'] === 'video' && networkAdYoutube($row['youtubeUrl']) === '') throw new RuntimeException('A videós diához érvényes HTTPS YouTube-link szükséges.');
            if ($row['kind'] === 'image' && $row['imageUrl'] === '' && !$filePresent) throw new RuntimeException('A képes diához kép vagy képfeltöltés szükséges.');
            $clean[] = $row;
        }
        $target = networkAdStore($networkMarket,$networkRoot);
        if (!is_dir(dirname($target)) && !mkdir(dirname($target),0750,true) && !is_dir(dirname($target))) throw new RuntimeException('Nem hozható létre az adattár.');
        if (!is_file(dirname($target).'/.htaccess')) {
            if (file_put_contents(dirname($target).'/.htaccess', "Require all denied\n") === false) throw new RuntimeException('Az adattár nem védhető.');
        }
        $lock = fopen($target.'.lock','c');
        if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Az adattár foglalt.');
        $uploads = [];
        try {
            $fresh = networkAdLoad($networkMarket,$networkRoot);
            if (($fresh['revision'] ?? '') !== ($_POST['slider_revision'] ?? '')) throw new RuntimeException('Másik ablakban már módosult a hirdetés. Frissítse az oldalt; a mentés nem írta felül.');
            foreach ($clean as $i=>&$row) {
                $err = $_FILES['slide_images']['error'][$i] ?? UPLOAD_ERR_NO_FILE;
                if ($err === UPLOAD_ERR_NO_FILE) continue;
                $tmp = $_FILES['slide_images']['tmp_name'][$i] ?? '';
                $size = $_FILES['slide_images']['size'][$i] ?? 0;
                if ($err !== UPLOAD_ERR_OK || !is_uploaded_file($tmp) || $size < 1 || $size > 8*1024*1024) throw new RuntimeException('A kép legfeljebb 8 MB lehet; a feltöltés nem sikerült.');
                $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
                $ext = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'][$mime] ?? null;
                $info = getimagesize($tmp);
                if (!$ext || !$info || $info[0]*$info[1] > 24000000) throw new RuntimeException('Csak valódi JPG, PNG, WEBP vagy GIF kép engedélyezett, legfeljebb 24 megapixel.');
                $imageDir = $networkRoot.'/images/ad-slider';
                if (!is_dir($imageDir) && !mkdir($imageDir,0755,true) && !is_dir($imageDir)) throw new RuntimeException('A képtár nem írható.');
                $name = bin2hex(random_bytes(16)).'.'.$ext;
                $path = $imageDir.'/'.$name;
                if (!move_uploaded_file($tmp,$path)) throw new RuntimeException('A kép nem menthető.');
                $uploads[] = $path;
                /* Central countries serve their uploaded media from the authenticated writer's host. */
                $row['imageUrl'] = 'https://www.'.networkAdHost().'/images/ad-slider/'.$name;
            }
            unset($row);
            $record = ['active'=>isset($_POST['slider_active']) && $_POST['slider_active'] === '1','slides'=>$clean];
            $raw = json_encode($record,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR);
            $temp = tempnam(dirname($target),'.ad-slider-');
            if ($temp === false || file_put_contents($temp,$raw,LOCK_EX) !== strlen($raw)) throw new RuntimeException('A mentés sikertelen, az előző hirdetés megmaradt.');
            chmod($temp,0640);
            if (!rename($temp,$target)) { unlink($temp); throw new RuntimeException('A mentés nem aktiválható.'); }
            $networkData = ['record'=>$record,'revision'=>hash('sha256',$raw)];
            $networkMessage = 'A három dia mentve. Az adott ország minden nyilvános oldalán megjelenik; váltás 9 másodpercenként.';
        } catch (Throwable $e) { foreach ($uploads as $path) if (is_file($path)) unlink($path); throw $e; }
        finally { flock($lock,LOCK_UN); fclose($lock); }
    }
} catch (Throwable $e) { $networkError = $e->getMessage(); }
if (!$networkData) { echo '<p>Nem tölthető be a hirdetés. A korábbi adatok változatlanok.</p>'; return; }
$networkState = [
    'record'=>networkAdDecorate($networkData['record'],$networkMarket),
    'csrf'=>$_SESSION['network_ad_csrf'],'revision'=>$networkData['revision'],'market'=>$networkMarket,
    'markets'=>array_map(fn($m)=>['code'=>$m,'label'=>strtoupper($m).' · '.networkAdMarkets()[$m][1]],$networkAllowed),
    'canChooseMarket'=>count($networkAllowed)>1,
    'action'=>'?tab=banners&action=slider-save&market='.rawurlencode($networkMarket),
    'message'=>$networkMessage,'error'=>$networkError,
];
?>
<link rel="stylesheet" href="/css/ad-slider-trial.css?v=network-2">
<link rel="stylesheet" href="/css/ad-slider-editor.css?v=3">
<script defer src="/js/ad-slider-trial.js?v=network-2"></script>
<script defer src="/js/ad-slider-editor.js?v=2"></script>
<div id="networkAdEditor"></div>
<script id="networkAdState" type="application/json"><?= json_encode($networkState,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR) ?></script>