<?php
require __DIR__ . '/../../artifacts/szakmester/public/php/analytics-geo.php';
$dir = sys_get_temp_dir() . '/sz-geo-test-' . bin2hex(random_bytes(8)) . '/';
mkdir($dir, 0700);
function check($ok, $message) { if (!$ok) throw new RuntimeException($message); }
try {
    $ip = '8.8.8.8';
    $calls = 0;
    $lookup = function ($address) use (&$calls) { $calls++; return ['countryCode'=>'CZ','country'=>'Czechia','city'=>'Prague']; };
    file_put_contents($dir.'geo-cache.json', json_encode([$ip=>['countryCode'=>'unknown','_ts'=>time()-301]]));
    check(szAnalyticsGeo($ip, $dir, $lookup)['countryCode']==='CZ', 'Old failed lookup must retry');
    check($calls===1, 'Exactly one lookup');
    check(szAnalyticsGeo($ip, $dir, $lookup)['countryCode']==='CZ' && $calls===1, 'Success is cached');
    foreach (['127.0.0.1','192.168.1.2','::1','not-an-ip','8.8.8.8/path'] as $bad) {
        check(szAnalyticsGeo($bad, $dir, $lookup)['countryCode']==='unknown', 'Invalid/private IP must remain unknown');
    }
    check($calls===1, 'Invalid IPs must not call provider');
    check(szAnalyticsGeo('1.1.1.1', $dir, fn()=>null)['countryCode']==='unknown', 'Provider failure remains unknown');
    $cooldownCalls = 0;
    szAnalyticsGeo('1.1.1.1', $dir, function() use (&$cooldownCalls) { $cooldownCalls++; return null; });
    check($cooldownCalls===0, 'Failure cooldown must avoid another request');
    check(szAnalyticsGeo('9.9.9.9', $dir, fn()=>['countryCode'=>'PL','country'=>'Poland'])['countryCode']==='PL', 'Poland is separate');
    $cache = json_decode(file_get_contents($dir.'geo-cache.json'), true);
    check(count($cache)===3, 'Independent IP cache entries retained');
    echo "Analytics country lookup checks passed.\n";
} finally { @unlink($dir.'geo-cache.json'); rmdir($dir); }
