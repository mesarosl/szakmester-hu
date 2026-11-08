<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/market-commerce-core.php';
function expect(bool $v,string $message):void{if(!$v)throw new RuntimeException($message);}
$member=['role'=>'megrendelo','phone'=>'+36301234567','city'=>'Budapest'];
$partial=marketBuyerContactProjection($member);
expect($partial['savedAddress']==='Budapest'&&!$partial['addressComplete'],'Town alone must not be a shipping address');
$master=marketBuyerContactProjection(['role'=>'master'],['business'=>['address'=>'Teszt utca 12.','zip'=>'1111','city'=>'Budapest','officialPhone'=>'+36301234567']]);
expect($master['savedAddress']==='1111 Budapest, Teszt utca 12.'&&$master['addressComplete'],'Private master draft address');
$coherent=marketBuyerContactProjection(['role'=>'master','city'=>'Pécs'],['business'=>['address'=>'','registeredAddress'=>'Budapest, Próba utca 1.']]);
expect($coherent['savedAddress']==='Budapest, Próba utca 1.','Never mix account town into a different full business address');
$input=['buyerName'=>'QA Vásárló','buyerPhone'=>'+36301234567','address'=>'Client forged value','consent'=>true,'addressMode'=>'saved'];
$account=['email'=>'buyer@example.test','checkoutContact'=>$master];
expect(marketBuyerInput($input,$account)['address']===$master['savedAddress'],'Saved address must be server-owned');
$input['addressMode']='other';$input['address']='2222 Példa, Másik utca 4.';
expect(marketBuyerInput($input,$account)['address']===$input['address'],'Alternate delivery address');
expect($account['checkoutContact']===$master,'Checkout must not update account address');
$input['addressMode']='saved';
try{marketBuyerInput($input,['email'=>'buyer@example.test','checkoutContact'=>$partial]);throw new RuntimeException('Incomplete saved address accepted');}
catch(InvalidArgumentException $e){}
echo "PASS private contact defaults, incomplete-address guard, server-owned saved address and alternate-address isolation.\n";
