<?php
declare(strict_types=1);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require __DIR__.'/../../artifacts/szakmester/public/php/market-commerce-core.php';
require __DIR__.'/platform-products.php';
function poloCheck(bool $ok,string $message): void {if(!$ok)throw new RuntimeException($message);}
function poloReject(callable $fn,string $label): void {
    try{$fn();}catch(InvalidArgumentException|DomainException $e){return;}
    throw new RuntimeException('Expected rejection: '.$label);
}
$merchant=\Szakmester\PlatformShop\merchant();
poloCheck(!sosApproved($merchant,[]),'A business identity must not become an approved master.');
$rows=platformPoloDrafts('DRAFT_ONLY','Tervezett pólókategória');
$state=['products'=>array_column($rows,null,'id'),'marketOrders'=>[],'marketRequests'=>[]];
$accounts=[$merchant['id']=>$merchant];
poloCheck(count(suitePublicProducts($state,$accounts,[],'sale',''))===0,'Drafts stay private.');
foreach($state['products'] as &$p)$p['published']=true;unset($p);
$public=suitePublicProducts($state,$accounts,[],'sale','');
poloCheck(count($public)===2,'Exactly two platform products.');
foreach($public as $p){
    poloCheck(count($p['variants'])===36,'Four colors and nine sizes.');
    poloCheck($p['stock']===null&&$p['variants'][0]['stock']===null,'Never claim invented stock.');
    poloCheck($p['publicEmail']==='info@szakmester.hu','Public business email.');
    poloCheck(!isset($p['ownerId']),'No private owner ID in public product.');
}
$buyer=['id'=>str_repeat('b',32),'email'=>'buyer@example.test'];
$in=['requestKey'=>str_repeat('c',32),'kind'=>'sale','buyerName'=>'Póló teszt','buyerPhone'=>'+36123456789',
    'address'=>'','note'=>'','consent'=>true,'fulfillment'=>'pickup','items'=>[
        ['id'=>$rows[0]['id'],'variantId'=>$rows[0]['variants'][0]['id'],'quantity'=>2],
        ['id'=>$rows[1]['id'],'variantId'=>$rows[1]['variants'][35]['id'],'quantity'=>1]]];
$saved=$state;$orders=marketReserve($saved,$in,$buyer,$accounts,[],time());
poloCheck(count($orders)===1,'One official seller, one sheet.');
$order=$saved['marketOrders'][$orders[0]];
poloCheck($order['totalCents']===2099700,'Server authoritative 6999 price, three units.');
poloCheck($order['customer']['fulfillment']==='pickup'&&empty($order['shippingQuote']),'Pickup has no courier quote.');
poloCheck($saved['products']===$state['products'],'No reservation of nonexistent stock.');
poloCheck(marketReserve($saved,$in,$buyer,$accounts,[],time())===$orders,'Idempotent retry.');
$courier=$in;$courier['requestKey']=str_repeat('d',32);$courier['fulfillment']='courier';$courier['address']='Teszt utca 1.';
$ids=marketReserve($saved,$courier,$buyer,$accounts,[],time());
poloCheck($saved['marketOrders'][$ids[0]]['shippingQuote']===true,'Unknown courier fee is explicit.');
$bad=$in;$bad['requestKey']=str_repeat('e',32);$bad['items'][0]['variantId']='not-a-variant';
poloReject(static function()use($state,$bad,$buyer,$accounts){$copy=$state;marketReserve($copy,$bad,$buyer,$accounts,[],time());},'forged variant');
$fake=$rows[0];$fake['ownerId']=$buyer['id'];
poloCheck(!\Szakmester\PlatformShop\onRequest($fake),'No stock bypass for a normal user.');
marketChangeStatus($saved,['id'=>$orders[0],'status'=>'cancelled'],$merchant['id']);
poloCheck($saved['products']===$state['products'],'Cancellation never invents stock.');
$_SERVER['HTTP_HOST']='masterbun.ro';
poloCheck(\Szakmester\PlatformShop\merchant()===null,'No automatic foreign rollout.');
poloCheck(count(suitePublicProducts($state,$accounts,[],'sale',''))===0,'Official HU products do not leak to another host.');
echo "PASS: platform drafts, public products, 72 variants, prices, pickup, courier quote, stock safety, idempotency, scope and cancellation.\n";
