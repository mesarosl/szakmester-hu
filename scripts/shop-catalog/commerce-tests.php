<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/market-commerce-core.php';
$checks=0;
function check(bool $ok,string $message):void {global $checks;$checks++;if(!$ok)throw new RuntimeException($message);}
function denied(callable $fn,string $message):void {try{$fn();}catch(InvalidArgumentException|DomainException $e){check(true,$message);return;}throw new RuntimeException('Not denied: '.$message);}
$seller=static fn($id,$country='hu')=>['id'=>$id,'role'=>'master','verified'=>true,'email'=>$id.'@example.test','country'=>$country,'originDomain'=>$country==='hu'?'szakmester.hu':'masterbun.ro'];
$accounts=['seller1'=>$seller('seller1'),'seller2'=>$seller('seller2'),'foreign'=>$seller('foreign','ro')];
$profiles=array_map(static fn($a)=>['ownerAccountId'=>$a['id'],'approved'=>true,'countryCode'=>'HU'],array_values($accounts));
$buyer=['id'=>'buyer','email'=>'buyer@example.test'];
$input=['stock'=>'5','shippingFee'=>'900','previousPrice'=>'12000','rentalUnit'=>'day','variantRows'=>"M; fekete; 3\nL; piros; 2"];
$details=marketProductInput($input,'sale');check(count($details['variants'])===2,'two variants');check($details['stock']===5,'sum variant stock');
$a=str_repeat('a',32);$b=str_repeat('b',32);$c=str_repeat('c',32);
$base=['title'=>'QA termék','description'=>'Kizárólag elkülönített teszttermék','trade_type'=>'sale','price'=>10000,'published'=>true,'available'=>true,'images'=>[],
    'publicName'=>'QA eladó','publicPhone'=>'+36301234567'];
$state=['products'=>[
    $a=>array_merge($base,$details,['id'=>$a,'ownerId'=>'seller1']),
    $b=>array_merge($base,marketProductInput(['stock'=>5,'shippingFee'=>500],'sale'),['id'=>$b,'ownerId'=>'seller2','price'=>2000]),
    $c=>array_merge($base,marketProductInput(['stock'=>1,'rentalUnit'=>'hour'],'rental'),['id'=>$c,'ownerId'=>'seller1','trade_type'=>'rental','price'=>1500])],
    'sellerGrants'=>['seller1'=>['enabled'=>true,'saleLimit'=>50,'rentalLimit'=>2],'seller2'=>['enabled'=>true,'saleLimit'=>100,'rentalLimit'=>0],'foreign'=>['enabled'=>true,'saleLimit'=>200,'rentalLimit'=>10]],
    'marketOrders'=>[],'marketRequests'=>[]];
check(!marketGrant($state,$accounts['foreign'])['enabled'],'foreign original registration blocked');
check(marketGrant($state,$accounts['seller1'])['enabled'],'HU grant works');
denied(fn()=>marketCheckQuota($state,$accounts['seller2'],'rental',null),'rental independent zero quota');
marketCheckQuota($state,$accounts['seller1'],'sale',null);check(true,'sale grant accepted');
denied(fn()=>marketProductInput(['stock'=>'-1'],'sale'),'negative stock');
denied(fn()=>marketProductInput(['stock'=>true],'sale'),'boolean stock');
denied(fn()=>marketProductInput(['stock'=>1,'variantRows'=>"M; fekete; 1\nm; FEKETE; 2"],'sale'),'duplicate variants');
denied(fn()=>marketProductInput(['stock'=>1,'videoUrl'=>'javascript:alert(1)'],'sale'),'unsafe video');
denied(fn()=>marketProductInput(['stock'=>1,'variantRows'=>'M; fekete; 1'],'rental'),'rental variants');
$v1=$details['variants'][0]['id'];$v2=$details['variants'][1]['id'];
$in=['kind'=>'sale','requestKey'=>str_repeat('1',32),'buyerName'=>'QA vevő','buyerPhone'=>'+36301234567','address'=>'Teszt cím','note'=>'Teszt','consent'=>true,
    'items'=>[['id'=>$a,'variantId'=>$v1,'quantity'=>2],['id'=>$a,'variantId'=>$v2,'quantity'=>1],['id'=>$b,'variantId'=>'','quantity'=>3]]];
