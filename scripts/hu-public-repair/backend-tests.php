<?php
declare(strict_types=1);
define('HU_PUBLIC_MASTERS_LIBRARY_ONLY', true);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-masters.php';
require __DIR__.'/../../artifacts/szakmester/public/php/platform-category-ads-core.php';
function check(bool $value, string $name): void {
    if (!$value) throw new RuntimeException($name);
    echo "PASS $name\n";
}
$rows = huPublicMasterRows(
    [['id'=>1,'title'=>'Approved member','category'=>'Ács','password'=>'private','billingAddress'=>'private','email'=>'public@example.invalid']],
    [
        ['id'=>'PADS-HU-C-1','country'=>'hu','publicStatus'=>'published','brand'=>'Szakmester.hu','categoryName'=>'Ács','body'=>'Own company promotion','imageUrl'=>'/images/own.webp','approvedAt'=>'2026-01-01T00:00:00Z','invoice'=>['customerEmail'=>'private@example.invalid']],
        ['id'=>'PADS-HU-C-2','country'=>'hu','publicStatus'=>'paused','brand'=>'Szakmester.hu'],
        ['id'=>'PADS-DE-C-1','country'=>'de','publicStatus'=>'published','brand'=>'Fachmeister'],
    ]
);
check(count($rows)===2, 'only public HU records');
check(count(array_filter($rows,fn($r)=>$r['kind']==='platform'))===1, 'own company discriminator retained');
check(!str_contains(json_encode($rows),'private'), 'private fields and invoice customer not exported');
$publicUrl=parse_url($rows[0]['publicUrl']);
parse_str($publicUrl['query']??'',$publicQuery);
check(($publicUrl['scheme']??'')==='https'&&($publicUrl['host']??'')==='www.szakmester.hu'
    &&($publicUrl['path']??'')==='/hirdetes.php'&&($publicQuery['type']??'')==='master'
    &&($publicQuery['id']??'')===$rows[0]['id'], 'canonical native profile sharing URL preserves exact identity');
$now=strtotime('2026-10-15T12:00:00Z');
check(platformAdPeriodActive(['paymentStatus'=>'pending'],$now), 'pending payment does not block approved publication');
check(!platformAdPeriodActive(['advertisingStartAt'=>'2026-11-01T00:00:00Z'],$now), 'future advertisements not public');
check(!platformAdPeriodActive(['advertisingEndAt'=>'2026-10-01T00:00:00Z'],$now), 'expired advertisements not public');
check(platformAdPeriodActive(['advertisingStartAt'=>'2026-10-01T00:00:00Z','advertisingEndAt'=>'2026-11-01T00:00:00Z'],$now), 'current contract active');
foreach ([
    ['advertisingStartAt'=>'2026-02-30T00:00:00Z'],
    ['advertisingEndAt'=>'not a date'],
    ['paymentStatus'=>'green'],
] as $bad) {
    $rejected=false;
    try { platformAdPeriodInput($bad); } catch(InvalidArgumentException $e) { $rejected=true; }
    check($rejected, 'invalid period/payment rejected');
}
check(platformAdPeriodInput(['paymentStatus'=>'paid'])===['paymentStatus'=>'paid'], 'explicit paid state accepted, independent of invoice');
