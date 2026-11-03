<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(!function_exists('isAdmin')||!isAdmin()||!function_exists('adminToken')){http_response_code(403);return;}
require_once dirname(__DIR__,2).'/php/market-commerce-core.php';
$grantEsc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
$grantCsrf=hash_hmac('sha256','market-grants-v1',adminToken());
$grantMessage='';$grantFailed=false;
try{
    $grantAccounts=suiteAccountMap();
    if(($_SERVER['REQUEST_METHOD']??'')==='POST'&&($_POST['action']??'')==='market-grant-save'){
        if(!workerAccountSameOriginRequest()||!is_string($_POST['market_csrf']??null)||!hash_equals($grantCsrf,$_POST['market_csrf']))
            throw new DomainException('Érvénytelen adminisztrátori kérés.');
        $id=$_POST['accountId']??'';
        if(!is_string($id)||!isset($grantAccounts[$id])||($grantAccounts[$id]['role']??'')!=='master')throw new InvalidArgumentException('Válasszon meglévő mesterfiókot.');
        $sale=marketNumber($_POST['saleLimit']??null,'Termékkeret',200);
        if(!in_array($sale,[0,50,100,200],true))throw new InvalidArgumentException('Az eladási keret 0, 50, 100 vagy 200 lehet.');
        $rental=marketNumber($_POST['rentalLimit']??null,'Bérlési keret',10000);
        $enabled=($_POST['enabled']??'')==='1';
        $a=$grantAccounts[$id];
        if($enabled&&(!sosApproved($a,sosLoadProfiles())||strtolower((string)($a['country']??''))!=='hu'||($a['originDomain']??'')!=='szakmester.hu'))
            throw new DomainException('Csak magyar eredeti regisztrációjú, jóváhagyott aktív mester kaphat jogosultságot.');
        suiteWithStore(static function(array &$s)use($id,$sale,$rental,$enabled):void{
            $s['sellerGrants'][$id]=['enabled'=>$enabled,'saleLimit'=>$sale,'rentalLimit'=>$rental,'updatedAt'=>time(),'reviewedBy'=>'owner'];
        },true);
        $grantMessage='Az eladói jogosultság és a két külön keret elmentve. A csökkentett keret nem törli a meglévő ajánlatokat.';
    }
    $grantState=suiteWithStore(static fn(array &$s)=>['sellerGrants'=>$s['sellerGrants'],'products'=>$s['products']]);
}catch(Throwable $e){$grantMessage=$e instanceof InvalidArgumentException||$e instanceof DomainException?$e->getMessage():'A keretek most nem olvashatók vagy menthetők.';$grantFailed=true;}
?>
<section class="form-card" id="market-seller-grants">
<h3>Eladói engedély és külön bérlési keret</h3>
<p>A megvásárolt csomag és a mester ellenőrzése után itt engedélyezheti a feltöltést. Nincs automatikus csomagnév szerinti termékkeret. Más országban jóváhagyott saját cég nem ad magyar webshopjogot.</p>
<?php if($grantMessage!==''):?><p role="<?= $grantFailed?'alert':'status' ?>"><?= $grantEsc($grantMessage) ?></p><?php endif;?>
<?php if(isset($grantState)):?>
<form method="post" action="?tab=online-market" style="display:grid;gap:12px;max-width:680px">
<input type="hidden" name="action" value="market-grant-save">
<input type="hidden" name="market_csrf" value="<?= $grantEsc($grantCsrf) ?>">
<label>Mesterfiók<select name="accountId" required class="form-control"><option value="">Válasszon mestert</option>
<?php foreach($grantAccounts as $a):if(($a['role']??'')!=='master')continue;?>
<option value="<?= $grantEsc($a['id']) ?>"><?= $grantEsc(suiteName($a).' — '.$a['email'].' — '.strtoupper((string)($a['country']??'?'))) ?></option>
<?php endforeach;?></select></label>
<label>Eladó termékek kerete<select name="saleLimit" class="form-control"><?php foreach([0,50,100,200] as $n):?><option value="<?= $n ?>"><?= $n===0?'Nincs értékesítési keret':$n.' termék' ?></option><?php endforeach;?></select></label>
<label>Külön bérelhetőgép-keret<input name="rentalLimit" type="number" min="0" max="10000" step="1" required value="0" class="form-control"></label>
<label><input type="checkbox" name="enabled" value="1"> Ellenőriztem a mestert és a csomagját; engedélyezem a piactéri feltöltést.</label>
<button type="submit" class="btn btn-primary">Jogosultság és keretek mentése</button>
</form>
<div style="overflow:auto"><table class="table"><thead><tr><th>Mester</th><th>Jogosultság</th><th>Eladás / keret</th><th>Bérlés / keret</th></tr></thead><tbody>
<?php foreach($grantState['sellerGrants'] as $id=>$g):$a=$grantAccounts[$id]??null;if(!$a)continue;$counts=['sale'=>0,'rental'=>0];foreach($grantState['products'] as $p)if($p['ownerId']===$id)$counts[$p['trade_type']]++;?>
<tr><td><?= $grantEsc(suiteName($a)) ?></td><td><?= $g['enabled']?'Engedélyezett':'Letiltott' ?></td><td><?= $counts['sale'].' / '.(int)$g['saleLimit'] ?></td><td><?= $counts['rental'].' / '.(int)$g['rentalLimit'] ?></td></tr>
<?php endforeach;?></tbody></table></div>
<script type="application/json" id="market-existing-grants"><?= json_encode($grantState['sellerGrants'],JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT) ?></script>
<script>(()=>{const root=document.getElementById('market-seller-grants'),form=root.querySelector('form'),data=JSON.parse(document.getElementById('market-existing-grants').textContent);form.elements.accountId.addEventListener('change',()=>{const g=data[form.elements.accountId.value]||{};form.elements.saleLimit.value=String(g.saleLimit||0);form.elements.rentalLimit.value=String(g.rentalLimit||0);form.elements.enabled.checked=g.enabled===true;});})();</script>
<?php endif;?></section>
