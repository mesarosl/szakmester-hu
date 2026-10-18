<?php
declare(strict_types=1);
require_once __DIR__.'/php/hu-live-launch.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, follow');
header('X-Content-Type-Options: nosniff');
if (!huLiveLaunchEnabled()) { http_response_code(404); exit; }
try {
    $account=huLiveLaunchAccount(['megrendelo','master']);
    $categories=json_decode((string)file_get_contents(__DIR__.'/data/categories.json'),true,512,JSON_THROW_ON_ERROR);
} catch(Throwable $e) { http_response_code(503); echo 'Az űrlap átmenetileg nem érhető el; nem mentettünk adatot.'; exit; }
$esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?>
<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Munka feladása | Szakmester.hu</title><meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/css/email-registration.css">
<style>body{min-height:100vh;display:flex;flex-direction:column}main{flex:1}form{display:grid;gap:16px}label{display:grid;gap:6px}input,select,textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:4px;font:inherit}textarea{min-height:150px}.consent{display:flex;align-items:flex-start;gap:10px}.consent input{width:20px;flex-shrink:0}footer{padding:24px;text-align:center}#job-status{white-space:pre-wrap}</style>
</head><body><header><a href="/">Szakmester.hu</a> · <a href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok">Munkabörze</a></header>
<main><h1>Munka meghirdetése</h1><p>Az új munkahirdetéseket fogadjuk. A beküldés után a hirdetés ellenőrzésre vár; csak adminisztrátori jóváhagyás után jelenhet meg nyilvánosan. A beküldés nem jelent fizetést vagy garantált szakembert.</p>
<?php if (!$account): ?>
<p>A feladáshoz igazolt munkát feladó vagy mesterfiók szükséges.</p>
<p><a href="/registration.php?country=hu&amp;role=megrendelo">E-mailes regisztráció / belépés munkát feladóként</a></p>
<p><a href="/registration.php?country=hu&amp;role=master">Belépés mesterként</a></p>
<?php else: ?>
<form id="hu-job-form" data-csrf="<?= $esc($_SESSION['worker_csrf']) ?>">
<label>A munka címe<input name="title" required minlength="5" maxlength="180" autocomplete="off"></label>
<label>Szakmakategória<select name="category" required><option value="">Válasszon szakmát</option><?php foreach($categories as $category): if(!($category['isActive']??true))continue; ?><option value="<?= $esc($category['slug']) ?>"><?= $esc($category['name']) ?></option><?php endforeach;?></select></label>
<label id="hu-job-subcategories" hidden>Pontos munkatípusok (nem kötelező)<select name="subcategory" multiple></select></label>
<p id="hu-job-category-status" role="status"></p>
<label>A feladat részletes leírása<textarea name="description" required minlength="10" maxlength="8000"></textarea></label>
<label>Vármegye<input name="county" required maxlength="120"></label>
<label>Település<input name="city" required maxlength="120"></label>
<label>Tervezett kezdés<input name="startDate" type="date" required></label>
<label>Elvégzési határidő<input name="deadline" type="date" required></label>
<label>Nyilvános kapcsolattartó neve<input name="posterName" required minlength="2" maxlength="120"></label>
<label>Telefonszám (nem nyilvános)<input name="phone" type="tel" required maxlength="40"></label>
<label>E-mail-cím (nem nyilvános, nem kötelező)<input name="email" type="email" maxlength="254"></label>
<label>Munkavégzési feltételek (nem kötelező)<textarea name="workConstraints" maxlength="1000"></textarea></label>
<label class="consent"><input name="nationalVisibility" type="checkbox"><span>Külön engedélyezem az országos megjelenést az első 24 órás mesteri elsőbbség után. Enélkül nem kérek országos közzétételt.</span></label>
<label class="consent"><input name="consent" type="checkbox" required><span>Elolvastam az <a href="/adatvedelem" target="_blank" rel="noopener">adatkezelési tájékoztatót</a> és az <a href="/aszf" target="_blank" rel="noopener">ÁSZF-et</a>. Kérem a hirdetés ellenőrzését és jóváhagyás utáni megjelenését. A telefonszámom és e-mail-címem nem kerül a nyilvános hirdetésbe.</span></label>
<button type="submit">Beküldés ellenőrzésre</button><p id="job-status" role="status" aria-live="polite"></p>
</form><script defer src="/js/hu-job-intake.js?v=1"></script>
<?php endif;?></main><footer><a href="/kontakt">Kapcsolat</a> · <a href="/">Főoldal</a> · Szakmester.hu</footer><script defer data-unified-map-search="hu-map-activity" data-site="szakmester" data-base="/" src="/js/map-finder.js?v=<?= (int) filemtime(__DIR__.'/js/map-finder.js') ?>"></script></body></html>
