<?php
require __DIR__ . '/preferences.php';
function check(bool $condition): void { if (!$condition) throw new RuntimeException('Preference test failed.'); }
$opt = ['schemaVersion'=>1,'requested'=>true,'mediaConsent'=>true,'musicId'=>null,'platforms'=>['youtube']];
$saved = masterVideoNormalize($opt);
check($saved['status'] === 'awaiting_configuration' && $saved['platforms'] === ['youtube']);
check(isset($saved['consentRecordedAt']) && !isset($saved['generationEnabled']));
check(masterVideoNormalize(null)['status'] === 'not_requested');
foreach ([
    array_replace($opt,['mediaConsent'=>false]),
    array_replace($opt,['platforms'=>['youtube','youtube']]),
    array_replace($opt,['platforms'=>['other']]),
    array_replace($opt,['musicId'=>'invented-track']),
    array_replace($opt,['requested'=>'true']),
    array_replace($opt,['requested'=>false]),
] as $bad) {
    $rejected = false;
    try { masterVideoNormalize($bad); } catch (InvalidArgumentException $e) { $rejected = true; }
    check($rejected);
}
echo "PASS: optional consent, private pending status, channel permissions, music licence and strict server validation.\n";