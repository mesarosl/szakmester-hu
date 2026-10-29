<?php
$source = file_get_contents(__DIR__.'/../../artifacts/szakmester/public/admin/index.php');
$a = strpos($source, '// Összesítések');
$b = strpos($source, '$todayData =', $a);
if ($a === false || $b === false) throw new RuntimeException('Missing aggregation');
$aggregation = substr($source, $a, $b-$a);
function h($text) { return htmlspecialchars((string)$text, ENT_QUOTES, 'UTF-8'); }
function check($ok, $message) { if (!$ok) throw new RuntimeException($message); }
$fixtures = [];
foreach (range(1,12) as $i) {
    $fixtures[] = ['date'=>date('Y-m-d'),'country'=>'CZ','country_name'=>'Czechia','page'=>'/#/cseh-'.$i.'?ignored=yes','eventId'=>'cz-'.$i,'duration'=>0];
}
$fixtures[] = $fixtures[0]; // Retransmission must not count twice.
$fixtures[] = ['date'=>date('Y-m-d'),'country'=>'CZ','page'=>'/#/cseh-1','type'=>'duration','duration'=>15];
$fixtures[] = ['date'=>date('Y-m-d'),'country'=>'PL','country_name'=>'Poland','page'=>'/lengyel','duration'=>0];
$fixtures[] = ['date'=>date('Y-m-d'),'country'=>'unknown','page'=>'/ismeretlen','duration'=>0];
$fixtures[] = ['date'=>'2000-01-01','country'=>'CZ','page'=>'/lejart','duration'=>0];
foreach (['CZ','PL','unknown','','invalid', ['CZ']] as $country) {
    $events = $fixtures;
    $_GET = ['country'=>$country];
    eval($aggregation);
    if ($country === 'CZ') {
        check(count($countryPages)===12 && array_sum($countryPages)===12, 'All 12 Czech pages must count once');
        check(!isset($countryPages['/lengyel']) && !isset($countryPages['/lejart']), 'No other-country or expired views');
    } elseif ($country === 'PL') {
        check($countryPages===['/lengyel'=>1], 'Polish drilldown is isolated');
    } elseif ($country === 'unknown') {
        check($countryPages===['/ismeretlen'=>1], 'Unknown country is selectable');
    } else {
        check($selectedCountry==='' && array_sum($countryPages)===14, 'Reset/invalid selection returns all countries');
    }
    $start = strpos($source, '  <!-- ── ORSZÁGOK');
    $end = strpos($source, '<!-- ── LEGUTÓBBI LÁTOGATÓK', $start);
    ob_start(); eval('?>'.substr($source,$start,$end-$start)); $html=ob_get_clean();
    check(str_contains($html, 'country=CZ#analytics-pages') && str_contains($html, 'Összes ország'), 'Accessible country links and reset');
    if ($country === 'CZ') {
        check(str_contains($html, '/cseh-12') && !str_contains($html, 'title="/lengyel"'), 'Render all selected-country pages only');
        check(str_contains($html, 'aria-current="true" style='), 'Selected country highlighted');
    }
}
echo "Country page drilldown, reset, deduplication and rendering checks passed.\n";
