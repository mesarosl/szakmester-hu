<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(!function_exists('isAdmin')||!isAdmin())return;
require_once dirname(__DIR__).'/php/platform-category-ads-core.php';
$ownEscape=static fn($value)=>htmlspecialchars((string)$value,ENT_QUOTES,'UTF-8');
$ownCountries=platformAdCountries();$ownCountry=(string)($_GET['country']??$ownCountries[0]);
if(!in_array($ownCountry,$ownCountries,true))$ownCountry=$ownCountries[0];
$ownRows=array_values(array_filter(platformAdRead(dirname(__DIR__))['records'],static fn($r)=>($r['country']??'')===$ownCountry&&($r['source']??'')==='platform'));
$ownPage=max(1,min((int)($_GET['own_page']??1),max(1,(int)ceil(count($ownRows)/25))));
?>
<section class="card my-4" id="platform-approved-masters" style="padding:20px;border-radius:0">
 <h3>Elfogadott saját szolgáltatói hirdetések – <?= $ownEscape(strtoupper($ownCountry)) ?></h3>
 <p>A saját országos márkák jóváhagyott képes hirdetései. Ezek nem új, külső személyek regisztrációi, és nem fogyasztják az ajándékkeretet.</p>
 <nav><?php foreach($ownCountries as $code):?><a style="margin-right:15px" href="?tab=masters&amp;country=<?= $ownEscape($code) ?>#platform-approved-masters"><?= $ownEscape(strtoupper($code)) ?></a><?php endforeach;?></nav>
 <p><?= count($ownRows) ?> hirdetés; <?= $ownPage ?>. oldal. A hirdetés megnyitásával a számla feltölthető, letölthető és elküldhető.</p>
 <div style="overflow:auto"><table class="table"><thead><tr><th>Kép / mester-adatlap</th><th>Kategória</th><th>Város</th><th>Állapot</th><th>Számla</th><th>Művelet</th></tr></thead><tbody>
 <?php foreach(array_slice($ownRows,($ownPage-1)*25,25) as $row):$invoice=platformInvoiceMeta(dirname(__DIR__),$row['id']);?>
 <tr data-own-approved-id="<?= $ownEscape($row['id']) ?>"><td><img src="<?= $ownEscape($row['imageUrl']) ?>" alt="<?= $ownEscape($row['brand']) ?>" width="130" loading="lazy"><br><strong><?= $ownEscape($row['brand']) ?></strong><br><small><?= $ownEscape($row['id']) ?></small></td><td><?= $ownEscape($row['categoryName']) ?></td><td><?= $ownEscape($row['city']??'') ?></td><td><?= ($row['status']??'')==='approved'?'Elfogadva':'Szüneteltetve' ?></td><td><?= $ownEscape(match($invoice['status']??'missing'){'accepted'=>'SMTP átvette – elküldve','ready'=>'Számla feltöltve','uncertain'=>'Bizonytalan küldés – ellenőrizendő','failed'=>'Küldési hiba',default=>'Még nincs feltöltött számla'}) ?></td><td><a class="btn btn-sm btn-outline-primary" href="?tab=platform-category-ads&amp;country=<?= $ownEscape($ownCountry) ?>&amp;id=<?= $ownEscape($row['id']) ?>">Adatlap és számla</a></td></tr>
 <?php endforeach;?></tbody></table></div>
 <nav><?php for($i=1;$i<=ceil(count($ownRows)/25);$i++):?><a style="margin-right:10px" href="?tab=masters&amp;country=<?= $ownEscape($ownCountry) ?>&amp;own_page=<?= $i ?>#platform-approved-masters"><?= $i ?></a><?php endfor;?></nav>
</section>
