<?php
declare(strict_types=1);
// Disposable, synthetic account/package stores only.
$_SERVER['DOCUMENT_ROOT']=realpath(__DIR__.'/../../artifacts/szakmester/public');
require_once __DIR__.'/../../artifacts/szakmester/public/php/account-package-access.php';
require_once __DIR__.'/../../artifacts/szakmester/public/php/market-commerce-core.php';
function check(bool $ok,string $message): void {if(!$ok)throw new RuntimeException($message);}
$account=['id'=>str_repeat('a',32),'email'=>'package-access@example.invalid','role'=>'master','verified'=>true,
    'country'=>'hu','originDomain'=>'szakmester.hu'];
$grant=['enabled'=>true,'saleLimit'=>100,'rentalLimit'=>7];
$state=['sellerGrants'=>[$account['id']=>$grant],'products'=>[]];
foreach(['minimalista'=>[3,0,0],'profi'=>[6,3,3],'maximalista'=>[12,12,15]] as $tier=>$limits) {
    $rules=huPackageRules($tier);
    check([$rules['categories'],$rules['additionalCountries'],$rules['b2b']]===$limits,'Published limits: '.$tier);
    $access=huPackageAccess($tier,$grant,true);
    check($access['services']['b2b']===($tier!=='minimalista'),'B2B access: '.$tier);
    check($access['services']['shop']&&$access['services']['rental'],'All purchased plans support independently granted commerce');
    check(!huPackageAccess($tier,[],true)['services']['shop'],'No automatic product quota');
    check(!huPackageAccess($tier,['enabled'=>true,'saleLimit'=>100,'rentalLimit'=>0],true)['services']['rental'],'Independent rental grant');
    check(!in_array(true,huPackageAccess($tier,$grant,false)['services'],true),'Approval is required');
    registrationWithStore(static function(&$store)use($account,$tier) {
        $store['applications']['HU:'.$account['id']]=['ownerId'=>$account['id'],'email'=>$account['email'],
            'status'=>'approved','approvedAt'=>'2026-01-01','package'=>['tier'=>$tier,'startsAt'=>'2020-01-01','endsAt'=>'2099-12-31']];
        return [null,true];
    });
    check(huPackageActiveTier($account)===$tier,'Active owner-ID package');
    check(marketGrant($state,$account)['enabled'],'Granted active commerce: '.$tier);
    marketCheckQuota($state,$account,'sale',null);
}
foreach(['expired','revoked','future','draft'] as $case) {
    registrationWithStore(static function(&$store)use($account,$case) {
        $row=&$store['applications']['HU:'.$account['id']];
        $row['status']=$case==='revoked'?'rejected':($case==='draft'?'draft':'approved');
        $row['package']['startsAt']=$case==='future'?'2099-01-01':'2020-01-01';
        $row['package']['endsAt']=$case==='expired'?'2020-01-02':'2099-12-31';
        return [null,true];
    });
    check(huPackageActiveTier($account)==='','Closed inactive package: '.$case);
    check(!marketGrant($state,$account)['enabled'],'No grant bypass for '.$case);
    try {marketCheckQuota($state,$account,'sale',null);throw new LogicException('Quota bypass');}
    catch(DomainException $e) {}
}
check(!in_array(true,huPackageAccess('',$grant,true)['services'],true),'No package grants no paid services');
check(huPackageActiveTier(array_merge($account,['role'=>'worker']))==='','Worker cannot borrow a master package');
foreach([false,0,'0','false','inactive','no'] as $disabled) {
    $packages=[['email'=>$account['email'],'tier'=>'maximalista','startsAt'=>'2020-01-01','endsAt'=>'2099-12-31','active'=>$disabled]];
    check(masterAdsLimit($account['email'],$packages)===0,'Inactive B2B package cannot bypass the account UI');
}
echo "PASS published 3/6/12 categories, country and 0/3/15 B2B limits; independent commerce grants; approval, expiry, revocation, future and draft protection.\n";
