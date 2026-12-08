<?php
declare(strict_types=1);
require_once __DIR__.'/php/hu-approved-copy.php';
ob_start('huApprovedCopyDocument');

/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
require_once __DIR__.'/php/hu-live-launch.php';
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, follow');
header('X-Content-Type-Options: nosniff');
if (!huLiveLaunchEnabled()) { http_response_code(404); exit; }
try {
    $account=huLiveLaunchAccount(['megrendelo','master','worker']);
    $categories=json_decode((string)file_get_contents(__DIR__.'/data/categories.json'),true,512,JSON_THROW_ON_ERROR);
} catch(Throwable $e) { http_response_code(503); echo 'Az űrlap átmenetileg nem érhető el; nem mentettünk adatot.'; exit; }
$esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?>
<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Munka feladása | Szakmester.hu</title><meta name="robots" content="noindex, follow">
<link rel="stylesheet" href="/css/email-registration.css"><link rel="stylesheet" href="/css/hu-job-intake.css?v=2">
<style>body{min-height:100vh;display:flex;flex-direction:column}main{flex:1}form{display:grid;gap:16px}label{display:grid;gap:6px}input,select,textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:4px;font:inherit}textarea{min-height:150px}.consent{display:flex;align-items:flex-start;gap:10px}.consent input{width:20px;flex-shrink:0}footer{padding:24px;text-align:center}#job-status{white-space:pre-wrap}</style>
<style data-hu-map-reserve-style>main{--hu-map-reserve-height:528px}[data-hu-map-reserve],[data-hu-reserved-map]{min-height:var(--hu-map-reserve-height);box-sizing:border-box}[data-hu-map-reserve]{margin:18px auto 28px;width:calc(100% - 32px);padding:16px;color:#475569}@media(max-width:1023px){main{--hu-map-reserve-height:521px}}@media(max-width:639px){main{--hu-map-reserve-height:993px}}</style>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=b7c24f540718"></script>
<link rel="stylesheet" href="/css/muse-form-helper.css?v=20261208-1">
</head><body><header><a href="/">Szakmester.hu</a> · <a href="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok">Munkabörze</a></header>
<main><h1>Munka meghirdetése</h1><?php if(($account['role']??'')==='megrendelo'): ?><p><a href="/registration.php?role=megrendelo#work">Saját munkáim és álláshirdetéseim</a></p><?php endif; ?><div data-hu-map-reserve role="status">Térkép és kereső betöltése…</div><p>Az új munkahirdetéseket fogadjuk. A beküldés után a hirdetés ellenőrzésre vár; csak adminisztrátori jóváhagyás után jelenhet meg nyilvánosan. A beküldés nem jelent fizetést vagy garantált szakembert.</p>
<?php if (!$account): ?>
<p>A feladáshoz igazolt munkát feladó vagy mesterfiók szükséges.</p>
<p><a href="/registration.php?country=hu&amp;role=megrendelo">E-mailes regisztráció / belépés munkát feladóként</a></p>
<p><a href="/registration.php?country=hu&amp;role=master">Belépés mesterként</a></p>
<?php else: ?>
<form id="hu-job-form" data-csrf="<?= $esc($_SESSION['worker_csrf']) ?>" data-default-county="<?= $esc($account['county']??'') ?>" data-default-city="<?= $esc($account['city']??'') ?>">
<label>A munka címe<input name="title" required minlength="5" maxlength="180" autocomplete="off"></label>
<label>Szakmakategória<select name="category" required><option value="">Válasszon szakmát</option><?php foreach($categories as $category): if(!($category['isActive']??true))continue; ?><option value="<?= $esc($category['slug']) ?>"><?= $esc($category['name']) ?></option><?php endforeach;?></select></label>
<label id="hu-job-subcategories" hidden>Pontos munkatípusok (nem kötelező)<select name="subcategory" multiple></select></label>
<p id="hu-job-category-status" role="status"></p>
<label>A feladat részletes leírása<textarea name="description" required minlength="10" maxlength="8000"></textarea></label>
<fieldset><legend>Hová keres szakembert?</legend>
<p>A munka tényleges települését adja meg, ne feltétlenül azt, ahol éppen belépett. Pontos utca vagy házszám nem szükséges és nem kerül a térképre.</p>
<label>Vármegye<select name="county" required><option value="">Vármegyék betöltése…</option></select></label>
<label>Település<select name="city" required><option value="">Előbb válasszon vármegyét</option></select></label>
<button type="button" id="hu-job-device-location">Saját eszközöm helyzetének ellenőrzése (engedéllyel)</button><p id="hu-job-device-status" role="status"></p>
<div data-job-area-preview></div></fieldset>
<label>Tervezett kezdés<input name="startDate" type="date" required></label>
<label>Kezdés időpontja<input name="startTime" type="time" required></label>
<label>Elvégzési határidő<input name="deadline" type="date" required></label>
<label>Befejezés időpontja<input name="deadlineTime" type="time" required></label>
<label>A teljes munkára szánt hozzávetőleges összeg (Ft, nem kötelező)<input name="budgetHuf" type="number" min="1" max="2000000000" step="1" inputmode="numeric"></label>
<p>Ha nem ad meg összeget, a hirdetés „Ajánlatokat vár” jelzéssel jelenik meg. Gondolja át a keretet: a munkához képest túl alacsony összeg miatt a legjobban megfelelő mesterek közül kevesebben jelentkezhetnek. A végleges díjról közvetlenül egyeznek meg.</p>
<p>A megkereséseket Ön, a fióktulajdonos fogadja. Az elérhetőségeket a saját fiókjából használjuk akkor is, ha más részére keres szakembert.</p>
<label>Nyilvános kapcsolattartó neve<input name="posterName" required minlength="2" maxlength="120" readonly value="<?= $esc(trim($account['lastName'].' '.$account['firstName'])) ?>"></label>
<fieldset><legend>Kapcsolattartás – csak a kipipált elérhetőségek jelenhetnek meg</legend>
<label>Telefonszám<input name="phone" type="tel" required maxlength="40" readonly value="<?= $esc($account['phone']) ?>"></label>
<label class="consent"><input name="publicContacts" value="phone" type="checkbox"><span>Ez a telefonszám megjelenhet a hirdetésre jogosult érdeklődőknek.</span></label>
<label>E-mail-cím<input name="email" type="email" maxlength="254" readonly value="<?= $esc($account['email']) ?>"></label>
<label class="consent"><input name="publicContacts" value="email" type="checkbox"><span>Ez az e-mail-cím megjelenhet.</span></label>
<label>WhatsApp-telefonszám<input name="whatsapp" type="tel" maxlength="40" readonly value="<?= $esc($account['phone']) ?>"></label>
<label class="consent"><input name="publicContacts" value="whatsapp" type="checkbox"><span>A WhatsApp-kapcsolat megjelenhet.</span></label>
<label>Viber-telefonszám<input name="viber" type="tel" maxlength="40" readonly value="<?= $esc($account['phone']) ?>"></label>
<label class="consent"><input name="publicContacts" value="viber" type="checkbox"><span>A Viber-kapcsolat megjelenhet.</span></label>
<label class="consent"><input name="allowMessages" type="checkbox"><span>Kérek üzeneteket az oldalon keresztül az adatlapomhoz hozzáférő, igazolt bejelentkezett tagoktól. Az üzeneteket a fiókom e-mail-címére kérem; ehhez az e-mail-címemet nem kell nyilvánossá tennem.</span></label>
<p>A nem kiválasztott elérhetőségek privátak maradnak. A bejelentkezett szakmesterek azonnal hozzáférnek a jóváhagyott hirdetéshez és az itt engedélyezett kapcsolatokhoz. Mások az elsőbbségi idő alatt csak a munka ismertetését látják.</p></fieldset>
<fieldset><legend>Képek a munkáról – legfeljebb 5</legend><label>JPEG, PNG vagy WebP, képenként legfeljebb 8 MB<input id="hu-job-images" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><div id="hu-job-image-previews"></div><p id="hu-job-image-status" role="status"></p></fieldset>
<label>Munkavégzési feltételek (nem kötelező)<textarea name="workConstraints" maxlength="1000"></textarea></label>
<label>Szakmesteri elsőbbség a jóváhagyástól számítva<select name="priorityHours" required><option value="24">24 óra</option><option value="48">48 óra</option><option value="72">72 óra</option></select></label>
<label class="consent"><input name="nationalVisibility" type="checkbox"><span>Külön engedélyezem az országos megjelenést a fent választott 24, 48 vagy 72 órás szakmesteri elsőbbség után. Ekkor más érdeklődők is láthatják a kiválasztott elérhetőségeimet, és írhatnak, ha az üzenetküldést is engedélyeztem. Enélkül nem kérek országos közzétételt.</span></label>
<label class="consent"><input name="intermediaryConsent" type="checkbox" required><span>Megértettem, hogy a munkáról közvetlenül a kiválasztott mesterrel állapodom meg, nem az oldal üzemeltetője végzi el. Előre egyeztetem írásban a feladatot, díjat és határidőt; ellenőrzöm a szakember referenciáit, és körültekintően kezelem az előlegfizetést.</span></label>
<label class="consent"><input name="consent" type="checkbox" required><span>Elolvastam az <a href="/adatvedelem" target="_blank" rel="noopener">adatkezelési tájékoztatót</a> és az <a href="/aszf" target="_blank" rel="noopener">ÁSZF-et</a>. Kérem az ellenőrzést és jóváhagyás után a megjelenést. A választott 24, 48 vagy 72 órában szakmesteri elsőbbség érvényes; később is csak a külön engedélyezett adataim és kapcsolataim jelenhetnek meg.</span></label>
<button type="submit">Beküldés ellenőrzésre</button><p id="job-status" role="status" aria-live="polite"></p>
</form><script defer src="/js/hu-job-board-map.js?v=<?= (int) filemtime(__DIR__.'/js/hu-job-board-map.js') ?>"></script><script defer src="/js/hu-job-intake.js?v=<?= (int) filemtime(__DIR__.'/js/hu-job-intake.js') ?>"></script>
<?php endif;?></main><footer><a href="/kontakt">Kapcsolat</a> · <a href="/">Főoldal</a> · Szakmester.hu</footer><script defer data-unified-map-search="aa41318e7fb186d7" data-site="szakmester" data-base="/" src="/js/map-finder.js?v=<?= (int) filemtime(__DIR__.'/js/map-finder.js') ?>"></script><script defer data-hu-ad-controls src=/js/hu-ad-controls.js?owner-f28eff2c3dda></script>

<script defer data-muse-context="job-post" src="/js/muse-form-helper.js?v=20261208-1"></script>
</body></html>
