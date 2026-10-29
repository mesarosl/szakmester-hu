<?php
$source = file_get_contents(__DIR__.'/../../artifacts/szakmester/public/admin/index.php');
$start = strpos($source, '  <!-- ── ORSZÁGOK');
$end = strpos($source, '  <!-- ── TOP OLDALAK', $start);
if ($start === false || $end === false) throw new RuntimeException('Missing country section');
function h($text) { return htmlspecialchars((string)$text, ENT_QUOTES, 'UTF-8'); }
$byCountry = [];
$selectedCountry = '';
foreach (['HU','AT','US','DE','FR','RO','RS','TR','CN','GB','SE','CZ','PL','unknown'] as $i=>$cc) {
    $byCountry[$cc] = ['name'=>'Country '.$cc, 'count'=>100-$i];
}
ob_start();
eval('?>'.substr($source, $start, $end-$start));
$html = ob_get_clean();
foreach (['Csehország','Lengyelország','Ismeretlen','(CZ)','(PL)'] as $label) {
    if (!str_contains($html, $label)) throw new RuntimeException('Missing country: '.$label);
}
if (str_contains($html, 'top 10')) throw new RuntimeException('Country list must not be truncated');
echo "All-country admin rendering checks passed.\n";