$now=time();$copy=$state;$ids=marketReserve($copy,$in,$buyer,$accounts,$profiles,$now);
check(count($ids)===2,'two distinct seller sheets');
check(count($copy['marketOrders'][$ids[0]]['items'])===2,'seller1 only own variants');
check(count($copy['marketOrders'][$ids[1]]['items'])===1,'seller2 only own items');
check($copy['marketOrders'][$ids[0]]['totalCents']===3090000,'server prices and max shipping');
check($copy['products'][$a]['stock']===2,'variant stock reserved');
check($copy['products'][$b]['stock']===2,'plain stock reserved');
check(marketReserve($copy,$in,$buyer,$accounts,$profiles,$now)===$ids,'idempotency same request');
check($copy['products'][$a]['stock']===2,'no double reservation');
$tamper=$in;$tamper['buyerName']='Másik név';denied(function()use(&$copy,$tamper,$buyer,$accounts,$profiles,$now){marketReserve($copy,$tamper,$buyer,$accounts,$profiles,$now);},'key payload mismatch');
$noConsent=$in;$noConsent['consent']=false;denied(function()use(&$state,$noConsent,$buyer,$accounts,$profiles,$now){marketReserve($state,$noConsent,$buyer,$accounts,$profiles,$now);},'consent mandatory');
$over=$in;$over['items'][0]['quantity']=999;denied(function()use($state,$over,$buyer,$accounts,$profiles,$now){marketReserve($state,$over,$buyer,$accounts,$profiles,$now);},'oversell prevented');
$invalid=$in;$invalid['items'][0]['variantId']='wrong';denied(function()use($state,$invalid,$buyer,$accounts,$profiles,$now){marketReserve($state,$invalid,$buyer,$accounts,$profiles,$now);},'invalid size blocked');
denied(function()use(&$copy,$ids){marketChangeStatus($copy,['id'=>$ids[0],'status'=>'confirmed'],'seller2');},'other seller cannot process order');
marketChangeStatus($copy,['id'=>$ids[0],'status'=>'cancelled'],'seller1');
check($copy['products'][$a]['stock']===5,'cancel restocks both variants');
marketChangeStatus($copy,['id'=>$ids[0],'status'=>'cancelled'],'seller1');check($copy['products'][$a]['stock']===5,'repeated cancel cannot restock twice');
denied(function()use(&$copy,$ids){marketChangeStatus($copy,['id'=>$ids[0],'status'=>'confirmed'],'seller1');},'cancel terminal');
$rental=$in;$rental['kind']='rental';$rental['requestKey']=str_repeat('2',32);$rental['items']=[['id'=>$c,'quantity'=>1,'variantId'=>'']];
$rental['from']=date('Y-m-d\TH:i',$now+86400);$rental['to']=date('Y-m-d\TH:i',$now+86400+7200);
$rids=marketReserve($copy,$rental,$buyer,$accounts,$profiles,$now);$r=$copy['marketOrders'][$rids[0]];
check($r['status']==='requested','rental never automatically booked');check($r['totalCents']===300000,'hourly quote');check($copy['products'][$c]['stock']===1,'request not physical stock decrement');
marketChangeStatus($copy,['id'=>$rids[0],'status'=>'confirmed'],'seller1');
$rental['requestKey']=str_repeat('3',32);$second=marketReserve($copy,$rental,$buyer,$accounts,$profiles,$now);
denied(function()use(&$copy,$second){marketChangeStatus($copy,['id'=>$second[0],'status'=>'confirmed'],'seller1');},'overlap cannot confirm');
marketChangeStatus($copy,['id'=>$rids[0],'status'=>'cancelled'],'seller1');
marketChangeStatus($copy,['id'=>$second[0],'status'=>'confirmed'],'seller1');check($copy['marketOrders'][$second[0]]['status']==='confirmed','released rental can confirm');
marketChangeStatus($copy,['id'=>$second[0],'status'=>'completed'],'seller1');check(true,'completion');
$rental['from']='2020-01-01T10:00';denied(fn()=>marketRentalPeriod($rental,$now),'past rental');
$rental['from']='2030-02-30T10:00';denied(fn()=>marketRentalPeriod($rental,$now),'invalid date');
$disabled=$state;$disabled['sellerGrants']['seller1']['enabled']=false;
check(count(suitePublicProducts($disabled,$accounts,$profiles,'all',''))===1,'revoked seller not public');
check(!array_key_exists('ownerId',suitePublicProducts($state,$accounts,$profiles,'sale','')[0]),'no private owner in public projection');
echo "PASS $checks commerce checks.\n";
